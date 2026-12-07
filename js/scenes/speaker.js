// Subwoofer: a big speaker cone in a wooden cabinet, close up. The cone
// pumps on every beat, kicking up dust, and each word thumps out of it as
// it's sung, the line building up across the grille. Chorus = the whole
// cabinet rattles and the ring light goes hot; gaps = just the bass.
import { el, css, anim, rand, sequencer, fitRows, fontReady, canvas, clamp } from './lib.js';

css('speaker', `
.sc-speaker { background: #1a1210; overflow: hidden; }
.sc-speaker .cab { position: absolute; inset: 0; background: repeating-linear-gradient(88deg, #5a3a22 0 14px, #4d311c 14px 22px, #63412a 22px 40px); }
.sc-speaker .cab::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,0,0,.6) 80%); }
.sc-speaker .unit { position: absolute; left: 50%; top: 50%; width: min(86vmin, 86vw); aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; }
.sc-speaker .surround { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, #2a2a2a 60%, #1a1a1a 66%, #3a3a3a 70%, #111 72%);
  box-shadow: 0 0 0 1.6vmin #0d0d0d, 0 0 0 2.4vmin #3a3a3a, 0 0 4vmin 2.4vmin rgba(0,0,0,.6); }
.sc-speaker .ringlight { position: absolute; inset: -2.6vmin; border-radius: 50%; box-shadow: 0 0 0 .5vmin var(--rl, #3fb8ff), 0 0 3vmin var(--rl, #3fb8ff); opacity: .5; }
.sc-speaker .cone { position: absolute; inset: 9%; border-radius: 50%; background: repeating-radial-gradient(circle, #232323 0 6px, #1b1b1b 6px 12px), #1b1b1b; box-shadow: inset 0 0 6vmin rgba(0,0,0,.8); }
.sc-speaker .cap { position: absolute; inset: 34%; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #555, #1c1c1c 70%); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.7); }
.sc-speaker canvas { position: absolute; inset: 0; pointer-events: none; }
.sc-speaker .words { position: absolute; left: 4%; right: 4%; top: 50%; translate: 0 -50%; text-align: center; z-index: 3;
  font: 400 var(--fs, 70px)/1.02 'Bebas Neue', sans-serif; color: #fff; letter-spacing: .02em; text-shadow: 0 .04em 0 #000, 0 0 .4em rgba(0,0,0,.9); }
.sc-speaker .words .w { display: inline-block; opacity: 0; }
.sc-speaker .words .w.on { opacity: 1; }
.sc-speaker .words.chorus { color: #ffe14a; }
.sc-speaker .screw { position: absolute; width: 2.6vmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #ddd, #777); }
`);

export default function speaker(root, ctx) {
  root.classList.add('sc-speaker');
  const cab = el('div', 'cab', root);
  [[4, 6], [96, 6], [4, 94], [96, 94]].forEach(([x, y]) => Object.assign(el('div', 'screw', cab).style, { left: `calc(${x}% - 1.3vmin)`, top: `calc(${y}% - 1.3vmin)` }));
  const unit = el('div', 'unit', root);
  const ring = el('div', 'ringlight', unit);
  el('div', 'surround', unit);
  const cone = el('div', 'cone', unit);
  const cap = el('div', 'cap', cone);
  const dust = canvas(root);
  const seq = sequencer();
  let box = null, words = [], said = -1, kick = 0, pump = 0, parts = [], shake = 0;

  function punch(w) {
    if (!w || w.classList.contains('on')) return;
    w.classList.add('on');
    anim(w, [{ transform: 'scale(2.2)', opacity: 0, filter: 'blur(6px)' }, { transform: 'scale(.92)', opacity: 1, filter: 'blur(0)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    pump = Math.max(pump, 0.7);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (box) { const b = box; anim(b, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.8)' }], 220).finished.then(() => b.remove()); box = null; }
    words = []; said = -1;
    root.style.setProperty('--rl', l.isChorus ? '#ff3b6b' : '#3fb8ff');
    if (l.isGap) return;
    await fontReady("'Bebas Neue'");
    if (!alive()) return;
    const W = root.clientWidth * 0.9, H = root.clientHeight * 0.66;
    const text = l.text.toUpperCase();
    const { size, rows } = fitRows(text, { family: "'Bebas Neue'", weight: 400, maxWidth: W, maxHeight: H, maxSize: H * 0.45, lineHeight: 1.02 });
    box = el('div', 'words' + (l.isChorus ? ' chorus' : ''), root);
    box.style.setProperty('--fs', size + 'px');
    let wi = 0;
    rows.forEach((r, ri) => { if (ri) el('br', '', box); r.split(' ').forEach((w, j) => { if (j) box.append(' '); words[wi++] = el('span', 'w', box, w); }); });
    // the real glyphs and spacing can wrap wider than measured: shrink until it fits
    let fs = size;
    for (let i = 0; i < 14 && box.offsetHeight > H; i++) { fs *= 0.92; box.style.setProperty('--fs', fs + 'px'); }
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) punch(words[i]);
    else words.forEach((w, i) => setTimeout(() => alive() && punch(w), i * clamp(l.duration / words.length * 0.5, 60, 260)));
    if (l.isChorus) shake = 1;
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) punch(words[i]); },
    onBeat(b) {
      kick = b.bar === 0 ? 1 : 0.65;
      pump = Math.max(pump, kick * b.level);
      const { w, h } = dust;
      for (let i = 0; i < (b.bar === 0 ? 26 : 10); i++) {
        const a = rand(Math.PI * 2), r = Math.min(w, h) * rand(0.1, 0.38);
        parts.push({ x: w / 2 + Math.cos(a) * r, y: h / 2 + Math.sin(a) * r, vx: Math.cos(a) * rand(20, 90), vy: Math.sin(a) * rand(20, 90) - 30, z: rand(1, 2.4), age: 0 });
      }
    },
    onTick({ dt }) {
      pump *= Math.pow(0.0005, dt);
      shake *= Math.pow(0.2, dt);
      cone.style.transform = `scale(${(1 + pump * 0.06).toFixed(4)})`;
      cap.style.transform = `scale(${(1 + pump * 0.1).toFixed(4)})`;
      ring.style.opacity = (0.35 + pump * 0.6).toFixed(3);
      const sx = (Math.random() - 0.5) * shake * 8, sy = (Math.random() - 0.5) * shake * 8;
      root.style.transform = shake > 0.02 ? `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)` : '';
      if (box) box.style.transform = `scale(${(1 + pump * 0.025).toFixed(4)})`;
      const { g, w, h } = dust;
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,240,220,.6)';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age > 1.2) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
        g.globalAlpha = 1 - p.age / 1.2;
        g.fillRect(p.x, p.y, p.z, p.z);
      }
      g.globalAlpha = 1;
    },
    onTrack() { box?.remove(); box = null; },
    destroy() { seq.cancel(); dust.destroy(); root.style.transform = ''; },
  };
}
