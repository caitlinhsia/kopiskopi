// Hi-Fi: a record player sitting on top of a stereo unit on the sideboard.
// Each lyric is pressed into a groove ring on the record; the ring turns under
// the needle and the letters light up as the needle "plays" them, and the arm
// tracks inward over the song. Below it, the graphic equalizer's LED bars
// dance between two swinging VU needles, and the deck's VFD scrolls the line.
// The words move between the two: some lines are set big in the liner notes
// beside the stack, others are spelt out word by word in bright segments
// across the equalizer bars while the notes go quiet. The chorus does both,
// with the bars running peak-red.
import { el, css, svg, anim, rand, pick, chance, measure, fontReady, useFonts, clamp, sequencer, lyric, canvas, noise } from './lib.js';
import { artCycler, artFrame } from './art.js';

css('turntable', `
.sc-turntable { background:
  radial-gradient(ellipse at 30% 20%, rgba(255,220,170,.22), transparent 55%),
  repeating-linear-gradient(92deg, rgba(0,0,0,.08) 0 3px, transparent 3px 11px),
  linear-gradient(160deg, #5a3a22, #3a2414 60%, #24150b);
  display: flex; align-items: center; justify-content: center; gap: 4vw; padding: 4vh 5vw 12vh; }
/* the room: a plaster wall with a lamp on it above the wooden sideboard */
.sc-turntable::before { content: ''; position: absolute; inset: 0 0 38% 0; pointer-events: none;
  background: radial-gradient(ellipse 50% 70% at 78% 0%, rgba(255,214,150,.28), transparent 70%), linear-gradient(#2b2019, #1f1712);
  box-shadow: 0 1px 0 rgba(255,220,170,.16), 0 18px 40px rgba(0,0,0,.45); }
.sc-turntable.tall::before { inset: 0 0 52% 0; }
.sc-turntable .mote { position: absolute; width: 2px; height: 2px; border-radius: 50%; background: rgba(255,236,200,.75); pointer-events: none; animation: tt-mote linear infinite; }
@keyframes tt-mote { 0% { transform: translate(0,0); opacity: 0; } 15% { opacity: .9; } 85% { opacity: .6; } 100% { transform: translate(var(--mx), var(--my)); opacity: 0; } }
.sc-turntable .rig { position: relative; flex: none; }
.sc-turntable .sleeve { position: absolute; width: 58%; aspect-ratio: 1; left: -13%; top: -11%; rotate: -7deg; z-index: 0; overflow: hidden; border-radius: 2px;
  background: #1a1410; box-shadow: 0 30px 50px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.08); transition: rotate .9s cubic-bezier(.2,.8,.2,1), translate .9s cubic-bezier(.2,.8,.2,1); }
.sc-turntable .sleeve::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(115deg, rgba(255,255,255,.14), transparent 40%), linear-gradient(transparent 70%, rgba(0,0,0,.35)); }
.sc-turntable.tall .sleeve { width: 46%; left: -6%; top: -14%; }
.sc-turntable .rig .deck { z-index: 1; }
.sc-turntable .liner .txt.f-caps .lw { letter-spacing: .02em; }
.sc-turntable .liner .txt.f-mono { text-shadow: none; }
.sc-turntable .liner .side b { display: inline; margin-right: .6em; color: #ffd38a; font-weight: 500; }
.sc-turntable.tall { flex-direction: column; gap: 3vh; padding: 9vh 5vw 12vh; }
.sc-turntable .deck { position: relative; flex: none; width: var(--dw); aspect-ratio: 1.12; border-radius: 22px;
  background: linear-gradient(145deg, #2a1a10, #1a0f08); padding: 2.2%;
  box-shadow: 0 50px 90px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.12); }
.sc-turntable .plate { position: relative; width: 100%; height: 100%; border-radius: 14px;
  background: repeating-linear-gradient(90deg, #b9b6b0 0 1px, #c9c6c0 1px 3px), #c3c0ba;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.3), inset 0 10px 30px rgba(255,255,255,.3); overflow: hidden; }
.sc-turntable svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-turntable .lyr { font-family: 'Playfair Display', serif; font-style: italic; font-weight: 700; }
.sc-turntable .lyr tspan { fill: #5d4e40; transition: fill .15s; }
.sc-turntable .lyr tspan.on { fill: #fff3dc; }
.sc-turntable .lyr.chorus tspan.on { fill: var(--accent); filter: brightness(1.8); }
.sc-turntable .btn33 { font: 700 15px 'DM Mono', monospace; fill: #333; }
.sc-turntable .speck { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: rgba(255,240,210,.7);
  animation: tt-speck linear infinite; pointer-events: none; }
@keyframes tt-speck { from { transform: translate(0,0); opacity: 0; } 20% { opacity: .8; } to { transform: translate(60px,-220px); opacity: 0; } }
.sc-turntable .liner { position: relative; flex: 1; align-self: stretch; min-width: 0; display: flex; flex-direction: column; justify-content: center; color: #f6e6c8; }
.sc-turntable.tall .liner { flex: 1; width: 100%; }
.sc-turntable .liner .side { font: 500 clamp(10px, 1.5vmin, 14px) / 1 'DM Mono', monospace; letter-spacing: .2em; text-transform: uppercase; color: rgba(246,230,200,.55); padding-bottom: 1.6em; border-bottom: 1px solid rgba(246,230,200,.2); margin-bottom: 1.4em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-turntable .liner .txt { flex: 1; max-height: 70%; --ljust: flex-start; --lalign: left; --ghost: .22; text-shadow: 0 2px 18px rgba(0,0,0,.45); }
.sc-turntable.tall .liner .txt { --ljust: center; --lalign: center; max-height: none; }
.sc-turntable .liner .txt.chorus .lw:not(.wait) { color: #ffd38a; }
.sc-turntable .notefly { font: 700 30px serif; fill: #fff3dc; }
.sc-turntable .liner .txt { transition: opacity .5s; }
.sc-turntable .liner.quiet .txt { opacity: .28; filter: blur(1px); }
.sc-turntable .liner .txt { padding: 0 4%; --hero-scale: 1.06; }
.sc-turntable .col { position: relative; flex: none; width: var(--dw); display: flex; flex-direction: column; gap: calc(var(--dw) * .035); }
.sc-turntable .hifi { position: relative; z-index: 1; width: 100%; border-radius: calc(var(--dw) * .02); padding: calc(var(--dw) * .025) calc(var(--dw) * .03);
  background: linear-gradient(#3d4046, #26282c 60%, #1d1f22); display: grid; grid-template-columns: 1fr 3.4fr 1fr; gap: calc(var(--dw) * .018) calc(var(--dw) * .025); align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -2px 0 rgba(0,0,0,.4), 0 calc(var(--dw) * .03) calc(var(--dw) * .06) rgba(0,0,0,.55); }
.sc-turntable .hifi::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 3px); pointer-events: none; }
.sc-turntable .vu { position: relative; aspect-ratio: 1.3; border-radius: calc(var(--dw) * .008); background: radial-gradient(ellipse at 50% 120%, #fff4c9, #e8c97a 70%, #b8923e); box-shadow: inset 0 0 calc(var(--dw) * .015) rgba(80,40,0,.6), 0 0 0 calc(var(--dw) * .005) #111; overflow: hidden; }
.sc-turntable .vu svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-turntable .vu .pk { position: absolute; right: 7%; top: 10%; width: calc(var(--dw) * .014); aspect-ratio: 1; border-radius: 50%; background: #5a1a12; }
.sc-turntable .vu .pk.on { background: #ff3b2f; box-shadow: 0 0 8px #ff3b2f; }
.sc-turntable .glass { position: relative; aspect-ratio: 3.1; border-radius: calc(var(--dw) * .008); background: #050607; overflow: hidden; box-shadow: inset 0 0 0 calc(var(--dw) * .005) #0c0d0f, inset 0 calc(var(--dw) * .012) calc(var(--dw) * .025) rgba(0,0,0,.8); }
.sc-turntable .glass canvas { position: absolute; inset: 0; }
.sc-turntable .glass::after { content: ''; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255,255,255,.07), transparent 35%); pointer-events: none; }
.sc-turntable .vfd { grid-column: 1 / -1; position: relative; height: calc(var(--dw) * .065); border-radius: calc(var(--dw) * .006); background: #04100e; overflow: hidden; box-shadow: inset 0 0 0 calc(var(--dw) * .004) #0c0d0f; }
.sc-turntable .vfd span { position: absolute; top: 50%; left: 0; translate: 0 -50%; white-space: nowrap; color: #6ff7e0; font: 400 calc(var(--dw) * .052)/1 'VT323', monospace; letter-spacing: .08em; text-shadow: 0 0 .3em currentColor; }
`);

const SCHEMES = {
  classic: (f) => (f > 0.8 ? '#ff4b2f' : f > 0.6 ? '#ffc23a' : '#3fe08a'),
  ice: (f) => (f > 0.8 ? '#ffffff' : f > 0.5 ? '#9fe8ff' : '#2fa8ff'),
  sunset: (f) => (f > 0.75 ? '#ffd24a' : f > 0.45 ? '#ff7a3c' : '#e8336f'),
  amber: (f) => (f > 0.85 ? '#fff0b0' : '#ffb02e'),
  violet: (f) => (f > 0.8 ? '#ffffff' : f > 0.5 ? '#ff7ae0' : '#8a5cff'),
};
const EQFONTS = [["'Archivo Black'", 400, 0.9], ["'Bebas Neue'", 400, 1.05], ["'Press Start 2P'", 400, 0.62], ["'Fredoka'", 700, 0.92]];
const LIT = ['#fffbe6', '#bff6ff', '#ffd6f0', '#e6ffd0', '#ffe2a8', '#ffffff'];
const VFD = ['#6ff7e0', '#7fd0ff', '#ffb35a', '#b6ff7a', '#ff8ad0'];
const INS = ['sweep', 'rise', 'drop', 'flash', 'scatter'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const PIVOT = { x: 440, y: 390 };
const REF = { r: 392, deg: 100 };

export default function turntable(root, ctx) {
  root.classList.add('sc-turntable');
  const col = el('div', 'col', root);
  const rig = el('div', 'rig', col);
  const sleeve = el('div', 'sleeve', rig);
  const sleeveShow = artFrame(sleeve, { ms: 900 });
  const deck = el('div', 'deck', rig);
  useFonts('Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900');
  // dust turning in the lamp light
  for (let i = 0; i < 18; i++) {
    const m = el('div', 'mote', root);
    Object.assign(m.style, { left: `${rand(40, 98)}%`, top: `${rand(2, 60)}%`, animationDuration: `${rand(9, 20)}s`, animationDelay: `${-rand(0, 20)}s` });
    m.style.setProperty('--mx', `${rand(-80, 40)}px`); m.style.setProperty('--my', `${rand(40, 160)}px`);
  }
  const liner = el('div', 'liner', root);
  const side = el('div', 'side', liner);
  const txt = el('div', 'txt', liner);
  const lseq = sequencer();
  let lyr = null, said = -1;
  const size = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H * 1.05;
    root.classList.toggle('tall', tall);
    rig.style.width = 'var(--dw)';
    // the record player (1 : 1.12) stacked on the stereo unit (about 0.4 of its width)
    const K = 1 / 1.12 + 0.035 + 0.4;
    root.style.setProperty('--dw', Math.round(tall ? Math.min(W * 0.86, (H * 0.6) / K) : Math.min((H * 0.78) / K, W * 0.44)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  // the liner notes change hands each section: italic serif, condensed caps,
  // typed notes, a soft heavy serif; the chorus is always the caps
  const FACES = {
    ital: { family: "'Playfair Display', Georgia, serif", weight: 700, style: 'italic', lh: 1.1, gap: 0.24, max: 110 },
    caps: { family: "'Bebas Neue', sans-serif", weight: 400, style: 'normal', lh: 0.98, gap: 0.22, max: 150, upper: true, cls: 'f-caps' },
    mono: { family: "'Courier Prime', monospace", weight: 700, style: 'normal', lh: 1.3, gap: 0.5, max: 60, cls: 'f-mono' },
    soft: { family: "'Fraunces', 'Playfair Display', serif", weight: 800, style: 'normal', lh: 1.02, gap: 0.22, max: 120 },
  };
  let face = 'ital', since = 0, lastChorus = null, trackNo = 1;
  const pickFace = (line) => {
    const chorus = !!line.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus;
    if (!line.isGap) lastChorus = chorus;
    if (chorus) { face = 'caps'; return; }
    if (turn || since >= 4) { since = 0; face = pick(['ital', 'mono', 'soft'].filter((f) => f !== face)); }
  };
  const sideText = () => {
    side.textContent = '';
    const b = el('b', null, side, `A${trackNo}`);
    side.append(ctx.track ? `  ${ctx.track.artists} — ${ctx.track.name}` : '  Side A');
    void b;
  };
  sideText();
  async function showLyric(line) {
    const alive = lseq.next();
    said = -1;
    if (line.isGap) { anim(txt, [{ opacity: 1 }, { opacity: 0.25 }], { duration: 500, fill: 'forwards' }); return; }
    pickFace(line);
    const f = FACES[face];
    await fontReady(f.family, f.weight);
    if (!alive()) return;
    txt.getAnimations().forEach((a) => a.cancel());
    txt.className = 'txt' + (f.cls ? ' ' + f.cls : '');
    // every line sets itself differently on the notes: alignment, size, slant, ink
    const tallNow = root.classList.contains('tall');
    const al = pick(tallNow ? ['center', 'flex-start', 'flex-end'] : ['flex-start', 'flex-start', 'center', 'flex-end']);
    txt.style.setProperty('--ljust', al);
    txt.style.setProperty('--lalign', al === 'center' ? 'center' : al === 'flex-end' ? 'right' : 'left');
    txt.style.alignContent = pick(['flex-start', 'center', 'flex-end']);
    const inks = line.isChorus ? ['#ffd38a', '#fff3dc'] : ['#f6e6c8', '#ffd38a', '#e9c9a0', '#fff3dc'];
    txt.style.color = pick(inks);
    const style = face === 'ital' && chance(0.3) ? 'normal' : f.style;
    const weight = face === 'mono' ? 700 : face === 'caps' ? 400 : Math.round(f.weight - pick([0, 0, 200]));
    lyr = lyric(txt, line, { family: f.family, weight, lineHeight: f.lh, maxSize: f.max * rand(0.7, 1.1), gap: f.gap, upper: f.upper, fill: rand(0.78, 0.94) });
    txt.style.fontStyle = style;
    held = { ang: rand(-3.5, 3.5), dx: rand(-4, 4), dy: rand(-3, 3), t0: clock };
    const from = face === 'caps' ? { opacity: 0, transform: 'scaleY(1.4)', filter: 'blur(6px)' } : face === 'mono' ? { opacity: 0, clipPath: 'inset(0 100% 0 0)' } : { opacity: 0, transform: 'translateY(.4em)' };
    const to = { opacity: 1, transform: 'none', filter: 'blur(0)', clipPath: 'inset(0 0 0 0)' };
    anim(txt, [from, to], { duration: face === 'mono' ? 700 : 420, easing: face === 'mono' ? 'steps(18)' : 'cubic-bezier(.2,.8,.2,1)' });
    if (said >= 0) lyr.light(said);
  }
  let held = { ang: 0, dx: 0, dy: 0, t0: 0 }, clock = 0;
  function breathe(dt) {
    clock += dt;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const e = still ? 0 : Math.min(clock - held.t0, 8);
    txt.style.translate = `${(held.dx * e).toFixed(1)}px ${(held.dy * e).toFixed(1)}px`;
    txt.style.rotate = `${(held.ang + (still ? 0 : Math.sin(clock * 0.8) * 0.3)).toFixed(2)}deg`;
    txt.style.scale = String((1 + (still ? 0 : Math.sin(clock * 1.3) * 0.007)).toFixed(4));
  }
  const plate = el('div', 'plate', deck);
  const s = svg('svg', { viewBox: '-560 -500 1120 1000' }, plate);
  const defs = svg('defs', {}, s);
  defs.innerHTML = `
    <radialGradient id="tt-vinyl"><stop offset="0" stop-color="#262626"/><stop offset=".35" stop-color="#121212"/><stop offset="1" stop-color="#0a0a0a"/></radialGradient>
    <linearGradient id="tt-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="tt-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset="1" stop-color="#8d8d8d"/></linearGradient>
    <clipPath id="tt-label"><circle r="138"/></clipPath>
    <filter id="tt-glow"><feGaussianBlur stdDeviation="6"/></filter>`;
  const world = svg('g', { transform: 'translate(-70 0)' }, s);

  // platter + strobe dots
  svg('circle', { r: 446, fill: '#2b2b2b' }, world);
  const platter = svg('g', {}, world);
  svg('circle', { r: 440, fill: '#9a9a9a' }, platter);
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    svg('rect', { x: Math.cos(a) * 428 - 2, y: Math.sin(a) * 428 - 4, width: 4, height: 8, fill: '#444', transform: `rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 428} ${Math.sin(a) * 428})` }, platter);
  }
  // record
  svg('circle', { r: 412, fill: 'url(#tt-vinyl)' }, world);
  for (let r = 160; r < 405; r += 4) svg('circle', { r, fill: 'none', stroke: r % 12 ? '#1b1b1b' : '#0b0b0b', 'stroke-width': 1.2 }, world);
  const glowRing = svg('circle', { r: 300, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 30, opacity: 0, filter: 'url(#tt-glow)' }, world);
  const rings = svg('g', {}, world);
  // label
  const label = svg('g', {}, world);
  svg('circle', { r: 142, fill: 'var(--accent)' }, label);
  const art = svg('image', { x: -138, y: -138, width: 276, height: 276, 'clip-path': 'url(#tt-label)', preserveAspectRatio: 'xMidYMid slice' }, label);
  svg('circle', { r: 138, fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, label);
  // a new stretch of the song puts a different pressing on: another of the
  // artist's covers on the label, tinted its own way
  let glassHolder = null;
  const pics = artCycler(ctx, (url, look, info) => {
    const swap = () => { art.setAttribute('href', url); art.style.filter = look.filter; };
    sleeveShow(url, { ...look, rotate: 0 });
    if (!info.first) { sleeve.style.rotate = rand(-11, -3).toFixed(1) + 'deg'; sleeve.style.translate = `${rand(-3, 3).toFixed(1)}% ${rand(-3, 2).toFixed(1)}%`; }
    if (info.first) return swap();
    label.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 600, easing: 'ease-in-out' });
    setTimeout(swap, 300);
  }, { every: 4 });
  if (ctx.track) pics.track();
  svg('circle', { r: 9, fill: '#ddd', stroke: '#777', 'stroke-width': 2 }, world);
  // sheen (does not rotate)
  svg('path', { d: 'M0 0 L -300 -290 A 412 412 0 0 1 -60 -408 Z', fill: 'url(#tt-sheen)' }, world);
  svg('path', { d: 'M0 0 L 300 290 A 412 412 0 0 1 60 408 Z', fill: 'url(#tt-sheen)' }, world);
  const notes = svg('g', {}, world);

  // tonearm
  const L = Math.hypot(Math.cos((REF.deg * Math.PI) / 180) * REF.r - PIVOT.x, Math.sin((REF.deg * Math.PI) / 180) * REF.r - PIVOT.y);
  svg('circle', { cx: PIVOT.x, cy: PIVOT.y, r: 62, fill: '#2a2a2a' }, world);
  svg('circle', { cx: PIVOT.x, cy: PIVOT.y, r: 44, fill: '#bdbdbd', stroke: '#777', 'stroke-width': 3 }, world);
  svg('defs', {}, s).innerHTML = '<filter id="tt-ashadow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>';
  const armShadow = svg('g', { opacity: 0.45, filter: 'url(#tt-ashadow)' }, world);
  svg('rect', { x: -95, y: -22, width: 60, height: 44, rx: 8, fill: '#000' }, armShadow);
  const Lsh = Math.hypot(Math.cos((REF.deg * Math.PI) / 180) * REF.r - PIVOT.x, Math.sin((REF.deg * Math.PI) / 180) * REF.r - PIVOT.y);
  svg('rect', { x: -10, y: -7, width: Lsh - 50, height: 14, rx: 7, fill: '#000' }, armShadow);
  svg('rect', { x: Lsh - 60, y: -16, width: 80, height: 32, rx: 4, fill: '#000', transform: `rotate(-22 ${Lsh - 60} 0)` }, armShadow);
  const arm = svg('g', {}, world);
  svg('rect', { x: -95, y: -22, width: 60, height: 44, rx: 8, fill: '#333' }, arm); // counterweight
  svg('rect', { x: -10, y: -7, width: L - 50, height: 14, rx: 7, fill: 'url(#tt-arm)', stroke: '#777', 'stroke-width': 1 }, arm);
  const head = svg('g', { transform: `translate(${L - 60} 0) rotate(-22)` }, arm);
  svg('rect', { x: 0, y: -16, width: 80, height: 32, rx: 4, fill: '#222' }, head);
  svg('rect', { x: 52, y: -10, width: 22, height: 20, fill: '#c0392b' }, head);
  svg('rect', { x: 20, y: -30, width: 8, height: 18, fill: '#888' }, head); // finger lift
  svg('circle', { cx: 0, cy: 0, r: 22, fill: '#e0e0e0', stroke: '#777', 'stroke-width': 3 }, arm);

  // knobs and buttons
  const ui = svg('g', {}, s);
  ui.innerHTML = `
    <rect x="-540" y="400" width="80" height="44" rx="6" fill="#ddd" stroke="#888"/><text x="-500" y="428" text-anchor="middle" class="btn33">33</text>
    <rect x="-450" y="400" width="80" height="44" rx="6" fill="#bbb" stroke="#888"/><text x="-410" y="428" text-anchor="middle" class="btn33">45</text>
    <rect x="455" y="-450" width="18" height="300" rx="9" fill="#999"/><rect class="pitch" x="440" y="-320" width="48" height="26" rx="4" fill="#eee" stroke="#666"/>`;
  const power = svg('circle', { cx: -500, cy: -440, r: 12, fill: '#550' }, ui);

  for (let i = 0; i < 14; i++) {
    const sp = el('div', 'speck', plate);
    Object.assign(sp.style, { left: `${rand(5, 90)}%`, top: `${rand(30, 100)}%`, animationDuration: `${rand(6, 14)}s`, animationDelay: `${-rand(0, 14)}s` });
  }

  // ---- the stereo unit under the record player
  const hifi = el('div', 'hifi', col);
  const vus = [0, 1].map((i) => {
    const v = el('div', 'vu', hifi);
    const vs = svg('svg', { viewBox: '0 0 100 76', preserveAspectRatio: 'none' }, v);
    for (let k = 0; k <= 10; k++) {
      const a = ((-50 + k * 10) * Math.PI) / 180;
      svg('line', { x1: 50 + Math.sin(a) * 44, y1: 80 - Math.cos(a) * 44, x2: 50 + Math.sin(a) * (k % 5 ? 49 : 53), y2: 80 - Math.cos(a) * (k % 5 ? 49 : 53), stroke: k > 7 ? '#b3261e' : '#2a1d0c', 'stroke-width': k % 5 ? 0.8 : 1.4 }, vs);
    }
    const tx = svg('text', { x: 50, y: 64, 'text-anchor': 'middle', 'font-size': 9, 'font-family': 'DM Mono, monospace', fill: '#2a1d0c' }, vs);
    tx.textContent = i ? 'R  VU' : 'L  VU';
    const needle = svg('line', { x1: 50, y1: 80, x2: 50, y2: 30, stroke: '#1a1208', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, vs);
    const pk = el('div', 'pk', v);
    if (i === 0) glassHolder = el('div', 'glass', hifi);
    return { needle, pk, a: -50, va: 0 };
  });
  const cv = canvas(glassHolder);
  const vfd = el('div', 'vfd', hifi);
  const vtxt = el('span', '', vfd);
  const mask = document.createElement('canvas');
  const mg = mask.getContext('2d', { willReadFrequently: true });
  let COLS = 31, ROWS = 12, lit = null, levels = new Array(64).fill(0), peaks = new Array(64).fill(0), eqT = 0, kick = 0, vAnim = null, eqChorus = false;
  let eqFont = EQFONTS[0], scheme = SCHEMES.classic, eqLook = { lit: LIT[0], glow: 0.8, dim: 0.3, ang: 0, xc: 0.5, inn: 'sweep' }, reveal = 1, ghost = null, ghostAge = 0, scat = null, eqMode = false, sinceScheme = 0;

  function grid() {
    const { w, h } = cv;
    COLS = w < 260 ? 21 : 31;
    ROWS = clamp(Math.round(COLS * (h / (w || 1)) * 1.6), 10, 20);
  }
  /** Writes a word into the bar grid's mask. */
  function setMask(word) {
    grid();
    mask.width = COLS; mask.height = ROWS;
    mg.clearRect(0, 0, COLS, ROWS);
    if (lit) { ghost = lit; ghostAge = 0; }
    if (!word) { lit = null; return; }
    const [fam, wt, k] = eqFont;
    let fs = ROWS * 0.92 * k;
    mg.font = `${wt} ${fs}px ${fam}`;
    const w0 = mg.measureText(word).width;
    if (w0 > COLS * 0.96) fs *= (COLS * 0.96) / w0;
    mg.font = `${wt} ${fs}px ${fam}`;
    mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillStyle = '#fff';
    const ww = Math.min(COLS * 0.96, mg.measureText(word).width);
    const cx = clamp(COLS * eqLook.xc, ww / 2 + 0.5, COLS - ww / 2 - 0.5);
    mg.save();
    mg.translate(cx, ROWS / 2 + fs * 0.06);
    mg.rotate((eqLook.ang * Math.PI) / 180);
    mg.fillText(word, 0, 0);
    mg.restore();
    const d = mg.getImageData(0, 0, COLS, ROWS).data;
    lit = new Uint8Array(COLS * ROWS);
    for (let i = 0; i < COLS * ROWS; i++) lit[i] = d[i * 4 + 3] > 90 ? 1 : 0;
    reveal = reduce.matches ? 1 : 0;
    scat = eqLook.inn === 'scatter' ? Array.from({ length: COLS }, () => Math.random()) : null;
  }
  const clean = (w) => (w || '').toUpperCase().replace(/[^A-Z0-9'!?&]/g, '');
  function vfdShow(text) {
    vtxt.textContent = text.toUpperCase();
    vAnim?.cancel();
    const W = vfd.clientWidth, tw = vtxt.scrollWidth;
    if (tw > W * 0.96) vAnim = vtxt.animate([{ transform: `translateX(${W * 0.25}px)` }, { transform: `translateX(${W * 0.95 - tw}px)` }], { duration: Math.max(2000, tw * 12), fill: 'forwards', easing: 'linear' });
    else vtxt.style.transform = `translateX(${((W - tw) / 2).toFixed(0)}px)`;
  }
  /** This line on the stereo: bars only, or the words spelt across them. */
  function eqLine(line, spell) {
    eqChorus = !!line.isChorus;
    eqMode = spell;
    eqLook = { lit: eqChorus ? '#ffe9d6' : pick(LIT), glow: rand(0.5, 1.3), dim: rand(0.08, 0.22), ang: eqChorus || chance(0.6) ? 0 : rand(-8, 8), xc: pick([0.5, 0.5, 0.4, 0.6]), inn: pick(INS) };
    vtxt.style.color = pick(VFD);
    if (line.isGap) { setMask(''); vfdShow('— instrumental —'); scheme = pick(Object.values(SCHEMES)); return; }
    vfdShow(line.text);
    if (++sinceScheme >= 3 || eqChorus) { sinceScheme = 0; scheme = eqChorus ? SCHEMES.classic : pick(Object.values(SCHEMES)); }
    eqFont = eqChorus ? EQFONTS[0] : pick(EQFONTS);
    const words = line.words || [];
    if (!spell) { setMask(''); return; }
    const timed = !!line.wordTimes?.length;
    setMask(timed ? '' : clean(words[0]));
    if (!timed) words.forEach((w, i) => i && setTimeout(() => eqMode && setMask(clean(w)), i * clamp(line.duration / words.length, 120, 600)));
  }
  function drawEq(dt, beat, playing) {
    eqT += dt;
    kick *= Math.pow(0.02, dt);
    if (playing) { reveal = Math.min(1, reveal + dt / 0.32); ghostAge += dt; }
    if (ghostAge > 0.45) ghost = null;
    const re = 1 - (1 - reveal) ** 3;
    const { g, w, h } = cv;
    if (!w) return;
    if (!mask.width) grid();
    const energy = beat?.energy ?? 0.5;
    g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
    const cw = w / COLS, rh = h / ROWS;
    let sumL = 0, sumR = 0;
    for (let c = 0; c < COLS; c++) {
      const f = c / COLS;
      const target = playing ? clamp((0.85 - f * 0.45) * (0.45 + energy * 0.5) + noise(eqT * 2.2 + c * 0.7, c) * 0.22 + kick * (1 - f) * 0.35, 0.04, 1) : 0.03;
      if (dt) levels[c] += (target - levels[c]) * Math.min(1, dt * 14);
      peaks[c] = Math.max(peaks[c] - dt * 0.5, levels[c]);
      if (c < COLS / 2) sumL += levels[c]; else sumR += levels[c];
      const n = Math.round(levels[c] * ROWS), pk = Math.min(ROWS - 1, Math.round(peaks[c] * ROWS));
      for (let r = 0; r < ROWS; r++) {
        const fromBottom = ROWS - 1 - r;
        const on = fromBottom < n;
        let isLit = 0;
        if (lit) {
          if (eqLook.inn === 'drop') { const sr = r + Math.round((1 - re) * ROWS * 0.6); isLit = sr < ROWS ? lit[sr * COLS + c] : 0; }
          else {
            isLit = lit[r * COLS + c];
            if (isLit && eqLook.inn === 'sweep' && c / COLS > re) isLit = 0;
            if (isLit && eqLook.inn === 'rise' && fromBottom / ROWS > re) isLit = 0;
            if (isLit && eqLook.inn === 'scatter' && scat && scat[c] > re) isLit = 0;
          }
        }
        const gsrc = ghost && r - Math.round(ghostAge * ROWS * 1.6);
        const isGhost = !isLit && ghost && gsrc >= 0 && ghost[gsrc * COLS + c];
        let colr;
        if (isLit || isGhost) colr = eqLook.lit;
        else if (on) colr = eqChorus ? (fromBottom > ROWS * 0.6 ? '#ff3b2f' : '#ff7a3c') : scheme(fromBottom / ROWS);
        else if (fromBottom === pk) colr = '#ffc23a';
        else colr = 'rgba(80,90,100,.16)';
        g.fillStyle = colr;
        g.globalAlpha = isGhost ? 0.5 * (1 - ghostAge / 0.45) : lit && !isLit ? eqLook.dim : 1;
        const flashK = eqLook.inn === 'flash' ? 1 + (1 - re) * 3 : 1;
        if (isLit) { g.shadowColor = eqLook.lit; g.shadowBlur = cw * eqLook.glow * flashK; } else g.shadowBlur = 0;
        g.fillRect(c * cw + cw * 0.1, r * rh + rh * 0.14, cw * 0.8, rh * 0.72);
      }
    }
    g.shadowBlur = 0; g.globalAlpha = 1;
    if (!dt) return;
    [sumL / (COLS / 2), sumR / (COLS / 2)].forEach((lv, i) => {
      const m = vus[i];
      const target = -50 + clamp(lv * 1.4 + kick * 0.15, 0, 1) * 100;
      m.va += (target - m.a) * 60 * dt; m.va *= Math.pow(0.002, dt); m.a += m.va * dt;
      m.a = clamp(m.a, -52, 52);
      m.needle.setAttribute('transform', `rotate(${m.a.toFixed(1)} 50 80)`);
      m.pk.classList.toggle('on', m.a > 34);
    });
  }

  let spin = 0, omega = 0, armDeg = null, playing = false, current = null, songP = 0, lift = 0;

  function needleAngle(r) {
    const A = Math.hypot(PIVOT.x, PIVOT.y), alpha = Math.atan2(PIVOT.y, PIVOT.x);
    const k = clamp((r * r + A * A - L * L) / (2 * r * A), -1, 1);
    const c1 = alpha + Math.acos(k), c2 = alpha - Math.acos(k);
    const ref = (REF.deg * Math.PI) / 180;
    const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    return Math.abs(norm(c1 - ref)) < Math.abs(norm(c2 - ref)) ? c1 : c2;
  }
  const armAngleFor = (r) => {
    const phi = needleAngle(r);
    return (Math.atan2(Math.sin(phi) * r - PIVOT.y, Math.cos(phi) * r - PIVOT.x) * 180) / Math.PI;
  };

  async function onLine(line) {
    pics.line(line);
    // where this line goes: the liner notes, the equalizer, or (chorus) both
    const spell = !line.isGap && (line.isChorus || chance(0.35));
    liner.classList.toggle('quiet', spell && !line.isChorus);
    eqLine(line, spell);
    showLyric(line);
    if (current) {
      const old = current.g;
      anim(old, [{ opacity: 1, transform: old.style.transform }, { opacity: 0, transform: old.style.transform.replace(/scale\([^)]*\)/, '') + ' scale(.82)' }], { duration: 900, easing: 'ease-in' })
        .finished.then(() => old.remove(), () => old.remove());
      current = null;
    }
    if (line.isGap) {
      for (let i = 0; i < 6; i++) {
        const phi = needleAngle(380 - 180 * songP);
        const t = svg('text', { class: 'notefly', x: Math.cos(phi) * 330, y: Math.sin(phi) * 330 }, notes);
        t.textContent = ['♪', '♫', '♩'][i % 3];
        anim(t, [{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${rand(-120, 120)}px, ${rand(-260, -160)}px) rotate(${rand(-40, 40)}deg)`, opacity: 0 }],
          { duration: 2200, delay: i * 350, easing: 'ease-out' }).finished.then(() => t.remove());
      }
      return;
    }
    await fontReady("'Playfair Display'", 700);
    const r = clamp(385 - 190 * songP, 190, 385);
    let fs = 54;
    let font = `italic 700 ${fs}px 'Playfair Display'`;
    const maxLen = 2 * Math.PI * r * 0.78;
    let w = measure(line.text, font);
    if (w > maxLen) { fs *= maxLen / w; font = `italic 700 ${fs}px 'Playfair Display'`; w = measure(line.text, font); }

    const g = svg('g', {}, rings);
    const id = 'tt-path-' + line.index + '-' + Math.floor(rand(1e6));
    // counter-clockwise circle so text reads upright at the bottom, under the needle
    svg('path', { id, d: `M ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0`, fill: 'none' }, g);
    const text = svg('text', { class: 'lyr' + (line.isChorus ? ' chorus' : ''), 'font-size': fs, dy: -fs * 0.25 }, g);
    const tp = svg('textPath', { href: '#' + id }, text);
    const offsets = [];
    const spans = [...line.text].map((ch, k) => {
      offsets.push(measure(line.text.slice(0, k), font));
      const t = svg('tspan', {}, tp);
      t.textContent = ch;
      return t;
    });
    current = { g, r, w, offsets, spans, line };
    anim(g, [{ opacity: 0 }, { opacity: 1 }], 500);
    if (line.isChorus) {
      glowRing.setAttribute('r', r - fs / 2);
      anim(glowRing, [{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }], { duration: Math.min(line.duration, 3000) });
    }
    if (line.repeat > 0) {
      // "skip" wobble when a chorus comes round again
      anim(deck, [{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,2px) rotate(-.3deg)' }, { transform: 'translate(2px,-1px)' }, { transform: 'none' }], 300);
    }
  }

  return {
    meta: 'light',
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; if (current?.line.isChorus) glowRing.animate([{ opacity: 0.15 + b.kick * 0.35 }, { opacity: 0.05 }], { duration: 300 }); },
    onWord({ index, word }) { said = index; lyr?.light(index); if (eqMode) setMask(clean(word)); },
    destroy() { lseq.cancel(); ro.disconnect(); cv.destroy(); vAnim?.cancel(); },
    onTrack(track) {
      trackNo = (trackNo % 6) + 1;
      armDeg = armAngleFor(REF.r) - 26; // back to the rest, then cue the new record
      sideText();
      pics.track();
      rings.innerHTML = '';
      current = null;
      setMask(''); eqMode = false; liner.classList.remove('quiet');
    },
    onLine,
    onReset() { rings.innerHTML = ''; current = null; txt.textContent = ''; lyr = null; },
    onPause(p) { playing = !p; power.setAttribute('fill', playing ? '#ff3b1f' : '#550'); },
    onTick({ dt, pos, p, beat, playing: on }) {
      if (dt > 0) breathe(dt);
      drawEq(dt, beat, on ?? playing);
      songP = ctx.track ? clamp(pos / ctx.track.durationMs, 0, 1) : 0;
      omega += ((playing ? 200 : 0) - omega) * Math.min(1, dt * (playing ? 2.5 : 1.4));
      spin = (spin + omega * dt) % 360;
      label.setAttribute('transform', `rotate(${spin})`);
      platter.setAttribute('transform', `rotate(${spin})`);

      const r = current ? current.r : clamp(385 - 190 * songP, 190, 385);
      const target = playing ? armAngleFor(r) : armAngleFor(REF.r) - 24;
      const prev = armDeg ?? target;
      armDeg = armDeg == null ? target : armDeg + (target - armDeg) * Math.min(1, dt * 2.2);
      // the arm lifts while it swings, and drops onto the record when it settles
      const moving = Math.abs(target - armDeg) > 0.8 || (dt > 0 && Math.abs(armDeg - prev) / dt > 2);
      if (dt > 0) lift += ((moving || !playing ? 1 : 0) - lift) * Math.min(1, dt * (moving ? 6 : 3.5));
      const sc = 1 + lift * 0.035;
      arm.setAttribute('transform', `translate(${PIVOT.x} ${PIVOT.y}) rotate(${armDeg}) scale(${sc})`);
      armShadow.setAttribute('transform', `translate(${PIVOT.x + 6 + lift * 26} ${PIVOT.y + 10 + lift * 34}) rotate(${armDeg})`);
      armShadow.setAttribute('opacity', (0.5 - lift * 0.22).toFixed(3));

      if (current) {
        const phi = needleAngle(current.r);
        const sNow = Math.min(1, p / 0.85) * current.w;
        const theta = ((phi + sNow / current.r) * 180) / Math.PI;
        current.g.style.transform = `rotate(${theta}deg)`;
        current.spans.forEach((sp, k) => sp.classList.toggle('on', current.offsets[k] <= sNow));
      }
    },
  };
}
