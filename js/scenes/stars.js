// Winter Sky: a long winter night over a frozen lake, and the sky keeps
// turning past. The camera drifts across a deep field (three layers of stars,
// the Milky Way, the northern lights rippling low over the pines), and each
// line is drawn up as a constellation somewhere new: bright stars light on
// each word, thin lines join them, the lettering glows in beside the figure,
// and the finished figure slides away with its patch of sky. Now and then a
// line frosts onto the lake ice instead, and cracks apart when the next one
// comes. Snow falls over everything. Chorus = the aurora flares, gold stars
// and a meteor shower; gaps = a shooting star.
import { el, css, anim, rand, pick, chance, sequencer, canvas, fontReady, lyric, clamp, useFonts } from './lib.js';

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
/** a soft cut-paper shadow under the next fills (offset + blur, never a glow) */
// a hard offset shadow: same cut-paper read, and far cheaper than a blurred one when redrawn every frame
function lift(g, k = 1) { g.shadowColor = 'rgba(10,6,3,.36)'; g.shadowBlur = 0; g.shadowOffsetX = 0.6 * k; g.shadowOffsetY = 1.8 * k; }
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

const FACES = [
  { fam: "'Playfair Display', Georgia, serif", w: 400, italic: true },
  { fam: "'Cormorant Garamond', Georgia, serif", w: 500, italic: true },
  { fam: "'Cinzel', Georgia, serif", w: 500, italic: false, upper: true },
];
// faces for lines frosted into the ice
const ICE_FACES = [
  { fam: "'Cinzel', serif", w: 700, lh: 1.05, up: false },
  { fam: "'Josefin Sans', sans-serif", w: 300, lh: 1.05, up: true },
  { fam: "'Playfair Display', serif", w: 800, lh: 1.0, up: false },
];
const GOLD = "'Cormorant Garamond', Georgia, serif";
// starlight isn't one colour: ice blue, warm white, a little rose, pale gold
const TINTS = [['#eef0ff', '150,170,255'], ['#fff6ea', '255,210,160'], ['#ffe9f1', '255,150,190'], ['#e6fbff', '130,220,255']];

css('stars', `
.sc-stars { background: #04050c; overflow: hidden; }
.sc-stars canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-stars .sgrain { position: absolute; inset: 0; pointer-events: none; opacity: .12; }
.sc-stars .skyl { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
.sc-stars .cons { position: absolute; color: #eef0ff; text-shadow: 0 .03em .08em rgba(4,5,18,.95), 0 0 .06em #fff, 0 0 .4em rgba(150,170,255,.55); --ghost: .5; --gblur: 0px; transition: opacity .25s ease; animation: kk-cons-in .35s .28s ease-out backwards; }
@keyframes kk-cons-in { from { opacity: 0; } }
.sc-stars .cons.it { font-style: italic; }
.sc-stars .cons .lw:not(.wait) { animation: kk-star-in 1.1s cubic-bezier(.2,.8,.2,1); }
@keyframes kk-star-in { 0% { opacity: 0; letter-spacing: .25em; } 45% { opacity: 1; } 100% { filter: none; letter-spacing: normal; } }
.sc-stars .cons.chorus { color: #fff1cf; text-shadow: 0 .03em .08em rgba(4,5,18,.95), 0 0 .06em #fff, 0 0 .45em rgba(255,196,90,.7); }
.sc-stars .cons.gone { opacity: 0; }
@media (max-aspect-ratio: 1/1) { .sc-stars .cons { --ghost: .62; } }
.sc-stars .etched { position: absolute; left: 7%; right: 7%; transform: perspective(60vh) rotateX(40deg); transform-origin: 50% 100%; pointer-events: none; }
.sc-stars .frost { position: absolute; inset: 0; --ghost: .08; --gblur: 2px; color: rgba(225,242,255,.94);
  text-shadow: 0 -.03em 0 rgba(0,15,35,.75), 0 .03em 0 rgba(255,255,255,.55), 0 0 .3em rgba(160,215,255,.45); }
.sc-stars .frost .lw:not(.wait) { animation: kk-frost-in .9s cubic-bezier(.2,.7,.2,1); }
@keyframes kk-frost-in { from { opacity: 0; letter-spacing: .15em; } }
.sc-stars .frost .lw.kw:not(.wait) { color: #fff; text-shadow: 0 0 .1em #fff, 0 0 .6em rgba(160,225,255,.95); }
.sc-stars .crack { position: absolute; pointer-events: none; overflow: visible; }
.sc-stars .crack path { fill: none; stroke: rgba(235,248,255,.95); stroke-width: 2; stroke-linecap: round; filter: drop-shadow(0 0 3px rgba(170,220,255,.9)); }
/* cut-paper treatments for sky lines */
.sc-stars .cons.t-paper { color: #f6f2e9 !important; text-shadow: .03em .08em 0 rgba(10,8,20,.75), .04em .1em .16em rgba(0,0,0,.6) !important; }
.sc-stars .cons.t-mag { color: #ff9cc8 !important; -webkit-text-stroke: .02em #2a0a1c; paint-order: stroke fill; text-shadow: .03em .07em 0 #2a0a1c, .04em .1em .14em rgba(0,0,0,.75) !important; }
.sc-stars .cons.t-teal { color: #8ff3ee !important; -webkit-text-stroke: .02em #06222a; paint-order: stroke fill; text-shadow: .03em .07em 0 #06222a, .04em .1em .14em rgba(0,0,0,.75) !important; }
.sc-stars .cons.t-label { text-shadow: none !important; }
.sc-stars .cons.t-label .lw { color: #1b1a2e !important; background: #f3efe6; padding: .02em .16em .06em; margin: .04em; box-shadow: .05em .12em .14em rgba(0,0,0,.55);
  clip-path: polygon(0 6%, 12% 0, 30% 5%, 52% 0, 74% 4%, 100% 0, 98% 40%, 100% 94%, 80% 100%, 58% 95%, 36% 100%, 14% 96%, 0 100%, 2% 50%); }
.sc-stars .cons.t-label .lw:nth-child(3n+2) { background: #ffd27a; rotate: 2deg; } .sc-stars .cons.t-label .lw:nth-child(3n) { rotate: -2deg; }
.sc-stars .kk-lyric.cons .lw.wait { filter: none; }
.sc-stars .cons.t-label .lw.wait { opacity: 1; color: rgba(27,26,46,.3) !important; }
.sc-stars .cons.t-cutout .lw { color: #f3efe6 !important; text-shadow: .04em .06em 0 #ff2e88, .07em .12em 0 #14a3a0, .06em .16em .16em rgba(0,0,0,.6) !important; }
/* looking through the telescope: everything outside the eyepiece goes black */
.sc-stars .sky-c, .sc-stars .ground, .sc-stars .snow { transform-origin: 50% 42%; transition: scale 1.1s cubic-bezier(.6,0,.2,1); }
.sc-stars.eye-on .sky-c { scale: 2.4; } .sc-stars.eye-on .ground { scale: 2.4; } .sc-stars.eye-on .snow { scale: 1.6; }
.sc-stars.eye-on .skyl { opacity: 0; } .sc-stars .skyl { transition: opacity .6s; }
.sc-stars .eye { position: absolute; inset: 0; z-index: 5; pointer-events: none; --r: 36vmin;
  background: radial-gradient(circle var(--r) at 50% 42%, transparent 97%, rgba(140,170,255,.5) 98.5%, #000 100%); }
.sc-stars .eye svg { position: absolute; left: 50%; top: 42%; width: calc(var(--r) * 2); height: calc(var(--r) * 2); translate: -50% -50%; overflow: visible; }
.sc-stars .eye svg * { fill: none; stroke: rgba(255,90,90,.55); stroke-width: .6; }
.sc-stars .eye svg text { fill: rgba(255,120,120,.75); stroke: none; font: 500 3.2px 'IBM Plex Mono', monospace; letter-spacing: .3px; }
.sc-stars .eye .log { position: absolute; left: 50%; top: calc(42% + var(--r) + 2vmin); translate: -50% 0; font: 400 clamp(10px, 1.6vmin, 14px) / 1.4 'IBM Plex Mono', monospace; letter-spacing: .14em; color: rgba(200,210,255,.6); text-transform: uppercase; white-space: nowrap; text-align: center; }
.sc-stars .eye .in { position: absolute; left: 50%; top: 42%; width: calc(var(--r) * 1.4); height: calc(var(--r) * .9); translate: -50% -50%; color: #f4f6ff; --ghost: .1; text-shadow: 0 0 .08em #fff, 0 0 .5em rgba(170,190,255,.8); }
/* chorus lines can be written in the northern lights themselves */
.sc-stars .aw { position: absolute; left: 6%; right: 6%; top: 7%; height: 46%; z-index: 2; --ghost: .12; color: transparent; transition: opacity .22s, filter .22s; animation: kk-cons-in .35s .28s ease-out backwards;
  background: linear-gradient(0deg, #4dffb0 10%, #59e3ff 45%, #b98cff 80%, rgba(185,140,255,.2)); background-size: 100% 220%; -webkit-background-clip: text; background-clip: text;
  animation: kk-aw 5s ease-in-out infinite alternate; }
.sc-stars .aw .lw { color: transparent !important; }
.sc-stars .aw .lw.wait { opacity: .12; }
@keyframes kk-aw { from { background-position: 0 0; transform: skewX(-3deg); } to { background-position: 0 100%; transform: skewX(3deg); } }
.sc-stars.paused .aw { animation-play-state: paused; }
.sc-stars .aw.gone { opacity: 0; }
/* writing in the snow on the ice, with someone doing the writing */
.sc-stars .frost.snowy { color: #2f4c6b; --ghost: .1; text-shadow: 0 -.035em 0 rgba(255,255,255,.75), 0 .05em .06em rgba(10,25,45,.6);
  background: radial-gradient(ellipse 58% 62% at 50% 55%, rgba(226,238,248,.9), rgba(226,238,248,.55) 55%, transparent 75%); }
.sc-stars .frost.snowy .lw.kw:not(.wait) { color: #1c3554; text-shadow: 0 -.035em 0 #fff; }
.sc-stars .kid { position: absolute; z-index: 3; width: 3.4vmin; height: 7vmin; pointer-events: none; transition: left .45s cubic-bezier(.3,.7,.3,1), top .45s; translate: -20% -100%; }
.sc-stars .kid svg { width: 100%; height: 100%; overflow: visible; }
.sc-stars .plani { position: absolute; left: 50%; top: 40%; width: min(44vmin, 70vw); aspect-ratio: 1; translate: -50% -50%; z-index: 3; pointer-events: none; filter: drop-shadow(0 1vmin 2vmin rgba(0,0,0,.6)); }
.sc-stars .plani svg { width: 100%; height: 100%; overflow: visible; }
.sc-stars .name { position: absolute; font: italic 400 max(11px, 1.3vmin) / 1 'Cormorant Garamond', Georgia, serif; letter-spacing: .3em; text-transform: uppercase; color: rgba(200,210,255,.55); white-space: nowrap; }
`);

// little made-up constellation names, written under each figure like a star chart
const NAMES = ['the Listener', 'the Open Window', 'the Late Bus', 'the Lantern', 'the Paper Boat', 'the Two Cups', 'the Kite', 'the Long Road', 'the Lighthouse', 'the Sleeping Cat', 'the Swing', 'the Key'];

export default function stars(root, ctx) {
  root.classList.add('sc-stars');
  useFonts('Cormorant+Garamond:ital,wght@1,400;1,500', 'Cinzel:wght@500;700', 'Josefin+Sans:wght@300', 'Italiana', 'Caveat:wght@700', 'IBM+Plex+Mono:wght@400;500');
  const sky = canvas(root, 'sky-c');
  // paper grain over the sky as a still layer, instead of a full-screen pattern fill every frame
  el('div', 'sgrain', root).style.backgroundImage = `url(${grainTile().toDataURL()})`;
  const skyl = el('div', 'skyl', root);
  const fg = canvas(root, 'ground');
  const etched = el('div', 'etched', root);
  const snow = canvas(root, 'snow');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const running = new Set();
  let paused = false;
  const track = (a) => { running.add(a); if (paused) a.pause(); a.finished.catch(() => {}).then(() => running.delete(a)); return a; };
  let eye = null, aw = null, kid = null, plani = null, sinceEye = 0, chorusN = 0, snowy = false;
  // the train over the viaduct, the owl's blink
  let train = null, trainIn = rand(8, 16), blink = 0, blinkIn = rand(2, 5), owlLook = 0;

  // the world: x grows to the right forever, y is 0..1 of the screen height
  let cam = { x: 0, y: 0 }, speed = 14, t = 0, kick = 0;
  let cur = null, said = -1, figures = [], shoot = [], shower = 0, lastSlot = -1, side = 0;
  let frost = null, iceFace = 0, sinceIce = 0, glow = 0.55, glowT = 0.55;
  const HZ = () => (root.clientWidth < root.clientHeight ? 0.68 : 0.66); // the shoreline, as a share of height
  const TILE = 2400; // star layers repeat every TILE px of world
  const layer = (n, rMin, rMax, depth) => Array.from({ length: n }, () => ({ x: rand(TILE), y: rand(-0.1, 1), r: rand(rMin, rMax), p: rand(6), s: rand(0.4, 2.2), d: depth, tint: pick(['255,255,255', '210,220,255', '255,236,210', '190,205,255']) }));
  const far = layer(520, 0.25, 0.8, 0.25), mid = layer(240, 0.5, 1.2, 0.55), near = layer(70, 0.9, 1.9, 1);

  // the Milky Way: a soft band of noise painted once, scrolled slowly
  const milky = document.createElement('canvas');
  function paintMilky(h) {
    milky.width = TILE; milky.height = Math.max(200, Math.round(h));
    const g = milky.getContext('2d');
    g.clearRect(0, 0, TILE, milky.height);
    const band = (x) => milky.height * (0.25 + 0.18 * Math.sin((x / TILE) * Math.PI * 2) + 0.06 * Math.sin((x / TILE) * Math.PI * 6));
    for (let i = 0; i < 1400; i++) {
      const x = rand(TILE), y = band(x) + rand(-1, 1) * rand(0, milky.height * 0.14);
      const r = rand(20, 90);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = pick(['150,160,255', '200,180,255', '255,220,200', '170,200,255']);
      gr.addColorStop(0, `rgba(${c},${rand(0.02, 0.05)})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      // wrap around so the tile repeats without a seam
      if (x < 100) { g.save(); g.translate(TILE, 0); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
      if (x > TILE - 100) { g.save(); g.translate(-TILE, 0); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
    }
    // dark dust lanes through the middle of the band
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) {
      const x = rand(TILE), y = band(x) + rand(-1, 1) * milky.height * 0.025;
      const r = rand(6, 18);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 700; i++) {
      const x = rand(TILE), y = band(x) + rand(-1, 1) * rand(0, milky.height * 0.1);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = `rgba(255,255,255,${rand(0.2, 0.7)})`;
      g.fillRect(x, y, rand(0.6, 1.4), rand(0.6, 1.4));
    }
  }
  sky.onResize = () => paintMilky(sky.h);
  paintMilky(sky.h);

  // two rows of snowy pines along the far shore, at different depths
  const pine = (n, hMin, hMax) => Array.from({ length: n }, (_, i) => ({ x: (i + rand(0.8)) * (TILE * 2 / n), h: rand(hMin, hMax), w: rand(0.3, 0.42), tiers: 5 + Math.floor(rand(3)) }));
  const farPines = pine(90, 0.035, 0.07), nearPines = pine(46, 0.06, 0.13).filter(() => chance(0.75));

  // the northern lights, drawn small and stretched up so they come out soft
  const aur = document.createElement('canvas'), ag = aur.getContext('2d');
  // the northern lights as long strips of tissue paper: green, sea-blue and
  // violet, torn along the top, overlapping where the colours mix
  const RIBBONS = [['80,224,160', 0.0, 0.3], ['70,190,235', 1.7, 0.24], ['168,120,250', 3.1, 0.2], ['80,224,160', 4.6, 0.16]];
  let auF = 0;
  function drawAurora() {
    const w = sky.w, h = sky.h;
    // soft anyway, so it's drawn at half size and only every other frame
    if (aur.width !== Math.ceil(w / 2) || aur.height !== Math.ceil(h / 2)) { aur.width = Math.ceil(w / 2); aur.height = Math.ceil(h / 2); auF = 0; }
    if (auF++ % 2) return;
    ag.setTransform(0.5, 0, 0, 0.5, 0, 0);
    ag.clearRect(0, 0, w, h);
    if (!w) return;
    const step = Math.max(10, w / 46);
    RIBBONS.forEach(([c, ph, tallK], ri) => {
      const k = Math.min(1, glow) * (0.7 + 0.3 * Math.sin(t * 0.3 + ph));
      const top = [], bot = [];
      for (let x = -step; x <= w + step; x += step) {
        const X = x + cam.x * 0.15;
        const base = h * (0.6 + ri * 0.05) + Math.sin(X * 0.004 + t * 0.18 + ph) * h * 0.07 + Math.sin(X * 0.011 - t * 0.27) * h * 0.03;
        const tall = h * tallK * (0.75 + 0.35 * Math.sin(X * 0.007 + t * 0.4 + ph));
        top.push([x, base - tall]); bot.push([x, base]);
      }
      ag.beginPath(); ag.moveTo(top[0][0], top[0][1]);
      for (let i = 1; i < top.length; i++) torn(ag, top[i - 1][0], top[i - 1][1], top[i][0], top[i][1], h * 0.008, ri * 97 + i * 3 + Math.floor(cam.x * 0.15 / step) * 3);
      for (let i = bot.length - 1; i >= 0; i--) ag.lineTo(bot[i][0], bot[i][1]);
      ag.closePath();
      ag.fillStyle = `rgba(${c},${(0.24 * k).toFixed(3)})`;
      ag.fill();
      // the fold line along each strip
      ag.strokeStyle = `rgba(255,255,255,${(0.12 * k).toFixed(3)})`; ag.lineWidth = 1; ag.stroke();
    });
  }

  // falling snow at every depth
  let flakes = [];
  const flake = (any) => { const z = Math.random() ** 2; return { x: rand(snow.w), y: any ? rand(snow.h) : -10, z, r: 0.6 + z * 3 + (Math.random() < 0.03 ? 5 : 0), v: 16 + z * 64, ph: rand(6.28) }; };
  snow.onResize = () => { flakes = Array.from({ length: Math.round(snow.w * snow.h / 5200) }, () => flake(true)); };
  snow.onResize();

  // where the next figure goes, in screen space (the camera will carry it on)
  function slot(tall) {
    // two families that never overlap: top/bottom of the sky on phones,
    // left/right on wide screens; lines alternate between them
    side ^= 1;
    const S = tall
      ? (side ? [[0.07, 0.06, 0.86, 0.26], [0.1, 0.08, 0.8, 0.24]] : [[0.07, 0.36, 0.86, 0.22], [0.1, 0.38, 0.8, 0.2]])
      : (side ? [[0.06, 0.08, 0.46, 0.36], [0.08, 0.24, 0.44, 0.32], [0.1, 0.06, 0.4, 0.3]] : [[0.5, 0.1, 0.44, 0.36], [0.52, 0.26, 0.42, 0.3], [0.46, 0.06, 0.48, 0.3]]);
    return pick(S);
  }

  // break the frosted line: a crack shoots across, then the pieces sink
  function crackIce(f) {
    const box = f.box;
    const b = box.getBoundingClientRect(), rb = root.getBoundingClientRect();
    const words = [...box.querySelectorAll('.lw:not(.wait)')];
    if (!still && words.length) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const w of words) { const r = w.getBoundingClientRect(); x0 = Math.min(x0, r.left); x1 = Math.max(x1, r.right); y0 = Math.min(y0, r.top); y1 = Math.max(y1, r.bottom); }
      const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sv.setAttribute('class', 'crack');
      const bw = x1 - x0, bh = y1 - y0;
      Object.assign(sv.style, { left: x0 - rb.left + 'px', top: y0 - rb.top + 'px', width: bw + 'px', height: bh + 'px' });
      let d = `M0 ${bh * rand(0.3, 0.7)}`;
      for (let x = 0; x < bw; x += bw / 9) d += ` L${x + rand(0, bw / 9)} ${bh * rand(0.2, 0.8)}`;
      for (let k = 0; k < 4; k++) { const x = rand(0.1, 0.9) * bw; d += ` M${x} ${bh * 0.5} l${rand(-30, 30)} ${rand(-bh, bh)}`; }
      sv.innerHTML = `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
      root.appendChild(sv);
      anim(sv.firstChild, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, fill: 'forwards', easing: 'ease-out' });
      anim(sv, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 450, fill: 'forwards' }).finished.then(() => sv.remove(), () => sv.remove());
      words.forEach((w, i) => anim(w, [{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: `translate(${rand(-14, 14)}px, ${rand(8, 26)}px) rotate(${rand(-25, 25)}deg) scale(.85)`, opacity: 0, filter: 'blur(4px)' }],
        { duration: rand(700, 1000), delay: 220 + i * 18, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }));
      setTimeout(() => box.remove(), 1500);
    } else anim(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
  }

  function placeEtched() {
    const H = root.clientHeight, W = root.clientWidth;
    const bottom = W < 640 ? 100 : 66;
    const top = H * (HZ() + 0.035);
    etched.style.top = top + 'px';
    etched.style.height = Math.max(40, H - bottom - top) + 'px';
  }

  async function iceLine(l, alive) {
    const F = ICE_FACES[iceFace++ % ICE_FACES.length];
    await fontReady(F.fam, F.w);
    if (!alive()) return;
    placeEtched();
    snowy = !snowy;
    const box = el('div', 'frost' + (snowy ? ' snowy' : ''), etched);
    const fam = snowy ? "'Caveat', cursive" : F.fam, fw = snowy ? 700 : F.w;
    if (snowy) await fontReady(fam, fw);
    if (!alive()) { box.remove(); return; }
    const lyr = lyric(box, l, { family: fam, weight: fw, lineHeight: snowy ? 1.0 : F.lh, upper: snowy ? false : F.up, maxSize: root.clientHeight * (snowy ? 0.13 : 0.1), gap: F.up && !snowy ? 0.4 : 0.26 });
    if (snowy) {
      kid = el('div', 'kid', root);
      kid.innerHTML = '<svg viewBox="0 0 20 40"><circle cx="9" cy="6" r="4" fill="#0c1726"/><path d="M5 3 q4 -5 8 0" fill="#c2364a"/><path d="M4 11 q5 -3 10 0 l1 14 h-12 z" fill="#0c1726"/><rect x="5" y="25" width="3" height="11" fill="#0c1726"/><rect x="10" y="25" width="3" height="11" fill="#0c1726"/><path d="M14 13 l6 22" stroke="#5a4636" stroke-width="1.4"/><path d="M4 12 h11" stroke="#c2364a" stroke-width="2"/></svg>';
      moveKid(lyr, 0);
    }
    if (F.up && !snowy) box.style.letterSpacing = '.08em';
    box.style.setProperty('--hero', snowy ? '#1c3554' : '#ffffff');
    frost = { box, lyr };
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }

  function clearExtras() {
    if (eye) { const e = eye; root.classList.remove('eye-on'); track(anim(e.el, [{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' })).finished.catch(() => {}).then(() => e.el.remove()); eye = null; }
    if (aw) { const a = aw; a.box.classList.add('gone'); setTimeout(() => a.box.remove(), 700); aw = null; }
    if (kid) { const k = kid; track(anim(k, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' })).finished.catch(() => {}).then(() => k.remove()); kid = null; }
    if (plani) { const p = plani; track(anim(p, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 500, fill: 'forwards' })).finished.catch(() => {}).then(() => p.remove()); plani = null; }
  }
  // a look through the telescope: the sky zooms, the eyepiece closes round it, the line sits in the field
  async function eyeLine(l, alive) {
    await fontReady("'Italiana'", 400);
    if (!alive()) return;
    const e = el('div', 'eye', root);
    e.style.setProperty('--r', Math.min(root.clientWidth * 0.46, root.clientHeight * 0.36) + 'px');
    const ticks = Array.from({ length: 36 }, (_, i) => { const a = i * 10 * Math.PI / 180, r0 = i % 3 ? 47 : 44.5; return `<line x1="${50 + Math.cos(a) * r0}" y1="${50 + Math.sin(a) * r0}" x2="${50 + Math.cos(a) * 49}" y2="${50 + Math.sin(a) * 49}"/>`; }).join('');
    e.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49"/><line x1="50" y1="6" x2="50" y2="40"/><line x1="50" y1="60" x2="50" y2="94"/><line x1="6" y1="50" x2="40" y2="50"/><line x1="60" y1="50" x2="94" y2="50"/><circle cx="50" cy="50" r="4"/>${ticks}<text x="52" y="9">N</text><text x="91" y="48">E</text><text x="8" y="48">W</text></svg>`;
    const d = new Date();
    const log = el('div', 'log', e, `obs ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} · alt ${Math.round(rand(20, 70))}° · az ${Math.round(rand(0, 359))}° · ×${pick([40, 80, 120])}`);
    const box = el('div', 'in', e);
    const lyr = lyric(box, l, { family: "'Italiana', serif", weight: 400, lineHeight: 1.1, maxSize: root.clientHeight * 0.12, gap: 0.24 });
    root.classList.add('eye-on');
    if (!still) { track(anim(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' })); track(anim(log, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 700, fill: 'backwards' })); }
    eye = { el: e, lyr };
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }
  // the line drawn in the aurora's own colours, rippling with it
  async function auroraLine(l, alive) {
    await fontReady("'Italiana'", 400);
    if (!alive()) return;
    const box = el('div', 'aw', root);
    if (root.clientWidth < root.clientHeight) Object.assign(box.style, { top: '6%', height: '40%' });
    const lyr = lyric(box, l, { family: "'Italiana', serif", weight: 400, lineHeight: 1.0, maxSize: root.clientHeight * 0.22, gap: 0.2, hero: false });
    box.style.setProperty('--hero', 'transparent');
    aw = { box, lyr };
    shower = 2.6;
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }
  // in a gap: a star wheel turned to tonight
  function planisphere() {
    const p = el('div', 'plani', root);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const mt = months.map((m, i) => { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; return `<text x="${50 + Math.cos(a) * 44}" y="${50 + Math.sin(a) * 44 + 1.2}" text-anchor="middle" transform="rotate(${i * 30} ${50 + Math.cos(a) * 44} ${50 + Math.sin(a) * 44})">${m}</text>`; }).join('');
    const dots = Array.from({ length: 60 }, () => { const a = rand(6.28), r = Math.sqrt(Math.random()) * 34; return `<circle cx="${(50 + Math.cos(a) * r).toFixed(1)}" cy="${(50 + Math.sin(a) * r).toFixed(1)}" r="${rand(0.3, 0.9).toFixed(2)}" fill="#fff"/>`; }).join('');
    p.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#16233f" stroke="#c9a85a" stroke-width=".8"/><g class="wheel" style="transform-origin:50px 50px"><circle cx="50" cy="50" r="40" fill="#0b1430" stroke="#c9a85a" stroke-width=".4"/>${dots}<g fill="#c9a85a" font-family="'IBM Plex Mono', monospace" font-size="3">${mt}</g></g><path d="M50 50 m-30 -6 a30 26 0 1 0 60 0 a30 26 0 1 0 -60 0" fill="rgba(200,220,255,.08)" stroke="#e8d6a0" stroke-width=".6"/><text x="50" y="92" text-anchor="middle" fill="#e8d6a0" font-family="'IBM Plex Mono', monospace" font-size="3.4" letter-spacing=".6">PLANISPHERE · 52°N</text></svg>`;
    if (!still) {
      track(anim(p, [{ opacity: 0, transform: 'scale(.85) rotate(-8deg)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }));
      track(anim(p.querySelector('.wheel'), [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-75deg)' }], { duration: 9000, easing: 'ease-in-out', fill: 'forwards' }));
    }
    plani = p;
  }

  let lastTreat = '';
  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (cur) retire(cur);
    cur = null;
    if (frost) { crackIce(frost); frost = null; }
    clearExtras();
    glowT = l.isChorus ? 1.35 : l.isGap ? 0.85 : 0.55;
    if (l.isGap) { meteor(); planisphere(); return; }
    if (l.isChorus && !l.prevLine?.isChorus && !train) train = { x: 0, v: 0 };
    if (l.isChorus && chorusN++ % 2 === 1) return auroraLine(l, alive);
    sinceEye += 1;
    if (!l.isChorus && sinceEye >= 4 && chance(0.45)) { sinceEye = 0; return eyeLine(l, alive); }
    // every so often a verse line frosts onto the lake instead of the sky
    sinceIce += 1;
    if (!l.isChorus && sinceIce >= 3 && chance(0.55)) { sinceIce = 0; return iceLine(l, alive); }
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    const face = l.isChorus ? { fam: GOLD, w: 500, italic: true } : FACES[(l.index ?? 0) % FACES.length];
    const [sx, sy, sw, sh] = slot(tall);
    const box = el('div', 'cons' + (face.italic ? ' it' : ''), skyl);
    // world position = where it is on screen now + where the camera is
    const wx = cam.x + sx * W, wy = sy * H;
    const k = rand(0.75, 1.1), tint = pick(TINTS), glow = rand(0.3, 0.7);
    Object.assign(box.style, { left: wx + 'px', top: wy + 'px', width: sw * W + 'px', height: sh * H + 'px', '--ljust': pick(['flex-start', 'center', 'flex-end']), '--lalign': 'left', rotate: rand(-6, 6).toFixed(1) + 'deg', opacity: rand(0.82, 1).toFixed(2) });
    const TREAT = ['glow', 't-paper', 't-mag', 't-label', 't-teal', 't-cutout'];
    let tr = l.isChorus ? pick(['glow', 't-label', 't-cutout']) : pick(TREAT);
    if (tr === lastTreat) tr = TREAT[(TREAT.indexOf(tr) + 1) % TREAT.length];
    lastTreat = tr;
    if (tr !== 'glow') box.classList.add(tr);
    if (!l.isChorus && tr === 'glow') { box.style.color = tint[0]; box.style.textShadow = `0 .03em .08em rgba(4,5,18,.95), 0 0 .06em #fff, 0 0 .4em rgba(${tint[1]},${glow})`; }
    box.style.setProperty('--hero', tr === 't-mag' ? '#ffffff' : tr === 't-label' ? '#ff2e88' : tr === 't-cutout' ? '#14a3a0' : l.isChorus ? '#ffd27a' : '#ffffff');
    await Promise.all([fontReady(face.fam, face.w)]);
    if (!alive()) { box.remove(); return; }
    const lyr = lyric(box, l, { family: face.fam, weight: face.w, lineHeight: 1.12, maxSize: tall ? 84 : 92 * k, gap: 0.26, upper: face.upper, fill: face.upper ? 0.8 : 0.92 });
    if (face.upper) box.style.letterSpacing = '.08em';
    // each word gets 2-4 stars around it; lines join word to word
    const b0 = box.getBoundingClientRect();
    const nodes = lyr.spans.map((s) => {
      const r = s.getBoundingClientRect();
      const n = Math.max(2, Math.min(4, Math.round(s.textContent.length / 2)));
      return Array.from({ length: n }, (_, k) => ({
        x: wx + (r.left - b0.left) + r.width * (n === 1 ? 0.5 : k / (n - 1)) * rand(0.85, 1) + rand(-4, 4),
        y: wy + (r.top - b0.top) + r.height * (k % 2 ? rand(0.05, 0.25) : rand(0.75, 1.0)),
        r: rand(1.6, 3.2), on: 0,
      }));
    });
    const name = el('div', 'name', skyl, pick(NAMES));
    const last = lyr.spans[lyr.spans.length - 1]?.getBoundingClientRect();
    if (last) Object.assign(name.style, { left: wx + (last.right - b0.left) - name.offsetWidth + 'px', top: wy + (last.bottom - b0.top) + 8 + 'px' });
    name.style.opacity = 0;
    cur = { box, lyr, nodes, name, chorus: !!l.isChorus, born: t, alpha: 1, dying: false };
    figures.push(cur);
    if (l.isChorus) shower = 2.6;
    if (!l.wordTimes?.length) light(lyr.spans.length - 1);
  }

  function moveKid(lyr, i) {
    if (!kid) return;
    const sp = lyr.spans[Math.min(i, lyr.spans.length - 1)];
    if (!sp) return;
    const r = sp.getBoundingClientRect(), rb = root.getBoundingClientRect();
    kid.style.left = r.right - rb.left + 'px';
    kid.style.top = r.bottom - rb.top + 'px';
  }
  function light(i) {
    if (frost) { frost.lyr.light(i); moveKid(frost.lyr, i); }
    eye?.lyr.light(i);
    aw?.lyr.light(i);
    if (!cur) return;
    cur.lyr.light(i);
    for (let k = 0; k <= i; k++) for (const n of cur.nodes[k] || []) n.on = Math.max(n.on, 0.001);
    if (i >= cur.nodes.length - 1) cur.name.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: 'forwards' });
  }

  function retire(f) {
    f.dying = true;
    f.box.classList.add('gone');
    f.box.style.opacity = 0; // the inline opacity set at birth would otherwise win over .gone
    f.name.style.transition = 'opacity 2s'; f.name.style.opacity = 0;
  }

  function meteor(gold) {
    const W = sky.w, H = sky.h;
    shoot.push({ x: rand(0.1, 0.8) * W, y: rand(0.02, 0.35) * H, vx: rand(0.5, 0.9) * W, vy: rand(0.18, 0.35) * H, a: 0, life: rand(0.7, 1.1), gold });
  }

  function drawStars(g, list, W, H) {
    for (const s of list) {
      const x = ((s.x - cam.x * s.d) % TILE + TILE) % TILE;
      for (let ox = x; ox < W; ox += TILE) {
        const y = s.y * H - cam.y * s.d;
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        g.fillStyle = `rgba(${s.tint},${(tw * (0.4 + s.d * 0.6)).toFixed(3)})`;
        g.beginPath(); g.arc(ox, y, s.r, 0, 6.283); g.fill();
        if (s.r > 1.5) { // the brightest are little four-point foil stars
          g.fillStyle = `rgba(${s.tint},${(0.5 + tw * 0.5).toFixed(3)})`;
          foilStar(g, ox, y, s.r * 2.6, 4, s.p); g.fill();
        }
      }
    }
  }

  const PER = TILE * 2;
  const wx = (off, par = 1) => ((off - cam.x * par) % PER + PER) % PER;
  // a log cabin on the far shore, window lit, smoke going up
  function drawCabin(f, W, H, hz) {
    for (const off of [700, 3100]) {
      const x = wx(off);
      if (x > W + 100 || x < -100) continue;
      const cw = H * 0.075, ch = H * 0.045, base = hz + H * 0.002;
      lift(f, 1); f.fillStyle = '#5a3424'; f.beginPath(); torn(f, x - cw / 2, base - ch, x + cw / 2, base - ch, 1.2, off); f.lineTo(x + cw / 2, base); f.lineTo(x - cw / 2, base); f.fill(); flat(f);
      dotsIn(f, x - cw / 2, base - ch, cw, ch, 3, '#2b1a14', 0.55);
      f.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 1; k < 5; k++) f.fillRect(x - cw / 2, base - ch + (ch / 5) * k, cw, 1);
      // window and its glow
      const gx = x - cw * 0.18, gy = base - ch * 0.62;
      // a square of amber cellophane taped over the window
      f.save(); f.translate(gx, gy); f.rotate(-0.08); f.globalCompositeOperation = 'screen';
      f.fillStyle = 'rgba(255,190,90,.28)'; f.fillRect(-cw * 0.34, -cw * 0.3, cw * 0.68, cw * 0.6); f.restore();
      f.fillStyle = '#ffd38a'; f.fillRect(gx - cw * 0.11, gy - ch * 0.17, cw * 0.22, ch * 0.34);
      f.fillStyle = '#2b1a14'; f.fillRect(gx - 0.5, gy - ch * 0.17, 1, ch * 0.34); f.fillRect(gx - cw * 0.11, gy - 0.5, cw * 0.22, 1);
      f.fillStyle = '#1a0f0b'; f.fillRect(x + cw * 0.14, base - ch * 0.7, cw * 0.18, ch * 0.7);
      // roof, snow on it, chimney
      lift(f, 1); f.fillStyle = '#2a1812'; f.beginPath(); tornPoly(f, [[x - cw * 0.62, base - ch], [x, base - ch - cw * 0.42], [x + cw * 0.62, base - ch]], 1, off + 3); f.fill(); flat(f);
      f.fillStyle = '#e6eef6'; f.beginPath(); f.moveTo(x - cw * 0.64, base - ch + 1); f.lineTo(x, base - ch - cw * 0.44); f.lineTo(x + cw * 0.64, base - ch + 1); f.lineTo(x + cw * 0.5, base - ch - cw * 0.06); f.lineTo(x, base - ch - cw * 0.34); f.lineTo(x - cw * 0.5, base - ch - cw * 0.06); f.fill();
      const cx = x + cw * 0.3, cy = base - ch - cw * 0.3;
      f.fillStyle = '#3a2620'; f.fillRect(cx - cw * 0.05, cy - cw * 0.14, cw * 0.1, cw * 0.2);
      for (let i = 0; i < 7; i++) {
        const k = ((t * 0.18 + i / 7) % 1);
        f.fillStyle = `rgba(200,210,230,${(0.22 * (1 - k)).toFixed(3)})`;
        f.beginPath(); f.arc(cx + Math.sin(k * 4 + t * 0.6) * k * H * 0.02 - k * H * 0.04, cy - cw * 0.16 - k * H * 0.14, H * 0.005 * (1 + k * 4), 0, 6.283); f.fill();
      }
      // the window's light on the ice
      f.save(); f.globalCompositeOperation = 'screen'; f.fillStyle = 'rgba(255,190,90,.16)';
      f.beginPath(); torn(f, gx - cw * 0.1, hz + H * 0.02, gx + cw * 0.1, hz + H * 0.02, 1, off); torn(f, gx + cw * 0.14, hz + H * 0.2, gx - cw * 0.14, hz + H * 0.2, 2, off + 1); f.fill(); f.restore();
    }
  }
  // a stone viaduct between the trees; every so often a night train crosses it
  function drawViaduct(f, W, H, hz, dt) {
    const deck = hz - H * 0.085, len = Math.max(700, W * 0.6);
    const x0 = wx(2000, 0.7) - len / 2;
    f.fillStyle = '#152a40';
    if (x0 < W && x0 + len > 0) {
      f.fillRect(x0, deck, len, H * 0.012);
      const n = 7, aw = len / n;
      for (let i = 0; i < n; i++) {
        const ax = x0 + i * aw;
        f.beginPath(); f.moveTo(ax, deck); f.lineTo(ax + aw, deck); f.lineTo(ax + aw, hz); f.lineTo(ax + aw * 0.88, hz);
        f.arc(ax + aw / 2, hz - (hz - deck) * 0.45, aw * 0.38, 0, Math.PI, true); f.lineTo(ax + aw * 0.12, hz); f.lineTo(ax, hz); f.fill();
      }
      f.fillStyle = 'rgba(220,235,250,.55)'; f.fillRect(x0, deck - 1, len, 2);
    }
    if (train === null && (trainIn -= dt) <= 0) train = { x: 0, v: 0 };
    if (train && (x0 > W || x0 + len < 0) && !train.v) { train = null; trainIn = rand(4, 8); }
    if (train) {
      f.save(); f.beginPath(); f.rect(x0, 0, len, H); f.clip();
      if (!train.v) { train.v = W / rand(7, 10); train.x = W + 40; }
      train.x -= train.v * dt;
      const cars = 6, cl = H * 0.07, ch2 = H * 0.022;
      for (let i = 0; i < cars; i++) {
        const cx = train.x + i * (cl + 3);
        if (cx > W + cl || cx < -cl) continue;
        f.fillStyle = '#0a1320'; f.fillRect(cx, deck - ch2, cl, ch2);
        f.fillStyle = 'rgba(255,214,140,.9)';
        for (let k = 0; k < 5; k++) f.fillRect(cx + cl * (0.08 + k * 0.18), deck - ch2 * 0.75, cl * 0.1, ch2 * 0.4);
        if (i === 0) { const bm = f.createLinearGradient(cx, 0, cx - H * 0.25, 0); bm.addColorStop(0, 'rgba(255,245,210,.5)'); bm.addColorStop(1, 'rgba(255,245,210,0)'); f.fillStyle = bm; f.beginPath(); f.moveTo(cx, deck - ch2 * 0.7); f.lineTo(cx - H * 0.25, deck - ch2 * 2.2); f.lineTo(cx - H * 0.25, deck + ch2); f.fill(); }
      }
      f.restore();
      if (train.x + cars * (cl + 3) < -40) { train = null; trainIn = rand(22, 38); }
    }
  }
  // sledge runners and a line of boot prints across the ice
  function drawTracks(f, W, H, hz) {
    f.strokeStyle = 'rgba(230,242,255,.13)'; f.lineWidth = 1.4;
    for (const off of [1300, 3700]) {
      const x = wx(off);
      if (x < -W || x > W * 1.6) continue;
      for (const d of [0, 7]) { f.beginPath(); f.moveTo(x + d * 0.3, hz + H * 0.03); f.bezierCurveTo(x - W * 0.1 + d, hz + H * 0.12, x + W * 0.25 + d * 2, hz + H * 0.2, x - W * 0.05 + d * 4, H); f.stroke(); }
      f.fillStyle = 'rgba(230,242,255,.12)';
      for (let k = 0; k < 14; k++) { const q = k / 14, py = hz + H * 0.04 + q * q * (H - hz), px = x + W * 0.18 + Math.sin(q * 5) * W * 0.04 + (k % 2 ? 4 : -4) * (1 + q * 3); f.beginPath(); f.ellipse(px, py, 1.5 + q * 4, 0.8 + q * 2, 0, 0, 6.283); f.fill(); }
    }
  }
  // an owl on a branch in the near pine, blinking, turning its head on the beat
  function drawOwl(f, W, H, hz, dt) {
    const tall = W < H, px = W * (tall ? 0.95 : 0.965), top = H * (tall ? 0.42 : 0.3);
    // a near pine cut from dark card, each tier torn and set at its own tilt, snow torn from white paper
    for (let k = 0; k < 7; k++) {
      const y = top + (H - top) * (k / 7), w = W * (tall ? 0.05 : 0.038) * (0.4 + k * 0.18), lean = Math.sin(k * 2.3) * w * 0.12 + Math.sin(t * 0.7 + k) * w * 0.02;
      lift(f, 1.3); f.fillStyle = k % 2 ? '#0a1420' : '#07101a';
      f.beginPath(); tornPoly(f, [[px + lean, y - H * 0.04], [px + w, y + H * 0.06 + (k % 2 ? 2 : -2)], [px - w * 0.95, y + H * 0.055]], 2.2, 300 + k * 17); f.fill(); flat(f);
      f.fillStyle = '#d9e4ec'; f.beginPath(); tornPoly(f, [[px + lean, y - H * 0.036], [px + w * 0.55, y + H * 0.03], [px + w * 0.1, y + H * 0.018], [px - w * 0.35, y + H * 0.028]], 1.5, 400 + k * 11); f.fill();
    }
    f.fillStyle = '#040910';
    const by = top + (H - top) * 0.28, s = Math.min(W, H) * 0.028, ox = px - W * (tall ? 0.07 : 0.05);
    f.fillRect(ox - s, by + s * 1.25, (px - ox) + s, s * 0.22);
    f.fillStyle = '#16120f'; f.beginPath(); f.ellipse(ox, by, s * 0.75, s * 1.15, 0, 0, 6.283); f.fill();
    const hx = ox + owlLook * s * 0.18;
    f.beginPath(); f.arc(hx, by - s * 0.95, s * 0.62, 0, 6.283); f.fill();
    f.beginPath(); f.moveTo(hx - s * 0.55, by - s * 1.3); f.lineTo(hx - s * 0.4, by - s * 1.75); f.lineTo(hx - s * 0.18, by - s * 1.4); f.fill();
    f.beginPath(); f.moveTo(hx + s * 0.55, by - s * 1.3); f.lineTo(hx + s * 0.4, by - s * 1.75); f.lineTo(hx + s * 0.18, by - s * 1.4); f.fill();
    blinkIn -= dt; if (blinkIn <= 0) { blink = 0.16; blinkIn = rand(2.5, 6); }
    blink = Math.max(0, blink - dt);
    const eh = blink > 0 ? 0.06 : 1;
    for (const d of [-1, 1]) { f.fillStyle = '#ffcf4a'; f.beginPath(); f.ellipse(hx + d * s * 0.25, by - s * 0.98, s * 0.17, s * 0.17 * eh, 0, 0, 6.283); f.fill(); if (eh > 0.5) { f.fillStyle = '#000'; f.beginPath(); f.arc(hx + d * s * 0.25 + owlLook * s * 0.05, by - s * 0.98, s * 0.08, 0, 6.283); f.fill(); } }
    f.fillStyle = '#8a6a3a'; f.beginPath(); f.moveTo(hx - s * 0.06, by - s * 0.82); f.lineTo(hx + s * 0.06, by - s * 0.82); f.lineTo(hx, by - s * 0.66); f.fill();
    owlLook += ((Math.sin(t * 0.4) > 0.6 ? 1 : Math.sin(t * 0.4) < -0.6 ? -1 : 0) - owlLook) * Math.min(1, dt * 4);
  }

  const strips = new Map();
  function pineStrip(list, fill, snowC, shadow, W, H) {
    const key = fill + W + 'x' + H + sky.dpr;
    const have = strips.get(list);
    if (have?.key === key) return have;
    const SW = TILE * 2, dpr = sky.dpr;
    const top = Math.max(...list.map((p) => p.h)) * H * 1.1 + 8, below = H * 0.02 + 8;
    const c = document.createElement('canvas');
    c.width = Math.ceil(SW * dpr); c.height = Math.ceil((top + below) * dpr);
    const g = c.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shadow) lift(g, shadow);
    for (const p of list) for (const off of [-SW, 0, SW]) {
      const x = (p.x % SW) + off;
      if (x < -300 || x > SW + 300) continue;
      const th = p.h * H;
      pineOn(g, x, top, th, th * p.w * 2, p.tiers, fill, snowC, Math.round(p.x));
    }
    const st = { key, c, top, below, SW };
    strips.set(list, st);
    return st;
  }
  function pineOn(f, x, base, th, tw, tiers, fill, snowC, seed = 0) {
    f.fillStyle = fill;
    f.fillRect(x - tw * 0.06, base - th * 0.12, tw * 0.12, th * 0.14);
    const amp = Math.max(1, th * 0.025);
    for (let k = 0; k < tiers; k++) {
      const t0 = k / tiers, top = base - th + th * t0 * 0.85, bot = top + th * 0.34, ww = tw * (0.35 + t0 * 0.75) / 2;
      const lean = (phash(seed + k) - 0.5) * ww * 0.3;
      f.fillStyle = fill; tornPoly(f, [[x + lean * 0.4, top], [x + ww + lean, bot], [x - ww + lean, bot + amp * (phash(seed + k * 3) - 0.5)]], amp, seed + k * 13); f.fill();
      f.fillStyle = snowC; tornPoly(f, [[x + lean * 0.4, top], [x + ww * 0.72 + lean, top + (bot - top) * 0.72], [x - ww * 0.5 + lean, top + (bot - top) * 0.66]], amp * 0.7, seed + k * 7 + 5); f.fill();
    }
  }

  function draw(dt) {
    const { g, w: W, h: H } = sky;
    if (!W) return;
    // deep night: darker up top, a little bluer at the horizon
    // deep night as layered sheets of paper, each a shade lighter toward the horizon
    g.fillStyle = '#090a1d'; g.fillRect(0, 0, W, H);
    const bands = [[0.34, '#0e1130'], [0.5, '#141842'], [0.6, '#1c2152'], [0.7, '#262b5e']];
    lift(g, 1.4);
    bands.forEach(([y0, c], i) => {
      const y = H * y0 - cam.y * 0.2;
      g.fillStyle = c; g.beginPath(); g.moveTo(-10, H + 10); g.lineTo(-10, y);
      torn(g, -10, y, W + 10, y + H * 0.01 * (i % 2 ? 1 : -1), H * 0.007, 400 + i * 53);
      g.lineTo(W + 10, H + 10); g.closePath(); g.fill();
    });
    flat(g);
    // milky way (parallax 0.35)
    const mx = ((-cam.x * 0.35) % TILE + TILE) % TILE - TILE;
    g.globalAlpha = 0.6;
    for (let x = mx; x < W; x += TILE) g.drawImage(milky, x, -cam.y * 0.35, TILE, H);
    g.globalAlpha = 1;
    drawStars(g, far, W, H);
    drawStars(g, mid, W, H);
    drawStars(g, near, W, H);
    // the moon, low and still
    const mx0 = W * (W < H ? 0.84 : 0.9), my0 = H * (HZ() - (W < H ? 0.05 : 0.08)), mr = Math.min(W, H) * 0.035; // low over the trees, below where lines are written
    lift(g, 1.2);
    g.fillStyle = '#efe6cc'; cutDisc(g, mx0, my0, mr, 11); g.fill();
    flat(g);
    cutDisc(g, mx0, my0, mr, 11); dotsIn(g, mx0 - mr, my0 - mr, mr * 2, mr * 2, Math.max(3, mr * 0.22), '#7d7a8c', 0.28);
    g.fillStyle = 'rgba(150,145,160,.35)'; cutDisc(g, mx0 + mr * 0.28, my0 - mr * 0.2, mr * 0.28, 19, 12); g.fill(); cutDisc(g, mx0 - mr * 0.35, my0 + mr * 0.3, mr * 0.18, 23, 10); g.fill();
    // the aurora, low over the shore
    drawAurora();
    g.globalCompositeOperation = 'screen';
    g.drawImage(aur, 0, H * (HZ() - 0.62) - H * 0.25, W, H);
    g.globalCompositeOperation = 'source-over';
    // the constellations, fixed to the sky (parallax 1)
    for (const f of figures) {
      if (f.dying) f.alpha = Math.max(0, f.alpha - dt / (W < H ? 0.45 : 0.6));
      const col = f.chorus ? '255,214,130' : '205,215,255';
      const all = f.nodes.flat().filter((n) => n.on > 0);
      for (const n of all) n.on = Math.min(1, n.on + dt * 2.2);
      g.lineWidth = 1;
      for (let k = 1; k < all.length; k++) {
        const a = all[k - 1], b = all[k];
        const p = b.on;
        g.strokeStyle = `rgba(${col},${(0.55 * f.alpha).toFixed(3)})`; g.setLineDash([5, 3]);
        g.beginPath(); g.moveTo(a.x - cam.x, a.y - cam.y); g.lineTo(a.x + (b.x - a.x) * p - cam.x, a.y + (b.y - a.y) * p - cam.y); g.stroke();
      }
      lift(g, 0.8);
      for (const n of all) {
        const x = n.x - cam.x, y = n.y - cam.y, r = n.r * 2.1 * (0.5 + 0.5 * n.on) * (1 + kick * 0.25);
        g.globalAlpha = f.alpha;
        g.fillStyle = f.chorus ? '#f2c45a' : (n.r > 2.6 ? '#f3efe6' : '#cfd6f2');
        foilStar(g, x, y, r, n.r > 2.4 ? 5 : 4, -Math.PI / 2 + n.r); g.fill();
        g.globalAlpha = 1;
      }
      flat(g);
    }
    g.setLineDash([]);
    // remove figures that have scrolled off and faded
    figures = figures.filter((f) => {
      const gone = f.dying && (f.alpha <= 0 || f.nodes.flat().every((n) => n.x - cam.x < -200));
      if (gone) { f.box.remove(); f.name.remove(); }
      return !gone;
    });
    // shooting stars
    if (shower > 0) { shower -= dt; if (Math.random() < dt * 3) meteor(true); }
    else if (Math.random() < dt * 0.04) meteor();
    for (const s of shoot) {
      s.a += dt / s.life;
      const p = s.a, x = s.x + s.vx * p, y = s.y + s.vy * p;
      const tl = 0.18, tx = x - s.vx * tl, ty = y - s.vy * tl;
      const gr = g.createLinearGradient(x, y, tx, ty);
      const c = s.gold ? '255,220,150' : '255,255,255';
      const a = Math.sin(Math.min(1, p) * Math.PI);
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.strokeStyle = gr; g.lineWidth = 1.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
    }
    shoot = shoot.filter((s) => s.a < 1);

    g.globalCompositeOperation = 'source-over'; // (paper grain sits over the sky as a still layer: see .sgrain)
    // the shore and the frozen lake, on their own canvas so they sit over the words
    const f = fg.g, hz = HZ() * H;
    f.clearRect(0, 0, W, H);
    // each row of pines is drawn once into a strip that repeats, then slid along: redrawing
    // ~140 torn-paper trees every frame was most of this scene's cost
    const rowOf = (list, par, fill, snowC, rise, shadow = 0) => {
      const st = pineStrip(list, fill, snowC, shadow, W, H);
      const o = ((-cam.x * par) % st.SW + st.SW) % st.SW;
      flat(f);
      for (let x = o - st.SW; x < W; x += st.SW) f.drawImage(st.c, x, hz - rise - st.top, st.SW, st.top + st.below);
    };
    f.fillStyle = '#1a3550'; f.fillRect(0, hz - H * 0.012, W, H * 0.02);
    rowOf(farPines, 0.4, '#1d3a57', '#7b9cb8', H * 0.008);
    flat(f);
    drawViaduct(f, W, H, hz, dt);
    rowOf(nearPines, 1, '#0b1726', '#c9d9e6', -H * 0.004, 1);
    flat(f);
    drawCabin(f, W, H, hz);
    // snow along the shore
    lift(f, 1.2); f.fillStyle = '#e4ecf1';
    f.beginPath(); f.moveTo(0, hz + H * 0.02);
    for (let x = 0; x <= W + 12; x += 12) f.lineTo(x, hz - H * 0.002 + Math.sin((x + cam.x) * 0.02) * H * 0.004 + Math.sin((x + cam.x) * 0.007) * H * 0.006);
    f.lineTo(W, hz + H * 0.02); f.fill(); flat(f);
    // the lake
    f.fillStyle = '#2c4f6d'; f.fillRect(0, hz + H * 0.015, W, H);
    [['#24435f', 0.06], ['#1a3550', 0.15], ['#132a42', 0.27], ['#0b1b2e', 0.42]].forEach(([c, d], i) => {
      const y = hz + H * d, sx = Math.round(cam.x * (0.6 + i * 0.15)) % 400;
      flat(f); f.fillStyle = c; f.beginPath(); f.moveTo(-10, H + 10); f.lineTo(-10, y);
      torn(f, -10 - sx, y, W + 400 - sx, y + H * 0.01, H * 0.006, 40 + i * 13 + Math.floor(cam.x * (0.6 + i * 0.15) / 400) * 0);
      f.lineTo(W + 10, H + 10); f.fill();
    });
    flat(f);
    // the sky mirrored in the ice
    f.save(); f.globalAlpha = 0.45; f.globalCompositeOperation = 'screen';
    f.translate(0, hz + H * 0.015); f.scale(1, -0.6);
    f.drawImage(aur, 0, -H * 0.62, W, H * 0.62);
    f.restore();
    // the moon's path on the ice: torn strips of pale cellophane
    f.save(); f.globalCompositeOperation = 'screen';
    for (let i = 0; i < 6; i++) { const y = hz + H * (0.03 + i * i * 0.012), w = mr * (0.5 + i * 0.35);
      f.fillStyle = `rgba(225,235,255,${0.2 - i * 0.025})`; f.beginPath(); torn(f, mx0 - w, y, mx0 + w, y, 1.5, i * 7); torn(f, mx0 + w * 0.9, y + H * 0.008, mx0 - w * 0.9, y + H * 0.008, 1.5, i * 9); f.fill(); }
    f.restore();
    // scratches and old cracks in the ice
    f.strokeStyle = 'rgba(255,255,255,.07)'; f.lineWidth = 1;
    for (let i = 0; i < 6; i++) { const y = hz + H * (0.05 + i * 0.045); f.beginPath(); f.moveTo(W * ((i * 0.37) % 1) - 40, y); f.lineTo(W * ((i * 0.37) % 1) + W * 0.35, y + H * 0.03); f.stroke(); }

    drawTracks(f, W, H, hz);
    drawOwl(f, W, H, hz, dt);
    // snow over everything
    const sg = snow.g;
    sg.clearRect(0, 0, W, H);
    const wind = Math.sin(t * 0.3) * 20 + Math.sin(t * 1.1) * 8 - 12 - speed * 0.6;
    for (const fl of flakes) {
      fl.y += fl.v * dt; fl.x += (wind * (0.4 + fl.z) + Math.sin(t + fl.ph) * 6) * dt;
      if (fl.y > H + 10) Object.assign(fl, flake(false));
      if (fl.x < -10) fl.x = W + 10; else if (fl.x > W + 10) fl.x = -10;
      sg.fillStyle = `rgba(243,239,230,${fl.r > 5 ? 0.2 : 0.35 + fl.z * 0.5})`;
      const a = fl.ph + t * (0.6 + fl.z), r = fl.r * 1.2;
      sg.beginPath(); sg.moveTo(fl.x + Math.cos(a) * r, fl.y + Math.sin(a) * r); sg.lineTo(fl.x + Math.cos(a + 2) * r * 0.8, fl.y + Math.sin(a + 2) * r * 0.8);
      sg.lineTo(fl.x + Math.cos(a + 3.3) * r, fl.y + Math.sin(a + 3.3) * r); sg.lineTo(fl.x + Math.cos(a + 4.6) * r * 0.7, fl.y + Math.sin(a + 4.6) * r * 0.7); sg.fill();
    }

    skyl.style.transform = `translate(${-cam.x}px, ${-cam.y}px)`;
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; light(index); },
    onBeat(b) { if (b.bar === 0) { kick = 1; glow += 0.1 * (b.level ?? 1); } },
    onTick({ dt, beat }) {
      if (!dt) return;
      t += dt;
      kick *= Math.pow(0.05, dt);
      glow += (glowT - glow) * Math.min(1, dt * 0.8);
      if (!still) {
        // drift on, but never carry the line being sung off the left edge
        let want = (cur?.chorus ? 26 : 14) + (beat?.energy || 0) * 10;
        if (cur?.box.isConnected) { const left = cur.box.offsetLeft - cam.x + (cur.lyr.spans[0]?.offsetLeft || 0); if (left < root.clientWidth * 0.05) want = 0; else if (left < root.clientWidth * 0.15) want *= 0.3; }
        speed += (want - speed) * Math.min(1, dt * 2);
        cam.x += speed * dt;
        cam.y = Math.sin(t * 0.05) * 18;
      }
      draw(dt);
    },
    onPause(p) { paused = !!p; root.classList.toggle('paused', paused); running.forEach((a) => (p ? a.pause() : a.play())); },
    onReset() { clearExtras(); figures.forEach((f) => { f.box.remove(); f.name.remove(); }); figures = []; cur = null; frost?.box.remove(); frost = null; },
    onTrack() { frost?.box.remove(); frost = null; },
    destroy() { running.forEach((a) => a.cancel()); seq.cancel(); sky.destroy(); fg.destroy(); snow.destroy(); },
  };
}
