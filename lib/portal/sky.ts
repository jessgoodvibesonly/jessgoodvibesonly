// Original panoramic illustration. Repeatable positions keep the sky still across visits.
export function sky() {
  let seed = 214;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function series(n: number, draw: (i: number) => string) {
    return Array.from({ length: n }, (_, i) => draw(i)).join("");
  }
  const stars = series(
    430,
    () =>
      `<circle cx="${Math.floor(random() * 1440)}" cy="${Math.floor(random() * 240)}" r="${(0.2 + random() ** 4 * 1.3).toFixed(1)}" opacity=".${3 + Math.floor(random() * 7)}"/>`,
  );
  const peaks = ["#995b82", "#633f71", "#3a315d", "#212043"]
    .map((fill, j) => {
      let h = 0;
      const ridge = series(361, (i) => {
        h = h * 0.9 + (random() - 0.5) * 7;
        const x = i * 4,
          side = Math.min(1, Math.abs(x - 1000) / 400);
        const y =
          242 +
          j * 12 -
          side *
            (92 -
              9 * j +
              40 * Math.sin(i / 24 + j) +
              24 * Math.cos(i / 15 + 3 * j) +
              13 * Math.sin(i / 6)) +
          h;
        return " " + x + " " + Math.round(y);
      });
      return `<path d="M0 272 L${ridge} L1440 272Z" fill="${fill}"/>`;
    })
    .join("");
  const reflections = series(330, (i) => {
    const y = i / 3.5,
      r = 18 + y * 0.66;
    return `<path d="M${Math.round(1000 + (random() - 0.5) * r * 2)} ${(269 + y).toFixed(1)}h${Math.ceil(random() * r * 0.65)}" stroke="#ffe1a2" opacity="${(random() * 0.64 * (1 - y / 100)).toFixed(2)}"/>`;
  });
  const trees = series(148, (i) => {
    const x = i < 100 ? i * 8 : 1210 + (i - 100) * 5;
    const t = i < 100 ? (800 - x) / 800 : (x - 1210) / 230;
    return `<use href="#pine" transform="translate(${x} ${Math.round(292 + 60 * t)}) scale(${(0.08 + (1.2 + random() * 2) * t).toFixed(2)})"/>`;
  });
  return `<svg class="sky" viewBox="0 0 1440 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
  <defs>
  <radialGradient id="dusk" cx="70%" cy="77%" r="74%"><stop stop-color="#ffbc86"/><stop offset=".19" stop-color="#d27390"/><stop offset=".37" stop-color="#71477d"/><stop offset=".64" stop-color="#352960"/><stop offset="1" stop-color="#10132f"/></radialGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="#bd7791"/><stop offset=".25" stop-color="#644675"/><stop offset="1" stop-color="#191832"/></linearGradient>
  <radialGradient id="glow"><stop stop-color="#fffbe3"/><stop offset=".45" stop-color="#ffca8e" stop-opacity=".52"/><stop offset="1" stop-color="#f294ac" stop-opacity="0"/></radialGradient>
  <linearGradient id="shade"><stop stop-color="#0d0e26" stop-opacity=".98"/><stop offset=".37" stop-color="#15132f" stop-opacity=".78"/><stop offset=".62" stop-color="#15132f" stop-opacity="0"/></linearGradient>
  <path id="pine" fill="#111128" d="M0 3h-9l6-10h-5l6-9h-5l5-9h-4l5-9h-3l4-17 4 17h-3l5 9h-4l5 9h-5l6 9h-5l6 10Z"/>
  <path id="spark" d="M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10" fill="#fff6d3"/>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch"/></filter>
  </defs>
  <rect width="1440" height="360" fill="url(#dusk)"/><g fill="#fff4c9">${stars}</g>
  <g transform="translate(1000 144)" stroke="#ffe1a6" fill="none">
  <circle r="188" fill="url(#glow)" stroke="none"/><circle r="127" opacity=".54" stroke-width=".7"/><circle r="117" opacity=".67" stroke-dasharray="1 6"/><circle r="83" opacity=".72" stroke-width=".8"/>
  ${series(72, (i) => `<path transform="rotate(${i * 5})" d="M0 -64v-${i % 6 === 0 ? 16 : i % 2 === 0 ? 10 : 5}" stroke-width=".8" opacity=".72"/>`)}
  <circle r="53" fill="#fff1c7"/><path d="M-26 -46 A53 53 0 0 1 34 41 A54 54 0 0 0 -26 -46" fill="#fffbe7"/>
  </g><use href="#spark" x="1000" y="17"/><use href="#spark" x="873" y="144"/><use href="#spark" x="1127" y="144"/><use href="#spark" x="755" y="62"/><use href="#spark" x="1244" y="78"/>
  ${peaks}<rect y="268" width="1440" height="92" fill="url(#water)"/>
  ${series(195, () => `<path stroke="#facabf" opacity=".22" d="M${Math.floor(random() * 980 + 480)} ${Math.floor(269 + random() * 91)}h${Math.round(4 + random() * 48)}"/>`)}
  ${reflections}<path fill="#111128" d="M0 267L610 267L859 298L670 317L920 360H0ZM1440 270L1144 296L1254 313L1100 360H1440Z"/>${trees}
  <rect width="1440" height="360" opacity=".12" filter="url(#grain)"/><rect width="1440" height="360" fill="url(#shade)"/></svg>`;
}
