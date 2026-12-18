import {
  chunkSize,
  maxBytes,
  type Entry,
  type Library,
  type Kind,
} from "./library";
import { esc, player, stamp } from "./view";
const titles = {
  voice: "Voice transmission",
  news: "Announcement",
  discord: "Discord invitation",
  live: "Live gathering",
};
export const editorScript = `
for(const form of document.querySelectorAll('form[data-publish]')){
 const file=form.querySelector('input[type=file]'), output=form.querySelector('output'), button=form.querySelector('button');
 const local=form.querySelector('input[type=datetime-local]');
 if(local&&local.dataset.date){
   const d=new Date(local.dataset.date);
   local.value=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);
 }
 if(local)form.querySelector('small').textContent='Your local time · '+Intl.DateTimeFormat().resolvedOptions().timeZone;
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  button.disabled=true;output.textContent='Saving…';
  try{
    const data=new URLSearchParams(new FormData(form));
    if(local)data.set('date',new Date(local.value).toISOString().slice(0,16)+'Z');
    if(file&&file.files.length){
      const audio=file.files[0], format=audio.name.split('.').pop().toLowerCase();
      if(!['mp3','m4a','wav'].includes(format)||audio.size>${maxBytes}||audio.size<12)throw Error('Choose an MP3, M4A or WAV file up to 128 MB.');
      const id=crypto.randomUUID();
      for(let i=0;i<audio.size;i+=${chunkSize}){
        const res=await fetch(location.pathname+'?file='+id+'&part='+i/${chunkSize},{method:'POST',body:audio.slice(i,i+${chunkSize}),'headers':{'Content-Type':'application/octet-stream'}});
        if(!res.ok)throw Error('Upload interrupted. Check your connection and sign-in, then try again.');
        output.textContent='Uploading · '+Math.min(100,Math.round(100*(i+${chunkSize})/audio.size))+'%';
      }
      data.set('file',id);data.set('size',audio.size);data.set('format',format)
    }
    const res=await fetch(location.pathname,{method:'POST',body:data,headers:{Accept:'application/json'}});
    const result=await res.json();
    if(!res.ok||!result.ok)throw Error(result.error||'Your session may have expired. Sign in and retry.');
    location.assign(location.pathname+'?saved=1');
  }catch(err){output.textContent=err.message;button.disabled=false}
 })
}
`;
export function editor(lib: Library) {
  const revision = `<input name="revision" type="hidden" value="${esc(lib.revision)}">`;
  function compose(kind: Kind, e?: Entry) {
    const voice = kind === "voice",
      live = kind === "live",
      discord = kind === "discord";
    const today = new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10);
    return `<form method="post" data-publish>${revision}<input type="hidden" name="id" value="${e?.id || ""}"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="action" value="publish">
     ${discord ? "" : `<label>Title<input required maxlength="100" name="title" value="${esc(e?.title || "")}"></label>`}
     ${discord ? "" : live ? `<label>Gathering date and time<input required type="datetime-local" data-date="${e?.date || ""}"><small></small></label>` : `<label>Display date<input name="date" type="date" required value="${e?.date || today}"></label>`}
     ${voice ? `<label>${e ? "Replace recording (optional)" : "Recording"}<input type="file" accept=".mp3,.m4a,.wav" ${e ? "" : "required"}></label><small>MP3, M4A or WAV · up to 128 MB</small>` : ""}
     ${live || discord ? `<label>${live ? "Joining link" : "Discord invite link"}<input type="url" required name="url" maxlength="2000" placeholder="https://" value="${esc(e?.url || "")}"></label>` : ""}
     <label>${kind === "news" ? "Message" : "Description (optional)"}<textarea name="body" maxlength="2000" ${kind === "news" ? "required" : ""}>${esc(e?.body || "")}</textarea></label>
     <button>${e ? "Save and publish" : "Publish now"}</button><output aria-live="polite"></output></form>`;
  }
  const discord = lib.entries.find((e) => e.kind === "discord");
  return `<p class="sub">Publishing makes an item immediately visible to active members. Display dates sort the archive. Changing a post does not email your members.</p>
 <div class="grid"><div><h2>Publish to the Circle</h2>
 ${(["voice", "live", "news", "discord"] as Kind[]).map((k) => `<section class="edit"><details><summary>${k === "discord" && discord ? "Edit" : "＋"} ${titles[k]}</summary>${compose(k, k === "discord" ? discord : undefined)}</details></section>`).join("")}</div>
 <div><h2>Your library</h2><section>${
   lib.entries
     .map(
       (
         e,
       ) => `<article><span class="kicker">${titles[e.kind]} · ${e.published ? "Published" : "Hidden"}</span>${stamp(e)}<h3>${esc(e.title)}</h3>${e.audio ? player(e) : ""}
 <div class="tools"><form method="post">${revision}<input type="hidden" name="id" value="${e.id}"><input type="hidden" name="kind" value="${e.kind}"><button class="link" name="action" value="toggle">${e.published ? "Hide from members" : "Publish again"}</button></form></div>
 ${e.kind === "discord" ? "" : `<details><summary>Edit post</summary>${compose(e.kind, e)}</details>`}</article>`,
     )
     .join("") ||
   '<div class="soon"><strong>A fresh beginning</strong><p>Publish your first recording, gathering or note. You can edit it or hide it here at any time.</p></div>'
 }</section></div></div>`;
}
