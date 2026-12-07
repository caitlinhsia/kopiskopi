// Beach Writing: looking straight down at the sand near the water. A stick
// scratches each word deep into it as it's sung; when the next line comes,
// a wave rolls up over the old writing and leaves the sand dark and wet.
// Chorus = a heart drawn round the words; gaps = a wave just laps.
import { el, css, anim, rand, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Caveat', cursive";

css('sand', `
.sc-sand .beach { position: absolute; inset: 0; background:
  radial-gradient(circle at 20% 30%, rgba(120,80,40,.25) .6px, transparent 1.4px) 0 0 / 5px 6px,
  radial-gradient(circle at 70% 60%, rgba(255,255,255,.35) .6px, transparent 1.4px) 0 0 / 7px 5px,
  radial-gradient(ellipse at 40% 30%, #f1dcb2, #e2c48f 60%, #cfae74); }
.sc-sand .wet { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(120,90,50,.55), rgba(120,90,50,.15) 60%, transparent); opacity: 0; pointer-events: none; }
.sc-sand .sea { position: absolute; left: -10%; right: -10%; top: -40%; height: 46%; pointer-events: none;
  background: linear-gradient(#1f8fa0, #3fb6c0 70%, rgba(180,235,235,.9) 92%, rgba(255,255,255,.95) 96%, transparent);
  -webkit-mask: radial-gradient(60% 40% at 50% 0, #000 70%, transparent 71%) 0 100% / 18% 40% repeat-x, linear-gradient(#000 70%, transparent 70%);
  mask: radial-gradient(60% 40% at 50% 0, #000 70%, transparent 71%) 0 100% / 18% 40% repeat-x, linear-gradient(#000 70%, transparent 70%); }
.sc-sand .field { position: absolute; left: 7%; right: 7%; top: 14%; bottom: 18%; }
.sc-sand .txt { position: absolute; inset: 0; color: #a4804c; --ghost: 0;
  text-shadow: 0 -.025em 0 rgba(90,60,25,.65), 0 .03em 0 rgba(255,245,220,.75), 0 0 .02em rgba(90,60,25,.4); }
.sc-sand .txt .lw:not(.wait) { animation: kk-sand .4s ease-out; }
@keyframes kk-sand { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -5% -20% 0); } }
.sc-sand .heart { position: absolute; inset: -4% -2%; pointer-events: none; }
.sc-sand .heart path { fill: none; stroke: #a4804c; stroke-width: 5; stroke-linecap: round; filter: drop-shadow(0 -1px 0 rgba(90,60,25,.6)) drop-shadow(0 2px 0 rgba(255,245,220,.7)); stroke-dasharray: 2600; stroke-dashoffset: 2600; transition: stroke-dashoffset 1.6s ease-in-out; }
.sc-sand .heart.go path { stroke-dashoffset: 0; }
.sc-sand .shell { position: absolute; width: 5vmin; aspect-ratio: 1.1; border-radius: 50% 50% 46% 46% / 60% 60% 40% 40%; background: repeating-conic-gradient(from -60deg at 50% 100%, #f7e3d0 0 8deg, #e9bfa0 8deg 14deg); rotate: 20deg; box-shadow: 2px 3px 4px rgba(90,60,25,.35); }
.sc-sand .stick { position: absolute; left: 0; top: 0; width: 34vmin; height: 1.6vmin; border-radius: 99px; transform-origin: 0 50%; rotate: -55deg;
  background: linear-gradient(#a37a4c, #6b4a28); box-shadow: 6px 10px 10px rgba(90,60,25,.35); transition: translate .25s cubic-bezier(.3,.8,.3,1); pointer-events: none; }
`);

export default function sand(root, ctx) {
  root.classList.add('sc-sand');
  const { stage } = room(root, { floor: false, light: ['30%', '0%'], lightColor: 'rgba(255, 250, 230, .35)', grain: 0.12, vignette: 0.3 });
  el('div', 'beach', stage);
  const wet = el('div', 'wet', stage);
  [[8, 78], [88, 70], [80, 14]].forEach(([x, y]) => { const s = el('div', 'shell', stage); s.style.left = x + '%'; s.style.top = y + '%'; s.style.rotate = rand(-40, 40) + 'deg'; });
  const field = el('div', 'field', stage);
  const sea = el('div', 'sea', stage);
  const stick = el('div', 'stick', stage);
  const seq = sequencer();
  let txt = null, lyr = null, said = -1;

  function wave(big) {
    anim(sea, [{ transform: 'translateY(0)' }, { transform: `translateY(${big ? 175 : 40}%)`, offset: 0.45 }, { transform: 'translateY(0)' }], { duration: big ? 1300 : 1600, easing: 'cubic-bezier(.45,0,.4,1)' });
    if (big) anim(wet, [{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 4200, easing: 'ease-out' });
  }
  function goTo(i) {
    const s = lyr?.spans[i];
    if (!s) return;
    const r = s.getBoundingClientRect(), b = root.getBoundingClientRect();
    stick.style.translate = `${r.right - b.left}px ${r.bottom - b.top - r.height * 0.3}px`;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) { wave(false); return; }
    if (txt) {
      const old = txt;
      txt = null;
      wave(true);
      anim(old, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 1, filter: 'blur(0)', offset: 0.3 }, { opacity: 0, filter: 'blur(5px)' }], { duration: 900, easing: 'ease-out' }).finished.then(() => old.remove());
      await new Promise((r) => setTimeout(r, 450));
      if (!alive()) return;
    }
    txt = el('div', 'txt', field);
    await fontReady(FAM, 700);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 700, lineHeight: 1.02, maxSize: 180, gap: 0.24, fill: l.isChorus ? 0.8 : 0.94 });
    if (l.isChorus) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      h.setAttribute('class', 'heart');
      h.setAttribute('viewBox', '0 0 400 300');
      h.setAttribute('preserveAspectRatio', 'none');
      h.innerHTML = '<path d="M200 285 C 60 210, 8 140, 20 80 C 32 20, 120 4, 200 70 C 280 4, 368 20, 380 80 C 392 140, 340 210, 200 285 Z"/>';
      txt.appendChild(h);
      requestAnimationFrame(() => h.classList.add('go'));
    }
    if (said >= 0) { lyr.light(said); goTo(said); }
  }

  return {
    meta: 'dark',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); goTo(index); },
    onReset() { field.textContent = ''; txt = null; lyr = null; },
    destroy() { seq.cancel(); },
  };
}
