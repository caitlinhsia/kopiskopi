// Kopi Steam: a cup of kopi on a marble kopitiam table. Each word curls up
// out of the cup in the steam and settles into the line above it; the old
// line drifts off and dissolves. Chorus = a fresh pour and thicker steam;
// gaps = just steam, and the spoon gives it a stir.
import { el, css, anim, rand, sequencer, fitRows, fontReady, canvas, noise, clamp } from './lib.js';

css('steam', `
.sc-steam { background: #e9e3d3; overflow: hidden; }
.sc-steam .wall { position: absolute; inset: 0 0 34% 0;
  background: conic-gradient(#2f6b55 25%, #f1ece0 0 50%, #2f6b55 0 75%, #f1ece0 0) 0 0 / 4.4vmin 4.4vmin; }
.sc-steam .wall::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 35%, rgba(24,14,8,.62), rgba(20,12,6,.82)); }
.sc-steam .dado { position: absolute; left: 0; right: 0; bottom: 34%; height: 2.4vmin; background: #b8892f; box-shadow: 0 .6vmin 0 #7a5a1d; }
.sc-steam .table { position: absolute; left: 0; right: 0; bottom: 0; height: 34%;
  background: radial-gradient(ellipse at 30% 40%, rgba(255,255,255,.7), transparent 50%),
    repeating-linear-gradient(115deg, transparent 0 40px, rgba(120,120,130,.12) 40px 42px, transparent 42px 90px), #ecebe6;
  box-shadow: inset 0 1.2vmin 1.6vmin -1vmin rgba(0,0,0,.35); }
.sc-steam canvas.steamcv { position: absolute; inset: 0; pointer-events: none; }
.sc-steam .cup { position: absolute; left: 50%; bottom: 13%; width: clamp(110px, 22vmin, 240px); aspect-ratio: 1 / .78; translate: -50% 0; }
.sc-steam .saucer { position: absolute; left: -22%; right: -22%; bottom: -9%; height: 22%; border-radius: 50%; background: radial-gradient(ellipse at 50% 30%, #fff, #d9d4c8 70%); box-shadow: 0 1vmin 1.6vmin rgba(0,0,0,.25); }
.sc-steam .body { position: absolute; inset: 8% 0 0 0; border-radius: 6% 6% 42% 42% / 6% 6% 55% 55%; background: linear-gradient(90deg, #d8d2c4, #fff 35%, #f1ede4 60%, #c9c2b2);
  box-shadow: inset 0 -1vmin 1.6vmin rgba(0,0,0,.12); overflow: hidden; }
.sc-steam .body::after { content: ''; position: absolute; left: 0; right: 0; top: 34%; height: 9%; background: #2f6b55; opacity: .85; }
.sc-steam .handle { position: absolute; right: -19%; top: 22%; width: 30%; height: 44%; border: clamp(6px, 1.6vmin, 16px) solid #e6e1d6; border-left: none; border-radius: 0 50% 50% 0; }
.sc-steam .top { position: absolute; left: 0; right: 0; top: 0; height: 18%; border-radius: 50%; background: #f6f3ec; }
.sc-steam .kopi { position: absolute; left: 5%; right: 5%; top: 14%; bottom: 14%; border-radius: 50%; background: radial-gradient(ellipse at 45% 40%, #a8743f, #5a3518 70%); }
.sc-steam .spoon { position: absolute; left: 76%; bottom: -2%; width: 46%; height: 9%; border-radius: 40% 10% 10% 40%; background: linear-gradient(#f4f4f4, #a9a9a9); transform-origin: 0 50%; rotate: -12deg; }
.sc-steam .line { position: absolute; left: 6%; right: 6%; top: 9%; height: 48%; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center;
  font: 700 var(--fs, 60px)/1.05 'Caveat', cursive; color: #fffaf0; text-shadow: 0 0 .25em rgba(255,240,220,.5), 0 .05em .2em rgba(30,15,5,.6); }
.sc-steam .line .w { display: inline-block; white-space: pre; opacity: 0; }
.sc-steam .line.chorus { color: #ffe3a3; }
`);

export default function steam(root, ctx) {
  root.classList.add('sc-steam');
  el('div', 'wall', root);
  el('div', 'dado', root);
  el('div', 'table', root);
  const cv = canvas(root, 'steamcv');
  const cup = el('div', 'cup', root);
  el('div', 'saucer', cup);
  el('div', 'handle', cup);
  el('div', 'body', cup);
  const top = el('div', 'top', cup);
  const kopi = el('div', 'kopi', top);
  const spoon = el('div', 'spoon', cup);
  const seq = sequencer();
  let said = -1, line = null, words = [], thick = 1, kick = 0, t = 0;
  const puffs = [];

  function mouth() {
    const r = top.getBoundingClientRect(), rr = root.getBoundingClientRect();
    return { x: r.left - rr.left + r.width / 2, y: r.top - rr.top + r.height / 2, w: r.width };
  }

  function rise(w, i) {
    if (!w || w.dataset.up) return;
    w.dataset.up = '1';
    const m = mouth();
    const r = w.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const dx = m.x - (r.left - rr.left + r.width / 2), dy = m.y - (r.top - rr.top + r.height / 2);
    const curl = (i % 2 ? 1 : -1) * rand(30, 70);
    anim(w, [
      { transform: `translate(${dx}px, ${dy}px) scale(.25)`, opacity: 0, filter: 'blur(8px)' },
      { transform: `translate(${dx * 0.55 + curl}px, ${dy * 0.5}px) scale(.6) rotate(${curl / 8}deg)`, opacity: 0.6, filter: 'blur(4px)', offset: 0.45 },
      { transform: 'translate(0,0) scale(1)', opacity: 1, filter: 'blur(0)' },
    ], { duration: 950, easing: 'cubic-bezier(.3,.1,.3,1)' });
    for (let k = 0; k < 6; k++) puff(true);
  }

  function puff(burst) {
    const m = mouth();
    puffs.push({ x: m.x + rand(-m.w * 0.3, m.w * 0.3), y: m.y, r: rand(6, 14), a: burst ? 0.22 : 0.12, seed: rand(100), age: 0, life: rand(2.2, 3.6) });
  }

  async function onLine(l) {
    const alive = seq.next();
    if (line) {
      const old = line;
      anim(old, [{ transform: 'translateY(0)', opacity: 1, filter: 'blur(0)' }, { transform: 'translateY(-14%)', opacity: 0, filter: 'blur(10px)' }], { duration: 900, easing: 'ease-in' }).finished.then(() => old.remove());
      line = null;
    }
    words = []; said = -1;
    if (l.isGap) {
      anim(spoon, [{ rotate: '-12deg' }, { rotate: '-40deg' }, { rotate: '10deg' }, { rotate: '-30deg' }, { rotate: '-12deg' }], { duration: 1600, easing: 'ease-in-out' });
      thick = 1.6;
      return;
    }
    thick = l.isChorus ? 2.2 : 1;
    if (l.isChorus) anim(kopi, [{ scale: 0.6, filter: 'brightness(1.4)' }, { scale: 1, filter: 'brightness(1)' }], 700);
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const W = root.clientWidth * 0.86, H = root.clientHeight * 0.46;
    const { size, rows } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: W, maxHeight: H, maxSize: H * 0.5, lineHeight: 1.05 });
    const box = el('div', 'line' + (l.isChorus ? ' chorus' : ''), root);
    box.style.setProperty('--fs', size + 'px');
    let wi = 0;
    rows.forEach((r) => {
      const row = el('div', '', box);
      r.split(' ').forEach((w, j) => { words[wi++] = el('span', 'w', row, (j ? ' ' : '') + w); });
    });
    line = box;
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) rise(words[i], i);
    else words.forEach((w, i) => setTimeout(() => alive() && rise(w, i), i * clamp(l.duration / words.length * 0.6, 80, 300)));
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) rise(words[i], i); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt, beat, playing }) {
      t += dt;
      kick *= Math.pow(0.02, dt);
      thick += (1 - thick) * Math.min(1, dt * 0.4);
      kopi.style.transform = `scale(${(1 + kick * 0.03 * beat.level).toFixed(3)})`;
      if (playing && Math.random() < dt * 14 * thick) puff(false);
      const { g, w, h } = cv;
      g.clearRect(0, 0, w, h);
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.age += dt;
        if (p.age > p.life) { puffs.splice(i, 1); continue; }
        p.y -= dt * h * 0.12;
        p.x += noise(t * 0.8 + p.seed, p.seed) * dt * 40;
        p.r += dt * 18;
        const k = p.age / p.life;
        g.fillStyle = `rgba(255,255,255,${(p.a * Math.sin(Math.PI * Math.min(1, k * 1.4 + 0.05)) * (1 - k)).toFixed(3)})`;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
    },
    onTrack() { line?.remove(); line = null; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
