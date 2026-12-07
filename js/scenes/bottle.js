// Message in a Bottle: the sea at dusk. A bottle bobs in on the swell, its
// cork pops and a big rolled note opens out across the screen, the words
// appearing on it in ink as they're sung. When the next one comes, the old
// note rolls up and drifts away. Chorus = a red wax seal; gaps = the
// lighthouse beam sweeps the water.
import { el, css, anim, rand, sequencer, canvas, fontReady, room, lyric } from './lib.js';

const FAM = "'Homemade Apple', 'Caveat', cursive";

css('bottle', `
.sc-bottle .sky { position: absolute; inset: 0; background: linear-gradient(#1d2650 0%, #5a3d6e 34%, #c76a62 52%, #f2a65e 60%); }
.sc-bottle .sea { position: absolute; left: 0; right: 0; bottom: 0; height: 44%; }
.sc-bottle .sea canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-bottle .light { position: absolute; right: 7%; top: 42%; width: 2.4vmin; height: 15%; background: linear-gradient(#e8e2d4, #b9b1a2); clip-path: polygon(25% 0, 75% 0, 100% 100%, 0 100%); }
.sc-bottle .beam { position: absolute; right: 7.6%; top: 41%; width: 60vw; height: 10vmin; transform-origin: 100% 50%; translate: 0 -50%; opacity: 0;
  background: linear-gradient(270deg, rgba(255,240,190,.55), transparent); clip-path: polygon(0 0, 100% 45%, 100% 55%, 0 100%); pointer-events: none; }
.sc-bottle .note { position: absolute; left: 50%; top: 44%; width: var(--nw); height: calc(var(--nw) * .56); translate: -50% -50%; transform-origin: 50% 50%;
  padding: calc(var(--nw) * .06) calc(var(--nw) * .08); display: flex; color: #3a2414;
  background: radial-gradient(ellipse at 40% 35%, #f6e7c4, #e6cf9d 60%, #c9a86a); box-shadow: 0 calc(var(--nw) * .03) calc(var(--nw) * .07) rgba(30,10,30,.55); border-radius: 4px; }
.sc-bottle .note::before, .sc-bottle .note::after { content: ''; position: absolute; left: -2.5%; right: -2.5%; height: 9%; border-radius: 50%;
  background: linear-gradient(#b48b4f, #ecd6a6 45%, #9c7238); box-shadow: 0 4px 6px rgba(0,0,0,.3); }
.sc-bottle .note::before { top: -4%; }
.sc-bottle .note::after { bottom: -4%; }
.sc-bottle .note .txt { flex: 1; --ghost: 0; }
.sc-bottle .note .txt .lw:not(.wait) { animation: kk-bt .4s ease-out; }
@keyframes kk-bt { from { clip-path: inset(-30% 100% -30% -5%); opacity: .5; } to { clip-path: inset(-30% -5% -30% -5%); opacity: 1; } }
.sc-bottle .seal { position: absolute; right: 5%; bottom: 8%; width: calc(var(--nw) * .1); aspect-ratio: 1; border-radius: 48% 52% 50% 50%;
  background: radial-gradient(circle at 38% 32%, #e0474c, #9e1420 55%, #6b0a12); box-shadow: 0 3px 5px rgba(0,0,0,.4); }
.sc-bottle .btl { position: absolute; left: 0; top: 0; width: calc(var(--nw) * .2); height: calc(var(--nw) * .07); pointer-events: none; }
.sc-bottle .btl i { position: absolute; left: 0; top: 0; width: 76%; height: 100%; border-radius: 40% 20% 20% 40% / 50%; background: linear-gradient(rgba(140,200,170,.85), rgba(60,120,90,.85)); box-shadow: inset 0 3px 0 rgba(255,255,255,.4); }
.sc-bottle .btl b { position: absolute; left: 74%; top: 30%; width: 20%; height: 40%; background: rgba(80,140,110,.9); }
.sc-bottle .btl u { position: absolute; left: 92%; top: 28%; width: 8%; height: 44%; border-radius: 2px; background: #a77a44; }
`);

export default function bottle(root, ctx) {
  root.classList.add('sc-bottle');
  const { stage } = room(root, { floor: false, light: ['50%', '58%'], lightColor: 'rgba(255, 190, 120, .3)', grain: 0.1, vignette: 0.55 });
  el('div', 'sky', stage);
  el('div', 'light', stage);
  const beam = el('div', 'beam', stage);
  const cv = canvas(el('div', 'sea', stage));
  const air = el('div', null, stage);
  const seq = sequencer();
  let note = null, lyr = null, said = -1, t = 0;

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--nw', Math.round(Math.min(W * (W < H ? 0.94 : 0.76), H * 0.66 / 0.56)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    if (note) {
      const old = note;
      note = null;
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'scaleY(.08)', opacity: 1, offset: 0.4 }, { transform: 'translate(55%, 40%) scale(.1, .03)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => old.remove());
    }
    if (l.isGap) {
      anim(beam, [{ rotate: '8deg', opacity: 0 }, { rotate: '0deg', opacity: 1, offset: 0.2 }, { rotate: '-25deg', opacity: 1, offset: 0.8 }, { rotate: '-30deg', opacity: 0 }], { duration: 3200, easing: 'ease-in-out' });
      return;
    }
    // a bottle bobs in on the swell
    const W = root.clientWidth, H = root.clientHeight;
    const b = el('div', 'btl', air);
    el('i', null, b); el('b', null, b); el('u', null, b);
    anim(b, [{ transform: `translate(${-W * 0.2}px, ${H * 0.72}px) rotate(-8deg)` }, { transform: `translate(${W * 0.4}px, ${H * 0.66}px) rotate(6deg)`, offset: 0.7 }, { transform: `translate(${W * 0.42}px, ${H * 0.5}px) rotate(-30deg) scale(.6)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).finished.then(() => b.remove());
    const n = el('div', 'note', stage);
    note = n;
    const txt = el('div', 'txt', n);
    if (l.isChorus) el('div', 'seal', n);
    anim(n, [{ transform: 'scale(.18, .04)', opacity: 0 }, { transform: 'scale(.18, .04)', opacity: 1, offset: 0.05 }, { transform: 'scale(1, .06)', offset: 0.4 }, { transform: 'scale(1.01)', offset: 0.85 }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 520, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
    await fontReady(FAM);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, lineHeight: 1.45, maxSize: 110, gap: 0.3, fill: 0.92 });
    if (said >= 0) lyr.light(said);
  }

  function sea() {
    const { g, w, h } = cv;
    if (!w) return;
    g.clearRect(0, 0, w, h);
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#7a4a5e'); grd.addColorStop(0.15, '#3a2c52'); grd.addColorStop(1, '#0e1430');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    // the sun's glitter on the water
    for (let i = 0; i < 70; i++) {
      const y = (i / 70) ** 1.6 * h;
      const x = w * 0.5 + Math.sin(i * 12.9 + t * 1.5) * w * 0.04 * (1 + y / h * 3);
      g.fillStyle = `rgba(255, 200, 130, ${0.55 * (1 - y / h)})`;
      g.fillRect(x - (6 + y / h * 40) / 2, y, 6 + y / h * 40, 1.5 + y / h * 2);
    }
    // swells
    g.strokeStyle = 'rgba(255,255,255,.08)';
    for (let k = 0; k < 9; k++) {
      const y = h * (0.1 + k * 0.1) ** 1.2;
      g.beginPath();
      for (let x = 0; x <= w; x += 12) g.lineTo(x, y + Math.sin(x * 0.01 + t * (0.8 + k * 0.1) + k) * (2 + k));
      g.stroke();
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onTick({ dt }) { t += dt; sea(); },
    onReset() { note?.remove(); note = null; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); },
  };
}
