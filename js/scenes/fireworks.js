// Fireworks: a harbour at night. Each word goes up as a rocket and bursts,
// the sparks settling into the letters before they twinkle and drip away
// as glitter when the next line launches. Chorus = big gold crossettes
// and the skyline lights up; gaps = a finale of plain bursts.
import { el, css, rand, pick, sequencer, textPoints, canvas, clamp, measure } from './lib.js';

css('fireworks', `
.sc-fireworks { background: linear-gradient(#05040e, #0f0c26 60%, #1c1430); overflow: hidden; }
.sc-fireworks canvas { position: absolute; inset: 0; }
.sc-fireworks .city { position: absolute; left: 0; right: 0; bottom: 12%; height: 16%; background: #07060f;
  clip-path: polygon(0 60%, 6% 60%, 6% 30%, 11% 30%, 11% 55%, 18% 55%, 18% 10%, 21% 0, 24% 10%, 24% 50%, 32% 50%, 32% 25%, 38% 25%, 38% 45%, 47% 45%, 47% 15%, 52% 15%, 52% 40%, 61% 40%, 61% 20%, 64% 20%, 64% 50%, 73% 50%, 73% 30%, 80% 30%, 80% 55%, 88% 55%, 88% 22%, 93% 22%, 93% 60%, 100% 60%, 100% 100%, 0 100%); }
.sc-fireworks .water { position: absolute; left: 0; right: 0; bottom: 0; height: 12%; background: linear-gradient(#0c0a1e, #05040c); }
`);

const HUES = ['255,90,120', '120,200,255', '255,220,120', '170,255,140', '220,140,255', '255,150,80'];

export default function fireworks(root, ctx) {
  root.classList.add('sc-fireworks');
  el('div', 'city', root);
  el('div', 'water', root);
  const cv = canvas(root);
  const seq = sequencer();
  let groups = [], rockets = [], sparks = [], glitter = [], said = -1, launched = new Set(), flash = 0, gold = false;

  function launch(gr, idx) {
    if (!gr || launched.has(idx)) return;
    launched.add(idx);
    rockets.push({ x: gr.cx + rand(-30, 30), y: cv.h * 0.88, tx: gr.cx, ty: gr.cy, age: 0, dur: 0.45, gr });
  }

  function burst(r) {
    const col = gold ? '255,214,120' : pick(HUES);
    for (const p of r.gr.pts) {
      const a = Math.atan2(p.ty - r.ty, p.tx - r.tx) + rand(-0.4, 0.4);
      sparks.push({ x: r.tx, y: r.ty, tx: p.tx, ty: p.ty, ox: r.tx + Math.cos(a) * rand(40, 120), oy: r.ty + Math.sin(a) * rand(40, 120), age: 0, col, tw: rand(6) });
    }
    flash = Math.max(flash, 0.5);
  }

  function plainBurst(x, y) {
    const col = pick(HUES);
    for (let i = 0; i < 70; i++) { const a = rand(Math.PI * 2), v = rand(80, 220); glitter.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rand(1, 1.8), col }); }
  }

  async function onLine(l) {
    const alive = seq.next();
    // old letters drip away as glitter
    for (const s of sparks) glitter.push({ x: s.tx, y: s.ty, vx: rand(-10, 10), vy: rand(-10, 20), age: 0, life: rand(1, 2), col: s.col });
    sparks = []; rockets = []; groups = []; launched = new Set(); said = -1;
    gold = l.isChorus;
    if (l.isGap) {
      for (let i = 0; i < 6; i++) setTimeout(() => alive() && plainBurst(rand(0.15, 0.85) * cv.w, rand(0.15, 0.45) * cv.h), i * 300);
      return;
    }
    const W = cv.w * 0.86, H = cv.h * 0.5;
    const family = "'Archivo Black'";
    const step = clamp(Math.round(Math.min(W, H * 2) / 125), 3, 8);
    const res = await textPoints(l.text, { family, weight: 400, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.5, 170), lineHeight: 1.1 });
    if (!alive()) return;
    const cx = cv.w / 2, cy = cv.h * 0.36;
    const font = `400 ${res.size}px ${family}`;
    const gs = [];
    res.rows.forEach((r, ri) => {
      const rowY = res.size * 1.1 * (ri + 0.5) + res.size * 0.15 - res.height / 2;
      const rw = measure(r, font), sp = measure(' ', font);
      let x = -rw / 2;
      r.split(' ').forEach((w) => { const ww = measure(w, font); gs.push({ x0: x - sp / 2, x1: x + ww + sp / 2, y: rowY, cx: cx + x + ww / 2, cy: cy + rowY, pts: [] }); x += ww + sp; });
    });
    for (const p of res.points) {
      const gr = gs.find((g) => Math.abs(p.y - g.y) < res.size * 0.55 && p.x >= g.x0 && p.x <= g.x1) || gs[0];
      gr?.pts.push({ tx: cx + p.x, ty: cy + p.y });
    }
    groups = gs;
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) launch(groups[i], i);
    else groups.forEach((g, i) => setTimeout(() => alive() && launch(g, i), i * clamp(l.duration / groups.length * 0.55, 80, 300)));
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) launch(groups[i], i); },
    onTick({ dt, playing }) {
      const { g, w, h } = cv;
      g.clearRect(0, 0, w, h);
      flash *= Math.pow(0.05, dt);
      if (flash > 0.01) { g.fillStyle = `rgba(255,220,180,${(flash * 0.12).toFixed(3)})`; g.fillRect(0, 0, w, h); }
      g.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        if (playing) r.age += dt;
        const k = Math.min(1, r.age / r.dur), e = 1 - (1 - k) ** 2;
        const x = r.x + (r.tx - r.x) * e, y = r.y + (r.ty - r.y) * e;
        g.fillStyle = 'rgba(255,230,190,.9)';
        g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,180,90,.35)';
        g.fillRect(x - 1, y, 2, 30);
        if (k >= 1) { burst(r); rockets.splice(i, 1); }
      }
      for (const s of sparks) {
        if (playing) s.age += dt;
        const k = clamp(s.age / 0.7, 0, 1);
        // out to the burst ring, then curve into place
        const e = 1 - (1 - k) ** 3;
        const bx = s.x + (s.ox - s.x) * Math.min(1, k * 2.5);
        const by = s.y + (s.oy - s.y) * Math.min(1, k * 2.5);
        const x = bx + (s.tx - bx) * e, y = by + (s.ty - by) * e;
        const tw = 0.7 + 0.3 * Math.sin(s.age * 10 + s.tw);
        g.fillStyle = `rgba(${s.col},${(0.35 * tw).toFixed(3)})`;
        g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
        g.fillStyle = `rgba(255,255,255,${(0.9 * tw).toFixed(3)})`;
        g.fillRect(x - 1, y - 1, 2, 2);
      }
      for (let i = glitter.length - 1; i >= 0; i--) {
        const p = glitter[i];
        p.age += dt;
        if (p.age > p.life) { glitter.splice(i, 1); continue; }
        p.vy += 90 * dt; p.vx *= Math.pow(0.4, dt); p.vy *= Math.pow(0.6, dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = 1 - p.age / p.life;
        g.fillStyle = `rgba(${p.col},${(a * (Math.random() < 0.3 ? 1 : 0.5)).toFixed(3)})`;
        g.fillRect(p.x, p.y, 2, 2);
      }
      // reflections on the water
      g.globalCompositeOperation = 'source-over';
      if (sparks.length || glitter.length) {
        g.save();
        g.globalAlpha = 0.25;
        g.translate(0, h * 0.9856);
        g.scale(1, -0.12);
        g.drawImage(cv.cv, 0, 0, cv.cv.width, cv.cv.height * 0.6, 0, 0, w, h * 0.6);
        g.restore();
      }
    },
    onTrack() { sparks = []; glitter = []; rockets = []; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
