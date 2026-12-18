import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { put, get } from "@vercel/blob";
import { home } from "../circle";
export const adminHome = new URL("/inner-circle/admin", home).href;
export const adminCookie = "__Host-circle-editor";
const owner = "jessgoodvibesonly@gmail.com";
const path = "inner-circle/editor/";
function hash(s: string) {
  if (!process.env.CIRCLE_WEBHOOK_SECRET) throw Error("Not configured");
  return createHmac("sha256", process.env.CIRCLE_WEBHOOK_SECRET)
    .update("editor:" + s)
    .digest("hex");
}
function sign(kind: string, body: string) {
  return body + "." + hash(kind + ":" + body);
}
function valid(kind: string, value: string) {
  if (!/^\d{13}\.[a-f0-9]{48}\.[a-f0-9]{64}$/.test(value)) return false;
  const body = value.slice(0, -65);
  return (
    Number(value.split(".")[0]) > Date.now() &&
    timingSafeEqual(Buffer.from(sign(kind, body)), Buffer.from(value))
  );
}
export async function requestOwner(email: string) {
  if (email.toLowerCase().trim() !== owner) return;
  const bucket = Math.floor(Date.now() / 300000);
  const key = path + "request-" + bucket;
  if (await get(key, { access: "private", useCache: false })) return;
  const value = sign(
    "login",
    bucket * 300000 + 900000 + "." + hash("issue:" + bucket).slice(0, 48),
  );
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": "editor/" + bucket,
    },
    body: JSON.stringify({
      from: "EARTH SCHOOL <circle@mail.aspiritualwarriorspath.com>",
      to: [owner],
      subject: "Your private Inner Circle editor",
      text:
        "Open your editor with this single-use link within ten minutes. Never share this link.\n\n" +
        adminHome +
        "#" +
        value +
        "\n\nIf you did not ask to sign in, ignore this email.",
    }),
  });
  if (!res.ok) throw Error("Mail");
  await put(key, "sent", {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: false,
    ttlDays: 1,
  });
}
export async function exchange(value: string) {
  if (!valid("login", value)) return null;
  try {
    await put(path + "used-" + hash(value), "used", {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: false,
      ttlDays: 1,
    });
  } catch {
    return null;
  }
  return sign(
    "session",
    Date.now() + 14400000 + "." + randomBytes(24).toString("hex"),
  );
}
export async function isOwner(token: string) {
  return (
    valid("session", token) &&
    !(await get(path + "revoked-" + hash(token), {
      access: "private",
      useCache: false,
    }))
  );
}
export async function revoke(token: string) {
  if (valid("session", token))
    await put(path + "revoked-" + hash(token), "revoked", {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      ttlDays: 1,
    });
}
