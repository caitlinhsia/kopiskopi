// Back Alley: a brick alley at night, two lamps, wet ground. The camera
// drifts along it. Most lines go up on the wall in a different style each
// time: a marker tag, spray paint with drips, a stencil, a pasted-up poster,
// or (on the chorus) fat throw-up letters with a 3D drop. Further down the
// alley is a shopfront: some lines are sign-painted on its big window
// instead, the camera glides over to it, and when the next line comes the
// window cracks and bursts, the words flying off in the shards. Loud words
// smash the bottles lined up by the wall, or put a crack in the window.
import { el, css, canvas, anim, out, sleep, rand, pick, chance, sequencer, fitRows, fontReady, useFonts, clamp } from './lib.js';

const COLORS = ['#ff3d7f', '#2ee6d6', '#ffe14a', '#8cff3d', '#ff8c1a', '#b26bff', '#ffffff', '#3da5ff'];
const STYLES = {
  tag:     { fam: "'Sedgwick Ave Display'", w: 400, lh: 1.0 },
  spray:   { fam: "'Rubik Spray Paint'", w: 400, lh: 1.0 },
  drip:    { fam: "'Rubik Wet Paint'", w: 400, lh: 1.05 },
  stencil: { fam: "'Stardos Stencil'", w: 700, lh: 1.0, upper: true },
  paste:   { fam: "'Anton'", w: 400, lh: 1.0, upper: true },
  throw:   { fam: "'Knewave'", w: 400, lh: 1.0 },
};
// how the shop window is lettered: sign-painter gold, frosted etch, neon
const GLASS = {
  gild: ["'Playfair Display'", 900, 'italic '],
  etch: ["'Bebas Neue'", 400, ''],
  neon: ["'Unbounded'", 800, ''],
};
const SHOPS = ['KOPI TIAM', 'LAUNDRETTE', 'RECORDS', '24 HR MART', 'BARBER', 'NOODLE BAR', 'PAWN & GOLD', 'VIDEO CLUB'];
const LOUD = new Set(['shake', 'break', 'fire']);
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('graffiti', `
.sc-graffiti { overflow: hidden; background: #160b08; }
.sc-graffiti .world { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; }
.sc-graffiti .wall { position: absolute; left: 0; right: 0; top: 0; bottom: 14%; background-color: #7a3b2a;
  background-image:
    linear-gradient(rgba(0,0,0,.28) 2px, transparent 2px),
    linear-gradient(90deg, rgba(0,0,0,.28) 2px, transparent 2px),
    radial-gradient(ellipse 30% 40% at 18% 20%, rgba(255,200,150,.18), transparent 60%),
    radial-gradient(ellipse 30% 40% at 72% 20%, rgba(255,200,150,.14), transparent 60%),
    radial-gradient(rgba(0,0,0,.2) 1px, transparent 1.5px);
  background-size: 100% var(--bh), calc(var(--bh) * 2.7) var(--bh), 100% 100%, 100% 100%, 5px 5px; }
.sc-graffiti .wall::before { content: ''; position: absolute; inset: 0; background-image: linear-gradient(90deg, rgba(0,0,0,.28) 2px, transparent 2px);
  background-size: calc(var(--bh) * 2.7) calc(var(--bh) * 2); background-position: calc(var(--bh) * 1.35) var(--bh); mask: repeating-linear-gradient(transparent 0 var(--bh), #000 var(--bh) calc(var(--bh) * 2)); }
.sc-graffiti .wall::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 70%, rgba(0,0,0,.35)), radial-gradient(ellipse 9% 30% at 6% 70%, rgba(0,0,0,.25), transparent), radial-gradient(ellipse 11% 26% at 43% 30%, rgba(255,255,255,.04), transparent), radial-gradient(ellipse 14% 40% at 88% 60%, rgba(0,0,0,.2), transparent); }
.sc-graffiti .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 14%; background: linear-gradient(#141010, #070606); box-shadow: 0 -2px 0 #3a2a22; overflow: hidden; }
.sc-graffiti .ground i { position: absolute; border-radius: 50%; background: radial-gradient(ellipse, rgba(255,210,150,.18), rgba(120,140,170,.08) 50%, transparent 70%); }
.sc-graffiti .pipe { position: absolute; top: 0; bottom: 14%; width: 2.4vmin; background: linear-gradient(90deg, #2b2b2e, #7d7f84 40%, #3a3b3e); box-shadow: 1vmin 0 1.5vmin rgba(0,0,0,.45); z-index: 4; }
.sc-graffiti .pipe::before, .sc-graffiti .pipe::after { content: ''; position: absolute; left: -.5vmin; right: -.5vmin; height: 1.4vmin; background: #46474b; border-radius: 2px; }
.sc-graffiti .pipe::before { top: 22%; } .sc-graffiti .pipe::after { top: 64%; }
.sc-graffiti .lamp { position: absolute; top: 0; width: 12vmin; height: 3vmin; translate: -50% 0; background: linear-gradient(#2a2a2a, #111); border-radius: 0 0 50% 50% / 0 0 100% 100%; z-index: 6; }
.sc-graffiti .lamp::after { content: ''; position: absolute; left: 30%; right: 30%; bottom: -.6vmin; height: 1vmin; border-radius: 50%; background: #fff4cf; box-shadow: 0 0 2vmin 1vmin rgba(255,230,160,.8); }
.sc-graffiti .cone { position: absolute; top: 2vmin; width: 140vmin; height: 110%; translate: -50% 0; pointer-events: none; z-index: 1; mix-blend-mode: soft-light;
  background: radial-gradient(ellipse 30% 70% at 50% 0%, rgba(255,230,170,.9), rgba(255,230,170,.25) 50%, transparent 75%); filter: brightness(var(--glow, 1)); }
.sc-graffiti .vig { position: absolute; inset: 0; pointer-events: none; z-index: 9; background: radial-gradient(ellipse 80% 90% at 50% 35%, transparent 55%, rgba(0,0,0,.45)); }
.sc-graffiti .sweep { position: absolute; top: 0; bottom: 0; width: 30%; pointer-events: none; z-index: 8; background: linear-gradient(90deg, transparent, rgba(255,250,230,.14), transparent); mix-blend-mode: screen; opacity: 0; }
.sc-graffiti .flash { position: absolute; inset: 0; pointer-events: none; z-index: 8; background: #fff; opacity: 0; mix-blend-mode: overlay; }
.sc-graffiti .glass { z-index: 7; }
.sc-graffiti .piece { position: absolute; z-index: 2; --ghost: 1; transform-origin: 50% 50%; }
.sc-graffiti .piece .lw { color: var(--col); filter: blur(.35px); }
.sc-graffiti .piece .lw.wait { clip-path: inset(-30% 100% -30% -10%); opacity: 1; transform: none; filter: blur(.35px); }
.sc-graffiti .piece .lw.on { clip-path: inset(-30% -10% -30% -10%); transition: clip-path var(--wd, .3s) linear; }
.sc-graffiti .piece.tag .lw { text-shadow: 0 0 .05em var(--col), .03em .04em 0 rgba(0,0,0,.4); }
.sc-graffiti .piece.spray .lw { text-shadow: 0 0 .08em var(--col), 0 0 .3em color-mix(in srgb, var(--col) 40%, transparent); }
.sc-graffiti .piece.drip .lw { text-shadow: .03em .05em 0 rgba(0,0,0,.45); }
.sc-graffiti .piece.stencil .lw { color: var(--col); text-shadow: 0 0 .04em var(--col); filter: blur(.5px); letter-spacing: .04em; }
.sc-graffiti .piece.throw .lw { -webkit-text-stroke: .06em #111; paint-order: stroke fill; letter-spacing: .02em;
  text-shadow: .05em .05em 0 #111, .09em .09em 0 #111, .12em .12em 0 var(--col2), 0 0 .3em color-mix(in srgb, var(--col) 50%, transparent); }
.sc-graffiti .piece.paste { padding: .4em .5em; background: #efe7d2; box-shadow: .04em .08em .2em rgba(0,0,0,.5);
  background-image: linear-gradient(170deg, rgba(255,255,255,.4), transparent 40%), repeating-linear-gradient(95deg, rgba(0,0,0,.035) 0 1px, transparent 1px 6px); }
.sc-graffiti .piece.paste .lw { color: #141414; filter: none; }
.sc-graffiti .piece.paste .lw:nth-child(3n) { color: var(--col); }
.sc-graffiti .board { position: absolute; z-index: 1; background: var(--col); opacity: 0; filter: blur(14px); border-radius: 6px; }
.sc-graffiti .drp { position: absolute; width: var(--dw, 5px); border-radius: 0 0 4px 4px; background: var(--col); height: 0; opacity: .9; }
.sc-graffiti .drp::after { content: ''; position: absolute; bottom: -3px; left: -1px; right: -1px; height: 7px; border-radius: 50%; background: var(--col); }
.sc-graffiti .mist { position: absolute; width: 5px; height: 5px; border-radius: 50%; background: var(--col); filter: blur(1.5px); pointer-events: none; z-index: 2; }
.sc-graffiti .can { position: absolute; width: 4vmin; height: 10vmin; min-width: 26px; min-height: 64px; z-index: 6; pointer-events: none; transform-origin: 50% 0; transition: left .14s linear, top .14s linear, opacity .3s;
  background: linear-gradient(90deg, #555, #eee 38%, #9a9a9a 60%, #555); border-radius: 18% 18% 10% 10% / 10% 10% 5% 5%; box-shadow: 1vmin 1.6vmin 2vmin rgba(0,0,0,.55); }
.sc-graffiti .can::before { content: ''; position: absolute; left: 32%; top: -14%; width: 36%; height: 15%; background: linear-gradient(90deg, #111, #444, #111); border-radius: 30% 30% 0 0; }
.sc-graffiti .can::after { content: ''; position: absolute; left: 0; right: 0; top: 28%; height: 34%; background: var(--col); box-shadow: inset 0 0 0 2px rgba(0,0,0,.15); }
.sc-graffiti .spark { position: absolute; width: .5em; height: .5em; background: #fff; clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); filter: drop-shadow(0 0 .15em #fff); pointer-events: none; }
.sc-graffiti .buff { position: absolute; background: #6f3626; box-shadow: 0 0 10px #6f3626; pointer-events: none; z-index: 2; }
/* the shopfront */
.sc-graffiti .shop { position: absolute; z-index: 3; }
.sc-graffiti .shop .sign { position: absolute; left: -4%; right: -4%; display: grid; place-items: center; background: linear-gradient(#1b1d22, #0d0e11); border: .5vmin solid #2c2e33;
  font: 400 var(--sz, 5vmin) / 1 'Bebas Neue', sans-serif; letter-spacing: .14em; color: #ffd98a; text-shadow: 0 0 .25em rgba(255,190,90,.7); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.5); }
.sc-graffiti .shop .awning { position: absolute; left: -6%; right: -6%; background: repeating-linear-gradient(90deg, #b8242f 0 9%, #efe4cf 9% 18%);
  clip-path: polygon(0 0, 100% 0, 100% 70%, 97% 100%, 94% 70%, 91% 100%, 88% 70%, 85% 100%, 82% 70%, 79% 100%, 76% 70%, 73% 100%, 70% 70%, 67% 100%, 64% 70%, 61% 100%, 58% 70%, 55% 100%, 52% 70%, 49% 100%, 46% 70%, 43% 100%, 40% 70%, 37% 100%, 34% 70%, 31% 100%, 28% 70%, 25% 100%, 22% 70%, 19% 100%, 16% 70%, 13% 100%, 10% 70%, 7% 100%, 4% 70%, 0 100%);
  filter: brightness(.7); box-shadow: 0 1vmin 1vmin rgba(0,0,0,.4); }
.sc-graffiti .shop .awning::after { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(255,255,255,.15), rgba(0,0,0,.35)); }
.sc-graffiti .shop .frame { position: absolute; box-shadow: 0 0 0 1.4vmin #22201f, 0 0 0 1.7vmin #3b3735, 0 2vmin 3vmin 1.4vmin rgba(0,0,0,.55); overflow: hidden;
  background: radial-gradient(ellipse 70% 60% at 50% 40%, #6b4a2c, #2a1a10 60%, #120b07); }
.sc-graffiti .shop .frame::before { content: ''; position: absolute; left: 6%; right: 6%; top: 18%; bottom: 0;
  background: repeating-linear-gradient(transparent 0 22%, rgba(0,0,0,.55) 22% 25%), repeating-linear-gradient(90deg, rgba(255,220,160,.12) 0 3%, transparent 3% 7%, rgba(120,180,200,.1) 7% 9%, transparent 9% 13%); opacity: .8; }
.sc-graffiti .shop .open { position: absolute; right: 5%; bottom: 5%; opacity: .85; font: 400 calc(var(--sz, 5vmin) * .8) / 1 'Monoton', sans-serif; color: #ff5b8a; text-shadow: 0 0 .2em #ff2e6a, 0 0 .5em #ff2e6a; }
.sc-graffiti .shop .kick { position: absolute; left: -1.7vmin; right: -1.7vmin; background: linear-gradient(#2c2725, #171413); border-top: .6vmin solid #3b3735; }
.sc-graffiti .bottle { position: absolute; z-index: 3; width: 2.2vmin; height: 7vmin; min-width: 11px; min-height: 36px; translate: -50% -100%;
  background: linear-gradient(90deg, rgba(0,0,0,.35), transparent 35%, rgba(255,255,255,.35) 45%, transparent 60%), var(--bc); border-radius: 30% 30% 12% 12% / 12% 12% 6% 6%;
  clip-path: polygon(38% 0, 62% 0, 62% 28%, 100% 42%, 100% 100%, 0 100%, 0 42%, 38% 28%); opacity: .9; transition: opacity .2s; }
.sc-graffiti .crate { position: absolute; z-index: 3; translate: -50% -100%; background: repeating-linear-gradient(#5b4128 0 22%, #2a1c10 22% 26%); border: .4vmin solid #2a1c10; box-shadow: .8vmin .8vmin 1.4vmin rgba(0,0,0,.5); }
`);

export default function graffiti(root, ctx) {
  root.classList.add('sc-graffiti');
  useFonts('Sedgwick+Ave+Display', 'Rubik+Spray+Paint', 'Rubik+Wet+Paint', 'Stardos+Stencil:wght@700', 'Anton', 'Knewave', 'Unbounded:wght@800', 'Bebas+Neue', 'Monoton');
  Object.values(GLASS).forEach(([f, w, st]) => fontReady(f, `${st}${w}`));

  // the world is two screens wide: the wall, then the shopfront
  const world = el('div', 'world', root);
  const wall = el('div', 'wall', world);
  const ground = el('div', 'ground', world);
  for (let i = 0; i < 7; i++) Object.assign(el('i', null, ground).style, { left: rand(-3, 92) + '%', top: rand(20, 70) + '%', width: rand(6, 15) + '%', height: rand(20, 45) + '%' });
  const pipe = el('div', 'pipe', world);
  const lamps = [0, 1].map(() => [el('div', 'lamp', world), el('div', 'cone', world)]);
  const shop = el('div', 'shop', world);
  const sign = el('div', 'sign', shop, pick(SHOPS));
  const awning = el('div', 'awning', shop);
  const frame = el('div', 'frame', shop);
  const open = el('div', 'open', frame, 'open');
  const kick = el('div', 'kick', shop);
  const crate = el('div', 'crate', world);
  const can = el('div', 'can', world);
  can.style.opacity = 0;
  const c = canvas(root, 'glass');
  const sweep = el('div', 'sweep', root);
  const flash = el('div', 'flash', root);
  el('div', 'vig', root);

  const seq = sequencer();
  let pieces = [], cur = null, said = -1, t = 0, lastStyle = '', W = 1, H = 1, win = null, bottles = [], lineNo = 0;
  // camera: centre (in world px) and zoom; panel 0 = wall, 1 = shop
  const cam = { cx: 0, cy: 0, s: 1.05, tx: 0, ty: 0, panel: 0, wait: 0, chorus: false };
  // glass: the lettered pane in the window, shards in flight, cracks
  let pane = null, shards = [], sparkles = [], cracking = null, remnants = [];

  function layout() {
    W = root.clientWidth; H = root.clientHeight;
    const tall = W < H;
    Object.assign(world.style, { width: W * 2 + 'px', height: H + 'px' });
    wall.style.setProperty('--bh', Math.round(clamp(H * 0.055, 22, 48)) + 'px');
    pipe.style.left = W * (tall ? 0.97 : 0.95) + 'px';
    lamps[0][0].style.left = lamps[0][1].style.left = W * (tall ? 0.5 : 0.36) + 'px';
    lamps[1][0].style.left = lamps[1][1].style.left = W * 1.5 + 'px';
    win = tall ? { x: W * 1.1, y: H * 0.27, w: W * 0.8, h: H * 0.36 } : { x: W * 1.17, y: H * 0.25, w: W * 0.66, h: H * 0.45 };
    const gy = H * 0.86;
    const sz = Math.min(win.w * 0.09, H * 0.06);
    shop.style.setProperty('--sz', sz + 'px');
    Object.assign(shop.style, { left: win.x + 'px', top: '0px', width: win.w + 'px', height: gy + 'px' });
    Object.assign(sign.style, { top: win.y - H * 0.19 + 'px', height: H * 0.08 + 'px' });
    Object.assign(awning.style, { top: win.y - H * 0.11 + 'px', height: H * 0.08 + 'px' });
    Object.assign(frame.style, { left: 0, top: win.y + 'px', width: win.w + 'px', height: win.h + 'px' });
    Object.assign(kick.style, { top: win.y + win.h + H * 0.017 + 'px', bottom: 0 });
    // bottles: a row on the ground by the wall, a few on the crate by the shop
    bottles.forEach((b) => b.el.remove());
    const spots = [[0.07, gy + H * 0.04], [0.1, gy + H * 0.05], [0.13, gy + H * 0.035], [0.84, gy + H * 0.045], [0.88, gy + H * 0.05]];
    const cw = Math.max(40, H * 0.11);
    Object.assign(crate.style, { left: W * 1.06 + 'px', top: gy + H * 0.06 + 'px', width: cw + 'px', height: cw * 0.8 + 'px' });
    spots.push([1.06, gy + H * 0.06 - cw * 0.8], [1.06 + cw / W * 0.3, gy + H * 0.06 - cw * 0.8]);
    bottles = spots.map(([x, y]) => {
      const b = el('div', 'bottle', world);
      b.style.setProperty('--bc', pick(['#2f7a3a', '#7a4a17', '#3a6d7a', '#5d7a2f']));
      Object.assign(b.style, { left: W * x + 'px', top: y + 'px' });
      return { el: b, x: W * x, y, broken: false };
    });
    if (pane) placePane(pane);
    cam.cx = cam.panel ? W * 1.5 : W * 0.5; cam.cy = H / 2;
    applyCam();
  }

  function applyCam() {
    const s = cam.s;
    const half = W / (2 * s), halfY = H / (2 * s);
    cam.cx = clamp(cam.cx, half, W * 2 - half);
    cam.cy = clamp(cam.cy, halfY, H - halfY);
    cam.tx = W / 2 - s * cam.cx; cam.ty = H / 2 - s * cam.cy;
    world.style.transform = `translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
  }
  // a screen rect (from getBoundingClientRect) in world px
  function toWorld(r) {
    const rr = root.getBoundingClientRect();
    return { x: (r.left - rr.left - cam.tx) / cam.s, y: (r.top - rr.top - cam.ty) / cam.s, w: r.width / cam.s, h: r.height / cam.s };
  }

  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(root);

  // ---------- the wall ----------
  function buff(p) {
    if (!p.isConnected) return;
    const b = el('div', 'buff', null);
    p.after(b);
    Object.assign(b.style, { left: p.offsetLeft - 16 + 'px', top: p.offsetTop - 16 + 'px', width: p.offsetWidth + 32 + 'px', height: p.offsetHeight + 32 + 'px', rotate: p.style.rotate });
    anim(b, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: still.matches ? 1 : 700, easing: 'ease-in-out' }).finished.then(() => {
      p.remove();
      out(b, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 1600, delay: 300 });
    }, () => {});
  }

  function spot(w, h) {
    const taken = pieces.filter((p) => p.isConnected && p.classList.contains('piece')).map((p) => ({ x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight }));
    let best = null, bestScore = -Infinity;
    const wallH = H * 0.86;
    for (let i = 0; i < 30; i++) {
      const x = rand(W * 0.07, Math.max(W * 0.07, W * 0.92 - w));
      const y = rand(H * 0.08, Math.max(H * 0.08, wallH - h - H * 0.04));
      const ov = taken.slice(-2).reduce((a, r) => a + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
      const sc = -ov + rand(0, 30);
      if (sc > bestScore) { bestScore = sc; best = { x, y }; }
    }
    return best;
  }

  function fadeOld() {
    pieces = pieces.filter((p) => p.isConnected);
    pieces.forEach((p, i) => {
      p.style.transition = 'opacity .6s, filter .6s';
      if (p.classList.contains('board')) { p.getAnimations().forEach((x) => x.cancel()); p.style.opacity = '.06'; return; }
      p.style.filter = 'saturate(.55) brightness(.75)';
      const paste = p.classList.contains('paste');
      p.style.opacity = paste ? (i >= pieces.length - 2 ? '.16' : '.08') : i >= pieces.length - 2 ? '.4' : '.2';
    });
    while (pieces.length > 5) buff(pieces.shift());
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1; lineNo++;
    cur = null;
    // whatever's on the window goes when the next line comes
    if (pane) smashPane(line.isChorus);
    if (lineNo % 5 === 0) bottles.forEach((b) => { if (b.broken) { b.broken = false; b.el.style.opacity = ''; } });
    cam.chorus = !!line.isChorus;
    if (line.isGap) { fadeOld(); go(0); burstSweep(); return; }
    const glass = line.isChorus ? chance(0.4) : chance(0.24);
    if (glass) return glassLine(line, alive);
    fadeOld();
    go(0, pane || cracking ? 0.5 : 0);
    const big = !!line.isChorus;
    const style = big ? 'throw' : pick(['tag', 'spray', 'drip', 'stencil', 'paste', 'spray', 'tag'].filter((s) => s !== lastStyle));
    lastStyle = style;
    const S = STYLES[style];
    await fontReady(S.fam, S.w);
    if (!alive()) return;
    const col = pick(COLORS);
    const words = S.upper ? line.words.map((w) => w.toUpperCase()) : line.words;
    const tall = W < H;
    const maxW = W * (tall ? 0.82 : big ? 0.8 : style === 'paste' ? rand(0.36, 0.5) : rand(0.46, 0.66));
    const maxH = H * (big ? 0.44 : 0.3);
    const { size, rows } = fitRows(words.join(' '), { family: S.fam, weight: S.w, maxWidth: maxW * (style === 'paste' ? 0.85 : 1), maxHeight: maxH, maxSize: H * (big ? 0.2 : 0.14), lineHeight: S.lh });
    const hgt = rows.length * size * S.lh + (style === 'paste' ? size * 0.8 : 0);
    const pos = big ? { x: (W - maxW) / 2, y: H * 0.22 } : spot(maxW, hgt);
    const p = el('div', 'piece kk-lyric ' + style, world);
    Object.assign(p.style, { left: pos.x + 'px', top: pos.y + 'px', width: maxW + 'px', height: hgt * 1.1 + 'px', font: `${S.w} ${size}px / ${S.lh} ${S.fam}`, overflow: 'visible', alignContent: 'center' });
    p.style.setProperty('--col', col);
    p.style.setProperty('--col2', pick(COLORS.filter((x) => x !== col)));
    p.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'center', 'flex-end']));
    p.style.rotate = (big ? rand(-4, 4) : style === 'paste' ? rand(-3, 3) : rand(-9, 7)).toFixed(1) + 'deg';
    const spans = words.map((w, i) => {
      const kw = line.kw?.[i];
      const s = el('span', 'lw wait' + (kw ? ` kw kw-${kw}` : ''), p, w);
      if (i < words.length - 1) s.style.marginRight = style === 'tag' ? '0.2em' : '0.3em';
      return s;
    });
    let f = size;
    for (let i = 0; i < 12 && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2); i++) { f *= 0.92; p.style.fontSize = f + 'px'; }
    pieces.push(p);
    cur = { line, p, spans, style, col, lit: -1, size: f };
    if (style === 'paste') {
      if (!still.matches) anim(p, [{ transform: 'scale(1.15) rotate(4deg)', opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out', fill: 'none' });
    } else if (style === 'stencil') {
      const b = el('div', 'board', world);
      Object.assign(b.style, { left: pos.x - maxW * 0.03 + 'px', top: pos.y - hgt * 0.1 + 'px', width: maxW * 1.06 + 'px', height: hgt * 1.3 + 'px', rotate: p.style.rotate });
      b.style.setProperty('--col', col);
      anim(b, [{ opacity: 0 }, { opacity: 0.16 }], { duration: 900 });
      pieces.push(b);
    }
    can.style.setProperty('--col', col);
    if (style !== 'paste') can.style.opacity = 1;
    await walk(line, alive);
  }

  // lines without word timings: light the words at an even pace
  async function walk(line, alive) {
    if (!line.wordTimes?.length) {
      const n = line.words.length;
      const per = clamp((line.duration * 0.55) / Math.max(1, n), 90, 500);
      for (let i = 0; i < n; i++) { if (!alive()) return; while (paused && alive()) await sleep(100); reveal(i, per); await sleep(per); }
    } else if (said >= 0) reveal(said, 120);
  }

  function reveal(i, ms) {
    if (!cur || i <= cur.lit) return;
    if (cur.glass) {
      cur.lit = i;
      if (pane === cur.pane) { pane.lit = i; render(pane); }
      return;
    }
    for (let k = cur.lit + 1; k <= i && k < cur.spans.length; k++) {
      const s = cur.spans[k];
      s.style.setProperty('--wd', clamp(ms, 80, 520) + 'ms');
      s.classList.remove('wait');
      s.classList.add('on');
      const r = toWorld(s.getBoundingClientRect());
      if (cur.style !== 'paste') {
        can.style.left = r.x + r.w + 'px';
        can.style.top = r.y + r.h * 0.1 + 'px';
        can.style.transform = `rotate(${rand(14, 26)}deg)`;
        mist(r.x, r.y, r.w, r.h, cur.col);
      }
      if ((cur.style === 'drip' || cur.style === 'spray' || cur.style === 'throw') && chance(cur.style === 'drip' ? 0.9 : 0.5)) drips(s, cur);
    }
    cur.lit = i;
    if (i >= cur.spans.length - 1) {
      const hold = cur;
      setTimeout(() => {
        if (cur === hold) can.style.opacity = 0;
        if (hold.style === 'throw') sparks(hold.p);
      }, ms + 150);
    }
  }

  function mist(x, y, w, h, col) {
    if (still.matches) return;
    for (let k = 0; k < 10; k++) {
      const m = el('div', 'mist', world);
      m.style.setProperty('--col', col);
      const o = rand(0.15, 0.5);
      Object.assign(m.style, { left: x + rand(-10, w + 10) + 'px', top: y + rand(-h * 0.2, h * 1.1) + 'px', opacity: o });
      out(m, [{ opacity: o }, { opacity: 0 }], { duration: rand(500, 1400), delay: rand(0, 200) });
    }
  }

  function drips(span, cc) {
    if (still.matches) return;
    const n = Math.round(rand(1, 3));
    span.style.position = 'relative';
    for (let i = 0; i < n; i++) {
      const d = el('div', 'drp', span);
      d.style.position = 'absolute';
      d.style.left = rand(8, 92) + '%';
      d.style.top = rand(55, 85) + '%';
      d.style.setProperty('--dw', rand(2.5, 6) + 'px');
      d.style.setProperty('--col', cc.col);
      anim(d, [{ height: '0px' }, { height: rand(12, cc.size * 1.2) + 'px' }], { duration: rand(1500, 5000), delay: rand(100, 900), easing: 'cubic-bezier(.2,.6,.4,1)' });
    }
  }

  function sparks(p) {
    if (still.matches || !p.isConnected) return;
    for (let i = 0; i < 6; i++) {
      const sp = el('div', 'spark', p);
      Object.assign(sp.style, { position: 'absolute', left: rand(-4, 100) + '%', top: rand(-15, 95) + '%' });
      anim(sp, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.3) rotate(90deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0) rotate(180deg)', opacity: 0 }], { duration: 900, delay: i * 160, iterations: 2 });
    }
  }

  // a car goes by at the end of the alley: headlights sweep the wall
  function burstSweep() {
    if (still.matches) return;
    const dir = pick([1, -1]);
    anim(sweep, [{ left: dir > 0 ? '-30%' : '100%', opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { left: dir > 0 ? '100%' : '-30%', opacity: 0 }], { duration: 1800, easing: 'ease-in-out' });
  }

  // camera to a panel, after an optional wait (seconds of scene time)
  function go(panel, wait = 0) { cam.panel = panel; cam.wait = wait; }

  // ---------- the shop window ----------
  async function glassLine(line, alive) {
    can.style.opacity = 0;
    const kind = line.isChorus ? 'neon' : chance(0.6) ? 'gild' : 'etch';
    const [fam, wt, sty] = GLASS[kind];
    await Promise.race([document.fonts.load(`${sty}${wt} 40px ${fam}`).catch(() => {}), sleep(1500)]);
    if (!alive()) return;
    go(1, cracking ? 0.35 : 0);
    sign.textContent = lineNo % 3 === 0 ? pick(SHOPS) : sign.textContent;
    pane = makePane(line, kind, fam, wt, sty);
    pane.born = t + (cam.panel === 1 && Math.abs(cam.cx - W * 1.5) < W * 0.1 ? 0.15 : 0.9);
    remnants = [];
    cur = { line, glass: true, pane, lit: -1 };
    await walk(line, alive);
  }

  function placePane(p) { p.x = win.x; p.y = win.y; }

  function makePane(line, kind, fam, wt, sty) {
    const w = win.w, h = win.h;
    const cv = document.createElement('canvas');
    cv.width = w * c.dpr; cv.height = h * c.dpr;
    const words = [];
    const upper = kind === 'gild' ? line.words : line.words.map((x) => x.toUpperCase());
    const { size, rows } = fitRows(upper.join(' '), { family: fam, weight: wt, maxWidth: w * 0.82, maxHeight: h * 0.7, maxSize: h * 0.3, lineHeight: 1.08 });
    const g = cv.getContext('2d');
    g.font = `${sty}${wt} ${size}px ${fam}`;
    const sp = g.measureText(' ').width;
    const align = kind === 'neon' ? 'center' : pick(['center', 'left', 'center']);
    const y0 = h / 2 - ((rows.length - 1) * size * 1.08) / 2 + (kind === 'gild' ? h * 0.03 : 0);
    let wi = 0;
    rows.forEach((r, ri) => {
      const parts = r.split(' ').filter(Boolean);
      const rw = parts.reduce((a, q) => a + g.measureText(q).width, 0) + sp * (parts.length - 1);
      let x = align === 'left' ? w * 0.09 : (w - rw) / 2;
      parts.forEach((q) => { const pw = g.measureText(q).width; words.push({ text: q, x, y: y0 + ri * size * 1.08, w: pw, kw: line.kw?.[wi] }); x += pw + sp; wi++; });
    });
    let hero = words.findIndex((x) => x.kw);
    if (hero < 0 && words.length >= 3) hero = words.reduce((b, x, i) => (x.text.length > words[b].text.length ? i : b), 0);
    if (hero >= 0) words[hero].hero = true;
    words.size = size;
    const p = { img: cv, w, h, x: 0, y: 0, line, kind, fam, wt, sty, words, lit: -1, hits: [], born: t, tint: kind === 'etch' ? [170, 210, 230] : [210, 225, 235] };
    placePane(p);
    render(p);
    return p;
  }

  function render(p) {
    const g = p.img.getContext('2d'), w = p.w, h = p.h, [r, gg, b] = p.tint;
    g.setTransform(c.dpr, 0, 0, c.dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, `rgba(${r},${gg},${b},.16)`);
    grad.addColorStop(0.5, `rgba(${r},${gg},${b},.04)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},.13)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    // reflections of the lamp and the street
    g.fillStyle = 'rgba(255,255,255,.07)';
    g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.22, 0); g.lineTo(w * 0.05, h); g.lineTo(0, h); g.lineTo(0, h * 0.6); g.fill();
    g.beginPath(); g.moveTo(w * 0.3, 0); g.lineTo(w * 0.34, 0); g.lineTo(w * 0.17, h); g.lineTo(w * 0.13, h); g.fill();
    const size = p.words.size;
    const acc = `rgb(${ctx.accent})`;
    g.textBaseline = 'middle';
    if (p.kind === 'gild') {
      // a painted rule under the lettering, like an old shopfront
      g.strokeStyle = 'rgba(226,177,74,.55)'; g.lineWidth = Math.max(1.5, size * 0.04);
      const yy = p.words[p.words.length - 1].y + size * 0.62;
      g.beginPath(); g.moveTo(w * 0.2, yy); g.lineTo(w * 0.8, yy); g.stroke();
    }
    p.words.forEach((wd, i) => {
      const on = i <= p.lit;
      g.font = `${p.sty}${p.wt} ${size}px ${p.fam}`;
      g.globalAlpha = on ? 1 : 0.13;
      if (p.kind === 'gild') {
        g.lineWidth = Math.max(2, size * 0.08); g.strokeStyle = 'rgba(20,12,4,.9)'; g.lineJoin = 'round';
        g.strokeText(wd.text, wd.x, wd.y);
        const gl = g.createLinearGradient(0, wd.y - size / 2, 0, wd.y + size / 2);
        gl.addColorStop(0, '#fff2b8'); gl.addColorStop(0.45, wd.hero ? acc : '#e2b14a'); gl.addColorStop(0.55, '#a8741c'); gl.addColorStop(1, '#f2cf72');
        g.fillStyle = gl;
        g.fillText(wd.text, wd.x, wd.y);
      } else if (p.kind === 'neon') {
        g.shadowColor = wd.hero ? '#fff' : acc; g.shadowBlur = size * 0.35;
        g.fillStyle = wd.hero ? acc : 'rgba(255,250,245,.96)';
        g.fillText(wd.text, wd.x, wd.y);
        g.shadowBlur = size * 0.12; g.fillText(wd.text, wd.x, wd.y);
        g.shadowBlur = 0;
      } else {
        g.shadowColor = wd.hero ? acc : `rgba(${r},${gg},${b},.9)`;
        g.shadowBlur = size * 0.2;
        g.fillStyle = wd.hero ? acc : 'rgba(238,248,255,.9)';
        g.fillText(wd.text, wd.x, wd.y);
        g.shadowBlur = 0;
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillText(wd.text, wd.x - 1, wd.y - 1);
      }
      g.globalAlpha = 1;
    });
    // cracks from loud words
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1;
    p.hits.forEach((hit) => {
      hit.rays.forEach(([a, len]) => { g.beginPath(); g.moveTo(hit.x, hit.y); g.lineTo(hit.x + Math.cos(a) * len, hit.y + Math.sin(a) * len); g.stroke(); });
      g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(hit.x, hit.y, 2.5, 0, Math.PI * 2); g.fill();
      [0.3].forEach((f) => { g.beginPath(); hit.rays.forEach(([a, len], i) => { const x = hit.x + Math.cos(a) * len * f, y = hit.y + Math.sin(a) * len * f; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.stroke(); });
    });
  }

  function hitPane() {
    if (!pane || pane.hits.length >= 3 || t < pane.born) return;
    // knocks land near the edges of the glass, clear of the lettering
    const R = Math.min(pane.w, pane.h) * rand(0.12, 0.2);
    const edge = pick([[rand(0.06, 0.94), rand(0.06, 0.14)], [rand(0.06, 0.94), rand(0.86, 0.94)], [rand(0.04, 0.1), rand(0.1, 0.9)], [rand(0.9, 0.96), rand(0.1, 0.9)]]);
    pane.hits.push({ x: pane.w * edge[0], y: pane.h * edge[1], rays: Array.from({ length: 8 }, (_, i) => [((i + rand(-0.3, 0.3)) / 8) * Math.PI * 2, R * rand(0.6, 1.3)]) });
    render(pane);
    kick2();
  }

  function smashPane(chorus) {
    const p = pane; pane = null;
    if (!p || t < p.born) return;
    if (still.matches) return;
    const ix = p.hits[0]?.x ?? rand(p.w * 0.25, p.w * 0.75), iy = p.hits[0]?.y ?? rand(p.h * 0.3, p.h * 0.7);
    const nRays = chorus ? 18 : 13;
    const rays = Array.from({ length: nRays }, (_, i) => ((i + rand(-0.35, 0.35)) / nRays) * Math.PI * 2).sort((a, b) => a - b);
    const maxR = Math.hypot(p.w, p.h);
    const rings = [rand(0.05, 0.08), rand(0.13, 0.18), rand(0.26, 0.33), rand(0.45, 0.55), 1.2].map((f) => f * maxR);
    cracking = { p, rays, rings, t0: t, ix, iy, chorus };
  }

  function explode(k) {
    const { p, rays, rings, ix, iy, chorus } = k;
    const slow = chorus ? 0.5 : 1;
    remnants = [];
    for (let r = 0; r < rings.length; r++) {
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
        // a few edge pieces stay stuck in the frame
        if (r === rings.length - 1 && chance(0.35)) { remnants.push(pts.map(([x, y]) => [clamp(x, 0, p.w), clamp(y, 0, p.h)])); continue; }
        const dir = Math.atan2(cy - iy, cx - ix);
        const dist = Math.hypot(cx - ix, cy - iy) / maxLen(p);
        const power = rand(160, 700) * (1 - dist * 0.6);
        shards.push({
          pts: pts.map(([x, y]) => [x - cx, y - cy]), ox: cx, oy: cy, img: p.img, pw: p.w, ph: p.h,
          x: p.x + cx, y: p.y + cy,
          vx: Math.cos(dir) * power * slow * 0.7, vy: (Math.sin(dir) * power * 0.6 - rand(0, 160)) * slow,
          rot: 0, vr: rand(-6, 6) * slow, vz: rand(0.6, 1.4), life: 0, slow,
        });
      }
    }
    for (let i = 0; i < (chorus ? 60 : 30); i++) sparkles.push({ x: p.x + ix, y: p.y + iy, vx: rand(-600, 600) * slow, vy: rand(-600, 200) * slow, life: 0, max: rand(0.4, 1.2) });
    flashHit(0.5);
  }
  const maxLen = (p) => Math.hypot(p.w, p.h);

  // a bottle by the wall goes pop
  function smashBottle() {
    if (cam.panel === 1 && pane) return hitPane();
    const lo = cam.panel ? W : 0, hi = lo + W;
    const pool = bottles.filter((b) => !b.broken && b.x > lo && b.x < hi);
    if (!pool.length) return;
    const b = pick(pool);
    b.broken = true;
    b.el.style.opacity = 0;
    if (still.matches) return;
    const col = getComputedStyle(b.el).getPropertyValue('--bc') || '#2f7a3a';
    const bh = b.el.offsetHeight;
    for (let i = 0; i < 14; i++) {
      const s = rand(3, 9);
      shards.push({ pts: [[-s, -s * 0.4], [s * rand(0.3, 1), -s], [s * 0.6, s * rand(0.4, 1)], [-s * 0.5, s * 0.6]], fill: col, x: b.x + rand(-6, 6), y: b.y - bh * rand(0.2, 0.8),
        vx: rand(-420, 420), vy: rand(-620, -150), rot: 0, vr: rand(-12, 12), vz: rand(0.6, 1.4), life: 0, slow: 1 });
    }
    for (let i = 0; i < 16; i++) sparkles.push({ x: b.x, y: b.y - bh * 0.5, vx: rand(-400, 400), vy: rand(-500, 100), life: 0, max: rand(0.3, 0.8) });
    kick2();
  }

  let shakeT = 0;
  function kick2() { shakeT = 0.25; }
  function flashHit(o) { if (!still.matches) anim(flash, [{ opacity: o }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }); }

  let paused = false;
  function draw(dt) {
    const g = c.g;
    g.setTransform(c.dpr, 0, 0, c.dpr, 0, 0);
    g.clearRect(0, 0, c.w, c.h);
    g.setTransform(c.dpr * cam.s, 0, 0, c.dpr * cam.s, c.dpr * cam.tx, c.dpr * cam.ty);
    const floor = H * 0.9;
    // glass stuck in the frame after a break
    if (remnants.length && !pane) {
      g.save(); g.translate(win.x, win.y);
      remnants.forEach((pts) => {
        g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
        g.fillStyle = 'rgba(200,225,240,.14)'; g.fill();
        g.strokeStyle = 'rgba(235,248,255,.7)'; g.lineWidth = 1; g.stroke();
      });
      g.restore();
    }
    if (cracking) {
      const k = cracking, p = k.p;
      const prog = (t - k.t0) / (k.chorus ? 0.42 : 0.22);
      g.drawImage(p.img, p.x, p.y, p.w, p.h);
      g.save(); g.translate(p.x, p.y);
      g.beginPath(); g.rect(0, 0, p.w, p.h); g.clip();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.3; g.shadowColor = '#bfe4ff'; g.shadowBlur = 6;
      const reach = Math.min(1, prog) * k.rings[k.rings.length - 2] * 1.4;
      for (const a of k.rays) { g.beginPath(); g.moveTo(k.ix, k.iy); g.lineTo(k.ix + Math.cos(a) * reach, k.iy + Math.sin(a) * reach); g.stroke(); }
      k.rings.slice(0, -1).forEach((r) => {
        if (r > reach) return;
        g.beginPath();
        k.rays.forEach((a, i) => { const x = k.ix + Math.cos(a) * r, y = k.iy + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.closePath(); g.stroke();
      });
      g.restore();
      if (prog >= 1.15) { explode(k); cracking = null; }
    }
    if (pane && t >= pane.born) {
      const a = clamp((t - pane.born) / 0.5, 0, 1);
      g.save();
      g.globalAlpha = a;
      // a new pane slides into the frame from the side
      const ox = still.matches ? 0 : (1 - (1 - Math.pow(1 - a, 3))) * pane.w * 0.15;
      g.beginPath(); g.rect(win.x, win.y, win.w, win.h); g.clip();
      g.drawImage(pane.img, pane.x + ox, pane.y, pane.w, pane.h);
      const sx = (((t - pane.born) * 0.35) % 2.4 - 0.7) * pane.w;
      const sg = g.createLinearGradient(pane.x + sx - pane.w * 0.15, 0, pane.x + sx + pane.w * 0.15, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.1)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(pane.x, pane.y, pane.w, pane.h);
      g.restore();
    }
    for (const s of shards) {
      s.life += dt;
      s.vy += 1600 * dt * s.slow * s.slow;
      s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt;
      if (s.y > floor && s.vy > 0) { s.y = floor + rand(0, H * 0.06); s.vy *= -0.2; s.vx *= 0.4; s.vr *= 0.3; }
      g.save();
      g.translate(s.x, s.y); g.rotate(s.rot);
      g.scale(1, Math.cos(s.life * 4 * s.vz) * 0.4 + 0.6);
      g.beginPath(); s.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
      const fade = clamp(2.6 - s.life * 0.7, 0, 1);
      if (s.img) { g.save(); g.clip(); g.globalAlpha = fade; g.drawImage(s.img, -s.ox, -s.oy, s.pw, s.ph); g.restore(); }
      else { g.globalAlpha = fade * 0.85; g.fillStyle = s.fill; g.fill(); }
      g.globalAlpha = fade * (0.5 + 0.5 * Math.abs(Math.sin(s.life * 6 + s.x)));
      g.strokeStyle = 'rgba(230,245,255,.9)'; g.lineWidth = 1; g.stroke();
      g.restore();
    }
    shards = shards.filter((s) => s.life < 3.6);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const p of sparkles) {
      p.life += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      g.fillStyle = `rgba(220,240,255,${clamp(1 - p.life / p.max, 0, 1)})`;
      g.fillRect(p.x, p.y, 2, 2);
    }
    g.restore();
    sparkles = sparkles.filter((p) => p.life < p.max);
  }

  function clearAll() {
    pieces.splice(0).forEach((p) => p.remove());
    world.querySelectorAll('.buff, .mist').forEach((x) => x.remove());
    cur = null; pane = null; cracking = null; shards = []; sparkles = []; remnants = [];
    bottles.forEach((b) => { b.broken = false; b.el.style.opacity = ''; });
    go(0);
  }

  return {
    meta: 'light',
    onTick({ dt, beat }) {
      t += dt;
      const flick = !paused && Math.random() < 0.004 ? 0.55 : 1;
      lamps.forEach(([, cone]) => cone.style.setProperty('--glow', ((0.8 + (beat?.energy || 0) * 0.3) * flick).toFixed(3)));
      if (!paused) open.style.opacity = Math.random() < 0.01 ? 0.3 : 1;
      // camera
      if (cam.wait > 0) cam.wait -= dt;
      else {
        const tx = cam.panel ? W * 1.5 : W * 0.5;
        const drift = still.matches ? 0 : Math.sin(t * 0.09) * W * 0.012;
        const ts = still.matches ? 1.04 : (cam.chorus ? 1.09 : 1.05) + Math.sin(t * 0.13) * 0.008;
        const k = still.matches ? 1 : Math.min(1, dt * 2.4);
        cam.cx += (tx + drift - cam.cx) * k;
        cam.s += (ts - cam.s) * Math.min(1, dt * 1.5);
        cam.cy = H / 2 + (still.matches ? 0 : Math.sin(t * 0.07) * H * 0.008);
      }
      let jx = 0, jy = 0;
      if (shakeT > 0 && dt > 0) { shakeT -= dt; jx = rand(-5, 5) * shakeT * 4; jy = rand(-4, 4) * shakeT * 4; }
      applyCam();
      if (jx || jy) world.style.transform += ` translate(${jx.toFixed(1)}px, ${jy.toFixed(1)}px)`;
      draw(dt);
    },
    onBeat(b) { if (b.bar === 0 && cur && !cur.glass && can.style.opacity === '1' && !still.matches) anim(can, [{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 160, fill: 'none' }); },
    onWord({ index, line }) {
      said = index;
      const next = line?.wordTimes?.[index + 1], now = line?.wordTimes?.[index];
      reveal(index, next && now ? (next - now) * 0.8 : 280);
      if (LOUD.has(line?.kw?.[index])) smashBottle();
    },
    onPause(p) { paused = p; root.getAnimations({ subtree: true }).forEach((a) => (p ? a.pause() : a.play())); },
    onTrack() { clearAll(); sign.textContent = pick(SHOPS); },
    onReset() { clearAll(); },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); c.destroy(); },
  };
}
