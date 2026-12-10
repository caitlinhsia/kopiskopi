// Classroom: after hours, lamp light. The camera moves between the
// chalkboard on the wall and the desks below it.
// On the board, each line is chalked up somewhere new, word by word, in one
// of several hands (neat, scrawly, block capitals, a question with working,
// a doodled frame), with dust falling off the stick; loaded words get
// circled or starred, and the duster wipes old lines into smears. The chorus
// is written big in coloured chalk across the middle and boxed in.
// At the desks, lines are written on notebook pages, folded notes and index
// cards. The next line either gets passed in from the next desk (the old note
// folds and slides away) or, on loud lines and into the chorus, the page
// catches fire and burns away to the next one, embers drifting up across
// the room. The camera changes place at the song's seams.
import { el, css, anim, out, rand, randi, pick, chance, sequencer, fitRows, fontReady, useFonts, clamp, svg, canvas, lyric } from './lib.js';

const HANDS = [
  { fam: "'Caveat'", w: 700, lh: 1.05 },
  { fam: "'Kalam'", w: 400, lh: 1.15 },
  { fam: "'Gochi Hand'", w: 400, lh: 1.1 },
  { fam: "'Schoolbell'", w: 400, lh: 1.15 },
  { fam: "'Rock Salt'", w: 400, lh: 1.45, scale: 0.72 },
];
const CAPS = [{ fam: "'Cabin Sketch'", w: 700, lh: 1.05 }, { fam: "'Rock Salt'", w: 400, lh: 1.4, scale: 0.7 }];
const BIG = { fam: "'Cabin Sketch'", w: 700, lh: 1.05 };
const PENS = [
  { fam: "'Caveat'", w: 700, lh: 1.15 },
  { fam: "'Kalam'", w: 400, lh: 1.25 },
  { fam: "'Patrick Hand'", w: 400, lh: 1.2 },
  { fam: "'Special Elite'", w: 400, lh: 1.3 },
  { fam: "'Courier Prime'", w: 700, lh: 1.25 },
];
const INKS = [['#1b2a6b', '#b3261e'], ['#2b2b33', '#1b4fd1'], ['#14233a', '#c2410c'], ['#3a3a3a', '#b3261e'], ['#6b1d1d', '#1b2a6b']];
const COLORS = ['#ffb3c7', '#fff3a0', '#a6ecff', '#c9f5a2', '#ffc98f'];
const WHITE = '#f1f1e8';
const LOUD = new Set(['fire', 'shake', 'break']);
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('chalkboard', `
.sc-chalkboard { background: #191612; overflow: hidden; }
.sc-chalkboard .cam { position: absolute; inset: 0; overflow: hidden; perspective: 1600px; }
.sc-chalkboard .zoom { position: absolute; inset: 0; transform-origin: 0 0; transition: transform 1.6s cubic-bezier(.45,0,.25,1); }
.sc-chalkboard .world { position: absolute; left: 0; top: 0; width: 100%; height: 200%; transform-style: preserve-3d; }
.sc-chalkboard .shot { position: absolute; left: 0; width: 100%; height: 50%; overflow: hidden; }
.sc-chalkboard .bshot { top: 0; }
.sc-chalkboard .dshot { top: 50%; }
/* ---- the wall, after hours ---- */
.sc-chalkboard .wall { position: absolute; inset: 0;
  background: radial-gradient(ellipse 55% 45% at 50% -4%, rgba(255,205,140,.32), transparent 70%), linear-gradient(#4c4a3d, #3a392f 70%, #2c2b23); }
.sc-chalkboard .wall::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 12%; background: linear-gradient(#4a3624, #2e2116); box-shadow: 0 -3px 0 #22180f; }
.sc-chalkboard .clock { position: absolute; width: 7vmin; aspect-ratio: 1; border-radius: 50%; background: #e8e1d2; box-shadow: 0 0 0 .6vmin #1e1e1e, 0 1vmin 1.6vmin rgba(0,0,0,.45); z-index: 3; }
.sc-chalkboard .clock i { position: absolute; left: 50%; bottom: 50%; width: .35vmin; background: #222; transform-origin: 50% 100%; border-radius: 2px; }
.sc-chalkboard .persp { position: absolute; inset: 0; perspective: 1800px; }
.sc-chalkboard .frame { position: absolute; transform-style: preserve-3d; transform: rotateY(var(--ry, -3deg)) rotateX(1deg); border-radius: 6px;
  background: linear-gradient(90deg, #4a2f1a, #6a4529 20%, #5a3a22 80%, #3e2816); padding: 1.6vmin;
  box-shadow: 0 2.2vmin 3vmin rgba(0,0,0,.55), 0 .5vmin 0 #2a1a0d inset; }
.sc-chalkboard .board { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 2px;
  background: radial-gradient(ellipse at 30% 30%, rgba(255,255,255,.05), transparent 60%), radial-gradient(ellipse at 80% 75%, rgba(255,255,255,.035), transparent 50%), #1f2f28;
  box-shadow: inset 0 0 60px rgba(0,0,0,.7), inset 0 0 0 1px rgba(0,0,0,.5); }
.sc-chalkboard .board::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .55;
  background: radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.5px) 0 0 / 3px 3px; }
.sc-chalkboard .lampcone { position: absolute; inset: -10%; pointer-events: none; z-index: 6; mix-blend-mode: screen;
  background: radial-gradient(ellipse 48% 62% at var(--lx, 50%) 0%, rgba(255,214,150,.16), rgba(255,214,150,.05) 55%, transparent 75%); }
.sc-chalkboard .shade { position: absolute; inset: 0; pointer-events: none; z-index: 6; background: radial-gradient(ellipse 80% 70% at 50% 35%, transparent 55%, rgba(0,0,0,.45)); }
.sc-chalkboard .pendant { position: absolute; top: 0; width: 9vmin; height: 5vmin; translate: -50% 0; z-index: 9; transform-origin: 50% -30vmin; }
.sc-chalkboard .pendant::before { content: ''; position: absolute; left: 50%; bottom: 100%; width: 2px; height: 30vmin; background: #111; translate: -50% 0; }
.sc-chalkboard .pendant::after { content: ''; position: absolute; inset: 0; border-radius: 50% 50% 8% 8% / 90% 90% 10% 10%; background: linear-gradient(#2d2d2a, #121210); box-shadow: 0 1.4vmin 3vmin rgba(255,200,120,.35); border-bottom: .5vmin solid #ffe2a8; }
.sc-chalkboard .tray { position: absolute; left: 1%; right: 1%; bottom: -1.2vmin; height: 2vmin; background: linear-gradient(#7a5638, #3e2816); border-radius: 2px; transform: translateZ(10px); box-shadow: 0 1vmin 1.2vmin rgba(0,0,0,.4); }
.sc-chalkboard .stick { position: absolute; bottom: .7vmin; height: 1.1vmin; border-radius: .55vmin; box-shadow: 0 2px 2px rgba(0,0,0,.3); }
.sc-chalkboard .eraser { position: absolute; width: 13vmin; height: 5vmin; z-index: 7; border-radius: 6px; pointer-events: none; left: 72%; bottom: 1vmin;
  background: linear-gradient(#8a5c30 0 48%, #ddd5c6 48% 80%, #bfb6a6); box-shadow: 0 6px 12px rgba(0,0,0,.5); transform: rotate(-4deg); }
.sc-chalkboard .ln { position: absolute; --ghost: 1; z-index: 2; }
.sc-chalkboard .ln .lw { color: var(--c, ${WHITE}); text-shadow: 0 0 1.5px var(--c, ${WHITE}), 0 0 6px color-mix(in srgb, var(--c, ${WHITE}) 30%, transparent); filter: url(#chalk-rough); }
.sc-chalkboard .ln .lw.wait { clip-path: inset(-20% 100% -20% 0); opacity: 1; transform: none; }
.sc-chalkboard .ln .lw.on { clip-path: inset(-20% 0 -20% 0); transition: clip-path var(--wd, .35s) linear; }
.sc-chalkboard .ln.caps { text-transform: uppercase; letter-spacing: .04em; }
.sc-chalkboard .ln .tag { position: absolute; left: 0; bottom: 100%; font: 400 .42em/1 'Kalam', cursive; color: var(--c, ${WHITE}); opacity: .85; white-space: nowrap; filter: url(#chalk-rough); text-transform: none; letter-spacing: 0; }
.sc-chalkboard .ln .therefore { position: absolute; right: 100%; top: 0; margin-right: .2em; font: 700 1em/1 'Cabin Sketch', cursive; color: var(--c, ${WHITE}); filter: url(#chalk-rough); }
.sc-chalkboard .ln.gone { opacity: .08; filter: blur(5px); transition: opacity .5s, filter .5s; }
.sc-chalkboard svg.doodle.gone { opacity: .08; filter: blur(5px); transition: opacity .5s, filter .5s; }
.sc-chalkboard .topic { position: absolute; left: 50%; top: 42%; translate: -50% -50%; width: 80%; z-index: 2; text-align: center; color: ${WHITE}; filter: url(#chalk-rough); transition: opacity .8s ease; pointer-events: none; }
.sc-chalkboard .topic small { display: block; font: 400 3vmin/1.2 'Kalam', cursive; opacity: .75; margin-bottom: .6em; }
.sc-chalkboard .topic b { display: block; font: 700 7.5vmin/1.05 'Kalam', cursive; }
.sc-chalkboard .topic i { display: block; font: 400 4vmin/1.2 'Kalam', cursive; margin-top: .3em; opacity: .85; }
.sc-chalkboard .topic::after { content: ''; display: block; width: 46%; height: .5vmin; margin: 2.4vmin auto 0; background: currentColor; border-radius: 1vmin; opacity: .7; }
.sc-chalkboard .topic.gone { opacity: 0; }
.sc-chalkboard .date { position: absolute; right: 3%; top: 3%; z-index: 2; font: 400 2.6vmin/1 'Kalam', cursive; color: ${WHITE}; opacity: .7; filter: url(#chalk-rough); }
.sc-chalkboard .smear { position: absolute; z-index: 1; pointer-events: none; border-radius: 50%; filter: blur(14px); background: rgba(235,240,232,.08); }
.sc-chalkboard .chalk { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 8; opacity: 0; transition: opacity .2s, left .18s cubic-bezier(.4,0,.2,1), top .18s cubic-bezier(.4,0,.2,1); }
.sc-chalkboard .chalk::before { content: ''; position: absolute; left: -1vmin; bottom: 0; width: 1.8vmin; height: 7vmin; border-radius: 3px;
  background: linear-gradient(90deg, #cfcfcf, #fff, #bdbdbd); box-shadow: 4px 6px 8px rgba(0,0,0,.45); transform: rotate(28deg); transform-origin: 50% 100%; }
.sc-chalkboard .bit { position: absolute; width: 1.6vmin; height: 2.4vmin; border-radius: 2px; background: linear-gradient(90deg, #cfcfcf, #fff, #bdbdbd); z-index: 8; pointer-events: none; }
.sc-chalkboard .dust { position: absolute; width: 3px; height: 3px; background: rgba(255,255,255,.75); border-radius: 50%; pointer-events: none; z-index: 3; }
.sc-chalkboard .puff { position: absolute; border-radius: 50%; background: radial-gradient(rgba(240,240,232,.4), transparent 70%); pointer-events: none; z-index: 7; }
.sc-chalkboard svg.doodle { position: absolute; overflow: visible; pointer-events: none; z-index: 2; }
.sc-chalkboard svg.doodle path { fill: none; stroke: var(--c, ${WHITE}); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; filter: url(#chalk-rough); }
/* ---- the desks ---- */
.sc-chalkboard .desk { position: absolute; inset: 0;
  background: radial-gradient(ellipse 62% 58% at var(--px, 46%) 46%, rgba(255,196,120,.34), transparent 72%),
    repeating-linear-gradient(88deg, rgba(0,0,0,.16) 0 2px, transparent 2px 11px, rgba(255,255,255,.025) 11px 12px, transparent 12px 27px),
    linear-gradient(175deg, #6a4a2e, #4c331f 60%, #2e1e12); }
.sc-chalkboard .desk::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 7%; background: linear-gradient(#0d0a08, #1a130d); box-shadow: 0 .6vmin 1.2vmin rgba(0,0,0,.6); }
.sc-chalkboard .desk::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 90% 85% at 50% 50%, transparent 50%, rgba(0,0,0,.6)); pointer-events: none; }
.sc-chalkboard .carve { position: absolute; overflow: visible; opacity: .5; }
.sc-chalkboard .carve path { fill: none; stroke: #2a1a0e; stroke-width: 2.4; stroke-linecap: round; }
.sc-chalkboard .carve text { fill: #2a1a0e; font: 700 22px 'Caveat', cursive; }
.sc-chalkboard .pencil { position: absolute; height: 1.6vmin; border-radius: .3vmin; background: linear-gradient(#f6c945, #e0a91c 50%, #b9860f); box-shadow: .4vmin .8vmin 1vmin rgba(0,0,0,.5); }
.sc-chalkboard .pencil::before { content: ''; position: absolute; right: 100%; top: 0; border-right: 3vmin solid #e8c9a0; border-top: .8vmin solid transparent; border-bottom: .8vmin solid transparent; }
.sc-chalkboard .pencil::after { content: ''; position: absolute; left: 100%; top: 0; width: 2.4vmin; height: 100%; border-radius: 0 .4vmin .4vmin 0; background: linear-gradient(90deg, #b8b8b8 0 30%, #f29aa8 30%); }
.sc-chalkboard .rubber { position: absolute; width: 6vmin; height: 3.4vmin; border-radius: .6vmin; background: linear-gradient(#f4a7b4, #d97f90); box-shadow: .4vmin .8vmin 1vmin rgba(0,0,0,.45); }
.sc-chalkboard .ruler { position: absolute; height: 3.6vmin; border-radius: .3vmin; background: repeating-linear-gradient(90deg, rgba(0,0,0,.45) 0 1px, transparent 1px 1.2vmin), linear-gradient(rgba(220,235,255,.35), rgba(180,200,230,.25)); background-size: 100% 35%, 100% 100%; background-repeat: no-repeat; box-shadow: .3vmin .6vmin 1vmin rgba(0,0,0,.35); border: 1px solid rgba(255,255,255,.25); }
.sc-chalkboard .dpersp { position: absolute; inset: 0; perspective: 1400px; }
.sc-chalkboard .sheet { position: absolute; transform-origin: 50% 60%; }
.sc-chalkboard .sheet canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-chalkboard .sheet.live { filter: drop-shadow(0 1.2vmin 1.4vmin rgba(0,0,0,.55)); }
.sc-chalkboard .txt { position: absolute; --ghost: .12; --gblur: 1.5px; color: var(--ink); }
.sc-chalkboard .txt .lw.wait { transform: none; }
.sc-chalkboard .txt .lw:not(.wait) { animation: kk-cl-ink .5s ease-out; }
@keyframes kk-cl-ink { from { filter: blur(2px); opacity: .3; } to { filter: blur(0); opacity: 1; } }
.sc-chalkboard .txt.chorus .lw:not(.wait) { text-shadow: 0 0 .25em rgba(255,110,30,.5); }
.sc-chalkboard .pen { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 5; opacity: 0; pointer-events: none; transition: opacity .25s, left .2s cubic-bezier(.4,0,.2,1), top .2s cubic-bezier(.4,0,.2,1); }
.sc-chalkboard .pen::before { content: ''; position: absolute; left: -.5vmin; bottom: 0; width: 1.4vmin; height: 15vmin; border-radius: .7vmin .7vmin .2vmin .2vmin;
  background: linear-gradient(90deg, #1b3a8a, #3c63c9 45%, #142b66); transform: rotate(32deg); transform-origin: 50% 100%; box-shadow: 1.4vmin 1.8vmin 1.4vmin rgba(0,0,0,.4); clip-path: polygon(30% 100%, 70% 100%, 100% 92%, 100% 0, 0 0, 0 92%); }
.sc-chalkboard canvas.fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 20; }
`);

export default function chalkboard(root, ctx) {
  root.classList.add('sc-chalkboard');
  useFonts('Kalam:wght@400;700', 'Gochi+Hand', 'Schoolbell', 'Cabin+Sketch:wght@700', 'Patrick+Hand');
  const defs = svg('svg', { width: 0, height: 0, style: 'position:absolute' }, root);
  defs.innerHTML = '<filter id="chalk-rough"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/><feComposite in2="SourceGraphic" operator="in"/></filter>';

  const cam = el('div', 'cam', root);
  const zoom = el('div', 'zoom', cam);
  const world = el('div', 'world', zoom);
  const bshot = el('div', 'shot bshot', world);
  const dshot = el('div', 'shot dshot', world);
  const fx = canvas(root, 'fx');

  /* ---------- the board shot ---------- */
  el('div', 'wall', bshot);
  const clock = el('div', 'clock', bshot);
  const hands = [el('i', null, clock), el('i', null, clock)];
  hands[0].style.height = '28%'; hands[1].style.height = '40%';
  const persp = el('div', 'persp', bshot);
  const frame = el('div', 'frame', persp);
  const board = el('div', 'board', frame);
  const cone = el('div', 'lampcone', board);
  el('div', 'shade', board);
  const pendant = el('div', 'pendant', bshot);
  const tray = el('div', 'tray', frame);
  [['8%', '7vmin', WHITE], ['17%', '4vmin', '#ffb3c7'], ['22%', '5vmin', '#fff3a0'], ['28%', '3vmin', '#a6ecff']].forEach(([l, w, c]) => Object.assign(el('div', 'stick', tray).style, { left: l, width: w, background: c }));
  const eraser = el('div', 'eraser', frame);
  const chalk = el('div', 'chalk', board);
  // before the first line: today's lesson is the song
  const topic = el('div', 'topic', board);
  const setTopic = (tr) => {
    topic.replaceChildren();
    if (!tr) { topic.classList.add('gone'); return; }
    el('small', null, topic, 'today’s lesson');
    el('b', null, topic, (tr.name || '').toLowerCase());
    el('i', null, topic, 'by ' + (tr.artists || tr.artist || ''));
    topic.classList.remove('gone');
  };
  setTopic(ctx.track);
  const date = el('div', 'date', board, new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }));

  /* ---------- the desk shot ---------- */
  const desk = el('div', 'desk', dshot);
  const carve = svg('svg', { class: 'carve', viewBox: '0 0 120 80' }, dshot);
  carve.innerHTML = '<path d="M60 70 C 30 50 22 34 30 22 C 38 12 52 14 60 28 C 68 14 82 12 90 22 C 98 34 90 50 60 70 Z"/><text x="44" y="48">K+S</text><path d="M4 76 L 34 72 M96 8 L 116 4 M100 14 L 112 12"/>';
  const pencil = el('div', 'pencil', dshot);
  const rubber = el('div', 'rubber', dshot);
  const ruler = el('div', 'ruler', dshot);
  const dpersp = el('div', 'dpersp', dshot);
  const pen = el('div', 'pen', dshot);

  const seq = sequencer();
  let lines = [], cur = null, said = -1, t = 0, handIdx = 0, qn = randi(1, 4);
  let mode = 'board', inMode = 0, stay = randi(3, 5), lastChorus = null, gapSeam = false, moving = false;
  let front = null, fire = null, embers = [], smoke = [], ash = [], tongues = [], heat = 0;
  let W = 1, H = 1, paused = false, lastPen = -1, lastPaper = '';
  const GW = 200;

  // timers on the song clock, so pausing holds them
  const waits = [];
  const wait = (s) => new Promise((r) => waits.push({ at: t + (still.matches ? 0 : s), r }));
  const later = (s, fn) => { wait(s).then(fn); };

  function size() {
    W = root.clientWidth; H = root.clientHeight;
    const tall = W < H;
    const fw = tall ? W * 0.94 : W * 0.86, fh = tall ? H * 0.72 : H * 0.76;
    Object.assign(frame.style, { left: (W - fw) / 2 + 'px', top: (tall ? H * 0.13 : H * 0.11) + 'px', width: fw + 'px', height: fh + 'px' });
    frame.style.setProperty('--ry', tall ? '0deg' : '-3deg');
    Object.assign(clock.style, tall ? { left: '12%', right: 'auto', top: '2vmin', width: '6vmin' } : { left: 'auto', right: '2.5vmin', top: '1.5vmin', width: '7vmin' });
    pendant.style.left = tall ? '62%' : '50%';
    // desk props round the edge of the lamp light
    const m = Math.min(W, H);
    Object.assign(carve.style, tall ? { left: '60%', top: '84%', width: m * 0.28 + 'px' } : { left: '78%', top: '70%', width: m * 0.26 + 'px' });
    Object.assign(pencil.style, tall ? { left: '10%', top: '10%', width: m * 0.42 + 'px', transform: 'rotate(-8deg)' } : { left: '4%', top: '18%', width: m * 0.38 + 'px', transform: 'rotate(74deg)', transformOrigin: '0 0' });
    Object.assign(rubber.style, tall ? { left: '12%', top: '88%', transform: 'rotate(14deg)' } : { left: '86%', top: '22%', transform: 'rotate(18deg)' });
    Object.assign(ruler.style, tall ? { left: '-6%', top: '79%', width: W * 0.5 + 'px', transform: 'rotate(4deg)' } : { left: '-4%', top: '86%', width: W * 0.34 + 'px', transform: 'rotate(-3deg)' });
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  /* ---------- camera ---------- */
  // inside the board shot, the camera eases toward the line being written
  function frameOn(cx, cy, s) {
    if (still.matches) s = 1;
    const tx = clamp(W / 2 - s * cx, W - s * W, 0), ty = clamp(H / 2 - s * cy, H - s * H, 0);
    zoom.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s})`;
  }
  async function goto(next, alive) {
    if (next === mode) return;
    const from = mode === 'board' ? '0%' : '-50%', to = next === 'board' ? '0%' : '-50%';
    mode = next; inMode = 0; stay = randi(3, 5); moving = true;
    zoom.style.transform = 'none';
    const dir = next === 'desk' ? 1 : -1;
    const a = anim(world, [
      { transform: `translateY(${from})` },
      { transform: `translateY(calc((${from} + ${to}) / 2)) rotateX(${dir * 9}deg) scale(.94)`, offset: 0.5 },
      { transform: `translateY(${to})` },
    ], { duration: still.matches ? 1 : 1150, easing: 'cubic-bezier(.65,0,.3,1)' });
    await a.finished.catch(() => {});
    moving = false;
    void alive;
  }
  const scale = () => (zoom.getBoundingClientRect().width / Math.max(1, zoom.offsetWidth)) || 1;

  /* ---------- board drawing ---------- */
  function drawPath(d, box, c, dur, parent = board) {
    const s = svg('svg', { class: 'doodle', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, parent);
    Object.assign(s.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
    s.style.setProperty('--c', c);
    const p = svg('path', { d, 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, s);
    anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: still.matches ? 1 : dur, easing: 'ease-in-out' });
    return s;
  }
  // a box on the board in the board's own (unzoomed) pixels
  const rel = (e) => { const r = e.getBoundingClientRect(), b = board.getBoundingClientRect(), k = scale(); return { x: (r.left - b.left) / k, y: (r.top - b.top) / k, w: r.width / k, h: r.height / k }; };

  function markWord(span, kind, c, holder) {
    const r = rel(span), hr = rel(holder);
    r.x -= hr.x; r.y -= hr.y; // drawn inside the line, so it turns with it
    const pad = r.h * 0.15;
    const shapes = {
      circle: () => ['M50 4 C 85 2 99 30 97 52 C 95 82 70 98 45 96 C 18 94 2 74 4 48 C 6 22 26 6 58 8', { x: r.x - pad * 2, y: r.y - pad, w: r.w + pad * 4, h: r.h + pad * 2 }, 600],
      under: () => ['M0 40 Q 30 10 55 45 T 100 30', { x: r.x, y: r.y + r.h * 0.92, w: r.w, h: r.h * 0.22 }, 400],
      double: () => ['M0 20 L100 25 M4 75 L96 80', { x: r.x, y: r.y + r.h * 0.9, w: r.w, h: r.h * 0.25 }, 450],
      star: () => ['M50 0 L61 36 L100 38 L69 60 L80 100 L50 76 L20 100 L31 60 L0 38 L39 36 Z', { x: r.x + r.w + pad, y: r.y - r.h * 0.35, w: r.h * 0.55, h: r.h * 0.55 }, 500],
      heart: () => ['M50 92 C 10 64 0 40 12 22 C 24 6 44 10 50 28 C 56 10 76 6 88 22 C 100 40 90 64 50 92 Z', { x: r.x + r.w * 0.5 - r.h * 0.3, y: r.y - r.h * 0.75, w: r.h * 0.6, h: r.h * 0.6 }, 600],
      arrow: () => ['M0 90 Q 40 95 88 30 M70 30 L90 26 L88 48', { x: r.x - r.h * 1.6, y: r.y + r.h * 0.4, w: r.h * 1.5, h: r.h * 0.9 }, 500],
      bolt: () => ['M60 0 L30 50 L55 50 L35 100', { x: r.x + r.w + pad, y: r.y - r.h * 0.2, w: r.h * 0.4, h: r.h * 0.9 }, 400],
      drops: () => ['M20 10 Q 10 40 20 45 Q 30 40 20 10 M60 40 Q 50 70 60 75 Q 70 70 60 40', { x: r.x + r.w * 0.3, y: r.y + r.h, w: r.h * 0.6, h: r.h * 0.6 }, 500],
      sun: () => ['M50 30 A 20 20 0 1 1 49.9 30 M50 0 L50 15 M50 85 L50 100 M0 50 L15 50 M85 50 L100 50 M15 15 L25 25 M75 75 L85 85 M85 15 L75 25 M25 75 L15 85', { x: r.x + r.w + pad, y: r.y - r.h * 0.5, w: r.h * 0.7, h: r.h * 0.7 }, 700],
    };
    const byKind = { love: 'heart', light: 'sun', shake: 'bolt', break: 'bolt', cry: 'drops', rain: 'drops', money: 'star', fire: 'star' };
    const name = byKind[kind] && chance(0.7) ? byKind[kind] : pick(['circle', 'under', 'double', 'circle', 'arrow', 'star']);
    const [d, box, dur] = shapes[name]();
    drawPath(d, box, c, dur, holder);
  }

  function dust(x, y, n = 4) {
    if (still.matches) return;
    for (let i = 0; i < n; i++) {
      const d = el('div', 'dust', board);
      Object.assign(d.style, { left: x + rand(-4, 4) + 'px', top: y + 'px' });
      out(d, [{ transform: 'translate(0,0)', opacity: 0.85 }, { transform: `translate(${rand(-12, 12)}px, ${rand(50, 140)}px)`, opacity: 0 }], { duration: rand(700, 1500), easing: 'ease-in' });
    }
  }
  // a hard word snaps the chalk: a stub drops off in a puff
  function snap(x, y) {
    dust(x, y, 14);
    if (still.matches) return;
    const b = el('div', 'bit', board);
    Object.assign(b.style, { left: x + 'px', top: y + 'px' });
    out(b, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${rand(-30, 30)}px, ${board.clientHeight - y + 20}px) rotate(${rand(200, 500)}deg)` }], { duration: 900, easing: 'cubic-bezier(.5,0,1,1)' });
  }

  /* ---------- erasing ---------- */
  async function erase(targets) {
    targets = targets.filter((x) => x.isConnected && !x.classList.contains('gone'));
    if (!targets.length) return;
    const k = scale();
    const fr = frame.getBoundingClientRect(), br = board.getBoundingClientRect();
    const boxes = targets.map((x) => x.getBoundingClientRect());
    const top = (Math.min(...boxes.map((b) => b.top)) - fr.top) / k, bottom = (Math.max(...boxes.map((b) => b.bottom)) - fr.top) / k;
    const left = (Math.min(...boxes.map((b) => b.left)) - fr.left) / k, right = (Math.max(...boxes.map((b) => b.right)) - fr.left) / k;
    const ox = (br.left - fr.left) / k, oy = (br.top - fr.top) / k;
    const passes = clamp(Math.round((bottom - top) / 45), 2, 7);
    const kf = [];
    for (let i = 0; i <= passes; i++) {
      const y = top + ((bottom - top) * i) / passes - eraser.offsetHeight / 2;
      kf.push({ left: (i % 2 ? right - eraser.offsetWidth * 0.6 : left - eraser.offsetWidth * 0.3) + 'px', top: y + 'px', bottom: 'auto', transform: `rotate(${rand(-12, 12)}deg)` });
    }
    const start = { left: eraser.offsetLeft + 'px', top: eraser.offsetTop + 'px', bottom: 'auto', transform: 'rotate(-4deg)' };
    const dur = still.matches ? 1 : 150 * passes + 250;
    const a = anim(eraser, [start, ...kf, start], { duration: dur + 500, easing: 'ease-in-out', fill: 'none' });
    later((dur * 0.45) / 1000, () => {
      targets.forEach((x) => x.classList.add('gone'));
      const sm = el('div', 'smear', board);
      Object.assign(sm.style, { left: left - ox + 'px', top: top - oy + 'px', width: right - left + 'px', height: bottom - top + 'px', rotate: rand(-4, 4) + 'deg' });
      for (let i = 0; i < 3 && !still.matches; i++) {
        const p = el('div', 'puff', board);
        const s = rand(40, 90);
        Object.assign(p.style, { width: s + 'px', height: s + 'px', left: rand(left, right) - ox + 'px', top: rand(top, bottom) - oy + 'px' });
        out(p, [{ opacity: 0.9, transform: 'scale(.5)' }, { opacity: 0, transform: `translateY(${rand(20, 60)}px) scale(1.8)` }], { duration: 1400 });
      }
      const smears = board.querySelectorAll('.smear');
      for (let i = 0; i < smears.length - 6; i++) smears[i].remove();
    });
    await a.finished.catch(() => {});
    const gone = board.querySelectorAll('.ln.gone');
    for (let i = 0; i < gone.length - 5; i++) gone[i].remove();
  }

  function spot(BW, BH, w, h) {
    // keep clear of what's up already, with room for a heading or underline
    const taken = lines.filter((x) => x.isConnected && !x.classList.contains('gone')).map(rel)
      .map((r) => ({ x: r.x - BW * 0.03, y: r.y - BH * 0.05, w: r.w + BW * 0.06, h: r.h + BH * 0.1 }));
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < 24; i++) {
      const x = rand(BW * 0.06, Math.max(BW * 0.06, BW * 0.95 - w));
      const y = rand(BH * 0.1, Math.max(BH * 0.1, BH * 0.9 - h));
      const overlap = taken.reduce((a, r) => a + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
      const score = -overlap + rand(0, 10);
      if (score > bestScore) { bestScore = score; best = { x, y, overlap }; }
    }
    return best;
  }

  async function write(line, alive) {
    const BW = board.clientWidth, BH = board.clientHeight;
    const big = !!line.isChorus;
    let live = lines.filter((x) => x.isConnected && !x.classList.contains('gone') && x.tagName === 'DIV');
    if (big && live.length) { erase(live); live = []; await wait(0.75); }
    else if (live.length >= 3) { erase([live[0]]); live = live.slice(1); await wait(0.3); }
    if (!alive()) return;
    // how this line goes up: plain, block capitals, a numbered question, therefore, or framed
    const style = big ? 'big' : pick(['plain', 'plain', 'caps', 'q', 'maths', 'frame']);
    const hand = big ? BIG : style === 'caps' ? pick(CAPS) : HANDS[handIdx = (handIdx + 1 + Math.floor(rand(0, HANDS.length - 1))) % HANDS.length];
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const c = big ? pick(COLORS) : chance(0.25) ? pick(COLORS) : WHITE;
    const wFrac = big ? 0.86 : rand(0.48, 0.66), hFrac = big ? 0.6 : rand(0.24, 0.36);
    const maxW = BW * wFrac, maxH = BH * hFrac;
    const words = line.words;
    const text = style === 'caps' ? words.join(' ').toUpperCase() : words.join(' ');
    const { size, rows } = fitRows(text, { family: hand.fam, weight: hand.w, maxWidth: maxW * (style === 'caps' ? 0.92 : 1), maxHeight: maxH, maxSize: BH * (big ? 0.25 : 0.15) * (hand.scale || 1), lineHeight: hand.lh });
    const hgt = rows.length * size * hand.lh;
    let pos;
    if (big) pos = { x: (BW - maxW) / 2, y: (BH - hgt) / 2 };
    else {
      pos = spot(BW, BH, maxW, hgt);
      if (pos.overlap > 0 && live.length) { const old = live[0]; const r = rel(old); erase([old]); pos = { x: clamp(r.x, BW * 0.06, BW * 0.95 - maxW), y: clamp(r.y, BH * 0.1, BH * 0.9 - hgt) }; await wait(0.35); if (!alive()) return; }
    }
    const holder = el('div', 'ln' + (style === 'caps' ? ' caps' : ''), board);
    Object.assign(holder.style, { left: pos.x + 'px', top: pos.y + 'px', width: maxW + 'px', height: hgt * 1.12 + 'px' });
    holder.style.setProperty('--c', c);
    holder.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'flex-start', 'center']));
    holder.style.setProperty('--lalign', 'left');
    holder.style.rotate = (big ? rand(-1.5, 1.5) : rand(-4, 3)).toFixed(1) + 'deg';
    holder.classList.add('kk-lyric');
    holder.style.font = `${hand.w} ${size}px / ${hand.lh} ${hand.fam}`;
    const spans = words.map((w, i) => {
      const kw = line.kw?.[i];
      const s = el('span', 'lw wait' + (kw ? ` kw kw-${kw}` : ''), holder, w);
      if (i < words.length - 1) s.style.marginRight = '0.3em';
      return s;
    });
    holder.style.overflow = 'visible';
    holder.style.alignContent = 'flex-start';
    let fsz = size;
    for (let i = 0; i < 14 && (holder.scrollHeight > holder.clientHeight + 2 || holder.scrollWidth > holder.clientWidth + 2); i++) { fsz *= 0.93; holder.style.fontSize = fsz + 'px'; }
    if (style === 'q') el('div', 'tag', holder, pick([`Q${qn++}.`, 'notes:', 'remember!', `p. ${randi(12, 140)}`, 'NB', 'homework:']));
    if (style === 'maths') el('div', 'therefore', holder, '∴');
    lines.push(holder);
    cur = { line, holder, spans, c, big, style, lit: -1, marked: 0 };
    // the camera leans in on the line (out wide for the chorus)
    const fr = frame.getBoundingClientRect(), rr = root.getBoundingClientRect(), k = scale();
    const bx = (fr.left - rr.left) / k + frame.clientLeft + 16, by = (fr.top - rr.top) / k + 16;
    if (big) frameOn(W / 2, H / 2, 1.02);
    else frameOn(bx + pos.x + maxW / 2, by + pos.y + hgt / 2, W < H ? 1.08 : rand(1.08, 1.16));
    chalk.style.opacity = 1;
    if (!line.wordTimes?.length) {
      const per = clamp((line.duration * 0.6) / Math.max(1, words.length), 90, 500);
      for (let i = 0; i < words.length; i++) { if (!alive()) return; reveal(i, per); await wait(per / 1000); }
    } else if (said >= 0) for (let i = 0; i <= said; i++) reveal(i, 120);
  }

  function reveal(i, ms = 300) {
    if (!cur || i <= cur.lit) return;
    for (let k = cur.lit + 1; k <= i; k++) {
      const s = cur.spans[k];
      if (!s) continue;
      s.style.setProperty('--wd', clamp(ms, 80, 600) + 'ms');
      s.classList.remove('wait');
      s.classList.add('on');
      const r = rel(s);
      chalk.style.left = r.x + r.w + 'px';
      chalk.style.top = r.y + r.h * 0.85 + 'px';
      dust(r.x + r.w * 0.6, r.y + r.h * 0.9, 3);
      const kind = cur.line.kw?.[k];
      if (kind && LOUD.has(kind)) snap(r.x + r.w, r.y + r.h * 0.8);
      if (kind && cur.marked < 2) { cur.marked++; const hold = cur; later(ms / 1000, () => hold.holder.isConnected && markWord(s, kind, hold.c, hold.holder)); }
    }
    cur.lit = i;
    if (i >= cur.spans.length - 1) {
      const hold = cur;
      later((ms + 200) / 1000, () => {
        if (cur === hold) chalk.style.opacity = 0;
        if (!hold.holder.isConnected) return;
        const r = rel(hold.holder);
        const w = hold.holder.offsetWidth, h = hold.holder.offsetHeight;
        if (hold.big) {
          const pad = h * 0.12;
          drawPath('M2 6 Q 50 0 98 4 Q 101 50 97 96 Q 50 101 3 95 Q -1 50 4 3', { x: -pad, y: -pad, w: w + pad * 2, h: h + pad * 2 }, hold.c, 700, hold.holder);
        } else if (hold.style === 'frame') {
          // a scalloped cloud drawn round the line
          drawPath('M8 50 C -4 30 10 8 28 14 C 34 0 58 -2 66 12 C 82 2 102 16 94 36 C 106 52 96 80 76 82 C 70 100 42 102 34 88 C 14 98 -4 76 8 50 Z', { x: -w * 0.08, y: -h * 0.22, w: w * 1.16, h: h * 1.44 }, hold.c, 900, hold.holder);
        } else if (hold.style === 'maths') {
          drawPath('M0 20 L100 22 M2 80 L98 82', { x: 0, y: h * 0.98, w: w * 0.8, h: h * 0.1 }, hold.c, 500, hold.holder);
        } else if (!hold.marked && chance(0.35)) {
          drawPath('M0 50 Q 25 10 50 50 T 100 50', { x: 0, y: h * 0.96, w: w * 0.7, h: h * 0.08 }, hold.c, 500, hold.holder);
        }
      });
    }
  }

  /* ---------- desk sheets ---------- */
  function sheetBox(kind) {
    const tall = W < H;
    let w, h;
    if (kind === 'card') { w = tall ? W * 0.84 : Math.min(W * 0.56, H * 0.62 * 1.65); h = w / 1.65; }
    else if (kind === 'note') { w = tall ? W * 0.86 : Math.min(W * 0.56, H * 0.7 * 1.45); h = w / (tall ? 1.05 : 1.45); }
    else { w = tall ? W * 0.88 : Math.min(W * 0.66, H * 0.8 * 1.32); h = tall ? Math.min(H * 0.6, w * 1.3) : w / 1.32; }
    const x = clamp((W - w) / 2 + rand(-1, 1) * W * 0.05, W * 0.03, W * 0.97 - w);
    const y = clamp((H - h) / 2 + H * 0.02 + rand(-1, 1) * H * 0.04, H * 0.09, H * 0.97 - h);
    return { x, y, w, h };
  }

  function paint(g, w, h, kind) {
    const tone = kind === 'card' ? ['#fbfaf4', '#ecebe2'] : kind === 'note' ? ['#f6f1e2', '#e3d9bf'] : pick([['#f4eedf', '#e0d4b8'], ['#f7f3e8', '#e6dcc4']]);
    const bg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 1.6);
    bg.addColorStop(0, tone[0]); bg.addColorStop(1, tone[1]);
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(90,60,20,${rand(0.012, 0.04)})`; g.fillRect(rand(w), rand(h), rand(1, 3), rand(0.5, 1.2)); }
    if (kind === 'ruled' || kind === 'note') {
      g.strokeStyle = 'rgba(60,90,150,.2)'; g.lineWidth = 1;
      for (let y = h * 0.14; y < h; y += Math.max(18, h / 16)) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = 'rgba(190,40,40,.28)'; g.beginPath(); g.moveTo(w * 0.1, 0); g.lineTo(w * 0.1, h); g.stroke();
      if (kind === 'ruled') { g.fillStyle = 'rgba(40,30,20,.5)'; for (let y = h * 0.12; y < h; y += h / 4) { g.beginPath(); g.arc(w * 0.04, y, Math.max(3, w * 0.012), 0, Math.PI * 2); g.fill(); } }
    } else if (kind === 'graph') {
      g.strokeStyle = 'rgba(40,120,110,.14)'; g.lineWidth = 1;
      const s = Math.max(12, w / 34);
      for (let x = 0; x < w; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y < h; y += s) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    } else if (kind === 'card') {
      g.strokeStyle = 'rgba(60,110,180,.25)'; g.lineWidth = 1;
      for (let y = h * 0.3; y < h; y += Math.max(16, h / 9)) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.strokeStyle = 'rgba(200,40,40,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, h * 0.2); g.lineTo(w, h * 0.2); g.stroke();
    }
    if (kind === 'note') {
      // the creases of a note that's been folded small and passed along
      g.strokeStyle = 'rgba(90,70,40,.18)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
      const sh = g.createLinearGradient(w / 2 - 12, 0, w / 2 + 12, 0);
      sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sh; g.fillRect(w / 2 - 12, 0, 24, h);
    }
  }

  async function makeSheet(line) {
    const kind = pick(['ruled', 'note', 'card', 'graph', 'note', 'ruled'].filter((p) => p !== lastPaper));
    lastPaper = kind;
    const bx = sheetBox(line.isChorus ? 'ruled' : kind);
    const s = el('div', 'sheet live', dpersp);
    const rot = kind === 'note' ? rand(-7, 7) : rand(-3, 3);
    Object.assign(s.style, { left: bx.x + 'px', top: bx.y + 'px', width: bx.w + 'px', height: bx.h + 'px', transform: `rotate(${rot}deg)` });
    s._rot = rot;
    const cv = document.createElement('canvas');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(bx.w * dpr); cv.height = Math.round(bx.h * dpr);
    s.appendChild(cv);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    paint(g, bx.w, bx.h, kind);
    const sheet = { el: s, cv, g, bx, line, txt: null, lyr: null };
    let pi; do { pi = Math.floor(rand(0, PENS.length)); } while (pi === lastPen);
    lastPen = pi;
    const hand = PENS[pi];
    await fontReady(hand.fam, hand.w);
    const txt = el('div', 'txt', s);
    const big = !!line.isChorus;
    const wF = big ? 0.82 : kind === 'card' ? rand(0.8, 0.88) : rand(0.66, 0.82), hF = big ? 0.66 : kind === 'card' ? rand(0.64, 0.7) : rand(0.46, 0.62);
    const top0 = kind === 'card' ? 0.24 : 0.08;
    Object.assign(txt.style, {
      left: (big ? (1 - wF) / 2 : rand(kind === 'ruled' || kind === 'note' ? 0.13 : 0.07, Math.max(0.13, 0.93 - wF))) * 100 + '%',
      top: (big ? (1 - hF) / 2 : rand(top0, Math.max(top0, 0.92 - hF))) * 100 + '%',
      width: wF * 100 + '%', height: hF * 100 + '%',
    });
    const [ink, hero] = pick(INKS);
    txt.style.setProperty('--ink', big ? '#8e1a12' : ink);
    txt.style.setProperty('--hero', big ? '#c2410c' : hero);
    txt.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'center', 'flex-start']));
    txt.style.setProperty('--lalign', 'left');
    txt.style.rotate = rand(-2.5, 2).toFixed(1) + 'deg';
    sheet.txt = txt;
    sheet.lyr = lyric(txt, line, { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: bx.h * (kind === 'card' ? 0.24 : 0.18) * (hand.max || 1), gap: 0.3, fill: 0.96 });
    return sheet;
  }

  // the note gets folded up and passed on to the next desk
  function passAway(sheet) {
    const dir = pick([-1, 1]), up = chance(0.4);
    const base = `rotate(${sheet.el._rot}deg)`;
    out(sheet.el, [
      { transform: base },
      { transform: `${base} scale(.9, .5) rotateX(55deg)`, offset: 0.3 },
      { transform: up ? `translate(${rand(-20, 20)}%, -150%) rotate(${dir * 40}deg) scale(.35)` : `translate(${dir * 150}%, ${rand(-20, 20)}%) rotate(${dir * 35}deg) scale(.4)` },
    ], { duration: still.matches ? 1 : 950, easing: 'cubic-bezier(.6,0,.3,1)' });
    return { dir, up };
  }
  function passIn(sheet, from) {
    const base = `rotate(${sheet.el._rot}deg)`;
    const start = from.up ? `translate(${rand(-10, 10)}%, 140%) rotate(${-from.dir * 30}deg) scale(.5)` : `translate(${-from.dir * 140}%, ${rand(-15, 15)}%) rotate(${-from.dir * 25}deg) scale(.55)`;
    anim(sheet.el, [{ transform: start, opacity: 0.6 }, { transform: base, opacity: 1 }], { duration: still.matches ? 1 : 800, easing: 'cubic-bezier(.2,.8,.3,1)', delay: still.matches ? 0 : 250 });
  }

  // the words go into the paper itself just before it burns
  function bake(sheet) {
    if (!sheet.txt) return;
    const g = sheet.g;
    const cs = getComputedStyle(sheet.txt);
    const rot = parseFloat(sheet.txt.style.rotate) || 0;
    const tx = sheet.txt.offsetLeft + sheet.txt.offsetWidth / 2, ty = sheet.txt.offsetTop + sheet.txt.offsetHeight / 2;
    g.save();
    g.translate(tx, ty); g.rotate((rot * Math.PI) / 180); g.translate(-tx, -ty);
    g.textBaseline = 'top';
    for (const sp of sheet.lyr?.spans || []) {
      const f = getComputedStyle(sp);
      g.fillStyle = f.color || cs.getPropertyValue('--ink');
      g.font = `${f.fontStyle} ${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
      g.globalAlpha = sp.classList.contains('wait') ? 0.2 : 0.95;
      g.fillText(sp.textContent, sheet.txt.offsetLeft + sp.offsetLeft, sheet.txt.offsetTop + sp.offsetTop + parseFloat(f.fontSize) * 0.08);
    }
    g.restore();
    sheet.txt.remove();
    sheet.txt = null;
  }

  /* ---------- fire ---------- */
  function startFire(sheet, chorus) {
    if (fire) { fire.sheet.el.remove(); fire = null; }
    const bx = sheet.bx;
    const GH = Math.max(10, Math.round((GW * bx.h) / bx.w));
    const kind = chorus ? 'multi' : pick(['edge', 'corner', 'center', 'edge', 'corner']);
    const pts = kind === 'multi' ? Array.from({ length: 3 }, () => [rand(0, 1), rand(0, 1)])
      : kind === 'corner' ? [[pick([0, 1]), pick([0, 1])]]
      : kind === 'center' ? [[rand(0.3, 0.7), rand(0.3, 0.7)]]
      : [pick([[rand(0, 1), 1.05], [rand(0, 1), -0.05], [-0.05, rand(0, 1)], [1.05, rand(0, 1)]])];
    const CW = 9, CH = 7, coarse = Array.from({ length: (CW + 1) * (CH + 1) }, () => Math.random());
    const field = new Float32Array(GW * GH);
    let max = 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const u = x / GW, v = y / GH;
      let d = Infinity;
      for (const [px, py] of pts) d = Math.min(d, Math.hypot((u - px) * (bx.w / bx.h), v - py));
      const fx2 = u * CW, fy = v * CH, ix = Math.floor(fx2), iy = Math.floor(fy), tx = fx2 - ix, ty = fy - iy;
      const at = (a, b) => coarse[b * (CW + 1) + a];
      const n = (at(ix, iy) * (1 - tx) + at(ix + 1, iy) * tx) * (1 - ty) + (at(ix, iy + 1) * (1 - tx) + at(ix + 1, iy + 1) * tx) * ty;
      const val = d + n * 0.45 + Math.random() * 0.03;
      field[y * GW + x] = val;
      if (val > max) max = val;
    }
    for (let i = 0; i < field.length; i++) field[i] /= max;
    const paper = document.createElement('canvas');
    paper.width = sheet.cv.width; paper.height = sheet.cv.height;
    paper.getContext('2d').drawImage(sheet.cv, 0, 0);
    const mask = document.createElement('canvas'), edge = document.createElement('canvas');
    mask.width = edge.width = GW; mask.height = edge.height = GH;
    fire = { sheet, field, GH, t: 0, dur: still.matches ? 0.3 : chorus ? 2.2 : rand(1.4, 1.9), paper, mask, edge };
    heat = 1;
  }

  // grid cell → screen point, following the sheet's tilt and the camera
  function toScreen(sheet, gx, gy, GH) {
    const bx = sheet.bx, k = scale();
    const ds = dshot.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const lx = (gx / GW) * bx.w, ly = (gy / GH) * bx.h;
    const cx = bx.w / 2, cy = bx.h * 0.6, a = ((sheet.el._rot || 0) * Math.PI) / 180;
    const dx = lx - cx, dy = ly - cy;
    return [ds.left - rr.left + (bx.x + cx + dx * Math.cos(a) - dy * Math.sin(a)) * k, ds.top - rr.top + (bx.y + cy + dx * Math.sin(a) + dy * Math.cos(a)) * k];
  }

  function burnStep(dt) {
    const f = fire, sheet = f.sheet;
    f.t += dt / f.dur;
    const band = 0.07, T = f.t * (1 + band * 2) - band, GH = f.GH;
    const mi = f.mask.getContext('2d').createImageData(GW, GH), ei = f.edge.getContext('2d').createImageData(GW, GH);
    const md = mi.data, ed = ei.data, glow = [];
    for (let i = 0; i < f.field.length; i++) {
      const v = f.field[i] - T, o = i * 4;
      if (v > band) { md[o + 3] = 255; if (v < band * 2.4) { ed[o] = 90; ed[o + 1] = 50; ed[o + 2] = 15; ed[o + 3] = (1 - (v - band) / (band * 1.4)) * 130; } }
      else if (v > band * 0.35) { md[o + 3] = 255; ed[o] = 22; ed[o + 1] = 10; ed[o + 2] = 4; ed[o + 3] = 245; }
      else if (v > 0) { md[o + 3] = 255; ed[o] = 255; ed[o + 1] = 110 + v * 1600; ed[o + 2] = 20; ed[o + 3] = 255; glow.push(i); }
    }
    f.mask.getContext('2d').putImageData(mi, 0, 0);
    f.edge.getContext('2d').putImageData(ei, 0, 0);
    const g = sheet.g, cw = sheet.cv.width, ch = sheet.cv.height;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.drawImage(f.paper, 0, 0);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(f.mask, 0, 0, cw, ch);
    g.globalCompositeOperation = 'source-atop';
    g.filter = `blur(${(cw / GW) * 0.6}px)`;
    g.drawImage(f.edge, 0, 0, cw, ch);
    g.restore();
    const lift = Math.sin(clamp(f.t, 0, 1) * Math.PI);
    sheet.el.style.transform = `rotate(${sheet.el._rot}deg) rotateX(${(lift * 7).toFixed(2)}deg) translateZ(${(lift * 14).toFixed(1)}px)`;
    if (!still.matches) {
      const sc = sheet.bx.w / 900 + 0.5;
      for (let k = 0; k < 14 && glow.length; k++) {
        const i = glow[Math.floor(Math.random() * glow.length)];
        const [x, y] = toScreen(sheet, (i % GW) + 0.5, Math.floor(i / GW) + 0.5, GH);
        if (k < 6) tongues.push({ x, y, life: 0, max: rand(0.25, 0.6), h: rand(22, 60) * sc, w: rand(7, 16) });
        embers.push({ x, y, vx: rand(-40, 40), vy: rand(-170, -60), life: 0, max: rand(0.6, 1.8), s: rand(1, 3.2) });
        if (k < 2) smoke.push({ x, y, vx: rand(-15, 15), vy: rand(-60, -30), life: 0, max: rand(1.5, 3.2), r: rand(20, 60) });
        if (k < 2) ash.push({ x, y, vx: rand(-30, 30), vy: rand(-80, -20), life: 0, max: rand(2, 4), s: rand(3, 8), rot: rand(0, 6), vr: rand(-4, 4) });
      }
    }
    if (f.t >= 1) { sheet.el.remove(); fire = null; }
  }

  // a line on the desk: the old sheet is passed on or burnt, the new one is written
  async function deskLine(line, alive, burnIt) {
    const next = await makeSheet(line);
    if (!alive()) { next.el.remove(); return; }
    cur = null;
    chalk.style.opacity = 0;
    if (front) {
      if (burnIt) {
        dpersp.insertBefore(next.el, front.el);
        bake(front);
        startFire(front, !!line.isChorus);
      } else passIn(next, passAway(front));
    } else anim(next.el, [{ opacity: 0, transform: `rotate(${next.el._rot}deg) translateY(6%)` }, { opacity: 1, transform: `rotate(${next.el._rot}deg)` }], { duration: still.matches ? 1 : 600, easing: 'ease-out' });
    front = next;
    desk.style.setProperty('--px', ((next.bx.x + next.bx.w / 2) / W) * 100 + '%');
    if (said >= 0) light(said);
  }
  function light(i) {
    if (!front?.lyr) return;
    front.lyr.light(i);
    const sp = front.lyr.spans[Math.min(i, front.lyr.spans.length - 1)];
    if (!sp || !front.txt) return;
    // the biro follows the writing
    const r = sp.getBoundingClientRect(), d = dshot.getBoundingClientRect(), k = scale();
    pen.style.left = (r.right - d.left) / k + 'px';
    pen.style.top = (r.bottom - d.top) / k - r.height * 0.15 / k + 'px';
    pen.style.opacity = i >= front.lyr.spans.length - 1 || fire ? 0 : 1;
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    if (!line.isGap) topic.classList.add('gone');
    if (line.isGap) {
      cur = null;
      chalk.style.opacity = 0; pen.style.opacity = 0;
      gapSeam = true;
      if (mode === 'desk') {
        if (!still.matches) for (let i = 0; i < 30; i++) embers.push({ x: rand(W), y: H + 10, vx: rand(-20, 20), vy: rand(-110, -40), life: 0, max: rand(3, 6), s: rand(1, 3) });
        return;
      }
      const live = lines.filter((x) => x.isConnected && !x.classList.contains('gone'));
      if (live.length > 1) erase(live.slice(0, -1));
      const BW = board.clientWidth, BH = board.clientHeight;
      const d = 'M0 10 L100 10 M0 30 L100 30 M0 50 L100 50 M0 70 L100 70 M0 90 L100 90 M20 80 Q 16 95 24 92 M24 92 L24 40 M60 60 Q 56 75 64 72 M64 72 L64 20 L80 26';
      const w = BW * 0.4;
      const p = spot(BW, BH, w, BH * 0.2);
      const s = drawPath(d, { x: p.x, y: p.y, w, h: BH * 0.18 }, WHITE, 1600);
      s.classList.add('ln');
      lines.push(s);
      frameOn(W / 2, H / 2, 1);
      return;
    }
    const chorus = !!line.isChorus;
    const turned = lastChorus !== null && chorus !== lastChorus;
    lastChorus = chorus;
    const loud = Object.values(line.kw || {}).some((k) => LOUD.has(k));
    let target = mode;
    if (chorus) target = 'board';
    else if (turned || gapSeam || inMode >= stay) target = mode === 'board' ? 'desk' : chance(0.75) ? 'board' : 'desk';
    gapSeam = false;
    if (target === 'board' && mode === 'desk') {
      // leaving the desks: into the chorus the page goes up in flames first
      if (chorus && front && !moving) {
        bake(front);
        startFire(front, true);
        front = null;
        pen.style.opacity = 0;
        await wait(0.7);
        if (!alive()) return;
      }
      await goto('board', alive);
      if (!alive()) return;
    } else if (target === 'desk' && mode === 'board') {
      chalk.style.opacity = 0;
      cur = null;
      await goto('desk', alive);
      if (!alive()) return;
    }
    inMode++;
    if (mode === 'board') {
      if (chorus && loud && !still.matches) for (let i = 0; i < 24; i++) embers.push({ x: rand(W), y: H + 10, vx: rand(-30, 30), vy: rand(-200, -90), life: 0, max: rand(1.5, 3.5), s: rand(1, 3) });
      await write(line, alive);
    } else {
      await deskLine(line, alive, loud || chance(0.28));
    }
  }

  const clearAll = () => {
    board.querySelectorAll('.ln, .doodle, .smear').forEach((g) => g.remove());
    dpersp.querySelectorAll('.sheet').forEach((s) => s.remove());
    lines = []; cur = null; front = null; fire = null; embers = []; smoke = []; ash = []; tongues = []; heat = 0;
    chalk.style.opacity = 0; pen.style.opacity = 0;
  };

  return {
    meta: 'none',
    onTrack(tr) { clearAll(); qn = randi(1, 4); setTopic(tr || ctx.track); },
    onLine,
    onWord({ index, line }) {
      said = index;
      if (mode === 'desk') { light(index); return; }
      const next = line?.wordTimes?.[index + 1], now = line?.wordTimes?.[index];
      reveal(index, next && now ? (next - now) * 0.8 : 300);
    },
    onBeat(b) {
      if (!fire || b.bar !== 0 || still.matches) return;
      const [x, y] = toScreen(fire.sheet, GW / 2, fire.GH, fire.GH);
      for (let i = 0; i < 10; i++) embers.push({ x: x + rand(-W * 0.2, W * 0.2), y: y - rand(0, H * 0.3), vx: rand(-30, 30), vy: rand(-220, -120), life: 0, max: rand(0.5, 1.2), s: rand(1, 2.5) });
    },
    onPause(p) {
      paused = p;
      root.getAnimations({ subtree: true }).forEach((a) => (p ? a.pause() : a.play()));
    },
    onTick({ dt }) {
      t += dt;
      for (let i = waits.length - 1; i >= 0; i--) if (t >= waits[i].at) { const w = waits.splice(i, 1)[0]; w.r(); }
      hands[0].style.transform = `translateX(-50%) rotate(${(t * 0.5) % 360}deg)`;
      hands[1].style.transform = `translateX(-50%) rotate(${(t * 6) % 360}deg)`;
      // the lamp sways a touch on its cord, and its light swings with it
      const sway = still.matches ? 0 : Math.sin(t * 0.7) * 2.2;
      pendant.style.transform = `rotate(${sway.toFixed(2)}deg)`;
      cone.style.setProperty('--lx', 50 - sway * 2.5 + '%');
      if (fire && dt > 0) burnStep(dt);
      // after a fire, embers keep drifting up through the room for a while
      heat = Math.max(0, heat - dt / 14);
      if (heat > 0 && dt > 0 && !still.matches && Math.random() < heat * 0.5) embers.push({ x: rand(W), y: H + 6, vx: rand(-25, 25), vy: rand(-90, -40), life: 0, max: rand(3, 6), s: rand(0.8, 2.2) });
      const g = fx.g;
      g.clearRect(0, 0, fx.w, fx.h);
      if (!dt && paused) { drawParticles(g, 0); return; }
      drawParticles(g, dt);
    },
    onReset() { clearAll(); },
    destroy() { seq.cancel(); ro.disconnect(); fx.destroy(); waits.length = 0; },
  };

  function drawParticles(g, dt) {
    for (const s of smoke) {
      s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += 22 * dt;
      const a = Math.sin((s.life / s.max) * Math.PI) * 0.13;
      const gr = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      gr.addColorStop(0, `rgba(80,72,64,${a})`); gr.addColorStop(1, 'rgba(80,72,64,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
    }
    smoke = smoke.filter((s) => s.life < s.max);
    for (const a of ash) {
      a.life += dt; a.vy += 25 * dt; a.vx += rand(-40, 40) * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vr * dt;
      const k = 1 - a.life / a.max;
      g.save(); g.translate(a.x, a.y); g.rotate(a.rot); g.scale(1, Math.abs(Math.sin(a.rot * 1.3)) * 0.8 + 0.2);
      g.fillStyle = `rgba(40,36,32,${clamp(k, 0, 1) * 0.8})`;
      g.fillRect(-a.s / 2, -a.s / 2, a.s, a.s * 0.7);
      g.restore();
    }
    ash = ash.filter((a) => a.life < a.max && a.y < H + 20);
    for (const f of tongues) {
      f.life += dt;
      const k = Math.min(1, f.life / f.max), hh = Math.max(0.1, f.h * Math.sin(k * Math.PI));
      const gr = g.createRadialGradient(f.x, f.y - hh * 0.3, 0, f.x, f.y - hh * 0.3, hh);
      gr.addColorStop(0, `rgba(255,230,150,${0.55 * (1 - k)})`); gr.addColorStop(0.4, `rgba(255,140,40,${0.4 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,60,10,0)');
      g.fillStyle = gr;
      g.beginPath(); g.ellipse(f.x, f.y - hh * 0.4, f.w, hh, 0, 0, Math.PI * 2); g.fill();
    }
    tongues = tongues.filter((f) => f.life < f.max);
    for (const e of embers) {
      e.life += dt; e.vx += rand(-60, 60) * dt; e.x += e.vx * dt; e.y += e.vy * dt;
      const k = 1 - e.life / e.max;
      g.fillStyle = `rgba(255,${Math.round(120 + 100 * k)},40,${clamp(k, 0, 1)})`;
      g.beginPath(); g.arc(e.x, e.y, e.s * (0.5 + k * 0.5), 0, Math.PI * 2); g.fill();
    }
    embers = embers.filter((e) => e.life < e.max);
  }
}
