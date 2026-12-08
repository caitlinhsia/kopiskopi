// Polaroids: a flash, and a fresh instant photo. In the verses they land on
// a big wooden table, each somewhere new, and the camera drifts from shot to
// shot over the growing spread. When the chorus comes, a string of
// clothespins drops in front of the table and the chorus shots are hung on
// it, swinging, sliding along as each new one is pegged up. Every shot is a
// different print (classic white, black frame, pastel, wide or mini), a
// different crop and tone of the cover or another of the artist's covers,
// and the line is written on it in a different hand as it's sung, while the
// picture develops out of the milky grey.
import { el, css, anim, rand, pick, chance, clamp, sequencer, fontReady, lyric, useFonts, noise } from './lib.js';
import { artCycler, applyLook } from './art.js';

const HANDS = [
  { fam: "'Caveat', cursive", w: 700, lh: 1 },
  { fam: "'Permanent Marker', cursive", w: 400, lh: 1.05 },
  { fam: "'Homemade Apple', cursive", w: 400, lh: 1.5 },
  { fam: "'Reenie Beanie', cursive", w: 400, lh: 0.85 },
  { fam: "'Nanum Pen Script', cursive", w: 400, lh: 0.9 },
  { fam: "'Gloria Hallelujah', cursive", w: 400, lh: 1.2 },
];
const FRAMES = [
  { cls: 'f-white', ink: '#1b2340' }, { cls: 'f-white', ink: '#1b2340' }, { cls: 'f-white', ink: '#7a1f2b' },
  { cls: 'f-black', ink: '#f2efe6' }, { cls: 'f-pink', ink: '#3b1830' }, { cls: 'f-mint', ink: '#123a32' }, { cls: 'f-cream', ink: '#3a2a12' },
];
const SHAPES = [
  { k: 'sq', pw: 1, ph: 1 }, { k: 'sq', pw: 1, ph: 1 }, { k: 'sq', pw: 1, ph: 1 },
  { k: 'wide', pw: 1.5, ph: 0.82 }, { k: 'mini', pw: 0.72, ph: 0.98 },
];
const U = 400; // a classic print's width, in world units
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('polaroid', `
.sc-polaroid { overflow: hidden; background: #2a180b; }
.sc-polaroid .world { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; will-change: transform; transition: filter .8s; }
.sc-polaroid.hanging .world { filter: blur(5px) brightness(.55) saturate(.8); }
.sc-polaroid .table { position: absolute; left: -3000px; top: -3000px; width: 6000px; height: 6000px; background:
  repeating-linear-gradient(92deg, rgba(0,0,0,.07) 0 3px, transparent 3px 14px, rgba(255,255,255,.035) 14px 16px, transparent 16px 44px),
  repeating-linear-gradient(91deg, transparent 0 380px, rgba(0,0,0,.25) 380px 384px),
  linear-gradient(160deg, #7a4c2a, #4f2e17 60%, #3a2210); }
.sc-polaroid .lamp { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 55% 50% at var(--lx, 38%) var(--ly, 22%), rgba(255,226,170,.30), transparent 70%), radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,.6)); }
.sc-polaroid .pol { position: absolute; left: 0; top: 0; translate: -50% -50%; padding: calc(var(--w) * .055) calc(var(--w) * .055) 0; display: flex; flex-direction: column;
  background: var(--fr); box-shadow: 0 1px 1px rgba(0,0,0,.18), calc(var(--lift, 1) * 6px) calc(var(--lift, 1) * 16px) calc(var(--lift, 1) * 22px) rgba(0,0,0,.45); transition: box-shadow .5s; }
.sc-polaroid .f-white { --fr: linear-gradient(175deg, #fffef9, #efece2); }
.sc-polaroid .f-black { --fr: linear-gradient(175deg, #2a2a2a, #111); }
.sc-polaroid .f-pink { --fr: linear-gradient(175deg, #ffd9e4, #f4bccd); }
.sc-polaroid .f-mint { --fr: linear-gradient(175deg, #d9f3e8, #b9e2d1); }
.sc-polaroid .f-cream { --fr: linear-gradient(175deg, #f7ecd2, #e8d8b2); }
.sc-polaroid .pic { position: relative; width: 100%; height: var(--ih); overflow: hidden; background: #1c1712; box-shadow: inset 0 0 0 1px rgba(0,0,0,.3); }
.sc-polaroid .pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sc-polaroid .pic .milk { position: absolute; inset: 0; background: linear-gradient(160deg, #6f675b, #4e4a42); }
.sc-polaroid .pic .gloss { position: absolute; inset: 0; background: linear-gradient(125deg, rgba(255,255,255,.22), transparent 35%, transparent 70%, rgba(255,255,255,.06)); pointer-events: none; }
.sc-polaroid .cap { flex: 1; min-height: 0; padding: calc(var(--w) * .02) calc(var(--w) * .03) calc(var(--w) * .03); display: flex; }
.sc-polaroid .cap .txt { flex: 1; color: var(--ink); --ghost: .12; --gblur: 1px; --hero: var(--heroc, #c2185b); }
.sc-polaroid .pol { transition: box-shadow .5s, filter .8s; }
.sc-polaroid .pol.far { filter: blur(1.8px) brightness(.8); }
.sc-polaroid .cap .txt .lw:not(.wait) { animation: kk-pol-ink .3s ease-out; }
@keyframes kk-pol-ink { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 -10% 0 0); } }
.sc-polaroid .tape { position: absolute; top: calc(var(--w) * -.05); width: 34%; height: calc(var(--w) * .1); background: rgba(240,232,200,.72); box-shadow: 0 2px 3px rgba(0,0,0,.15); }
/* the clothesline */
.sc-polaroid .line { position: absolute; inset: 0; pointer-events: none; transform: translateY(-110%); transition: transform .9s cubic-bezier(.6,0,.2,1); }
.sc-polaroid.hanging .line { transform: none; }
.sc-polaroid .line .cord { position: absolute; left: -5%; right: -5%; top: 15%; height: 3px; background: linear-gradient(#e8dcc0, #9b8a66); box-shadow: 0 8px 8px rgba(0,0,0,.35); border-radius: 2px; }
.sc-polaroid .line .reel { position: absolute; left: 0; top: 15%; height: 0; will-change: transform; }
.sc-polaroid .hang { position: absolute; top: 0; width: 0; transform-origin: 50% 0; }
.sc-polaroid .hang .pol { position: relative; left: auto; top: auto; translate: -50% calc(var(--w) * .04); }
.sc-polaroid .peg { position: absolute; left: 50%; top: calc(var(--w) * -.06); width: calc(var(--w) * .07); height: calc(var(--w) * .2); translate: -50% 0; z-index: 2; border-radius: 3px;
  background: linear-gradient(90deg, #b88a52, #e2bc84 40%, #a87a44); box-shadow: 3px 6px 6px rgba(0,0,0,.35); }
.sc-polaroid .peg::after { content: ''; position: absolute; left: -15%; right: -15%; top: 32%; height: 12%; background: linear-gradient(#ccc, #777); border-radius: 2px; }
.sc-polaroid .flash { position: absolute; inset: 0; background: #fff; pointer-events: none; opacity: 0; z-index: 5; }
`);

export default function polaroid(root, ctx) {
  root.classList.add('sc-polaroid');
  const world = el('div', 'world', root);
  el('div', 'table', world);
  const lamp = el('div', 'lamp', root);
  const line = el('div', 'line', root);
  el('div', 'cord', line);
  const reel = el('div', 'reel', line);
  const flash = el('div', 'flash', root);
  useFonts('Reenie+Beanie', 'Nanum+Pen+Script', 'Gloria+Hallelujah');

  const seq = sequencer();
  let cur = null, said = -1, shots = [], hung = [], last = { x: 0, y: 0 }, t = 0, hanging = false, reelX = 0, reelWant = 0;
  let cam = null;
  const view = () => ({ W: root.clientWidth || innerWidth, H: root.clientHeight || innerHeight });
  const baseScale = () => { const { W, H } = view(); return W < H ? (W * 0.74) / U : Math.min(W * 0.42, H * 0.7 / 1.36) / U; };

  let shot = null;
  const pics = artCycler(ctx, (url, look) => { shot = { url, look }; }, { every: 1, tilt: 8 });
  pics.track();

  /** One print: frame, shape, picture, a caption box in its own hand. */
  function print(chorus) {
    const fr = chorus ? pick([FRAMES[0], FRAMES[3], FRAMES[4]]) : pick(FRAMES);
    const sh = chorus ? SHAPES[0] : pick(SHAPES);
    const w = U * sh.pw, ih = (w - w * 0.11) * sh.ph;
    const p = el('div', 'pol ' + fr.cls);
    p.style.setProperty('--w', w + 'px');
    p.style.setProperty('--ih', ih + 'px');
    p.style.setProperty('--ink', chorus && fr.cls === 'f-white' ? '#b3122e' : fr.ink);
    p.style.setProperty('--heroc', fr.cls === 'f-black' ? '#ffd166' : pick(['#c2185b', '#d0463a', '#1f6f8b', '#7a3fd1']));
    p.style.width = w + 'px';
    p.style.height = ih + w * 0.055 + w * 0.36 + 'px';
    const pic = el('div', 'pic', p);
    if (shot) {
      const img = el('img', null, pic);
      img.alt = '';
      img.src = shot.url;
      applyLook(img, { ...shot.look, rotate: shot.look.rotate * 0.5 }, { ms: 0 });
    }
    const milk = el('div', 'milk', pic);
    el('div', 'gloss', pic);
    const cap = el('div', 'cap', p);
    const txt = el('div', 'txt', cap);
    return { p, milk, txt, w, h: parseFloat(p.style.height), hand: chorus ? HANDS[1] : pick(HANDS) };
  }

  function spot(w, h) {
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < 16; i++) {
      const a = rand(0, Math.PI * 2), d = rand(0.6, 1.0) * (w + h) * 0.55;
      const x = clamp(last.x + Math.cos(a) * d, -1800, 1800), y = clamp(last.y + Math.sin(a) * d * 0.8, -1500, 1500);
      let near = Infinity;
      for (const s of shots.slice(-5)) near = Math.min(near, Math.hypot(s.x - x, s.y - y) - (s.w + w) * 0.4);
      const score = Math.min(near, 160) - Math.hypot(x, y) * 0.06 + rand(0, 40);
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
    return best;
  }

  function onTable(c) {
    const { x, y } = spot(c.w, c.h);
    const ang = rand(-14, 14);
    Object.assign(c.p.style, { left: x + 'px', top: y + 'px', rotate: ang + 'deg', zIndex: String(shots.length + 10) });
    world.appendChild(c.p);
    if (chance(0.3)) { const tp = el('div', 'tape', c.p); tp.style.left = rand(10, 56) + '%'; tp.style.rotate = rand(-8, 8) + 'deg'; }
    c.x = x; c.y = y; c.ang = ang;
    last = { x, y };
    shots.push(c);
    shots.forEach((x, i) => x.p.classList.toggle('far', shots.length - i > 3));
    while (shots.length > 12) shots.shift().p.remove();
    if (still.matches) return;
    c.p.style.setProperty('--lift', '3');
    const shake = chance(0.35);
    // tossed down; sometimes shaken in the air first ("shake it")
    const frames = shake
      ? [{ transform: 'translateY(-50px) scale(1.15) rotate(0deg)', opacity: 0 }, { transform: 'translateY(-50px) scale(1.15) rotate(-5deg)', opacity: 1, offset: 0.12 },
        { transform: 'translateY(-48px) scale(1.15) rotate(5deg)', offset: 0.24 }, { transform: 'translateY(-50px) scale(1.15) rotate(-4deg)', offset: 0.36 },
        { transform: 'translateY(-48px) scale(1.15) rotate(4deg)', offset: 0.48 }, { transform: 'translateY(-50px) scale(1.15) rotate(-2deg)', offset: 0.6 },
        { transform: 'scale(.98)', offset: 0.88 }, { transform: 'none' }]
      : [{ transform: `translate(${rand(-60, 60)}px, -90px) scale(1.12) rotate(${rand(-20, 20)}deg)`, opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }];
    anim(c.p, frames, { duration: shake ? 1300 : 560, easing: 'cubic-bezier(.25,.8,.25,1)' });
    setTimeout(() => c.p.style.setProperty('--lift', '1'), shake ? 900 : 200);
  }

  function onLine_(c) {
    // pegged at the middle of the screen; the reel slides along to make room
    const { W } = view();
    const s = baseScale() * 0.95;
    const gap = c.w * s * 1.12;
    const holder = el('div', 'hang', reel);
    holder.style.scale = String(s);
    holder.appendChild(c.p);
    el('div', 'peg', c.p);
    const slot = hung.length ? hung[hung.length - 1].slot + gap : 0;
    c.slot = slot;
    holder.style.left = slot + 'px';
    c.holder = holder; c.swing = rand(5, 9) * (chance(0.5) ? 1 : -1); c.phase = 0;
    hung.push(c);
    while (hung.length > 6) hung.shift().holder.remove();
    reelWant = W / 2 - slot;
    if (still.matches) c.swing = 0;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) { cur = null; return; }
    pics.line(l);
    const chorus = !!l.isChorus;
    if (chorus !== hanging) {
      hanging = chorus;
      root.classList.toggle('hanging', hanging);
      if (!hanging) { hung.forEach((h) => h.holder.remove()); hung = []; }
    }
    anim(flash, [{ opacity: 0.85 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    const c = print(chorus);
    cur = c;
    if (chorus) onLine_(c); else onTable(c);
    // develop: the milk clears over most of the line
    anim(c.milk, [{ opacity: 1 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }], { duration: Math.max(1600, l.duration * 0.8), easing: 'ease-out', fill: 'forwards' });
    await Promise.race([fontReady(c.hand.fam.split(',')[0], c.hand.w), new Promise((r) => setTimeout(r, 1200))]);
    if (!alive()) return;
    c.lyr = lyric(c.txt, l, { family: c.hand.fam, weight: c.hand.w, lineHeight: c.hand.lh, maxSize: 120, gap: 0.24 });
    if (said >= 0) c.lyr.light(said);
  }

  function frame(dt) {
    const { W, H } = view();
    const s = baseScale();
    const focus = (!hanging && cur?.x != null) ? cur : shots[shots.length - 1] || { x: 0, y: 0, ang: 0 };
    const wob = still.matches ? 0 : 1;
    const want = { x: focus.x + noise(t * 0.14, 3) * 20 * wob, y: focus.y + noise(t * 0.12, 7) * 16 * wob, s: s * (hanging ? 0.8 : 1), r: -(focus.ang || 0) * 0.3 * wob };
    if (!cam || dt == null) cam = want;
    else { const k = 1 - Math.exp(-dt * 2); for (const key in want) cam[key] += (want[key] - cam[key]) * k; }
    world.style.transform = `translate(${W / 2}px, ${H / 2}px) rotate(${cam.r.toFixed(2)}deg) scale(${cam.s.toFixed(4)}) translate(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px)`;
    lamp.style.setProperty('--lx', (38 - cam.x / 120).toFixed(1) + '%');
    lamp.style.setProperty('--ly', (22 - cam.y / 120).toFixed(1) + '%');
    // the line: slide along, each print swinging on its peg and settling
    if (dt) {
      reelX += (reelWant - reelX) * (1 - Math.exp(-dt * 3));
      for (const h of hung) {
        h.phase += dt;
        const a = h.swing * Math.exp(-h.phase * 0.7) * Math.cos(h.phase * 3.2) + noise(t * 0.5, h.slot) * 1.2 * wob;
        h.holder.style.rotate = a.toFixed(2) + 'deg';
      }
    }
    reel.style.transform = `translateX(${reelX.toFixed(1)}px)`;
  }
  const ro = new ResizeObserver(() => frame(null));
  ro.observe(root);
  frame(null);

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; cur?.lyr?.light(index); },
    onTick({ dt }) { if (!dt) return; t += dt; frame(dt); },
    onReset() { cur = null; },
    onTrack() { shots.forEach((s) => s.p.remove()); shots = []; hung.forEach((h) => h.holder.remove()); hung = []; last = { x: 0, y: 0 }; pics.track(); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
