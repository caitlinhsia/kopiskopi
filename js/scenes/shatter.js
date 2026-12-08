// Glass Shatter: each line is etched on a pane of glass. When the next line
// comes, the old pane cracks from an impact point and breaks into shards
// that fly, fall and spin. Variants: impact burst, pane dropped onto the
// floor, and a bullet-hole spiderweb that slides away. Chorus = slow-mo.
import { el, css, canvas, rand, pick, fitRows, fontReady, useFonts, clamp } from './lib.js';

css('shatter', `
.sc-shatter { background: radial-gradient(ellipse at 50% 35%, color-mix(in srgb, var(--accent) 30%, #101418), #05070a 75%); overflow: hidden; }
.sc-shatter::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 12%;
  background: linear-gradient(rgba(255,255,255,.035), rgba(0,0,0,.4)); border-top: 1px solid rgba(255,255,255,.07); }
.sc-shatter .bokeh { position: absolute; inset: 0; pointer-events: none; }
.sc-shatter .bokeh i { position: absolute; border-radius: 50%; filter: blur(6px); mix-blend-mode: screen; }
`);

// faces the lettering is cut, painted or lit in
const FONTS = [["'Archivo Black'", 400, ''], ["'Bebas Neue'", 400, ''], ["'Playfair Display'", 900, 'italic '], ["'Unbounded'", 800, ''], ["'Syne'", 800, '']];
// glass: clear, blue, green, smoke, amber, rose
const TINTS = [[200, 230, 255], [140, 190, 255], [150, 235, 200], [170, 175, 185], [255, 205, 140], [255, 170, 200]];
const STYLES = ['etch', 'etch', 'gild', 'neon'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

export default function shatter(root, ctx) {
  root.classList.add('sc-shatter');
  useFonts('Unbounded:wght@800', 'Syne:wght@800');
  FONTS.forEach(([f, w]) => fontReady(f, w));
  // city lights out of focus behind the glass, drifting slowly
  const bokeh = el('div', 'bokeh', root);
  const dots = Array.from({ length: 16 }, () => {
    const d = el('i', null, bokeh), s = rand(3, 11);
    Object.assign(d.style, { width: s + 'vmin', height: s + 'vmin', left: rand(-5, 95) + '%', top: rand(5, 80) + '%', opacity: rand(0.08, 0.28), background: pick(['#ffcf80', '#ff8fa8', '#8fd0ff', '#fff2d0']) });
    return { d, sp: rand(-6, 6), ph: rand(0, 6) };
  });
  const c = canvas(root);
  let pane = null;      // the hanging pane: geometry, look, words, entrance
  let breaking = [];    // shards in flight
  let cracks = null;    // { pane, rays, rings, t0, mode, ix, iy }
  let sparkles = [];
  let fallingPanes = [];
  let t = 0, said = -1, lastFont = -1;

  // lays the words out once; render() repaints the pane as they're sung
  function pickFont(chorus) {
    let fi; do { fi = Math.floor(rand(0, FONTS.length)); } while (fi === lastFont); lastFont = fi;
    return chorus ? FONTS[0] : FONTS[fi];
  }
  function makePane(line, font) {
    const W = c.w, H = c.h, tall = W < H;
    const chorus = !!line?.isChorus;
    const [fam, wt, sty] = font;
    const style = chorus ? 'neon' : pick(STYLES);
    const tint = chorus ? [255, 255, 255] : pick(TINTS);
    const w = Math.min(W * (tall ? rand(0.8, 0.92) : chorus ? 0.84 : rand(0.5, 0.78)), 1200);
    const h = Math.min(H * (tall ? rand(0.32, 0.46) : chorus ? 0.6 : rand(0.36, 0.56)), 620);
    const cv = document.createElement('canvas');
    cv.width = w * c.dpr; cv.height = h * c.dpr;
    const words = [];
    if (line && !line.isGap) {
      const upper = fam.includes('Playfair') ? line.words : line.words.map((x) => x.toUpperCase());
      const { size, rows } = fitRows(upper.join(' '), { family: fam, weight: wt, maxWidth: w * 0.84, maxHeight: h * 0.76, maxSize: h * 0.34, lineHeight: 1.06 });
      const g = cv.getContext('2d');
      g.font = `${sty}${wt} ${size}px ${fam}`;
      const sp = g.measureText(' ').width;
      const align = chorus ? 'center' : pick(['center', 'left', 'center']);
      const y0 = h / 2 - ((rows.length - 1) * size * 1.06) / 2;
      let wi = 0;
      rows.forEach((r, ri) => {
        const parts = r.split(' ').filter(Boolean);
        const rw = parts.reduce((a, p) => a + g.measureText(p).width, 0) + sp * (parts.length - 1);
        let x = align === 'left' ? w * 0.08 : (w - rw) / 2;
        parts.forEach((p) => { const pw = g.measureText(p).width; words.push({ text: p, x, y: y0 + ri * size * 1.06, w: pw, kw: line.kw?.[wi] }); x += pw + sp; wi++; });
      });
      // the line's hero: its loaded word, else its longest
      let hero = words.findIndex((x) => x.kw);
      if (hero < 0 && words.length >= 3) hero = words.reduce((b, x, i) => (x.text.length > words[b].text.length ? i : b), 0);
      if (hero >= 0) words[hero].hero = true;
      words.size = size;
    }
    const ent = still.matches ? 'none' : pick(['drop', 'slide', 'rise', 'swing']);
    const p = {
      img: cv, w, h, x: tall ? (W - w) / 2 : rand(W * 0.06, W * 0.94 - w), y: tall ? rand(H * 0.12, H * 0.42) : rand(H * 0.06, H * 0.82 - h) - (chorus ? 0 : 0),
      born: performance.now(), line, dy: 0, vy: 0, rot: chorus ? 0 : rand(-5, 5), fam, wt, sty, style, tint, words, lit: -1,
      ent, dir: pick([-1, 1]), sway: rand(0.4, 1.2), ph: rand(0, 6),
    };
    if (chorus) { p.x = (W - w) / 2; p.y = (H * 0.9 - h) / 2; }
    render(p);
    return p;
  }

  function render(p) {
    const g = p.img.getContext('2d'), w = p.w, h = p.h, [r, gg, b] = p.tint;
    g.setTransform(c.dpr, 0, 0, c.dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, `rgba(${r},${gg},${b},.2)`);
    grad.addColorStop(0.5, `rgba(${r},${gg},${b},.07)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},.17)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = `rgba(${Math.min(255, r + 30)},${Math.min(255, gg + 20)},255,.55)`;
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.22, 0); g.lineTo(w * 0.05, h); g.lineTo(0, h); g.lineTo(0, h * 0.6); g.fill();
    g.beginPath(); g.moveTo(w * 0.3, 0); g.lineTo(w * 0.34, 0); g.lineTo(w * 0.17, h); g.lineTo(w * 0.13, h); g.fill();
    if (!p.words.length) return;
    const size = p.words.size;
    const acc = `rgb(${ctx.accent})`;
    g.textBaseline = 'middle';
    p.words.forEach((wd, i) => {
      const on = i <= p.lit || !p.line?.wordTimes?.length;
      const sz = wd.hero ? size * 1.0 : size;
      g.font = `${p.sty}${p.wt} ${sz}px ${p.fam}`;
      g.globalAlpha = on ? 1 : 0.16;
      if (p.style === 'gild') {
        // sign-painter gold leaf with a dark outline, like an old shop window
        g.lineWidth = Math.max(2, size * 0.07); g.strokeStyle = 'rgba(20,12,4,.85)'; g.lineJoin = 'round';
        g.strokeText(wd.text, wd.x, wd.y);
        const gl = g.createLinearGradient(0, wd.y - size / 2, 0, wd.y + size / 2);
        gl.addColorStop(0, '#fff2b8'); gl.addColorStop(0.45, wd.hero ? acc : '#e2b14a'); gl.addColorStop(0.55, '#a8741c'); gl.addColorStop(1, '#f2cf72');
        g.fillStyle = gl;
        g.fillText(wd.text, wd.x, wd.y);
      } else if (p.style === 'neon') {
        g.shadowColor = wd.hero ? '#fff' : acc; g.shadowBlur = size * 0.35;
        g.fillStyle = wd.hero ? acc : 'rgba(255,250,245,.95)';
        g.fillText(wd.text, wd.x, wd.y);
        g.shadowBlur = size * 0.12; g.fillText(wd.text, wd.x, wd.y);
        g.shadowBlur = 0;
      } else {
        // etched: frosted fill with a light edge
        g.shadowColor = wd.hero ? acc : `rgba(${r},${gg},${b},.9)`;
        g.shadowBlur = size * 0.25;
        g.fillStyle = wd.hero ? acc : 'rgba(235,248,255,.86)';
        g.fillText(wd.text, wd.x, wd.y);
        g.shadowBlur = 0;
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillText(wd.text, wd.x - 1, wd.y - 1);
      }
      g.globalAlpha = 1;
    });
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

  let token = 0;
  async function onLine(line) {
    said = -1;
    const mine = ++token;
    const font = pickFont(!!line.isChorus);
    // measure only once the face is in, or the word spacing comes out wrong
    await Promise.race([document.fonts.load(`${font[2]}${font[1]} 40px ${font[0]}`).catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    if (mine !== token) return;
    const old = pane;
    const mode = line.isChorus ? 'burst' : pick(['burst', 'burst', 'drop', 'web']);
    if (old) {
      // freeze it where it hangs now, so the break starts from what you see
      old.x += old.ox || 0; old.y += old.oy || 0; old.ox = old.oy = 0;
      if (mode === 'drop') { old.vy = 0; fallingPanes.push(old); } // falls, then shatters on the floor
      else crack(old, mode, line.isChorus);
    }
    pane = makePane(line, font);
    if (said >= 0 && pane.words.length) { pane.lit = said; render(pane); }
    pane.delay = old ? (mode === 'drop' ? 700 : 260) : 0;
  }

  return {
    meta: 'light',
    onTrack() {},
    onWord({ index }) { said = index; if (pane && pane.words.length && index > pane.lit) { pane.lit = index; render(pane); } },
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
      t += dt;
      dots.forEach((d) => { d.d.style.transform = `translate(${(Math.sin(t * 0.07 + d.ph) * d.sp).toFixed(2)}vmin, ${(Math.cos(t * 0.05 + d.ph) * 2).toFixed(2)}vmin)`; });
      if (pane && now - pane.born > pane.delay) {
        const age = (now - pane.born - pane.delay) / 1000;
        const a = clamp(age / 0.55, 0, 1), e = 1 - Math.pow(1 - a, 3);
        // each pane comes in its own way, then hangs on its wires and sways
        let ox = 0, oy = 0, er = 0;
        if (pane.ent === 'drop') { oy = -(1 - e) * c.h * 0.7; er = (1 - e) * pane.dir * 8; }
        else if (pane.ent === 'slide') { ox = -(1 - e) * pane.dir * c.w * 0.8; er = (1 - e) * pane.dir * -6; }
        else if (pane.ent === 'rise') { oy = (1 - e) * c.h * 0.5; }
        else if (pane.ent === 'swing') { er = (1 - e) * pane.dir * 40; }
        const sway = still.matches ? 0 : Math.sin(t * pane.sway + pane.ph) * 1.4 + Math.sin(t * 0.37 + pane.ph) * 0.6;
        const bob = still.matches ? 0 : Math.sin(t * 0.8 + pane.ph) * 4;
        pane.ox = ox; pane.oy = oy + bob;
        const cx = pane.x + ox + pane.w / 2, top = pane.y + oy + bob;
        const ang = ((pane.rot + er + sway) * Math.PI) / 180;
        g.save();
        // two wires up out of frame
        g.strokeStyle = 'rgba(200,210,220,.35)'; g.lineWidth = 1;
        [-0.38, 0.38].forEach((f) => {
          const px = cx + Math.cos(ang) * f * pane.w, py = top + Math.sin(ang) * f * pane.w;
          g.beginPath(); g.moveTo(px, py); g.lineTo(px + (f > 0 ? 18 : -18), -10); g.stroke();
        });
        g.globalAlpha = pane.ent === 'none' ? a : clamp(a * 2, 0, 1);
        g.translate(cx, top);
        g.rotate(ang);
        g.translate(0, pane.h / 2);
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

