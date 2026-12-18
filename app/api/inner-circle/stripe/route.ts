import { syncEvent } from "../../../../lib/portal/discord";
import { processEvent, ready, signed } from "../../../../lib/circle";

export const runtime = "nodejs";
export async function POST(req: Request) {
  if (!ready()) return new Response(null, { status: 503 });
  const raw = await req.text();
  if (
    raw.length > 1000000 ||
    !signed(raw, req.headers.get("stripe-signature") || "")
  )
    return new Response(null, { status: 400 });
  try {
    const event = JSON.parse(raw);
    const results = await Promise.allSettled([
      processEvent(event),
      syncEvent(event),
    ]);
    if (results.some((r) => r.status === "rejected")) throw Error("Retry");
    return new Response(null, { status: 204 });
  } catch {
    // Stripe retries delivery. Never log payment data or access links.
    return new Response(null, { status: 503 });
  }
}
