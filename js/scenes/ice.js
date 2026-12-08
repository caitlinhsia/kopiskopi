// Frozen: a winter night by a frozen lake. Pines in three layers drift past
// as the camera trucks slowly along the shore, snow falls at every depth,
// and the northern lights ripple overhead and in the ice. Each line forms
// in frost somewhere new: up in the sky (mirrored in the lake below), or
// scratched into the ice itself. When the next line comes the old one
// cracks and falls away. Chorus = the aurora flares and the line freezes
// big across the sky; gaps = a breath fogs past the camera.
import { el, css, anim, rand, pick, clamp, sequencer, fontReady, useFonts, lyric } from './lib.js';

const FACES = [
  { family: "'Cinzel', serif", weight: 700, lh: 1.05, up: false },
  { family: "'Cormorant Garamond', serif", weight: 700, lh: 0.95, up: false, italic: true },
  { family: "'Josefin Sans', sans-serif", weight: 300, lh: 1.05, up: true },
  { family: "'Playfair Display', serif", weight: 800, lh: 1.0, up: false },
];

css('ice', `
.sc-ice { overflow: hidden; background: #050d1c; }
.sc-ice .sky { position: absolute; inset: 0; background: linear-gradient(#030817 0%, #0a1a36 45%, #17385a 68%, #2d5677 72%); }
.sc-ice canvas { position: absolute; left: 0; top: 0; width: 100%; height: 100%; pointer-events: none; }
.sc-ice .aur { filter: blur(6px); mix-blend-mode: screen; }
.sc-ice .moon { position: absolute; right: 14%; top: 10%; width: 7vmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #fffdf2, #dfe6e8 60%, #b9c4c8);
  box-shadow: 0 0 4vmin rgba(220,240,255,.45), 0 0 14vmin rgba(160,200,255,.2); }
.sc-ice .moon::after { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 62% 58%, rgba(120,140,150,.25) 0 12%, transparent 13%), radial-gradient(circle at 40% 70%, rgba(120,140,150,.2) 0 8%, transparent 9%); }
.sc-ice .pines { position: absolute; left: 0; width: 200%; display: flex; will-change: transform; }
.sc-ice .pines svg { width: 50%; height: 100%; flex: none; display: block; }
.sc-ice .lake { position: absolute; left: 0; right: 0; bottom: 0; height: 30%; overflow: hidden;
  background: linear-gradient(#2c4f6d, #1a3550 30%, #0d2036); }
.sc-ice .lake::before { content: ''; position: absolute; inset: 0; background:
  linear-gradient(100deg, transparent 10%, rgba(255,255,255,.08) 10.3%, transparent 10.8%, transparent 46%, rgba(255,255,255,.06) 46.2%, transparent 46.6%),
  linear-gradient(170deg, transparent 30%, rgba(255,255,255,.07) 30.2%, transparent 30.6%, transparent 70%, rgba(255,255,255,.05) 70.2%, transparent 70.5%),
  radial-gradient(ellipse at 50% 0%, rgba(200,230,255,.18), transparent 60%); }
.sc-ice .lake .refl { opacity: .5; transform: scaleY(-1); filter: blur(5px); }
.sc-ice .shore { position: absolute; left: -2%; right: -2%; bottom: 29%; height: 4%; background: linear-gradient(#e8f2fa, #b9cfe0); filter: blur(.5px);
  clip-path: polygon(0 50%, 8% 30%, 20% 45%, 33% 20%, 47% 42%, 60% 25%, 74% 46%, 88% 22%, 100% 40%, 100% 100%, 0 100%); }
.sc-ice .etched { position: absolute; left: 6%; right: 6%; top: 8%; bottom: 6%; transform: perspective(60vh) rotateX(38deg); transform-origin: 50% 100%; }
.sc-ice .frost { position: absolute; z-index: 3; --ghost: .12; --gblur: 2px; color: #f2fbff;
  text-shadow: 0 0 .05em #cfeeff, 0 0 .35em rgba(140,210,255,.55), 0 .03em 0 rgba(80,130,170,.7); }
.sc-ice .frost.inice { color: rgba(225,242,255,.92); --ghost: .08; text-shadow: 0 -.03em 0 rgba(0,15,35,.75), 0 .03em 0 rgba(255,255,255,.55), 0 0 .3em rgba(160,215,255,.4); }
.sc-ice .frost .lw:not(.wait) { animation: fr-in .9s cubic-bezier(.2,.7,.2,1); }
@keyframes fr-in { from { opacity: 0; filter: blur(8px) brightness(2.2); letter-spacing: .15em; } 50% { filter: blur(1px) brightness(1.4); } }
.sc-ice .frost .lw.kw:not(.wait) { color: #ffffff; text-shadow: 0 0 .1em #fff, 0 0 .6em rgba(160,225,255,.95); }
.sc-ice .crack { position: absolute; z-index: 4; pointer-events: none; overflow: visible; }
.sc-ice .crack path { fill: none; stroke: rgba(235,248,255,.95); stroke-width: 2; stroke-linecap: round; filter: drop-shadow(0 0 3px rgba(170,220,255,.9)); }
.sc-ice .breath { position: absolute; z-index: 6; left: -20vmax; bottom: -30vmax; width: 80vmax; height: 70vmax; border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(235,245,255,.6), rgba(235,245,255,.25) 50%, transparent); filter: blur(24px); opacity: 0; }
`);

// a strip of pines, drawn once per layer; the svg tiles seamlessly
function pines(seed, { n, hMin, hMax, fill, snow, base }) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let out = `<rect x="0" y="${base}" width="1000" height="${300 - base}" fill="${fill}"/>`;
  for (let i = 0; i < n; i++) {
    const x = (i + r() * 0.8) * (1000 / n), h = hMin + r() * (hMax - hMin), w = h * (0.32 + r() * 0.1);
    const tiers = 5 + Math.floor(r() * 3);
    out += `<rect x="${x - w * 0.03}" y="${base - h * 0.12}" width="${w * 0.06}" height="${h * 0.14}" fill="${fill}"/>`;
    for (let k = 0; k < tiers; k++) {
      const t0 = k / tiers, top = base - h + h * t0 * 0.85, bot = top + h * 0.34, ww = w * (0.35 + t0 * 0.75) / 2;
      out += `<polygon points="${x},${top} ${x + ww},${bot} ${x - ww},${bot}" fill="${fill}"/>`;
      out += `<polygon points="${x},${top} ${x + ww * 0.75},${top + (bot - top) * 0.75} ${x + ww * 0.2},${top + (bot - top) * 0.62} ${x - ww * 0.55},${top + (bot - top) * 0.7}" fill="${snow}"/>`;
    }
  }
  return `<svg viewBox="0 0 1000 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${out}</svg>`;
}

export default function ice(root, ctx) {
  root.classList.add('sc-ice');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Cinzel:wght@500;700', 'Cormorant+Garamond:ital,wght@1,500;1,700', 'Josefin+Sans:wght@300;600');
  el('div', 'sky', root);
  const starCv = el('canvas', null, root);
  const aurCv = el('canvas', 'aur', root);
  el('div', 'moon', root);
  const layers = [
    { top: 50, h: 18, speed: 4, svg: pines(7, { n: 26, hMin: 70, hMax: 140, fill: '#20405e', snow: '#6f95b3', base: 290 }) },
    { top: 48, h: 22, speed: 10, svg: pines(31, { n: 16, hMin: 120, hMax: 220, fill: '#112840', snow: '#46698a', base: 292 }) },
    { top: 41, h: 30, speed: 22, svg: pines(77, { n: 9, hMin: 180, hMax: 290, fill: '#06111f', snow: '#294763', base: 296 }) },
  ].map((L) => {
    const s = el('div', 'pines', root);
    s.style.top = L.top + '%'; s.style.height = L.h + '%';
    if (L.speed < 5) s.style.filter = 'blur(.6px) brightness(.95)';
    s.innerHTML = L.svg + L.svg;
    return { ...L, el: s };
  });
  el('div', 'shore', root);
  const lake = el('div', 'lake', root);
  const reflCv = el('canvas', 'refl', lake);
  const etched = el('div', 'etched', lake);
  const snowCv = el('canvas', null, root);
  snowCv.style.zIndex = 5;
  const breath = el('div', 'breath', root);
  const sg = starCv.getContext('2d'), ag = aurCv.getContext('2d'), rg = reflCv.getContext('2d'), ng = snowCv.getContext('2d');

  const seq = sequencer();
  let tileW = 800, W = 800, H = 600, t = 0, glow = 0.55, glowT = 0.55, truck = 0, lyr = null, said = -1, cur = null, face = 0, lastSpot = -1;
  let flakes = [];
  const AS = 0.4; // the aurora is drawn small and blurred

  function size() {
    W = root.clientWidth; H = root.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    starCv.width = W * dpr; starCv.height = H * dpr;
    sg.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let i = 0; i < W * H / 1800; i++) {
      const y = rand(0, H * 0.62) ** 1.2 / (H * 0.62) ** 0.2;
      sg.fillStyle = `rgba(255,255,255,${rand(0.2, 0.9) * (1 - y / (H * 0.7))})`;
      const r = rand() < 0.04 ? 1.4 : rand(0.4, 0.9);
      sg.beginPath(); sg.arc(rand(0, W), y, r, 0, 7); sg.fill();
    }
    aurCv.width = W * AS; aurCv.height = H * AS;
    reflCv.width = W * AS; reflCv.height = H * 0.3 * AS;
    snowCv.width = W * dpr; snowCv.height = H * dpr;
    ng.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(W * H / 5000);
    flakes = Array.from({ length: n }, () => flake(true));
    tileW = Math.max(W, H * 1.6);
    for (const L of layers) L.el.style.width = tileW * 2 + 'px';
  }
  function flake(any) {
    const z = rand() ** 2; // most far away
    return { x: rand(0, W), y: any ? rand(0, H) : -10, z, r: 0.6 + z * 3.4 + (rand() < 0.03 ? 6 : 0), v: 18 + z * 70, ph: rand(0, 6.28) };
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function drawAurora() {
    const w = aurCv.width, h = aurCv.height;
    ag.clearRect(0, 0, w, h);
    ag.globalCompositeOperation = 'lighter';
    const step = Math.max(2, w / 110);
    for (let x = 0; x < w; x += step) {
      const X = x / AS;
      const base = h * 0.42 + Math.sin(X * 0.004 + t * 0.18) * h * 0.08 + Math.sin(X * 0.011 - t * 0.27) * h * 0.035;
      const k = Math.max(0, Math.sin(X * 0.0055 + t * 0.35) * 0.5 + 0.5) ** 2 * glow;
      if (k < 0.02) continue;
      const tall = h * (0.22 + 0.12 * Math.sin(X * 0.008 + t * 0.4));
      const gr = ag.createLinearGradient(0, base - tall, 0, base + h * 0.04);
      gr.addColorStop(0, 'rgba(150,80,255,0)');
      gr.addColorStop(0.55, `rgba(120,120,255,${0.18 * k})`);
      gr.addColorStop(0.88, `rgba(90,255,170,${0.55 * k})`);
      gr.addColorStop(1, 'rgba(90,255,170,0)');
      ag.fillStyle = gr;
      ag.fillRect(x, base - tall, step * 1.4, tall + h * 0.04);
    }
    ag.globalCompositeOperation = 'source-over';
    rg.clearRect(0, 0, reflCv.width, reflCv.height);
    // the lake mirrors the sky just above the shore
    rg.drawImage(aurCv, 0, h * 0.2, w, h * 0.45, 0, 0, reflCv.width, reflCv.height);
  }

  function drawSnow(dt) {
    ng.clearRect(0, 0, W, H);
    const wind = Math.sin(t * 0.3) * 20 + Math.sin(t * 1.1) * 8 - 12;
    for (const f of flakes) {
      f.y += f.v * dt; f.x += (wind * (0.4 + f.z) + Math.sin(t + f.ph) * 6) * dt;
      if (f.y > H + 10) Object.assign(f, flake(false));
      if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
      const a = f.r > 6 ? 0.18 : 0.35 + f.z * 0.55;
      ng.fillStyle = `rgba(240,248,255,${a})`;
      ng.beginPath(); ng.arc(f.x, f.y, f.r, 0, 7); ng.fill();
    }
  }

  // break the old line: a crack shoots across it, then the pieces fall
  function shatter(c) {
    const box = c.box;
    const b = box.getBoundingClientRect(), rb = root.getBoundingClientRect();
    if (!still && !c.inice && b.width) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'crack');
      Object.assign(s.style, { left: b.left - rb.left + 'px', top: b.top - rb.top + 'px', width: b.width + 'px', height: b.height + 'px' });
      let d = `M0 ${b.height * rand(0.3, 0.7)}`;
      for (let x = 0; x < b.width; x += b.width / 9) d += ` L${x + rand(0, b.width / 9)} ${b.height * rand(0.2, 0.8)}`;
      for (let k = 0; k < 4; k++) { const x = rand(0.1, 0.9) * b.width; d += ` M${x} ${b.height * 0.5} l${rand(-40, 40)} ${rand(-60, 60)}`; }
      s.innerHTML = `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
      root.appendChild(s);
      anim(s.firstChild, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, fill: 'forwards', easing: 'ease-out' });
      anim(s, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 400, fill: 'forwards' }).finished.then(() => s.remove(), () => s.remove());
      [...box.querySelectorAll('.lw')].forEach((w, i) => {
        anim(w, [{ transform: 'none', opacity: 1 }, { transform: `translate(${rand(-20, 20)}px, ${rand(H * 0.25, H * 0.5)}px) rotate(${rand(-70, 70)}deg)`, opacity: 0 }],
          { duration: rand(700, 1000), delay: 180 + i * 15, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' });
      });
      setTimeout(() => box.remove(), 1800);
    } else {
      anim(box, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(6px)' }], { duration: 900, fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
    }
  }

  async function onLine(l) {
    const alive = seq.next();
    if (cur) { shatter(cur); cur = null; }
    const chorus = !!l.isChorus;
    glowT = chorus ? 1.3 : l.isGap ? 0.8 : 0.55;
    if (l.isGap) {
      if (!still) anim(breath, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.3 }, { opacity: 0, transform: 'translate(10vmax, -10vmax) scale(1.3)' }], { duration: 3200, easing: 'ease-out' });
      return;
    }
    const F = FACES[face++ % FACES.length];
    await fontReady(F.family, F.weight);
    if (!alive()) return;
    // where it forms: the sky (left, right, high) or scratched into the ice
    const tall = W < H;
    const spots = chorus ? ['big'] : ['left', 'right', 'high', 'ice'];
    let spot; do { spot = pick(spots); } while (spots.length > 1 && spot === lastSpot);
    lastSpot = spot;
    const inice = spot === 'ice';
    const box = el('div', 'frost' + (inice ? ' inice' : ''), inice ? etched : root);
    let geo;
    if (inice) geo = { l: 0, t: 0, w: etched.clientWidth, h: etched.clientHeight };
    else if (spot === 'big') geo = { l: W * 0.06, t: H * 0.1, w: W * 0.88, h: H * 0.36 };
    else if (spot === 'high') geo = { l: W * 0.15, t: H * 0.09, w: W * 0.7, h: H * 0.24 };
    else geo = { l: spot === 'left' || tall ? W * 0.06 : W * 0.42, t: H * (tall ? 0.12 : 0.1), w: tall ? W * 0.88 : W * 0.52, h: H * 0.32 };
    Object.assign(box.style, { left: geo.l + 'px', top: geo.t + 'px', width: geo.w + 'px', height: geo.h + 'px', fontStyle: F.italic ? 'italic' : 'normal' });
    if (!inice) {
      box.style.setProperty('--ljust', spot === 'left' ? 'flex-start' : spot === 'right' && !tall ? 'flex-end' : 'center');
      box.style.setProperty('--lalign', spot === 'left' ? 'left' : spot === 'right' && !tall ? 'right' : 'center');
      // mirrored in the ice about the shoreline
      const horizon = H * 0.71;
      box.style.webkitBoxReflect = `below ${Math.max(0, 2 * (horizon - geo.t - geo.h))}px linear-gradient(transparent 55%, rgba(255,255,255,.28))`;
    }
    lyr = lyric(box, l, { family: F.family, weight: F.weight, lineHeight: F.lh, upper: F.up, maxSize: inice ? H * 0.12 : chorus ? H * 0.16 : H * 0.11, gap: F.up ? 0.4 : 0.26 });
    if (F.up) box.style.letterSpacing = '.08em';
    if (!inice) {
      box.style.color = pick(['#f2fbff', '#e2f6ff', '#efe8ff', '#e6fff4']);
      box.style.rotate = (chorus ? 0 : rand(-4, 4)).toFixed(1) + 'deg';
    }
    box.style.setProperty('--hero', '#ffffff');
    cur = { box, inice, ph: rand(0, 6), born: t };
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) { if (b.bar === 0) glow += 0.12 * b.level; },
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      glow += (glowT - glow) * Math.min(1, dt * 0.8);
      if (!still) {
        truck += dt;
        for (const L of layers) L.el.style.transform = `translateX(${-((truck * L.speed * W / 800) % tileW).toFixed(1)}px)`;
      }
      if (cur && !cur.inice && !still) cur.box.style.translate = `${(Math.sin((t - cur.born) * 0.5 + cur.ph) * 8).toFixed(1)}px ${(Math.sin((t - cur.born) * 0.7 + cur.ph) * 6).toFixed(1)}px`;
      drawAurora();
      drawSnow(dt);
    },
    onTrack() { cur?.box.remove(); cur = null; },
    onReset() { cur?.box.remove(); cur = null; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
