import { createHmac, timingSafeEqual } from "node:crypto";
import { get, put } from "@vercel/blob";

export const home = "https://jessgoodvibesonly.vercel.app/inner-circle/members";
const price = "price_1UmufCG5gCqtw9p3SWgZRqee";
const link = "plink_1Umug7G5gCqtw9p3bBQPp68k";
const owner = "jessgoodvibesonly@gmail.com";
export function ready() {
  return Boolean(
    process.env.CIRCLE_WEBHOOK_SECRET &&
      process.env.CIRCLE_STRIPE_KEY &&
      process.env.RESEND_API_KEY &&
      process.env.BLOB_READ_WRITE_TOKEN,
  );
}
function mac(value: string) {
  return createHmac("sha256", process.env.CIRCLE_WEBHOOK_SECRET!)
    .update(value)
    .digest("hex");
}
function same(a: string, b: string) {
  return (
    /^[a-f0-9]{64}$/.test(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b))
  );
}
export function signed(raw: string, signature: string) {
  const fields = signature.split(",").map((f) => f.trim());
  const t = fields.find((f) => f.startsWith("t="))?.slice(2);
  return (
    !!t &&
    /^\d+$/.test(t) &&
    Math.abs(Date.now() / 1000 - Number(t)) <= 300 &&
    fields.some(
      (f) => f.startsWith("v1=") && same(mac(t + "." + raw), f.slice(3)),
    )
  );
}
function address(email: string) {
  return mac("mail:" + email.trim().toLowerCase());
}
export function ticket(
  kind: "login" | "session",
  id: string,
  email: string,
  expires: number,
) {
  const body = [id, address(email), expires].join(".");
  return body + "." + mac(kind + ":" + body);
}
export function verify(kind: "login" | "session", value: string) {
  const [id, hash, expires, sig, extra] = value.split(".");
  if (
    extra !== undefined ||
    !/^sub_[A-Za-z0-9]+$/.test(id) ||
    !/^\d{10}$/.test(expires) ||
    +expires <= Date.now() / 1000 ||
    !same(mac(kind + ":" + [id, hash, expires].join(".")), sig)
  )
    return null;
  return { id, hash };
}

async function read(path: string) {
  const file = await get("inner-circle/" + path, {
    access: "private",
    useCache: false,
  });
  if (!file) return null;
  if (file.statusCode !== 200) throw Error("Storage");
  return new Response(file.stream).text();
}
async function write(path: string, value: string, overwrite = false) {
  return put("inner-circle/" + path, value, {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: overwrite,
    contentType: "text/plain",
  });
}
async function stripe(path: string, cancel = false) {
  const result = await fetch("https://api.stripe.com/v1/" + path, {
    method: cancel ? "POST" : "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(6500),
    headers: {
      Authorization: "Bearer " + process.env.CIRCLE_STRIPE_KEY,
      "Stripe-Version": "2026-09-30.endive",
      ...(cancel
        ? { "Content-Type": "application/x-www-form-urlencoded" }
        : {}),
    },
    body: cancel ? "cancel_at_period_end=true" : undefined,
  });
  if (!result.ok) throw Error("Stripe unavailable");
  return result.json();
}
type Subscription = {
  id: string;
  created: number;
  customer: string;
  livemode: boolean;
  status: string;
  cancel_at_period_end: boolean;
  cancel_at: number | null;
  pause_collection: unknown;
  schedule: unknown;
  items: {
    has_more: boolean;
    data: {
      quantity: number;
      current_period_end: number;
      price: {
        id: string;
        currency: string;
        unit_amount: number;
        recurring: { interval: string; interval_count: number };
      };
    }[];
  };
};
export async function membership(id: string) {
  if (!/^sub_[a-zA-Z0-9]+$/.test(id)) return null;
  const sub: Subscription = await stripe("subscriptions/" + id);
  const item = sub.items.data[0],
    p = item?.price;
  if (
    !sub.livemode ||
    sub.id !== id ||
    sub.items.has_more ||
    sub.items.data.length !== 1 ||
    item.quantity !== 1 ||
    p?.id !== price ||
    p.unit_amount !== 1100 ||
    p.currency !== "cad" ||
    p.recurring?.interval !== "month" ||
    p.recurring.interval_count !== 1
  )
    return null;
  const sessions = await stripe(
    "checkout/sessions?subscription=" + id + "&limit=10",
  );
  if (
    !sessions.data.length &&
    sub.status !== "canceled" &&
    Date.now() / 1000 - sub.created < 600
  )
    throw Error("Checkout pending");
  const s = sessions.data.find(
    (x: {
      payment_link: string;
      subscription: string;
      customer: string;
      livemode: boolean;
      mode: string;
    }) =>
      x.payment_link === link &&
      x.subscription === id &&
      x.customer === sub.customer &&
      x.livemode &&
      x.mode === "subscription",
  );
  if (!s) return null;
  const email: string = s.customer_details?.email;
  if (s.status !== "complete" || !email) throw Error("Checkout pending");
  const name = String(s.customer_details?.name || "")
    .trim()
    .split(/\s+/)[0]
    .slice(0, 40);
  const end = Math.min(item.current_period_end, sub.cancel_at || Infinity);
  const active =
    sub.status === "active" &&
    !sub.pause_collection &&
    s.payment_status === "paid" &&
    end > Date.now() / 1000;
  return {
    id,
    email,
    name: /^[\p{L}\p{M}’'-]+$/u.test(name) ? name : "",
    active,
    end,
    sub,
    ending: !!(sub.cancel_at_period_end || sub.cancel_at),
    initial: s.invoice as string,
  };
}
type Member = NonNullable<Awaited<ReturnType<typeof membership>>>;
export async function authenticate(kind: "login" | "session", value: string) {
  const token = verify(kind, value);
  if (!token) return null;
  const m = await membership(token.id);
  return m && address(m.email) === token.hash ? m : null;
}
export async function stopRenewal(m: Member) {
  if (m.ending) return;
  if (
    m.sub.schedule ||
    !["active", "past_due", "unpaid", "trialing"].includes(m.sub.status)
  )
    throw Error("Not eligible");
  const result = await stripe("subscriptions/" + m.id, true);
  if (result.id !== m.id || !result.cancel_at_period_end)
    throw Error("Not confirmed");
}
export function dateLabel(t: number) {
  return new Date(t * 1000).toLocaleDateString("en-CA", {
    dateStyle: "long",
    timeZone: "America/Halifax",
  });
}
async function mail(m: Member, key: string, subject: string, message: string) {
  const path = "sent/" + mac(key);
  if (await read(path)) return;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": "circle/" + key,
    },
    body: JSON.stringify({
      from: "EARTH SCHOOL <circle@mail.aspiritualwarriorspath.com>",
      to: [m.email],
      reply_to: owner,
      subject,
      text: [
        "Hello" + (m.name ? " " + m.name : "") + ",",
        message,
        "With love,\nRev. Dr. Jess Simmonds\nEARTH SCHOOL\n" + owner,
      ].join("\n\n"),
    }),
  });
  if (!r.ok || !(await r.json()).id) throw Error("Mail unavailable");
  await write(path, "sent", true);
}
function signIn(m: Member, time: number) {
  return (
    home +
    "#" +
    ticket("login", m.id, m.email, time + 3600) +
    "\n\nThis private link is valid for up to one hour. For a fresh link, visit " +
    home +
    " with your checkout email."
  );
}
export async function recover(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return;
  const hash = address(email),
    id = await read("members/" + hash);
  if (!id) return;
  const bucket = Math.floor(Date.now() / 300000);
  const key = "signin/" + hash + "/" + bucket;
  if (await read("sent/" + mac(key))) return;
  const m = await membership(id);
  if (!m || address(m.email) !== hash || m.sub.status === "canceled") return;
  await mail(
    m,
    key,
    "Your private Inner Circle link",
    "Open your membership or manage renewal:\n" +
      signIn(m, bucket * 300) +
      "\n\nIf you did not request this, you can ignore this email.",
  );
}

async function welcome(m: Member) {
  if (m.sub.status === "canceled") return;
  if (!m.active) throw Error("Activation pending");
  await write("members/" + address(m.email), m.id, true);
  // Both checkout and invoice events may arrive first. Use the same email payload on retries.
  const path = "issued/" + mac(m.id);
  let issued = await read(path);
  if (!issued) {
    issued = String(Math.floor(Date.now() / 1000));
    try {
      await write(path, issued);
    } catch {
      issued = await read(path);
      if (!issued) throw Error("Sign-in pending");
    }
  }
  await mail(
    m,
    "welcome/" + m.id,
    "Welcome to The Inner Circle · EARTH SCHOOL",
    "Welcome to The Inner Circle. I’m glad you’re here. Take a breath and arrive just as you are.\n\nYour membership includes one live group gathering each month and weekly voice transmissions. Find the latest available links in your member space.\n\n" +
      signIn(m, Number(issued)) +
      "\n\nYour membership renews monthly at CA$11. To stop renewal, open your member space and confirm cancellation. Your access continues through your paid period. For help, reply to this email.",
  );
}

type EventObject = {
  payment_link?: string;
  payment_status?: string;
  mode?: string;
  id: string;
  customer: string;
  subscription?: string;
  parent?: { subscription_details?: { subscription: string } };
  billing_reason?: string;
  currency?: string;
  amount_paid?: number;
  hosted_invoice_url?: string;
  status: string;
  lines?: {
    data: {
      pricing?: { price_details?: { price: string } };
      price?: { id: string };
    }[];
  };
  items?: Subscription["items"];
  cancel_at_period_end?: boolean;
  cancel_at?: number | null;
};
export async function processEvent(e: {
  type: string;
  id: string;
  livemode: boolean;
  created: number;
  data: { object: EventObject; previous_attributes?: Record<string, unknown> };
}) {
  if (!e.livemode || !/^evt_[A-Za-z0-9]+$/.test(e.id)) return;
  const o = e.data.object;
  if (
    e.type === "checkout.session.completed" ||
    e.type === "checkout.session.async_payment_succeeded"
  ) {
    if (
      o.payment_link !== link ||
      o.mode !== "subscription" ||
      o.payment_status !== "paid" ||
      !o.subscription
    )
      return;
    const m = await membership(o.subscription);
    if (m && m.sub.customer === o.customer) await welcome(m);
    return;
  }
  if (e.type === "invoice.paid" || e.type === "invoice.payment_failed") {
    if (
      !o.lines?.data.some(
        (l) => (l.pricing?.price_details?.price || l.price?.id) === price,
      )
    )
      return;
    const id = o.parent?.subscription_details?.subscription || o.subscription;
    if (!id || o.currency !== "cad" || !/^in_[A-Za-z0-9]+$/.test(o.id)) return;
    const m = await membership(id);
    if (!m || m.sub.customer !== o.customer) return;
    if (e.type === "invoice.payment_failed") {
      if (m.sub.status === "past_due")
        await mail(
          m,
          "failed/" + o.id,
          "Inner Circle payment unsuccessful",
          "Your payment did not go through. Please reply for help or manage renewal at " +
            home +
            ".",
        );
      return;
    }
    if (o.status !== "paid" || !o.amount_paid || o.amount_paid < 0) return;
    const first =
      o.billing_reason === "subscription_create" || m.initial === o.id;
    const receipt =
      "Payment received · EARTH SCHOOL — The Inner Circle\nCA$" +
      (o.amount_paid / 100).toFixed(2) +
      " CAD · " +
      dateLabel(e.created) +
      "\nInvoice reference: " +
      o.id +
      (/^https:\/\/invoice\.stripe\.com\//.test(o.hosted_invoice_url || "")
        ? "\nView your paid Stripe invoice and receipt: " + o.hosted_invoice_url
        : "");
    if (m.active || m.sub.status === "past_due")
      await write("members/" + address(m.email), id, true);
    await mail(
      m,
      "receipt/" + o.id,
      "Inner Circle payment receipt · " + dateLabel(e.created),
      receipt + "\n\nManage your membership: " + home,
    );
    if (first) await welcome(m);
    return;
  }
  if (
    ![
      "customer.subscription.updated",
      "customer.subscription.deleted",
    ].includes(e.type) ||
    !o.items?.data.some((l) => l.price?.id === price)
  )
    return;
  const prev = e.data.previous_attributes || {};
  if (
    e.type === "customer.subscription.updated" &&
    !("cancel_at_period_end" in prev || "cancel_at" in prev)
  )
    return;
  const m = await membership(o.id);
  if (!m || m.sub.customer !== o.customer) return;
  if (
    e.type === "customer.subscription.deleted" &&
    m.sub.status === "canceled"
  ) {
    await mail(
      m,
      "ended/" + m.id,
      "Your Inner Circle membership has ended",
      "Your membership has ended and will no longer renew. Thank you for being part of the Circle.",
    );
  } else if (
    e.type === "customer.subscription.updated" &&
    m.ending &&
    (o.cancel_at_period_end || o.cancel_at) &&
    m.sub.status !== "canceled"
  ) {
    await mail(
      m,
      "ending/" + e.id,
      "Your Inner Circle cancellation is scheduled",
      "Renewal has been stopped. Your membership ends on " +
        dateLabel(m.end) +
        ". No further action is required.",
    );
  }
}
