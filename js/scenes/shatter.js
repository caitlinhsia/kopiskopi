// Glass Shatter: each line is etched on a pane of glass. When the next line
// comes, the old pane cracks from an impact point and breaks into shards
// that fly, fall and spin. Variants: impact burst, pane dropped onto the
// floor, and a bullet-hole spiderweb that slides away. Chorus = slow-mo.
import { el, css, canvas, rand, pick, fitRows, fontReady, clamp } from './lib.js';

css('shatter', `
.sc-shatter { background: radial-gradient(ellipse at 50% 35%, color-mix(in srgb, var(--accent) 35%, #101418), #05070a 75%); }
.sc-shatter::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 14%;
  background: linear-gradient(transparent, rgba(255,255,255,.04)); border-top: 1px solid rgba(255,255,255,.06); }
`);

const FONT = "'Archivo Black'";

export default function shatter(root, ctx) {
  root.classList.add('sc-shatter');
  fontReady(FONT);
  const c = canvas(root);
  let pane = null;      // { img, x, y, w, h, born, line }
  let breaking = [];    // shards in flight
  let cracks = null;    // { pane, rays, rings, t0, mode, ix, iy }
  let sparkles = [];
  let fallingPanes = [];

  function makePane(line) {
    const W = c.w, H = c.h;
    const w = Math.min(W * 0.84, 1100), h = Math.min(H * 0.6, 560);
    const cv = document.createElement('canvas');
    cv.width = w * c.dpr; cv.height = h * c.dpr;
    const g = cv.getContext('2d');
    g.scale(c.dpr, c.dpr);
    // glass body
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, 'rgba(200,230,255,.16)');
    grad.addColorStop(0.5, 'rgba(160,200,230,.06)');
    grad.addColorStop(1, 'rgba(200,230,255,.14)');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(220,240,255,.5)';
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
    // reflection streaks
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.22, 0); g.lineTo(w * 0.05, h); g.lineTo(0, h); g.lineTo(0, h * 0.6); g.fill();
    g.beginPath(); g.moveTo(w * 0.3, 0); g.lineTo(w * 0.34, 0); g.lineTo(w * 0.17, h); g.lineTo(w * 0.13, h); g.fill();
    if (line && !line.isGap) {
      const { size, rows, font } = fitRows(line.text.toUpperCase(), { family: FONT, maxWidth: w * 0.86, maxHeight: h * 0.8, maxSize: h * 0.32, lineHeight: 1.05 });
      g.font = font;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const y0 = h / 2 - ((rows.length - 1) * size * 1.05) / 2;
      rows.forEach((r, i) => {
        const y = y0 + i * size * 1.05;
        // etched look: dark inner + frosted light edge
        g.shadowColor = line.isChorus ? `rgb(${ctx.accent})` : 'rgba(180,220,255,.9)';
        g.shadowBlur = size * 0.25;
        g.fillStyle = 'rgba(235,248,255,.85)';
        g.fillText(r, w / 2, y);
        g.shadowBlur = 0;
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillText(r, w / 2 - 1, y - 1);
      });
    }
    return { img: cv, w, h, x: (W - w) / 2, y: (H - h) / 2 - H * 0.04, born: performance.now(), line, dy: 0, vy: 0 };
  }

  function crack(p, mode, chorus) {
    const ix = mode === 'drop' ? rand(p.w * 0.3, p.w * 0.7) : rand(p.w * 0.2, p.w * 0.8);
    const iy = mode === 'drop' ? p.h : rand(p.h * 0.25, p.h * 0.75);
    const nRays = chorus ? 20 : mode === 'web' ? 12 : 14;
    const rays = Array.from({ length: nRays }, (_, i) => ((i + rand(-0.35, 0.35)) / nRays) * Math.PI * 2).sort((a, b) => a - b);
    const maxR = Math.hypot(p.w, p.h);
    const rings = [rand(0.04, 0.07), rand(0.12, 0.18), rand(0.25, 0.33), rand(0.45, 0.55), 1.2].map((f) => f * maxR);
    cracks = { p, rays, rings, t0: performance.now(), mode, ix, iy, chorus };
  }

  function explode(k) {
    const { p, rays, rings, ix, iy, mode, chorus } = k;
    const slow = chorus ? 0.45 : 1;
    for (let r = 0; r < rings.length - (mode === 'web' ? 2 : 0); r++) {
      for (let i = 0; i < rays.length; i++) {
        const a1 = rays[i], a2 = rays[(i + 1) % rays.length] + (i === rays.length - 1 ? Math.PI * 2 : 0);
        const r1 = r ? rings[r - 1] : 0, r2 = rings[r];
        const jit = () => rand(0.9, 1.1);
        const pts = [
          [ix + Math.cos(a1) * r1, iy + Math.sin(a1) * r1],
          [ix + Math.cos(a1) * r2 * jit(), iy + Math.sin(a1) * r2 * jit()],
          [ix + Math.cos(a2) * r2 * jit(), iy + Math.sin(a2) * r2 * jit()],
          [ix + Math.cos(a2) * r1, iy + Math.sin(a2) * r1],
        ];
        const cx = pts.reduce((s, q) => s + q[0], 0) / 4, cy = pts.reduce((s, q) => s + q[1], 0) / 4;
        if (cx < -20 || cy < -20 || cx > p.w + 20 || cy > p.h + 20) continue;
        const dir = Math.atan2(cy - iy, cx - ix);
        const dist = Math.hypot(cx - ix, cy - iy) / Math.hypot(p.w, p.h);
        const power = mode === 'drop' ? rand(80, 380) : mode === 'web' ? rand(20, 90) : rand(200, 900) * (1 - dist * 0.6);
        breaking.push({
          pts: pts.map(([x, y]) => [x - cx, y - cy]), ox: cx, oy: cy, img: p.img, pw: p.w, ph: p.h,
          x: p.x + cx, y: p.y + p.dy + cy,
          vx: Math.cos(dir) * power * slow * (mode === 'drop' ? 0.6 : 1),
          vy: (Math.sin(dir) * power - (mode === 'drop' ? rand(200, 500) : rand(0, 120))) * slow,
          rot: 0, vr: rand(-6, 6) * slow, vz: rand(0.6, 1.4), life: 0, slow,
        });
      }
    }
    for (let i = 0; i < (chorus ? 60 : 25); i++) {
      sparkles.push({ x: p.x + ix, y: p.y + p.dy + iy, vx: rand(-600, 600) * slow, vy: rand(-600, 200) * slow, life: 0, max: rand(0.4, 1.2) });
    }
  }

  function drawCracks(k, prog) {
    const { p, rays, rings, ix, iy } = k;
    const g = c.g;
    g.save();
    g.translate(p.x, p.y + p.dy);
    g.beginPath(); g.rect(0, 0, p.w, p.h); g.clip();
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 1.3;
    g.shadowColor = '#bfe4ff'; g.shadowBlur = 6;
    const reach = prog * rings[rings.length - 2] * 1.4;
    for (const a of rays) {
      g.beginPath(); g.moveTo(ix, iy);
      g.lineTo(ix + Math.cos(a) * reach, iy + Math.sin(a) * reach);
      g.stroke();
    }
    rings.slice(0, -1).forEach((r) => {
      if (r > reach) return;
      g.beginPath();
      rays.forEach((a, i) => { const x = ix + Math.cos(a) * r * rand(0.97, 1.03), y = iy + Math.sin(a) * r * rand(0.97, 1.03); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.closePath(); g.stroke();
    });
    g.restore();
  }

  function onLine(line) {
    const old = pane;
    const mode = line.isChorus ? 'burst' : pick(['burst', 'burst', 'drop', 'web']);
    if (old) {
      if (mode === 'drop') { old.vy = 0; fallingPanes.push(old); } // falls, then shatters on the floor
      else crack(old, mode, line.isChorus);
    }
    pane = makePane(line);
    pane.delay = old ? (mode === 'drop' ? 700 : 260) : 0;
  }

  return {
    meta: 'light',
    async onTrack() { await fontReady(FONT); },
    onLine,
    onReset() { pane = null; breaking = []; cracks = null; },
    onTick({ dt, now }) {
      const g = c.g;
      g.clearRect(0, 0, c.w, c.h);
      const floor = c.h * 0.88;

      // falling panes (drop mode) — find any pane object flagged falling
      for (const fp of fallingPanes) {
        fp.vy += 2400 * dt; fp.dy += fp.vy * dt;
        if (fp.y + fp.dy + fp.h >= floor) { fp.dy = floor - fp.y - fp.h; crack(fp, 'drop', false); explode(cracks); cracks = null; fp.dead = true; }
        else g.drawImage(fp.img, fp.x, fp.y + fp.dy, fp.w, fp.h);
      }
      fallingPanes = fallingPanes.filter((f) => !f.dead);

      // cracking pane
      if (cracks) {
        const prog = (now - cracks.t0) / (cracks.chorus ? 420 : 200);
        g.drawImage(cracks.p.img, cracks.p.x, cracks.p.y, cracks.p.w, cracks.p.h);
        drawCracks(cracks, Math.min(1, prog));
        if (prog >= 1.15) { explode(cracks); cracks = null; }
      }

      // current pane
      if (pane && now - pane.born > pane.delay) {
        const age = (now - pane.born - pane.delay) / 1000;
        const a = clamp(age / 0.35, 0, 1);
        g.save();
        g.globalAlpha = a;
        const s = 1.04 - 0.04 * a;
        g.translate(pane.x + pane.w / 2, pane.y + pane.h / 2 + (1 - a) * 20);
        g.scale(s, s);
        g.drawImage(pane.img, -pane.w / 2, -pane.h / 2, pane.w, pane.h);
        // shimmer sweep
        const sx = ((age * 0.5) % 2.2 - 0.6) * pane.w;
        const sg = g.createLinearGradient(sx - pane.w * 0.15 - pane.w / 2, 0, sx + pane.w * 0.15 - pane.w / 2, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.12)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = sg;
        g.fillRect(-pane.w / 2, -pane.h / 2, pane.w, pane.h);
        g.restore();
      }

      // shards
      for (const s of breaking) {
        s.life += dt;
        s.vy += 1600 * dt * s.slow * s.slow;
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
        if (s.y > floor && s.vy > 0) { s.y = floor; s.vy *= -0.25; s.vx *= 0.5; s.vr *= 0.4; s.landed = (s.landed || 0) + 1; }
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.rot);
        g.scale(1, Math.cos(s.life * 4 * s.vz) * 0.5 + 0.5 + 0.2);
        g.beginPath();
        s.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.save(); g.clip();
        g.globalAlpha = clamp(1.6 - s.life * 0.6, 0, 1);
        g.drawImage(s.img, -s.ox, -s.oy, s.pw, s.ph);
        g.restore();
        g.globalAlpha = clamp(1.4 - s.life * 0.6, 0, 1) * (0.5 + 0.5 * Math.abs(Math.sin(s.life * 6 + s.ox)));
        g.strokeStyle = 'rgba(230,245,255,.9)';
        g.lineWidth = 1.2;
        g.stroke();
        g.restore();
      }
      breaking = breaking.filter((s) => s.life < 2.8 && s.x > -300 && s.x < c.w + 300);

      // sparkles
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const p of sparkles) {
        p.life += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        g.fillStyle = `rgba(220,240,255,${clamp(1 - p.life / p.max, 0, 1)})`;
        g.fillRect(p.x, p.y, 2, 2);
      }
      g.restore();
      sparkles = sparkles.filter((p) => p.life < p.max);
    },
    destroy() { c.destroy(); },
  };
}

