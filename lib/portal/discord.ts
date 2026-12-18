import { get, put, list } from "@vercel/blob";
import { membership } from "../circle";

const guild = "1525224900766339253";
const snowflake = /^\d{17,20}$/;
const subscription = /^sub_[a-zA-Z0-9]+$/;
const root = "inner-circle/discord/";
export function configured() {
  return Boolean(
    process.env.CIRCLE_DISCORD_TOKEN &&
      process.env.CIRCLE_DISCORD_SECRET &&
      snowflake.test(process.env.CIRCLE_DISCORD_CLIENT || "") &&
      snowflake.test(process.env.CIRCLE_DISCORD_ROLE || "") &&
      process.env.CIRCLE_DISCORD_ROLE !== guild,
  );
}

async function linked(id: string) {
  if (!subscription.test(id)) return null;
  const data = await get(root + "links/" + id, {
    access: "private",
    useCache: false,
  });
  if (!data) return null;
  if (data.statusCode !== 200) throw Error("Cannot read Discord link");
  const uid = await new Response(data.stream).text();
  if (!snowflake.test(uid)) throw Error("Invalid Discord link");
  return uid;
}

async function remember(key: string, value: string) {
  await put(root + key, value, {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: false,
  });
}

async function discord(uid: string, method: "GET" | "PUT" | "DELETE") {
  if (!configured() || !snowflake.test(uid))
    throw Error("Discord configuration");
  const role =
    method === "GET" ? "" : "/roles/" + process.env.CIRCLE_DISCORD_ROLE;
  const r = await fetch(
    "https://discord.com/api/v10/guilds/" + guild + "/members/" + uid + role,
    {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: "Bot " + process.env.CIRCLE_DISCORD_TOKEN },
    },
  );
  if (r.status === 404 && (await r.json()).code === 10007) return false;
  if (!r.ok) throw Error("Discord role unavailable");
  if (method === "GET") {
    const member = await r.json();
    return member.user?.id === uid && !member.pending && !member.user.bot;
  }
  return true;
}

// Never replace a member's roles array. Only add/remove the dedicated role.
// Re-read Stripe on retries and keep access if another paid period overlaps.
export async function sync(id: string) {
  if (!configured()) return false;
  const uid = await linked(id);
  if (!uid) return false;
  let active = Boolean((await membership(id))?.active);
  const prefix = root + "accounts/" + uid + "/";
  let cursor: string | undefined;
  while (!active) {
    const result = await list({ prefix, cursor });
    for (const entry of result.blobs) {
      const other = entry.pathname.slice(prefix.length);
      if (
        other !== id &&
        (await linked(other)) === uid &&
        (await membership(other))?.active
      ) {
        active = true;
        break;
      }
    }
    if (!result.hasMore) break;
    cursor = result.cursor;
  }
  const applied = await discord(uid, active ? "PUT" : "DELETE");
  return active && applied;
}

export async function connect(id: string, uid: string) {
  if (
    !subscription.test(id) ||
    !snowflake.test(uid) ||
    !(await membership(id))?.active
  )
    return false;
  if (!(await discord(uid, "GET"))) return false;
  const prior = await linked(id);
  if (prior && prior !== uid) return false;
  if (!prior) await remember("links/" + id, uid);
  const index = "accounts/" + uid + "/" + id;
  if (!(await get(root + index, { access: "private", useCache: false })))
    await remember(index, "1");
  return sync(id);
}

export async function syncEvent(event: {
  livemode: boolean;
  id: string;
  type: string;
  data: {
    object: {
      id: string;
      subscription?: string;
      parent?: { subscription_details?: { subscription?: string } };
    };
  };
}) {
  if (!configured() || !event.livemode || !/^evt_[a-zA-Z0-9]+$/.test(event.id))
    return;
  const o = event.data.object;
  if (
    ["customer.subscription.updated", "customer.subscription.deleted"].includes(
      event.type,
    )
  )
    await sync(o.id);
  if (["invoice.paid", "invoice.payment_failed"].includes(event.type)) {
    const id = o.parent?.subscription_details?.subscription || o.subscription;
    if (id) await sync(id);
  }
}
