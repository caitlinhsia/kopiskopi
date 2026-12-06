// Latte Art: looking down into a big cup. The jug pours each line into the
// crema in loopy milk foam; the old one swirls round the cup and melts
// back in. Chorus = a foam heart blooms behind the words; gaps = a rosetta.
import { el, css, anim, rand, sequencer, write, fitRows, fontReady, clamp, svg } from './lib.js';

css('latte', `
.sc-latte { background: radial-gradient(ellipse at 40% 30%, #6d4a32, #3a2416 70%); display: grid; place-items: center; overflow: hidden; }
.sc-latte::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 2px, transparent 2px 38px); }
.sc-latte .saucer { position: relative; width: min(94vmin, 90vw); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #f6f2ea 55%, #d8d0c2 70%, #efe9de 71%);
  box-shadow: 0 2vmin 4vmin rgba(0,0,0,.45); display: grid; place-items: center; }
.sc-latte .cup { position: relative; width: 82%; aspect-ratio: 1; border-radius: 50%; background: #fbf8f2; box-shadow: inset 0 -.6vmin 1.2vmin rgba(0,0,0,.15), 0 .8vmin 1.6vmin rgba(0,0,0,.25); display: grid; place-items: center; }
.sc-latte .handle { position: absolute; right: -9%; top: 44%; width: 14%; height: 12%; border-radius: 0 50% 50% 0; background: #f4f0e8; box-shadow: 0 .5vmin 1vmin rgba(0,0,0,.2); }
.sc-latte .coffee { position: relative; width: 88%; aspect-ratio: 1; border-radius: 50%; overflow: hidden;
  background: radial-gradient(circle at 50% 50%, #c8834a 0, #a8622c 45%, #7b4119 80%, #5a2c10); box-shadow: inset 0 0 3vmin rgba(40,15,0,.6); }
.sc-latte .ring { position: absolute; inset: 0; border-radius: 50%; border: .5vmin solid rgba(255,230,200,.35); opacity: 0; }
.sc-latte .foam { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: 78%; text-align: center; z-index: 2;
  font: 400 var(--fs, 40px)/1.15 'Pacifico', cursive; color: #fff6e6; text-shadow: 0 0 .12em #fff6e6, 0 0 .4em rgba(255,240,220,.6); filter: blur(.4px); }
.sc-latte .foam.gone { transition: opacity 1s, filter 1s; opacity: 0; filter: blur(8px); }
.sc-latte .jug { position: absolute; left: 0; top: 0; z-index: 3; width: 0; height: 0; transition: opacity .3s; }
.sc-latte .jug::before { content: ''; position: absolute; left: -.4vmin; bottom: 0; width: .8vmin; height: 16vmin; background: linear-gradient(rgba(255,250,240,.2), #fffaf0); border-radius: .4vmin; }
.sc-latte .jug::after { content: ''; position: absolute; left: -2vmin; bottom: 15vmin; width: 9vmin; height: 7vmin; border-radius: 1vmin 1vmin 2vmin 2vmin; background: linear-gradient(90deg, #8d939b, #eef1f4 45%, #9aa0a8); transform: rotate(-35deg); }
.sc-latte svg.art { position: absolute; inset: 8%; width: 84%; height: 84%; z-index: 1; overflow: visible; }
.sc-latte svg.art path { fill: rgba(255,244,228,.55); filter: blur(2px); }
`);

const HEART = 'M50 88 C 18 66 8 46 16 30 C 24 14 42 16 50 32 C 58 16 76 14 84 30 C 92 46 82 66 50 88 Z';
const ROSETTA = 'M50 92 L50 20 M30 30 C 40 24 60 24 70 30 M26 42 C 40 34 60 34 74 42 M24 54 C 40 46 60 46 76 54 M26 66 C 40 58 60 58 74 66 M32 78 C 42 72 58 72 68 78';

export default function latte(root, ctx) {
  root.classList.add('sc-latte');
  const saucer = el('div', 'saucer', root);
  const cup = el('div', 'cup', saucer);
  el('div', 'handle', cup);
  const coffee = el('div', 'coffee', cup);
  const jug = el('div', 'jug', coffee);
  jug.style.opacity = 0;
  const seq = sequencer();
  let cur = null, art = null, spin = 0;

  function drawArt(d, stroke) {
    art?.remove();
    const s = svg('svg', { class: 'art', viewBox: '0 0 100 100' }, coffee);
    const p = svg('path', { d }, s);
    if (stroke) Object.assign(p.style, { fill: 'none', stroke: 'rgba(255,244,228,.7)', strokeWidth: 6, strokeLinecap: 'round' });
    anim(s, [{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1200, easing: 'cubic-bezier(.2,.8,.3,1)' });
    art = s;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (cur) {
      const old = cur.el;
      old.getAnimations().forEach((a) => a.finish?.());
      anim(old, [{ transform: 'rotate(0) scale(1)' }, { transform: `rotate(${rand(60, 120)}deg) scale(.7)` }], { duration: 1100, easing: 'ease-in' });
      old.classList.add('gone');
      setTimeout(() => old.remove(), 1100);
      cur = null;
    }
    if (art) { const a = art; art = null; anim(a, [{ opacity: 1 }, { opacity: 0, transform: 'rotate(90deg) scale(.6)' }], 900).finished.then(() => a.remove()); }
    if (l.isGap) { drawArt(ROSETTA, true); return; }
    if (l.isChorus) drawArt(HEART);
    await fontReady("'Pacifico'");
    if (!alive()) return;
    const D = coffee.clientWidth;
    const W = D * 0.74, H = D * 0.5;
    const { size } = fitRows(l.text, { family: "'Pacifico'", weight: 400, maxWidth: W, maxHeight: H, maxSize: H * 0.4, lineHeight: 1.15 });
    coffee.style.setProperty('--fs', size + 'px');
    jug.style.opacity = 1;
    cur = write(coffee, l.text, { cls: 'foam', duration: clamp(l.duration * 0.55, 500, 2800), maxWidth: W, alive, pen: jug });
    anim(cur.el, [{ filter: 'blur(3px)' }, { filter: 'blur(.4px)' }], { duration: 800 });
    cur.done.then(() => { if (alive()) jug.style.opacity = 0; });
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) {
      if (b.bar !== 0) return;
      const r = el('div', 'ring', coffee);
      anim(r, [{ transform: 'scale(.3)', opacity: 0.7 * b.level }, { transform: 'scale(1.05)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).finished.then(() => r.remove());
    },
    onTick({ dt, playing }) {
      if (playing) spin += dt * 2;
      if (art) art.style.rotate = (Math.sin(spin * 0.3) * 4).toFixed(2) + 'deg';
    },
    onTrack() { cur?.el.remove(); cur = null; },
    destroy() { seq.cancel(); },
  };
}
