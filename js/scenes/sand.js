// Beach Writing: looking straight down at the sand. A stick scratches each
// line into it; when the next line comes, a wave rolls up, swallows the
// old writing and leaves the sand dark and wet. Little waves lap on the
// beat. Chorus = a heart drawn round the words; gaps = footprints wander by.
import { el, css, anim, rand, pick, sequencer, write, fitRows, fontReady, clamp, svg, chance } from './lib.js';

css('sand', `
.sc-sand { overflow: hidden; background:
  radial-gradient(rgba(120,85,40,.18) 1px, transparent 1.6px) 0 0 / 5px 5px,
  radial-gradient(rgba(255,250,235,.35) 1px, transparent 1.6px) 2px 3px / 7px 7px,
  linear-gradient(#ecd2a2, #e2c08a 55%, #c9a26a); }
.sc-sand .wet { position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: linear-gradient(transparent, rgba(110,80,45,.38) 30%, rgba(90,65,40,.5)); }
.sc-sand .sea { position: absolute; left: -5%; right: -5%; bottom: 0; height: 15%; background: linear-gradient(rgba(70,170,180,.75), #1f7f93);
  -webkit-mask: radial-gradient(28px 18px at 50% 0, transparent 98%, #000) 0 0 / 56px 100%; mask: radial-gradient(28px 18px at 50% 0, transparent 98%, #000) -28px 10px / 56px 100%; }
.sc-sand .sea::before { content: ''; position: absolute; left: 0; right: 0; top: 6px; height: 10px; background: rgba(255,255,255,.75); filter: blur(2px); }
.sc-sand .wave { position: absolute; left: -10%; right: -10%; top: 100%; height: 130%; z-index: 4; pointer-events: none;
  background: linear-gradient(rgba(255,255,255,.95), rgba(150,215,220,.85) 6%, rgba(50,150,165,.85) 30%, #1f7f93 60%); border-radius: 46% 54% 0 0 / 7% 9% 0 0; }
.sc-sand .writing { position: absolute; left: 7%; right: 7%; top: 42%; translate: 0 -50%; text-align: center; z-index: 2;
  font: 700 var(--fs, 60px)/1.05 'Caveat', cursive; color: rgba(112,78,40,.78); text-shadow: 0 -2px 1px rgba(80,52,22,.55), 0 2px 1px rgba(255,244,215,.7); }
.sc-sand .writing.gone { transition: opacity .6s, filter .6s; opacity: 0; filter: blur(6px); }
.sc-sand .stick { position: absolute; left: 0; top: 0; z-index: 3; width: 0; height: 0; }
.sc-sand .stick::before { content: ''; position: absolute; left: -.6vmin; bottom: 0; width: 1.2vmin; height: 22vmin; border-radius: .6vmin; transform: rotate(28deg); transform-origin: 50% 100%;
  background: linear-gradient(90deg, #6f4a24, #a7773f, #5d3d1c); box-shadow: 1.4vmin 1.6vmin 1.2vmin rgba(70,45,15,.3); }
.sc-sand svg.ring { position: absolute; overflow: visible; z-index: 2; pointer-events: none; }
.sc-sand svg.ring path { fill: none; stroke: rgba(112,78,40,.7); stroke-width: 5; stroke-linecap: round; filter: drop-shadow(0 2px 0 rgba(255,244,215,.7)); }
.sc-sand .print { position: absolute; width: 2.6vmin; height: 5vmin; border-radius: 50% 50% 45% 45%; background: rgba(110,75,38,.35); box-shadow: inset 0 2px 2px rgba(60,40,15,.35); z-index: 1; }
.sc-sand .shell { position: absolute; width: 4vmin; height: 3.4vmin; border-radius: 50% 50% 10% 10%; background: repeating-linear-gradient(90deg, #fff1e3 0 4px, #f2c9b1 4px 7px); box-shadow: 0 2px 3px rgba(80,50,20,.3); }
`);

export default function sand(root, ctx) {
  root.classList.add('sc-sand');
  el('div', 'wet', root);
  const sea = el('div', 'sea', root);
  [[12, 22, -20], [84, 18, 30], [70, 62, 10]].forEach(([x, y, r]) => Object.assign(el('div', 'shell', root).style, { left: x + '%', top: y + '%', rotate: r + 'deg' }));
  const stick = el('div', 'stick', root);
  const seq = sequencer();
  let cur = null, ring = null, kick = 0, t = 0;

  function washAway(cb) {
    const wave = el('div', 'wave', root);
    anim(wave, [
      { transform: 'translateY(0)' },
      { transform: 'translateY(-78%)', offset: 0.45 },
      { transform: 'translateY(-70%)', offset: 0.6 },
      { transform: 'translateY(0)' },
    ], { duration: 1500, easing: 'cubic-bezier(.4,0,.4,1)' }).finished.then(() => wave.remove());
    setTimeout(cb, 520);
  }

  function walk(alive) {
    const y0 = rand(0.2, 0.7) * root.clientHeight;
    const n = 9;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        if (!alive()) return;
        const p = el('div', 'print', root);
        const x = (i / (n - 1)) * root.clientWidth * 1.05 - 20;
        Object.assign(p.style, { left: x + 'px', top: y0 + (i % 2 ? 18 : -18) + Math.sin(i) * 10 + 'px', rotate: '90deg' });
        anim(p, [{ opacity: 0 }, { opacity: 1 }], 200);
        setTimeout(() => p.remove(), 5000);
      }, i * 330);
    }
  }

  async function onLine(l) {
    const alive = seq.next();
    const old = cur, oldRing = ring;
    cur = ring = null;
    if (old) {
      washAway(() => { old.el.classList.add('gone'); oldRing?.classList.add('gone'); setTimeout(() => { old.el.remove(); oldRing?.remove(); }, 700); });
      // the new line waits for the wave to recede a bit
      await new Promise((r) => setTimeout(r, 650));
      if (!alive()) return;
    }
    if (l.isGap) { walk(alive); return; }
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const W = root.clientWidth * 0.84, H = root.clientHeight * 0.52;
    const { size } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: W, maxHeight: H, maxSize: H * 0.46, lineHeight: 1.05 });
    root.style.setProperty('--fs', size + 'px');
    stick.style.opacity = 1;
    const dur = clamp(l.duration * 0.6 - 650, 500, 3000);
    cur = write(root, l.text, { cls: 'writing', duration: dur, maxWidth: W, alive, pen: stick });
    cur.done.then(() => {
      if (!alive()) return;
      stick.getAnimations().forEach((a) => a.cancel());
      stick.style.transform = `translate(${root.clientWidth * 0.86}px, ${root.clientHeight * 0.9}px)`;
      if (l.isChorus && cur) {
        const b = cur.el.getBoundingClientRect(), rr = root.getBoundingClientRect();
        const s = svg('svg', { class: 'ring', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, root);
        const pad = size * 0.4;
        const rw = Math.min(b.width, cur.el.querySelector('.write-row')?.scrollWidth ? b.width : b.width);
        Object.assign(s.style, { left: b.left - rr.left - pad + 'px', top: b.top - rr.top - pad + 'px', width: rw + pad * 2 + 'px', height: b.height + pad * 2 + 'px' });
        const p = svg('path', { d: 'M50 96 C 10 70 0 40 10 18 C 20 0 42 4 50 22 C 58 4 80 0 90 18 C 100 40 90 70 50 96 Z', 'vector-effect': 'non-scaling-stroke' }, s);
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 900, easing: 'ease-in-out' });
        ring = s;
      }
    });
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) {
      kick = b.bar === 0 ? 1 : 0.4;
      if (b.bar === 0) anim(sea, [{ transform: 'translateY(0)' }, { transform: `translateY(-${(20 + b.level * 25).toFixed(0)}%)` }, { transform: 'translateY(0)' }], { duration: 900, easing: 'ease-in-out' });
    },
    onTick({ dt }) { t += dt; kick *= Math.pow(0.05, dt); },
    onTrack() { cur?.el.remove(); ring?.remove(); cur = ring = null; },
    destroy() { seq.cancel(); },
  };
}
