// Foggy Mirror: a steamed-up bathroom mirror. A fingertip writes each line
// in the fog and the clear streaks show the bright bathroom behind you.
// The next line starts with a palm swipe that clears a smear, then the
// steam rolls back over. Chorus = a smiley gets drawn; gaps = steam only.
import { el, css, rand, sequencer, fitRows, fontReady, canvas, clamp, chance } from './lib.js';

css('mirror', `
.sc-mirror { overflow: hidden; background: conic-gradient(#d7e8e6 25%, #eef6f5 0 50%, #d7e8e6 0 75%, #eef6f5 0) 0 0 / 9vmin 9vmin; }
.sc-mirror .glass { position: absolute; left: 50%; top: 47%; width: min(84vw, 120vh); height: 80%; translate: -50% -50%; border-radius: 3vmin; overflow: hidden;
  box-shadow: 0 0 0 1.4vmin #c9ced3, 0 0 0 1.8vmin #8e959c, 0 2vmin 4vmin rgba(0,0,0,.25); }
.sc-mirror .refl { position: absolute; inset: 0;
  background: radial-gradient(ellipse at 70% 8%, #fff4d0 0 5%, rgba(255,230,170,.35) 12%, transparent 26%),
    linear-gradient(90deg, transparent 0 62%, #b8433a 62% 70%, #8f2f28 70% 72%, transparent 72%),
    linear-gradient(transparent 70%, rgba(0,0,0,.35)),
    conic-gradient(#1d4a52 25%, #24585f 0 50%, #1d4a52 0 75%, #24585f 0) 0 0 / 11vmin 11vmin; }
.sc-mirror .refl::after { content: ''; position: absolute; left: 6%; bottom: 0; width: 22%; height: 46%; border-radius: 40% 40% 0 0; background: #13272b; box-shadow: inset -1vmin 0 2vmin rgba(0,0,0,.3); }
.sc-mirror canvas { position: absolute; inset: 0; }
.sc-mirror .shelf { position: absolute; left: 50%; bottom: 3%; width: min(70vw, 100vh); height: 2.6vmin; translate: -50% 0; border-radius: .6vmin; background: linear-gradient(#fff, #c9d1d6); box-shadow: 0 1vmin 1.4vmin rgba(0,0,0,.2); }
.sc-mirror .bottle { position: absolute; bottom: calc(3% + 2.6vmin); width: 4vmin; height: 9vmin; border-radius: 1vmin 1vmin .6vmin .6vmin; }
.sc-mirror .brush { position: absolute; bottom: calc(3% + 2.6vmin); width: 1.2vmin; height: 12vmin; border-radius: .6vmin; background: #ff7aa2; rotate: 12deg; transform-origin: 50% 100%; }
`);

const FOG = '228,236,238';

export default function mirror(root, ctx) {
  root.classList.add('sc-mirror');
  const glass = el('div', 'glass', root);
  el('div', 'refl', glass);
  const fog = canvas(glass);
  el('div', 'shelf', root);
  [['36%', '#5fb3e8'], ['41%', '#ffcf5a']].forEach(([l, c]) => Object.assign(el('div', 'bottle', root).style, { left: l, background: c }));
  Object.assign(el('div', 'brush', root).style, { left: '60%' });
  const seq = sequencer();
  let cur = null, swipe = null, drips = [], filled = false, steam = 0, smile = null;

  fog.onResize = () => { filled = false; };

  async function onLine(l) {
    const alive = seq.next();
    cur = null; smile = null;
    swipe = { age: 0, y: fog.h * rand(0.35, 0.6), dir: chance(0.5) ? 1 : -1 };
    steam = 1.1;
    if (l.isGap) return;
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const W = fog.w * 0.84, H = fog.h * 0.62;
    const { size, rows, font } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: W, maxHeight: H, maxSize: H * 0.42, lineHeight: 1.05 });
    fog.g.font = font;
    const widths = rows.map((r) => fog.g.measureText(r).width);
    cur = { rows, widths, total: widths.reduce((a, b) => a + b, 0) || 1, size, font, top: fog.h * 0.48 - (rows.length * size * 1.05) / 2, age: -0.35, span: clamp(l.duration * 0.55, 600, 3000) / 1000, dripped: new Set() };
    if (l.isChorus) smile = { age: -0.35 - cur.span, x: fog.w * 0.86, y: fog.h * 0.2, r: Math.min(fog.w, fog.h) * 0.08 };
  }

  return {
    meta: 'none',
    onLine,
    onTick({ dt, playing }) {
      const { g, w, h } = fog;
      // steam: thick after each swipe, then a slow creep
      g.globalCompositeOperation = 'source-over';
      if (!filled) { g.fillStyle = `rgba(${FOG},.9)`; g.fillRect(0, 0, w, h); filled = true; }
      steam = Math.max(0, steam - dt);
      g.fillStyle = `rgba(${FOG},${Math.min(1, dt * (steam > 0.35 ? 4 : 0.06)).toFixed(4)})`;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'destination-out';
      g.strokeStyle = '#000'; g.fillStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
      if (swipe) {
        swipe.age += dt;
        const k = clamp(swipe.age / 0.35, 0, 1);
        if (k < 1) {
          g.lineWidth = h * 0.16;
          g.globalAlpha = 0.5;
          const x0 = swipe.dir > 0 ? -50 : w + 50, x1 = x0 + swipe.dir * (w + 100) * k;
          g.beginPath(); g.moveTo(x0, swipe.y + 30); g.quadraticCurveTo((x0 + x1) / 2, swipe.y - 30, x1, swipe.y + 10); g.stroke();
          g.globalAlpha = 1;
        } else swipe = null;
      }
      if (cur) {
        if (playing) cur.age += dt;
        const done = clamp(cur.age / cur.span, 0, 1) * cur.total;
        let acc = 0;
        g.font = cur.font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = cur.size * 0.04;
        cur.rows.forEach((r, i) => {
          const rw = cur.widths[i], shown = clamp(done - acc, 0, rw);
          acc += rw;
          if (shown <= 0) return;
          const x0 = w / 2 - rw / 2, y = cur.top + cur.size * 1.05 * (i + 0.5);
          g.save(); g.beginPath(); g.rect(x0 - 10, y - cur.size, shown + 10, cur.size * 2); g.clip();
          g.fillText(r, w / 2, y); g.strokeText(r, w / 2, y);
          g.restore();
          if (shown >= rw && !cur.dripped.has(i)) {
            cur.dripped.add(i);
            for (let k = 0; k < 2; k++) drips.push({ x: x0 + rand(0.1, 0.9) * rw, y: y + cur.size * 0.2, v: rand(25, 55), age: 0, life: rand(1.5, 3) });
          }
        });
      }
      if (smile) {
        if (playing) smile.age += dt;
        const k = clamp(smile.age / 0.9, 0, 1);
        if (k > 0) {
          g.lineWidth = smile.r * 0.14;
          g.beginPath(); g.arc(smile.x, smile.y, smile.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k * 1.6)); g.stroke();
          if (k > 0.65) { g.beginPath(); g.arc(smile.x - smile.r * 0.35, smile.y - smile.r * 0.25, smile.r * 0.1, 0, 7); g.arc(smile.x + smile.r * 0.35, smile.y - smile.r * 0.25, smile.r * 0.1, 0, 7); g.fill(); }
          if (k > 0.8) { g.beginPath(); g.arc(smile.x, smile.y + smile.r * 0.05, smile.r * 0.55, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
        }
      }
      g.lineWidth = 3;
      for (let i = drips.length - 1; i >= 0; i--) {
        const d = drips[i];
        d.age += dt;
        if (d.age > d.life) { drips.splice(i, 1); continue; }
        const ny = d.y + d.v * dt * (1 - d.age / d.life);
        g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x, ny); g.stroke();
        d.y = ny;
      }
      g.globalCompositeOperation = 'source-over';
    },
    onTrack() { cur = null; filled = false; },
    destroy() { seq.cancel(); fog.destroy(); },
  };
}
