// Foggy Mirror: a steamed-up bathroom mirror over the sink. A fingertip
// wipes each word into the fog as it's sung, and through the strokes you
// see the bright bathroom behind you, sharp. Water runs down from a few of
// the letters. The next line starts with the steam rolling back over the
// old one. Chorus = a smiley in the corner; gaps = steam only.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Caveat', cursive";
// what the mirror reflects: a warm bathroom, tiles and a lamp
const REFLECT = 'radial-gradient(ellipse at 70% 15%, #fff8e6 0%, #ffe2b0 18%, transparent 40%), linear-gradient(90deg, rgba(0,0,0,.18) 1px, transparent 1px) 0 0 / 7vmin 7vmin, linear-gradient(rgba(0,0,0,.18) 1px, transparent 1px) 0 0 / 7vmin 7vmin, linear-gradient(160deg, #9fd6d2, #5fa9b0 50%, #2f6f7d)';

css('mirror', `
.sc-mirror .tiles { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.12) 2px, transparent 2px) 0 0 / 9vmin 4.5vmin, linear-gradient(rgba(0,0,0,.12) 2px, transparent 2px) 0 0 / 9vmin 4.5vmin, linear-gradient(#eef1ee, #d7dcd8); }
.sc-mirror .frame { position: absolute; left: 50%; top: 46%; width: var(--mw); height: var(--mh); translate: -50% -50%; border-radius: calc(var(--mw) * .03); padding: calc(var(--mw) * .018);
  background: linear-gradient(135deg, #f4f6f7, #a6b0b6 40%, #e7ebed 60%, #8c979d); box-shadow: 0 calc(var(--mw) * .03) calc(var(--mw) * .06) rgba(0,0,0,.3); }
.sc-mirror .glass { position: relative; height: 100%; border-radius: calc(var(--mw) * .018); overflow: hidden; background: ${REFLECT}; }
.sc-mirror .blurred { position: absolute; inset: -5%; background: inherit; filter: blur(14px); }
.sc-mirror .fog { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 120%, rgba(255,255,255,.92), rgba(240,246,246,.82) 60%, rgba(230,240,240,.72)); transition: opacity 1.2s; }
.sc-mirror .fog::after { content: ''; position: absolute; inset: 0; opacity: .5;
  background: radial-gradient(circle at 20% 30%, rgba(255,255,255,.8) 1px, transparent 2px) 0 0 / 9px 11px, radial-gradient(circle at 60% 70%, rgba(255,255,255,.7) 1.5px, transparent 2.5px) 0 0 / 14px 13px; }
.sc-mirror .field { position: absolute; left: 7%; right: 7%; top: 9%; bottom: 12%; }
.sc-mirror .txt { position: absolute; inset: 0; --ghost: 0; color: transparent; }
.sc-mirror .txt .lw { background: ${REFLECT}; background-attachment: fixed; -webkit-background-clip: text; background-clip: text; filter: drop-shadow(0 0 .02em rgba(255,255,255,.8)); }
.sc-mirror .txt .lw:not(.wait) { animation: kk-mr .38s ease-out; }
@keyframes kk-mr { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -5% -20% 0); } }
.sc-mirror .drip { position: absolute; width: .07em; border-radius: 0 0 99px 99px; background: ${REFLECT}; background-attachment: fixed; opacity: .9; transform-origin: top; animation: kk-drip 3s ease-in forwards; }
@keyframes kk-drip { from { transform: scaleY(0); } to { transform: scaleY(1); } }
.sc-mirror .smile { position: absolute; right: 6%; top: 6%; width: 14%; aspect-ratio: 1; }
.sc-mirror .smile path, .sc-mirror .smile circle { fill: none; stroke: rgba(255,255,255,.95); stroke-width: 6; stroke-linecap: round; }
.sc-mirror .sink { position: absolute; left: 50%; bottom: -6%; width: calc(var(--mw) * .7); height: 12%; translate: -50% 0; border-radius: 20px 20px 0 0; background: linear-gradient(#fff, #dfe4e4); box-shadow: 0 -4px 12px rgba(0,0,0,.12); }
.sc-mirror .tap { position: absolute; left: 50%; bottom: 5%; width: calc(var(--mw) * .05); height: 6%; translate: -50% 0; border-radius: 6px 6px 0 0; background: linear-gradient(90deg, #8c979d, #f4f6f7, #8c979d); }
`);

export default function mirror(root, ctx) {
  root.classList.add('sc-mirror');
  const { stage } = room(root, { floor: false, light: ['60%', '-10%'], lightColor: 'rgba(255, 245, 225, .45)', grain: 0.07, vignette: 0.35 });
  el('div', 'tiles', stage);
  const frame = el('div', 'frame', stage);
  const glass = el('div', 'glass', frame);
  el('div', 'blurred', glass);
  const fog = el('div', 'fog', glass);
  const field = el('div', 'field', glass);
  el('div', 'tap', stage);
  el('div', 'sink', stage);
  const seq = sequencer();
  let txt = null, lyr = null, said = -1, smile = null;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--mw', Math.round(W * (W < H ? 0.92 : 0.78)) + 'px');
    root.style.setProperty('--mh', Math.round(H * 0.78) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    if (txt) {
      const old = txt;
      txt = null;
      anim(old, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(10px)' }], { duration: 450, easing: 'ease-in' }).finished.then(() => old.remove());
    }
    if (smile && !l.isChorus) { const s = smile; smile = null; anim(s, [{ opacity: 1 }, { opacity: 0 }], 1200).finished.then(() => s.remove()); }
    if (l.isGap) return;
    if (l.isChorus && !smile) {
      smile = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      smile.setAttribute('class', 'smile');
      smile.setAttribute('viewBox', '0 0 100 100');
      smile.innerHTML = '<circle cx="50" cy="50" r="42"/><path d="M34 38v6M66 38v6M28 60c10 16 34 16 44 0"/>';
      glass.appendChild(smile);
    }
    txt = el('div', 'txt', field);
    await fontReady(FAM, 700);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 700, lineHeight: 1.05, maxSize: 190, gap: 0.24 });
    if (said >= 0) lyr.light(said);
  }

  function drip(i) {
    const s = lyr?.spans[i];
    if (!s || Math.random() > 0.45) return;
    const d = el('div', 'drip', txt);
    const len = rand(0.4, 1.4);
    d.style.cssText = `left:${s.offsetLeft + s.offsetWidth * rand(0.2, 0.8)}px; top:${s.offsetTop + s.offsetHeight * 0.78}px; height:${len}em; font-size:${lyr.size}px;`;
  }

  return {
    meta: 'dark',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); setTimeout(() => drip(index), 400); },
    onReset() { field.textContent = ''; txt = null; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
