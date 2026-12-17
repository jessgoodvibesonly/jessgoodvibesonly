import type { Enquiry } from "./enquiry";

export async function notifyWeddingEnquiry(data: Enquiry, apiKey: string, sender: string): Promise<boolean> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `wedding-enquiry/${data.id}`,
    },
    body: JSON.stringify({
      from: sender,
      to: ["jessgoodvibesonly@gmail.com"],
      reply_to: data.email,
      subject: "New wedding enquiry · The Brighton House",
      text: [
        `Names: ${data.name}`,
        `Reply email: ${data.email}`,
        `Preferred date: ${data.date || "Open"}`,
        `Guest count: ${data.guests || "Undecided"}`,
        "",
        data.message,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return false;
  const receipt = await response.json();
  return typeof receipt.id === "string" && receipt.id.length > 0;
}
