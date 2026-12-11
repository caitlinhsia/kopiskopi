// Stadium Night: an open-air stadium, the big screen over a packed crowd,
// cut like a broadcast. Each line the director picks a shot: the wide, a
// close-up on the screen, a crowd cam with the words as a lower third, or
// the kiss cam for the soppy lines. On the choruses and the loud lines the
// camera tilts up past the floodlights to the sky, where fireworks burst and
// the sparks settle into the words. The crowd bobs on the beat, phone
// lights up and swaying. Gaps = MAKE SOME NOISE, a noise meter and a finale.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, canvas, clamp, textPoints, measure, useFonts, tornPath } from './lib.js';

// ---- cut-paper kit (canvas): every object here is torn or cut paper ----
const phash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
let grainTileC = null;
function grainTile() {
  if (grainTileC) return grainTileC;
  const c = document.createElement('canvas'); c.width = c.height = 180;
  const g = c.getContext('2d'), d = g.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { const v = 200 + Math.random() * 55; d.data[i] = v; d.data[i + 1] = v * 0.98; d.data[i + 2] = v * 0.94; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.6;
  for (let i = 0; i < 70; i++) { const x = Math.random() * 180, y = Math.random() * 180; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.random() * 16 - 8, y + Math.random() * 8 - 4, x + Math.random() * 32 - 16, y + Math.random() * 6 - 3); g.stroke(); }
  return (grainTileC = c);
}
/** paper grain over everything drawn so far on this canvas */
function grainOver(g, W, H, a = 0.3) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = g.createPattern(grainTile(), 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }
/** a soft cut-paper shadow under the next fills (offset + blur, never a glow) */
function lift(g, k = 1) { g.shadowColor = 'rgba(10,6,3,.45)'; g.shadowBlur = 5 * k; g.shadowOffsetX = 0.6 * k; g.shadowOffsetY = 2.4 * k; }
function flat(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
/** lineTo along a torn edge from (x0, y0) to (x1, y1); the same seed tears the same way every frame */
function torn(g, x0, y0, x1, y1, amp, seed) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.round(L / Math.max(2, amp * 1.6)));
  const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 1; i <= n; i++) { const q = i / n, j = i === n ? 0 : (phash(seed + i * 1.7) - 0.5) * 2 * amp; g.lineTo(x0 + (x1 - x0) * q + nx * j, y0 + (y1 - y0) * q + ny * j); }
}
/** a closed polygon with torn edges */
function tornPoly(g, pts, amp, seed) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; torn(g, a[0], a[1], b[0], b[1], amp, seed + i * 31); } g.closePath(); }
/** a hand-cut disc: scissors never make a true circle */
function cutDisc(g, x, y, r, seed, n = 24) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283, rr = r * (1 + (phash(seed + (i % n)) - 0.5) * 0.08); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
/** halftone dots inside the current path */
function dotsIn(g, x, y, w, h, step, col, a = 0.3) { g.save(); g.clip(); g.fillStyle = col; g.globalAlpha = a; let row = 0; for (let yy = y; yy < y + h; yy += step, row++) for (let xx = x + (row % 2 ? step / 2 : 0); xx < x + w; xx += step) { g.beginPath(); g.arc(xx, yy, step * 0.3, 0, 6.283); g.fill(); } g.restore(); }
/** a cut-foil star with n points */
function foilStar(g, x, y, r, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * 6.283, rr = i % 2 ? r * 0.45 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }

// a halftone dot screen, laid over the crowd so they read as cut-out newsprint photos
let dotTileC = null;
function dotTile() { if (dotTileC) return dotTileC; const c = document.createElement('canvas'); c.width = c.height = 6; const g = c.getContext('2d'); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(3, 3, 1.3, 0, 6.283); g.fill(); return (dotTileC = c); }

css('stadium', `
.sc-stadium { background: radial-gradient(1px 1px at 12% 18%, #fff8, transparent), radial-gradient(1px 1px at 33% 9%, #fff6, transparent), radial-gradient(1.4px 1.4px at 58% 22%, #fff9, transparent), radial-gradient(1px 1px at 76% 12%, #fff7, transparent), radial-gradient(1px 1px at 88% 30%, #fff5, transparent), radial-gradient(1px 1px at 45% 34%, #fff5, transparent), radial-gradient(ellipse at 50% 120%, #3a2a62, #110d2c 45%, #04030c 80%); overflow: hidden; }
.sc-stadium .world { position: absolute; inset: 0; transform-origin: 50% 30%; background: #0b0a18; }
.sc-stadium .world::before { content: ''; z-index: -1; position: absolute; inset: 0 0 40%; background: #1c1838; clip-path: var(--tear1); }
.sc-stadium .world::after { content: ''; z-index: -1; position: absolute; inset: 0 0 64%; background: #2a2350; clip-path: var(--tear2); }
.sc-stadium .rim { position: absolute; left: -10%; right: -10%; bottom: 100%; height: 9%; background: linear-gradient(#16132a, #0b0a18); border-radius: 50% 50% 0 0 / 100% 100% 0 0; box-shadow: 0 -.4vmin 0 #2a2546, 0 -2vmin 5vmin rgba(150,140,255,.18); }
.sc-stadium .tower { position: absolute; bottom: 100%; width: 1.4vmin; height: 34vmin; background: linear-gradient(90deg, #0c0b16, #2a2840, #0c0b16); }
.sc-stadium .tower b { position: absolute; left: 50%; top: -5vmin; width: 13vmin; height: 6vmin; translate: -50% 0; border-radius: .6vmin; background: radial-gradient(circle, #fffbe8 0 35%, #ffe7a0 45%, transparent 60%) 0 0 / 2.6vmin 2vmin, #22202e; box-shadow: 0 0 6vmin 2vmin rgba(255,240,200,.35); }
.sc-stadium .tower b::after { content: ''; position: absolute; left: -60%; right: -60%; top: 80%; height: 70vmin; background: linear-gradient(rgba(255,245,215,.16), transparent 70%); clip-path: polygon(40% 0, 60% 0, 100% 100%, 0 100%); filter: blur(4px); }
.sc-stadium canvas.fx { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.sc-stadium .flash { position: absolute; inset: 0; z-index: 2; pointer-events: none; mix-blend-mode: screen; opacity: 0; }
.sc-stadium .world.push { transition: transform 9s linear; }
.sc-stadium .beam { position: absolute; top: -10%; width: 14vmin; height: 130%; background: linear-gradient(rgba(190,205,255,.2), transparent 80%); transform-origin: 50% 0; filter: blur(5px); mix-blend-mode: screen; }
.sc-stadium .haze { position: absolute; inset: 40% -10% 30%; background: rgba(140,130,255,.08); clip-path: polygon(0 40%, 12% 22%, 30% 30%, 46% 12%, 64% 26%, 80% 10%, 100% 30%, 100% 80%, 0 80%); }
.sc-stadium .screen { position: absolute; left: 50%; top: 6%; width: min(84vw, 116vh); aspect-ratio: 16 / 7.4; translate: -50% 0; background: #040406; border-radius: .6vmin;
  box-shadow: 0 0 0 1vmin #1d1d24, 0 0 0 1.4vmin #33333d, 0 3vmin 6vmin rgba(0,0,0,.6), 0 0 9vmin rgba(120,140,255,.3); overflow: hidden; }
.sc-stadium .screen::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 50%, rgba(0,0,0,.45) 51%) 0 0 / 4px 4px; pointer-events: none; z-index: 3; }
.sc-stadium .truss { position: absolute; left: 50%; top: 0; width: min(92vw, 128vh); height: 3.4%; translate: -50% 0; background: repeating-linear-gradient(60deg, #3a3a44 0 3px, transparent 3px 14px), #1a1a20; box-shadow: 0 1vmin 2vmin rgba(0,0,0,.5); }
.sc-stadium .truss i { position: absolute; top: 100%; width: 2.2vmin; height: 2.2vmin; border-radius: 50%; background: radial-gradient(circle at 50% 35%, #fff, #ffe9a8 30%, #6a5a30 70%); box-shadow: 0 0 2vmin #ffe9a8; }
.sc-stadium .card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3% 4%; text-align: center; background: var(--bg); }
.sc-stadium .tag { font: 400 calc(var(--fs) * .38) 'Bebas Neue', sans-serif; letter-spacing: .25em; color: #ffd84a; margin-bottom: .4em; text-shadow: 0 .05em .2em rgba(0,0,0,.5); }
.sc-stadium .lyr { font: var(--fw, 400) var(--fs, 60px)/var(--lh, 1) var(--ff, 'Archivo Black'), sans-serif; color: rgba(255,255,255,var(--wa, .38)); text-transform: var(--tt, uppercase); letter-spacing: var(--ls, 0); }
.sc-stadium .lyr span { display: inline-block; transition: color .15s, transform .25s cubic-bezier(.2,1.6,.4,1), text-shadow .2s; }
.sc-stadium .lyr { opacity: var(--lo, 1); filter: blur(var(--lb, 0)); }
.sc-stadium .lyr .on { color: var(--lit, #fff); text-shadow: 0 0 .3em var(--lit, rgba(255,255,255,.6)); transform: scale(1.06); }
.sc-stadium .meter { display: flex; gap: .3em; margin-top: .6em; } .sc-stadium .meter i { width: 1.4em; height: .8em; background: #333; font-size: var(--fs); }
.sc-stadium .meter i.on { background: var(--mc); }
.sc-stadium .crowdbox { position: absolute; left: -4%; right: -4%; bottom: 0; height: 44%; background: radial-gradient(ellipse at 50% 0%, rgba(120,110,220,.4), transparent 70%); }
.sc-stadium .crowdbox canvas { position: absolute; inset: 0; filter: drop-shadow(0 -.4vmin .6vmin rgba(0,0,0,.55)); }
.sc-stadium .kiss { position: absolute; inset: 4%; border: .5vmin solid #ff5c8a; border-radius: 2vmin; box-shadow: inset 0 0 3vmin rgba(255,92,138,.5), 0 0 3vmin rgba(255,92,138,.5); pointer-events: none; z-index: 2; }
.sc-stadium .kiss b { position: absolute; left: 50%; top: -.1em; translate: -50% -50%; padding: 0 .5em; background: #0d0614; color: #ff8fb0; font: 400 calc(var(--fs) * .5) 'Pacifico', cursive; white-space: nowrap; }
.sc-stadium .live { position: absolute; right: 3%; top: 5%; z-index: 2; display: flex; align-items: center; gap: .4em; font: 700 calc(var(--fs) * .2) 'Inter Tight', sans-serif; letter-spacing: .12em; color: #fff; }
.sc-stadium .live::before { content: ''; width: .7em; height: .7em; border-radius: 50%; background: #ff3b3b; animation: kk-st-live 1s steps(2) infinite; }
@keyframes kk-st-live { 50% { opacity: .2; } }
.sc-stadium .lower { position: absolute; left: 5%; right: 5%; bottom: 9%; z-index: 4; display: grid; grid-template-columns: auto 1fr; align-items: stretch; filter: drop-shadow(0 1vmin 2vmin rgba(0,0,0,.5)); }
.sc-stadium .lower .bug { display: grid; place-items: center; padding: 0 1em; background: #ffd84a; color: #111; font: 400 var(--bs) 'Bebas Neue', sans-serif; letter-spacing: .12em; }
.sc-stadium .lower .lyr { padding: .25em .5em; background: rgba(10,8,28,.88); color: rgba(255,255,255,.4); }
.sc-stadium .fancam { position: absolute; inset: 6%; z-index: 4; pointer-events: none; }
.sc-stadium .fancam i { position: absolute; width: 6vmin; height: 6vmin; border: .4vmin solid rgba(255,255,255,.8); }
.sc-stadium .fancam i:nth-child(1) { left: 0; top: 0; border-right: 0; border-bottom: 0; } .sc-stadium .fancam i:nth-child(2) { right: 0; top: 0; border-left: 0; border-bottom: 0; }
.sc-stadium .fancam i:nth-child(3) { left: 0; bottom: 0; border-right: 0; border-top: 0; } .sc-stadium .fancam i:nth-child(4) { right: 0; bottom: 0; border-left: 0; border-top: 0; }
.sc-stadium .fancam b { position: absolute; left: 8vmin; top: 0; color: #fff; font: 600 clamp(11px, 2vmin, 18px) 'DM Mono', monospace; letter-spacing: .1em; }
.sc-stadium .fancam b::before { content: '● '; color: #ff3b3b; }
.sc-stadium .kiss .pair { position: absolute; left: 50%; bottom: 0; width: 46%; height: 42%; translate: -50% 0; opacity: .5; z-index: -1;
  background: radial-gradient(circle at 34% 34%, #0d0614 0 13%, transparent 13.5%), radial-gradient(circle at 66% 30%, #0d0614 0 14%, transparent 14.5%),
  radial-gradient(ellipse 22% 48% at 30% 100%, #0d0614 98%, transparent), radial-gradient(ellipse 24% 52% at 70% 100%, #0d0614 98%, transparent); }
.sc-stadium .kiss .hrt { position: absolute; bottom: 8%; font: 400 calc(var(--fs) * .45) / 1 sans-serif; color: #ff6b9a; text-shadow: 0 0 .3em #ff3b7a; animation: kk-st-hrt 3.2s ease-in infinite; opacity: 0; }
@keyframes kk-st-hrt { 0% { transform: translateY(0) scale(.6); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateY(-260%) scale(1.2) rotate(14deg); opacity: 0; } }
.sc-stadium.paused .kiss .hrt { animation-play-state: paused; }
/* the insert shot: the setlist gaffer-taped to the stage floor */
.sc-stadium .stagefloor { position: absolute; inset: 0; z-index: 4; overflow: hidden; background: radial-gradient(ellipse at 60% 40%, rgba(255,210,150,.16), transparent 60%), repeating-linear-gradient(90deg, rgba(255,255,255,.02) 0 2px, transparent 2px 9px), #141216; }
.sc-stadium .stagefloor .tapex { position: absolute; width: 14vmin; height: 2.2vmin; background: #e9e1c9; opacity: .55; box-shadow: 0 .2vmin .3vmin rgba(0,0,0,.4); }
.sc-stadium .stagefloor .wedge { position: absolute; right: -6%; bottom: -10%; width: 34%; aspect-ratio: 1.6; background: linear-gradient(160deg, #2a282e, #0a090b); border-radius: 1.4vmin; transform: rotate(-14deg); box-shadow: inset 0 0 0 .6vmin #1a191d; }
.sc-stadium .stagefloor .wedge::after { content: ''; position: absolute; inset: 12% 8% 30%; border-radius: .8vmin; background: radial-gradient(circle, #050505 30%, transparent 32%) 0 0 / 7px 7px, #1d1c21; }
.sc-stadium .sheet { position: absolute; left: 50%; top: 50%; width: min(64vw, 58vh); aspect-ratio: .74; translate: -50% -50%; rotate: var(--rot, -3deg); background: #f6f2e8; box-shadow: 0 1.4vmin 3vmin rgba(0,0,0,.6);
  padding: 7% 8%; display: flex; flex-direction: column; gap: .3em; font-size: var(--sf, 18px); color: #1b1a20; }
.sc-stadium.wide-s .sheet { width: min(42vw, 70vh); }
.sc-stadium .sheet .t1 { position: absolute; left: 34%; top: -2.4%; width: 32%; height: 6%; background: rgba(233,225,201,.85); rotate: 2deg; box-shadow: 0 .2vmin .3vmin rgba(0,0,0,.25); }
.sc-stadium .sheet .t2 { position: absolute; left: 30%; bottom: -2.4%; width: 40%; height: 6%; background: rgba(233,225,201,.85); rotate: -3deg; }
.sc-stadium .sheet h4 { margin: 0 0 .35em; font: 400 1.05em / 1 'Permanent Marker', cursive; letter-spacing: .02em; border-bottom: .12em solid #1b1a20; padding-bottom: .2em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-stadium .sheet .it { font: 500 .78em / 1.25 'DM Mono', monospace; color: #55525c; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-stadium .sheet .it.done { text-decoration: line-through; text-decoration-color: #d0213f; text-decoration-thickness: .14em; }
.sc-stadium .sheet .now { margin: .3em 0; font: 400 var(--nf, 2em) / 1.12 'Permanent Marker', cursive; color: rgba(27,26,32,.28); }
.sc-stadium .sheet .now span { transition: color .2s; } .sc-stadium .sheet .now .on { color: #1b1a20; }
.sc-stadium .sheet .now::before { content: '→ '; color: #d0213f; }
.sc-stadium .sheet .pick { position: absolute; right: 9%; bottom: 9%; width: 9%; aspect-ratio: .86; background: #ffd84a; border-radius: 50% 50% 50% 50% / 40% 40% 60% 60%; rotate: 24deg; box-shadow: 0 .2vmin .4vmin rgba(0,0,0,.35); }
.sc-stadium .sheet .enc { font: 400 .9em / 1.2 'Rock Salt', 'Permanent Marker', cursive; color: #d0213f; rotate: -4deg; margin-top: auto; }
@media (max-aspect-ratio: 1/1) { .sc-stadium .screen { width: 92vw; aspect-ratio: 1 / 1.05; top: 6%; } .sc-stadium .crowdbox { height: 36%; } }
`);

// card looks: [font, weight, line-height, text-transform, letter-spacing, backdrop]
const LOOKS = [
  ["'Archivo Black'", 400, 1, 'uppercase', '0', (c) => `radial-gradient(ellipse at 50% 120%, ${c}, #0c0a20 70%)`],
  ["'Bebas Neue'", 400, 0.95, 'uppercase', '.03em', (c) => `repeating-conic-gradient(from 0deg at 50% 110%, ${c} 0 6deg, #0c0a20 6deg 12deg)`],
  ["'Bangers'", 400, 1.05, 'uppercase', '.03em', (c) => `radial-gradient(circle, rgba(255,255,255,.12) 18%, transparent 20%) 0 0 / 14px 14px, linear-gradient(160deg, ${c}, #0c0a20)`],
  ["'Permanent Marker'", 400, 1.15, 'none', '0', (c) => `linear-gradient(135deg, ${c}, #0c0a20 60%, ${c})`],
  ["'Fredoka'", 700, 1.05, 'none', '0', (c) => `repeating-linear-gradient(-45deg, ${c} 0 30px, #0c0a20 30px 60px)`],
];
const COLS = ['#3a1f8a', '#11507a', '#1d6b4a', '#6b3a1d', '#6a1d5a'];
const LOVE = /\b(love|lovin|kiss|baby|darling|heart|hold me|mine|yours)\b/i;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const LITS = ['#ffffff', '#ffe27a', '#8ff3ff', '#ff9cc8', '#c6ff8a'];
// card swaps: [in, out]
const SWAPS = [
  [[{ transform: 'translateX(100%)' }, { transform: 'none' }], [{ transform: 'none' }, { transform: 'translateX(-100%)' }]],
  [[{ transform: 'translateY(-100%)' }, { transform: 'none' }], [{ transform: 'none' }, { transform: 'translateY(100%)' }]],
  [[{ transform: 'scale(1.6)', opacity: 0, filter: 'blur(8px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], [{ opacity: 1 }, { opacity: 0 }]],
  [[{ transform: 'perspective(600px) rotateX(-90deg)', transformOrigin: '50% 0' }, { transform: 'perspective(600px) rotateX(0)', transformOrigin: '50% 0' }], [{ opacity: 1, filter: 'brightness(1)' }, { opacity: 0, filter: 'brightness(3)' }]],
  [[{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0 0 0)' }], [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(50% 0 50% 0)' }]],
];

export default function stadium(root, ctx) {
  root.classList.add('sc-stadium');
  useFonts('Rock+Salt', 'Permanent+Marker', 'Bangers');
  const hist = []; // lines already sung, for the setlist
  let floor = null;
  const world = el('div', 'world', root);
  world.style.setProperty('--tear1', tornPath('b', 3, 2.5)); world.style.setProperty('--tear2', tornPath('b', 4, 2.5));
  el('div', 'haze', world);
  const beams = [8, 28, 72, 92].map((x, i) => { const b = el('div', 'beam', world); b.style.left = x + '%'; b._i = i; return b; });
  const towers = [4, 96].map((x) => { const tw = el('div', 'tower', world); tw.style.left = `calc(${x}% - .7vmin)`; el('b', '', tw); return tw; });
  el('div', 'rim', world);
  const truss = el('div', 'truss', world);
  [6, 20, 80, 94].forEach((x) => (el('i', '', truss).style.left = x + '%'));
  const screen = el('div', 'screen', world);
  const box = el('div', 'crowdbox', world);
  const crowd = canvas(box);
  const flashEl = el('div', 'flash', root);
  const fx = canvas(root, 'fx');
  const seq = sequencer();
  // the fireworks: rockets, sparks that settle into letters, loose glitter
  const HUES = ['255,90,120', '120,200,255', '255,220,120', '170,255,140', '220,140,255', '255,150,80', '255,255,255'];
  const FW_FONTS = [["'Archivo Black'", 400, 1.1], ["'Pacifico'", 400, 1.3], ["'Bebas Neue'", 400, 1.0], ["'Fredoka'", 700, 1.05]];
  let groups = [], rockets = [], sparks = [], glitter = [], launched = new Set(), flash = 0, flashCol = '255,220,180', gold = false, sky = false, curLine = null;
  let people = [];
  let push = null, card = null, lower = null, cam = null, words = [], said = -1, arms = 0, kick = 0, t = 0, confetti = [], meterTimer = null, shot = 'wide', lastShot = '';

  const SIGN_FONTS = ["'Permanent Marker'", "'Bangers'", "'Rock Salt'"];
  const SIGN_BOARDS = [['#f4efe2', '#d0213f'], ['#ffd84a', '#111'], ['#ff7ab0', '#fff'], ['#9be7ff', '#0b2a6a'], ['#111', '#fff']];
  /** A few people near the front hold up home-made signs with the words of the line. */
  function holdSigns(l) {
    people.forEach((p) => (p.sign = false));
    if (!l || l.isGap) return;
    const ws = l.text.replace(/[^\w'’ ]/g, '').split(/\s+/).filter((w) => w.length >= 3);
    if (!ws.length) return;
    const long = ws.slice().sort((a, b) => b.length - a.length);
    const texts = [long[0].toUpperCase(), (long[1] || long[0]).toUpperCase(), `I ♥ ${(ctx.track?.artists || 'YOU').split(/[,&]/)[0].trim().toUpperCase().slice(0, 12)}`, long[0].toLowerCase() + '!!'];
    const cands = people.filter((p) => p.row >= 2 && p.row <= 3 && p.x > 0.06 && p.x < 0.94);
    const n = l.isChorus ? 5 : 3;
    for (let i = 0; i < n && cands.length; i++) {
      const p = cands.splice(Math.floor(Math.random() * cands.length), 1)[0];
      const [bg, ink] = pick(SIGN_BOARDS);
      p.sign = { text: texts[i % texts.length], bg, ink, font: pick(SIGN_FONTS), tilt: rand(-0.18, 0.18) };
    }
  }
  function seedCrowd() {
    people = [];
    const rows = 5;
    for (let row = 0; row < rows; row++) {
      const n = 22 + row * 5;
      for (let i = 0; i < n; i++) people.push({ row, x: (i + rand(-0.35, 0.35)) / n, ph: rand(6), phone: Math.random() < 0.22, shade: 18 + row * 6 + rand(0, 6), hue: rand(-6, 10), sign: false });
    }
  }
  seedCrowd();

  /** Moves the camera. Cuts are instant, then the shot slowly pushes in. */
  function cut(next) {
    shot = next;
    const tall = root.clientWidth < root.clientHeight;
    const T = {
      wide: [1, 0, 0],
      close: tall ? [1.08, 0, 2] : [1.32, 0, 7],
      crowd: [1.5, rand(-8, 8), -30],
      kiss: tall ? [1.08, 0, 2] : [1.25, 0, 6],
      sky: tall ? [1, 0, 58] : [0.94, 0, 56],
      setlist: [1, 0, 0],
    }[next];
    world.classList.remove('push');
    if (next === 'sky' && !still.matches) {
      // a crane move up past the floodlights, not a cut
      const to = `scale(${T[0]}) translate(${T[1]}%, ${T[2]}%)`;
      world.style.transition = 'transform 1.1s cubic-bezier(.55,0,.2,1)';
      world.style.transform = to;
      push = { to, left: 1100, at: performance.now() };
      cam?.remove(); cam = null;
      return;
    }
    world.style.transition = '';
    world.style.transform = `scale(${T[0]}) translate(${T[1]}%, ${T[2]}%)`;
    void world.offsetWidth;
    if (!still.matches) {
      world.classList.add('push');
      push = { to: `scale(${T[0] * 1.05}) translate(${T[1] + rand(-1.5, 1.5)}%, ${T[2]}%)`, left: 9000, at: performance.now() };
      world.style.transform = push.to;
    } else push = null;
    cam?.remove(); cam = null;
    if (next === 'crowd') {
      cam = el('div', 'fancam', root);
      for (let i = 0; i < 4; i++) el('i', '', cam);
      el('b', '', cam, pick(['FAN CAM', 'SECTION 112', 'CROWD CAM', 'ROW F']));
    }
  }

  function setWords(holder, text, rowsOf) {
    words = [];
    let wi = 0;
    rowsOf.forEach((r, ri) => { if (ri) el('br', '', holder); r.split(' ').forEach((w, j) => { if (j) holder.append(' '); words[wi++] = el('span', '', holder, w); }); });
  }

  async function onLine(l) {
    const alive = seq.next();
    clearInterval(meterTimer);
    words = []; said = -1;
    arms = l.isChorus ? 1 : 0;
    lower?.remove(); lower = null;
    floor?.remove(); floor = null;
    holdSigns(l);
    // the director's call
    let next;
    const loud = Object.values(l.kw || {}).some((k) => /shake|fire|break|dance|light/.test(k));
    if (l.isGap) next = 'wide';
    else if (l.isChorus) next = !l.prevLine?.isChorus || (lastShot !== 'sky' && Math.random() < 0.4) ? 'sky' : pick(['wide', 'close', 'wide']);
    else if (loud && Math.random() < 0.6) next = 'sky';
    else if (LOVE.test(l.text) && Math.random() < 0.7) next = 'kiss';
    else next = hist.length >= 2 && lastShot !== 'setlist' && Math.random() < 0.2 ? 'setlist' : pick(['wide', 'close', 'crowd', 'close']);
    if (next === lastShot && next !== 'wide' && next !== 'sky' && Math.random() < 0.6) next = 'wide';
    lastShot = next;
    if (sky && next !== 'sky') leaveSky(); else clearSky(pick(['drip', 'wind', 'pop']));
    sky = next === 'sky';
    gold = !!l.isChorus;
    curLine = l;
    cut(next);
    const c = el('div', 'card', screen);
    const look = l.isChorus ? LOOKS[0] : pick(LOOKS);
    const col = l.isChorus ? '#a8213f' : next === 'kiss' ? '#7a1d4a' : pick(COLS);
    c.style.setProperty('--bg', look[5](col));
    const [inK, outK] = pick(SWAPS);
    if (card) { const o = card; anim(o, outK, { duration: 300, easing: 'ease-in', fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove()); }
    anim(c, inK, { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
    card = c;
    const H = screen.clientHeight, W = screen.clientWidth;
    c.style.setProperty('--fs', H * 0.16 + 'px');
    el('div', 'live', c, 'LIVE');
    if (l.isGap) {
      el('div', 'tag', c, 'Come on');
      const ly = el('div', 'lyr', c, 'Make some noise!');
      ly.style.color = '#fff';
      const m = el('div', 'meter', c);
      const bars = Array.from({ length: 12 }, (_, i) => { const b = el('i', '', m); b.style.setProperty('--mc', i > 9 ? '#ff3b2f' : i > 6 ? '#ffd84a' : '#3fe08a'); return b; });
      let lvl = 0;
      // the finale goes up behind the stadium
      for (let i = 0; i < 7; i++) setTimeout(() => alive() && shell(rand(0.1, 0.9) * fx.w, rand(0.03, 0.14) * fx.h, undefined, rand(0.6, 0.9)), 400 + i * 320);
      meterTimer = setInterval(() => { if (!alive()) return clearInterval(meterTimer); lvl = Math.min(12, lvl + (Math.random() < 0.7 ? 1 : -1)); bars.forEach((b, i) => b.classList.toggle('on', i < lvl)); }, 160);
      return;
    }
    const [fam, fw, lh, tt, ls] = next === 'kiss' ? ["'Pacifico'", 400, 1.3, 'none', '0'] : look;
    await fontReady(fam, fw);
    if (!alive()) return;
    // with the camera up in the sky the fireworks carry the words; the screen below just shouts
    const shout = next === 'sky' ? (l.isChorus ? pick(['SING IT!', 'LOUDER!', 'ALL TOGETHER!']) : pick(['MAKE NOISE!', 'HANDS UP!'])) : null;
    const text = shout || (tt === 'uppercase' ? l.text.toUpperCase() : l.text);
    // this line's lit colour, where it sits on the card, slant, and how faint the waiting words are
    c.style.setProperty('--lit', l.isChorus ? '#ffffff' : pick(LITS));
    c.style.setProperty('--wa', rand(0.15, 0.45).toFixed(2));
    c.dataset.ph = rand(6).toFixed(2);
    const al = l.isChorus || next === 'kiss' ? 'center' : pick(['center', 'center', 'left', 'right']);
    c.style.alignItems = al === 'left' ? 'flex-start' : al === 'right' ? 'flex-end' : 'center';
    c.style.textAlign = al;
    c.style.justifyContent = next === 'kiss' || l.isChorus ? 'center' : pick(['center', 'center', 'flex-start', 'flex-end']);
    const apply = (elx) => { elx.style.rotate = (/Marker|Bangers/.test(fam) ? rand(-4, 4) : Math.random() < 0.3 ? rand(-2, 2) : 0).toFixed(1) + 'deg'; elx.style.setProperty('--ff', fam); elx.style.setProperty('--fw', fw); elx.style.setProperty('--lh', lh); elx.style.setProperty('--tt', tt); elx.style.setProperty('--ls', ls); };
    if (next === 'setlist') {
      // an insert: the setlist taped to the stage, this line written in marker as the next song
      el('div', 'tag', c, 'Next up');
      el('div', 'lyr', c, ctx.track?.name || '').style.color = '#fff';
      floor = el('div', 'stagefloor', root);
      root.classList.toggle('wide-s', root.clientWidth > root.clientHeight);
      el('div', 'wedge', floor);
      for (let i = 0; i < 3; i++) { const x = el('div', 'tapex', floor); Object.assign(x.style, { left: rand(4, 80) + '%', top: rand(6, 88) + '%', rotate: rand(-50, 50) + 'deg' }); }
      const sh = el('div', 'sheet', floor);
      sh.style.setProperty('--rot', rand(-5, 4).toFixed(1) + 'deg');
      el('i', 't1', sh); el('i', 't2', sh); el('i', 'pick', sh);
      const sb = sh.getBoundingClientRect();
      sh.style.setProperty('--sf', Math.max(12, sb.width * 0.055) + 'px');
      el('h4', '', sh, `${(ctx.track?.artists || 'tonight').split(',')[0]} · tonight`);
      hist.slice(-4).forEach((tx, i) => el('div', 'it done', sh, `${String(i + 1).padStart(2, '0')}  ${tx}`));
      const fsz = fitRows(l.text, { family: "'Permanent Marker'", weight: 400, maxWidth: sb.width * 0.8, maxHeight: sb.height * 0.36, maxSize: sb.width * 0.13, lineHeight: 1.12 });
      const now = el('div', 'now', sh);
      now.style.setProperty('--nf', fsz.size + 'px');
      setWords(now, l.text, fsz.rows);
      el('div', 'enc', sh, pick(['encore?', 'slow this one down', 'LOUDER', 'confetti here ✶']));
      if (!still.matches) anim(sh, [{ transform: 'translateY(8%) scale(1.15)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else if (next === 'crowd') {
      // the screen just shows the song; the words ride the bottom of the broadcast
      el('div', 'tag', c, 'On the big screen');
      const t2 = el('div', 'lyr', c, ctx.track?.name || '');
      t2.style.color = '#fff';
      lower = el('div', 'lower', root);
      const RW = root.clientWidth * 0.78, RH = root.clientHeight * 0.22;
      const { size, rows } = fitRows(text, { family: fam, weight: fw, maxWidth: RW, maxHeight: RH, maxSize: RH * 0.5, lineHeight: lh });
      lower.style.setProperty('--fs', size + 'px');
      lower.style.setProperty('--bs', Math.max(14, size * 0.6) + 'px');
      el('div', 'bug', lower, l.isChorus ? 'ALL' : 'SING');
      const ly = el('div', 'lyr', lower);
      apply(ly);
      setWords(ly, text, rows);
      anim(lower, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else {
      const { size, rows } = fitRows(text, { family: fam, weight: fw, maxWidth: W * 0.86, maxHeight: H * (next === 'kiss' ? 0.5 : l.isChorus ? 0.62 : pick([0.62, 0.5, 0.4])), maxSize: H * 0.3, lineHeight: lh });
      c.style.setProperty('--fs', size + 'px');
      if (next === 'kiss') {
        const k = el('div', 'kiss', c); el('b', '', k, 'Kiss Cam'); el('i', 'pair', k);
        for (let i = 0; i < 6; i++) { const hh = el('i', 'hrt', k, '♥'); hh.style.left = rand(6, 90) + '%'; hh.style.animationDelay = (i * 0.55).toFixed(2) + 's'; }
      }
      else el('div', 'tag', c, l.isChorus ? (l.repeat ? 'Louder!' : 'Everybody!') : pick(['Sing along', 'Sing it', 'All together', 'Let’s hear you']));
      const ly = el('div', 'lyr', c);
      apply(ly);
      setWords(ly, text, rows);
    }
    if (l.wordTimes?.length && !shout) words.forEach((w, i) => i <= said && w.classList.add('on'));
    else words.forEach((w) => w.classList.add('on'));
    if (sky) spell(l, alive);
    hist.push(l.text); if (hist.length > 12) hist.shift();
    if (l.isChorus && !l.repeat && !sky) for (let i = 0; i < 160; i++) confetti.push({ x: rand(0, 1), y: rand(-0.6, 0), vy: rand(0.12, 0.3), vx: rand(-0.05, 0.05), r: rand(0, 6), col: pick(['#ff4f8b', '#ffd84a', '#4ff0ff', '#7dff6a', '#fff']) });
  }

  // coming down from the sky: the fireworks slide up out of the shot with the
  // camera, then the sky is cleared, so no letters are left over the screen
  let skyOut = null;
  function leaveSky() {
    sparks = []; rockets = []; groups = []; launched = new Set();
    skyOut?.cancel();
    if (still.matches) { glitter = []; fx.g.clearRect(0, 0, fx.w, fx.h); return; }
    skyOut = anim(fx.cv, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-60%)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.55,0,.2,1)' });
    const a = skyOut;
    a.finished.then(() => { if (skyOut !== a) return; glitter = []; fx.g.clearRect(0, 0, fx.w, fx.h); skyOut = null; }, () => {});
  }
  function clearSky(exit) {
    if (skyOut) { skyOut.cancel(); skyOut = null; glitter = []; fx.g.clearRect(0, 0, fx.w, fx.h); }
    const wx = Math.random() < 0.5 ? 1 : -1;
    for (const sp of sparks) {
      if (exit === 'drip') glitter.push({ x: sp.tx, y: sp.ty, vx: rand(-10, 10), vy: rand(-10, 20), age: 0, life: rand(1, 2), col: sp.col });
      else if (exit === 'wind') glitter.push({ x: sp.tx, y: sp.ty, vx: wx * rand(60, 160), vy: rand(-30, 10), age: 0, life: rand(0.8, 1.6), col: sp.col, drag: true });
      else { const a = rand(Math.PI * 2); glitter.push({ x: sp.tx, y: sp.ty, vx: Math.cos(a) * rand(60, 180), vy: Math.sin(a) * rand(60, 180), age: 0, life: rand(0.6, 1.2), col: sp.col }); }
    }
    sparks = []; rockets = []; groups = []; launched = new Set();
  }
  function launch(gr, idx) {
    if (!gr || launched.has(idx)) return;
    launched.add(idx);
    rockets.push({ x: gr.cx + rand(-40, 40), y: fx.h * 0.62, tx: gr.cx, ty: gr.cy, age: 0, dur: 0.55, gr });
  }
  function burst(r) {
    const col = gold ? '255,214,120' : r.gr.col;
    for (const p of r.gr.pts) {
      const a = Math.atan2(p.ty - r.ty, p.tx - r.tx) + rand(-0.4, 0.4);
      sparks.push({ x: r.tx, y: r.ty, tx: p.tx, ty: p.ty, ox: r.tx + Math.cos(a) * rand(40, 140), oy: r.ty + Math.sin(a) * rand(40, 140), age: 0, col, tw: rand(6) });
    }
    if (gold) for (let i = 0; i < 36; i++) { const a = rand(Math.PI * 2), v = rand(140, 260); glitter.push({ x: r.tx, y: r.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rand(0.6, 1), col: '255,240,200', crackle: true }); }
    flash = Math.max(flash, 0.55); flashCol = col;
  }
  /** A background shell: peony, willow, ring, crackle or palm. */
  function shell(x, y, kind = pick(['peony', 'peony', 'willow', 'ring', 'crackle', 'palm']), scale = 1) {
    const col = pick(HUES);
    const add = (n, vmin, vmax, life, extra = {}) => { for (let i = 0; i < n; i++) { const a = extra.ring ? (i / n) * Math.PI * 2 : rand(Math.PI * 2), v = rand(vmin, vmax) * scale; glitter.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * (extra.ring ? 0.45 : 1), age: 0, life: rand(life * 0.8, life * 1.2), col: extra.col || col, ...extra }); } };
    if (kind === 'peony') add(80, 70, 200, 1.4);
    else if (kind === 'willow') add(70, 40, 130, 2.8, { col: '255,200,110', drag: true });
    else if (kind === 'ring') add(64, 150, 155, 1.3, { ring: true });
    else if (kind === 'crackle') add(90, 60, 180, 1.0, { crackle: true, col: '255,250,230' });
    else add(9, 120, 160, 1.6, { heavy: true });
    flash = Math.max(flash, 0.3 * scale); flashCol = col;
  }
  /** The line goes up in the sky over the stadium, a rocket per word. */
  async function spell(l, alive) {
    const { w, h } = fx;
    const tall = w < h;
    const [family, weight, lh] = l.isChorus ? FW_FONTS[0] : pick(FW_FONTS);
    const top = h * 0.05, bottom = h * (tall ? 0.5 : 0.5);
    const W = w * (tall ? 0.9 : pick([0.84, 0.7])), H = (bottom - top) * pick([0.9, 0.75]);
    const step = clamp(Math.round(Math.min(W, H * 2) / 125), 3, 8);
    const res = await textPoints(l.text, { family, weight, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.55, 170), lineHeight: lh });
    if (!alive()) return;
    const hw = res.width / 2, hh = res.height / 2;
    const cx = clamp(w * rand(0.35, 0.65), hw + w * 0.04, w - hw - w * 0.04);
    const cy = clamp((top + bottom) / 2 + rand(-1, 1) * h * 0.04, top + hh, bottom - hh);
    const font = `${weight} ${res.size}px ${family}`;
    const wordCol = pick(HUES);
    const gs = [];
    res.rows.forEach((r, ri) => {
      const rowY = res.size * lh * (ri + 0.5) + res.size * 0.15 - res.height / 2;
      const rw = measure(r, font), sp = measure(' ', font);
      let x = -rw / 2;
      r.split(' ').forEach((wd) => { const ww = measure(wd, font); gs.push({ x0: x - sp / 2, x1: x + ww + sp / 2, y: rowY, cx: cx + x + ww / 2, cy: cy + rowY, pts: [], col: Math.random() < 0.6 ? wordCol : pick(HUES) }); x += ww + sp; });
    });
    for (const p of res.points) {
      const gr = gs.find((g) => Math.abs(p.y - g.y) < res.size * lh * 0.55 && p.x >= g.x0 && p.x <= g.x1) || gs.reduce((b, g) => (Math.abs(g.cx - cx - p.x) < Math.abs(b.cx - cx - p.x) ? g : b), gs[0]);
      gr?.pts.push({ tx: cx + p.x, ty: cy + p.y });
    }
    groups = gs;
    // wait for the camera to get up there
    await new Promise((r) => setTimeout(r, still.matches ? 0 : 500));
    if (!alive()) return;
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) launch(groups[i], i);
    else groups.forEach((g, i) => setTimeout(() => alive() && launch(g, i), i * clamp(l.duration / groups.length * 0.55, 80, 300)));
  }
  function drawSky(dt, playing) {
    const { g, w, h } = fx;
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = `rgba(0,0,0,${playing ? clamp(dt * 9, 0.1, 0.6).toFixed(3) : 0})`;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    flash *= Math.pow(0.04, dt);
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (playing) r.age += dt;
      const k = Math.min(1, r.age / r.dur), e = 1 - (1 - k) ** 2;
      const x = r.x + (r.tx - r.x) * e + Math.sin(r.age * 30) * 1.2, y = r.y + (r.ty - r.y) * e;
      g.fillStyle = 'rgba(255,230,190,.95)'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,170,80,.5)'; g.fillRect(x - 0.8, y + 2, 1.6, 6);
      if (k >= 1) { burst(r); rockets.splice(i, 1); }
    }
    const glowR = clamp(w / 300, 2.4, 4.2);
    for (const sp of sparks) {
      if (playing) sp.age += dt;
      const k = clamp(sp.age / 0.75, 0, 1), e = 1 - (1 - k) ** 3;
      const bx = sp.x + (sp.ox - sp.x) * Math.min(1, k * 2.5), by = sp.y + (sp.oy - sp.y) * Math.min(1, k * 2.5);
      const x = bx + (sp.tx - bx) * e, y = by + (sp.ty - by) * e + Math.max(0, sp.age - 2.5) * 3;
      const tw = 0.7 + 0.3 * Math.sin(sp.age * 10 + sp.tw);
      g.fillStyle = `rgba(${sp.col},${(0.3 * tw).toFixed(3)})`; g.beginPath(); g.arc(x, y, glowR, 0, 7); g.fill();
      g.fillStyle = `rgba(255,255,255,${(0.95 * tw).toFixed(3)})`; g.fillRect(x - 1, y - 1, 2, 2);
    }
    for (let i = glitter.length - 1; i >= 0; i--) {
      const p = glitter[i];
      if (playing) p.age += dt;
      if (p.age > p.life) { glitter.splice(i, 1); continue; }
      if (playing) {
        p.vy += (p.drag ? 40 : 90) * dt; p.vx *= Math.pow(p.drag ? 0.25 : 0.4, dt); p.vy *= Math.pow(p.drag ? 0.5 : 0.6, dt);
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      const a = 1 - p.age / p.life;
      if (p.crackle) { if (p.age > p.life * 0.5 && Math.random() < 0.5) { g.fillStyle = `rgba(${p.col},${a.toFixed(3)})`; g.fillRect(p.x - 1, p.y - 1, 3, 3); } continue; }
      g.fillStyle = `rgba(${p.col},${(a * (Math.random() < 0.3 ? 1 : 0.6)).toFixed(3)})`;
      const sz = p.heavy ? 3.4 : 2;
      g.fillRect(p.x, p.y, sz, sz);
    }
    g.globalCompositeOperation = 'source-over';
    flashEl.style.opacity = (flash * 0.35).toFixed(3);
    flashEl.style.background = `radial-gradient(ellipse at 50% 10%, rgb(${flashCol}), transparent 70%)`;
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) words[i]?.classList.add('on'); if (sky) for (let i = 0; i <= index; i++) launch(groups[i], i); },
    onBeat(b) {
      kick = b.bar === 0 ? 1 : 0.6;
      // the show keeps going behind the words while the camera's up there
      if (sky && b.bar === 0 && Math.random() < 0.85) shell(rand(0.08, 0.92) * fx.w, rand(0.06, 0.4) * fx.h, undefined, rand(0.5, 0.8));
    },
    onPause(p) {
      root.classList.toggle('paused', !!p);
      if (p) skyOut?.pause(); else skyOut?.play();
      if (!push) return;
      if (p) {
        // hold the camera where it is, and remember how much of the push is left
        push.left = Math.max(0, push.left - (performance.now() - push.at));
        const now = getComputedStyle(world).transform;
        world.classList.remove('push');
        world.style.transition = 'none';
        world.style.transform = now;
      } else {
        push.at = performance.now();
        void world.offsetWidth;
        world.style.transition = `transform ${push.left}ms linear`;
        world.style.transform = push.to;
      }
    },
    onTick({ dt, beat, playing }) {
      t += dt;
      if (!dt) return;
      drawSky(dt, playing);
      kick *= Math.pow(0.01, dt);
      if (card && !still.matches) { const ly = card.querySelector('.lyr'); if (ly) ly.style.translate = `${(Math.sin(t * 0.5 + +card.dataset.ph) * 6).toFixed(1)}px ${(Math.cos(t * 0.4 + +card.dataset.ph) * 4).toFixed(1)}px`; }
      beams.forEach((b) => (b.style.rotate = (Math.sin(t * 0.6 + b._i * 1.7) * 25).toFixed(1) + 'deg'));
      const { g, w, h } = crowd;
      g.clearRect(0, 0, w, h);
      const signs = []; // drawn last, so no phone light sits over one
      for (const p of people) {
        const rowY = h * (0.3 + p.row * 0.17);
        const s = Math.max(w, 600) / 900 * (0.6 + p.row * 0.22) * 30;
        const bob = playing ? Math.abs(Math.sin(t * Math.PI * (beat?.bpm || 120) / 60 * 0.5 + p.ph)) * 0.18 + kick * 0.45 : 0;
        const x = p.x * w, y = rowY - bob * s;
        const phone = p.phone || (gold && p.ph < 1.6);
        const up = arms > 0.5 || (phone && Math.sin(t * 0.7 + p.ph) > -0.2);
        const sh = p.shade;
        const body = `rgb(${sh},${sh},${Math.round(sh + 14 + p.hue)})`;
        g.fillStyle = body;
        if (up) {
          const sway = Math.sin(t * 1.5 + p.ph) * s * 0.4;
          g.fillRect(x - s * 0.55 + sway * 0.5, y - s * 1.9, s * 0.18, s * 1.6);
          if (phone) {
            const px = x - s * 0.62 + sway * 0.5, py = y - s * 2.3;
            g.fillStyle = 'rgba(255,250,230,.07)'; cutDisc(g, px + s * 0.16, py + s * 0.2, s * 0.55, p.ph * 10, 12); g.fill();
            g.fillStyle = 'rgba(255,252,236,.97)'; g.fillRect(px, py, s * 0.32, s * 0.45);
            g.fillStyle = body;
          }
          if (arms > 0.5) g.fillRect(x + s * 0.4 - sway * 0.5, y - s * 1.9, s * 0.18, s * 1.6);
        }
        if (p.sign && p.row > 1) signs.push({ p, x, y, s, body });
        cutDisc(g, x, y - s * 0.4, s * 0.42, p.ph * 31, 11); g.fill();
        g.beginPath(); g.moveTo(x - s * 0.8, h); g.lineTo(x - s * 0.78, y + s * 0.5);
        tornPoly(g, [[x - s * 0.78, y + s * 0.5], [x - s * 0.45, y + s * 0.08], [x + s * 0.4, y + s * 0.06], [x + s * 0.76, y + s * 0.48]], s * 0.04, p.ph * 7);
        g.lineTo(x + s * 0.78, h); g.closePath(); g.fill();
        // the screen's glow catching the tops of heads
        g.fillStyle = 'rgba(160,150,255,.12)';
        g.beginPath(); g.arc(x, y - s * 0.5, s * 0.36, Math.PI * 1.1, Math.PI * 1.9); g.fill();
      }
      // print the whole crowd through a halftone screen
      g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = g.createPattern(dotTile(), 'repeat'); g.fillRect(0, 0, w, h); g.restore();
      for (const { p, x, y, s, body } of signs) {
        {
          const sg = p.sign, maxW = s * 3.4;
          let fs = s * 0.52;
          g.font = `400 ${fs}px ${sg.font}`;
          const tw = g.measureText(sg.text).width;
          if (tw > maxW - s * 0.5) { fs *= (maxW - s * 0.5) / tw; g.font = `400 ${fs}px ${sg.font}`; }
          const sw = Math.min(maxW, Math.max(s * 1.8, g.measureText(sg.text).width + s * 0.5)), sh = s * 1.0;
          const sx = x + Math.sin(t * 1.3 + p.ph) * s * 0.15;
          g.save(); g.translate(sx, y - s * 2.15); g.rotate(sg.tilt + Math.sin(t * 1.1 + p.ph) * 0.05);
          g.fillStyle = body; g.fillRect(-sw * 0.38, sh * 0.3, s * 0.16, s * 1.2); g.fillRect(sw * 0.3, sh * 0.3, s * 0.16, s * 1.2);
          lift(g, 0.8); g.fillStyle = sg.bg; g.beginPath(); tornPoly(g, [[-sw / 2, -sh / 2], [sw / 2, -sh / 2], [sw / 2, sh / 2], [-sw / 2, sh / 2]], s * 0.03, p.ph * 13); g.fill(); flat(g);
          g.fillStyle = sg.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sg.text, 0, sh * 0.04);
          g.restore();
        }
      }
      if (confetti.length) {
        const H = box.offsetParent ? world.clientHeight : h;
        const W = w;
        g.save(); g.translate(0, -(H - h));
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          if (playing) { c.y += c.vy * dt; c.x += c.vx * dt + Math.sin(t * 3 + c.r) * 0.02 * dt; c.r += dt * 4; }
          if (c.y > 1.05) { confetti.splice(i, 1); continue; }
          g.fillStyle = c.col;
          g.save(); g.translate(c.x * W, c.y * H); g.rotate(c.r); g.fillRect(-4, -2, 8 * Math.abs(Math.cos(c.r)) + 1, 4); g.restore();
        }
        g.restore();
      }
    },
    onTrack() { hist.length = 0; floor?.remove(); floor = null; card?.remove(); card = null; lower?.remove(); lower = null; sparks = []; glitter = []; rockets = []; groups = []; },
    destroy() { seq.cancel(); skyOut?.cancel(); crowd.destroy(); fx.destroy(); clearInterval(meterTimer); cam?.remove(); floor?.remove(); },
  };
}
