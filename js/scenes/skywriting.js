// Skywriting: a bright afternoon sky. A little plane flies back and forth
// puffing each line out in smoke; the puffs swell and drift on the wind,
// and the old line blows apart as the next one starts. Chorus = two planes
// and coloured air-show smoke; gaps = the plane loops a heart.
import { el, css, rand, pick, sequencer, textPoints, canvas, clamp, noise } from './lib.js';

css('skywriting', `
.sc-skywriting { background: linear-gradient(#2f7fd6, #6fb2ee 55%, #bfe0f7); overflow: hidden; }
.sc-skywriting .sun { position: absolute; right: 9%; top: 9%; width: 12vmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #fffbe8 40%, rgba(255,250,220,.6) 55%, transparent 70%); }
.sc-skywriting .cloud { position: absolute; width: 22vmin; height: 7vmin; border-radius: 4vmin; background: rgba(255,255,255,.85); filter: blur(1px); }
.sc-skywriting .cloud::before, .sc-skywriting .cloud::after { content: ''; position: absolute; background: inherit; border-radius: 50%; }
.sc-skywriting .cloud::before { width: 9vmin; height: 9vmin; left: 3vmin; top: -4.5vmin; }
.sc-skywriting .cloud::after { width: 12vmin; height: 12vmin; left: 8vmin; top: -7vmin; }
.sc-skywriting canvas { position: absolute; inset: 0; }
`);

const SMOKE = [[255, 255, 255]];
const SHOW = [[255, 92, 130], [255, 210, 70], [90, 200, 255]];

export default function skywriting(root, ctx) {
  root.classList.add('sc-skywriting');
  el('div', 'sun', root);
  const clouds = Array.from({ length: 4 }, (_, i) => {
    const c = el('div', 'cloud', root);
    return { el: c, x: rand(-0.1, 1), y: 0.12 + i * 0.2 + rand(-0.04, 0.04), s: rand(0.6, 1.3), v: rand(0.006, 0.014) };
  });
  const cv = canvas(root);
  const seq = sequencer();
  let puffs = [], planes = [], t = 0, kick = 0, wind = 8;

  function plane(rows, span, rowTop, rowH, colors, offset = 0, step = 8) {
    // one pass per row, left to right
    planes.push({ rows, span, rowTop, rowH, age: -offset, colors, done: false, step });
  }

  async function onLine(l) {
    const alive = seq.next();
    puffs.forEach((p) => { p.loose = true; });
    planes = [];
    const W = cv.w * 0.88, H = cv.h * 0.56;
    if (l.isGap) {
      const pts = [];
      for (let i = 0; i < 80; i++) {
        const a = (i / 80) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        pts.push({ x: (x / 17) * H * 0.4, y: (y / 17) * H * 0.4 });
      }
      planes.push({ path: pts.map((p) => ({ x: cv.w / 2 + p.x, y: cv.h * 0.42 + p.y })), span: 2.2, age: 0, colors: SHOW.slice(0, 1) });
      return;
    }
    const step = clamp(Math.round(Math.min(W, H * 2) / 75), 6, 14);
    const res = await textPoints(l.text, { family: "'Fredoka'", weight: 700, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.55, 190), lineHeight: 1.1 });
    if (!alive()) return;
    const cx = cv.w / 2, cy = cv.h * 0.42;
    const rowH = res.size * 1.1;
    const top = cy - res.height / 2 + res.size * 0.15;
    const rows = res.rows.map(() => []);
    for (const p of res.points) {
      const ri = clamp(Math.floor((p.y + res.height / 2 - res.size * 0.15) / rowH), 0, rows.length - 1);
      rows[ri].push({ x: cx + p.x, y: cy + p.y, shown: false });
    }
    rows.forEach((r) => r.sort((a, b) => a.x - b.x));
    const span = clamp(l.duration * 0.62, 700, 3800) / 1000;
    const colors = l.isChorus ? SHOW : SMOKE;
    plane(rows, span, top, rowH, colors, 0, step);
    if (l.isChorus) plane(rows.map((r) => r.map((p) => ({ ...p, shown: false, extra: true }))), span, top, rowH, SHOW.slice(0, 1), 0.15, step);
  }

  function emit(x, y, c, r) {
    puffs.push({ x: x + rand(-1.5, 1.5), y: y + rand(-1.5, 1.5), r, r0: r, age: 0, c, seed: rand(100), loose: false });
  }

  function drawPlane(g, x, y, dir) {
    g.save();
    g.translate(x, y); g.scale(dir, 1);
    g.fillStyle = '#c93a2f';
    g.beginPath(); g.ellipse(0, 0, 18, 4.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2f2f2';
    g.fillRect(-4, -14, 7, 28);
    g.fillStyle = '#c93a2f';
    g.beginPath(); g.moveTo(-16, 0); g.lineTo(-22, -8); g.lineTo(-18, 0); g.fill();
    g.fillStyle = 'rgba(40,40,40,.6)';
    g.fillRect(18, -6, 2, 12);
    g.restore();
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; },
    onTick({ dt, playing }) {
      t += dt;
      kick *= Math.pow(0.04, dt);
      wind = 8 + noise(t * 0.2) * 6;
      const W = root.clientWidth, Hh = root.clientHeight;
      for (const c of clouds) {
        c.x += c.v * dt * (playing ? 1 : 0.2);
        if (c.x > 1.15) c.x = -0.3;
        c.el.style.transform = `translate(${c.x * W}px, ${c.y * Hh}px) scale(${c.s})`;
      }
      const { g, w, h } = cv;
      g.clearRect(0, 0, w, h);
      const planeDraws = [];
      for (const P of planes) {
        if (playing) P.age += dt;
        if (P.path) {
          const k = clamp(P.age / P.span, 0, 1);
          const i = Math.floor(k * (P.path.length - 1));
          for (let j = P.done || 0; j <= i; j++) emit(P.path[j].x, P.path[j].y, P.colors[0], 7);
          P.done = i + 1;
          if (k < 1) { const p = P.path[i], q = P.path[Math.min(P.path.length - 1, i + 1)]; planeDraws.push([p.x, p.y, q.x >= p.x ? 1 : -1]); }
          continue;
        }
        if (P.age < 0) continue;
        const n = P.rows.length;
        const per = P.span / n;
        const ri = Math.min(n - 1, Math.floor(P.age / per));
        const k = clamp((P.age - ri * per) / per, 0, 1);
        // reveal everything in rows before, and up to the plane's x in this row
        for (let r = 0; r <= ri; r++) {
          const row = P.rows[r];
          if (!row.length) continue;
          const minX = row[0].x, maxX = row[row.length - 1].x;
          const px = r < ri ? Infinity : minX + (maxX - minX + 40) * k - 20;
          for (const p of row) if (!p.shown && p.x <= px) { p.shown = true; emit(p.x, p.y, P.colors[r % P.colors.length], P.step * (p.extra ? 0.3 : 0.5)); }
          if (r === ri && P.age < P.span) planeDraws.push([px + 22, P.rowTop + P.rowH * (r + 0.5) - P.rowH * 0.15 + Math.sin(t * 8) * 2, 1]);
        }
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        if (playing) p.age += dt;
        if (p.loose) {
          p.x += (wind * 3 + noise(t + p.seed, p.seed) * 30) * dt;
          p.y += (noise(t * 0.7 + p.seed, p.seed * 2) * 14 - 24) * dt;
          p.r += dt * 5;
        } else {
          p.x += wind * 0.06 * dt;
          p.r = p.r0 * (1 + Math.min(1, p.age * 1.4) * 0.3);
        }
        const a = p.loose ? Math.max(0, 0.6 - (p.age - (p.looseAt ??= p.age)) * 0.9) : Math.min(0.85, p.age * 6);
        if (a <= 0) { puffs.splice(i, 1); continue; }
        g.fillStyle = `rgba(${p.c},${(a * 0.3).toFixed(3)})`;
        g.beginPath(); g.arc(p.x, p.y, p.r * 1.35, 0, Math.PI * 2); g.fill();
        g.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      for (const [x, y, d] of planeDraws) drawPlane(g, x, y, d);
    },
    onTrack() { puffs = []; planes = []; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
