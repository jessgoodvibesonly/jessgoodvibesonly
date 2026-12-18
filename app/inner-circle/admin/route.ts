import type { NextRequest } from "next/server";
import { after } from "next/server";
import { ready } from "../../../lib/circle";
import {
  adminCookie,
  adminHome,
  isOwner,
  requestOwner,
  exchange,
  revoke,
} from "../../../lib/portal/owner";
import { library, Invalid, upload, save } from "../../../lib/portal/library";
import { editor, editorScript } from "../../../lib/portal/editor";
import { page, room, logout, esc } from "../../../lib/portal/view";
export const runtime = "nodejs";
const sign =
  '<section class="narrow"><h2>Owner sign-in</h2><p>Use your private owner email to receive a single-use link.</p><form method="post"><label>Owner email<input type="email" name="email" required autocomplete="email"></label><button name="action" value="request">Send private link</button></form></section>';
const offline = () =>
  page(
    '<section class="narrow">The editor is temporarily unavailable. Please try again later.</section>',
    503,
  );
function back(token?: string) {
  const headers = new Headers({
    Location: adminHome,
    "Cache-Control": "no-store",
  });
  if (token !== undefined)
    headers.set(
      "Set-Cookie",
      adminCookie +
        "=" +
        token +
        "; Secure; HttpOnly; Path=/; SameSite=Strict; Max-Age=" +
        (token ? 14400 : 0),
    );
  return new Response(null, { status: 303, headers });
}
export async function GET(req: NextRequest) {
  if (!ready()) return offline();
  try {
    if (!(await isOwner(req.cookies.get(adminCookie)?.value || "")))
      return page(
        sign,
        200,
        "Circle studio",
        "Your private space to create and share.",
      );
    const lib = await library(),
      params = new URL(req.url).searchParams;
    if (params.has("preview"))
      return page(
        room(lib, "<p>Member preview · No billing actions available.</p>"),
        200,
        "Welcome, Jess.",
        "This is how the Circle looks to your members.",
        '<a href="/inner-circle/admin">← Return to editor</a>' + logout,
      );
    return page(
      (params.has("saved")
        ? '<p class="notice" role="status">Published to your Circle.</p>'
        : "") + editor(lib),
      200,
      "Circle studio",
      "Share your voice. Bring the Circle together.",
      '<a href="?preview=1">Preview member view ↗</a>' + logout,
      editorScript,
    );
  } catch {
    return offline();
  }
}
export async function POST(req: NextRequest) {
  if (!ready()) return offline();
  if (req.headers.get("origin") !== new URL(adminHome).origin)
    return new Response(null, { status: 403 });
  const type = req.headers.get("content-type") || "",
    token = req.cookies.get(adminCookie)?.value || "";
  const json = req.headers.get("accept") === "application/json";
  try {
    if (type === "application/octet-stream") {
      if (!(await isOwner(token))) return new Response(null, { status: 403 });
      await upload(req);
      return new Response(null, { status: 204 });
    }
    if (!type.startsWith("application/x-www-form-urlencoded"))
      return new Response(null, { status: 415 });
    const raw = await req.text();
    if (raw.length > 50000) return new Response(null, { status: 413 });
    const f = new URLSearchParams(raw),
      action = f.get("action");
    if (action === "request") {
      after(async () => {
        try {
          await requestOwner(f.get("email") || "");
        } catch {
          console.error("Owner sign-in delivery failed");
        }
      });
      return page(
        '<section class="narrow">If this matches your owner address, check your inbox for a single-use link. Allow five minutes before trying again.</section>',
      );
    }
    if (action === "login") {
      const session = await exchange(f.get("key") || "");
      return session
        ? back(session)
        : page(
            '<p class="notice">This link has expired or was already used.</p>' +
              sign,
            401,
          );
    }
    if (!(await isOwner(token)))
      return Response.json({ error: "Please sign in again." }, { status: 403 });
    if (action === "logout") {
      await revoke(token);
      return back("");
    }
    if (action !== "publish" && action !== "toggle")
      return new Response(null, { status: 400 });
    await save(f);
    return json ? Response.json({ ok: true }) : back();
  } catch (err) {
    const error =
      err instanceof Invalid
        ? err.message
        : "Unable to save. Refresh the editor and try again.";
    return json
      ? Response.json({ error }, { status: 409 })
      : page(
          '<section class="narrow">' +
            esc(error) +
            ' <a href="/inner-circle/admin">Back to editor</a></section>',
          409,
        );
  }
}
