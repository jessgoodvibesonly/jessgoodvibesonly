import type { NextRequest } from "next/server";
import { authenticate, ready } from "../../../lib/circle";
import { adminCookie, isOwner } from "../../../lib/portal/owner";
import { streamAudio } from "../../../lib/portal/library";
export const runtime = "nodejs";
export async function GET(req: NextRequest) {
  if (!ready()) return new Response(null, { status: 503 });
  try {
    const admin = await isOwner(req.cookies.get(adminCookie)?.value || "");
    if (
      !admin &&
      !(
        await authenticate(
          "session",
          req.cookies.get("__Host-circle")?.value || "",
        )
      )?.active
    )
      return new Response(null, { status: 403 });
    return await streamAudio(req, admin);
  } catch {
    return new Response(null, { status: 503 });
  }
}
export const HEAD = GET;
