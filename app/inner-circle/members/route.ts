import { randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { after } from "next/server";
import {
  authenticate,
  dateLabel,
  home,
  ready,
  recover,
  stopRenewal,
  ticket,
} from "../../../lib/circle";

export const runtime = "nodejs";
const cookie = "__Host-circle";
const help =
  '<a href="mailto:jessgoodvibesonly@gmail.com">Email Jess for help</a>';
const logout =
  '<form method="post"><button name="action" value="logout">Sign out</button></form>';
const access =
  '<form method="post"><label for="address">Email used at checkout</label><input id="address" type="email" autocomplete="email" name="email" required maxlength="254"><button name="action" value="request">Email me a private link</button></form>';
function page(content: string, status = 200) {
  const nonce = randomBytes(18).toString("base64");
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Your Inner Circle · EARTH SCHOOL</title>
  <style nonce="${nonce}">
  *{box-sizing:border-box}body{background:radial-gradient(circle at 80% 0%,#49315c,transparent 45%),radial-gradient(circle at 0 50%,#233f48,transparent 50%),#11121b;min-height:100vh;margin:0;color:#f6ebdd;font:18px/1.6 Georgia,serif}
  main{max-width:640px;padding:8vh 22px;margin:auto}header{font:13px Arial;letter-spacing:4px;color:#e9c28e}h1{font-size:clamp(38px,8vw,62px);font-weight:400;line-height:1.05}h2{font-weight:400;font-size:26px;margin-top:0}
  a{color:#ead3aa;text-underline-offset:4px}section{padding:24px;margin:24px 0;border:1px solid #be987699;border-radius:20px;background:#ffffff08}
  input,button{display:block;font:16px Arial;padding:14px 18px;margin:12px 0;border:none;border-radius:12px}input{width:100%}button{cursor:pointer;background:#e9c28e;color:#191721;font-weight:bold;border-radius:40px}footer,form{font:16px/1.6 Arial}footer{margin-top:36px}summary{cursor:pointer}
  </style></head><body><main><header>EARTH SCHOOL</header><h1>The Inner Circle</h1>
  <script nonce="${nonce}">if(location.hash.length>1){const key=location.hash.slice(1);history.replaceState(null,'',location.pathname);const form=document.createElement('form');form.method='post';for(const [name,value] of [['action','login'],['key',key]]){const i=document.createElement('input');i.type='hidden';i.name=name;i.value=value;form.append(i)}document.body.append(form);form.submit()}</script>
  <noscript>Enable JavaScript to open an emailed sign-in link.</noscript>
  ${content}<footer>${help} &nbsp; · &nbsp; <a href="/inner-circle">Membership details</a></footer></main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex, nofollow",
        "Content-Security-Policy":
          "default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'nonce-" +
          nonce +
          "'; style-src 'nonce-" +
          nonce +
          "'",
      },
    },
  );
}
function refresh(value?: string) {
  const headers = new Headers({ Location: home, "Cache-Control": "no-store" });
  if (value !== undefined)
    headers.set(
      "Set-Cookie",
      cookie +
        "=" +
        value +
        "; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=" +
        (value ? 604800 : 0),
    );
  return new Response(null, { status: 303, headers });
}
function benefit(
  title: string,
  url: string | undefined,
  empty: string,
  label: string,
) {
  const safe = url && /^https:\/\/[^"'< >]+$/.test(url);
  return (
    "<section><h2>" +
    title +
    "</h2>" +
    (safe
      ? '<a rel="noreferrer" href="' +
        url.replaceAll("&", "&amp;") +
        '">' +
        label +
        "</a>"
      : empty) +
    "</section>"
  );
}
const unavailable = () =>
  page(
    "<p>We couldn’t verify your membership right now. Please try again or email Jess for help with access or cancellation.</p>",
    503,
  );
export async function GET(req: NextRequest) {
  if (!ready()) return unavailable();
  try {
    const m = await authenticate(
      "session",
      req.cookies.get(cookie)?.value || "",
    );
    if (!m)
      return page(
        "<p>Welcome. Use your checkout email to access your monthly gatherings, weekly voice transmissions and renewal settings.</p><section>" +
          access +
          "</section>",
      );
    const ended = ["canceled", "incomplete_expired"].includes(m.sub.status);
    const status = ended
      ? "Membership ended"
      : m.active
        ? "Active · CA$11/month"
        : "Access paused · Please contact Jess about your payment";
    const renewal = ended
      ? ""
      : m.ending
        ? "Renewal stopped · Ends " + dateLabel(m.end)
        : "Current period ends " + dateLabel(m.end);
    const benefits = m.active
      ? benefit(
          "Monthly gathering",
          process.env.CIRCLE_GATHERING_URL,
          "The next gathering link hasn’t been posted yet.",
          "Open gathering details",
        ) +
        benefit(
          "Weekly voice transmissions",
          process.env.CIRCLE_VOICE_URL,
          "Your next voice transmission hasn’t been posted yet.",
          "Listen to the transmissions",
        )
      : "";
    const cancel =
      ended || m.ending
        ? ""
        : '<section><details><summary>Cancel membership</summary><p>Stop the next renewal? Paid access continues until the end of the current period. This applies only to The Inner Circle.</p><form method="post"><input type="hidden" name="subscription" value="' +
          m.id +
          '"><button name="action" value="confirm-stop">Confirm and stop renewal</button></form></details></section>';
    return page(
      "<p>" + status + "<br>" + renewal + "</p>" + benefits + cancel + logout,
    );
  } catch {
    return unavailable();
  }
}
export async function POST(req: NextRequest) {
  if (
    req.headers.get("origin") !== new URL(home).origin ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded")
  )
    return page("Invalid request.", 403);
  if (!ready()) return unavailable();
  const raw = await req.text();
  if (raw.length > 2048) return page("Invalid request.", 400);
  const form = new URLSearchParams(raw),
    action = form.get("action");
  try {
    if (action === "logout") return refresh("");
    if (action === "request") {
      const email = (form.get("email") || "").trim();
      after(async () => {
        try {
          await recover(email);
        } catch {
          console.error("Circle sign-in delivery failed");
        }
      });
      return page(
        "<p>If we found a current membership, we’ll email a private link. Check your spam folder too. Please allow five minutes before trying again.</p>",
      );
    }
    if (action === "login") {
      const m = await authenticate("login", form.get("key") || "");
      if (!m)
        return page(
          "<p>This link is invalid or has expired. Request a new link below.</p>" +
            access,
          401,
        );
      return refresh(
        ticket(
          "session",
          m.id,
          m.email,
          Math.floor(Date.now() / 1000) + 604800,
        ),
      );
    }
    if (action === "confirm-stop") {
      const m = await authenticate(
        "session",
        req.cookies.get(cookie)?.value || "",
      );
      if (!m || form.get("subscription") !== m.id)
        return page("Please sign in again." + access, 403);
      await stopRenewal(m);
      return refresh();
    }
    return page("Invalid request.", 400);
  } catch {
    return unavailable();
  }
}
