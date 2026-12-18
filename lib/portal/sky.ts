// A spectrum of sound wrapped around Jess's peace mark.
export function sky() {
  let seed = 189;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const draw = (n:number,f:(i:number)=>string) => Array.from({length:n},(_,i)=>f(i)).join("");
  const lines = draw(41,i=>{
    const y = i/40;
    return `<path opacity="${(.35+.48*Math.sin(Math.PI*y)).toFixed(2)}" d="M-10 ${170+60*y} C120 ${205-220*y} 150 ${10+205*y} 280 ${140+117*y} S470 ${380-185*y} 660 ${75+183*y}"/>`;
  });
  const dust=draw(210,()=>`<circle cx="${Math.round(random()*630)}" cy="${Math.round(random()*380)}" r="${(.25+random()**4*1.55).toFixed(1)}" opacity="${random().toFixed(2)}" fill="${['#b697ff','#6cffff','#ff8ada','#fff'][Math.floor(random()*4)]}"/>`);
  const rays=draw(110,i=>{
    const y=Math.round(9+random()*20+Math.sin(i*.4)*7);
    return `<path d="M0 -119v-${y}" transform="rotate(${(i*360/110).toFixed(2)})" stroke="hsl(${Math.round((322+i*3.27)%360)} 100% 70%)" opacity=".75" stroke-width="1.7" stroke-linecap="round"/>`;
  });
  return `<svg viewBox="0 0 640 380" class="sky" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
   <linearGradient id="fade"><stop stop-color="black"/><stop offset=".2" stop-color="white"/><stop offset=".8" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
   <mask id="fadeEdges"><rect width="640" height="380" fill="url(#fade)"/></mask>
   <linearGradient id="wave" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#000"/><stop offset=".17" stop-color="#16ffd4"/><stop offset=".32" stop-color="#349eff"/><stop offset=".5" stop-color="#9964ff"/><stop offset=".74" stop-color="#ff37bb"/><stop offset=".91" stop-color="#ff7e48"/><stop offset="1" stop-color="#ffe86d"/></linearGradient>
   <linearGradient id="neon" x1="0" y1=".8" x2=".85" y2="0"><stop stop-color="#4efeff"/><stop offset=".24" stop-color="#8475ff"/><stop offset=".57" stop-color="#ff39bf"/><stop offset=".81" stop-color="#ff7067"/><stop offset="1" stop-color="#ffe96a"/></linearGradient>
   <radialGradient id="halo"><stop stop-color="#000"/><stop offset=".58" stop-color="#030107"/><stop offset=".69" stop-color="#41207c"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
   <filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
   <path id="peace" d="M0 -96a96 96 0 1 1 0 192a96 96 0 1 1 0 -192M0 -96V96 M-68 68L0 0L68 68" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
   <path id="star" d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12"/>
  </defs>
  ${dust}<g mask="url(#fadeEdges)" stroke="url(#wave)" stroke-width="1.15" fill="none">${lines}</g>
  <g transform="translate(372 188)"><circle r="164" fill="url(#halo)"/>${rays}
  <circle r="111" fill="black" stroke="url(#neon)" stroke-width=".7"/>
  <use href="#peace" stroke="url(#neon)" stroke-width="16" filter="url(#blur)"/>
  <use href="#peace" stroke="url(#neon)" stroke-width="12"/><use href="#peace" stroke="white" opacity=".83" stroke-width="2.5"/>
  </g><use href="#star" x="181" y="62" fill="#66fff1"/><use href="#star" x="532" y="97" fill="#fff597"/><use href="#star" x="225" y="303" fill="#f9a9fa"/><use href="#star" x="503" y="325" fill="#ac9cff"/>
  </svg>`;
}
