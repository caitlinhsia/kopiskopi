// Message in a Bottle: the sea at dusk. A bottle bobs in on the swell, the
// cork pops and a paper note unrolls with the line on it. When the next
// one arrives, the old note rolls up and its bottle drifts off. Chorus =
// gulls and a red wax seal; gaps = a lighthouse beam sweeping the water.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, canvas, clamp, svg } from './lib.js';

css('bottle', `
.sc-bottle { background: linear-gradient(#2d2350, #7a4a7a 38%, #f29a6b 58%, #ffd59a 64%); overflow: hidden; }
.sc-bottle .sun { position: absolute; left: 50%; top: 52%; width: 22vmin; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; background: radial-gradient(circle, #fff3c4, #ffb36b 60%, transparent 71%); }
.sc-bottle canvas { position: absolute; inset: 0; }
.sc-bottle .lh { position: absolute; right: 6%; top: 47%; width: 2.6vmin; height: 15vmin; translate: 0 -100%; background: repeating-linear-gradient(#f4efe6 0 2.5vmin, #b6342e 2.5vmin 5vmin); clip-path: polygon(20% 0, 80% 0, 100% 100%, 0 100%); }
.sc-bottle .beam { position: absolute; right: 7.3%; top: calc(47% - 15vmin); width: 70vmax; height: 7vmin; translate: 0 -50%; transform-origin: 100% 50%;
  background: linear-gradient(270deg, rgba(255,240,190,.55), transparent); clip-path: polygon(0 0, 100% 45%, 100% 55%, 0 100%); opacity: 0; }
.sc-bottle .note { position: absolute; left: 50%; top: 31%; translate: -50% -50%; width: max-content; white-space: nowrap; padding: .5em 1.1em .6em; z-index: 3; text-align: center; transform-origin: 50% 100%;
  font: 700 var(--fs, 50px)/1.08 'Caveat', cursive; color: #3a2414; background: radial-gradient(ellipse at 50% 40%, #fbf1d6, #ead6a6 85%, #d8bb82);
  box-shadow: 0 1.2vmin 2.4vmin rgba(40,15,30,.45); }
.sc-bottle .note::before, .sc-bottle .note::after { content: ''; position: absolute; left: -1%; right: -1%; height: .5em; border-radius: .25em; background: linear-gradient(#e2c88f, #b99556); }
.sc-bottle .note::before { top: -.2em; } .sc-bottle .note::after { bottom: -.2em; }
.sc-bottle .seal { position: absolute; right: -.5em; bottom: -.5em; width: 1.4em; height: 1.4em; font-size: .8em; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #e0473f, #8f1a17); box-shadow: 0 2px 4px rgba(0,0,0,.4); }
.sc-bottle .bottle { position: absolute; left: 0; top: 0; width: clamp(70px, 14vmin, 150px); z-index: 2; }
.sc-bottle .cork { position: absolute; z-index: 4; width: 1.8vmin; height: 2.6vmin; border-radius: 3px; background: #b07a44; }
.sc-bottle .gull { position: absolute; z-index: 2; width: 5vmin; height: 2vmin; }
.sc-bottle .gull path { fill: none; stroke: #2b1d2a; stroke-width: 3; stroke-linecap: round; }
`);

const BOTTLE = '<svg viewBox="0 0 120 50"><path d="M8 14 Q4 25 8 36 L78 38 Q88 38 92 32 L104 30 L104 20 L92 18 Q88 12 78 12 Z" fill="rgba(70,160,110,.55)" stroke="rgba(220,255,230,.7)" stroke-width="2"/><rect x="104" y="20" width="10" height="10" rx="2" fill="#b07a44"/><rect x="22" y="18" width="46" height="14" rx="7" fill="#f2e2b8" opacity=".9"/><path d="M16 17 Q50 14 80 16" stroke="rgba(255,255,255,.6)" stroke-width="2" fill="none"/></svg>';

export default function bottle(root, ctx) {
  root.classList.add('sc-bottle');
  el('div', 'sun', root);
  el('div', 'lh', root);
  const beam = el('div', 'beam', root);
  const sea = canvas(root);
  const seq = sequencer();
  let note = null, bottles = [], t = 0, kick = 0, beamOn = false;

  const waveY = (x, layer = 0) => {
    const h = sea.h;
    return h * (0.62 + layer * 0.12) + Math.sin(x * 0.012 + t * 1.6 + layer) * h * 0.012 + Math.sin(x * 0.03 - t * 2.3) * h * 0.006 + kick * h * 0.004 * Math.sin(x * 0.05 + t * 6);
  };

  function newBottle() {
    const b = el('div', 'bottle', root);
    b.innerHTML = BOTTLE;
    const o = { el: b, x: -0.15, tx: 0.5, state: 'in' };
    bottles.push(o);
    return o;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (note) {
      const n = note;
      anim(n, [{ transform: 'scaleY(1)', opacity: 1 }, { transform: 'scaleY(.05)', opacity: 0.6 }], { duration: 320, easing: 'ease-in' }).finished.then(() => n.remove());
      note = null;
    }
    bottles.forEach((b) => { if (b.state !== 'out') { b.state = 'out'; b.tx = 1.25; } });
    beamOn = l.isGap;
    if (l.isGap) return;
    const b = newBottle();
    b.tx = rand(0.42, 0.58);
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const W = root.clientWidth * 0.72, H = root.clientHeight * 0.3;
    const { size, rows } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: W, maxHeight: H, maxSize: H * 0.45, lineHeight: 1.08 });
    note = el('div', 'note', root);
    rows.forEach((r, i) => { if (i) el('br', '', note); note.append(r); });
    note.style.setProperty('--fs', size + 'px');
    note.style.rotate = rand(-2.5, 2.5) + 'deg';
    anim(note, [{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(30%)' }, { clipPath: 'inset(0 0 0% 0)', transform: 'translateY(0)' }], { duration: 520, delay: 160, easing: 'cubic-bezier(.2,.8,.3,1)' });
    // cork pops
    setTimeout(() => {
      if (!alive()) return;
      const r = b.el.getBoundingClientRect(), rr = root.getBoundingClientRect();
      const c = el('div', 'cork', root);
      Object.assign(c.style, { left: r.right - rr.left - r.width * 0.08 + 'px', top: r.top - rr.top + r.height * 0.4 + 'px' });
      anim(c, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${rand(30, 70)}px, -${rand(60, 120)}px) rotate(200deg)`, offset: 0.5 }, { transform: `translate(${rand(80, 130)}px, 40px) rotate(420deg)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).finished.then(() => c.remove());
    }, 120);
    if (l.isChorus) {
      el('div', 'seal', note);
      for (let i = 0; i < 3; i++) {
        const gl = svg('svg', { class: 'gull', viewBox: '0 0 50 20' }, root);
        svg('path', { d: 'M2 14 Q12 2 25 12 Q38 2 48 14' }, gl);
        const y = rand(8, 26);
        anim(gl, [{ transform: `translate(-10vw, ${y}vh) scaleY(1)` }, { transform: `translate(50vw, ${y - 4}vh) scaleY(.4)`, offset: 0.5 }, { transform: `translate(110vw, ${y}vh) scaleY(1)` }], { duration: 4200 + i * 500, delay: i * 300, easing: 'linear' }).finished.then(() => gl.remove());
      }
    }
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; },
    onTick({ dt, now, playing }) {
      t += dt;
      kick *= Math.pow(0.04, dt);
      const { g, w, h } = sea;
      g.clearRect(0, 0, w, h);
      [['#3b3b78', 0], ['#2a2a5e', 1], ['#1c1c44', 2]].forEach(([c, L]) => {
        g.fillStyle = c;
        g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, waveY(x, L * 0.5) + L * h * 0.06);
        g.lineTo(w, h); g.fill();
      });
      // sun glitter on the water
      g.fillStyle = 'rgba(255,214,150,.5)';
      for (let i = 0; i < 26; i++) {
        const yy = h * (0.64 + i * 0.012), ww = (12 + i * 5) * (0.6 + 0.4 * Math.sin(t * 3 + i));
        g.fillRect(w / 2 - ww / 2 + Math.sin(t * 2 + i * 1.7) * 6, yy, ww, 2);
      }
      for (let i = bottles.length - 1; i >= 0; i--) {
        const b = bottles[i];
        b.x += (b.tx - b.x) * Math.min(1, dt * (b.state === 'out' ? 0.9 : 2.4));
        if (b.state === 'out' && b.x > 1.15) { b.el.remove(); bottles.splice(i, 1); continue; }
        const x = b.x * w, bw = b.el.offsetWidth;
        const y = waveY(x, 0.5) + h * 0.06 - bw * 0.25;
        const slope = (waveY(x + 10, 0.5) - waveY(x - 10, 0.5)) / 20;
        b.el.style.transform = `translate(${x - bw / 2}px, ${y}px) rotate(${(Math.atan(slope) * 57 - 8 + Math.sin(t * 2 + i) * 4).toFixed(2)}deg)`;
      }
      if (beamOn) beam.style.opacity = 1;
      else beam.style.opacity = Math.max(0, parseFloat(beam.style.opacity || 0) - dt);
      beam.style.rotate = (Math.sin(now / 1400) * 22 - 4).toFixed(2) + 'deg';
      void playing;
    },
    onTrack() { note?.remove(); note = null; },
    destroy() { seq.cancel(); sea.destroy(); },
  };
}
