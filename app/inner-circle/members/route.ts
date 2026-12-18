import { page, room, logout, memberNav } from "../../../lib/portal/view";
import { library } from "../../../lib/portal/library";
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
const access =
  '<form method="post"><label for="address">Email used at checkout</label><input id="address" type="email" autocomplete="email" name="email" required maxlength="254"><button name="action" value="request">Email me a private link</button></form>';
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
        "<section class='narrow'><h2>Member sign-in</h2><p>Use your checkout email to access gatherings, recordings and renewal settings.</p>" +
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
    const cancel =
      ended || m.ending
        ? ""
        : '<details><summary>Cancel membership</summary><p>Stop the next renewal? Paid access continues until the end of the current period. This applies only to The Inner Circle.</p><form method="post"><input type="hidden" name="subscription" value="' +
          m.id +
          '"><button name="action" value="confirm-stop">Confirm and stop renewal</button></form></details>';
    const account =
      '<p class="sub">' + status + "<br>" + renewal + "</p>" + cancel + logout;
    if (!m.active)
      return page('<section class="narrow">' + account + "</section>");
    const content = await library()
      .then((lib) => room(lib, account))
      .catch(
        () =>
          "<section>Content is temporarily unavailable. Please try again later.</section><section>" +
          account +
          "</section>",
      );
    return page(
      content,
      200,
      m.name ? "Welcome, " + m.name + "." : "Welcome back.",
      "Your recordings, gatherings and community are all here.",
      memberNav,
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
