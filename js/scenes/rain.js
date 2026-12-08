// Rainy Window: a fogged-up window at night, a city out past the glass.
// Each line is written with a fingertip somewhere new on the pane, word by
// word as it's sung: the fog clears in the shape of the letters and the
// lit windows, street lamps and passing traffic show through sharp. Drips
// run down from the letters, beads of rain slide and merge on the outside,
// and the old writing slowly fogs back over. A warm lamp in the room
// reflects in the glass. Chorus = headlights sweep the room and thunder can
// flash; gaps = a little heart doodled in the fog.
import { css, el, rand, pick, sequencer, fitRows, fontReady, canvas, clamp, chance, useFonts } from './lib.js';

css('rain', `
.sc-rain { background: #07080e; overflow: hidden; }
.sc-rain canvas { position: absolute; inset: 0; }
.sc-rain .lamp { position: absolute; right: -10%; top: -14%; width: 55%; aspect-ratio: 1; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgba(255,190,120,.16), rgba(255,170,100,.05) 40%, transparent 65%); mix-blend-mode: screen; }
.sc-rain .frame { position: absolute; inset: 0; pointer-events: none; }
.sc-rain .frame::before { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 0 2.4vmin #2a211b, inset 0 0 0 3vmin #140f0c, inset 0 0 10vmin rgba(0,0,0,.85); }
.sc-rain .frame::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 6%; background: linear-gradient(#3b2f26, #1e1712); box-shadow: 0 -.6vmin 1.4vmin rgba(0,0,0,.6); }
.sc-rain .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
`);

const FACES = [
  { fam: "'Caveat'", w: 700, stroke: 0.11 },
  { fam: "'Kalam'", w: 700, stroke: 0.1 },
  { fam: "'Permanent Marker'", w: 400, stroke: 0.07 },
  { fam: "'Nothing You Could Do'", w: 400, stroke: 0.14 },
];
const FOG = '112,122,142';
const LIGHTS = ['255,196,120', '255,150,90', '140,200,255', '255,230,175', '255,90,130', '150,255,200', '255,120,80'];

export default function rain(root, ctx) {
  root.classList.add('sc-rain');
  useFonts('Kalam:wght@700', 'Nothing+You+Could+Do');
  const city = canvas(root);
  const fog = canvas(root);
  const glass = canvas(root);
  el('div', 'lamp', root);
  el('div', 'frame', root);
  const sr = el('div', 'sr', root);
  sr.setAttribute('aria-live', 'polite');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let skyline = null, fogTex = null, cur = null, runs = [], t = 0, kick = 0, sweep = -1, flash = 0, filled = false, refog = 0, lastSlot = -1;
  let cars = [], beads = [], said = -1, fogAcc = 0;

  // ---- the city, painted once per size: sky, three rows of towers with lit windows, lamps
  function paintSkyline() {
    const { w, h } = city;
    if (!w) return;
    skyline = document.createElement('canvas');
    skyline.width = w; skyline.height = h;
    const g = skyline.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0b0e1d'); sky.addColorStop(0.6, '#1c1830'); sky.addColorStop(1, '#2d1d2a');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    // the city glow under low cloud
    const gl = g.createRadialGradient(w * 0.5, h * 0.8, 0, w * 0.5, h * 0.8, w * 0.7);
    gl.addColorStop(0, 'rgba(255,140,90,.22)'); gl.addColorStop(1, 'rgba(255,140,90,0)');
    g.fillStyle = gl; g.fillRect(0, 0, w, h);
    const rows = [
      { base: 0.78, hMin: 0.18, hMax: 0.42, col: '#141428', win: 0.12, wsz: 2 },
      { base: 0.84, hMin: 0.16, hMax: 0.5, col: '#0e0f1e', win: 0.18, wsz: 3 },
      { base: 0.92, hMin: 0.2, hMax: 0.62, col: '#08080f', win: 0.24, wsz: 4 },
    ];
    for (const r of rows) {
      let x = -rand(20, 60);
      while (x < w) {
        const bw = rand(w * 0.05, w * 0.13), bh = rand(r.hMin, r.hMax) * h, top = r.base * h - bh;
        g.fillStyle = r.col;
        g.fillRect(x, top, bw, h - top);
        if (chance(0.3)) g.fillRect(x + bw * 0.4, top - bh * 0.08, bw * 0.12, bh * 0.08); // roof mast
        const s = r.wsz * Math.max(1, w / 1000), gap = s * 2.2;
        for (let yy = top + s * 2; yy < r.base * h + 30; yy += gap) {
          for (let xx = x + s; xx < x + bw - s; xx += gap) {
            if (Math.random() > r.win) continue;
            g.fillStyle = `rgba(${pick(['255,214,150', '255,236,190', '200,220,255', '255,190,120'])},${rand(0.45, 0.95)})`;
            g.fillRect(xx, yy, s, s * 1.3);
          }
        }
        x += bw + rand(2, 14);
      }
    }
    // the street, wet, with a line of lamps reflecting
    const st = g.createLinearGradient(0, h * 0.92, 0, h);
    st.addColorStop(0, '#120e14'); st.addColorStop(1, '#1e1418');
    g.fillStyle = st; g.fillRect(0, h * 0.92, w, h * 0.08);
    for (let x = rand(20, 80); x < w; x += rand(w * 0.12, w * 0.2)) {
      const lg = g.createRadialGradient(x, h * 0.86, 0, x, h * 0.86, h * 0.07);
      lg.addColorStop(0, 'rgba(255,200,130,.9)'); lg.addColorStop(0.15, 'rgba(255,180,110,.4)'); lg.addColorStop(1, 'rgba(255,170,100,0)');
      g.fillStyle = lg; g.fillRect(x - h * 0.07, h * 0.79, h * 0.14, h * 0.14);
      g.fillStyle = 'rgba(255,190,120,.25)'; g.fillRect(x - 2, h * 0.93, 4, h * 0.07); // reflection streak
    }
    // a couple of neon signs
    for (let i = 0; i < 3; i++) {
      const x = rand(0.1, 0.9) * w, y = rand(0.6, 0.8) * h, c = pick(['255,60,120', '80,220,255', '255,140,40']);
      const ng = g.createRadialGradient(x, y, 0, x, y, h * 0.05);
      ng.addColorStop(0, `rgba(${c},.9)`); ng.addColorStop(0.3, `rgba(${c},.35)`); ng.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = ng; g.fillRect(x - h * 0.05, y - h * 0.05, h * 0.1, h * 0.1);
    }
    // the fog's own texture: brighter where the city glows behind it
    fogTex = document.createElement('canvas');
    fogTex.width = w; fogTex.height = h;
    const f = fogTex.getContext('2d');
    f.fillStyle = `rgb(${FOG})`; f.fillRect(0, 0, w, h);
    const fd = f.createLinearGradient(0, 0, 0, h);
    fd.addColorStop(0, 'rgba(70,80,100,.35)'); fd.addColorStop(0.7, 'rgba(255,190,150,.12)'); fd.addColorStop(1, 'rgba(255,170,130,.25)');
    f.fillStyle = fd; f.fillRect(0, 0, w, h);
    f.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const x = rand(w), y = rand(0.35, 1) * h, r = rand(30, 110) * (w / 1000 + 0.5);
      const c = pick(LIGHTS);
      const lg = f.createRadialGradient(x, y, 0, x, y, r);
      lg.addColorStop(0, `rgba(${c},.13)`); lg.addColorStop(1, `rgba(${c},0)`);
      f.fillStyle = lg; f.fillRect(x - r, y - r, r * 2, r * 2);
    }
    f.globalCompositeOperation = 'source-over';
    // a little uneven: condensation is thicker at the bottom and the corners
    for (let i = 0; i < 1600; i++) {
      f.fillStyle = `rgba(255,255,255,${rand(0.03, 0.09)})`;
      const r = rand(0.5, 2);
      f.beginPath(); f.arc(rand(w), rand(h), r, 0, 6.283); f.fill();
    }
    filled = false;
  }
  city.onResize = paintSkyline;
  paintSkyline();
  fog.onResize = () => { filled = false; };

  function fillFog(a) {
    const { g, w, h } = fog;
    if (!fogTex) return;
    g.save();
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = a * 0.78;
    g.drawImage(fogTex, 0, 0, w, h);
    g.restore();
  }

  // ---- where the next line is written (screen fractions), never twice running
  function slot() {
    const tall = fog.w < fog.h;
    const S = tall
      ? [[0.08, 0.08, 0.84, 0.3], [0.08, 0.36, 0.84, 0.3], [0.08, 0.58, 0.84, 0.28]]
      : [[0.06, 0.08, 0.5, 0.4], [0.46, 0.1, 0.48, 0.4], [0.1, 0.48, 0.5, 0.38], [0.44, 0.46, 0.5, 0.4], [0.16, 0.22, 0.68, 0.46]];
    let i;
    do i = Math.floor(Math.random() * S.length); while (i === lastSlot);
    lastSlot = i;
    return S[i];
  }

  async function onLine(l) {
    const alive = seq.next();
    cur = null; said = -1;
    refog = 1.6;
    if (l.isGap) {
      cur = { heart: true, age: 0, span: 1.6, x: fog.w * rand(0.3, 0.7), y: fog.h * rand(0.3, 0.6), s: Math.min(fog.w, fog.h) * 0.13 };
      return;
    }
    if (l.isChorus) { sweep = 0; if (chance(0.5)) flash = 1; }
    const face = FACES[Math.floor(Math.random() * FACES.length)];
    await fontReady(face.fam, face.w);
    if (!alive()) return;
    sr.textContent = l.text;
    const [sx, sy, sw, sh] = slot();
    const W = fog.w * sw, H = fog.h * sh;
    const k = rand(0.7, 1.1);
    const { size, rows, font } = fitRows(l.text, { family: face.fam, weight: face.w, maxWidth: W, maxHeight: H * k, maxSize: Math.min(H * 0.5, fog.h * 0.16) * k, lineHeight: 1.08 });
    const g = fog.g;
    g.font = font;
    // word boundaries along each row, so the writing keeps pace with the singing
    const words = [];
    const rw = rows.map((r, ri) => {
      let x = 0;
      r.split(' ').forEach((wd, k) => {
        const ww = g.measureText((k ? ' ' : '') + wd).width;
        words.push({ ri, end: x + ww });
        x += ww;
      });
      return g.measureText(r).width;
    });
    const align = pick(['left', 'center', 'center', 'right']);
    cur = {
      rows, rw, words, size, font, face, align,
      x: fog.w * sx, y: fog.h * sy + (H - rows.length * size * 1.08) / 2, W,
      tilt: rand(-0.09, 0.07), clarity: rand(0.75, 1), tint: pick(['255,190,130', '140,200,255', '255,120,170', '255,255,255', '170,255,210']), shown: rows.map(() => 0), dripped: new Set(), timed: !!l.wordTimes?.length, age: 0, span: clamp(l.duration * 0.7, 700, 3600) / 1000,
    };
    if (!cur.timed) said = words.length - 1;
  }

  // how far along each row the finger should be by now
  function targets(c) {
    const out = c.rows.map(() => 0);
    const upto = c.timed ? said : Math.floor((c.age / c.span) * c.words.length);
    c.words.forEach((wd, i) => { if (i <= upto) out[wd.ri] = Math.max(out[wd.ri], wd.end); });
    return out;
  }

  function wipe(c, dt) {
    const { g, w } = fog;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = '#000'; g.fillStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (c.heart) {
      const k = clamp(c.age / c.span, 0, 1);
      g.lineWidth = c.s * 0.14;
      g.beginPath();
      for (let i = 0; i <= 60 * k; i++) {
        const a = (i / 60) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        const px = c.x + (x / 17) * c.s, py = c.y + (y / 17) * c.s;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke(); g.restore();
      return;
    }
    const tg = targets(c);
    g.font = c.font; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.lineWidth = c.size * c.face.stroke;
    g.globalAlpha = c.clarity; // some lines wiped clean, some a quick smear
    c.rows.forEach((r, i) => {
      // the finger moves at writing speed toward where the singing is
      c.shown[i] = Math.min(tg[i], c.shown[i] + dt * c.size * 9);
      const shown = c.shown[i];
      if (shown <= 0) return;
      const rw = c.rw[i];
      const x0 = c.x + (c.align === 'left' ? 0 : c.align === 'right' ? c.W - rw : (c.W - rw) / 2);
      const y = c.y + c.size * 1.08 * (i + 0.5);
      g.save();
      g.translate(x0, y); g.rotate(c.tilt);
      g.beginPath(); g.rect(-c.size * 0.3, -c.size, shown + c.size * 0.3, c.size * 2); g.clip();
      g.fillText(r, 0, 0); g.strokeText(r, 0, 0);
      // the wet glass in the letters picks up a colour from the street
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.07; g.fillStyle = `rgb(${c.tint})`; g.fillText(r, 0, 0);
      g.restore();
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = c.clarity; g.fillStyle = '#000';
      if (shown >= rw - 1 && !c.dripped.has(i)) {
        c.dripped.add(i);
        const n = 1 + (chance(0.6) ? 1 : 0) + (chance(0.35) ? 1 : 0);
        for (let k = 0; k < n; k++) runs.push({ x: x0 + rand(0.05, 0.95) * rw, y: y + c.size * 0.3 + rw * Math.sin(c.tilt) * 0.5, v: rand(26, 70), life: rand(1.4, 3.4), age: 0, wd: rand(2, 4.5) });
      }
    });
    g.restore();
  }

  function newBead() { return { x: Math.random(), y: Math.random(), r: rand(0.8, 3.6) * Math.max(1, fog.w / 1200), v: 0 }; }
  beads = Array.from({ length: 140 }, newBead);

  function drawCity(dt, beat) {
    const { g, w, h } = city;
    if (!skyline) return;
    g.drawImage(skyline, 0, 0, w, h);
    // traffic on the street: white headlights one way, red tail lights the other
    if (chance(dt * 1.6)) cars.push({ x: -0.1, dir: 1, v: rand(0.08, 0.16), y: rand(0.945, 0.965) });
    if (chance(dt * 1.6)) cars.push({ x: 1.1, dir: -1, v: rand(0.08, 0.16), y: rand(0.925, 0.94) });
    g.globalCompositeOperation = 'lighter';
    for (const c of cars) {
      c.x += c.v * c.dir * dt;
      const x = c.x * w, y = c.y * h, col = c.dir > 0 ? '255,245,220' : '255,60,50', r = h * 0.03;
      for (const off of [0, r * 0.9]) {
        const gr = g.createRadialGradient(x + off, y, 0, x + off, y, r);
        gr.addColorStop(0, `rgba(${col},.95)`); gr.addColorStop(0.25, `rgba(${col},.35)`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr; g.fillRect(x + off - r, y - r, r * 2, r * 2);
      }
      g.fillStyle = `rgba(${col},.18)`; g.fillRect(x - 2, y + 4, r * 1.2, h * 0.04); // on the wet road
    }
    cars = cars.filter((c) => c.x > -0.2 && c.x < 1.2);
    // headlights sweeping across the room for the chorus
    if (sweep >= 0) {
      sweep += dt / 2;
      const x = (sweep * 1.8 - 0.4) * w;
      const gr = g.createRadialGradient(x, h * 0.6, 0, x, h * 0.6, h * 0.6);
      gr.addColorStop(0, 'rgba(255,248,225,.5)'); gr.addColorStop(1, 'rgba(255,248,225,0)');
      g.fillStyle = gr; g.fillRect(x - h * 0.6, 0, h * 1.2, h);
      if (sweep > 1) sweep = -1;
    }
    g.globalCompositeOperation = 'source-over';
    if (flash > 0) {
      const f = flash > 0.7 ? 0.85 : flash > 0.5 ? 0.1 : flash > 0.35 ? 0.55 : 0;
      g.fillStyle = `rgba(220,225,255,${f})`; g.fillRect(0, 0, w, h * 0.9);
      flash = Math.max(0, flash - dt * 1.4);
    }
    void beat;
  }

  function drawGlass(dt) {
    const { g, w, h } = glass;
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i];
      // big beads let go and run, swallowing the ones in their path
      if (!b.v && b.r > 2.8 && chance(dt * 0.35)) b.v = rand(70, 180);
      if (b.v) {
        const py = b.y;
        b.y += (b.v * dt) / h;
        b.x += Math.sin(t * 3 + i) * 0.0004;
        b.v *= Math.pow(0.6, dt);
        if (b.v < 8) b.v = 0;
        for (const o of beads) if (o !== b && !o.v && Math.abs(o.x - b.x) * w < b.r && o.y > py && o.y < b.y + 0.004) { b.r = Math.min(6, Math.hypot(b.r, o.r)); Object.assign(o, newBead(), { y: -0.05 }); }
        if (chance(0.25)) b.trail = (b.trail || []).concat([{ x: b.x, y: py }]).slice(-14);
      }
      if (b.y > 1.03) Object.assign(b, newBead(), { y: -0.03, trail: [] });
      const x = b.x * w, y = b.y * h, r = b.r;
      // the bead: a dark rim with the light caught in the bottom, like a tiny lens
      g.fillStyle = 'rgba(8,10,18,.45)';
      g.beginPath(); g.ellipse(x, y, r, r * 1.1, 0, 0, 6.283); g.fill();
      const lg = g.createRadialGradient(x, y + r * 0.35, 0, x, y + r * 0.35, r);
      lg.addColorStop(0, 'rgba(255,215,170,.55)'); lg.addColorStop(1, 'rgba(255,215,170,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.28, 0, 6.283); g.fill();
      if (b.trail) for (const p of b.trail) { g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(p.x * w, p.y * h, Math.max(0.6, r * 0.25), 0, 6.283); g.fill(); }
    }
    if (chance(dt * 6)) beads[Math.floor(Math.random() * beads.length)] = newBead();
  }

  return {
    meta: 'none',
    onLine,
    onWord({ index }) { said = Math.max(said, index); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt, beat }) {
      if (!dt) return;
      t += dt;
      kick *= Math.pow(0.03, dt);
      drawCity(dt, beat);
      // fog: creeps back over everything; faster just after a new line starts
      if (!filled) { fillFog(1); filled = true; }
      else {
        // in steps: tiny alphas round to nothing on an 8-bit canvas
        refog = Math.max(0, refog - dt);
        fogAcc += dt * (refog > 0 ? 2.6 : 0.22);
        if (fogAcc > 0.05) { fillFog(fogAcc); fogAcc = 0; }
      }
      if (cur) { cur.age += dt; wipe(cur, dt); }
      {
        const { g } = fog;
        g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineCap = 'round';
        for (let i = runs.length - 1; i >= 0; i--) {
          const r = runs[i];
          r.age += dt;
          if (r.age > r.life) { runs.splice(i, 1); continue; }
          const ny = r.y + r.v * dt * (1 - r.age / r.life);
          g.lineWidth = r.wd * (1 - r.age / r.life * 0.5);
          g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + rand(-0.5, 0.5), ny); g.stroke();
          r.y = ny;
        }
        g.restore();
      }
      if (!still) drawGlass(dt);
      else if (t < 0.1) drawGlass(0);
    },
    onTrack() { cur = null; filled = false; },
    onReset() { cur = null; filled = false; runs = []; },
    destroy() { seq.cancel(); city.destroy(); fog.destroy(); glass.destroy(); },
  };
}
