// Run with node tests/inner-circle.mjs. No live services, keys or customers.
import assert from "node:assert/strict";
import ts from "typescript";
import crypto from "node:crypto";
import fs from "node:fs";
const db = new Map(),
  out = [],
  writes = [],
  env = {
    CIRCLE_WEBHOOK_SECRET: "fixture",
    CIRCLE_STRIPE_KEY: "fixture",
    RESEND_API_KEY: "fixture",
    BLOB_READ_WRITE_TOKEN: "fixture",
    CIRCLE_VOICE_URL: "https://example.org/audio",
    CIRCLE_GATHERING_URL: "https://example.org/event",
  };
const blob = {
  get: async (k) => (db.has(k) ? { statusCode: 200, stream: db.get(k) } : null),
  put: async (k, v, opts) => {
    assert.equal(opts.access, "private");
    if (db.has(k) && !opts.allowOverwrite) throw Error("Conflict");
    db.set(k, v);
  },
};
const now = Math.floor(Date.now() / 1000),
  customer = "cus_Test",
  price = "price_1UmufCG5gCqtw9p3SWgZRqee",
  id = "sub_Test";
const sub = {
  id,
  created: now,
  customer,
  livemode: true,
  status: "active",
  cancel_at_period_end: false,
  items: {
    has_more: false,
    data: [
      {
        quantity: 1,
        current_period_end: now + 86400,
        price: {
          id: price,
          currency: "cad",
          unit_amount: 1100,
          recurring: { interval: "month", interval_count: 1 },
        },
      },
    ],
  },
};
const s = {
  customer,
  livemode: true,
  mode: "subscription",
  payment_link: "plink_1Umug7G5gCqtw9p3bBQPp68k",
  payment_status: "paid",
  status: "complete",
  subscription: id,
  invoice: "in_1",
  customer_details: { name: "Sam Sample", email: "sam@example.org" },
};
const invoice = {
  status: "paid",
  id: "in_1",
  customer,
  parent: { subscription_details: { subscription: id } },
  lines: { data: [{ pricing: { price_details: { price } } }] },
  amount_paid: 1100,
  currency: "cad",
  hosted_invoice_url: "https://invoice.stripe.com/test",
};
let fail = false;
async function fake(url, opts) {
  if (url === "https://api.resend.com/emails") {
    if (fail) return new Response(null, { status: 500 });
    out.push(JSON.parse(opts.body));
    return Response.json({ id: "mock" });
  }
  if (
    url ===
    "https://api.stripe.com/v1/checkout/sessions?subscription=sub_Test&limit=10"
  )
    return Response.json({ data: [s] });
  assert.equal(url, "https://api.stripe.com/v1/subscriptions/sub_Test");
  if (opts.method === "POST") {
    writes.push(opts.body);
    sub.cancel_at_period_end = true;
  }
  return Response.json(sub);
}
const modules = {
  "@vercel/blob": blob,
  "node:crypto": crypto,
  "next/server": { after: (f) => f() },
};
function load(file) {
  const js = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
    },
  }).outputText;
  const exports = {};
  new Function("exports", "require", "fetch", "process", js)(
    exports,
    (n) => {
      assert.ok(modules[n], n);
      return modules[n];
    },
    fake,
    { env },
  );
  return exports;
}
const c = load("lib/circle.ts");
modules["../../../lib/circle"] = modules["../../../../lib/circle"] = c;
const hook = load("app/api/inner-circle/stripe/route.ts"),
  page = load("app/inner-circle/members/route.ts");
async function event(
  type,
  object,
  expected = 204,
  t = now,
  sig = true,
  live = true,
) {
  const body = JSON.stringify({
    id: "evt_Test",
    type,
    created: now,
    livemode: live,
    data: { object, previous_attributes: { cancel_at_period_end: false } },
  });
  const h = crypto
    .createHmac("sha256", "fixture")
    .update(t + "." + body)
    .digest("hex");
  const result = await hook.POST(
    new Request(c.home, {
      method: "POST",
      body,
      headers: { "stripe-signature": "t=" + t + ",v1=" + (sig ? h : "wrong") },
    }),
  );
  assert.equal(result.status, expected);
}
const post = (data, token = "", origin = new URL(c.home).origin) =>
  page.POST(
    Object.assign(
      new Request(c.home, {
        method: "POST",
        headers: { Origin: origin },
        body: new URLSearchParams(data),
      }),
      { cookies: { get: () => ({ value: token }) } },
    ),
  );
const view = async (token) =>
  (await page.GET({ cookies: { get: () => ({ value: token }) } })).text();
(async () => {
  await event("invoice.paid", invoice, 400, now, false);
  await event("invoice.paid", invoice, 400, now - 400);
  await event("invoice.paid", invoice, 204, now, true, false);
  await event("checkout.session.completed", { ...s, payment_status: "unpaid" });
  await event("invoice.paid", { ...invoice, lines: { data: [] } });
  const orig = s.payment_link;
  s.payment_link = "plink_other";
  await event("invoice.paid", invoice);
  s.payment_link = orig;
  const item = sub.items.data[0];
  item.price.id = "price_other";
  await event("invoice.paid", invoice);
  item.price.id = price;
  assert.equal(out.length, 0);
  fail = true;
  await event("invoice.paid", invoice, 503);
  fail = false;
  await event("invoice.paid", invoice);
  await event("checkout.session.completed", s);
  await event("invoice.paid", invoice);
  assert.equal(out.length, 2);
  assert.match(out[0].text, /CA\$11.00 CAD/);
  assert.match(out[0].text, /invoice.stripe.com/);
  assert.match(out[1].text, /Hello Sam,/);
  assert.deepEqual(out[1].to, ["sam@example.org"]);
  await event("invoice.paid", { ...invoice, id: "in_2" });
  assert.equal(out.length, 3);
  assert.match(out[2].subject, /receipt/);
  const key = out[1].text.split("#")[1].split("\n")[0];
  assert.equal((await post({ action: "login", key: key + "x" })).status, 401);
  assert.equal(
    c.verify("login", c.ticket("login", id, s.customer_details.email, now - 1)),
    null,
  );
  const login = await post({ action: "login", key });
  assert.equal(login.status, 303);
  const cookie = login.headers.get("set-cookie");
  assert.match(cookie, /Secure; HttpOnly/);
  const token = cookie.split(";")[0].split("=")[1];
  assert.doesNotMatch(await view(""), /example.org\/audio/);
  assert.match(await view(token), /example.org\/audio/);
  await c.recover("nobody@example.org");
  assert.equal(out.length, 3);
  await c.recover("Sam@example.org");
  await c.recover("sam@example.org");
  assert.equal(out.length, 4);
  const stop = { action: "confirm-stop", subscription: id };
  assert.equal((await post(stop, token, "https://other.example")).status, 403);
  assert.equal(
    (await post({ ...stop, subscription: "sub_Other" }, token)).status,
    403,
  );
  s.payment_link = "plink_other";
  assert.equal((await post(stop, token)).status, 403);
  s.payment_link = orig;
  assert.equal(writes.length, 0);
  assert.equal((await post(stop, token)).status, 303);
  await post(stop, token);
  assert.deepEqual(writes, ["cancel_at_period_end=true"]);
  await event("customer.subscription.updated", sub);
  assert.match(out.at(-1).subject, /scheduled/);
  assert.match(await view(token), /Renewal stopped/);
  assert.match(await view(token), /example.org\/event/);
  sub.status = "canceled";
  await event("customer.subscription.deleted", sub);
  assert.match(out.at(-1).subject, /ended/);
  assert.doesNotMatch(
    await view(token),
    /example.org\/event|example.org\/audio/,
  );
  console.log(
    "Passed: signed webhook, retries, exclusions, first and renewal mail, access, recovery, cancellation, expiration.",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
