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
    await processEvent(JSON.parse(raw));
    return new Response(null, { status: 204 });
  } catch {
    // Stripe retries delivery. Never log payment data or access links.
    return new Response(null, { status: 503 });
  }
}
