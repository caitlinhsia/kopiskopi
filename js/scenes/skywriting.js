// Skywriting, done the way it's really done for long messages: skytyping.
// A formation of little planes flies across the sky in line abreast and
// each one puffs smoke on cue, so the words come out as a dot-matrix of
// cloud. The puffs swell, soften and drift on the wind while the planes
// bank round for the next line somewhere else in the sky. The sky itself
// is picked per song (clear noon, golden hour, pink dusk), with the sun,
// layers of cloud drifting at different speeds and hills far below.
// Chorus = the formation trails coloured smoke; gaps = a loop-the-loop.
import { el, css, rand, pick, sequencer, canvas, clamp, chance, fontReady } from './lib.js';

const FACES = [
  { fam: "'Overpass', 'Inter Tight', sans-serif", w: 900, k: 0.82 },
  { fam: "'Archivo Black', 'Inter Tight', sans-serif", w: 400, k: 0.78 },
  { fam: "'Fredoka', 'Inter Tight', sans-serif", w: 700, k: 0.86 },
  { fam: "'Bebas Neue', 'Inter Tight', sans-serif", w: 400, k: 1.05 },
];
// smoke isn't always pure white: the sun warms it, the dusk tints it
const SMOKES = ['255,255,255', '255,246,232', '246,240,255', '255,236,240', '236,246,255'];

const SKIES = {
  noon: { sky: ['#2f74c7', '#5d9de0', '#a9cff0'], sun: [0.8, 0.14], sunC: '255,252,235', hill: ['#6f9c5c', '#4f7d45', '#365f33'], cloud: '255,255,255', smoke: '255,255,255', shade: '170,190,215' },
  golden: { sky: ['#3b6aa8', '#e7a15f', '#f7d08a'], sun: [0.2, 0.62], sunC: '255,226,160', hill: ['#8a7a52', '#5f5a3c', '#3c3a28'], cloud: '255,236,210', smoke: '255,246,232', shade: '200,150,120' },
  dusk: { sky: ['#2c2f6a', '#9a5f9c', '#f19a8e'], sun: [0.7, 0.7], sunC: '255,190,170', hill: ['#4d3d5e', '#36294a', '#221a33'], cloud: '255,200,210', smoke: '255,240,245', shade: '160,120,170' },
};
const COLOURS = ['255,110,140', '255,190,70', '255,140,90', '200,120,255'];

css('skywriting', `
.sc-skywriting { overflow: hidden; background: #5d9de0; }
.sc-skywriting canvas { position: absolute; inset: 0; }
.sc-skywriting .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
`);

export default function skywriting(root, ctx) {
  root.classList.add('sc-skywriting');
  const back = canvas(root);
  const smoke = canvas(root);
  const front = canvas(root);
  const sr = el('div', 'sr', root);
  sr.setAttribute('aria-live', 'polite');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let S = SKIES[pick(Object.keys(SKIES))];
  let t = 0, wind = rand(6, 14), puffs = [], cur = null, said = -1, lastY = -1, lastH = 0;
  // the formation: x is the lead plane's position, rows are spread down
  const form = { x: -200, y: 0, tx: -200, bank: 0, n: 7, gap: 10, vis: 0, loop: -1 };
  const clouds = [0.25, 0.5, 1].flatMap((d) => Array.from({ length: d === 1 ? 4 : 6 }, () => ({ x: rand(-0.2, 1.2), y: rand(0.05, 0.75), s: rand(0.6, 1.4) * (0.5 + d * 0.6), d, seed: rand(100) })));

  // ---- the text, rasterised to a coarse grid: one row per plane
  async function plan(l) {
    const face = pick(FACES);
    await fontReady(face.fam, face.w);
    const W = back.w, H = back.h, tall = W < H;
    const rowsN = 9; // dots from ascender to descender
    const words = l.words.length ? l.words : [l.text];
    let cell = rand(0.8, 1.15) * clamp(Math.min(W / (tall ? 34 : 84), H / 26), 6, 16);
    const STEP = 6, fpx = rowsN * STEP * face.k; // render big, sample every STEP px
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    const font = `${face.w} ${fpx}px ${face.fam}`;
    g.font = font;
    const colsOf = (txt) => g.measureText(txt).width / STEP;
    let lines;
    // smaller dots rather than more than two passes (three on a phone)
    for (;;) {
      const maxCols = Math.floor((W * 0.92) / cell);
      lines = [[]];
      words.forEach((wd, i) => {
        const curL = lines[lines.length - 1];
        const test = curL.map((x) => x.wd).concat(wd).join(' ');
        if (curL.length && colsOf(test) > maxCols) lines.push([]);
        lines[lines.length - 1].push({ wd, i });
      });
      if (lines.length <= (tall ? 3 : 2) || cell <= 5) break;
      cell *= 0.88;
    }
    const out = lines.map((ln) => {
      const text = ln.map((x) => x.wd).join(' ');
      const cols = Math.ceil(colsOf(text)) + 2;
      c.width = cols * STEP; c.height = rowsN * STEP;
      g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
      g.fillText(text, STEP, rowsN * STEP * 0.74);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const dots = [];
      for (let x = 0; x < cols; x++) for (let y = 0; y < rowsN; y++) {
        const sx = Math.round(x * STEP + STEP / 2), sy = Math.round(y * STEP + STEP / 2);
        if (d[(sy * c.width + sx) * 4 + 3] > 100) dots.push({ x, y, done: false });
      }
      let acc = 1;
      const spans = ln.map((x, k) => { const s0 = acc; acc += colsOf((k ? ' ' : '') + x.wd); return { i: x.i, from: s0, to: acc }; });
      return { dots, cols, rows: rowsN, spans };
    });
    const blockW = Math.max(...out.map((o) => o.cols)) * cell, blockH = out.length * (rowsN + 2) * cell;
    // somewhere new in the sky each time, never where the last line was
    let y0;
    let tries = 0;
    do y0 = rand(H * 0.05, Math.max(H * 0.06, H * 0.74 - blockH)); while (lastY >= 0 && Math.abs(y0 - lastY) < Math.max(blockH, lastH) * 0.9 && ++tries < 20);
    lastH = blockH;
    lastY = y0;
    const x0 = rand(W * 0.04, Math.max(W * 0.05, W * 0.96 - blockW));
    return { lines: out, cell, x0, y0, rowsN, timed: !!l.wordTimes?.length, age: 0, dur: clamp(l.duration / 1000, 1.2, 8), chorus: !!l.isChorus, tint: pick(COLOURS), smoke: pick(SMOKES), rot: rand(-0.09, 0.07), puffK: rand(0.85, 1.2), soft: rand(0.82, 1) };
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    cur = null;
    // the last line's smoke starts breaking up
    for (const p of puffs) p.life = Math.min(p.life, p.age + rand(3, 5));
    wind = rand(-6, 16); // the wind shifts, so old smoke leaves a different way each time
    if (l.isGap) { form.loop = 0; return; }
    const p = await plan(l);
    if (!alive()) return;
    sr.textContent = l.text;
    cur = p;
    cur.li = 0; // which text line the formation is on
    if (!p.timed) said = 1e9;
  }

  // where the formation should be along the current text line (in columns)
  function targetCol(p) {
    const ln = p.lines[p.li];
    if (!ln) return null;
    let col = 0;
    if (p.timed) { for (const s of ln.spans) if (s.i <= said) col = Math.max(col, s.to + 0.5); }
    else col = (p.age / p.dur) * p.lines.length * ln.cols - p.li * ln.cols;
    return clamp(col, 0, ln.cols);
  }

  // each line is written at its own slight slope, pivoting on its first dot
  const turn = (p, x, y) => { const dx = x - p.x0, dy = y - p.y0, c = Math.cos(p.rot), sn = Math.sin(p.rot); return [p.x0 + dx * c - dy * sn, p.y0 + dx * sn + dy * c]; };
  function puff(x, y, size, colour, soft = 1) {
    puffs.push({ soft, x, y, r: size * 0.3, R: size * rand(0.62, 0.75), a: 1, age: 0, c: colour, sx: rand(-0.4, 0.4), life: rand(9, 12) });
  }

  function step(dt) {
    const W = back.w, H = back.h;
    if (cur) {
      cur.age += dt;
      const ln = cur.lines[cur.li];
      if (ln) {
        const col = targetCol(cur);
        const lx = cur.x0 + col * cur.cell;
        // the formation flies at a steady clip toward where the singing is
        form.tx = lx;
        const sp = Math.max(160, Math.abs(form.tx - form.x) * 3) * dt;
        if (form.vis === 0 || Math.abs(form.y - (cur.y0 + cur.li * (cur.rowsN + 2) * cur.cell)) > 4) {
          // swing into position for this line, from off the left edge
          form.y = cur.y0 + cur.li * (cur.rowsN + 2) * cur.cell; form.gap = cur.cell;
          form.x = Math.min(form.x, cur.x0 - cur.cell * 4);
          if (form.x < -100 || form.vis === 0) form.x = cur.x0 - cur.cell * 6;
          form.vis = 1;
        }
        form.x += clamp(form.tx - form.x, -sp, sp);
        // puff every dot the formation has passed
        const passed = (form.x - cur.x0) / cur.cell;
        const colour = cur.chorus ? cur.tint : cur.smoke;
        for (const d of ln.dots) {
          if (d.done || d.x > passed) continue;
          d.done = true;
          const [px, py] = turn(cur, cur.x0 + d.x * cur.cell + rand(-1, 1), form.y + d.y * cur.cell + rand(-1, 1));
          puff(px, py, cur.cell * cur.puffK, colour, cur.soft);
        }
        if (passed >= ln.cols && cur.li < cur.lines.length - 1) cur.li++;
      }
    } else if (form.vis) {
      form.x += 260 * dt; // fly off
      if (form.x > W + 200) form.vis = 0;
    }
    if (form.loop >= 0) { form.loop += dt / 2.4; if (form.loop > 1) form.loop = -1; }
    // the smoke: swells fast, then spreads, drifts and thins
    for (const p of puffs) {
      p.age += dt;
      p.r += (p.R - p.r) * Math.min(1, dt * 4); p.R += dt * p.R * 0.06; // swell, then slowly spread
      p.x += (wind * 0.6 + p.sx * 4) * dt;
      p.y -= dt * 1.2;
      p.a = Math.max(0, 1 - Math.pow(p.age / p.life, 1.6));
    }
    puffs = puffs.filter((p) => p.a > 0.01 && p.x < W + 100);
    for (const c of clouds) { c.x += (wind * 0.0009 * c.d) * dt; if (c.x > 1.3) { c.x = -0.3; c.y = rand(0.05, 0.75); } }
  }

  // clouds: soft sprites built from many faint blobs, flat underneath
  let sprites = [];
  function makeSprites() {
    sprites = [0, 1, 2, 3].map(() => {
      const c = document.createElement('canvas');
      c.width = 400; c.height = 200;
      const g = c.getContext('2d');
      const blobs = [];
      for (let i = 0; i < 46; i++) {
        const x = 200 + rand(-1, 1) * rand(30, 150), top = 120 - Math.cos(((x - 200) / 160) * 1.4) * rand(30, 70);
        blobs.push([x, rand(top, 128), rand(18, 46)]);
      }
      for (const [x, y, r] of blobs) {
        const gr = g.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
        gr.addColorStop(0, `rgba(${S.cloud},.32)`); gr.addColorStop(0.6, `rgba(${S.cloud},.18)`); gr.addColorStop(1, `rgba(${S.cloud},0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      }
      // shade the underside
      g.globalCompositeOperation = 'source-atop';
      const sh = g.createLinearGradient(0, 80, 0, 160);
      sh.addColorStop(0, `rgba(${S.shade},0)`); sh.addColorStop(1, `rgba(${S.shade},.55)`);
      g.fillStyle = sh; g.fillRect(0, 0, 400, 200);
      g.globalCompositeOperation = 'destination-out';
      const cut = g.createLinearGradient(0, 128, 0, 150);
      cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = cut; g.fillRect(0, 128, 400, 72);
      return c;
    });
  }
  makeSprites();
  function cloudShape(g, x, y, s, k) {
    g.drawImage(sprites[k % sprites.length], x - s * 2.2, y - s * 1.3, s * 4.4, s * 2.2);
  }

  function draw() {
    const W = back.w, H = back.h;
    if (!W) return;
    const g = back.g;
    const sk = g.createLinearGradient(0, 0, 0, H);
    S.sky.forEach((c, i) => sk.addColorStop(i / (S.sky.length - 1), c));
    g.fillStyle = sk; g.fillRect(0, 0, W, H);
    // the sun, with a wide soft glow
    const [sx, sy] = [S.sun[0] * W, S.sun[1] * H], sr = Math.min(W, H) * 0.06;
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 9);
    sg.addColorStop(0, `rgba(${S.sunC},.9)`); sg.addColorStop(0.12, `rgba(${S.sunC},.5)`); sg.addColorStop(1, `rgba(${S.sunC},0)`);
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
    g.fillStyle = `rgb(${S.sunC})`; g.beginPath(); g.arc(sx, sy, sr, 0, 6.283); g.fill();
    // far clouds (behind the smoke)
    clouds.forEach((c, k) => { if (c.d < 1) { g.globalAlpha = 0.6 + c.d * 0.4; cloudShape(g, c.x * W, c.y * H, c.s * Math.min(W, H) * 0.07, k); g.globalAlpha = 1; } });
    // hills, three ridges with haze between them
    S.hill.forEach((col, k) => {
      const base = H * (0.82 + k * 0.06);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 10) g.lineTo(x, base - H * 0.05 * (Math.sin(x * 0.004 + k * 2) * 0.6 + Math.sin(x * 0.011 + k) * 0.4));
      g.lineTo(W, H); g.fill();
      g.fillStyle = `rgba(${S.sky[2].match(/\w\w/g).map((h) => parseInt(h, 16)).join(',')},.18)`;
      g.fillRect(0, base - H * 0.08, W, H);
    });

    // the smoke
    const s = smoke.g;
    s.clearRect(0, 0, W, H);
    for (const p of puffs) {
      const gr = s.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      gr.addColorStop(0, `rgba(${p.c},${(0.95 * p.a * p.soft).toFixed(3)})`); gr.addColorStop(0.55, `rgba(${p.c},${(0.6 * p.a * p.soft).toFixed(3)})`); gr.addColorStop(1, `rgba(${p.c},0)`);
      s.fillStyle = gr; s.beginPath(); s.arc(p.x, p.y, p.r, 0, 6.283); s.fill();
    }

    // near clouds and the planes, in front
    const f = front.g;
    f.clearRect(0, 0, W, H);
    clouds.forEach((c, k) => { if (c.d === 1) { f.globalAlpha = 0.85; cloudShape(f, c.x * W, c.y * H + H * 0.05, c.s * Math.min(W, H) * 0.09, k); } });
    f.globalAlpha = 1;
    if (form.vis) {
      const n = cur ? cur.rowsN : form.n;
      const lead = Math.sin(t * 4) * 0.06;
      for (let k = 0; k < n; k++) {
        let y = form.y + k * form.gap + Math.sin(t * 2 + k) * 0.8;
        let x = form.x + (cur?.cell || 8) * 0.4 + Math.sin(t * 1.5 + k * 0.7) * 1.2;
        if (cur) [x, y] = turn(cur, x, y);
        plane(f, x, y, Math.max(7, form.gap * 0.95), lead + (cur?.rot || 0));
      }
    }
    if (form.loop >= 0) {
      const a = form.loop * Math.PI * 2, cx = W * 0.5, cy = H * 0.35, R = Math.min(W, H) * 0.14;
      const x = cx + Math.sin(a) * R, y = cy + R - Math.cos(a) * R;
      plane(f, x, y, 14, a);
      if (chance(0.8)) puff(x - Math.cos(a) * 8, y - Math.sin(a) * 8, 12, S.smoke);
    }
  }

  // a little prop plane seen from the side, nose to the right
  function plane(g, x, y, s, ang) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(s / 14, s / 14);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(1, 2, 13, 2.5, 0, 0, 6.283); g.fill();
    g.fillStyle = '#c8302c';
    g.beginPath(); g.moveTo(-12, -1); g.quadraticCurveTo(-2, -4, 10, -2); g.quadraticCurveTo(13, 0, 10, 2); g.lineTo(-12, 1.5); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-12, -1); g.lineTo(-15, -6); g.lineTo(-10, -1); g.fill(); // tail
    g.fillStyle = '#f2ece0'; g.fillRect(-4, -0.6, 10, 2.2); // wing
    g.fillStyle = '#9ed0f0'; g.fillRect(2, -3.4, 3, 1.6); // canopy
    g.fillStyle = 'rgba(40,40,40,.6)'; g.fillRect(12, -3 + Math.sin(t * 60) * 2, 0.8, 6); // prop blur
    g.restore();
  }

  return {
    meta: 'dark',
    onLine,
    onWord({ index }) { said = Math.max(said, index); },
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      step(still ? Math.min(dt, 0.05) : dt);
      draw();
    },
    onTrack() { S = SKIES[pick(Object.keys(SKIES))]; makeSprites(); },
    onReset() { puffs = []; cur = null; form.vis = 0; },
    destroy() { seq.cancel(); back.destroy(); smoke.destroy(); front.destroy(); },
  };
}
