import { configured } from "./discord";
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
const css = `@font-face{font-family:Manrope;src:url('/fonts/manrope.woff2') format('woff2');font-weight:200 800;font-display:swap}
*{box-sizing:border-box}
:root{color-scheme:dark;--cyan:#65ddec;--pink:#ff85bd;--purple:#d1a6ff;--spectrum:linear-gradient(100deg,#62ffdc,#67dbff 24%,#b890ff 51%,#ff79c2 77%,#ffe682)}
body{margin:0;background:#000;color:#fff;font:500 16px/1.6 Manrope,Arial,sans-serif;min-height:100vh;overflow-wrap:anywhere}
a{color:var(--cyan);text-decoration:none}a:hover,.link:hover{text-decoration:underline}button,a,summary{touch-action:manipulation}button,summary{cursor:pointer}button,input,textarea{font:inherit}
:focus-visible{outline:3px solid #ffe680;outline-offset:4px}
.wrap{width:min(1170px,91%);margin:auto}
header,header nav,footer,.row,.line,.brand{display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap}
header{min-height:88px;padding:18px 0;border-bottom:1px solid #303030}header nav a,header .link{font-size:14px;font-weight:750;color:#eee}header nav a:last-child{border:1px solid #696969;border-radius:32px;padding:8px 17px}
.brand{font-weight:800;font-size:21px;letter-spacing:-.04em;word-spacing:.03em;color:white;gap:10px}.brand:hover{text-decoration:none}.brand b{font-weight:800}.brand img{width:45px;height:45px}.brand b:nth-child(1){color:var(--cyan)}.brand b:nth-child(2){color:var(--pink)}.brand b:nth-child(3){color:var(--purple)}
.hero{isolation:isolate;position:relative;display:flex;align-items:center;min-height:clamp(290px,29vw,370px);margin:0 0 12px}.sky{position:absolute;right:-3%;width:55%;height:auto;z-index:-1}.intro{width:58%;padding:40px 0}.intro p{font-size:clamp(16px,1.45vw,20px);color:#d5d4df;letter-spacing:-.02em;max-width:490px}
h1,h2,h3,p{margin:0}h1,h2,h3{font-weight:800;line-height:1.1;letter-spacing:-.048em}h1{font-size:clamp(40px,6vw,81px);margin:13px 0 19px;letter-spacing:-.058em;word-spacing:.035em}
h1 span{color:transparent;background:var(--spectrum);background-clip:text;-webkit-background-clip:text;padding-right:.09em}
h2{font-size:clamp(25px,2.6vw,35px);margin-bottom:14px}h3{font-size:22px;margin:8px 0}
.kicker{font-size:11px;line-height:1.4;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--accent,#65f3e2);display:flex;align-items:center;gap:10px;margin-bottom:16px}.intro .kicker{font-size:13px;letter-spacing:.2em}
.kicker svg{width:24px;height:24px;flex:none}.grid{display:grid;grid-template-columns:minmax(0,1.16fr) minmax(0,1fr);gap:22px}.stack{display:grid;align-content:start;gap:22px;min-width:0}
section,.edit{--accent:#70efda;border-radius:20px;padding:clamp(23px,2.75vw,34px);background:radial-gradient(ellipse at 100% 0%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 66%),#0c0c0e;border:1px solid color-mix(in srgb,var(--accent) 30%,#19191d);min-width:0}
#gather,.edit:nth-of-type(2){--accent:#ff85bd}#community,.edit:nth-of-type(4){--accent:#c799ff}#archive{--accent:#70c3ff}.stack:first-child section:last-child,.edit:nth-of-type(3){--accent:#ffce68}
section p,.sub{font-size:15px;color:#cfcfd6;white-space:pre-line;max-width:54ch}.sub{margin:8px 0 19px}.meta{color:#bcbcc9;font-size:13px}.soon{margin-top:18px}.soon strong{display:inline-flex;align-items:center;gap:8px;color:var(--accent);font-size:13px;font-weight:800}.soon strong:before{content:'';height:7px;width:7px;background:var(--accent);border-radius:100%;box-shadow:0 0 10px var(--accent)}.soon p{margin-top:6px}
.focus{display:flex;align-items:center;gap:20px}.focus .soon{margin:0}.disc{display:none}.waveform{display:flex;gap:3px;height:46px;align-items:center;margin:20px 0 15px}
.line,article{padding:19px 0;border-top:1px solid #ffffff21}article:last-child{padding-bottom:0}
.btn,button{display:inline-flex;justify-content:center;align-items:center;border:none;background:var(--spectrum);color:#090811;padding:11px 21px;border-radius:28px;font-weight:800;font-size:15px;margin-top:16px}
button:hover,.btn:hover{filter:brightness(1.15);text-decoration:none}button:disabled{opacity:.6;cursor:wait}.link{background:none;color:var(--cyan);padding:0;margin:0;font-size:14px}
input,textarea{display:block;width:100%;border-radius:10px;background:#020203;color:#fff;border:1px solid #555;margin-top:7px;padding:11px;font-size:16px}label{display:block;margin:18px 0 6px;font-size:14px;font-weight:700}textarea{min-height:120px;resize:vertical}summary{color:var(--accent);font-weight:700;padding:10px 0}details[open] summary{margin-bottom:5px}audio{display:block;width:100%;margin-top:18px;border-radius:30px}.narrow{max-width:580px;margin:24px auto}
.notice{background:#0b2725;padding:16px 20px;border-radius:12px;margin:18px 0}.tools{display:flex;gap:22px;flex-wrap:wrap;align-items:baseline}.tools button{margin-top:9px}.edit{margin:16px 0;padding:12px 24px}.edit summary{font-size:20px;letter-spacing:-.04em}.edit:has(details[open]){padding-bottom:28px}output{display:block;margin-top:10px;color:#ffd264}
footer{margin-top:40px;border-top:1px solid #333;padding:24px 0 34px;color:#c1bdd4;font-size:14px}
@media(max-width:880px){header nav{gap:14px}header nav a,header .link{font-size:13px}.brand{font-size:18px}.brand img{width:38px}.intro p{max-width:330px}.grid,.stack{gap:14px}.grid{grid-template-columns:1fr 1fr}.sky{width:52%}}
@media(max-width:760px){header{justify-content:center;gap:13px}header nav{justify-content:center;gap:10px 16px}header nav a:last-child{border:none;padding:0}.brand{font-size:21px}.grid{grid-template-columns:1fr}.hero{flex-direction:column;text-align:center;margin-bottom:24px}.intro{width:100%;padding:0}.intro p{margin:auto}.intro .kicker{justify-content:center;font-size:11px;margin:0}.sky{position:static;width:108%;max-width:420px;transform:translateX(-7%);margin:-3px auto -4px -4%}.hero{overflow:hidden;align-items:center}.hero .sky{margin-left:0;margin-right:0;flex:none}h1{font-size:clamp(35px,10.4vw,60px);margin:8px 0 10px}section{padding:22px}.wrap{width:91%}footer{justify-content:center;text-align:center}.edit{padding:8px 18px}.waveform{gap:2px}.kicker{margin-bottom:12px}}
`;
const wordmark='<img src="/peace-iridescent.svg" width="45" height="45" alt=""><span>Jess <b>Good</b> <b>Vibes</b> <b>Only</b></span>';
function icon(path:string){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${path}"/></svg>`;
}
function waveform(){
 const bars=Array.from({length:104},(_,i)=>{
 const height=4+Math.round(38*Math.abs(Math.sin(i*.16)*Math.cos(i*.037))*(.45+.55*Math.abs(Math.cos(i*1.321))));
 return `<rect x="${i*5}" y="${23-height/2}" width="2.7" height="${height}" rx="1.35" fill="hsl(${167+i*1.97} 95% 70%)"/>`
 }).join('');
 return `<svg class="waveform" aria-hidden="true" viewBox="0 0 520 46" preserveAspectRatio="none" width="100%">${bars}</svg>`
}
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
  note = "A space for weekly voice notes, live gatherings and community.",
  nav = "",
  script = "",
) {
  const nonce = randomBytes(18).toString("base64");
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} · The Inner Circle</title><style nonce="${nonce}">${css}</style></head><body>
  <div class="wrap"><header><a href="/inner-circle" class="brand">${wordmark}</a><nav>${nav}</nav></header>
  <main><div class="hero">${sky()}<div class="intro"><span class="kicker">✦ &nbsp; EARTH SCHOOL</span><h1>${title==='Circle studio'?'Circle <span>studio</span>':'The <span>Inner Circle</span>'}</h1><p>${title.startsWith('Welcome')?esc(title)+' ':''}${esc(note)}</p></div></div>
  ${content}</main><footer><span>EARTH SCHOOL &nbsp; ✧ &nbsp; Rev. Dr. Jess Simmonds</span><a href="mailto:jessgoodvibesonly@gmail.com">Email Jess for help ↗</a></footer></div>
  <script nonce="${nonce}">${common}${script}</script></body></html>`,
    {
      status,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Robots-Tag": "noindex, nofollow",
        "Content-Security-Policy": `default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; media-src 'self'; connect-src 'self'; font-src 'self'; img-src 'self'`,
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
  <section id="listen" class="voice"><span class="kicker">${icon("M2 10v4m4-8v12m4-15v18m4-15v12m4-10v8m4-6v4")} This week</span><h2>Voice transmission</h2>
    ${latest?"":waveform()}<div class="focus"><div>${latest ? copy(latest) : soon("Your next voice note from Jess will appear here.")}</div></div>${latest ? player(latest) : ""}</section>
  <section id="archive"><span class="kicker">${icon("M3 12v-2a9 9 0 0 1 18 0v2M3 12h4v8H5a2 2 0 0 1-2-2zM21 12h-4v8h2a2 2 0 0 0 2-2z")} Listen again</span><h2>Transmission archive</h2>${archive.map((e) => "<article>" + copy(e) + player(e) + "</article>").join("") || soon("Come back to past recordings whenever you like.")}</section>
  <section><span class="kicker">${icon("M2 5h20v14H2zM2 5l10 8 10-8")} From Jess</span><h2>Announcements</h2>${news.map((e) => "<article>" + copy(e) + "</article>").join("") || soon("Look here for notes and updates from Jess.")}</section>
  </div><div class="stack">
  <section id="gather"><span class="kicker">${icon("M3 5h18v16H3z M7 3v4M17 3v4M3 10h18M8 15h2m4 0h2")} On the calendar</span><h2>Live gatherings</h2>${dates.map((e) => `<article>${copy(e)}<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(e.url)}">Join gathering ↗</a></article>`).join("") || soon("Your next live date and private joining link will appear here.")}</section>
  <section class="community" id="community"><span class="kicker">${icon("M3 4h18v13H9l-6 4z M8 10h.1M12 10h.1M16 10h.1")} Community</span><h2>EARTH SCHOOL Discord</h2>${community ? `<p>${esc(community.body) || "Continue the conversation between gatherings."}</p><a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(community.url)}">Join our Discord ↗</a>${configured() ? '<p>Already joined? Connect your Discord account once to unlock the private channels while your membership is active.</p><a class="btn" href="/inner-circle/discord?start=1">Connect Discord</a>' : ""}` : soon("Your invitation to our private community will be here.")}</section>
  <section id="membership"><span class="kicker">${icon("M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0")} Your account</span><h2>Membership</h2>${membership}</section>
  </div></div>`;
}
