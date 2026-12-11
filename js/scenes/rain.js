// Rainy Window: four fogged-up windows on one wet night. The scene moves
// between them at the song's seams:
//   bedroom: the city skyline past a wooden sill, a cat watching the rain
//   bus: the top deck, the street sliding past, the STOP button and the rail
//   car: a windscreen in traffic, wipers sweeping, the air freshener swinging
//   café: gold lettering on the glass, people with umbrellas hurrying past
// Each line is written with a fingertip somewhere new on the glass, word by
// word as it's sung: the fog clears in the letters and the lights outside
// show through sharp. Sometimes the hand is in shot, drawing; sometimes a
// doodle follows (an underline, a star, a heart). Drips run from the letters,
// beads slide on the outside, and the old writing fogs back over.
// Chorus = headlights sweep, lightning, the bus bell dings; gaps = a heart.
import { css, el, rand, randi, pick, sequencer, fitRows, fontReady, canvas, clamp, chance, useFonts, lyric, tornPath, cutPath, tape } from './lib.js';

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
function lift(g, k = 1) { g.shadowColor = 'rgba(10,6,3,.38)'; g.shadowBlur = 0; g.shadowOffsetX = 0.7 * k; g.shadowOffsetY = 2 * k; }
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


css('rain', `
.sc-rain { background: #07080e; overflow: hidden; }
.sc-rain canvas { position: absolute; inset: 0; }
.sc-rain .lamp { position: absolute; right: -10%; top: -14%; width: 55%; aspect-ratio: 1; border-radius: 50%; pointer-events: none;
  background: rgba(255,180,110,.06); clip-path: polygon(50% 0, 80% 9%, 98% 34%, 96% 66%, 78% 92%, 48% 100%, 18% 90%, 2% 64%, 3% 32%, 22% 8%); }
.sc-rain .lamp::after { content: ''; position: absolute; inset: 22%; background: rgba(255,190,120,.1); clip-path: inherit; }
.sc-rain .frame { position: absolute; inset: 0; pointer-events: none; }
.sc-rain .frame > * { position: absolute; }
.sc-rain .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.sc-rain .curtain { position: absolute; inset: 0; background: #05060a; opacity: 0; pointer-events: none; }
.sc-rain .hand { position: absolute; left: 0; top: 0; pointer-events: none; opacity: 0; transform-origin: 30% 1%; will-change: transform, opacity; }
.sc-rain .hand svg { display: block; width: 100%; height: 100%; overflow: visible; }

/* bedroom: a wooden frame and sill, a plant and the cat */
.sc-rain .f-bedroom .wood { inset: 0; box-shadow: inset 0 0 0 2.4vmin #2a211b, inset 0 0 0 3vmin #140f0c, inset 0 0 10vmin rgba(0,0,0,.85); }
.sc-rain .f-bedroom .sill { left: 0; right: 0; bottom: 0; height: 6%; background: linear-gradient(#4a3a2e, #241b15); box-shadow: 0 -.6vmin 1.4vmin rgba(0,0,0,.6); }
.sc-rain .cat { right: 9%; bottom: 5.4%; width: 15vmin; height: 15vmin; }
.sc-rain .cat svg { width: 100%; height: 100%; overflow: visible; }
.sc-rain .cat .tail { transform-origin: 62px 92px; animation: rain-tail 3.2s ease-in-out infinite; }
.sc-rain .cat .eye { animation: rain-blink 5.5s infinite; transform-origin: center; transform-box: fill-box; }
.sc-rain .cat .head { transform-origin: 40px 40px; transition: transform .6s ease; }
@keyframes rain-tail { 0%,100% { transform: rotate(0deg); } 50% { transform: rotate(16deg); } }
@keyframes rain-blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
.sc-rain .plant { left: 7%; bottom: 5.4%; width: 8vmin; height: 12vmin; }
.sc-rain .plant i { position: absolute; left: 15%; right: 15%; bottom: 0; height: 38%; background: linear-gradient(90deg, #8a4a2a, #b8653a 45%, #7a3f22); border-radius: 0 0 22% 22%; }
.sc-rain .plant b { position: absolute; bottom: 34%; width: 22%; height: 62%; background: #2c4a2a; border-radius: 50% 50% 40% 40%; box-shadow: inset -.4vmin 0 0 rgba(0,0,0,.35); }

/* everything inside is cut from paper and card */
.sc-rain .frame .kk-paper { background-blend-mode: multiply, screen; }
.sc-rain .cat svg, .sc-rain .plant { filter: drop-shadow(.2vmin .9vmin .8vmin rgba(0,0,0,.6)); }
.sc-rain .f-bedroom .sill.kk-paper, .sc-rain .f-cafe .counter.kk-paper, .sc-rain .f-bus .panel.kk-paper, .sc-rain .f-car .dash.kk-paper { box-shadow: 0 -.4vmin 1.2vmin rgba(0,0,0,.55); }
.sc-rain .plant i.kk-paper, .sc-rain .plant b.kk-paper { border-radius: 0; }
/* a note torn from a pad and taped to the inside of the glass */
.sc-rain .note { position: absolute; z-index: 6; pointer-events: none; filter: drop-shadow(.2vmin .8vmin .9vmin rgba(0,0,0,.55)); }
.sc-rain .note .sheet { position: absolute; inset: 0; }
.sc-rain .note .txt { position: absolute; inset: 9% 8% 10%; --lalign: center; color: var(--ink); }
.sc-rain .note .txt .lw.wait { opacity: .22; }
.sc-rain .note.ruled .sheet { background-image: repeating-linear-gradient(transparent 0 1.9em, rgba(60,110,180,.35) 1.9em calc(1.9em + 1px)) !important; }
/* bus: a rubber-edged window, the grab rail, the seat in front, the STOP button */
.sc-rain .f-bus .hole { left: 4%; right: 4%; top: 9%; bottom: 17%; border-radius: 3.2vmin; box-shadow: 0 0 0 100vmax #262a31, inset 0 0 0 1.3vmin #0d0e11, inset 0 0 4vmin rgba(0,0,0,.85); }
.sc-rain .f-bus .panel { left: 0; right: 0; bottom: 0; height: 17%; background: linear-gradient(#30353d, #1b1e23); }
.sc-rain .f-bus .rail { left: 2%; right: 2%; top: 3.4%; height: 1.5vmin; border-radius: 99px; background: linear-gradient(#f1f4f6, #8c959c 55%, #c9d0d4); box-shadow: 0 .5vmin 1vmin rgba(0,0,0,.5); }
.sc-rain .f-bus .strap { top: 3.6%; width: 2.6vmin; height: 7vmin; border: .6vmin solid #c7ccd0; border-top-width: 0; border-radius: 0 0 1.4vmin 1.4vmin; transform-origin: 50% 0; animation: rain-sway 2.6s ease-in-out infinite; }
@keyframes rain-sway { 0%,100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
.sc-rain .f-bus .seat { left: -4%; bottom: -6%; width: 40%; height: 22%; border-radius: 4vmin 4vmin 0 0;
  background: repeating-linear-gradient(45deg, #24305e 0 .7vmin, #b8324a .7vmin 1vmin, #24305e 1vmin 2vmin, #e4b33a 2vmin 2.2vmin), #24305e; box-shadow: inset 0 1.4vmin 2vmin rgba(255,255,255,.12), 0 -1vmin 2vmin rgba(0,0,0,.5); }
.sc-rain .f-bus .stop { right: 7%; bottom: 4.5%; width: 9vmin; height: 9vmin; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(circle at 40% 35%, #ff6b5e, #c4161c 60%, #7d0c10); box-shadow: 0 0 0 .8vmin #e9c33a, 0 .6vmin 1.2vmin rgba(0,0,0,.6);
  font: 400 2.2vmin/1 'Archivo Black', sans-serif; color: #fff; letter-spacing: .04em; transition: transform .1s, box-shadow .2s; }
.sc-rain .f-bus .stop.on { transform: scale(.92); box-shadow: 0 0 0 .8vmin #e9c33a, 0 0 4vmin 1vmin rgba(255,70,60,.8); }
.sc-rain .f-bus .sign { right: 20%; bottom: 6.5%; padding: .6vmin 1.2vmin; background: #0c0d0f; border-radius: .6vmin; font: 400 2.4vmin/1 'VT323', monospace; color: #ffb12a; text-shadow: 0 0 .8vmin rgba(255,170,40,.8); white-space: nowrap; }

/* car: pillars, dashboard, mirror and the air freshener */
.sc-rain .f-car .pillar { top: 0; bottom: 0; width: 13%; background: linear-gradient(90deg, #0b0b0e, #18181d); }
.sc-rain .f-car .pillar.l { left: 0; clip-path: polygon(0 0, 55% 0, 100% 100%, 0 100%); }
.sc-rain .f-car .pillar.r { right: 0; clip-path: polygon(45% 0, 100% 0, 100% 100%, 0 100%); }
.sc-rain .f-car .roof { left: 0; right: 0; top: 0; height: 5%; background: linear-gradient(#15151a, #0b0b0e); }
.sc-rain .f-car .dash { left: -5%; right: -5%; bottom: -2%; height: 22%; border-radius: 50% 50% 0 0 / 40% 40% 0 0; background: linear-gradient(#1f1f25, #0d0d10 60%); box-shadow: 0 -1vmin 3vmin rgba(0,0,0,.6), inset 0 .5vmin 0 rgba(255,255,255,.05); }
.sc-rain .f-car .dial { bottom: 5%; width: 10vmin; height: 5vmin; border-radius: 10vmin 10vmin 0 0; border: .4vmin solid rgba(255,170,60,.7); border-bottom: 0; box-shadow: 0 0 1.4vmin rgba(255,150,40,.45); }
.sc-rain .f-car .dial i { position: absolute; left: 50%; bottom: 0; width: .4vmin; height: 4vmin; background: #ff5a2a; transform-origin: 50% 100%; rotate: -40deg; transition: rotate 1.2s ease; }
.sc-rain .f-car .mirror { left: 50%; top: 2%; width: 20vmin; height: 6vmin; translate: -50% 0; border-radius: 1.6vmin; background: linear-gradient(#26262c, #121216); box-shadow: 0 .6vmin 1.4vmin rgba(0,0,0,.6); }
.sc-rain .f-car .mirror::after { content: ''; position: absolute; inset: .7vmin; border-radius: 1vmin; background: linear-gradient(170deg, #3b3550, #191726 60%, #3a2430); }
.sc-rain .f-car .fresh { left: 50%; top: 7.4%; width: 4.4vmin; height: 9vmin; transform-origin: 50% 0; animation: rain-swing 2.2s ease-in-out infinite; }
.sc-rain .f-car .fresh::before { content: ''; position: absolute; left: 50%; top: 0; width: 1px; height: 30%; background: #ddd; }
.sc-rain .f-car .fresh::after { content: ''; position: absolute; left: 0; right: 0; top: 28%; bottom: 0; background: #2f9a4a; clip-path: polygon(50% 0, 72% 28%, 62% 28%, 86% 58%, 70% 58%, 100% 88%, 56% 88%, 56% 100%, 44% 100%, 44% 88%, 0 88%, 30% 58%, 14% 58%, 38% 28%, 28% 28%); }
@keyframes rain-swing { 0%,100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }

/* café: lettering on the glass, an OPEN sign, the counter and a cup */
.sc-rain .f-cafe .edge { inset: 0; box-shadow: inset 0 0 0 1.8vmin #121014, inset 0 0 0 2.2vmin #2d2830, inset 0 0 12vmin rgba(0,0,0,.7); }
.sc-rain .f-cafe .gold { left: 50%; top: 5%; translate: -50% 0; transform: scaleX(-1); white-space: nowrap; text-align: center;
  font: italic 700 6.2vmin/1 'Playfair Display', serif; letter-spacing: .02em; color: #dcae4c;
  text-shadow: 0 -1px 0 #fff1b8, 0 1px 0 #8a5a14, 0 0 1.4vmin rgba(255,200,110,.35); opacity: .85; }
.sc-rain .f-cafe .gold small { display: block; margin-top: .6vmin; font: 400 1.8vmin/1 'DM Mono', monospace; letter-spacing: .5em; }
.sc-rain .f-cafe .open { right: 5%; top: 6%; transform: scaleX(-1); padding: .6vmin 1.6vmin; border: .45vmin solid #ff4f8b; border-radius: 1.4vmin;
  font: 400 4vmin/1 'Monoton', sans-serif; color: #ffd0e0; text-shadow: 0 0 .6vmin #ff4f8b, 0 0 2vmin #ff4f8b; box-shadow: 0 0 2vmin rgba(255,79,139,.6), inset 0 0 1.4vmin rgba(255,79,139,.4);
  animation: rain-flicker 7s infinite; }
@keyframes rain-flicker { 0%, 40%, 43%, 46%, 100% { opacity: 1; } 41.5%, 44.5% { opacity: .25; } }
.sc-rain .f-cafe .counter { left: 0; right: 0; bottom: 0; height: 12%; background: linear-gradient(#6b4a32, #3a2618 30%, #24170e); box-shadow: 0 -1vmin 2vmin rgba(0,0,0,.6); }
.sc-rain .f-cafe .cup { left: 9%; bottom: 7%; width: 11vmin; height: 8vmin; }
.sc-rain .f-cafe .cup i { position: absolute; left: 12%; right: 18%; top: 0; bottom: 18%; background: linear-gradient(90deg, #d9d2c8, #fffaf2 45%, #cfc6ba); border-radius: 0 0 40% 40%; }
.sc-rain .f-cafe .cup b { position: absolute; right: 2%; top: 18%; width: 22%; height: 38%; border: .8vmin solid #e6dfd4; border-left: 0; border-radius: 0 50% 50% 0; }
.sc-rain .f-cafe .cup u { position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: radial-gradient(ellipse at 50% 30%, #fffaf2, #c9c0b2 70%); border-radius: 50%; }
.sc-rain .f-cafe .steam { left: 11%; bottom: 15%; width: 6vmin; height: 12vmin; }
.sc-rain .f-cafe .steam s { position: absolute; bottom: 0; width: 1.2vmin; height: 100%; border-radius: 50%; background: linear-gradient(transparent, rgba(255,255,255,.35), transparent); filter: blur(.6vmin); animation: rain-steam 3.6s ease-in-out infinite; }
@keyframes rain-steam { 0% { transform: translateY(20%) scaleY(.6); opacity: 0; } 40% { opacity: .9; } 100% { transform: translateY(-40%) translateX(1.4vmin) scaleY(1.2); opacity: 0; } }
.sc-rain .f-cafe .card { right: 8%; bottom: 3.5%; padding: 1vmin 1.6vmin; background: #f5efe3; rotate: 3deg; box-shadow: 0 .6vmin 1.2vmin rgba(0,0,0,.5);
  font: 600 2.4vmin/1.1 'Caveat', cursive; color: #3b2a1e; white-space: nowrap; }
`);

const FACES = [
  { fam: "'Caveat'", w: 700, stroke: 0.11 },
  { fam: "'Kalam'", w: 700, stroke: 0.1 },
  { fam: "'Permanent Marker'", w: 400, stroke: 0.07 },
  { fam: "'Nothing You Could Do'", w: 400, stroke: 0.14 },
  { fam: "'Gochi Hand'", w: 400, stroke: 0.12 },
  { fam: "'Shadows Into Light'", w: 400, stroke: 0.16 },
  { fam: "'Rock Salt'", w: 400, stroke: 0.06, small: 0.8 },
  { fam: "'Reenie Beanie'", w: 400, stroke: 0.2, big: 1.15 },
  { fam: "'Covered By Your Grace'", w: 400, stroke: 0.13 },
];
const LIGHTS = ['255,196,120', '255,150,90', '140,200,255', '255,230,175', '255,90,130', '150,255,200', '255,120,80'];
const UMBRELLAS = ['#1b1b22', '#1b1b22', '#2a2f45', '#b8324a', '#e4b33a', '#3a7bd5', '#2f9a4a'];

// each window: where its glass is (screen fractions), its fog colour, how the rain moves on it
const PLACES = {
  bedroom: { glass: [0.04, 0.04, 0.92, 0.9], fog: '112,122,142', tint: ['70,80,100', '255,190,150'] },
  bus:     { glass: [0.06, 0.11, 0.88, 0.7], fog: '104,112,124', tint: ['60,70,90', '255,200,120'] },
  car:     { glass: [0.14, 0.17, 0.72, 0.58], fog: '96,104,122', tint: ['50,60,90', '255,90,80'] },
  cafe:    { glass: [0.05, 0.2, 0.9, 0.64], fog: '124,118,116', tint: ['90,80,80', '255,200,140'] },
};

const ROUGH = `<filter id="rain-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>`;
const HAND = `<svg viewBox="0 0 100 170" aria-hidden="true">${ROUGH}
  <g fill="#2a2024" filter="url(#rain-rough)">
    <rect x="22" y="0" width="17" height="84" rx="8.5"/>
    <rect x="38" y="46" width="16" height="44" rx="8"/>
    <rect x="53" y="52" width="15" height="40" rx="7.5"/>
    <rect x="66" y="60" width="13" height="34" rx="6.5"/>
    <path d="M26 72 Q6 74 4 98 Q14 106 30 94 Z"/>
    <rect x="18" y="68" width="62" height="70" rx="22"/>
  </g>
  <rect x="22" y="2" width="5" height="70" rx="2.5" fill="rgba(255,200,160,.16)"/>
  <g filter="url(#rain-rough)"><path d="M14 130 L84 127 L85 172 L13 172 Z" fill="#c84a3a"/>
  <path d="M14 138 H84 M14 147 H84 M14 156 H84 M14 165 H84" stroke="#f3efe6" stroke-width="3.2" opacity=".85"/></g>
</svg>`;

const CAT = `<svg viewBox="0 0 100 100" aria-hidden="true"><filter id="rain-rough2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter><g fill="#17131b" filter="url(#rain-rough2)">
  <path class="tail" d="M62 92 Q96 90 92 64 Q90 52 82 50 Q88 64 84 74 Q78 86 60 86 Z"/>
  <path d="M22 100 Q16 70 30 56 Q40 48 52 52 Q68 58 70 80 Q72 96 66 100 Z"/>
  <g class="head"><path d="M24 50 Q20 32 26 22 L30 10 L38 22 Q44 20 50 22 L58 10 L60 24 Q66 34 60 48 Q52 58 40 58 Q28 58 24 50 Z"/>
  <ellipse class="eye" cx="35" cy="36" rx="3" ry="2.4" fill="#e8c55a"/><ellipse class="eye" cx="51" cy="36" rx="3" ry="2.4" fill="#e8c55a"/></g></g></svg>`;

const STOPS = ['NEXT STOP: KOPITIAM SQ', 'NEXT STOP: RIVER VALLEY', 'NEXT STOP: CHINATOWN', 'NEXT STOP: BUGIS', 'NEXT STOP: OLD AIRPORT RD'];
const CARDS = ['wifi: kopi2go', 'teh tarik $1.80', 'back in 5 min', 'kaya toast set', 'no outside food'];

export default function rain(root, ctx) {
  root.classList.add('sc-rain');
  useFonts('Courier+Prime:wght@700', 'Kalam:wght@700', 'Nothing+You+Could+Do', 'Gochi+Hand', 'Shadows+Into+Light', 'Reenie+Beanie', 'Covered+By+Your+Grace');
  const city = canvas(root);
  const fog = canvas(root);
  const glass = canvas(root);
  const lampEl = el('div', 'lamp', root);
  const frame = el('div', 'frame', root);
  const hand = el('div', 'hand', root);
  hand.innerHTML = HAND;
  const curtain = el('div', 'curtain', root);
  const sr = el('div', 'sr', root);
  sr.setAttribute('aria-live', 'polite');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let place = pick(['bedroom', 'bedroom', 'bus', 'car', 'cafe']), P = PLACES[place];
  let bg = null, fogTex = null, cur = null, runs = [], t = 0, kick = 0, sweep = -1, flash = 0, bolt = null, filled = false, refog = 0, lastSlot = -1, pendingFog = false;
  let cars = [], beads = [], walkers = [], said = -1, fogAcc = 0, here = 0, stayFor = randi(4, 6), lastChorus = false;
  let note = null, noteLyr = null, sinceNote = 1;
  let scroll = 0, speed = 1, wiper = null, nextWipe = 2, curtainT = -1, handA = 0, catEl = null, stopEl = null, dialEl = null;
  // song-clock timers: they stand still while the song is paused
  let clock = 0, timers = [];
  const later = (s, fn) => timers.push({ at: clock + s, fn });
  const wait = (s) => new Promise((ok) => later(s, ok));

  const glassRect = () => { const [x, y, w, h] = P.glass; return { x: x * fog.w, y: y * fog.h, w: w * fog.w, h: h * fog.h }; };

  /* ---------- the window's frame and the things around it ---------- */
  function buildFrame() {
    frame.className = 'frame f-' + place;
    frame.textContent = '';
    catEl = stopEl = dialEl = null;
    lampEl.style.display = place === 'bedroom' || place === 'cafe' ? '' : 'none';
    if (place === 'bedroom') {
      el('div', 'wood', frame); el('div', 'sill', frame);
      const plant = el('div', 'plant', frame);
      el('i', null, plant);
      [[18, -14], [40, 4], [60, 16]].forEach(([l, r]) => { const b = el('b', null, plant); b.style.left = l + '%'; b.style.rotate = r + 'deg'; });
      catEl = el('div', 'cat', frame); catEl.innerHTML = CAT;
      paperize([['.sill', '#5a3f2b', 't'], ['.plant i', '#b5623a', 'b']]);
    } else if (place === 'bus') {
      el('div', 'panel', frame); el('div', 'hole', frame); el('div', 'rail', frame);
      [18, 46, 74].forEach((x, i) => { const s = el('div', 'strap', frame); s.style.left = x + '%'; s.style.animationDelay = -i * 0.7 + 's'; });
      el('div', 'seat', frame);
      el('div', 'sign', frame, pick(STOPS));
      stopEl = el('div', 'stop', frame, 'STOP');
      paperize([['.panel', '#2e333b', 't'], ['.seat', '#24305e', '']]);
      const seat = frame.querySelector('.seat'); if (seat) seat.style.backgroundImage += ', repeating-linear-gradient(45deg, transparent 0 1.4vmin, rgba(184,50,74,.8) 1.4vmin 1.9vmin, transparent 1.9vmin 3vmin, rgba(228,179,58,.8) 3vmin 3.3vmin)';
    } else if (place === 'car') {
      el('div', 'roof', frame); el('div', 'pillar l', frame); el('div', 'pillar r', frame);
      el('div', 'dash', frame);
      [[30], [58]].forEach(([x]) => { const d = el('div', 'dial', frame); d.style.left = x + '%'; el('i', null, d); if (!dialEl) dialEl = d.firstChild; });
      el('div', 'mirror', frame); el('div', 'fresh', frame);
      paperize([['.dash', '#1c1c22', 't'], ['.roof', '#141419', 'b']]);
    } else {
      el('div', 'edge', frame);
      const g = el('div', 'gold', frame, pick(['Kopi & Co.', 'Rainy Day Café', 'Toast & Teh', 'The Night Kitchen']));
      el('small', null, g, 'KOPI · ROTI · TEH');
      el('div', 'open', frame, 'open');
      el('div', 'counter', frame);
      const cup = el('div', 'cup', frame); el('u', null, cup); el('i', null, cup); el('b', null, cup);
      const st = el('div', 'steam', frame);
      [0, 1.8, 3.4].forEach((x, i) => { const s = el('s', null, st); s.style.left = x + 'vmin'; s.style.animationDelay = -i * 1.2 + 's'; });
      el('div', 'card', frame, pick(CARDS));
      paperize([['.counter', '#6b4a32', 't'], ['.cup i', '#f3efe6', ''], ['.card', '#f5efe3', 'b']]);
    }
  }

  // give the frame's pieces paper grain and a torn or scissor-cut edge
  function paperize(list) {
    for (const [sel, c, torn] of list) for (const e of frame.querySelectorAll(sel)) {
      e.classList.add('kk-paper'); e.style.setProperty('--c', c); e.style.clipPath = torn ? tornPath(torn, 1.4) : cutPath(1);
    }
  }

  /* ---------- what's outside, painted once per size and place ---------- */
  function towers(g, w, h, rows) {
    for (const r of rows) {
      let x = -rand(20, 60);
      while (x < w) {
        const bw = rand(w * 0.05, w * 0.13), bh = rand(r.hMin, r.hMax) * h, top = r.base * h - bh;
        g.fillStyle = r.col; lift(g, r.wsz * 0.5);
        g.beginPath(); g.moveTo(x, h); g.lineTo(x, top); torn(g, x, top + rand(-2, 2), x + bw, top + rand(-2, 2), 1.4, x + top); g.lineTo(x + bw, h); g.fill();
        if (chance(0.3)) { g.beginPath(); torn(g, x + bw * 0.4, top - bh * 0.08, x + bw * 0.52, top - bh * 0.08, 1, x); g.lineTo(x + bw * 0.52, top + 1); g.lineTo(x + bw * 0.4, top + 1); g.fill(); }
        flat(g);
        const s = r.wsz * Math.max(1, w / 1000), gap = s * 2.2;
        for (let yy = top + s * 2; yy < r.base * h + 30; yy += gap) {
          for (let xx = x + s; xx < x + bw - s; xx += gap) {
            if (Math.random() > r.win) continue;
            g.fillStyle = `rgba(${pick(['255,214,150', '255,236,190', '200,220,255', '255,190,120'])},${rand(0.45, 0.95)})`;
            g.fillRect(xx + rand(-0.4, 0.4), yy, s * rand(0.85, 1.1), s * 1.3 * rand(0.85, 1.1));
          }
        }
        x += bw + rand(2, 14);
      }
    }
  }
  // light is cellophane: three cut discs of tinted film stacked up, not a glow
  function glow(g, x, y, r, c, a = 0.9) {
    g.save(); g.globalCompositeOperation = 'screen';
    [[1, 0.08], [0.4, 0.3]].forEach(([k, al], i) => { g.fillStyle = `rgba(${c},${(a * al).toFixed(3)})`; cutDisc(g, x, y, r * k, x * 0.37 + y + i, 30); g.fill(); });
    g.restore();
  }
  // the sky in three torn sheets of dark paper
  function skyGrad(g, w, h, a, b, c) {
    g.fillStyle = a; g.fillRect(0, 0, w, h);
    [[b, 0.32], [c, 0.6]].forEach(([col, y], i) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * y); torn(g, 0, h * y, w, h * (y + 0.04), h * 0.012, 77 + i * 31); g.lineTo(w, h); g.fill(); });
  }

  function paintBedroom(g, w, h) {
    skyGrad(g, w, h, '#0b0e1d', '#1c1830', '#2d1d2a');
    glow(g, w * 0.5, h * 0.8, w * 0.7, '255,140,90', 0.22);
    towers(g, w, h, [
      { base: 0.78, hMin: 0.18, hMax: 0.42, col: '#141428', win: 0.12, wsz: 2 },
      { base: 0.84, hMin: 0.16, hMax: 0.5, col: '#0e0f1e', win: 0.18, wsz: 3 },
      { base: 0.92, hMin: 0.2, hMax: 0.62, col: '#08080f', win: 0.24, wsz: 4 },
    ]);
    const st = g.createLinearGradient(0, h * 0.92, 0, h);
    st.addColorStop(0, '#120e14'); st.addColorStop(1, '#1e1418');
    g.fillStyle = st; g.fillRect(0, h * 0.92, w, h * 0.08);
    for (let x = rand(20, 80); x < w; x += rand(w * 0.12, w * 0.2)) {
      glow(g, x, h * 0.86, h * 0.07, '255,190,120');
      g.fillStyle = 'rgba(255,190,120,.25)'; g.fillRect(x - 2, h * 0.93, 4, h * 0.07);
    }
    for (let i = 0; i < 3; i++) glow(g, rand(0.1, 0.9) * w, rand(0.6, 0.8) * h, h * 0.05, pick(['255,60,120', '80,220,255', '255,140,40']));
  }

  // the bus: a long strip of shopfronts that slides past
  function paintStrip(w, h) {
    const sw = Math.round(w * 2.4);
    const c = document.createElement('canvas');
    c.width = sw; c.height = h;
    const g = c.getContext('2d');
    skyGrad(g, sw, h, '#0d0f1c', '#1a1828', '#241a22');
    towers(g, sw, h, [{ base: 0.5, hMin: 0.12, hMax: 0.3, col: '#12121f', win: 0.1, wsz: 2 }]);
    let x = 0;
    while (x < sw) {
      const bw = rand(w * 0.16, w * 0.3);
      g.fillStyle = pick(['#121016', '#151112', '#0f1218', '#16130f']);
      g.fillRect(x, h * 0.32, bw - 3, h * 0.6);
      // upstairs windows
      for (let yy = h * 0.36; yy < h * 0.52; yy += h * 0.07) for (let xx = x + bw * 0.1; xx < x + bw * 0.85; xx += bw * 0.22) {
        if (!chance(0.45)) continue;
        g.fillStyle = `rgba(255,${randi(190, 230)},${randi(120, 170)},.7)`;
        g.fillRect(xx, yy, bw * 0.08, h * 0.035);
      }
      // the shop: small lit panes, a dark awning, a neon glow (no lettering: it fights the writing)
      const lit = pick(['255,226,170', '200,235,255', '255,200,150', '180,255,210']);
      g.fillStyle = `rgba(${lit},.5)`;
      for (let xx = x + bw * 0.1; xx < x + bw * 0.86; xx += bw * 0.27) g.fillRect(xx, h * 0.64, bw * 0.2, h * 0.16);
      g.fillStyle = pick(['#4a1822', '#16284a', '#173a22', '#4a3410']); g.fillRect(x + bw * 0.04, h * 0.59, bw * 0.92, h * 0.035);
      glow(g, x + bw * rand(0.25, 0.75), h * 0.54, h * 0.045, pick(['255,70,130', '90,220,255', '255,170,40', '255,255,255']), 0.85);
      glow(g, x + bw / 2, h * 0.74, bw * 0.45, lit, 0.16);
      x += bw;
    }
    g.fillStyle = '#121014'; g.fillRect(0, h * 0.86, sw, h * 0.14);
    g.fillStyle = 'rgba(255,220,160,.12)'; g.fillRect(0, h * 0.86, sw, 2);
    return c;
  }

  function paintCarBg(g, w, h) {
    skyGrad(g, w, h, '#0a0c18', '#171a2c', '#2a1e26');
    glow(g, w * 0.5, h * 0.5, w * 0.6, '255,130,80', 0.2);
    towers(g, w, h, [{ base: 0.5, hMin: 0.06, hMax: 0.22, col: '#101020', win: 0.14, wsz: 2 }]);
    g.fillStyle = '#0d0c10';
    g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.47, h * 0.5); g.lineTo(w * 0.53, h * 0.5); g.lineTo(w, h); g.fill();
    g.fillStyle = '#08080b'; g.fillRect(0, h * 0.5, w, 2);
  }

  function paintCafe(g, w, h) {
    skyGrad(g, w, h, '#0a0910', '#120f16', '#1a1418');
    // shops over the road: dark fronts, small warm panes, a glow spilling out
    let x = -rand(10, 40);
    while (x < w) {
      const bw = rand(w * 0.14, w * 0.24);
      g.fillStyle = pick(['#120f14', '#101218', '#15110f']); g.fillRect(x, h * 0.18, bw - 4, h * 0.52);
      const lit = pick(['255,210,150', '255,180,120', '200,225,255']);
      for (let yy = h * 0.22; yy < h * 0.4; yy += h * 0.07) for (let xx = x + bw * 0.12; xx < x + bw * 0.85; xx += bw * 0.2) {
        if (chance(0.45)) { g.fillStyle = `rgba(${lit},${rand(0.5, 0.9)})`; g.fillRect(xx, yy, bw * 0.08, h * 0.035); }
      }
      g.fillStyle = `rgba(${lit},.55)`;
      for (let xx = x + bw * 0.12; xx < x + bw * 0.86; xx += bw * 0.26) g.fillRect(xx, h * 0.5, bw * 0.18, h * 0.14);
      glow(g, x + bw / 2, h * 0.58, bw * 0.5, lit, 0.16);
      if (chance(0.5)) glow(g, x + bw * rand(0.2, 0.8), h * 0.46, h * 0.04, pick(['255,60,120', '80,220,255', '255,150,40']), 0.9);
      x += bw;
    }
    g.fillStyle = '#0c0a0d'; g.fillRect(0, h * 0.7, w, h * 0.3);
    g.fillStyle = '#16121a'; g.fillRect(0, h * 0.7, w, h * 0.04);
    for (let x2 = rand(30, 90); x2 < w; x2 += rand(w * 0.18, w * 0.3)) {
      g.fillStyle = '#060508'; g.fillRect(x2, h * 0.3, 3, h * 0.42);
      glow(g, x2, h * 0.3, h * 0.09, '255,200,130');
      g.fillStyle = 'rgba(255,200,130,.16)'; g.fillRect(x2 - 3, h * 0.76, 8, h * 0.2);
    }
  }

  function paint() {
    const { w, h } = city;
    if (!w) return;
    bg = document.createElement('canvas');
    bg.width = w; bg.height = h;
    const g = bg.getContext('2d');
    if (place === 'bedroom') paintBedroom(g, w, h);
    else if (place === 'bus') bg = paintStrip(w, h);
    else if (place === 'car') paintCarBg(g, w, h);
    else paintCafe(g, w, h);
    { const bgc = bg.getContext('2d'); bgc.fillStyle = 'rgba(4,4,10,.3)'; bgc.fillRect(0, 0, bg.width, bg.height); grainOver(bgc, bg.width, bg.height, 0.35); }
    // the fog's own texture: brighter where the lights glow behind it
    fogTex = document.createElement('canvas');
    fogTex.width = w; fogTex.height = h;
    const f = fogTex.getContext('2d');
    f.fillStyle = `rgb(${P.fog})`; f.fillRect(0, 0, w, h);
    const fd = f.createLinearGradient(0, 0, 0, h);
    fd.addColorStop(0, `rgba(${P.tint[0]},.35)`); fd.addColorStop(0.7, `rgba(${P.tint[1]},.12)`); fd.addColorStop(1, `rgba(${P.tint[1]},.25)`);
    f.fillStyle = fd; f.fillRect(0, 0, w, h);
    f.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const x = rand(w), y = rand(0.35, 1) * h, r = rand(70, 160) * (w / 1000 + 0.5);
      const c = place === 'car' && chance(0.4) ? '255,60,50' : pick(LIGHTS);
      f.fillStyle = `rgba(${c},.07)`; cutDisc(f, x, y, r, i * 13, 30); f.fill();
    }
    f.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 1600; i++) {
      f.fillStyle = `rgba(255,255,255,${rand(0.03, 0.09)})`;
      f.beginPath(); f.arc(rand(w), rand(h), rand(0.5, 2), 0, 6.283); f.fill();
    }
    filled = false;
  }
  city.onResize = paint;
  fog.onResize = () => { filled = false; };

  function fillFog(a) {
    const { g, w, h } = fog;
    if (!fogTex) return;
    g.save();
    g.globalAlpha = Math.min(1, a * 0.9);
    g.drawImage(fogTex, 0, 0, w, h);
    g.restore();
  }

  function newBead() { return { x: Math.random(), y: Math.random(), r: rand(0.8, 3.6) * Math.max(1, fog.w / 1200), v: 0, vx: 0 }; }

  function setPlace(p) {
    place = p; P = PLACES[p];
    buildFrame();
    paint();
    cars = []; walkers = []; runs = []; wiper = null; nextWipe = rand(1.5, 3);
    beads = Array.from({ length: p === 'car' ? 170 : 140 }, newBead);
    here = 0; stayFor = randi(4, 6); lastSlot = -1;
  }
  setPlace(place);

  // a quick dip to dark between windows, timed on the song clock
  async function moveTo(p, alive) {
    if (still) { setPlace(p); return; }
    curtainT = 0;
    await wait(0.38);
    if (!alive()) { curtainT = -1; curtain.style.opacity = 0; return; }
    setPlace(p);
  }

  /* ---------- where the next line is written, never twice running ---------- */
  function slot() {
    const tall = fog.w < fog.h;
    const S = tall
      ? [[0.06, 0.04, 0.88, 0.3], [0.06, 0.34, 0.88, 0.3], [0.06, 0.62, 0.88, 0.32]]
      : [[0.04, 0.06, 0.52, 0.42], [0.46, 0.08, 0.5, 0.42], [0.06, 0.5, 0.52, 0.44], [0.44, 0.5, 0.52, 0.44], [0.14, 0.22, 0.72, 0.5]];
    // never land on top of the last line: pick a box that doesn't overlap it
    const prev = S[lastSlot];
    const clear = (b) => !prev || b[0] >= prev[0] + prev[2] || b[0] + b[2] <= prev[0] || b[1] >= prev[1] + prev[3] - 0.03 || b[1] + b[3] <= prev[1] + 0.03;
    let opts = S.map((b, i) => i).filter((i) => i !== lastSlot && clear(S[i]));
    if (!opts.length) opts = S.map((b, i) => i).filter((i) => i !== lastSlot);
    const i = opts[Math.floor(Math.random() * opts.length)];
    lastSlot = i;
    return S[i];
  }

  async function onLine(l) {
    const alive = seq.next();
    cur = null; said = -1;
    // the last line mists over only once the new one has started writing (in a spot clear of it),
    // so the glass is never left empty between lines
    pendingFog = true;
    // move to another window at a seam, or when this one has had its turn
    const turn = !l.isGap && !!l.isChorus !== lastChorus;
    if (!l.isGap) lastChorus = !!l.isChorus;
    here += 1;
    if ((turn && here > 2) || (l.isGap && here > 2) || here > stayFor) {
      const next = pick(Object.keys(PLACES).filter((k) => k !== place));
      await moveTo(next, alive);
      if (!alive()) return;
    }
    const G = glassRect();
    if (l.isGap) {
      // a heart, or initials and a heart, doodled in the fog
      cur = { heart: true, age: 0, span: 1.6, x: G.x + G.w * rand(0.3, 0.7), y: G.y + G.h * rand(0.3, 0.6), s: Math.min(G.w, G.h) * 0.16 };
      if (stopEl) ding();
      return;
    }
    if (l.isChorus) {
      sweep = 0;
      if (chance(0.6) && place !== 'car') { flash = 1; bolt = makeBolt(); }
      if (stopEl) ding();
      if (place === 'car') nextWipe = 0;
    }
    if (catEl) catEl.querySelector('.head').style.transform = `rotate(${rand(-14, 10).toFixed(0)}deg)`;
    if (dialEl) dialEl.style.rotate = rand(-50, 30).toFixed(0) + 'deg';
    note?.remove(); note = null;
    sinceNote += 1;
    if (sinceNote >= 3 && chance(0.4)) { sinceNote = 0; return noteLine(l, G, alive); }
    const face = pick(FACES);
    await fontReady(face.fam, face.w);
    if (!alive()) return;
    sr.textContent = l.text;
    const [sx, sy, sw, sh] = slot();
    const W = G.w * sw, H = G.h * sh;
    const k = rand(0.92, 1.1) * (face.big || 1) * (face.small || 1) * (l.isChorus ? 1.12 : 1);
    const { size, rows, font } = fitRows(l.text, { family: face.fam, weight: face.w, maxWidth: W, maxHeight: H * Math.min(1, k), maxSize: Math.min(H * 0.5, fog.h * 0.17) * k, lineHeight: 1.08 });
    const g = fog.g;
    g.font = font;
    // word boundaries along each row, so the writing keeps pace with the singing
    const words = [];
    const rw = rows.map((r, ri) => {
      let x = 0;
      r.split(' ').forEach((wd, j) => {
        const ww = g.measureText((j ? ' ' : '') + wd).width;
        words.push({ ri, end: x + ww });
        x += ww;
      });
      return g.measureText(r).width;
    });
    const align = pick(['left', 'center', 'center', 'right']);
    cur = {
      rows, rw, words, size, font, face, align,
      x: G.x + G.w * sx, y: G.y + G.h * sy + (H - rows.length * size * 1.08) / 2, W,
      tilt: rand(-0.09, 0.07), clarity: rand(0.75, 1), tint: pick(['255,190,130', '140,200,255', '255,120,170', '255,255,255', '170,255,210']),
      shown: rows.map(() => 0), dripped: new Set(), timed: !!l.wordTimes?.length, age: 0, span: clamp(l.duration * 0.7, 700, 3600) / 1000,
      showHand: !still && chance(0.6), doodle: chance(l.isChorus ? 0.5 : 0.3) ? pick(['under', 'under', 'star', 'heart', 'smile']) : null, dk: 0,
    };
    if (!cur.timed) said = words.length - 1;
  }

  // a torn-off note on the glass, each one a different pad, ink and hand
  const NOTES = [
    { c: '#f3efe6', ink: '#1b1a2e', hero: '#ff2e88', fam: "'Permanent Marker'", w: 400, ruled: true },
    { c: '#ffd84a', ink: '#2a2015', hero: '#c4161c', fam: "'Caveat'", w: 700 },
    { c: '#ff6fa8', ink: '#2b0f1d', hero: '#ffffff', fam: "'Gochi Hand'", w: 400 },
    { c: '#4fd0cc', ink: '#08292a', hero: '#ffffff', fam: "'Kalam'", w: 700 },
    { c: '#f5efe3', ink: '#3b2a1e', hero: '#14a3a0', fam: "'Courier Prime', 'Courier New', monospace", w: 700, typed: true },
  ];
  let lastNote = -1;
  async function noteLine(l, G, alive) {
    let ni = randi(0, NOTES.length - 1); if (ni === lastNote) ni = (ni + 1) % NOTES.length; lastNote = ni;
    const N = NOTES[ni];
    await fontReady(N.fam, N.w);
    if (!alive()) return;
    sr.textContent = l.text;
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    const nw = (tall ? 0.7 : 0.36) * W, nh = Math.min(nw * 0.85, H * 0.42);
    const n = el('div', 'note' + (N.ruled ? ' ruled' : ''), root);
    Object.assign(n.style, { width: nw + 'px', height: nh + 'px', left: G.x / fog.w * W + rand(0.05, 1) * Math.max(0, G.w / fog.w * W - nw) + 'px', top: G.y / fog.h * H + rand(0.05, 0.9) * Math.max(0, G.h / fog.h * H - nh) + 'px', rotate: rand(-6, 6).toFixed(1) + 'deg' });
    const sh = el('div', 'sheet kk-paper', n); sh.style.setProperty('--c', N.c); sh.style.clipPath = tornPath(pick(['t', 'b', 'tb']), 2.2);
    tape(n, { x: rand(30, 70), y: 0, w: '10vmin' });
    if (chance(0.5)) tape(n, { x: 92, y: 88, rot: rand(30, 60), w: '7vmin' });
    const box = el('div', 'txt', n); box.style.setProperty('--ink', N.ink); box.style.setProperty('--hero', N.hero);
    const lyr = lyric(box, l, { family: N.fam, weight: N.w, lineHeight: 1.12, maxSize: nh * 0.3, gap: 0.24, upper: !!N.typed && chance(0.5) });
    if (!still) n.animate([{ transform: 'translateY(-14%) rotate(-10deg) scale(1.08)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
    note = n; noteLyr = lyr;
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }

  function ding() {
    stopEl.classList.add('on');
    later(0.35, () => stopEl?.classList.remove('on'));
  }

  function makeBolt() {
    const { w, h } = city;
    const pts = [[rand(0.15, 0.85) * w, 0]];
    while (pts[pts.length - 1][1] < h * rand(0.45, 0.62)) { const [x, y] = pts[pts.length - 1]; pts.push([x + rand(-0.04, 0.04) * w, y + rand(0.04, 0.08) * h]); }
    const fork = pts.slice(randi(2, Math.max(2, pts.length - 2))).map(([x, y], i) => [x + i * rand(0.01, 0.03) * w, y + i * 4]);
    return { pts, fork };
  }

  // how far along each row the finger should be by now
  function targets(c) {
    const out = c.rows.map(() => 0);
    const upto = c.timed ? said : Math.floor((c.age / c.span) * c.words.length);
    c.words.forEach((wd, i) => { if (i <= upto) out[wd.ri] = Math.max(out[wd.ri], wd.end); });
    return out;
  }
  const rowX = (c, i) => c.x + (c.align === 'left' ? 0 : c.align === 'right' ? c.W - c.rw[i] : (c.W - c.rw[i]) / 2);

  function heartPath(g, cx, cy, s, k) {
    g.beginPath();
    for (let i = 0; i <= 60 * k; i++) {
      const a = (i / 60) * Math.PI * 2;
      const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
      const px = cx + (x / 17) * s, py = cy + (y / 17) * s;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  }

  // the finished line gets a little extra: underlined, a star, a heart, a smiley
  function doodle(g, c, dt) {
    c.dk = Math.min(1, c.dk + dt * 1.6);
    const last = c.rows.length - 1;
    const x0 = rowX(c, last), y = c.y + c.size * 1.08 * (last + 0.5), rw = c.rw[last];
    g.lineWidth = c.size * 0.09;
    g.save(); g.translate(x0, y); g.rotate(c.tilt);
    if (c.doodle === 'under') {
      g.beginPath(); g.moveTo(0, c.size * 0.55);
      g.quadraticCurveTo(rw * 0.5 * c.dk, c.size * 0.7, rw * c.dk, c.size * 0.5); g.stroke();
    } else {
      const s = c.size * 0.42, cx = rw + c.size * 0.6, cy = -c.size * 0.1;
      if (c.doodle === 'heart') heartPath(g, cx, cy, s, c.dk);
      else if (c.doodle === 'star') {
        g.beginPath();
        const n = Math.ceil(10 * c.dk);
        for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, r = i % 2 ? s * 0.45 : s; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; i ? g.lineTo(px, py) : g.moveTo(px, py); }
        g.stroke();
      } else {
        g.beginPath(); g.arc(cx, cy, s, 0, Math.PI * 2 * c.dk); g.stroke();
        if (c.dk > 0.6) { g.beginPath(); g.arc(cx - s * 0.35, cy - s * 0.2, s * 0.08, 0, 6.3); g.arc(cx + s * 0.35, cy - s * 0.2, s * 0.08, 0, 6.3); g.fill(); g.beginPath(); g.arc(cx, cy + s * 0.05, s * 0.5, 0.3, Math.PI - 0.3); g.stroke(); }
      }
    }
    g.restore();
  }

  function wipe(c, dt) {
    const { g } = fog;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.strokeStyle = '#000'; g.fillStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
    if (c.heart) {
      c.started = true;
      g.lineWidth = c.s * 0.14;
      heartPath(g, c.x, c.y, c.s, clamp(c.age / c.span, 0, 1));
      g.restore();
      return null;
    }
    const tg = targets(c);
    g.font = c.font; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.lineWidth = c.size * c.face.stroke;
    g.globalAlpha = c.clarity;
    let tip = null, done = true;
    c.rows.forEach((r, i) => {
      c.shown[i] = Math.min(tg[i], c.shown[i] + dt * c.size * 9);
      const shown = c.shown[i];
      if (shown < c.rw[i] - 1) done = false;
      if (shown <= 0) return;
      c.started = true;
      const rw = c.rw[i], x0 = rowX(c, i), y = c.y + c.size * 1.08 * (i + 0.5);
      if (shown < tg[i] || shown < rw - 1) tip = { x: x0 + shown * Math.cos(c.tilt), y: y + shown * Math.sin(c.tilt) };
      g.save();
      g.translate(x0, y); g.rotate(c.tilt);
      g.beginPath(); g.rect(-c.size * 0.3, -c.size, shown + c.size * 0.3, c.size * 2); g.clip();
      // a bright wet rim on the fog round each letter, so the writing reads sharp whatever is outside
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.22 * c.clarity; g.strokeStyle = '#fffaf2';
      g.lineWidth = c.size * (c.face.stroke + 0.08); g.strokeText(r, 0, 0);
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = c.clarity; g.strokeStyle = '#000'; g.lineWidth = c.size * c.face.stroke;
      g.fillText(r, 0, 0); g.strokeText(r, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.07; g.fillStyle = `rgb(${c.tint})`; g.fillText(r, 0, 0);
      g.restore();
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = c.clarity; g.fillStyle = '#000';
      if (shown >= rw - 1 && !c.dripped.has(i)) {
        c.dripped.add(i);
        const n = 1 + (chance(0.6) ? 1 : 0) + (chance(0.35) ? 1 : 0);
        for (let k = 0; k < n; k++) runs.push({ x: x0 + rand(0.05, 0.95) * rw, y: y + c.size * 0.3 + rw * Math.sin(c.tilt) * 0.5, v: rand(26, 70), life: rand(1.4, 3.4), age: 0, wd: rand(2, 4.5) });
      }
    });
    if (done && c.doodle && c.dk < 1) doodle(g, c, dt);
    g.restore();
    return tip;
  }

  /* ---------- outside, every frame ---------- */
  function walk(g, w, h, base, scale, dt) {
    if (walkers.length < 4 && chance(dt * 0.35)) {
      const dir = chance(0.5) ? 1 : -1;
      walkers.push({ x: dir > 0 ? -0.08 : 1.08, dir, v: rand(0.035, 0.07), ph: rand(6), u: pick(UMBRELLAS), s: scale * rand(0.85, 1.15), y: base + rand(-0.01, 0.02) });
    }
    for (const p of walkers) {
      p.x += p.v * p.dir * dt; p.ph += dt * 7;
      const x = p.x * w, y = p.y * h, s = p.s * h, sw = Math.sin(p.ph) * s * 0.12;
      g.strokeStyle = '#0a090c'; g.lineWidth = s * 0.07; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y - s * 0.38); g.lineTo(x + sw, y); g.moveTo(x, y - s * 0.38); g.lineTo(x - sw, y); g.stroke();
      g.fillStyle = '#0a090c';
      g.beginPath(); g.roundRect(x - s * 0.1, y - s * 0.78, s * 0.2, s * 0.44, s * 0.06); g.fill();
      g.beginPath(); g.arc(x, y - s * 0.86, s * 0.08, 0, 6.3); g.fill();
      g.fillStyle = p.u;
      g.beginPath(); g.ellipse(x + p.dir * s * 0.04, y - s * 1.0, s * 0.32, s * 0.16, 0, Math.PI, 0); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.stroke();
      g.strokeStyle = '#0a090c'; g.lineWidth = s * 0.025;
      g.beginPath(); g.moveTo(x + p.dir * s * 0.04, y - s * 1.0); g.lineTo(x + p.dir * s * 0.04, y - s * 0.7); g.stroke();
    }
    walkers = walkers.filter((p) => p.x > -0.15 && p.x < 1.15);
  }

  function traffic(g, w, h, dt, yA, yB) {
    if (chance(dt * 1.6)) cars.push({ x: -0.1, dir: 1, v: rand(0.08, 0.16), y: yA + rand(0, 0.02) });
    if (chance(dt * 1.6)) cars.push({ x: 1.1, dir: -1, v: rand(0.08, 0.16), y: yB + rand(0, 0.015) });
    g.globalCompositeOperation = 'lighter';
    for (const c of cars) {
      c.x += c.v * c.dir * dt;
      const x = c.x * w, y = c.y * h, col = c.dir > 0 ? '255,245,220' : '255,60,50', r = h * 0.03;
      glow(g, x, y, r, col, 0.95); glow(g, x + r * 0.9, y, r, col, 0.95);
      g.fillStyle = `rgba(${col},.18)`; g.fillRect(x - 2, y + 4, r * 1.2, h * 0.04);
    }
    cars = cars.filter((c) => c.x > -0.2 && c.x < 1.2);
    g.globalCompositeOperation = 'source-over';
  }

  function drawCar(g, w, h, dt) {
    g.drawImage(bg, 0, 0, w, h);
    const vx = w * 0.5, vy = h * 0.5;
    // lane dashes rushing toward us
    scroll = (scroll + dt * speed * 0.9) % 1;
    g.fillStyle = 'rgba(255,240,200,.55)';
    for (let i = 0; i < 8; i++) {
      const z = ((i / 8 + scroll) % 1), p = z * z;
      const y = vy + (h - vy) * p, len = (h - vy) * 0.06 * (0.3 + p), wd = 1 + p * w * 0.012;
      g.fillRect(vx - wd / 2 - p * w * 0.02, y, wd, len);
    }
    g.globalCompositeOperation = 'lighter';
    // the car ahead: tail lights, brighter when it brakes
    const brake = sweep >= 0 ? 1 : 0.55;
    const by = h * 0.6 + Math.sin(t * 2) * 2;
    glow(g, vx - w * 0.05, by, h * 0.05, '255,40,30', brake); glow(g, vx + w * 0.05, by, h * 0.05, '255,40,30', brake);
    g.fillStyle = 'rgba(255,40,30,.15)'; g.fillRect(vx - w * 0.06, by + h * 0.03, w * 0.12, h * 0.14);
    // a traffic light up ahead
    const red = Math.floor(t / 6) % 2 === 0;
    glow(g, w * 0.78, h * 0.32, h * 0.05, red ? '255,50,40' : '60,255,140', 0.9);
    // oncoming headlights and street lamps sliding out from the middle
    if (chance(dt * 0.9)) cars.push({ z: 0, side: chance(0.7) ? -1 : 1, lamp: chance(0.5) });
    for (const c of cars) {
      c.z += dt * 0.45 * speed;
      const p = c.z * c.z, x = vx + c.side * p * w * 0.7, y = c.lamp ? vy - p * h * 0.5 : vy + p * h * 0.25, r = h * (0.01 + p * 0.09);
      if (c.lamp) glow(g, x, y, r * 1.4, '255,190,110', 0.8);
      else { glow(g, x - r * 0.5, y, r, '255,250,230', 0.95); glow(g, x + r * 0.5, y, r, '255,250,230', 0.95); }
    }
    cars = cars.filter((c) => c.z < 1.2);
    g.globalCompositeOperation = 'source-over';
  }

  function drawOutside(dt) {
    const { g, w, h } = city;
    if (!bg) return;
    if (place === 'bus') {
      // the bus slows for a stop now and then
      speed = 0.55 + 0.45 * Math.max(0, Math.sin(t * 0.25));
      scroll = (scroll + dt * speed * w * 0.16) % bg.width;
      const s = -scroll;
      g.drawImage(bg, s, 0);
      g.drawImage(bg, s + bg.width, 0);
      walk(g, w, h, 0.92, 0.12, dt);
      // lamp posts flash past close up
      const gap = w * 0.55, o = (scroll * 2.2) % gap;
      for (let x = -o; x < w + gap; x += gap) { g.fillStyle = '#060608'; g.fillRect(x, 0, w * 0.018, h); glow(g, x + w * 0.009, h * 0.18, h * 0.12, '255,190,110', 0.5); }
    } else if (place === 'car') drawCar(g, w, h, dt);
    else {
      g.drawImage(bg, 0, 0, w, h);
      if (place === 'bedroom') { traffic(g, w, h, dt, 0.945, 0.925); walk(g, w, h, 0.985, 0.035, dt); }
      else { traffic(g, w, h, dt, 0.8, 0.77); walk(g, w, h, 0.97, 0.26, dt); }
    }
    // keep the outside dark, so letters cleared through the fog read crisp against it
    g.fillStyle = 'rgba(4,4,10,.32)'; g.fillRect(0, 0, w, h);
    // headlights sweeping across the room for the chorus
    if (sweep >= 0) {
      sweep += dt / 2;
      const x = (sweep * 1.8 - 0.4) * w;
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(x, h * 0.6, 0, x, h * 0.6, h * 0.6);
      gr.addColorStop(0, 'rgba(255,248,225,.45)'); gr.addColorStop(1, 'rgba(255,248,225,0)');
      g.fillStyle = gr; g.fillRect(x - h * 0.6, 0, h * 1.2, h);
      g.globalCompositeOperation = 'source-over';
      if (sweep > 1) sweep = -1;
    }
    if (flash > 0) {
      const f = flash > 0.7 ? 0.85 : flash > 0.5 ? 0.1 : flash > 0.35 ? 0.55 : 0;
      g.fillStyle = `rgba(220,225,255,${f * 0.8})`; g.fillRect(0, 0, w, h * 0.9);
      if (bolt && f > 0.3) {
        g.strokeStyle = 'rgba(245,245,255,.95)'; g.lineWidth = 2.4; g.shadowColor = '#cfd8ff'; g.shadowBlur = 18;
        for (const line of [bolt.pts, bolt.fork]) { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
        g.shadowBlur = 0;
      }
      flash = Math.max(0, flash - dt * 1.4);
    }
  }

  function drawGlass(dt) {
    const { g, w, h } = glass;
    g.clearRect(0, 0, w, h);
    // the bus pushes the rain back along the glass; the car's windscreen beads creep up
    const push = place === 'bus' ? -speed * 0.06 : 0;
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i];
      if (b.dead) { if (chance(dt * 0.8)) Object.assign(b, newBead()); continue; }
      if (!b.v && b.r > 2.8 && chance(dt * (place === 'bus' ? 0.9 : 0.35))) b.v = rand(70, 180);
      if (b.v) {
        const py = b.y, px = b.x;
        b.y += (b.v * dt) / h;
        b.x += push * dt * 3 + Math.sin(t * 3 + i) * 0.0004;
        b.v *= Math.pow(0.6, dt);
        if (b.v < 8) b.v = 0;
        for (const o of beads) if (o !== b && !o.v && !o.dead && Math.abs(o.x - b.x) * w < b.r && o.y > py && o.y < b.y + 0.004) { b.r = Math.min(6, Math.hypot(b.r, o.r)); Object.assign(o, newBead(), { y: -0.05 }); }
        if (chance(0.25)) b.trail = (b.trail || []).concat([{ x: px, y: py }]).slice(-14);
      } else if (place === 'car') b.y -= dt * 0.004 * speed;
      if (b.y > 1.03 || b.y < -0.05 || b.x < -0.05) Object.assign(b, newBead(), { y: place === 'car' ? 1.02 : -0.03, x: place === 'bus' ? rand(0.6, 1.05) : Math.random(), trail: [] });
      const x = b.x * w, y = b.y * h, r = b.r;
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
    if (place === 'car') wipers(g, w, h, dt);
  }

  // two wipers sweep the windscreen and clear the beads in their path
  function wipers(g, w, h, dt) {
    nextWipe -= dt;
    if (!wiper && nextWipe <= 0) { wiper = { k: 0 }; nextWipe = rand(3.5, 6); }
    if (!wiper) return;
    const prev = wiper.k;
    wiper.k += dt / 1.1;
    const ang = (k) => Math.sin(Math.min(1, k) * Math.PI) * 1.75; // out and back
    const a0 = ang(prev), a1 = ang(wiper.k);
    const L = h * 0.62;
    for (const px of [0.3, 0.68]) {
      const ox = px * w, oy = h * 0.82;
      const lo = Math.min(a0, a1) - 0.05, hi = Math.max(a0, a1) + 0.05;
      for (const b of beads) {
        if (b.dead) continue;
        const dx = b.x * w - ox, dy = oy - b.y * h, d = Math.hypot(dx, dy);
        if (d > L || dy < -10) continue;
        const a = Math.PI - Math.atan2(dy, dx); // 0 = pointing left, grows toward the right
        if (a >= lo && a <= hi) b.dead = true;
      }
      const a = a1;
      const ex = ox - Math.cos(a) * L, ey = oy - Math.sin(a) * L;
      g.strokeStyle = '#0b0b0e'; g.lineCap = 'round';
      g.lineWidth = Math.max(4, w * 0.008); g.beginPath(); g.moveTo(ox, oy); g.lineTo(ex, ey); g.stroke();
      g.lineWidth = Math.max(2, w * 0.004); g.strokeStyle = '#26262c'; g.beginPath(); g.moveTo(ox - Math.cos(a) * L * 0.2, oy - Math.sin(a) * L * 0.2); g.lineTo(ex, ey); g.stroke();
    }
    if (wiper.k >= 1) wiper = null;
  }

  /* ---------- the hand that writes ---------- */
  function placeHand(tip, dt) {
    const want = tip && cur?.showHand ? 1 : 0;
    handA += (want - handA) * Math.min(1, dt * (want ? 6 : 3));
    hand.style.opacity = handA.toFixed(3);
    if (!tip || !cur) return;
    const hh = clamp(cur.size * 3.2, 90, fog.h * 0.55), hw = hh * (100 / 170);
    hand.style.width = hw + 'px'; hand.style.height = hh + 'px';
    const wob = Math.sin(t * 9) * cur.size * 0.03;
    hand.style.transform = `translate(${(tip.x - hw * 0.305).toFixed(1)}px, ${(tip.y - hh * 0.01 + wob).toFixed(1)}px) rotate(${(-14 + Math.sin(t * 2.3) * 3).toFixed(1)}deg)`;
  }

  return {
    meta: 'none',
    onLine,
    onWord({ index }) { said = Math.max(said, index); if (note) noteLyr?.light(index); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt }) {
      if (!dt) return;
      t += dt; clock += dt;
      if (timers.length) { const due = timers.filter((x) => x.at <= clock); timers = timers.filter((x) => x.at > clock); due.forEach((x) => x.fn()); }
      kick *= Math.pow(0.03, dt);
      if (curtainT >= 0) {
        curtainT += dt;
        const a = curtainT < 0.38 ? curtainT / 0.38 : Math.max(0, 1 - (curtainT - 0.38) / 0.5);
        curtain.style.opacity = a.toFixed(3);
        if (curtainT > 0.9) { curtainT = -1; curtain.style.opacity = 0; }
      }
      drawOutside(dt);
      if (!filled) { fillFog(1); filled = true; }
      else {
        // in steps: tiny alphas round to nothing on an 8-bit canvas
        refog = Math.max(0, refog - dt);
        fogAcc += dt * (refog > 0 ? 2.6 : 0.22);
        if (fogAcc > 0.05) { fillFog(fogAcc); fogAcc = 0; }
      }
      let tip = null;
      if (pendingFog && cur?.started && fogTex) { pendingFog = false; refog = 1.6; fillFog(0.55); }
      if (cur) { cur.age += dt; tip = wipe(cur, dt); }
      placeHand(tip, dt);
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
    onTrack() { cur = null; filled = false; note?.remove(); note = null; },
    onReset() { note?.remove(); note = null; cur = null; filled = false; runs = []; timers = []; curtainT = -1; curtain.style.opacity = 0; },
    destroy() { seq.cancel(); timers = []; city.destroy(); fog.destroy(); glass.destroy(); },
  };
}
