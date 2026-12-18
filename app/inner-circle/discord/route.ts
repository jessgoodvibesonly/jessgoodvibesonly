import { createHmac, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { authenticate, home, ready } from "../../../lib/circle";
import { configured, connect } from "../../../lib/portal/discord";
import { page } from "../../../lib/portal/view";

const callback = new URL("/inner-circle/discord", home).href;
const cookie = "__Host-circle-discord";
function stateFor(session: string, nonce: string) {
  return createHmac("sha256", process.env.CIRCLE_DISCORD_SECRET!)
    .update(nonce + "." + session)
    .digest("hex");
}
function finish(message: string, status = 403) {
  const res = page(
    '<section class="narrow"><p>' +
      message +
      '</p><a class="btn" href="/inner-circle/members#community">Back to the Circle</a></section>',
    status,
  );
  res.headers.set(
    "Set-Cookie",
    cookie + "=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
  );
  return res;
}
export async function GET(req: NextRequest) {
  if (!ready() || !configured()) return new Response(null, { status: 404 });
  try {
    const session = req.cookies.get("__Host-circle")?.value || "";
    const member = await authenticate("session", session);
    if (!member?.active)
      return finish("Sign in with your active Inner Circle membership first.");
    const q = new URL(req.url).searchParams;
    const client_id = process.env.CIRCLE_DISCORD_CLIENT!;
    if (q.get("start") === "1") {
      const nonce = randomBytes(32).toString("hex");
      const args = new URLSearchParams({
        client_id,
        redirect_uri: callback,
        response_type: "code",
        scope: "identify",
        state: stateFor(session, nonce),
        prompt: "consent",
      });
      return new Response(null, {
        status: 302,
        headers: {
          Location: "https://discord.com/oauth2/authorize?" + args,
          "Set-Cookie":
            cookie +
            "=" +
            nonce +
            "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600",
          "Cache-Control": "private, no-store",
          "Referrer-Policy": "no-referrer",
        },
      });
    }
    const nonce = req.cookies.get(cookie)?.value,
      code = q.get("code");
    if (!nonce || !code || q.get("state") !== stateFor(session, nonce))
      return finish("Connection was cancelled or timed out. Please try again.");
    const token = await fetch("https://discord.com/api/v10/oauth2/token", {
      method: "POST",
      cache: "no-store",
      body: new URLSearchParams({
        client_id,
        client_secret: process.env.CIRCLE_DISCORD_SECRET!,
        code,
        redirect_uri: callback,
        grant_type: "authorization_code",
      }),
    });
    if (!token.ok) throw Error();
    const { access_token } = await token.json();
    const user = await fetch("https://discord.com/api/v10/users/@me", {
      cache: "no-store",
      headers: { Authorization: "Bearer " + access_token },
    });
    if (!user.ok) throw Error();
    const { id } = await user.json();
    if (!(await connect(member.id, id)))
      return finish(
        "Join EARTH SCHOOL and complete server onboarding first. If you already linked a different account, contact Jess.",
      );
    return finish(
      "You’re connected. Open EARTH SCHOOL in Discord to see the Inner Circle channels.",
      200,
    );
  } catch {
    return finish(
      "Discord could not confirm your connection. Please try again.",
      503,
    );
  }
}
