// Burning Paper: each line is inked on an old sheet. When the next line
// arrives, the sheet catches fire from an edge, corner or a cigarette-burn
// in the middle; the glowing edge eats across it, throwing embers and
// smoke, and the next sheet is revealed underneath. Chorus: several fires.
import { el, css, canvas, rand, pick, fitRows, fontReady, clamp } from './lib.js';

css('burn', `.sc-burn { background: #120c08; }`);

const FONTS = [["'Special Elite'", 400, ''], ["'Playfair Display'", 400, 'italic '], ["'Homemade Apple'", 400, ''], ["'Courier Prime'", 700, '']];

export default function burn(root, ctx) {
  root.classList.add('sc-burn');
  const c = canvas(root);
  let front = null, back = null, fire = null, embers = [], smoke = [];
  const GW = 210;
  const mask = document.createElement('canvas'), edge = document.createElement('canvas'), tmp = document.createElement('canvas');
  FONTS.forEach(([f, w]) => fontReady(f, w));

  function makeSheet(line) {
    const W = c.w, H = c.h;
    const cv = document.createElement('canvas');
    cv.width = W * c.dpr; cv.height = H * c.dpr;
    const g = cv.getContext('2d');
    g.scale(c.dpr, c.dpr);
    const tone = pick([['#efe2c4', '#d9c49a'], ['#f3ead8', '#e0cfae'], ['#e9dcc0', '#cdb68a']]);
    const bg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) / 1.6);
    bg.addColorStop(0, tone[0]); bg.addColorStop(1, tone[1]);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      // coffee/age stains
      const x = rand(W), y = rand(H), r = rand(30, 160);
      g.strokeStyle = `rgba(120,80,30,${rand(0.04, 0.1)})`; g.lineWidth = rand(3, 10);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = `rgba(120,80,30,${rand(0.02, 0.05)})`; g.fill();
    }
    g.strokeStyle = 'rgba(60,90,150,.12)'; g.lineWidth = 1;
    for (let y = H * 0.12; y < H; y += Math.max(28, H / 22)) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    if (line && !line.isGap) {
      const [fam, wt, sty] = pick(FONTS);
      const { size, rows } = fitRows(line.text, { family: fam, weight: wt, maxWidth: W * 0.78, maxHeight: H * 0.6, maxSize: H * 0.16, lineHeight: 1.25 });
      g.font = `${sty}${wt} ${size}px ${fam}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = line.isChorus ? '#9b1c18' : '#1d1a2e';
      const y0 = H / 2 - ((rows.length - 1) * size * 1.25) / 2;
      rows.forEach((r, i) => { g.globalAlpha = rand(0.85, 1); g.fillText(r, W / 2 + rand(-3, 3), y0 + i * size * 1.25); });
      g.globalAlpha = 1;
    }
    return cv;
  }

  function startFire(chorus) {
    const GH = Math.max(10, Math.round((GW * c.h) / c.w));
    const kind = chorus ? 'multi' : pick(['edge', 'corner', 'center', 'edge']);
    const pts = kind === 'multi' ? Array.from({ length: 3 }, () => [rand(0, 1), rand(0, 1)])
      : kind === 'corner' ? [[pick([0, 1]), pick([0, 1])]]
      : kind === 'center' ? [[rand(0.3, 0.7), rand(0.3, 0.7)]]
      : [pick([[rand(0, 1), 1.05], [rand(0, 1), -0.05], [-0.05, rand(0, 1)], [1.05, rand(0, 1)]])];
    // smooth noise from a coarse random grid
    const CW = 9, CH = 7, coarse = Array.from({ length: (CW + 1) * (CH + 1) }, () => Math.random());
    const field = new Float32Array(GW * GH);
    let max = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const u = x / GW, v = y / GH;
      let d = Infinity;
      for (const [px, py] of pts) d = Math.min(d, Math.hypot((u - px) * (c.w / c.h), v - py));
      const fx = u * CW, fy = v * CH, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
      const at = (a, b) => coarse[b * (CW + 1) + a];
      const n = (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
      const val = d + n * 0.45 + Math.random() * 0.03;
      field[y * GW + x] = val;
      if (val > max) max = val;
    }
    for (let i = 0; i < field.length; i++) field[i] /= max;
    mask.width = edge.width = GW; mask.height = edge.height = GH;
    fire = { field, GH, t: 0, dur: chorus ? 1.9 : rand(1.1, 1.5) };
  }

  function onLine(line) {
    const next = makeSheet(line);
    if (front && !fire) { back = next; startFire(line.isChorus); }
    else if (fire) { front = back; back = next; startFire(line.isChorus); }
    else { front = next; }
    if (line.isGap) for (let i = 0; i < 30; i++) embers.push({ x: rand(c.w), y: c.h + 10, vx: rand(-20, 20), vy: rand(-90, -40), life: 0, max: rand(3, 6), s: rand(1, 3) });
  }

  return {
    meta: 'light',
    onBeat(b) {
      if (!fire || b.bar !== 0) return;
      for (let i = 0; i < 12; i++) embers.push({ x: rand(c.w), y: c.h * rand(0.5, 1), vx: rand(-30, 30), vy: rand(-220, -120), life: 0, max: rand(0.5, 1.2), s: rand(1, 2.5) });
    },
    onLine,
    onTrack() { front = null; back = null; fire = null; },
    onTick({ dt }) {
      const g = c.g, W = c.w, H = c.h;
      g.clearRect(0, 0, W, H);
      if (back && fire) g.drawImage(back, 0, 0, W, H);
      if (front) {
        if (fire) {
          fire.t += dt / fire.dur;
          const band = 0.07, T = fire.t * (1 + band * 2) - band;
          const GH = fire.GH;
          const mi = mask.getContext('2d').createImageData(GW, GH), ei = edge.getContext('2d').createImageData(GW, GH);
          const md = mi.data, ed = ei.data;
          const glowCells = [];
          for (let i = 0; i < fire.field.length; i++) {
            const v = fire.field[i] - T, o = i * 4;
            if (v > band) { md[o + 3] = 255; if (v < band * 2.2) { ed[o] = 90; ed[o + 1] = 55; ed[o + 2] = 20; ed[o + 3] = (1 - (v - band) / (band * 1.2)) * 110; } }
            else if (v > band * 0.35) { md[o + 3] = 255; ed[o] = 25; ed[o + 1] = 12; ed[o + 2] = 5; ed[o + 3] = 240; }
            else if (v > 0) { md[o + 3] = 255; ed[o] = 255; ed[o + 1] = 120 + v * 1500; ed[o + 2] = 20; ed[o + 3] = 255; glowCells.push(i); }
          }
          mask.getContext('2d').putImageData(mi, 0, 0);
          edge.getContext('2d').putImageData(ei, 0, 0);
          tmp.width = front.width; tmp.height = front.height;
          const tg = tmp.getContext('2d');
          tg.drawImage(front, 0, 0);
          tg.globalCompositeOperation = 'destination-in';
          tg.imageSmoothingEnabled = true;
          tg.drawImage(mask, 0, 0, tmp.width, tmp.height);
          tg.globalCompositeOperation = 'source-atop';
          tg.drawImage(edge, 0, 0, tmp.width, tmp.height);
          g.drawImage(tmp, 0, 0, W, H);
          // glow bloom
          g.save();
          g.globalCompositeOperation = 'lighter';
          g.filter = 'blur(8px)';
          g.globalAlpha = 0.8;
          g.drawImage(edge, 0, 0, W, H);
          g.restore();
          for (let k = 0; k < 10 && glowCells.length; k++) {
            const i = glowCells[Math.floor(Math.random() * glowCells.length)];
            const x = ((i % GW) + 0.5) * (W / GW), y = (Math.floor(i / GW) + 0.5) * (H / GH);
            embers.push({ x, y, vx: rand(-40, 40), vy: rand(-160, -60), life: 0, max: rand(0.6, 1.8), s: rand(1, 3.2) });
            if (k < 2) smoke.push({ x, y, vx: rand(-15, 15), vy: rand(-60, -30), life: 0, max: rand(1.5, 3), r: rand(20, 60) });
          }
          if (fire.t >= 1) { front = back; back = null; fire = null; }
        } else g.drawImage(front, 0, 0, W, H);
      }
      // smoke
      for (const s of smoke) {
        s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += 20 * dt;
        const a = Math.sin((s.life / s.max) * Math.PI) * 0.12;
        const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        gr.addColorStop(0, `rgba(70,65,60,${a})`); gr.addColorStop(1, 'rgba(70,65,60,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
      }
      smoke = smoke.filter((s) => s.life < s.max);
      // embers
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const e of embers) {
        e.life += dt; e.vx += rand(-60, 60) * dt; e.x += e.vx * dt; e.y += e.vy * dt;
        const k = 1 - e.life / e.max;
        g.fillStyle = `rgba(255,${Math.round(120 + 100 * k)},40,${clamp(k, 0, 1)})`;
        g.beginPath(); g.arc(e.x, e.y, e.s * (0.5 + k * 0.5), 0, Math.PI * 2); g.fill();
      }
      g.restore();
      embers = embers.filter((e) => e.life < e.max);
    },
    destroy() { c.destroy(); },
  };
}
