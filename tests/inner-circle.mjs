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
  };
const roleCalls = [],
  uid = "123456789012345678",
  role = "234567890123456789";
const blob = {
  list: async ({ prefix }) => ({
    hasMore: false,
    blobs: [...db.keys()]
      .filter((k) => k.startsWith(prefix))
      .map((pathname) => ({ pathname })),
  }),
  head: async (k) => ({ size: db.get(k).byteLength }),
  get: async (k) =>
    db.has(k)
      ? { statusCode: 200, blob: { etag: "revision" }, stream: db.get(k) }
      : null,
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
  if (url === "https://discord.com/api/v10/oauth2/token")
    return Response.json({ access_token: "mock" });
  if (url === "https://discord.com/api/v10/users/@me")
    return Response.json({ id: uid });
  if (url.startsWith("https://discord.com/")) {
    const path =
      "https://discord.com/api/v10/guilds/1525224900766339253/members/" + uid;
    assert.equal(opts.headers.Authorization, "Bot mock");
    if (url === path && opts.method === "GET")
      return Response.json({ user: { id: uid } });
    assert.equal(url, path + "/roles/" + role);
    roleCalls.push(opts.method);
    return new Response(null, { status: 204 });
  }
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
modules["../circle"] = c;
modules["../../../../lib/portal/discord"] = load("lib/portal/discord.ts");
for (const name of ["discord", "sky", "library", "view", "editor", "owner"])
  modules["./" + name] = modules["../../../lib/portal/" + name] = load(
    "lib/portal/" + name + ".ts",
  );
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
  assert.doesNotMatch(await view(""), /inner-circle\/audio/);

  await c.recover("nobody@example.org");
  assert.equal(out.length, 3);
  await c.recover("Sam@example.org");
  await c.recover("sam@example.org");
  assert.equal(out.length, 4);
  assert.equal(((await view(token)).match(/Coming Soon/g) || []).length, 5);
  const owner = modules["../../../lib/portal/owner"],
    lib = modules["../../../lib/portal/library"];
  const admin = load("app/inner-circle/admin/route.ts"),
    audio = load("app/inner-circle/audio/route.ts");
  const cookies = (editor, member) => ({
    get: (k) => ({ value: k === owner.adminCookie ? editor : member }),
  });
  const update = async (data, editor = "", member = "") =>
    admin.POST(
      Object.assign(
        new Request(owner.adminHome, {
          method: "POST",
          headers: {
            origin: new URL(c.home).origin,
            accept: "application/json",
          },
          body: new URLSearchParams(data),
        }),
        { cookies: cookies(editor, member) },
      ),
    );
  assert.equal((await update({ action: "publish" }, "", token)).status, 403);
  await owner.requestOwner("stranger@example.org");
  assert.equal(out.length, 4);
  await owner.requestOwner("jessgoodvibesonly@gmail.com");
  const adminKey = out.at(-1).text.split("#")[1].split("\n")[0];
  const session = await owner.exchange(adminKey);
  assert.ok(await owner.isOwner(session));
  assert.equal(await owner.exchange(adminKey), null);
  assert.equal(await owner.isOwner(token), false);
  const adminPage = await admin.GET({
    url: owner.adminHome,
    cookies: cookies(session, ""),
  });
  const adminHtml = await adminPage.text();
  assert.ok(adminHtml.includes("Publish now"));
  new Function(
    adminHtml
      .split('<script nonce="')[1]
      .split('">')
      .slice(1)
      .join('">')
      .split("</script>")[0],
  );
  const publish = async (data, expect = 200) => {
    const saved = await update(
      { action: "publish", revision: (await lib.library()).revision, ...data },
      session,
    );
    assert.equal(saved.status, expect, await saved.text());
  };
  await publish({
    kind: "news",
    date: "2026-12-17",
    title: "Welcome",
    body: "<script>test</script>",
  });
  await publish({
    kind: "live",
    title: "Gathering",
    date: "2099-10-01T13:30Z",
    url: "https://example.org/event",
  });
  await publish({ kind: "discord", url: "https://example.org/invalid" }, 409);
  await publish({ kind: "discord", url: "https://discord.gg/testsample" });
  await publish(
    {
      kind: "live",
      title: "Bad",
      date: "2099-10-01T13:30Z",
      url: "javascript:alert(0)",
    },
    409,
  );
  for (let n = 1; n <= 2; n++) {
    const file = crypto.randomUUID(),
      size = lib.chunkSize + 300;
    const data = Buffer.alloc(size, 65);
    data.write("ID3");
    data.write("seek", lib.chunkSize - 2);
    for (let i = 0; i < 2; i++) {
      const req = new Request(
        owner.adminHome + "?file=" + file + "&part=" + i,
        {
          method: "POST",
          headers: {
            Origin: new URL(c.home).origin,
            "Content-Type": "application/octet-stream",
          },
          body: data.subarray(i * lib.chunkSize, (i + 1) * lib.chunkSize),
        },
      );
      assert.equal(
        (
          await admin.POST(
            Object.assign(req, { cookies: cookies(session, "") }),
          )
        ).status,
        204,
      );
    }
    await publish({
      kind: "voice",
      title: "Listen " + n,
      date: "2026-12-1" + n,
      file,
      size,
      format: "mp3",
    });
  }
  const latest = (await lib.library()).entries[0];
  const playback = async (member, range) =>
    audio.GET(
      Object.assign(
        new Request("https://example.org/inner-circle/audio?id=" + latest.id, {
          headers: { Range: range },
        }),
        { cookies: cookies("", member) },
      ),
    );
  const range = "bytes=" + (lib.chunkSize - 2) + "-" + (lib.chunkSize + 1);
  assert.equal((await playback("", range)).status, 403);
  const sample = await playback(token, range);
  assert.equal(sample.status, 206);
  assert.equal(await sample.text(), "seek");
  assert.equal((await playback(token, "bytes=99999999-")).status, 416);
  const filled = await view(token);
  assert.ok(
    filled.includes("discord.gg/testsample") &&
      filled.includes("&lt;script&gt;test") &&
      filled.includes("example.org/event"),
  );
  assert.ok(filled.indexOf("Listen 2") < filled.indexOf("Listen 1"));
  await publish({ id: latest.id, kind: "voice", action: "toggle" });
  assert.equal((await playback(token, range)).status, 404);
  await publish({ id: latest.id, kind: "voice", action: "toggle" });
  await owner.revoke(session);
  assert.equal(await owner.isOwner(session), false);
  console.log(
    "Passed: owner-only access, single-use link, editor, announcements, calendar, Discord, upload, seeking, archive, hiding and sign-out.",
  );
  Object.assign(env, {
    CIRCLE_DISCORD_CLIENT: uid,
    CIRCLE_DISCORD_SECRET: "mock",
    CIRCLE_DISCORD_ROLE: role,
    CIRCLE_DISCORD_TOKEN: "mock",
  });
  modules["../../../lib/portal/discord"] = modules["./discord"];
  const discordRoute = load("app/inner-circle/discord/route.ts");
  const callback = (args, nonce = "") =>
    discordRoute.GET({
      url: new URL("/inner-circle/discord?" + args, c.home).href,
      cookies: {
        get: (k) => ({ value: k === "__Host-circle" ? token : nonce }),
      },
    });
  const start = await callback("start=1");
  assert.equal(start.status, 302);
  const authUrl = new URL(start.headers.get("location"));
  assert.equal(authUrl.searchParams.get("scope"), "identify");
  const nonce = start.headers.get("set-cookie").split(";")[0].split("=")[1];
  const args = "code=test&state=" + authUrl.searchParams.get("state");
  assert.equal((await callback(args, "wrong")).status, 403);
  assert.deepEqual(roleCalls, []);
  assert.equal((await callback(args, nonce)).status, 200);
  assert.deepEqual(roleCalls, ["PUT"]);
  await event("customer.subscription.deleted", sub, 400, now, false);
  await event("customer.subscription.updated", { ...sub, id: "sub_unrelated", items: {data: []} });
  assert.deepEqual(roleCalls, ["PUT"]);
  sub.status = "past_due";
  await event("customer.subscription.updated", sub);
  assert.equal(roleCalls.at(-1), "DELETE");
  sub.status = "active";
  await event("invoice.paid", invoice);
  assert.equal(roleCalls.at(-1), "PUT");
  roleCalls.length = 0;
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
  assert.deepEqual(roleCalls, ["PUT"]);
  sub.status = "canceled";
  assert.equal((await playback(token, range)).status, 403);
  await event("customer.subscription.deleted", sub);
  assert.match(out.at(-1).subject, /ended/);
  assert.deepEqual(roleCalls, ["PUT", "DELETE"]);
  assert.equal((await callback("start=1")).status, 403);
  console.log(
    "Passed: Discord account binding, wrong state, unrelated events, past due, recovery, scheduled cancellation and role removal.",
  );
  assert.doesNotMatch(
    await view(token),
    /example.org\/event|inner-circle\/audio/,
  );
  console.log(
    "Passed: signed webhook, retries, exclusions, first and renewal mail, access, recovery, cancellation, expiration.",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
