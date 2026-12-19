// Run in a trusted server environment before enabling Discord. No member writes.
const guild = "1525224900766339253";
const app = "1583614178894020651";
const role = "1583612249493475571";
const callback = "https://jessgoodvibesonly.vercel.app/inner-circle/discord";
const api = "https://discord.com/api/v10";
const env = process.env;

function check(ok, message) {
  if (!ok) throw new Error(message);
}

async function request(path, options = {}) {
  const response = await fetch(api + path, {
    headers: { Authorization: "Bot " + env.CIRCLE_DISCORD_TOKEN },
    signal: AbortSignal.timeout(12000),
    redirect: "error",
    ...options,
  });
  check(
    response.ok,
    "Discord check failed for " + path + " (" + response.status + ")",
  );
  return response.json();
}

async function main() {
  check(
    env.CIRCLE_DISCORD_CLIENT === app && env.CIRCLE_DISCORD_ROLE === role,
    "Unexpected app or membership role",
  );
  check(
    env.CIRCLE_DISCORD_SECRET && env.CIRCLE_DISCORD_TOKEN,
    "Missing Discord credentials",
  );
  const info = await request("/applications/@me");
  check(
    info.id === app && info.redirect_uris?.includes(callback),
    "Wrong app or missing production redirect",
  );
  const member = await request("/guilds/" + guild + "/members/" + app);
  const roles = await request("/guilds/" + guild + "/roles");
  const bot = roles.find(
    (r) => r.tags?.bot_id === app && member.roles.includes(r.id),
  );
  const inner = roles.find((r) => r.id === role);
  check(
    bot && bot.managed && member.user?.id === app && member.user.bot &&
      member.roles.length === 1 && BigInt(bot.permissions) === 1n << 28n,
    "Bot must have only Manage Roles",
  );
  check(
    inner &&
      inner.name === "Inner Circle" &&
      !inner.managed &&
      BigInt(inner.permissions) === 0n,
    "Unexpected membership role privileges",
  );
  check(
    inner.position < bot.position &&
      roles.every(
        (r) =>
          r.id === guild ||
          r.id === role ||
          r.id === bot.id ||
          r.position > bot.position,
      ),
    "Review Discord role hierarchy",
  );
  const grant = await request("/oauth2/token", {
    method: "POST",
    headers: {
      Authorization:
        "Basic " +
        Buffer.from(app + ":" + env.CIRCLE_DISCORD_SECRET).toString("base64"),
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      scope: "identify",
    }),
  });
  check(
    grant.token_type?.toLowerCase() === "bearer" &&
      grant.access_token &&
      grant.scope === "identify",
    "Discord client authentication failed",
  );
  const { get } = await import("@vercel/blob");
  const library = await get("inner-circle/library/current.json", {
    access: "private",
    useCache: false,
  });
  check(library?.statusCode === 200, "Cannot verify portal library");
  const entries = await new Response(library.stream).json();
  const invitations = entries.filter((e) => e.kind === "discord" && e.published);
  check(invitations.length === 1, "Expected one published Discord invitation");
  const invite = /^https:\/\/(?:discord\.gg\/|(?:www\.)?discord\.com\/invite\/)([a-zA-Z0-9_-]+)\/?$/.exec(invitations[0].url);
  check(invite, "Invalid membership invitation");
  const result = await fetch(api + "/invites/" + invite[1], {
    signal: AbortSignal.timeout(12000),
    redirect: "error",
  });
  check(result.ok && (await result.json()).guild?.id === guild,
    "Portal invitation must open the existing EARTH SCHOOL server");
  console.log(
    "Verified Discord OAuth, production redirect, bot membership, isolated role hierarchy and portal invitation.",
  );
}
await main();
