// Skywriting: a bright afternoon sky. A little stunt plane writes each line
// in smoke, reaching each word as it's sung; the smoke is soft and wobbly
// at the edges. When the next line starts, the old one swells and drifts
// apart on the wind. Chorus = coloured air-show smoke; gaps = the plane
// loops a heart.
import { el, css, anim, rand, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Pacifico', cursive";
const PLANE = `<svg viewBox="0 0 64 28"><path d="M6 14c10-3 30-4 44-2l8-7h4l-4 9 4 1-4 2 4 9h-4l-8-7c-14 2-34 1-44-2z" fill="#d8262a"/><path d="M24 4h10l-3 9h-8zM24 24h10l-3-9h-8z" fill="#f3f3f3"/><circle cx="50" cy="13" r="2" fill="#1d3a5c"/></svg>`;

css('skywriting', `
.sc-skywriting .sky { position: absolute; inset: 0; background: linear-gradient(#2b78d6, #5aa3ec 45%, #a9d3f7 80%, #d6ecfb); }
.sc-skywriting .cloud { position: absolute; border-radius: 50%; background: #fff; filter: blur(6px); opacity: .85; }
.sc-skywriting .cloud::before, .sc-skywriting .cloud::after { content: ''; position: absolute; border-radius: 50%; background: inherit; }
.sc-skywriting .cloud::before { width: 60%; height: 120%; left: 15%; top: -55%; }
.sc-skywriting .cloud::after { width: 45%; height: 95%; left: 48%; top: -35%; }
.sc-skywriting .smoke { position: absolute; left: 7%; right: 7%; top: 12%; bottom: 22%; filter: url(#kk-smoke); }
.sc-skywriting .txt { position: absolute; inset: 0; color: #fff; text-shadow: 0 0 .06em #fff, 0 0 .22em rgba(255,255,255,.7); --ghost: 0; }
.sc-skywriting .txt .lw:not(.wait) { animation: kk-sky .5s ease-out; }
@keyframes kk-sky { from { clip-path: inset(-20% 100% -20% -10%); filter: blur(4px); } to { clip-path: inset(-20% -10% -20% -10%); filter: blur(0); } }
.sc-skywriting .txt.chorus .lw:nth-child(3n+1) { color: #ffd0d3; text-shadow: 0 0 .1em #ff5a64, 0 0 .3em rgba(255,90,100,.7); }
.sc-skywriting .txt.chorus .lw:nth-child(3n+2) { color: #d9ecff; text-shadow: 0 0 .1em #3d8bff, 0 0 .3em rgba(61,139,255,.7); }
.sc-skywriting .pl { position: absolute; left: 0; top: 0; width: clamp(40px, 7vmin, 90px); transition: translate .5s cubic-bezier(.4,0,.3,1); filter: drop-shadow(0 6px 6px rgba(0,40,90,.25)); z-index: 2; }
.sc-skywriting .pl svg { display: block; width: 100%; }
.sc-skywriting .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 13%; background: linear-gradient(#5d9c4d, #3c7034); }
.sc-skywriting .ground::before { content: ''; position: absolute; left: 0; right: 0; top: -30%; height: 40%; background: radial-gradient(ellipse 30% 100% at 20% 100%, #4f8a43 60%, transparent 62%), radial-gradient(ellipse 40% 100% at 75% 100%, #57934a 60%, transparent 62%); }
`);

export default function skywriting(root, ctx) {
  root.classList.add('sc-skywriting');
  const { stage } = room(root, { floor: false, light: ['80%', '0%'], lightColor: 'rgba(255, 250, 220, .5)', grain: 0.06, vignette: 0.25 });
  el('div', 'sky', stage);
  const clouds = [[8, 18, 16], [70, 10, 22], [40, 62, 14], [85, 52, 12]].map(([x, y, w]) => {
    const c = el('div', 'cloud', stage);
    c.style.cssText = `left:${x}%; top:${y}%; width:${w}vmin; height:${w * 0.42}vmin;`;
    return { c, x, v: rand(0.3, 0.8) };
  });
  el('div', 'ground', stage);
  // a soft wobble on the smoke's edges
  const defs = el('div', null, stage);
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="kk-smoke" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"><animate attributeName="seed" values="3;9;3" dur="8s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".8"/></filter></svg>`;
  const sky = el('div', 'smoke', stage);
  const pl = el('div', 'pl', stage);
  pl.innerHTML = PLANE;
  const seq = sequencer();
  let txt = null, lyr = null, said = -1, t = 0;

  function goTo(i) {
    const s = lyr?.spans[i];
    if (!s) return;
    const r = s.getBoundingClientRect(), b = root.getBoundingClientRect();
    pl.style.translate = `${r.right - b.left}px ${r.top - b.top + r.height * 0.25}px`;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (txt) {
      const old = txt;
      txt = null;
      anim(old, [{ opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }, { opacity: 0, transform: `scale(1.15) translate(${rand(3, 8)}%, -6%)`, filter: 'blur(14px)' }], { duration: 1600, easing: 'ease-out' }).finished.then(() => old.remove());
    }
    if (l.isGap) {
      const W = root.clientWidth, H = root.clientHeight;
      anim(pl, [0, 1, 2, 3, 4].map((k) => ({ translate: `${W * (0.5 + 0.2 * Math.sin(k * Math.PI / 2))}px ${H * (0.4 - 0.15 * Math.cos(k * Math.PI / 2))}px` })), { duration: 2400, easing: 'ease-in-out', fill: 'none' });
      return;
    }
    txt = el('div', 'txt', sky);
    await fontReady(FAM);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, lineHeight: 1.25, maxSize: 170, gap: 0.24, fill: 0.92 });
    if (said >= 0) { lyr.light(said); goTo(said); }
    else if (lyr.spans[0]) { const r = lyr.spans[0].getBoundingClientRect(), b = root.getBoundingClientRect(); pl.style.translate = `${r.left - b.left - 60}px ${r.top - b.top}px`; }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); goTo(index); },
    onTick({ dt }) {
      t += dt;
      clouds.forEach((c) => { c.c.style.transform = `translateX(${Math.sin(t * 0.05 * c.v) * 4}vw)`; });
    },
    onReset() { sky.textContent = ''; txt = null; lyr = null; },
    destroy() { seq.cancel(); },
  };
}
