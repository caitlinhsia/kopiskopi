// Beach Writing: looking straight down at the sand where the water comes
// up. Real-looking sand (grain, ripples, shells, a line of footprints), and a
// stick of driftwood scratching each word in as it's sung: a groove with a
// shadowed edge and a little ridge of pushed-up sand, in a different spot
// every line. Old writing crumbles away; at each new section a proper wave
// comes up over the lot, foam and all, and leaves the sand dark and wet
// behind it while it dries. Chorus = a heart drawn round the words.
import { el, css, rand, pick, sequencer, fitRows, fontReady, canvas, clamp, chance, useFonts } from './lib.js';

css('sand', `
.sc-sand { background: #d8c29b; overflow: hidden; }
.sc-sand canvas { position: absolute; inset: 0; }
.sc-sand .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
`);

const FACES = [
  { fam: "'Caveat'", w: 700 },
  { fam: "'Kalam'", w: 700 },
  { fam: "'Gloria Hallelujah'", w: 400 },
  { fam: "'Shadows Into Light'", w: 400 },
];

export default function sand(root, ctx) {
  root.classList.add('sc-sand');
  useFonts('Kalam:wght@700', 'Gloria+Hallelujah', 'Shadows+Into+Light');
  const cv = canvas(root);
  const sr = el('div', 'sr', root);
  sr.setAttribute('aria-live', 'polite');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let tex = null, wet = null, t = 0, cur = null, old = [], said = -1, lastSlot = -1, lines = 0;
  // the wave: reach is how far down the screen the water comes (0..1)
  const wave = { phase: -1, reach: 0, max: 0, washed: false };
  let lapT = 0, dryAcc = 0;

  // ---------- the sand itself, painted once per size
  function paintSand() {
    const { w, h } = cv;
    if (!w) return;
    tex = document.createElement('canvas');
    tex.width = w; tex.height = h;
    const g = tex.getContext('2d');
    const base = g.createLinearGradient(0, 0, w * 0.3, h);
    base.addColorStop(0, '#d2b98e'); base.addColorStop(1, '#e2cda6');
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    // wind ripples: long soft bands, lit from the top left
    for (let y = -20; y < h + 20; y += rand(9, 15)) {
      g.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const yy = y + Math.sin(x * 0.012 + y * 0.05) * 6 + Math.sin(x * 0.031 + y) * 2;
        x ? g.lineTo(x, yy) : g.moveTo(x, yy);
      }
      g.strokeStyle = 'rgba(120,90,55,.07)'; g.lineWidth = 3; g.stroke();
      g.translate(0, 2); g.strokeStyle = 'rgba(255,248,230,.09)'; g.lineWidth = 2; g.stroke(); g.translate(0, -2);
    }
    // grain, pixel by pixel
    const img = g.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * 34 + (Math.random() < 0.02 ? (Math.random() < 0.5 ? -40 : 30) : 0);
      d[i] += n; d[i + 1] += n * 0.95; d[i + 2] += n * 0.85;
    }
    g.putImageData(img, 0, 0);
    // pebbles, shells, a bit of weed: small, lit, with soft shadows
    const u = Math.max(0.7, Math.min(w, h) / 700);
    for (let i = 0; i < 26; i++) {
      const x = rand(w), y = rand(h * 0.35, h), r = rand(2, 6) * u;
      g.fillStyle = 'rgba(60,40,20,.25)'; g.beginPath(); g.ellipse(x + r * 0.4, y + r * 0.5, r, r * 0.75, 0.3, 0, 6.283); g.fill();
      const c = pick(['#8d8378', '#b7aa98', '#6f655c', '#c9bfb2', '#a39484']);
      const pg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
      pg.addColorStop(0, '#fff8ee'); pg.addColorStop(0.25, c); pg.addColorStop(1, c);
      g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, r, r * 0.75, rand(3), 0, 6.283); g.fill();
    }
    for (let i = 0; i < 7; i++) {
      const x = rand(w), y = rand(h * 0.4, h * 0.98), s = rand(7, 13) * u, a = rand(6.283);
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = 'rgba(70,45,20,.28)'; g.beginPath(); g.ellipse(2, 3, s, s * 0.85, 0, 0, 6.283); g.fill();
      const sg = g.createLinearGradient(0, -s, 0, s);
      sg.addColorStop(0, '#fbeee0'); sg.addColorStop(1, pick(['#e9b9a0', '#e8d3b8', '#d99e86']));
      g.fillStyle = sg;
      g.beginPath(); g.moveTo(0, s * 0.9);
      for (let k = 0; k <= 12; k++) { const aa = Math.PI + (k / 12) * Math.PI; g.lineTo(Math.cos(aa) * s, Math.sin(aa) * s * 0.9 + s * 0.1); }
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(150,100,70,.45)'; g.lineWidth = 0.8;
      for (let k = 1; k < 8; k++) { const aa = Math.PI + (k / 8) * Math.PI; g.beginPath(); g.moveTo(0, s * 0.9); g.lineTo(Math.cos(aa) * s * 0.95, Math.sin(aa) * s * 0.85 + s * 0.1); g.stroke(); }
      g.restore();
    }
    // footprints wandering across the bottom: a dent with a shadowed heel and toe
    const dir = chance(0.5) ? 1 : -1;
    let fx = dir > 0 ? -40 : w + 40, fy = h * rand(0.78, 0.92), side = 1;
    while (fx > -60 && fx < w + 60) {
      const a = (dir > 0 ? 0 : Math.PI) + rand(-0.12, 0.12) - Math.PI / 2 * 0 ;
      const px = fx, py = fy + side * 13 * u;
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2 * dir);
      const L = 22 * u, W = 9 * u;
      g.fillStyle = 'rgba(120,88,52,.28)'; g.beginPath(); g.ellipse(0, 0, W, L, 0, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(90,62,34,.22)'; g.beginPath(); g.ellipse(-W * 0.2, -L * 0.15, W * 0.7, L * 0.75, 0, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,245,225,.18)'; g.beginPath(); g.ellipse(W * 0.35, L * 0.2, W * 0.5, L * 0.7, 0, 0, 6.283); g.fill();
      for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(110,80,46,.3)'; g.beginPath(); g.arc(-W * 0.7 + k * W * 0.35, -L * 1.15 + Math.abs(k - 1.5) * 1.5 * u, 2.2 * u, 0, 6.283); g.fill(); }
      g.restore();
      fx += dir * rand(52, 62) * u; fy += rand(-5, 5); side *= -1;
    }
    wet = document.createElement('canvas');
    wet.width = w; wet.height = h;
  }
  cv.onResize = () => { paintSand(); old.forEach((o) => (o.dead = true)); if (cur) cur = render(cur.line, cur); };
  paintSand();

  // ---------- a line of writing, rendered as grooves onto its own canvas
  // where the next line goes: not on top of the last one, and below the
  // water if a wave is about to come up
  let lastBox = null;
  function slot(minTop = 0) {
    const tall = cv.w < cv.h;
    const S = tall
      ? [[0.08, 0.3, 0.84, 0.2], [0.08, 0.5, 0.84, 0.2], [0.08, 0.7, 0.84, 0.18], [0.1, 0.4, 0.8, 0.22]]
      : [[0.06, 0.28, 0.46, 0.3], [0.48, 0.28, 0.46, 0.3], [0.06, 0.62, 0.46, 0.26], [0.48, 0.62, 0.46, 0.26], [0.16, 0.44, 0.68, 0.3]];
    const overlap = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    let ok = S.filter((b) => b[1] >= minTop && (!lastBox || overlap(b, lastBox) < 0.02));
    if (!ok.length) ok = S.filter((b) => !lastBox || overlap(b, lastBox) < 0.02);
    if (!ok.length) ok = S;
    lastBox = pick(ok);
    return lastBox;
  }

  function render(l, prev) {
    const { w, h } = cv;
    const face = prev?.face || pick(FACES);
    const [sx, sy, sw, sh] = prev?.slot || slot(prev?.minTop || 0);
    const W = w * sw, H = h * sh;
    const k = prev?.k || rand(0.72, 1.1);
    const { size, rows, font } = fitRows(l.text, { family: face.fam, weight: face.w, maxWidth: W, maxHeight: H * k, maxSize: Math.min(H * 0.55, h * 0.15) * k, lineHeight: 1.1 });
    // dry, damp or sun-baked sand: the grooves come out a different tone and depth
    const tone = prev?.tone || pick([['96,68,38', '176,144,104', 0.78], ['78,54,30', '150,118,82', 0.9], ['120,84,52', '196,160,118', 0.62]]);
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    g.font = font; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineCap = 'round';
    const tilt = prev?.tilt ?? rand(-0.1, 0.08);
    const words = [];
    const rowInfo = rows.map((r, i) => {
      const rw = g.measureText(r).width;
      const x0 = w * sx + (W - rw) / 2, y = h * sy + (H - rows.length * size * 1.1) / 2 + size * 1.1 * (i + 0.5);
      let x = 0;
      r.split(' ').forEach((wd, k) => { const ww = g.measureText((k ? ' ' : '') + wd).width; words.push({ ri: i, end: x + ww }); x += ww; });
      return { r, rw, x0, y };
    });
    const d = Math.max(1.2, size * 0.035), lw = size * 0.09;
    const pass = (fn) => rowInfo.forEach(({ r, x0, y }) => { g.save(); g.translate(x0, y); g.rotate(tilt); fn(r); g.restore(); });
    // the ridge of sand pushed out to the lower right (light side)
    g.fillStyle = g.strokeStyle = 'rgba(255,246,226,.55)'; g.lineWidth = lw * 2.1;
    pass((r) => { g.strokeText(r, d * 1.2, d * 1.2); });
    g.fillStyle = g.strokeStyle = 'rgba(120,88,52,.18)'; g.lineWidth = lw * 2.2;
    pass((r) => { g.strokeText(r, -d, -d); });
    // the groove: dark
    g.globalCompositeOperation = 'destination-out';
    g.lineWidth = lw * 1.1; pass((r) => { g.fillText(r, 0, 0); g.strokeText(r, 0, 0); });
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = g.strokeStyle = `rgba(${tone[0]},${tone[2]})`; g.lineWidth = lw;
    pass((r) => { g.fillText(r, 0, 0); g.strokeText(r, 0, 0); });
    // the far wall of the groove catches the light, so the near edge reads as shadow
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = g.strokeStyle = `rgba(${tone[1]},.85)`; g.lineWidth = lw * 0.7;
    pass((r) => { g.fillText(r, d, d); g.strokeText(r, d, d); });
    // grains spilled in the groove
    g.fillStyle = 'rgba(255,240,215,.35)';
    for (let i = 0; i < 260; i++) g.fillRect(rand(w * sx, w * (sx + sw)), rand(h * sy, h * (sy + sh)), 1, 1);
    g.globalCompositeOperation = 'source-over';
    return { k, tone, line: l, c, face, slot: [sx, sy, sw, sh], tilt, rowInfo, words, size, shown: rowInfo.map(() => 0), alpha: 1, heart: l.isChorus, timed: !!l.wordTimes?.length, age: 0, span: clamp(l.duration * 0.7, 800, 3600) / 1000, stick: null };
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (cur) { old.push(cur); cur = null; }
    lines++;
    const turn = l.isGap || (l.prevLine && !!l.prevLine.isChorus !== !!l.isChorus) || lines % 3 === 0;
    const washing = turn && old.length && wave.phase < 0;
    if (washing) startWave();
    if (l.isGap) return;
    const face = pick(FACES);
    await fontReady(face.fam, face.w);
    if (!alive()) return;
    sr.textContent = l.text;
    cur = render(l, { face, minTop: washing ? wave.max + 0.02 : 0 });
    // the wave stops short of the new line
    if (washing) wave.max = Math.min(wave.max, cur.slot[1] - 0.02);
    if (!cur.timed) said = cur.words.length - 1;
  }

  function startWave() {
    wave.phase = 0; wave.washed = false;
    wave.max = Math.min(0.92, Math.max(0.45, ...old.map((o) => o.slot[1] + o.slot[3] + 0.03)));
  }

  function progress(c, dt) {
    const upto = c.timed ? said : Math.floor((c.age / c.span) * c.words.length);
    const tg = c.rowInfo.map(() => 0);
    c.words.forEach((wd, i) => { if (i <= upto) tg[wd.ri] = Math.max(tg[wd.ri], wd.end); });
    // can't write under the water: wait for the wave to go back
    const under = waterline() > c.slot[1] * cv.h;
    let front = null;
    c.rowInfo.forEach((ri, i) => {
      if (!under) c.shown[i] = Math.min(tg[i], c.shown[i] + dt * c.size * 10);
      if (c.shown[i] > 0 && c.shown[i] < ri.rw) front = { ri, x: c.shown[i] };
      else if (c.shown[i] > 0 && !front && tg[i] > c.shown[i]) front = { ri, x: c.shown[i] };
    });
    if (!front) { const k = c.rowInfo.findLastIndex((_, i) => c.shown[i] > 0); if (k >= 0) front = { ri: c.rowInfo[k], x: c.shown[k] }; }
    if (front) {
      const p = { x: front.ri.x0 + Math.cos(c.tilt) * front.x, y: front.ri.y + Math.sin(c.tilt) * front.x };
      c.stick = c.stick ? { x: c.stick.x + (p.x - c.stick.x) * Math.min(1, dt * 14), y: c.stick.y + (p.y - c.stick.y) * Math.min(1, dt * 14) } : p;
    }
  }

  function drawLine(g, c) {
    g.save();
    g.globalAlpha = c.alpha;
    c.rowInfo.forEach((ri, i) => {
      if (c.shown[i] <= 0) return;
      g.save();
      g.translate(ri.x0, ri.y); g.rotate(c.tilt);
      g.beginPath(); g.rect(-c.size * 0.4, -c.size, c.shown[i] + c.size * 0.3, c.size * 2); g.clip();
      g.rotate(-c.tilt); g.translate(-ri.x0, -ri.y);
      g.drawImage(c.c, 0, 0, cv.w, cv.h);
      g.restore();
    });
    // a heart round the chorus, scratched with the same stick
    if (c.heart && c.shown.every((s, i) => s >= c.rowInfo[i].rw - 1)) {
      c.heartK = Math.min(1, (c.heartK || 0) + 0.02);
      const [sx, sy, sw, sh] = c.slot;
      const cx = cv.w * (sx + sw / 2), cy = cv.h * (sy + sh / 2), rx = cv.w * sw * 0.56, ry = cv.h * sh * 0.75;
      g.lineCap = 'round';
      for (const [col, off, lw] of [['rgba(255,246,226,.5)', 1.5, 7], ['rgba(96,68,38,.7)', 0, 4]]) {
        g.strokeStyle = col; g.lineWidth = lw;
        g.beginPath();
        for (let i = 0; i <= 80 * c.heartK; i++) {
          const a = (i / 80) * Math.PI * 2;
          const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          const px = cx + (x / 16) * rx + off, py = cy + (y / 15) * ry + off + ry * 0.1;
          i ? g.lineTo(px, py) : g.moveTo(px, py);
        }
        g.stroke();
      }
    }
    g.restore();
  }

  // where the water's edge is right now, as y in px (idle laps plus the big wave)
  function waterline(x = cv.w / 2) {
    const h = cv.h;
    const lap = 0.1 + 0.03 * Math.sin(lapT * 0.9) + 0.015 * Math.sin(lapT * 2.1 + 1);
    const edge = Math.max(lap, wave.reach);
    return h * (edge + 0.012 * Math.sin(x * 0.013 + lapT * 1.7) + 0.008 * Math.sin(x * 0.041 - lapT * 2.3));
  }

  function drawWater(g) {
    const { w, h } = cv;
    const pts = [];
    for (let x = 0; x <= w + 10; x += 10) pts.push([x, waterline(x)]);
    // wet sand left behind (painted onto the wet layer, which dries)
    const wg = wet.getContext('2d');
    wg.save();
    // dry in steps (tiny alphas round away to nothing on an 8-bit canvas)
    if (dryAcc > 0.25) { wg.globalCompositeOperation = 'destination-out'; wg.fillStyle = 'rgba(0,0,0,.07)'; wg.fillRect(0, 0, w, h); dryAcc = 0; }
    wg.globalCompositeOperation = 'source-over';
    wg.fillStyle = 'rgba(92,70,44,.1)';
    wg.beginPath(); wg.moveTo(0, 0); pts.forEach(([x, y]) => wg.lineTo(x, y + 6)); wg.lineTo(w, 0); wg.fill();
    wg.restore();
    g.save(); g.globalAlpha = 0.32; g.drawImage(wet, 0, 0, w, h); g.restore();
    // the water: deep at the top, glassy and clear over the sand at the edge
    const deep = g.createLinearGradient(0, 0, 0, Math.max(...pts.map((p) => p[1])));
    deep.addColorStop(0, 'rgba(18,92,110,.96)'); deep.addColorStop(0.6, 'rgba(40,150,160,.72)'); deep.addColorStop(1, 'rgba(120,200,195,.28)');
    g.fillStyle = deep;
    g.beginPath(); g.moveTo(0, 0); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w, 0); g.closePath(); g.fill();
    // light on the water
    g.save(); g.clip();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
      const y = ((i * 37 + lapT * 14) % (h * 0.5));
      g.beginPath();
      for (let x = 0; x <= w; x += 20) g.lineTo(x, y + Math.sin(x * 0.02 + i + lapT) * 4);
      g.stroke();
    }
    g.restore();
    // the foam: a thick lacy line at the edge and loose bubbles behind it
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [lw, col, dy] of [[14, 'rgba(255,255,255,.35)', -6], [6, 'rgba(255,255,255,.85)', 0], [2, 'rgba(255,255,255,.95)', 2]]) {
      g.strokeStyle = col; g.lineWidth = lw;
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.7)';
    for (let i = 0; i < 120; i++) {
      const x = ((i * 97.3) % w), base = waterline(x);
      const y = base - ((i * 13.7 + lapT * 8) % 40);
      const r = 1 + ((i * 7) % 3);
      g.globalAlpha = 0.25 + ((i * 31) % 10) / 20;
      g.beginPath(); g.arc(x + Math.sin(lapT + i) * 3, y, r, 0, 6.283); g.fill();
    }
    g.globalAlpha = 1;
  }

  function drawStick(g, c) {
    if (!c?.stick) return;
    const done = c.shown.every((s, i) => s >= c.rowInfo[i].rw - 1) || waterline() > c.slot[1] * cv.h;
    c.stickA = Math.max(0, Math.min(1, (c.stickA ?? 0) + (done ? -0.03 : 0.08)));
    if (c.stickA <= 0) return;
    const { x, y } = c.stick, L = Math.min(cv.w, cv.h) * 0.42;
    const a = -0.95 + Math.sin(t * 9) * 0.03;
    g.save(); g.globalAlpha = c.stickA;
    // its shadow falls soft onto the sand
    g.shadowColor = 'rgba(60,40,18,.4)'; g.shadowBlur = 8; g.shadowOffsetX = 7; g.shadowOffsetY = 10;
    g.lineCap = 'round';
    // the driftwood: bleached, tapering, a knot or two
    const sg = g.createLinearGradient(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L);
    sg.addColorStop(0, '#8a7560'); sg.addColorStop(0.5, '#b9a68d'); sg.addColorStop(1, '#a08b72');
    g.strokeStyle = sg;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
    g.lineWidth = 7; g.stroke();
    g.shadowColor = 'transparent';
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,250,240,.35)';
    g.beginPath(); g.moveTo(x + 2, y - 2); g.lineTo(x + Math.cos(a) * L + 2, y + Math.sin(a) * L - 2); g.stroke();
    g.fillStyle = '#6f5c48';
    for (const k of [0.35, 0.7]) { g.beginPath(); g.ellipse(x + Math.cos(a) * L * k, y + Math.sin(a) * L * k, 3, 2, a, 0, 6.283); g.fill(); }
    g.restore();
    // a puff of sand at the tip while it moves
    if (!done && chance(0.5)) c.spray = (c.spray || []).concat([{ x, y, vx: rand(-20, 20), vy: rand(-20, 10), a: 1 }]).slice(-30);
    for (const p of c.spray || []) { p.x += p.vx * 0.016; p.y += p.vy * 0.016; p.a -= 0.04; g.fillStyle = `rgba(150,118,80,${Math.max(0, p.a)})`; g.fillRect(p.x, p.y, 1.5, 1.5); }
  }

  return {
    meta: 'dark',
    onLine,
    onWord({ index }) { said = Math.max(said, index); },
    onTick({ dt }) {
      if (!dt || !tex) return;
      t += dt; lapT += still ? 0 : dt; dryAcc += dt;
      // the big wave: up fast, a beat at the top, then slowly back
      if (wave.phase >= 0) {
        wave.phase += dt;
        const p = wave.phase;
        wave.reach = p < 1 ? wave.max * (1 - Math.pow(1 - p, 2)) : p < 1.25 ? wave.max : Math.max(0, wave.max * (1 - Math.pow((p - 1.25) / 1.8, 0.8)));
        if (p > 1 && !wave.washed) wave.washed = true;
        if (p > 3.05) { wave.phase = -1; wave.reach = 0; }
      }
      // old writing: crumbles when the wind gets at it, vanishes under the wave
      for (const o of old) {
        const top = o.slot[1] * cv.h;
        if (waterline() > top) o.alpha -= dt * 2.2;
        else o.alpha -= dt * (old.indexOf(o) < old.length - 1 ? 0.6 : 0.3);
      }
      old = old.filter((o) => o.alpha > 0 && !o.dead);
      if (cur) { cur.age += dt; progress(cur, dt); }
      const g = cv.g;
      g.drawImage(tex, 0, 0, cv.w, cv.h);
      for (const o of old) drawLine(g, o);
      if (cur) drawLine(g, cur);
      drawWater(g);
      drawStick(g, cur);
    },
    onReset() { old = []; cur = null; },
    onTrack() { old = []; cur = null; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
