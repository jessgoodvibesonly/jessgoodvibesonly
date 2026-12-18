import { randomBytes } from "node:crypto";
import { sky } from "./sky";
import type { Library, Entry } from "./library";
export const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
export const logout =
  '<form method="post"><button class="link" name="action" value="logout">Sign out</button></form>';
const css = `
*{box-sizing:border-box}html{scroll-padding-top:20px}body{margin:0;background:radial-gradient(ellipse at 5% 40%,#211937,transparent 52%),#0c0d20;color:#fff4e4;font:17px/1.55 Georgia,serif;min-height:100vh;overflow-wrap:anywhere}
a{color:#f4d298;text-decoration:none}a:hover{text-decoration:underline}button,a,summary{touch-action:manipulation}button,summary{cursor:pointer}
.wrap{width:min(1120px,90%);margin:auto}header,header nav,footer,.row,.line,.brand{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
header{min-height:80px;padding:15px 0}header nav,footer,button,.btn,label,summary,input,textarea,.sub,.meta{font:15px/1.6 system-ui,sans-serif}header nav a{color:#e5dcef;font-size:14px}
.brand{gap:12px;font-size:21px;color:#fff4df}.brand:hover{text-decoration:none}.mark{font:29px Georgia;color:#efca89;border-radius:50%;border:1px solid #d8b37e;width:39px;height:39px;display:grid;place-content:center;box-shadow:inset 0 0 0 4px #101126,inset 0 0 0 5px #866748}
.hero{isolation:isolate;position:relative;overflow:hidden;border:1px solid #bc996044;border-radius:28px;display:flex;align-items:center;background:#17132a;margin:12px auto 28px;min-height:300px}
.sky{width:100%;height:100%;position:absolute;inset:0;z-index:-2}.intro{padding:36px 5%;width:56%;text-shadow:0 2px 12px #110e28}
h1,h2,h3,p{margin:0}h1,h2,h3{font-weight:400}h1{font-size:clamp(41px,5vw,69px);line-height:1.06;letter-spacing:-.04em;margin:16px 0}h2{font-size:clamp(27px,3vw,35px);letter-spacing:-.02em;line-height:1.17;margin-bottom:14px}h3{font-size:24px;line-height:1.23;margin:8px 0}
.intro p{color:#f0dcef;font-size:19px;max-width:370px;font-style:italic}.kicker{font:600 11px/1.5 system-ui,sans-serif;letter-spacing:.18em;color:#f1c683;text-transform:uppercase;display:block;margin-bottom:12px}
.grid{display:grid;grid-template-columns:minmax(0,1.28fr) minmax(0,1fr);gap:22px}.stack{display:grid;align-content:start;gap:22px;min-width:0}
section{border-radius:23px;padding:clamp(22px,3vw,34px);background:linear-gradient(138deg,#24213ecc,#16162df2);border:1px solid #dbbee32e;box-shadow:0 12px 30px #05091a22;min-width:0}
section p,.sub{color:#ddd1e3;white-space:pre-line}.sub{margin:8px 0 15px}.meta{color:#cabbd9;font-size:13px}.voice{background:radial-gradient(ellipse at 90% 10%,#55376199,transparent 68%),#211d3b}
.soon{border-top:1px solid #dac0ef24;padding:20px 0 0;margin-top:18px}.soon strong{font-weight:400;font-style:italic;font-size:23px;color:#ffdcad}.soon p{margin-top:4px}
.disc{display:grid;place-items:center;font-size:36px;color:#ffe3a8;width:104px;height:104px;flex:none;border-radius:50%;box-shadow:0 0 38px #e694db31,inset 0 0 12px #efca8355;background:repeating-radial-gradient(transparent 0 5px,#ebc78740 5px 6px),conic-gradient(#362957,#90547c,#402148,#55417a,#362957);border:1px solid #debb7a}
.focus{display:flex;gap:25px;align-items:center;margin:22px 0 4px}.focus .soon{border:none;padding:0;margin:0}.focus h3{font-size:27px}.community{background:linear-gradient(130deg,#1d313e,#191b35)}.chip{font:13px system-ui;color:#c1eadf}.line,article{padding:18px 0;border-top:1px solid #e7c5ed29}article:last-child{padding-bottom:0}
.btn,button{display:inline-flex;align-items:center;justify-content:center;background:#f2cc93;color:#21152b;font-weight:600;border:0;border-radius:40px;padding:11px 21px;margin-top:14px}
button:hover,.btn:hover{background:#ffdfaf;text-decoration:none}button:disabled{opacity:.55;cursor:wait}.link,.link:hover{background:none;color:#efcb96;padding:0;margin:0;font-size:14px}.link:hover{text-decoration:underline}
input,textarea{margin-top:5px;border:1px solid #baa7cd77;background:#121128;color:#fff9f0;border-radius:12px;padding:12px;width:100%;color-scheme:dark;font-size:16px}label{display:block;margin:16px 0 4px;color:#efe2ef}textarea{min-height:105px;resize:vertical}summary{color:#f2d2a6;padding:12px 0}details[open] summary{margin-bottom:6px}
audio{display:block;width:100%;margin-top:17px;border-radius:28px;color-scheme:dark}.narrow{max-width:600px;margin:24px auto}.notice{background:#243743;color:#f6e5d0;padding:16px 20px;border-radius:12px;margin:20px 0}.tools{display:flex;gap:22px;flex-wrap:wrap;align-items:baseline}.tools>form{margin:0}.tools button{margin-top:8px}.edit{margin:16px 0;padding:12px 26px}.edit>summary{font:24px/1.4 Georgia}.edit[open]{padding-bottom:28px}output{display:block;margin-top:10px;color:#ffdcad}
footer{margin-top:42px;border-top:1px solid #c9aed436;padding:25px 0 35px;color:#c6b4d2;font-size:14px}
@media(max-width:840px){.grid{grid-template-columns:1fr}.intro{width:60%}.hero{min-height:265px}header nav{gap:14px}.disc{width:88px;height:88px}}
@media(max-width:640px){header{gap:14px;justify-content:center;padding-top:23px}header nav{justify-content:center;gap:9px 16px}header nav a{font-size:13px}.hero{min-height:355px;align-items:flex-end;margin-top:6px;border-radius:20px}.sky{width:850px;height:215px;left:calc(50% - 590px)}.hero:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 120px,#17132a 214px);z-index:-1}.intro{padding:180px 18px 25px;width:100%;text-align:center}.intro p{font-size:17px;margin:auto}.intro .kicker{margin-bottom:6px}h1{font-size:40px;margin:8px 0 10px}.grid,.stack{gap:16px}.hero{margin-bottom:16px}.focus{gap:16px}.disc{width:65px;height:65px;font-size:26px}.focus h3{font-size:22px}footer{justify-content:center}.wrap{width:92%}section{padding:20px}.edit{padding:10px 18px}}
`;
const common = String.raw`
if(location.hash.startsWith('#sub_')||/^#\d{13}\./.test(location.hash)){
 const key=location.hash.slice(1);history.replaceState(null,'',location.pathname);
 const form=document.createElement('form');form.method='post';form.action=location.pathname;
 for(const [name,value] of [['action','login'],['key',key]]){const i=document.createElement('input');i.type='hidden';i.name=name;i.value=value;form.append(i)}
 document.body.append(form);form.submit()
}
document.addEventListener('play',e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()},true);
`;
export function page(
  content: string,
  status = 200,
  title = "The Inner Circle",
  note = "Take a breath. Arrive just as you are.",
  nav = "",
  script = "",
) {
  const nonce = randomBytes(18).toString("base64");
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} · The Inner Circle</title><style nonce="${nonce}">${css}</style></head><body>
  <div class="wrap"><header><a href="/inner-circle" class="brand"><span class="mark" aria-hidden="true">✧</span>The Inner Circle</a><nav>${nav}</nav></header>
  <main><div class="hero">${sky()}<div class="intro"><span class="kicker">E A R T H &nbsp; S C H O O L</span><h1>${esc(title)}</h1><p>${esc(note)}</p></div></div>
  ${content}</main><footer><span>EARTH SCHOOL &nbsp; ✧ &nbsp; Rev. Dr. Jess Simmonds</span><a href="mailto:jessgoodvibesonly@gmail.com">Email Jess for help ↗</a></footer></div>
  <script nonce="${nonce}">${common}${script}</script></body></html>`,
    {
      status,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex, nofollow",
        "Content-Security-Policy": `default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; media-src 'self'; connect-src 'self'`,
      },
    },
  );
}
export const memberNav =
  '<a href="#listen">Listen</a><a href="#gather">Gatherings</a><a href="#community">Community</a><a href="#membership">Membership</a>';
export function player(e: Entry) {
  return `<audio controls preload="none" aria-label="${esc(e.title)}" src="/inner-circle/audio?id=${e.id}"></audio>`;
}
function soon(note: string) {
  return `<div class="soon"><strong>Coming Soon</strong><p>${note}</p></div>`;
}
export function stamp(e: Entry) {
  if (!e.date) return "";
  const time = e.kind === "live";
  const d = new Date(time ? e.date : e.date + "T12:00:00Z");
  return `<time class="meta" datetime="${e.date}">${d.toLocaleDateString("en-CA", { timeZone: "America/Halifax", month: "long", day: "numeric", year: "numeric" })}${time ? " · " + d.toLocaleTimeString("en-CA", { timeZone: "America/Halifax", hour: "numeric", minute: "2-digit", timeZoneName: "short" }) : ""}</time>`;
}
function copy(e: Entry) {
  return stamp(e) + "<h3>" + esc(e.title) + "</h3><p>" + esc(e.body) + "</p>";
}
export function room(lib: Library, membership: string) {
  const visible = lib.entries
    .filter((e) => e.published)
    .sort((a, b) => b.date.localeCompare(a.date));
  const [latest, ...archive] = visible.filter((e) => e.kind === "voice");
  const dates = visible
    .filter(
      (e) => e.kind === "live" && Date.parse(e.date) + 2 * 3600000 > Date.now(),
    )
    .reverse();
  const news = visible.filter((e) => e.kind === "news"),
    community = visible.find((e) => e.kind === "discord");
  return `<div class="grid"><div class="stack">
  <section id="listen" class="voice"><span class="kicker">✧ &nbsp; This week</span><h2>Voice transmission</h2>
    <div class="focus"><div class="disc" aria-hidden="true">✦</div><div>${latest ? copy(latest) : soon("Jess’s next recording will appear here. Find a quiet moment and listen at your own pace.")}</div></div>${latest ? player(latest) : ""}</section>
  <section id="archive"><span class="kicker">☾ &nbsp; Listen again</span><h2>Transmission archive</h2>${archive.map((e) => "<article>" + copy(e) + player(e) + "</article>").join("") || soon("Earlier recordings will gather here as new ones arrive.")}</section>
  <section><span class="kicker">✧ &nbsp; From Jess</span><h2>Announcements</h2>${news.map((e) => "<article>" + copy(e) + "</article>").join("") || soon("Look here for notes and updates from Jess.")}</section>
  </div><div class="stack">
  <section id="gather"><span class="kicker">☼ &nbsp; On the calendar</span><h2>Live gatherings</h2>${dates.map((e) => `<article>${copy(e)}<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(e.url)}">Join gathering ↗</a></article>`).join("") || soon("Your next gathering date and private joining link will appear here.")}</section>
  <section class="community" id="community"><span class="kicker">✧ &nbsp; Community</span><h2>Private Discord</h2>${community ? `<p>${esc(community.body) || "Continue the conversation between gatherings."}</p><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(community.url)}">Join our Discord ↗</a>` : soon("Your invitation to our private community will be here.")}</section>
  <section id="membership"><span class="kicker">☾ &nbsp; Your account</span><h2>Membership</h2>${membership}</section>
  </div></div>`;
}
