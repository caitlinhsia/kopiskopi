// Ink in Water: a glass tank of water against a pale wall. Each word starts
// as a drop of ink falling in; when it hits, it blooms and curls out into
// the shape of the word. When the next line comes, the old ink loosens and
// drifts apart in slow clouds. Chorus = a second colour swirls into the
// first; gaps = one big drop clouding the whole tank.
import { el, css, rand, pick, sequencer, textPoints, canvas, clamp, measure, noise } from './lib.js';

css('ink', `
.sc-ink { background: linear-gradient(#efe9dc, #e2dacb); overflow: hidden; }
.sc-ink .tank { position: absolute; inset: 5% 6% 9%; border-radius: 1vmin; background: linear-gradient(rgba(220,240,245,.35), rgba(190,220,230,.45));
  box-shadow: inset 0 0 0 .5vmin rgba(255,255,255,.7), inset 0 0 4vmin rgba(120,170,190,.35), 0 2vmin 3vmin -1.4vmin rgba(60,50,40,.35); }
.sc-ink .tank::before { content: ''; position: absolute; left: 0; right: 0; top: 4%; height: 2px; background: rgba(120,170,190,.5); }
.sc-ink .tank::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  background: linear-gradient(100deg, rgba(255,255,255,.35) 0 4%, transparent 9% 88%, rgba(255,255,255,.25) 93%); }
.sc-ink canvas { position: absolute; inset: 0; }
.sc-ink .caust { position: absolute; inset: 5% 6% 9%; pointer-events: none; opacity: .25; mix-blend-mode: soft-light;
  background: repeating-radial-gradient(circle at 30% 20%, #fff 0 2px, transparent 3px 26px); animation: ink-caust 9s linear infinite alternate; }
@keyframes ink-caust { to { background-position: 60px 40px; } }
`);

const INKS = [[28, 34, 92], [16, 72, 94], [70, 22, 70], [20, 20, 28]];

export default function ink(root, ctx) {
  root.classList.add('sc-ink');
  el('div', 'tank', root);
  el('div', 'caust', root);
  const cv = canvas(root);
  const seq = sequencer();
  let said = -1, parts = [], drops = [], old = [], t = 0, kick = 0, wordGroups = [], dropped = new Set(), color = INKS[0], color2 = null;

  function addDrop(group, idx) {
    if (dropped.has(idx) || !group) return;
    dropped.add(idx);
    drops.push({ x: group.cx, y: cv.h * 0.02, ty: group.cy, v: 0, group });
  }

  function bloom(group) {
    for (const p of group.pts) {
      p.state = 1; p.age = 0;
      p.x = group.cx + rand(-4, 4); p.y = group.cy + rand(-4, 4);
      p.swirl = rand(-1, 1) * 60;
    }
  }

  async function onLine(l) {
    const alive = seq.next();
    for (const p of parts) { if (!p.state) continue; p.x = p.tx; p.y = p.ty; p.vx = rand(-12, 12); p.vy = rand(-18, 6); old.push(p); }
    parts = []; wordGroups = []; dropped = new Set(); drops = []; said = -1;
    if (l.isGap) {
      const cx = cv.w / 2, cy = cv.h * 0.45;
      const pts = Array.from({ length: 260 }, () => { const a = rand(Math.PI * 2), r = Math.sqrt(Math.random()) * Math.min(cv.w, cv.h) * 0.3; return { tx: Math.cos(a) * r * 1.4, ty: Math.sin(a) * r * 0.8, c: color, r: rand(4, 9) }; });
      const g = { cx, cy, pts };
      pts.forEach((p) => { p.tx += cx; p.ty += cy; p.state = 0; });
      parts = pts;
      addDrop(g, 0);
      return;
    }
    color = pick(INKS);
    color2 = l.isChorus ? [176, 30, 52] : null;
    const W = cv.w * 0.8, H = cv.h * 0.56;
    const family = "'Playfair Display'", weight = 900;
    let step = clamp(Math.round(Math.min(W, H * 2) / 150), 3, 7);
    const res = await textPoints(l.text, { family, weight, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.5, 180), lineHeight: 1.1 });
    if (!alive()) return;
    const cx = cv.w / 2, cy = cv.h * 0.45;
    const { size, rows, height } = res;
    const font = `${weight} ${size}px ${family}`;
    // work out which word each point belongs to
    const groups = [];
    rows.forEach((r, ri) => {
      const rowY = size * 1.1 * (ri + 0.5) + size * 0.15 - height / 2;
      const rw = measure(r, font);
      let x = -rw / 2;
      r.split(' ').forEach((w, j) => {
        const ww = measure(w, font), sp = measure(' ', font);
        groups.push({ x0: x - sp / 2, x1: x + ww + sp / 2, y: rowY, cx: cx + x + ww / 2, cy: cy + rowY, pts: [] });
        x += ww + sp;
      });
    });
    const rowH = size * 1.1;
    for (const p of res.points) {
      let best = groups[0];
      for (const gr of groups) if (Math.abs(p.y - gr.y) < rowH / 2 && p.x >= gr.x0 && p.x <= gr.x1) { best = gr; break; }
      const pt = { tx: cx + p.x, ty: cy + p.y, state: 0, r: step * rand(0.6, 0.9), c: color2 && Math.random() < 0.45 ? color2 : color };
      best?.pts.push(pt);
      parts.push(pt);
    }
    wordGroups = groups;
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) addDrop(groups[i], i);
    else groups.forEach((gr, i) => setTimeout(() => alive() && addDrop(gr, i), i * clamp(l.duration / groups.length * 0.55, 80, 280)));
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) addDrop(wordGroups[i], i); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; },
    onTick({ dt, playing }) {
      t += dt;
      kick *= Math.pow(0.04, dt);
      const { g, w, h } = cv;
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = 'multiply';
      for (let i = old.length - 1; i >= 0; i--) {
        const p = old[i];
        p.fade = (p.fade || 0) + dt;
        if (p.fade > 2.2) { old.splice(i, 1); continue; }
        p.x += (p.vx + noise(t * 0.5 + p.ty * 0.01, p.tx) * 22) * dt;
        p.y += (p.vy + noise(t * 0.4 + p.tx * 0.01, p.ty) * 16) * dt;
        p.r += dt * 3;
        const a = 0.14 * (1 - p.fade / 2.2);
        g.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.v += dt * 2600; d.y += d.v * dt;
        g.fillStyle = `rgba(${color},.9)`;
        g.beginPath(); g.ellipse(d.x, d.y, 5, 8, 0, 0, Math.PI * 2); g.fill();
        if (d.y >= d.ty) { bloom(d.group); drops.splice(i, 1); }
      }
      for (const p of parts) {
        if (!p.state) continue;
        if (playing) p.age += dt;
        const k = clamp(p.age / 1.1, 0, 1);
        const e = 1 - Math.pow(1 - k, 3);
        const sw = Math.sin(k * Math.PI) * p.swirl;
        const dx = p.tx - p.x, dy = p.ty - p.y;
        const x = p.x + dx * e - dy * 0.004 * sw, y = p.y + dy * e + dx * 0.004 * sw;
        const wob = noise(t * 0.6 + p.tx * 0.02, p.ty) * 1.5;
        const r = p.r * (1.5 - e * 0.5) * (1 + kick * 0.06);
        const a = 0.06 + e * 0.5;
        g.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
        g.beginPath(); g.arc(x + wob, y, r, 0, Math.PI * 2); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    },
    onTrack() { parts = []; old = []; drops = []; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
