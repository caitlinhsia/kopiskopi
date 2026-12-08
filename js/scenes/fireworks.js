// Fireworks: a harbour on a big night, seen from the crowd on the quay.
// Each word goes up as a rocket and bursts, the sparks settling into the
// letters before they twinkle and drip away as glitter when the next line
// launches. Every line goes up somewhere new in the sky, in a new face and
// colour. Between the words, other shells (peonies, willows, rings,
// crackle) go off further back; smoke drifts and catches the light; it all
// mirrors in the water. Chorus = gold crossettes and the skyline flashes;
// gaps = a finale of plain bursts.
import { el, css, rand, pick, sequencer, textPoints, canvas, clamp, measure } from './lib.js';

css('fireworks', `
.sc-fireworks { background: linear-gradient(#03020a, #0d0a24 55%, #1f1638 80%, #120d22); overflow: hidden; }
.sc-fireworks canvas { position: absolute; inset: 0; }
.sc-fireworks .refl { opacity: .62; filter: blur(1px) saturate(1.2); mix-blend-mode: screen; }
`);

const HUES = ['255,90,120', '120,200,255', '255,220,120', '170,255,140', '220,140,255', '255,150,80', '255,255,255'];
const FONTS = [["'Archivo Black'", 400, 1.1], ["'Pacifico'", 400, 1.3], ["'Bebas Neue'", 400, 1.0], ["'Fredoka'", 700, 1.05]];
const WATER = 0.82;

export default function fireworks(root, ctx) {
  root.classList.add('sc-fireworks');
  const back = canvas(root);
  const smokeCv = canvas(root);
  const reflCv = canvas(root, 'refl');
  const cv = canvas(root);
  const front = canvas(root);
  const seq = sequencer();
  let look = { ang: 0, glow: 3.6, bright: 0.85, wind: 0, cx: 0, cy: 0 }, groups = [], rockets = [], sparks = [], glitter = [], smoke = [], said = -1, launched = new Set(), flash = 0, flashCol = '255,220,180', gold = false, t = 0, line = null;
  const crowd = [];

  /* ---------- the set: sky, two skylines, a bridge, the water, the crowd ---------- */
  function paintBack() {
    const { g, w, h } = back;
    if (!w) return;
    g.clearRect(0, 0, w, h);
    const wy = h * WATER;
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(220,225,255,${rand(0.15, 0.6).toFixed(2)})`; g.fillRect(rand(w), rand(wy * 0.7), 1, 1); }
    // far skyline, hazy
    let x = 0;
    g.fillStyle = '#16122e';
    while (x < w) { const bw = rand(w * 0.02, w * 0.05), bh = rand(h * 0.03, h * 0.11); g.fillRect(x, wy - bh, bw + 1, bh); x += bw; }
    // a suspension bridge across the left of the harbour
    const bx0 = -w * 0.05, bx1 = w * 0.48, deck = wy - h * 0.035, tower = h * 0.13;
    g.strokeStyle = '#0a0818'; g.fillStyle = '#0a0818'; g.lineWidth = Math.max(1, h * 0.004);
    g.fillRect(bx0, deck, bx1 - bx0, h * 0.008);
    for (const tx of [bx0 + (bx1 - bx0) * 0.25, bx0 + (bx1 - bx0) * 0.75]) g.fillRect(tx - h * 0.004, deck - tower, h * 0.008, tower + h * 0.035);
    g.beginPath();
    const t1 = bx0 + (bx1 - bx0) * 0.25, t2 = bx0 + (bx1 - bx0) * 0.75;
    g.moveTo(bx0, deck - tower * 0.2); g.quadraticCurveTo((bx0 + t1) / 2, deck - tower * 0.25, t1, deck - tower);
    g.quadraticCurveTo((t1 + t2) / 2, deck + tower * 0.4, t2, deck - tower);
    g.quadraticCurveTo((t2 + bx1) / 2, deck - tower * 0.25, bx1, deck - tower * 0.2);
    g.stroke();
    for (let i = 0; i < 40; i++) { const lx = bx0 + (bx1 - bx0) * (i / 40); g.fillStyle = 'rgba(255,220,150,.7)'; g.fillRect(lx, deck - 1, 1.5, 1.5); }
    // near skyline with lit windows
    x = w * 0.45;
    while (x < w) {
      const bw = rand(w * 0.03, w * 0.07), bh = rand(h * 0.06, h * 0.2);
      g.fillStyle = '#07060f';
      g.fillRect(x, wy - bh, bw + 1, bh);
      if (Math.random() < 0.3) g.fillRect(x + bw * 0.45, wy - bh - h * 0.03, 1.5, h * 0.03);
      for (let yy = wy - bh + 4; yy < wy - 3; yy += 6) for (let xx = x + 3; xx < x + bw - 3; xx += 5) if (Math.random() < 0.22) { g.fillStyle = `rgba(255,${Math.round(rand(190, 230))},140,.7)`; g.fillRect(xx, yy, 2, 2.4); }
      x += bw + rand(0, w * 0.01);
    }
    // water
    const wg = g.createLinearGradient(0, wy, 0, h);
    wg.addColorStop(0, '#0d0b22'); wg.addColorStop(1, '#030209');
    g.fillStyle = wg; g.fillRect(0, wy, w, h - wy);
  }
  function seedCrowd() {
    crowd.length = 0;
    const { w } = front;
    const n = Math.round(w / 34);
    for (let row = 0; row < 2; row++) for (let i = 0; i < n + row * 4; i++) crowd.push({ row, x: (i + rand(-0.4, 0.4)) / (n + row * 4), s: rand(0.85, 1.15), ph: rand(6), phone: Math.random() < 0.12, arm: Math.random() < 0.08, shoulder: Math.random() < 0.06 });
  }
  back.onResize = paintBack;
  front.onResize = seedCrowd;
  paintBack(); seedCrowd();

  function drawCrowd(kick) {
    const { g, w, h } = front;
    g.clearRect(0, 0, w, h);
    const base = h * 1.0, S = clamp(Math.min(w / 26, h / 14), 16, 44);
    for (const p of crowd) {
      const s = S * p.s * (p.row ? 1.25 : 0.95);
      const x = p.x * w, y = base - (p.row ? S * 0.4 : S * 1.5) - Math.abs(Math.sin(t * 2 + p.ph)) * kick * s * 0.08;
      const shade = p.row ? 6 : 12;
      g.fillStyle = `rgb(${shade},${shade - 2},${shade + 8})`;
      if (p.phone) {
        const sw = Math.sin(t * 0.8 + p.ph) * s * 0.2;
        g.fillRect(x + s * 0.3 + sw, y - s * 1.7, s * 0.14, s * 1.4);
        g.fillStyle = 'rgba(230,235,255,.9)'; g.fillRect(x + s * 0.24 + sw, y - s * 2.05, s * 0.28, s * 0.42);
        g.fillStyle = `rgb(${shade},${shade - 2},${shade + 8})`;
      }
      if (p.arm) g.fillRect(x - s * 0.5, y - s * 1.8 + Math.sin(t * 3 + p.ph) * s * 0.1, s * 0.14, s * 1.5);
      g.beginPath(); g.arc(x, y - s * 0.55, s * 0.38, 0, 7); g.fill();
      g.beginPath(); g.ellipse(x, y + s * 0.35, s * 0.72, s * 0.55, 0, Math.PI, 0); g.fill();
      g.fillRect(x - s * 0.72, y + s * 0.35, s * 1.44, h);
      // the sky's light catching the tops of heads
      if (flash > 0.05) { g.fillStyle = `rgba(${flashCol},${(flash * 0.5).toFixed(3)})`; g.beginPath(); g.arc(x, y - s * 0.6, s * 0.38, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = 1.5; g.strokeStyle = g.fillStyle; g.stroke(); }
    }
  }

  /* ---------- shells ---------- */
  function launch(gr, idx) {
    if (!gr || launched.has(idx)) return;
    launched.add(idx);
    rockets.push({ x: gr.cx + rand(-40, 40), y: cv.h * WATER, tx: gr.cx, ty: gr.cy, age: 0, dur: 0.5, gr });
  }

  function burst(r) {
    const col = gold ? '255,214,120' : r.gr.col;
    for (const p of r.gr.pts) {
      const a = Math.atan2(p.ty - r.ty, p.tx - r.tx) + rand(-0.4, 0.4);
      sparks.push({ x: r.tx, y: r.ty, tx: p.tx, ty: p.ty, ox: r.tx + Math.cos(a) * rand(40, 140), oy: r.ty + Math.sin(a) * rand(40, 140), age: 0, col, tw: rand(6) });
    }
    if (gold) for (let i = 0; i < 40; i++) { const a = rand(Math.PI * 2), v = rand(140, 260); glitter.push({ x: r.tx, y: r.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rand(0.6, 1), col: '255,240,200', crackle: true }); }
    puff(r.tx, r.ty, 3);
    flash = Math.max(flash, 0.55); flashCol = col;
  }

  /** A background shell of one of several kinds. */
  function shell(x, y, kind = pick(['peony', 'peony', 'willow', 'ring', 'crackle', 'palm']), scale = 1) {
    const col = pick(HUES);
    const add = (n, vmin, vmax, life, extra = {}) => { for (let i = 0; i < n; i++) { const a = (extra.ring ? (i / n) * Math.PI * 2 : rand(Math.PI * 2)), v = rand(vmin, vmax) * scale; glitter.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (extra.ring ? 0.45 : 1), age: 0, life: rand(life * 0.8, life * 1.2), col: extra.col || col, ...extra }); } };
    if (kind === 'peony') add(80, 70, 200, 1.4);
    else if (kind === 'willow') add(70, 40, 130, 2.8, { col: '255,200,110', drag: true });
    else if (kind === 'ring') add(64, 150, 155, 1.3, { ring: true });
    else if (kind === 'crackle') add(90, 60, 180, 1.0, { crackle: true, col: '255,250,230' });
    else add(9, 120, 160, 1.6, { heavy: true });
    puff(x, y, 2);
    flash = Math.max(flash, 0.3 * scale); flashCol = col;
  }
  function puff(x, y, n) { for (let i = 0; i < n; i++) smoke.push({ x: x + rand(-30, 30), y: y + rand(-20, 20), r: rand(30, 70), age: 0, life: rand(5, 9), vx: rand(4, 12) }); }

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    // the old letters go a different way each time: drip, blow away on the wind, or pop outward
    const exit = pick(['drip', 'wind', 'pop']);
    const wx = rand(-1, 1) > 0 ? 1 : -1;
    for (const s of sparks) {
      const x = s.tx + look.wind * s.age, y = s.ty;
      if (exit === 'drip') glitter.push({ x, y, vx: rand(-10, 10), vy: rand(-10, 20), age: 0, life: rand(1, 2), col: s.col });
      else if (exit === 'wind') glitter.push({ x, y, vx: wx * rand(60, 160), vy: rand(-30, 10), age: 0, life: rand(0.8, 1.6), col: s.col, drag: true });
      else { const a = Math.atan2(y - look.cy, x - look.cx); glitter.push({ x, y, vx: Math.cos(a) * rand(80, 200), vy: Math.sin(a) * rand(80, 200), age: 0, life: rand(0.6, 1.2), col: s.col }); }
    }
    sparks = []; rockets = []; groups = []; launched = new Set(); said = -1;
    gold = l.isChorus;
    if (l.isGap) {
      for (let i = 0; i < 8; i++) setTimeout(() => alive() && shell(rand(0.12, 0.88) * cv.w, rand(0.12, 0.45) * cv.h, undefined, rand(0.9, 1.4)), i * 280);
      return;
    }
    const { w, h } = cv;
    const tall = w < h;
    const [family, weight, lh] = l.isChorus ? FONTS[0] : pick(FONTS);
    // a different size and spot in the sky every line
    const wf = tall ? 0.88 : pick([0.86, 0.66, 0.56]);
    const W = w * wf, H = h * pick([0.5, 0.4, 0.34]);
    const step = clamp(Math.round(Math.min(W, H * 2) / 125), 3, 8);
    const res = await textPoints(l.text, { family, weight, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.5, 170), lineHeight: lh });
    if (!alive()) return;
    const hw = res.width / 2, hh = res.height / 2;
    const cx = clamp(w * rand(0.3, 0.7), hw + w * 0.04, w - hw - w * 0.04);
    const cy = clamp(h * rand(0.2, 0.45), hh + h * 0.05, h * WATER - hh - h * 0.12);
    const font = `${weight} ${res.size}px ${family}`;
    const wordCol = pick(HUES);
    const gs = [];
    res.rows.forEach((r, ri) => {
      const rowY = res.size * lh * (ri + 0.5) + res.size * 0.15 - res.height / 2;
      const rw = measure(r, font), sp = measure(' ', font);
      let x = -rw / 2;
      r.split(' ').forEach((wd) => { const ww = measure(wd, font); gs.push({ x0: x - sp / 2, x1: x + ww + sp / 2, y: rowY, cx: cx + x + ww / 2, cy: cy + rowY, pts: [], col: Math.random() < 0.6 ? wordCol : pick(HUES) }); x += ww + sp; });
    });
    // this line's slant, spark size, brightness and breeze
    const ang = (l.isChorus || Math.random() < 0.4 ? 0 : rand(-12, 12)) * Math.PI / 180;
    look = { ang, glow: rand(2.4, 5), bright: rand(0.6, 1), wind: Math.random() < 0.5 ? 0 : rand(-6, 6), cx, cy };
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (const p0 of res.points) {
      const p = { x: p0.x * ca - p0.y * sa, y: p0.x * sa + p0.y * ca, ox: p0.x, oy: p0.y };
      const gr = gs.find((g) => Math.abs(p.oy - g.y) < res.size * lh * 0.55 && p.ox >= g.x0 && p.ox <= g.x1) || gs.reduce((b, g) => (Math.abs(g.cx - cx - p.ox) < Math.abs(b.cx - cx - p.ox) ? g : b), gs[0]);
      gr?.pts.push({ tx: cx + p.x, ty: cy + p.y });
    }
    for (const g of gs) { const dx = g.cx - cx, dy = g.cy - cy; g.cx = cx + dx * ca - dy * sa; g.cy = cy + dx * sa + dy * ca; }
    groups = gs;
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) launch(groups[i], i);
    else groups.forEach((g, i) => setTimeout(() => alive() && launch(g, i), i * clamp(l.duration / groups.length * 0.55, 80, 300)));
  }

  let kick = 0;
  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) launch(groups[i], i); },
    onBeat(b) {
      kick = b.bar === 0 ? 1 : 0.5;
      // the show keeps going further back, more of it in the chorus
      if (b.bar === 0 && Math.random() < (line?.isChorus ? 0.9 : 0.45)) shell(rand(0.08, 0.92) * cv.w, rand(0.1, 0.4) * cv.h, undefined, rand(0.5, 0.8));
    },
    onTick({ dt, playing }) {
      t += dt;
      kick *= Math.pow(0.05, dt);
      const { g, w, h } = cv;
      // trails: fade what's there instead of wiping it
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = `rgba(0,0,0,${playing ? clamp(dt * 9, 0.1, 0.6).toFixed(3) : 0})`;
      g.fillRect(0, 0, w, h);
      flash *= Math.pow(0.04, dt);
      g.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        if (playing) r.age += dt;
        const k = Math.min(1, r.age / r.dur), e = 1 - (1 - k) ** 2;
        const x = r.x + (r.tx - r.x) * e + Math.sin(r.age * 30) * 1.2, y = r.y + (r.ty - r.y) * e;
        g.fillStyle = 'rgba(255,230,190,.95)';
        g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,170,80,.5)'; g.fillRect(x - 0.8, y + 2, 1.6, 6);
        if (k >= 1) { burst(r); rockets.splice(i, 1); }
      }
      for (const s of sparks) {
        if (playing) s.age += dt;
        const k = clamp(s.age / 0.75, 0, 1);
        const e = 1 - (1 - k) ** 3;
        const bx = s.x + (s.ox - s.x) * Math.min(1, k * 2.5);
        const by = s.y + (s.oy - s.y) * Math.min(1, k * 2.5);
        const x = bx + (s.tx - bx) * e + look.wind * Math.max(0, s.age - 0.75), y = by + (s.ty - by) * e + Math.max(0, s.age - 2.5) * 3;
        const tw = 0.7 + 0.3 * Math.sin(s.age * 10 + s.tw);
        g.fillStyle = `rgba(${s.col},${(0.3 * tw * look.bright).toFixed(3)})`;
        g.beginPath(); g.arc(x, y, look.glow, 0, 7); g.fill();
        g.fillStyle = `rgba(255,255,255,${(look.bright * tw).toFixed(3)})`;
        g.fillRect(x - 1, y - 1, 2, 2);
      }
      for (let i = glitter.length - 1; i >= 0; i--) {
        const p = glitter[i];
        if (playing) p.age += dt;
        if (p.age > p.life) { glitter.splice(i, 1); continue; }
        if (playing) {
          const drag = p.drag ? 0.25 : 0.4;
          p.vy += (p.drag ? 40 : 90) * dt; p.vx *= Math.pow(drag, dt); p.vy *= Math.pow(p.drag ? 0.5 : 0.6, dt);
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        const a = 1 - p.age / p.life;
        if (p.crackle) { if (p.age > p.life * 0.5 && Math.random() < 0.5) { g.fillStyle = `rgba(${p.col},${a.toFixed(3)})`; g.fillRect(p.x - 1, p.y - 1, 3, 3); } continue; }
        g.fillStyle = `rgba(${p.col},${(a * (Math.random() < 0.3 ? 1 : 0.6)).toFixed(3)})`;
        const sz = p.heavy ? 3.4 : 2;
        g.fillRect(p.x, p.y, sz, sz);
      }
      g.globalCompositeOperation = 'source-over';
      // smoke hangs about and catches each flash
      const sg = smokeCv.g;
      sg.clearRect(0, 0, w, h);
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        if (playing) { s.age += dt; s.x += s.vx * dt; s.r += dt * 6; }
        if (s.age > s.life) { smoke.splice(i, 1); continue; }
        const a = Math.sin((s.age / s.life) * Math.PI) * (0.07 + flash * 0.12);
        const gr = sg.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        gr.addColorStop(0, `rgba(${flash > 0.1 ? flashCol : '150,140,170'},${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(150,140,170,0)');
        sg.fillStyle = gr; sg.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
      }
      if (flash > 0.01) { sg.fillStyle = `rgba(${flashCol},${(flash * 0.08).toFixed(3)})`; sg.fillRect(0, 0, w, h * WATER); }
      // the water mirrors the sky, squashed and broken up
      const rg = reflCv.g, wy = h * WATER;
      rg.clearRect(0, 0, w, h);
      const k = 0.2;
      for (let band = 0; band < 10; band++) {
        const y0 = wy + (band / 10) * (h - wy), bh = (h - wy) / 10 + 1;
        const off = Math.sin(t * 1.6 + band * 1.3) * (2 + band * 1.2);
        rg.save();
        rg.setTransform(cv.dpr, 0, 0, cv.dpr, 0, 0);
        rg.beginPath(); rg.rect(0, y0, w, bh); rg.clip();
        rg.setTransform(cv.dpr, 0, 0, -cv.dpr * k, off * cv.dpr, wy * (1 + k) * cv.dpr);
        rg.drawImage(cv.cv, 0, 0, w, h);
        rg.restore();
      }
      drawCrowd(kick);
    },
    onTrack() { sparks = []; glitter = []; rockets = []; smoke = []; },
    destroy() { seq.cancel(); [back, smokeCv, reflCv, cv, front].forEach((c) => c.destroy()); },
  };
}
