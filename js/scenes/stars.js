// Constellations: a night sky. Each line is pricked out in stars that
// light up left to right and join with faint lines like a star chart, the
// line's name written underneath. Old constellations drift and fade.
// Chorus = gold stars; gaps = a shooting star shower.
import { el, css, rand, pick, sequencer, textPoints, canvas, clamp, chance } from './lib.js';

css('stars', `
.sc-stars { background: radial-gradient(ellipse at 50% 120%, #1d2a55, #0a0f24 55%, #04060f); overflow: hidden; }
.sc-stars .band { position: absolute; inset: -20%; background: linear-gradient(115deg, transparent 35%, rgba(150,170,255,.08) 45%, rgba(220,200,255,.1) 50%, rgba(150,170,255,.06) 55%, transparent 65%); }
.sc-stars canvas { position: absolute; inset: 0; }
.sc-stars .label { position: absolute; left: 0; right: 0; bottom: 14%; text-align: center; color: rgba(210,220,255,.8);
  font: 400 clamp(12px, 2vmin, 18px)/1.4 'DM Mono', monospace; letter-spacing: .3em; text-transform: uppercase; }
.sc-stars .hill { position: absolute; left: -5%; right: -5%; bottom: -2%; height: 12%; background: #03040a; border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
`);

export default function stars(root, ctx) {
  root.classList.add('sc-stars');
  el('div', 'band', root);
  const cv = canvas(root);
  el('div', 'hill', root);
  const label = el('div', 'label', root);
  const seq = sequencer();
  const sky = Array.from({ length: 260 }, () => ({ x: Math.random(), y: Math.random() * 0.9, r: rand(0.3, 1.3), tw: rand(0, 6), sp: rand(0.6, 2) }));
  let cur = null, old = [], shooters = [], t = 0, kick = 0, count = 0;

  function shoot() {
    shooters.push({ x: rand(0.1, 0.9), y: rand(0.02, 0.35), vx: rand(0.35, 0.6) * (chance(0.5) ? 1 : -1), vy: rand(0.15, 0.3), age: 0, life: rand(0.7, 1.2) });
  }

  async function onLine(l) {
    const alive = seq.next();
    if (cur) { cur.fade = 0; old.push(cur); cur = null; }
    if (l.isGap) { label.textContent = ''; for (let i = 0; i < 6; i++) setTimeout(() => alive() && shoot(), i * 260); return; }
    const W = root.clientWidth * 0.88, H = root.clientHeight * 0.5;
    const maxSize = Math.min(H * 0.55, 200);
    // pick a step so the figure has a sensible number of stars
    let step = clamp(Math.round(Math.min(W, H * 2) / 60), 6, 16);
    let res = await textPoints(l.text, { family: "'Archivo Black'", weight: 400, maxWidth: W, maxHeight: H, step, maxSize, lineHeight: 1.1 });
    if (res.points.length > 800) { step = Math.ceil(step * Math.sqrt(res.points.length / 800)); res = await textPoints(l.text, { family: "'Archivo Black'", weight: 400, maxWidth: W, maxHeight: H, step, maxSize, lineHeight: 1.1 }); }
    if (!alive()) return;
    const pts = res.points.map((p) => ({ x: p.x + rand(-step * 0.3, step * 0.3), y: p.y + rand(-step * 0.3, step * 0.3), r: chance(0.12) ? rand(1.6, 2.2) : rand(0.8, 1.3), tw: rand(0, 6) }));
    const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
    const span = clamp(l.duration * 0.55, 500, 2600) / 1000;
    pts.forEach((p) => (p.at = ((p.x - minX) / Math.max(1, maxX - minX)) * span + rand(0, 0.12)));
    // chart lines between near neighbours
    const edges = [];
    const lim = step * 1.6;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x, dy = pts[j].y - pts[i].y;
        if (dx * dx + dy * dy < lim * lim && chance(0.45)) edges.push([i, j]);
      }
      if (edges.length > 2200) break;
    }
    cur = { pts, edges, rows: res.rows, size: res.size, H: res.height, minX, maxX, span, age: 0, gold: l.isChorus, cx: root.clientWidth / 2, cy: root.clientHeight * 0.42, dy: 0 };
    count++;
    label.textContent = `${l.isChorus ? 'The Chorus' : pick(['Ursa', 'Lyra', 'Corvus', 'Draco', 'Vela', 'Musca', 'Cygnus'])} · ${String(count).padStart(2, '0')}`;
  }

  function drawFig(g, f, alpha) {
    const col = f.gold ? '255,214,120' : '220,232,255';
    // faint chart figure of the words, uncovered by the same sweep
    const sweep = f.minX + (f.maxX - f.minX) * clamp(f.age / f.span, 0, 1) + 20;
    g.save();
    g.beginPath(); g.rect(0, 0, f.cx + sweep, cv.h); g.clip();
    g.font = `400 ${f.size}px 'Archivo Black'`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = `rgba(${col},${(0.16 * alpha).toFixed(3)})`;
    f.rows.forEach((r, i) => g.fillText(r, f.cx, f.cy + f.dy + f.size * 1.1 * (i + 0.5) + f.size * 0.15 - f.H / 2));
    g.restore();
    g.strokeStyle = `rgba(${col},${(0.3 * alpha).toFixed(3)})`;
    g.lineWidth = 1;
    g.beginPath();
    for (const [i, j] of f.edges) {
      const a = f.pts[i], b = f.pts[j];
      if (f.age < a.at + 0.15 || f.age < b.at + 0.15) continue;
      g.moveTo(f.cx + a.x, f.cy + a.y + f.dy); g.lineTo(f.cx + b.x, f.cy + b.y + f.dy);
    }
    g.stroke();
    for (const p of f.pts) {
      const k = clamp((f.age - p.at) / 0.25, 0, 1);
      if (!k) continue;
      const tw = 0.75 + 0.25 * Math.sin(t * 3 + p.tw);
      const pop = 1 + (1 - k) * 1.2;
      const x = f.cx + p.x, y = f.cy + p.y + f.dy;
      g.fillStyle = `rgba(${col},${(0.13 * k * alpha * tw).toFixed(3)})`;
      g.beginPath(); g.arc(x, y, p.r * 2.4 * pop * (1 + kick * 0.3), 0, Math.PI * 2); g.fill();
      g.fillStyle = `rgba(255,255,255,${(k * alpha * tw).toFixed(3)})`;
      g.beginPath(); g.arc(x, y, p.r * pop, 0, Math.PI * 2); g.fill();
    }
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; if (b.bar === 0 && chance(0.12)) shoot(); },
    onTick({ dt, playing }) {
      t += dt;
      kick *= Math.pow(0.03, dt);
      const { g, w, h } = cv;
      g.clearRect(0, 0, w, h);
      for (const s of sky) {
        const a = 0.35 + 0.35 * Math.sin(t * s.sp + s.tw);
        g.fillStyle = `rgba(230,236,255,${a.toFixed(3)})`;
        g.fillRect(s.x * w, s.y * h, s.r, s.r);
      }
      for (let i = old.length - 1; i >= 0; i--) {
        const f = old[i];
        f.fade += dt; f.age += dt; f.dy -= dt * 14;
        const a = 1 - f.fade / 1.6;
        if (a <= 0) { old.splice(i, 1); continue; }
        drawFig(g, f, a);
      }
      if (cur) { if (playing) cur.age += dt; drawFig(g, cur, 1); }
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        s.age += dt;
        if (s.age > s.life) { shooters.splice(i, 1); continue; }
        const x = (s.x + s.vx * s.age) * w, y = (s.y + s.vy * s.age) * h;
        const tx = x - s.vx * w * 0.18, ty = y - s.vy * h * 0.18;
        const grd = g.createLinearGradient(x, y, tx, ty);
        const a = Math.sin(Math.PI * s.age / s.life);
        grd.addColorStop(0, `rgba(255,255,255,${a})`); grd.addColorStop(1, 'rgba(255,255,255,0)');
        g.strokeStyle = grd; g.lineWidth = 2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
      }
    },
    onTrack() { cur = null; old = []; count = 0; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
