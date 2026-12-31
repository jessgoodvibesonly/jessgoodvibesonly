const html = String.raw`<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Echo Point Calls • EARTH SCHOOL</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#122e33;color:#fff5db;font:17px/1.55 system-ui}header,main,footer{width:min(1160px,91%);margin:auto}header,footer{display:flex;align-items:center;justify-content:space-between;padding:26px 0;gap:15px;flex-wrap:wrap}header b,small,footer{font:bold 12px/1.5 monospace;letter-spacing:2px}header b{font-size:18px}a{color:inherit;text-underline-offset:5px}main{display:grid;grid-template-columns:1.1fr 1fr;background:#fff4db;color:#153436;border-radius:22px;overflow:hidden}article{background:linear-gradient(0deg,#0d2429 1%,#10242aed 38%,#11233511 82%),url(/earth-school/echo-point-lighthouse.webp) center top/cover,#85462e;color:#fff7dd;display:flex;flex-direction:column;justify-content:end;padding:clamp(24px,4vw,58px);min-height:610px}h1,h2{font:normal clamp(48px,5vw,78px)/.99 Georgia;letter-spacing:-.045em;margin:16px 0}h2{font-size:39px}small{color:#ffbc82}form{padding:clamp(22px,4vw,52px)}label{display:block;font:bold 14px system-ui;margin:15px 0 6px}input,select,textarea,button{background:#fffbf2;border:1px solid #b7b8a3;border-radius:9px;width:100%;padding:12px;font:16px system-ui;color:inherit;min-width:0}button{background:#a7301d;color:white;cursor:pointer;border:none;font-weight:bold;padding:16px;margin:18px 0 6px}button:hover{background:#802417}aside{font-size:14px}p{max-width:46ch}output{display:block;white-space:pre-wrap;overflow-wrap:anywhere;font-size:14px}footer{letter-spacing:1px} @media(max-width:780px){main{display:block}article{min-height:480px}header{font-size:14px}header b{font-size:15px}}
</style></head><body>
<header><b>☼ EARTH SCHOOL</b><a href="https://play.fn.gg/island/8960-2447-3532">Play in Fortnite ↗</a></header>
<main><article><small>ECHO POINT ISLAND  /  SUMMER 1984</small><h1>What would you<br>leave on the<br>answering machine?</h1><p>In Room 13, a player presses play. For the next few minutes, it’s just your voice and someone you’ve never met.</p><p>I’m Rev Dr Jess. I built a playable podcast inside Fortnite. Let’s talk about how your story, art or sound could become part of it.</p><a href="https://jessgoodvibesonly.vercel.app/#guest-transmissions">Explore guest transmissions ↗</a></article>
<form id="request" method="post"><aside>FREE &nbsp; / &nbsp; 30 MINUTES &nbsp; / &nbsp; ONLINE</aside><h2>Let’s talk.</h2><aside>Bring one idea. We’ll explore where it might fit and decide together what comes next. This first call is private and unrecorded.</aside>
<label for="who">Your name</label><input id="who" required maxlength=80 autocomplete=name>
<label for="kind">What do you have in mind?</label><select id="kind"><option>Voice transmission</option><option>Podcast or livestream</option><option>Art or animation</option><option>Original music or sound</option><option>Game development</option><option>Another collaboration</option></select>
<label for="idea">Your idea and an optional link to your work</label><textarea id="idea" rows=3 required maxlength=550></textarea>
<label for="when">Suggest a time in your time zone</label><input id="when" type=datetime-local required><aside id="zone"></aside>
<button>Open email request ↗</button><aside>Send the request from your email app. Jess will confirm by email. This doesn’t reserve a slot or grant rights to your work.</aside><output id="result" aria-live=polite></output></form></main>
<footer><span>ISLAND CODE &nbsp; 8960-2447-3532</span><a href="mailto:jessgoodvibesonly@gmail.com">jessgoodvibesonly@gmail.com</a></footer>
<script>
const el=id=>document.getElementById(id),zone=Intl.DateTimeFormat().resolvedOptions().timeZone,when=el('when')
const free=new URLSearchParams(location.search).get('call')==='free'
if(free){
 document.title='Free call with Rev Dr Jess'
 document.querySelector('article').innerHTML='<small>ONE-TO-ONE WITH REV DR JESS</small><h1>What would you love to bring to life?</h1><p>Bring a ChatGPT question, a creative project or something you’re working through. We’ll choose one focus and find a practical next step together.</p><a href="/bringing-the-light-to-ai/story">Back to Jess’s story ↗</a>'
 el('kind').innerHTML='<option>AI question</option><option>Creative project</option><option>Personal conversation</option>'
 document.querySelector('h2 + aside').textContent='Propose a time for a free Zoom call. Please keep personal details for the conversation.'
}
el('zone').textContent=zone
when.oninput=()=>when.setCustomValidity('')
el('request').onsubmit=e=>{
e.preventDefault()
const d=new Date(when.value)
if(!(d>Date.now())||d.getHours()!=+when.value.slice(11,13)){when.setCustomValidity('Choose a valid future time.');when.reportValidity();return}
const subject=(free?'Free call with Jess • ':'EARTH SCHOOL collaboration • ')+el('kind').value
const body=[el('who').value,el('kind').value,el('idea').value,when.value.replace('T',' ')+' ('+zone+')',d.toLocaleString('en-CA',{timeZone:'America/Halifax'})+' Atlantic'].join('\n\n')
el('result').textContent='If your email app didn’t open, copy these details to jessgoodvibesonly@gmail.com\n\n'+body
location.href='mailto:jessgoodvibesonly@gmail.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
}
</script></body></html>
`;
export function GET() {
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
