// Drone Show: nine hundred lights over a harbour at night. For each line
// the swarm flies to a new spot in the sky and turns into the words, the
// formation slowly yawing in 3D so you see it has depth, and drifting
// across the sky while it's up. Fonts, colours and size change line to
// line. Spare drones wait in a line over the water. Chorus = a colour wave
// rolls through them; gaps = they fly a show piece (a turning globe, a
// heart, a ringed planet, a star) before the next line.
import { el, css, rand, pick, sequencer, textPoints, canvas, clamp } from './lib.js';

css('drones', `
.sc-drones { background: linear-gradient(#02030b, #070d26 55%, #142046 78%, #0b1230); overflow: hidden; }
.sc-drones canvas { position: absolute; inset: 0; }
`);

const N = 900;
const FONTS = [["'Archivo Black'", 400, 1.1], ["'Bebas Neue'", 400, 1.0], ["'Pacifico'", 400, 1.25], ["'Fredoka'", 700, 1.05]];
const PALETTES = [
  () => '240,246,255',
  () => '255,214,140',
  (u) => (u < 0.5 ? '120,220,255' : '255,120,210'),
  () => '140,255,200',
  (u) => `${Math.round(255 - u * 120)},${Math.round(140 + u * 80)},255`,
];
const HORIZON = 0.8;
const still = matchMedia('(prefers-reduced-motion: reduce)');

export default function drones(root, ctx) {
  root.classList.add('sc-drones');
  const back = canvas(root);
  const cv = canvas(root);
  const seq = sequencer();
  // each drone: screen position (x, y, px), the 3D point it's heading for
  // (relative to the formation centre), where it started from
  const ds = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0, pz: 0, k: 1, delay: 0, on: false, u: 0, tw: rand(6) }));
  const stars = Array.from({ length: 160 }, () => ({ x: rand(0, 1), y: rand(0, HORIZON - 0.12) ** 1.4, r: rand(0.3, 1.3), tw: rand(6) }));
  const windows = [];
  let t = 0, wave = -1, kick = 0, seeded = false, gapN = 0;
  // the formation: where it sits and how it moves
  const form = { cx: 0.5, cy: 0.36, vx: 0, yaw: 0, yawAmp: 0.3, spin: 0, dotR: 2.2, pal: PALETTES[0], shape: 'text', roll: 0, inn: 'arc', soft: 2.8, alpha: 0.95 };

  // the far shore: a low skyline with a few lit windows
  function paintBack() {
    const { g, w, h } = back;
    if (!w) return;
    g.clearRect(0, 0, w, h);
    const hy = h * HORIZON;
    // moon glow
    const mx = w * 0.82, my = h * 0.14;
    const mg = g.createRadialGradient(mx, my, 0, mx, my, h * 0.25);
    mg.addColorStop(0, 'rgba(200,215,255,.22)'); mg.addColorStop(1, 'rgba(200,215,255,0)');
    g.fillStyle = mg; g.fillRect(0, 0, w, hy);
    g.fillStyle = '#e8edff'; g.beginPath(); g.arc(mx, my, Math.min(w, h) * 0.025, 0, 7); g.fill();
    g.fillStyle = 'rgba(7,13,38,.9)'; g.beginPath(); g.arc(mx + Math.min(w, h) * 0.01, my - Math.min(w, h) * 0.006, Math.min(w, h) * 0.022, 0, 7); g.fill();
    // skyline
    windows.length = 0;
    let x = 0;
    g.fillStyle = '#04060f';
    while (x < w) {
      const bw = rand(w * 0.02, w * 0.06), bh = rand(h * 0.015, h * 0.07) * (Math.abs(x / w - 0.35) < 0.12 ? 1.8 : 1);
      g.fillRect(x, hy - bh, bw + 1, bh);
      for (let wy = hy - bh + 4; wy < hy - 3; wy += 5) for (let wx = x + 3; wx < x + bw - 3; wx += 5) if (Math.random() < 0.18) windows.push({ x: wx, y: wy, c: Math.random() < 0.8 ? '255,214,150' : '170,210,255' });
      x += bw + rand(0, w * 0.01);
    }
    for (const wd of windows) { g.fillStyle = `rgba(${wd.c},.75)`; g.fillRect(wd.x, wd.y, 1.6, 1.6); }
    // water
    const wg = g.createLinearGradient(0, hy, 0, h);
    wg.addColorStop(0, '#0a1230'); wg.addColorStop(1, '#02040b');
    g.fillStyle = wg; g.fillRect(0, hy, w, h - hy);
    // the skyline's lights, smeared down into the water
    for (const wd of windows) if (Math.random() < 0.5) { g.fillStyle = `rgba(${wd.c},.12)`; g.fillRect(wd.x, hy + (hy - wd.y) * 0.8, 1.6, rand(3, 9)); }
    // moon path
    g.fillStyle = 'rgba(200,215,255,.06)';
    for (let i = 0; i < 26; i++) g.fillRect(mx - rand(5, 30), hy + i * (h - hy) / 26, rand(10, 60), 1.5);
  }
  back.onResize = paintBack;
  paintBack();

  // screen position of a formation point right now
  function project(d) {
    const { w, h } = cv;
    const S = Math.min(w, h);
    const yaw = form.yaw + form.spin;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const x = d.px * c - d.pz * s, z = d.px * s + d.pz * c;
    const p = 1 / (1 + z / (S * 2.2));
    const cr = Math.cos(form.roll), sr = Math.sin(form.roll);
    const X = x * p, Y = d.py * p;
    return { x: form.cx * w + X * cr - Y * sr, y: form.cy * h + X * sr + Y * cr, p };
  }

  function park(d, i) { d.on = false; d.px = 0; d.parkX = (i + 0.5) / N; }

  /** Sends the swarm to a set of 3D points (px, relative to the centre). */
  function assign(targets) {
    const order = ds.map((d, i) => i).sort((a, b) => ds[a].x - ds[b].x);
    const tg = targets.slice().sort((a, b) => a.x - b.x);
    const used = Math.min(tg.length, N);
    const stride = tg.length > N ? tg.length / N : 1;
    const xs = tg.map((p) => p.x), lo = Math.min(...xs, 0), hi = Math.max(...xs, 1);
    order.forEach((di, k) => {
      const d = ds[di];
      d.sx = d.x; d.sy = d.y; d.k = 0; d.delay = rand(0, 0.3);
      if (k < used) {
        const p = tg[Math.floor(k * stride)]; d.px = p.x; d.py = p.y; d.pz = p.z || 0; d.on = true; d.u = (p.x - lo) / (hi - lo || 1);
        // how this line arrives: arcing over, raining down, rising off the water, or spiralling in
        if (form.inn === 'rain') { d.sx = rand(0, cv.w); d.sy = -rand(10, cv.h * 0.4); d.delay = rand(0, 0.5); }
        else if (form.inn === 'rise') { d.sy = cv.h * HORIZON + rand(0, 20); d.delay = rand(0, 0.45); }
      }
      else park(d, k);
    });
  }

  function showPiece() {
    const { w, h } = cv;
    const R = Math.min(w, h) * 0.2;
    const kind = ['globe', 'heart', 'planet', 'star'][gapN++ % 4];
    const pts = [];
    if (kind === 'globe') {
      for (let i = 0; i < 520; i++) {
        const y = 1 - (i / 519) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
        pts.push({ x: Math.cos(a) * r * R, y: y * R, z: Math.sin(a) * r * R });
      }
    } else if (kind === 'heart') {
      for (let i = 0; i < 360; i++) {
        const a = (i / 360) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        for (const z of [-0.08, 0.08]) pts.push({ x: (x / 17) * R * 1.1, y: (y / 17) * R * 1.1, z: z * R });
      }
    } else if (kind === 'planet') {
      for (let i = 0; i < 300; i++) {
        const y = 1 - (i / 299) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
        pts.push({ x: Math.cos(a) * r * R * 0.6, y: y * R * 0.6, z: Math.sin(a) * r * R * 0.6 });
      }
      for (let i = 0; i < 260; i++) { const a = (i / 260) * Math.PI * 2, rr = R * (i % 2 ? 1.05 : 1.15); pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.18, z: Math.sin(a) * rr }); }
    } else {
      for (let i = 0; i < 400; i++) {
        const a = (i / 400) * Math.PI * 2, seg = (a / (Math.PI * 2)) * 10, f = seg % 1, k0 = Math.floor(seg);
        const r0 = k0 % 2 ? R * 0.45 : R, r1 = k0 % 2 ? R : R * 0.45;
        const a0 = (k0 / 10) * Math.PI * 2 - Math.PI / 2, a1 = ((k0 + 1) / 10) * Math.PI * 2 - Math.PI / 2;
        const x0 = Math.cos(a0) * r0, y0 = Math.sin(a0) * r0, x1 = Math.cos(a1) * r1, y1 = Math.sin(a1) * r1;
        pts.push({ x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, z: 0 });
      }
    }
    form.shape = kind;
    form.cx = rand(0.4, 0.6); form.cy = 0.4; form.vx = 0;
    form.yaw = 0; form.yawAmp = kind === 'star' ? 0.5 : 0; form.spin = 0; form.roll = 0; form.inn = 'arc'; form.soft = 2.8; form.alpha = 0.95;
    form.dotR = clamp(Math.min(w, h) / 260, 1.6, 3);
    form.pal = kind === 'heart' ? () => '255,90,140' : kind === 'planet' ? (u) => (u > 0.55 ? '255,200,120' : '140,200,255') : kind === 'star' ? () => '255,226,140' : PALETTES[2];
    assign(pts);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) { showPiece(); return; }
    const { w, h } = cv;
    const tall = w < h;
    // size and place: sometimes the whole sky, sometimes a narrower block off to one side
    const wf = tall ? 0.9 : pick([0.88, 0.72, 0.62]);
    const W = w * wf, H = h * (tall ? 0.42 : 0.46);
    const [family, weight, lh] = l.isChorus ? FONTS[0] : pick(FONTS);
    let step = clamp(Math.round(Math.min(W, H * 2) / 120), 4, 12);
    const opts = () => ({ family, weight, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.5, 170), lineHeight: lh });
    let res = await textPoints(l.text, opts());
    while (res.points.length > N * 1.05 && step < 30) { step = Math.ceil(step * Math.sqrt(res.points.length / N)); res = await textPoints(l.text, opts()); }
    if (!alive()) return;
    const half = (res.width * 0.5) / w;
    form.shape = 'text';
    form.cx = clamp(rand(0.5 - (0.5 - half - 0.04), 0.5 + (0.5 - half - 0.04)), 0.5 - 0.3, 0.5 + 0.3);
    const halfH = (res.height * 0.5) / h;
    form.cy = clamp(tall ? rand(0.3, 0.44) : rand(0.28, 0.44), halfH + 0.07, HORIZON - halfH - 0.12);
    // a slow drift across the sky while the line is up, back toward the middle
    form.vx = ((0.5 - form.cx) * 0.6 + rand(-0.02, 0.02)) / Math.max(2, (l.duration || 3000) / 1000);
    form.yaw = 0; form.yawAmp = still.matches ? 0 : rand(0.18, 0.36); form.spin = 0;
    form.roll = l.isChorus || Math.random() < 0.4 ? 0 : rand(-0.2, 0.2);
    form.inn = still.matches ? 'arc' : pick(['arc', 'rain', 'rise', 'spiral']);
    form.soft = rand(1.8, 4.2); form.alpha = rand(0.7, 1);
    form.phase = rand(6);
    form.dotR = clamp(step * 0.3, 1.4, 3.6);
    form.pal = l.isChorus ? PALETTES[0] : pick(PALETTES);
    // a little depth through the letters, so the yaw shows them as solid
    assign(res.points.map((p) => ({ x: p.x, y: p.y, z: rand(-1, 1) * step * 0.8 })));
    wave = l.isChorus ? 0 : -1;
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; },
    onTick({ dt, playing }) {
      t += dt;
      kick *= Math.pow(0.05, dt);
      const { g, w, h } = cv;
      if (!w) return;
      const hy = h * HORIZON;
      if (!seeded) { ds.forEach(park); ds.forEach((d) => { d.x = d.parkX * w; d.y = hy - 8; d.k = 1; }); seeded = true; }
      if (wave >= 0) { wave += dt * 0.7; if (wave > 1.6) wave = -1; }
      // the formation's own motion
      form.cx = clamp(form.cx + form.vx * dt, 0.2, 0.8);
      if (form.shape === 'text' || form.shape === 'star') form.yaw = Math.sin(t * 0.35 + (form.phase || 0)) * form.yawAmp;
      else if (!still.matches) form.spin += dt * 0.6;
      g.clearRect(0, 0, w, h);
      // stars twinkle behind the show
      for (const s of stars) { g.fillStyle = `rgba(220,230,255,${(0.35 + 0.35 * Math.sin(t * 1.4 + s.tw)).toFixed(2)})`; g.fillRect(s.x * w, s.y * h, s.r, s.r); }
      g.globalCompositeOperation = 'lighter';
      const refl = [];
      for (const d of ds) {
        if (playing) d.k = Math.min(1, d.k + dt / 1.4);
        const k = clamp((d.k - d.delay) / (1 - d.delay), 0, 1);
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        let tx, ty, p = 1;
        if (d.on) {
          const q = project(d); tx = q.x; ty = q.y; p = q.p;
          if (form.inn === 'spiral' && e < 1) { const a = (1 - e) * Math.PI * 2.2, cx = form.cx * w, cy = form.cy * h, dx = tx - cx, dy = ty - cy, m = 1 + (1 - e) * 0.6; tx = cx + (dx * Math.cos(a) - dy * Math.sin(a)) * m; ty = cy + (dx * Math.sin(a) + dy * Math.cos(a)) * m; }
        }
        else { tx = d.parkX * w; ty = hy - 8 + Math.sin(d.parkX * 40 + t) * 1.5; }
        // a lift on the way: drones arc up rather than sliding flat
        const lift = Math.sin(e * Math.PI) * h * 0.06 * (d.on ? 1 : 0.3);
        d.x = d.sx + (tx - d.sx) * e + Math.sin(t * 1.3 + d.tw) * 0.6;
        d.y = d.sy + (ty - d.sy) * e - lift + Math.cos(t * 1.1 + d.tw) * 0.8;
        let col;
        if (!d.on) col = '110,130,190';
        else if (wave >= 0) { const hue = ((d.x / w - wave) * 360 + 720) % 360; col = hsl(hue); }
        else col = form.pal(d.u);
        const flick = 0.85 + 0.15 * Math.sin(t * 6 + d.tw);
        const a = (d.on ? form.alpha : 0.35) * flick * clamp(0.55 + p * 0.45, 0.3, 1);
        const r = d.on ? (form.dotR + kick * 0.5) * p : 1.1;
        g.fillStyle = `rgba(${col},${(a * 0.16).toFixed(3)})`; g.beginPath(); g.arc(d.x, d.y, r * (d.on ? form.soft : 2.8), 0, 7); g.fill();
        g.fillStyle = `rgba(${col},${a.toFixed(3)})`; g.beginPath(); g.arc(d.x, d.y, r, 0, 7); g.fill();
        if (d.on && d.y < hy) refl.push(d.x, d.y, col);
      }
      // the show mirrored in the harbour, broken up by ripples
      for (let i = 0; i < refl.length; i += 3) {
        const x = refl[i], y = refl[i + 1];
        const ry = hy + (hy - y) * 0.55;
        if (ry > h) continue;
        const wob = Math.sin(t * 2 + ry * 0.12) * 3;
        g.fillStyle = `rgba(${refl[i + 2]},.14)`;
        g.fillRect(x + wob - 1, ry, 2.2, 3 + (ry - hy) * 0.03);
      }
      g.globalCompositeOperation = 'source-over';
    },
    onTrack() { },
    destroy() { seq.cancel(); cv.destroy(); back.destroy(); },
  };
}

function hsl(h) {
  // hue → "r,g,b" at full saturation, 65% lightness
  const f = (n) => { const k = (n + h / 30) % 12; const a = 0.7 * Math.min(0.65, 0.35); return Math.round(255 * (0.65 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return `${f(0)},${f(8)},${f(4)}`;
}
