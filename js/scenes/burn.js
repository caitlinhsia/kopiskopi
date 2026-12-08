// Burning Paper: a sheet of paper on a dark desk by candlelight, a stack of
// spares underneath. Each line is inked onto the sheet word by word as it's
// sung, in a different hand and on a different kind of paper (ruled, plain,
// graph, an old letter), somewhere new on the page. When the next line comes
// the sheet catches from an edge, a corner or a cigarette burn: flames lick
// along the glowing edge, ash and embers lift off, smoke curls up, and the
// next sheet is there underneath. On the chorus several fires start at once
// and the sung words smoulder.
import { el, css, canvas, rand, pick, chance, fontReady, useFonts, clamp, lyric } from './lib.js';

const HANDS = [
  { fam: "'Special Elite'", w: 400, lh: 1.3 },
  { fam: "'Playfair Display'", w: 400, it: true, lh: 1.2 },
  { fam: "'Homemade Apple'", w: 400, lh: 1.7, max: 0.75 },
  { fam: "'Courier Prime'", w: 700, lh: 1.25 },
  { fam: "'IM Fell English'", w: 400, it: true, lh: 1.2 },
  { fam: "'La Belle Aurore'", w: 400, lh: 1.5 },
  { fam: "'Cormorant Garamond'", w: 600, lh: 1.12 },
];
const PAPERS = ['ruled', 'plain', 'graph', 'letter', 'aged'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('burn', `
.sc-burn { background: #0d0806; overflow: hidden; }
.sc-burn .desk { position: absolute; inset: 0;
  background: radial-gradient(ellipse 70% 60% at var(--lx, 20%) var(--ly, 85%), rgba(255,170,80,.28), transparent 70%),
    repeating-linear-gradient(92deg, rgba(0,0,0,.18) 0 2px, transparent 2px 9px, rgba(255,255,255,.02) 9px 10px, transparent 10px 23px),
    linear-gradient(170deg, #3a2414, #24150c 55%, #120a05); }
.sc-burn .persp { position: absolute; inset: 0; perspective: 1400px; }
.sc-burn .sheet { position: absolute; transform-origin: 50% 60%; }
.sc-burn .sheet canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-burn .sheet.spare { box-shadow: 0 1.5vmin 3vmin rgba(0,0,0,.55); background: #d8c7a3; }
.sc-burn .sheet.live { filter: drop-shadow(0 1.4vmin 1.6vmin rgba(0,0,0,.55)); }
.sc-burn .txt { position: absolute; --ghost: .1; --gblur: 1.5px; color: var(--ink); }
.sc-burn .txt .lw.wait { transform: none; }
.sc-burn .txt .lw:not(.wait) { animation: kk-ink .6s ease-out; }
@keyframes kk-ink { from { filter: blur(2px); opacity: .3; } to { filter: blur(0); opacity: 1; } }
.sc-burn .txt.chorus .lw:not(.wait) { color: var(--ink); text-shadow: 0 0 .25em rgba(255,110,30,.55), 0 0 .06em rgba(255,200,120,.8); animation: kk-smoulder 2.4s ease-in-out infinite alternate; }
@keyframes kk-smoulder { from { text-shadow: 0 0 .2em rgba(255,110,30,.4), 0 0 .05em rgba(255,200,120,.6); } to { text-shadow: 0 0 .45em rgba(255,90,20,.7), 0 0 .08em rgba(255,220,140,.9); } }
.sc-burn .candle { position: absolute; width: 4.2vmin; height: 14vmin; border-radius: .6vmin .6vmin .3vmin .3vmin;
  background: linear-gradient(90deg, #cdbb98, #f4ead2 40%, #c8b48c); box-shadow: 1vmin 1.4vmin 2vmin rgba(0,0,0,.6); }
.sc-burn .candle::before { content: ''; position: absolute; left: 50%; top: -1.6vmin; width: .3vmin; height: 1.6vmin; translate: -50% 0; background: #222; }
.sc-burn .candle i { position: absolute; left: 50%; bottom: calc(100% + 1vmin); width: 2.2vmin; height: 5vmin; translate: -50% 0; border-radius: 50% 50% 50% 50% / 70% 70% 30% 30%;
  background: radial-gradient(ellipse at 50% 75%, #fff8e0 0 18%, #ffd166 35%, rgba(255,120,30,.75) 60%, transparent 72%); transform-origin: 50% 100%; filter: blur(.3px); }
.sc-burn .candle b { position: absolute; left: 50%; bottom: calc(100% + 1vmin); width: 18vmin; height: 18vmin; translate: -50% 35%; border-radius: 50%; background: radial-gradient(rgba(255,190,90,.35), transparent 65%); pointer-events: none; }
.sc-burn canvas.fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; }
`);

export default function burn(root, ctx) {
  root.classList.add('sc-burn');
  useFonts('IM+Fell+English:ital@0;1', 'La+Belle+Aurore', 'Cormorant+Garamond:ital,wght@0,600;1,600');
  HANDS.forEach((h) => fontReady(h.fam, h.w));
  const desk = el('div', 'desk', root);
  const persp = el('div', 'persp', root);
  const spares = [el('div', 'sheet spare', persp), el('div', 'sheet spare', persp)];
  const candle = el('div', 'candle', root);
  const flame = el('i', null, candle);
  const halo = el('b', null, candle);
  const fx = canvas(root, 'fx');
  let front = null, back = null, fire = null, embers = [], smoke = [], ash = [], tongues = [];
  let W = 1, H = 1, box = { x: 0, y: 0, w: 1, h: 1 }, said = -1, t = 0, lastHand = -1, lastPaper = '';
  const GW = 220;

  function layout() {
    W = root.clientWidth; H = root.clientHeight;
    const tall = W < H;
    const w = tall ? W * 0.88 : Math.min(W * 0.72, H * 0.86 * 1.32);
    const h = tall ? H * 0.64 : w / 1.32;
    box = { x: (W - w) / 2, y: tall ? H * 0.12 : (H - h) / 2 - H * 0.02, w, h };
    spares.forEach((s, i) => place(s, rand(-4, 4), i * 6 + 4, i * 5 + 6));
    Object.assign(candle.style, tall ? { left: '8%', top: 'auto', bottom: '4%' } : { left: Math.max(8, box.x - W * 0.09) + 'px', top: 'auto', bottom: '10%' });
    desk.style.setProperty('--lx', tall ? '15%' : (box.x - W * 0.07) / W * 100 + '%');
  }
  function place(s, rot, dx = 0, dy = 0) {
    Object.assign(s.style, { left: box.x + dx + 'px', top: box.y + dy + 'px', width: box.w + 'px', height: box.h + 'px', transform: `rotate(${rot}deg)` });
    s._rot = rot; s._dx = dx; s._dy = dy;
  }

  /* ---------- a sheet: paper canvas + inked words ---------- */
  function paint(g, w, h, kind) {
    const tone = kind === 'aged' ? ['#e4cf9f', '#b99a62'] : kind === 'letter' ? ['#f2e9d6', '#d9c8a6'] : pick([['#f1e6cc', '#dbc69c'], ['#f5eedf', '#e2d3b4']]);
    const bg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 1.6);
    bg.addColorStop(0, tone[0]); bg.addColorStop(1, tone[1]);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    // fibres and stains
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,60,20,${rand(0.015, 0.05)})`; g.fillRect(rand(w), rand(h), rand(1, 3), rand(0.5, 1.2)); }
    for (let i = 0; i < (kind === 'aged' ? 7 : 3); i++) {
      const x = rand(w), y = rand(h), r = rand(20, w * 0.12);
      g.strokeStyle = `rgba(120,80,30,${rand(0.05, 0.12)})`; g.lineWidth = rand(2, 7);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = `rgba(120,80,30,${rand(0.02, 0.05)})`; g.fill();
    }
    if (kind === 'ruled') {
      g.strokeStyle = 'rgba(60,90,150,.18)'; g.lineWidth = 1;
      for (let y = h * 0.14; y < h; y += Math.max(18, h / 18)) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = 'rgba(190,40,40,.25)'; g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.1, h); g.stroke();
    } else if (kind === 'graph') {
      g.strokeStyle = 'rgba(40,120,110,.13)'; g.lineWidth = 1;
      const s = Math.max(12, w / 34);
      for (let x = 0; x < w; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y < h; y += s) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    } else if (kind === 'letter') {
      g.strokeStyle = 'rgba(100,60,30,.35)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(w * 0.08, h * 0.12); g.lineTo(w * 0.92, h * 0.12); g.stroke();
      g.lineWidth = 0.6; g.beginPath(); g.moveTo(w * 0.08, h * 0.13); g.lineTo(w * 0.92, h * 0.13); g.stroke();
    }
    // a soft fold across the middle
    const fold = g.createLinearGradient(0, h * 0.48, 0, h * 0.52);
    fold.addColorStop(0, 'rgba(0,0,0,0)'); fold.addColorStop(0.5, 'rgba(80,50,20,.08)'); fold.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fold; g.fillRect(0, h * 0.46, w, h * 0.08);
  }

  async function makeSheet(line) {
    const s = el('div', 'sheet live', persp);
    place(s, rand(-3, 3), rand(-8, 8), rand(-6, 6));
    const cv = document.createElement('canvas');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(box.w * dpr); cv.height = Math.round(box.h * dpr);
    s.appendChild(cv);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    const kind = pick(PAPERS.filter((p) => p !== lastPaper));
    lastPaper = kind;
    paint(g, box.w, box.h, kind);
    const sheet = { el: s, cv, g, dpr, line, txt: null, lyr: null };
    if (line && !line.isGap) {
      let hi; do { hi = Math.floor(rand(0, HANDS.length)); } while (hi === lastHand);
      lastHand = hi;
      const hand = HANDS[hi];
      await fontReady(hand.fam, hand.w);
      const txt = el('div', 'txt', s);
      // somewhere new on the page each time
      const big = !!line.isChorus;
      const wF = big ? 0.84 : rand(0.62, 0.82), hF = big ? 0.7 : rand(0.42, 0.6);
      Object.assign(txt.style, {
        left: (big ? (1 - wF) / 2 : rand(0.08, 0.92 - wF)) * 100 + '%',
        top: (big ? (1 - hF) / 2 : rand(kind === 'letter' ? 0.18 : 0.08, 0.92 - hF)) * 100 + '%',
        width: wF * 100 + '%', height: hF * 100 + '%',
      });
      txt.style.setProperty('--ink', big ? '#8e1a12' : pick(['#1d1a2e', '#1b2440', '#2a1a12', '#14233a']));
      txt.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'center', 'flex-start']));
      txt.style.setProperty('--lalign', 'left');
      txt.style.rotate = rand(-2, 2).toFixed(1) + 'deg';
      if (hand.it) txt.style.fontStyle = 'italic';
      sheet.txt = txt;
      txt.style.setProperty('--hero', big ? '#c2410c' : pick(['#8e1a12', '#1f3f8a', '#5a2a14']));
      sheet.lyr = lyric(txt, line, { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: box.h * 0.17 * (hand.max || 1), gap: 0.3, fill: 0.96 });
      if (hand.it) sheet.lyr.spans.forEach((sp) => (sp.style.fontStyle = 'italic'));
    }
    return sheet;
  }

  // the words go into the paper itself just before it burns
  function bake(sheet) {
    if (!sheet.txt) return;
    const g = sheet.g;
    const sr = sheet.el.getBoundingClientRect();
    const cs = getComputedStyle(sheet.txt);
    const rot = parseFloat(sheet.txt.style.rotate) || 0;
    const tx = sheet.txt.offsetLeft + sheet.txt.offsetWidth / 2, ty = sheet.txt.offsetTop + sheet.txt.offsetHeight / 2;
    g.save();
    g.translate(tx, ty); g.rotate((rot * Math.PI) / 180); g.translate(-tx, -ty);
    g.fillStyle = cs.getPropertyValue('--ink') || '#1d1a2e';
    g.textBaseline = 'top';
    for (const sp of sheet.lyr?.spans || []) {
      const f = getComputedStyle(sp);
      g.font = `${f.fontStyle} ${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
      g.globalAlpha = sp.classList.contains('wait') ? 0.25 : 0.95;
      g.fillText(sp.textContent, sheet.txt.offsetLeft + sp.offsetLeft, sheet.txt.offsetTop + sp.offsetTop + parseFloat(f.fontSize) * 0.08);
    }
    g.restore();
    sheet.txt.remove();
    sheet.txt = null;
    void sr;
  }

  /* ---------- fire ---------- */
  function startFire(sheet, chorus) {
    const GH = Math.max(10, Math.round((GW * box.h) / box.w));
    const kind = chorus ? 'multi' : pick(['edge', 'corner', 'center', 'edge', 'corner']);
    const pts = kind === 'multi' ? Array.from({ length: 3 }, () => [rand(0, 1), rand(0, 1)])
      : kind === 'corner' ? [[pick([0, 1]), pick([0, 1])]]
      : kind === 'center' ? [[rand(0.3, 0.7), rand(0.3, 0.7)]]
      : [pick([[rand(0, 1), 1.05], [rand(0, 1), -0.05], [-0.05, rand(0, 1)], [1.05, rand(0, 1)]])];
    const CW = 9, CH = 7, coarse = Array.from({ length: (CW + 1) * (CH + 1) }, () => Math.random());
    const field = new Float32Array(GW * GH);
    let max = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const u = x / GW, v = y / GH;
      let d = Infinity;
      for (const [px, py] of pts) d = Math.min(d, Math.hypot((u - px) * (box.w / box.h), v - py));
      const fx2 = u * CW, fy = v * CH, ix = Math.floor(fx2), iy = Math.floor(fy), tx = fx2 - ix, ty = fy - iy;
      const at = (a, b) => coarse[b * (CW + 1) + a];
      const n = (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
      const val = d + n * 0.45 + Math.random() * 0.03;
      field[y * GW + x] = val;
      if (val > max) max = val;
    }
    for (let i = 0; i < field.length; i++) field[i] /= max;
    const paper = document.createElement('canvas');
    paper.width = sheet.cv.width; paper.height = sheet.cv.height;
    paper.getContext('2d').drawImage(sheet.cv, 0, 0);
    const mask = document.createElement('canvas'), edge = document.createElement('canvas');
    mask.width = edge.width = GW; mask.height = edge.height = GH;
    fire = { sheet, field, GH, t: 0, dur: still.matches ? 0.3 : chorus ? 2.2 : rand(1.4, 1.9), paper, mask, edge };
  }

  // grid cell → screen point, following the sheet's tilt
  function toScreen(sheet, gx, gy, GH) {
    const s = sheet.el;
    const lx = (gx / GW) * box.w, ly = (gy / GH) * box.h;
    const cx = box.w / 2, cy = box.h * 0.6, a = (s._rot * Math.PI) / 180;
    const dx = lx - cx, dy = ly - cy;
    return [box.x + s._dx + cx + dx * Math.cos(a) - dy * Math.sin(a), box.y + s._dy + cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function burnStep(dt) {
    const f = fire, sheet = f.sheet;
    f.t += dt / f.dur;
    const band = 0.07, T = f.t * (1 + band * 2) - band, GH = f.GH;
    const mi = f.mask.getContext('2d').createImageData(GW, GH), ei = f.edge.getContext('2d').createImageData(GW, GH);
    const md = mi.data, ed = ei.data, glow = [];
    for (let i = 0; i < f.field.length; i++) {
      const v = f.field[i] - T, o = i * 4;
      if (v > band) { md[o + 3] = 255; if (v < band * 2.4) { ed[o] = 90; ed[o + 1] = 50; ed[o + 2] = 15; ed[o + 3] = (1 - (v - band) / (band * 1.4)) * 130; } }
      else if (v > band * 0.35) { md[o + 3] = 255; ed[o] = 22; ed[o + 1] = 10; ed[o + 2] = 4; ed[o + 3] = 245; }
      else if (v > 0) { md[o + 3] = 255; ed[o] = 255; ed[o + 1] = 110 + v * 1600; ed[o + 2] = 20; ed[o + 3] = 255; glow.push(i); }
    }
    f.mask.getContext('2d').putImageData(mi, 0, 0);
    f.edge.getContext('2d').putImageData(ei, 0, 0);
    const g = sheet.g, cw = sheet.cv.width, ch = sheet.cv.height;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.drawImage(f.paper, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.imageSmoothingEnabled = true;
    g.drawImage(f.mask, 0, 0, cw, ch);
    g.globalCompositeOperation = 'source-atop';
    g.filter = `blur(${(cw / GW) * 0.6}px)`;
    g.drawImage(f.edge, 0, 0, cw, ch);
    g.restore();
    // the burning edge lifts and curls a little as it goes
    const lift = Math.sin(clamp(f.t, 0, 1) * Math.PI);
    sheet.el.style.transform = `rotate(${sheet.el._rot}deg) rotateX(${(lift * 7).toFixed(2)}deg) translateZ(${(lift * 14).toFixed(1)}px)`;
    if (!still.matches) {
      for (let k = 0; k < 14 && glow.length; k++) {
        const i = glow[Math.floor(Math.random() * glow.length)];
        const [x, y] = toScreen(sheet, (i % GW) + 0.5, Math.floor(i / GW) + 0.5, GH);
        if (k < 6) tongues.push({ x, y, life: 0, max: rand(0.25, 0.6), h: rand(22, 60) * (box.w / 900 + 0.5), w: rand(7, 16) });
        embers.push({ x, y, vx: rand(-40, 40), vy: rand(-170, -60), life: 0, max: rand(0.6, 1.8), s: rand(1, 3.2) });
        if (k < 2) smoke.push({ x, y, vx: rand(-15, 15), vy: rand(-60, -30), life: 0, max: rand(1.5, 3.2), r: rand(20, 60) });
        if (k < 2) ash.push({ x, y, vx: rand(-30, 30), vy: rand(-80, -20), life: 0, max: rand(2, 4), s: rand(3, 8), rot: rand(0, 6), vr: rand(-4, 4) });
      }
    }
    if (f.t >= 1) { sheet.el.remove(); fire = null; }
  }

  async function onLine(line) {
    said = -1;
    if (line.isGap) {
      if (!still.matches) for (let i = 0; i < 40; i++) embers.push({ x: rand(W), y: H + 10, vx: rand(-20, 20), vy: rand(-110, -40), life: 0, max: rand(3, 6), s: rand(1, 3) });
      return;
    }
    const next = await makeSheet(line);
    if (fire) { fire.sheet.el.remove(); fire = null; }
    if (front) {
      // the new sheet goes underneath; the old one burns away on top of it
      persp.insertBefore(next.el, front.el);
      bake(front);
      startFire(front, !!line.isChorus);
    }
    front = next;
    back = null;
    if (said >= 0) front.lyr?.light(said);
  }

  layout();
  const ro = new ResizeObserver(() => { layout(); });
  ro.observe(root);

  return {
    meta: 'light',
    onBeat(b) {
      if (!fire || b.bar !== 0 || still.matches) return;
      for (let i = 0; i < 10; i++) embers.push({ x: rand(box.x, box.x + box.w), y: box.y + box.h * rand(0.5, 1), vx: rand(-30, 30), vy: rand(-220, -120), life: 0, max: rand(0.5, 1.2), s: rand(1, 2.5) });
    },
    onLine,
    onWord({ index }) {
      said = index;
      front?.lyr?.light(index);
      // a loaded word on the chorus spits a few sparks
      if (front?.line?.isChorus && front.lyr?.spans[index] && !still.matches) {
        const r = front.lyr.spans[index].getBoundingClientRect(), rr = root.getBoundingClientRect();
        for (let i = 0; i < 6; i++) embers.push({ x: r.left - rr.left + rand(0, r.width), y: r.top - rr.top, vx: rand(-25, 25), vy: rand(-120, -50), life: 0, max: rand(0.5, 1.1), s: rand(1, 2.2) });
      }
    },
    onTrack() { persp.querySelectorAll('.sheet.live').forEach((s) => s.remove()); front = null; fire = null; },
    onReset() { persp.querySelectorAll('.sheet.live').forEach((s) => s.remove()); front = null; fire = null; },
    onTick({ dt }) {
      t += dt;
      // the candle flickers and its light breathes on the desk
      const fl = still.matches ? 0 : Math.sin(t * 13) * 0.04 + Math.sin(t * 7.3) * 0.05 + (Math.random() - 0.5) * 0.04;
      flame.style.transform = `scaleY(${1 + fl * 2}) skewX(${(fl * 30).toFixed(1)}deg)`;
      halo.style.opacity = (0.85 + fl * 2).toFixed(2);
      desk.style.opacity = (0.94 + fl).toFixed(3);
      if (fire && dt > 0) burnStep(dt);
      const g = fx.g;
      g.clearRect(0, 0, fx.w, fx.h);
      for (const s of smoke) {
        s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += 22 * dt;
        const a = Math.sin((s.life / s.max) * Math.PI) * 0.13;
        const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        gr.addColorStop(0, `rgba(80,72,64,${a})`); gr.addColorStop(1, 'rgba(80,72,64,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
      }
      smoke = smoke.filter((s) => s.life < s.max);
      // grey flakes of ash, turning as they drift
      for (const a of ash) {
        a.life += dt; a.vy += 25 * dt; a.vx += rand(-40, 40) * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vr * dt;
        const k = 1 - a.life / a.max;
        g.save(); g.translate(a.x, a.y); g.rotate(a.rot); g.scale(1, Math.abs(Math.sin(a.rot * 1.3)) * 0.8 + 0.2);
        g.fillStyle = `rgba(40,36,32,${clamp(k, 0, 1) * 0.8})`;
        g.fillRect(-a.s / 2, -a.s / 2, a.s, a.s * 0.7);
        g.restore();
      }
      ash = ash.filter((a) => a.life < a.max && a.y < H + 20);
      g.save();
      // flame tongues licking up off the burning edge
      for (const f of tongues) {
        f.life += dt;
        const k = Math.min(1, f.life / f.max), hh = Math.max(0.1, f.h * Math.sin(k * Math.PI));
        const gr = g.createRadialGradient(f.x, f.y - hh * 0.3, 0, f.x, f.y - hh * 0.3, hh);
        gr.addColorStop(0, `rgba(255,230,150,${0.55 * (1 - k)})`); gr.addColorStop(0.4, `rgba(255,140,40,${0.4 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,60,10,0)');
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(f.x, f.y - hh * 0.4, f.w, hh, 0, 0, Math.PI * 2); g.fill();
      }
      tongues = tongues.filter((f) => f.life < f.max);
      for (const e of embers) {
        e.life += dt; e.vx += rand(-60, 60) * dt; e.x += e.vx * dt; e.y += e.vy * dt;
        const k = 1 - e.life / e.max;
        g.fillStyle = `rgba(255,${Math.round(120 + 100 * k)},40,${clamp(k, 0, 1)})`;
        g.beginPath(); g.arc(e.x, e.y, e.s * (0.5 + k * 0.5), 0, Math.PI * 2); g.fill();
      }
      g.restore();
      embers = embers.filter((e) => e.life < e.max);
    },
    destroy() { fx.destroy(); ro.disconnect(); },
  };
}
