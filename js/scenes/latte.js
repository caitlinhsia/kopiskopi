// Latte Art: looking straight down at a flat white on a café table by the
// window. For each line the jug pours a fresh pool of microfoam somewhere on
// the crema, and a toothpick etches the words into it as they're sung, so
// the text is a different size, angle and hand every time. Every new
// section the spoon comes round and stirs it all back in. Chorus = the
// pour pulls through into a heart; gaps = a rosetta.
import { el, css, anim, rand, pick, clamp, sequencer, fontReady, useFonts, lyric } from './lib.js';

const HANDS = [
  { family: "'Satisfy', cursive", weight: 400, lh: 1.05 },
  { family: "'Caveat', cursive", weight: 700, lh: 0.95 },
  { family: "'Homemade Apple', cursive", weight: 400, lh: 1.25 },
  { family: "'Kaushan Script', cursive", weight: 400, lh: 1.05 },
];
const CHORUS_HAND = { family: "'Pacifico', cursive", weight: 400, lh: 1.15 };

// speckle noise for the crema and the biscuit, drawn once
function noise(size, dark, light) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const img = g.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random();
    const lit = v > 0.5;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = lit ? 255 : 0;
    img.data[i + 3] = (lit ? (v - 0.5) * light : (0.5 - v) * dark) * 255;
  }
  g.putImageData(img, 0, 0);
  // soften into blotches
  g.filter = 'blur(1px)';
  g.drawImage(c, 0, 0);
  return `url(${c.toDataURL()})`;
}
const NOISE = (f, o) => noise(f > 1 ? 64 : 128, o, o * 0.6);

css('latte', `
.sc-latte { overflow: hidden; background: #2a1a10; }
.sc-latte .world { position: absolute; left: 50%; top: 50%; width: 160vmax; height: 160vmax; margin: -80vmax 0 0 -80vmax; transform-origin: 50% 50%; }
.sc-latte .wood { position: absolute; inset: 0; }
.sc-latte .sun { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light;
  background: linear-gradient(115deg, transparent 30%, rgba(255,226,170,.85) 38%, rgba(255,226,170,.85) 46%, transparent 47%, transparent 49%, rgba(255,226,170,.8) 50%, rgba(255,226,170,.8) 58%, transparent 66%); }
.sc-latte .shade { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 40% 40% at 50% 50%, transparent 40%, rgba(10,4,0,.55)); }
.sc-latte .prop { position: absolute; left: 50%; top: 50%; }
.sc-latte .saucer { width: calc(var(--D) * 1.28); height: calc(var(--D) * 1.28); margin: calc(var(--D) * -.64) 0 0 calc(var(--D) * -.64); border-radius: 50%;
  background: radial-gradient(circle, #f7f3ec 0 56%, #e4ddd0 62%, #fbf8f2 66%, #ece5d8 71%, #d9d0c1 72.5%, transparent 73%);
  filter: drop-shadow(calc(var(--D) * .05) calc(var(--D) * .07) calc(var(--D) * .06) rgba(20,8,0,.55)); }
.sc-latte .spoon { width: calc(var(--D) * .16); height: calc(var(--D) * .62); margin: calc(var(--D) * -.1) 0 0 calc(var(--D) * .5); transform-origin: 50% 20%;
  filter: drop-shadow(calc(var(--D) * .02) calc(var(--D) * .025) calc(var(--D) * .015) rgba(20,8,0,.45)); }
.sc-latte .cup { width: var(--D); height: var(--D); margin: calc(var(--D) * -.5) 0 0 calc(var(--D) * -.5); border-radius: 50%;
  background: radial-gradient(circle at 42% 38%, #ffffff, #f2ede5 62%, #d8d0c3 70%, #fbf9f5 72%);
  box-shadow: calc(var(--D) * .04) calc(var(--D) * .05) calc(var(--D) * .05) rgba(20,8,0,.45), inset calc(var(--D) * -.01) calc(var(--D) * -.015) calc(var(--D) * .02) rgba(0,0,0,.18); }
.sc-latte .handle { width: calc(var(--D) * .2); height: calc(var(--D) * .14); margin: calc(var(--D) * -.07) 0 0 calc(var(--D) * .46); border-radius: 0 45% 45% 0;
  background: linear-gradient(#fbf9f5, #e3dccf); box-shadow: calc(var(--D) * .02) calc(var(--D) * .03) calc(var(--D) * .03) rgba(20,8,0,.4), inset 0 calc(var(--D) * .03) 0 #fff; }
.sc-latte .liquid { position: absolute; left: 7%; top: 7%; width: 86%; height: 86%; border-radius: 50%; overflow: hidden;
  box-shadow: inset 0 0 calc(var(--D) * .05) rgba(30,10,0,.75), inset calc(var(--D) * .01) calc(var(--D) * .02) calc(var(--D) * .02) rgba(0,0,0,.45); }
.sc-latte .crema { position: absolute; inset: -10%; background: ${NOISE(0.9, 0.22)}, radial-gradient(circle at 50% 50%, #c98b52, #b0703a 30%, #8a4f24 62%, #5e3014 92%); background-size: 300px, auto; }
.sc-latte canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-latte .etch { position: absolute; z-index: 2; --ghost: .14; --gblur: 0px; color: #5a2c12; text-shadow: 0 0 .04em rgba(90,44,18,.7), 0 .03em .02em rgba(255,250,240,.35); }
.sc-latte .etch .lw:not(.wait) { animation: lt-etch .45s ease-out; }
@keyframes lt-etch { from { clip-path: inset(-20% 100% -20% 0); filter: blur(1px); } to { clip-path: inset(-20% -10% -20% 0); } }
.sc-latte .etch.melt { transition: opacity 1.8s ease, filter 1.8s ease; opacity: 0; filter: blur(6px); }
.sc-latte .pick { position: absolute; z-index: 3; left: 0; top: 0; width: calc(var(--D) * .012); height: calc(var(--D) * .5); transform-origin: 50% 0; pointer-events: none;
  background: linear-gradient(90deg, #b88a55, #e9c99a 45%, #a87a45); border-radius: 40% 40% 2px 2px / 6% 6% 2px 2px; opacity: 0; transition: opacity .3s;
  filter: drop-shadow(calc(var(--D) * .02) calc(var(--D) * .03) calc(var(--D) * .01) rgba(20,8,0,.4)); }
.sc-latte .steam { position: absolute; z-index: 4; width: 40%; height: 40%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(255,255,255,.22), transparent); filter: blur(10px); }
.sc-latte .packet { width: calc(var(--D) * .34); height: calc(var(--D) * .12); border-radius: 2px; display: grid; place-items: center; color: rgba(255,255,255,.85);
  font: 700 calc(var(--D) * .03) / 1 'Inter Tight', sans-serif; letter-spacing: .3em; box-shadow: calc(var(--D) * .015) calc(var(--D) * .02) calc(var(--D) * .02) rgba(20,8,0,.45);
  background: linear-gradient(90deg, rgba(0,0,0,.08) 0 6%, transparent 6% 94%, rgba(0,0,0,.08) 94%), var(--pc); }
.sc-latte .biscuit { width: calc(var(--D) * .22); height: calc(var(--D) * .15); border-radius: 18%; background: ${NOISE(1.4, 0.5)}, radial-gradient(ellipse at 40% 35%, #d99a55, #a5622a);
  box-shadow: inset 0 0 0 calc(var(--D) * .008) rgba(120,60,20,.6), calc(var(--D) * .015) calc(var(--D) * .02) calc(var(--D) * .02) rgba(20,8,0,.45); }
`);

export default function latte(root, ctx) {
  root.classList.add('sc-latte');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Satisfy', 'Kaushan+Script');
  const world = el('div', 'world', root);
  const wood = el('canvas', 'wood', world);
  el('div', 'sun', world);
  const prop = (cls, x, y, r) => { const p = el('div', 'prop ' + cls, world); p.style.translate = `calc(var(--D) * ${x}) calc(var(--D) * ${y})`; p.style.rotate = r + 'deg'; return p; };
  const saucer = prop('saucer', 0, 0, 0);
  const spoon = prop('spoon', 0, 0, 18);
  spoon.innerHTML = `<svg viewBox="0 0 40 160" width="100%" height="100%"><defs><linearGradient id="lt-sp" x1="0" x2="1"><stop offset="0" stop-color="#7d838b"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset=".6" stop-color="#c3c8ce"/><stop offset="1" stop-color="#6c727a"/></linearGradient></defs>
    <ellipse cx="20" cy="26" rx="15" ry="24" fill="url(#lt-sp)"/><ellipse cx="17" cy="22" rx="7" ry="13" fill="rgba(255,255,255,.45)"/>
    <path d="M17 48 C 18 80 15 120 14 156 L 26 156 C 25 120 22 80 23 48 Z" fill="url(#lt-sp)"/></svg>`;
  prop('packet', -1.05, 0.55, -24).style.setProperty('--pc', '#c8432b');
  prop('packet', -0.98, 0.78, -8).style.setProperty('--pc', '#3d6b4a');
  prop('biscuit', 0.95, -0.62, 32);
  const cup = prop('cup', 0, 0, 0);
  const handle = el('div', 'prop handle', world);
  world.insertBefore(handle, cup);
  const liquid = el('div', 'liquid', cup);
  const crema = el('div', 'crema', liquid);
  const fcv = el('canvas', null, liquid);
  const g = fcv.getContext('2d');
  const pickEl = el('div', 'pick', liquid);
  el('div', 'shade', world);
  const steams = still ? [] : [0, 1, 2].map((i) => {
    const s = el('div', 'steam', cup);
    anim(s, [{ transform: `translate(${rand(-10, 30)}%, ${rand(60, 90)}%) scale(.6)`, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: `translate(${rand(70, 160)}%, ${rand(-80, -20)}%) scale(1.4)`, opacity: 0 }],
      { duration: rand(5000, 8000), delay: i * 2200, iterations: Infinity, easing: 'ease-in-out' });
    return s;
  });
  const seq = sequencer();
  let L = 300, dpr = 1, D = 300;
  let pools = [], stir = 0, stirring = false, spin = 0, lyr = null, said = -1, etch = null, since = 0, lastChorus = null, hand = 0;
  const cam = { x: 0, y: 0, r: 0, s: 1 }, camT = { x: 0, y: 0, r: 0, s: 1 };

  function paintWood() {
    const w = wood.clientWidth, h = wood.clientHeight;
    if (!w) return;
    const k = Math.min(1, 1600 / w);
    wood.width = w * k; wood.height = h * k;
    const c = wood.getContext('2d');
    c.scale(k, k);
    const plank = D * 0.9;
    for (let x = 0, i = 0; x < w; x += plank, i++) {
      const hue = 22 + (i % 3) * 3, lit = 22 + ((i * 7) % 5) * 1.6;
      c.fillStyle = `hsl(${hue} 45% ${lit}%)`;
      c.fillRect(x, 0, plank, h);
      for (let j = 0; j < 70; j++) {
        const gx = x + rand(0, plank), amp = rand(2, 14), ph = rand(0, 6.28), fr = rand(0.002, 0.006);
        c.strokeStyle = `rgba(${rand() < 0.5 ? '20,8,0' : '255,210,160'}, ${rand(0.03, 0.09)})`;
        c.lineWidth = rand(0.6, 2.2);
        c.beginPath();
        for (let y = 0; y <= h; y += 20) c.lineTo(gx + Math.sin(y * fr + ph) * amp, y);
        c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,.45)';
      c.fillRect(x, 0, 2, h);
    }
  }

  function size() {
    const W = root.clientWidth, H = root.clientHeight;
    D = Math.round(Math.min(W * 0.84, H * 0.8));
    root.style.setProperty('--D', D + 'px');
    L = liquid.clientWidth || D * 0.86;
    dpr = Math.min(2, devicePixelRatio || 1);
    fcv.width = L * dpr; fcv.height = L * dpr;
    paintWood();
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  // ---- microfoam: each pool grows from where the jug pours, organically ----
  function blobPath(p, R) {
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const r = R * (1 + 0.05 * Math.sin(3 * a + p.ph) + 0.035 * Math.sin(5 * a + p.ph * 2) + 0.02 * Math.sin(9 * a));
      g.lineTo(p.x + Math.cos(a) * r * p.sx, p.y + Math.sin(a) * r);
    }
    g.closePath();
  }
  function heartPath(p, R) {
    g.beginPath();
    const s = R / 16;
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3, y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      g.lineTo(p.x + x * s * 1.05, p.y + y * s * 1.05 - R * 0.05);
    }
    g.closePath();
  }
  function foam(p, R, alpha) {
    const grad = g.createRadialGradient(p.x - R * 0.2, p.y - R * 0.2, R * 0.1, p.x, p.y, R * 1.1);
    grad.addColorStop(0, `rgba(255,251,242,${alpha})`);
    grad.addColorStop(0.75, `rgba(250,238,215,${alpha})`);
    grad.addColorStop(1, `rgba(222,186,140,${alpha * 0.6})`);
    g.fillStyle = grad;
    g.shadowColor = `rgba(120,64,26,${alpha * 0.8})`;
    g.shadowBlur = R * 0.12;
  }
  function drawPool(p) {
    const t = clamp(p.age / p.grow, 0, 1);
    const R = p.R * (1 - Math.pow(1 - t, 3));
    const a = p.alpha;
    if (R < 1 || a <= 0) return;
    if (p.kind === 'heart') { foam(p, R, a); heartPath(p, R); g.fill(); }
    else if (p.kind === 'rosetta') {
      // stacked leaves, smaller towards the top, then the pull-through stem
      for (let i = 0; i < 7; i++) {
        const k = 1 - i / 8, cy = p.y + R * 0.75 - i * R * 0.24;
        foam(p, R * k, a);
        g.beginPath();
        g.ellipse(p.x + Math.sin(i * 1.7) * R * 0.04, cy, R * 0.8 * k, R * 0.2 * k, 0, Math.PI * 1.05, Math.PI * 1.95, true);
        g.fill();
      }
    } else { foam(p, R, a); blobPath(p, R); g.fill(); }
    g.shadowBlur = 0;
    // fine bubbles at the rim
    g.fillStyle = `rgba(255,255,255,${a * 0.35})`;
    for (const b of p.bubbles) { if (b.r < t) g.fillRect(p.x + Math.cos(b.a) * R * b.d * p.sx, p.y + Math.sin(b.a) * R * b.d, 1.4, 1.4); }
    if (p.kind !== 'blob' && t > 0.6) {
      // the pull-through: a thin line of crema dragged down through the middle
      g.strokeStyle = `rgba(150,86,40,${a * (t - 0.6) * 2})`;
      g.lineWidth = R * 0.05;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(p.x, p.y - R * 0.95); g.lineTo(p.x, p.y + R * 1.05); g.stroke();
    }
  }
  function render() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, L, L);
    g.save();
    if (stir > 0) {
      g.translate(L / 2, L / 2); g.rotate(stir * 5); g.scale(1 + stir * 0.1, 1 + stir * 0.1); g.translate(-L / 2, -L / 2);
      g.filter = `blur(${(stir * 8).toFixed(1)}px)`;
    }
    for (const p of pools) drawPool(p);
    g.restore();
    if (stir > 0) {
      // the stir leaves a pale spiral of milk folded into the crema
      g.strokeStyle = `rgba(255,240,220,${0.35 * Math.sin(stir * Math.PI)})`;
      g.lineWidth = L * 0.02;
      g.beginPath();
      for (let i = 0; i < 200; i++) { const a = i * 0.12 + stir * 9, r = i * L * 0.0022; g.lineTo(L / 2 + Math.cos(a) * r, L / 2 + Math.sin(a) * r); }
      g.stroke();
    }
  }

  function doStir() {
    if (stirring || !pools.length) return;
    stirring = true;
    etch?.box.classList.add('melt');
    // the spoon swings in from the saucer and circles the cup
    const a = spoon.animate([
      { translate: `calc(var(--D) * 0) calc(var(--D) * 0)`, rotate: '18deg' },
      { translate: `calc(var(--D) * -.55) calc(var(--D) * -.25)`, rotate: '200deg', offset: 0.18 },
      { translate: `calc(var(--D) * -.6) calc(var(--D) * -.08)`, rotate: '300deg', offset: 0.36 },
      { translate: `calc(var(--D) * -.5) calc(var(--D) * -.38)`, rotate: '420deg', offset: 0.56 },
      { translate: `calc(var(--D) * -.62) calc(var(--D) * -.2)`, rotate: '520deg', offset: 0.76 },
      { translate: `calc(var(--D) * 0) calc(var(--D) * 0)`, rotate: '738deg' },
    ], { duration: still ? 10 : 2200, easing: 'ease-in-out' });
    stir = 0.001;
    a.finished.then(() => { pools = []; stir = 0; stirring = false; }, () => { stirring = false; });
  }

  async function onLine(l) {
    const alive = seq.next();
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !l.isGap;
    if (!l.isGap) lastChorus = chorus;
    if (turn || since > 5) { since = 0; doStir(); }
    // the camera wanders the table a little each line, closer for the chorus
    if (!still) Object.assign(camT, { x: rand(-0.04, 0.04) * D, y: rand(-0.03, 0.03) * D, r: rand(-7, 7), s: chorus ? 1.12 : rand(0.96, 1.04) });
    if (etch) { const old = etch.box; old.classList.add('melt'); setTimeout(() => old.remove(), 1900); etch = null; }
    pools.forEach((p) => { p.fading = true; });
    if (l.isGap) {
      pools.push(pool(L / 2, L * 0.52, L * 0.36, 'rosetta'));
      pickEl.style.opacity = 0;
      return;
    }
    // a pool sized for the words, poured somewhere new
    const len = l.text.length;
    const R = L * clamp(0.24 + len / 260, 0.26, chorus ? 0.44 : 0.4);
    const room = Math.max(0, L * 0.47 - R);
    const ang = rand(0, Math.PI * 2), off = room * rand(0.3, 1);
    const px = L / 2 + Math.cos(ang) * off, py = L / 2 + Math.sin(ang) * off;
    const p = pool(px, py, R, chorus ? 'heart' : 'blob');
    pools.push(p);
    const H = chorus ? CHORUS_HAND : HANDS[hand++ % HANDS.length];
    await Promise.all([fontReady(H.family, H.weight), new Promise((r) => setTimeout(r, still ? 0 : 450))]);
    if (!alive()) return;
    const box = el('div', 'etch', liquid);
    const bw = R * (chorus ? 1.4 : 1.45), bh = R * (chorus ? 0.9 : 1.15);
    Object.assign(box.style, { left: px - bw / 2 + 'px', top: py - bh / 2 - (chorus ? R * 0.12 : 0) + 'px', width: bw + 'px', height: bh + 'px', rotate: (chorus ? 0 : rand(-14, 14)) + 'deg' });
    lyr = lyric(box, l, { family: H.family, weight: H.weight, lineHeight: H.lh, maxSize: R * (chorus ? 0.5 : 0.42), gap: 0.24, fill: 0.92 });
    const inks = ['#5a2c12', '#6e3517', '#3e1b08', '#7d4220'];
    box.style.color = pick(inks);
    box.style.setProperty('--hero', '#2e1204');
    etch = { box, rot: parseFloat(box.style.rotate) || 0, born: spin };
    if (said >= 0) lyr.light(said);
    pickEl.style.opacity = lyr.spans.length ? 1 : 0;
    movePick(0);
  }

  function pool(x, y, R, kind) {
    return { x, y, R, kind, age: 0, grow: still ? 0.01 : kind === 'blob' ? 0.7 : 1.4, alpha: 1, fading: false, ph: rand(0, 6.28), sx: kind === 'blob' ? rand(0.92, 1.12) : 1,
      bubbles: Array.from({ length: 40 }, () => ({ a: rand(0, 6.28), d: rand(0.7, 0.98), r: rand(0.3, 1) })) };
  }

  // the toothpick follows the word being etched
  function movePick(i) {
    const s = lyr?.spans[i];
    if (!s) return;
    const lb = liquid.getBoundingClientRect(), sb = s.getBoundingClientRect();
    const sc = lb.width / (liquid.offsetWidth || 1);
    const x = (sb.right - lb.left) / sc, y = (sb.top + sb.height * 0.75 - lb.top) / sc;
    pickEl.animate([{ transform: getComputedStyle(pickEl).transform === 'none' ? `translate(${x}px, ${y}px) rotate(-155deg)` : getComputedStyle(pickEl).transform }, { transform: `translate(${x}px, ${y}px) rotate(-155deg)` }], { duration: 260, fill: 'forwards', easing: 'ease-out' });
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) {
      said = index; lyr?.light(index); movePick(index);
      if (lyr && index >= lyr.spans.length - 1) setTimeout(() => { pickEl.style.opacity = 0; }, 500);
    },
    onBeat(b) { if (b.bar === 0 && !still) anim(crema, [{ scale: 1 }, { scale: 1.006 + b.level * 0.006 }, { scale: 1 }], 500); },
    onTick({ dt }) {
      if (!dt) return;
      spin += dt;
      crema.style.rotate = (spin * 2).toFixed(2) + 'deg';
      // the foam (and the words in it) turn slowly with the coffee
      if (etch && !still) etch.box.style.rotate = (etch.rot + (spin - etch.born) * 1.6).toFixed(2) + 'deg';
      for (const p of pools) { p.age += dt; if (p.fading) p.alpha -= dt * 0.55; }
      pools = pools.filter((p) => p.alpha > 0);
      if (stirring) stir = Math.min(1, stir + dt / 2.2);
      render();
      const k = Math.min(1, dt * 1.2);
      for (const key in cam) cam[key] += (camT[key] - cam[key]) * k;
      world.style.transform = `translate(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px) rotate(${cam.r.toFixed(2)}deg) scale(${cam.s.toFixed(4)})`;
    },
    onTrack() { etch?.box.remove(); etch = null; pools = []; },
    onReset() { etch?.box.remove(); etch = null; pools = []; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); steams.forEach((s) => s.remove()); },
  };
}
