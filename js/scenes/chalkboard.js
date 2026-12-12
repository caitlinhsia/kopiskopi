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
// the room. Elsewhere in the room: the back wall, where lines are pinned
// up on the noticeboard (next to the timetable), slipped through a locker
// vent as a folded note, or written in marker on the window at dusk with the
// playground outside; and the teacher's desk, where each line is an answer on
// a test that the red pen ticks, comments on and scores. Sometimes the
// projector screen comes down over the board and the line is written on an
// overhead transparency. The bell rings at the song's seams, paper aeroplanes
// fly across, and pages carry margin doodles. The camera changes place at
// the song's seams.
import { el, css, anim, out, rand, randi, pick, chance, sequencer, fitRows, fontReady, useFonts, clamp, svg, canvas, lyric } from './lib.js';
import { nextTreat, treatOpts, dress, tear } from './papertext.js';

const HANDS = [
  { fam: "'Caveat'", w: 700, lh: 1.05 },
  { fam: "'Kalam'", w: 400, lh: 1.15 },
  { fam: "'Gochi Hand'", w: 400, lh: 1.1 },
  { fam: "'Schoolbell'", w: 400, lh: 1.15 },
  { fam: "'Rock Salt'", w: 400, lh: 1.45, scale: 0.72 },
  { fam: "'Indie Flower'", w: 400, lh: 1.15 },
  { fam: "'Architects Daughter'", w: 400, lh: 1.2 },
];
const CAPS = [{ fam: "'Cabin Sketch'", w: 700, lh: 1.05 }, { fam: "'Rock Salt'", w: 400, lh: 1.4, scale: 0.7 }, { fam: "'Fredericka the Great'", w: 400, lh: 1.1 }];
const BIG = { fam: "'Cabin Sketch'", w: 700, lh: 1.05 };
const PENS = [
  { fam: "'Caveat'", w: 700, lh: 1.15 },
  { fam: "'Kalam'", w: 400, lh: 1.25 },
  { fam: "'Patrick Hand'", w: 400, lh: 1.2 },
  { fam: "'Special Elite'", w: 400, lh: 1.3 },
  { fam: "'Courier Prime'", w: 700, lh: 1.25 },
  { fam: "'Nanum Pen Script'", w: 400, lh: 1.0, max: 1.3 },
  { fam: "'Indie Flower'", w: 400, lh: 1.2 },
  { fam: "'Reenie Beanie'", w: 400, lh: 1.0, max: 1.3 },
];
const INKS = [['#1b2a6b', '#b3261e'], ['#2b2b33', '#1b4fd1'], ['#14233a', '#c2410c'], ['#3a3a3a', '#b3261e'], ['#6b1d1d', '#1b2a6b']];
const COLORS = ['#ffb3c7', '#fff3a0', '#a6ecff', '#c9f5a2', '#ffc98f'];
const WHITE = '#f1f1e8';
const LOUD = new Set(['fire', 'shake', 'break']);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const MARKS = ['well done!', 'see me', 'spelling?', 'lovely!', 'more detail', 'nice!', '+1', 'good', 'hmm?', 'neat work', 'show working', 'A+', 'yes!', 'exactly'];
const PROMPTS = ['Complete the line:', 'Finish the lyric. (2 marks)', 'Write the next line from memory:', 'In your own words:', 'What did the singer say?', 'Quote the verse:', 'Fill in the blank:', 'Translate into English:'];
const TESTS = ['END OF TERM TEST', 'SPELLING TEST', 'POP QUIZ', 'MUSIC — PAPER 2', 'ENGLISH COMPREHENSION', 'MOCK EXAM'];
const NOTICES = [['NOTICE', '#c1121f'], ['LOST', '#1b4fd1'], ['REMINDER', '#2b7a3b'], ['TIMETABLE CHANGE', '#c2410c'], ['CLUB MEETS', '#7b2cbf'], ['PLEASE READ', '#c1121f'], ['WANTED', '#14233a']];
const PAPERS = ['#fffdf3', '#fff3a8', '#ffd6e0', '#d9f0ff', '#e3f7d2'];
const MARKERS = [
  { fam: "'Permanent Marker'", w: 400, lh: 1.15 },
  { fam: "'Kalam'", w: 700, lh: 1.15 },
  { fam: "'Architects Daughter'", w: 400, lh: 1.25 },
  { fam: "'Gochi Hand'", w: 400, lh: 1.1 },
  { fam: "'Indie Flower'", w: 400, lh: 1.2 },
];
const OHP_INKS = ['#1b3a9a', '#b3261e', '#1d6b3a', '#222', '#6a1b9a'];
const SIGNS = ['— S x', 'from J', '— you know who', 'xo', 'M ♥', 'reply!!', '— K'];
const PLANE = '<svg viewBox="0 0 100 50"><path d="M2 24 L98 4 L40 30 Z" fill="#fbfaf4"/><path d="M98 4 L40 30 L46 44 Z" fill="#e1dac6"/><path d="M40 30 L2 24 L28 34 Z" fill="#d2cab4"/><path d="M98 4 L40 30" stroke="#b1a88f" stroke-width="1"/></svg>';
function yardSVG() {
  let fence = '';
  for (let x = 4; x < 400; x += 9) fence += `M${x} 172 V158 `;
  const stars = Array.from({ length: 12 }, () => `<circle cx="${rand(0, 400).toFixed(0)}" cy="${rand(0, 40).toFixed(0)}" r="${rand(0.6, 1.4).toFixed(1)}" fill="#fff" opacity="${rand(0.4, 0.9).toFixed(2)}"/>`).join('');
  return `${stars}<circle cx="306" cy="122" r="24" fill="#ffd28a" opacity=".85"/>
<path d="M0 150 Q 80 118 170 140 T 400 126 V200 H0Z" fill="#5a3256" opacity=".75"/>
<path d="M60 70 q6 -6 12 0 q6 -6 12 0 M100 52 q4 -4 8 0 q4 -4 8 0" stroke="#2a1530" stroke-width="1.6" fill="none"/>
<g fill="#24172c"><circle cx="34" cy="136" r="17"/><circle cx="54" cy="128" r="22"/><rect x="47" y="138" width="6" height="30"/><circle cx="364" cy="132" r="19"/><circle cx="380" cy="140" r="14"/><rect x="364" y="140" width="6" height="30"/></g>
<rect x="0" y="166" width="400" height="34" fill="#22162a"/>
<g stroke="#1a1020" stroke-width="3.2" fill="none" stroke-linecap="round">
<path d="M104 168 L116 104 L128 168 M196 168 L208 104 L220 168 M112 104 L212 104"/>
<path d="M242 168 V126 H284 V168 M242 146 H284 M263 126 V168 M284 126 L326 168"/>
<path d="M186 105 V144"/><path d="M200 105 V144"/><path d="M182 145 H204" stroke-width="4"/>
<g class="sw"><path d="M140 105 V146"/><path d="M156 105 V146"/><path d="M136 147 H160" stroke-width="4"/></g>
<path d="${fence}" stroke-width="1.6"/><path d="M0 160 H400 M0 169 H400" stroke-width="1.6"/></g>`;
}
// small pen doodles for the margins of a page
const DOODLES = [
  (g, x, y, s) => { g.beginPath(); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); },
  (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.8); g.bezierCurveTo(x - s * 1.3, y - s * 0.1, x - s * 0.5, y - s * 1.1, x, y - s * 0.3); g.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s * 1.3, y - s * 0.1, x, y + s * 0.8); g.stroke(); },
  (g, x, y, s) => { g.beginPath(); for (let a = 0; a < Math.PI * 6; a += 0.2) { const r = (a / (Math.PI * 6)) * s; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); },
  (g, x, y, s) => { const d = s * 0.45; g.strokeRect(x - s * 0.6, y - s * 0.3, s, s); g.strokeRect(x - s * 0.6 + d, y - s * 0.3 - d, s, s); g.beginPath(); [[0, 0], [s, 0], [0, s], [s, s]].forEach(([a, b]) => { g.moveTo(x - s * 0.6 + a, y - s * 0.3 + b); g.lineTo(x - s * 0.6 + a + d, y - s * 0.3 + b - d); }); g.stroke(); },
  (g, x, y, s) => { g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.moveTo(x + s * 0.55, y + s * 0.15); g.arc(x, y + s * 0.15, s * 0.55, 0, Math.PI); g.moveTo(x - s * 0.3, y - s * 0.3); g.lineTo(x - s * 0.3, y - s * 0.15); g.moveTo(x + s * 0.3, y - s * 0.3); g.lineTo(x + s * 0.3, y - s * 0.15); g.stroke(); },
  (g, x, y, s) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5; g.moveTo(x + Math.cos(a) * s * 0.55 + s * 0.35, y + Math.sin(a) * s * 0.55); g.arc(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.35, 0, Math.PI * 2); } g.stroke(); g.beginPath(); g.moveTo(x, y + s * 0.4); g.lineTo(x, y + s * 1.6); g.stroke(); },
  (g, x, y, s) => { g.beginPath(); g.ellipse(x - s * 0.35, y + s * 0.6, s * 0.3, s * 0.22, -0.4, 0, Math.PI * 2); g.moveTo(x - s * 0.06, y + s * 0.55); g.lineTo(x - s * 0.06, y - s * 0.8); g.quadraticCurveTo(x + s * 0.5, y - s * 0.5, x + s * 0.4, y - s * 0.05); g.stroke(); },
  (g, x, y, s) => { g.beginPath(); g.moveTo(x + s * 0.2, y - s); g.lineTo(x - s * 0.4, y + s * 0.1); g.lineTo(x + s * 0.2, y + s * 0.1); g.lineTo(x - s * 0.2, y + s); g.stroke(); },
];

css('chalkboard', `
.sc-chalkboard { background: #191612; overflow: hidden; }
.sc-chalkboard .cam { position: absolute; inset: 0; overflow: hidden; perspective: 1600px; }
.sc-chalkboard .zoom { position: absolute; inset: 0; transform-origin: 0 0; transition: transform 1.6s cubic-bezier(.45,0,.25,1); }
.sc-chalkboard .world { position: absolute; left: 0; top: 0; width: 100%; height: 400%; transform-style: preserve-3d; }
.sc-chalkboard .shot { position: absolute; left: 0; width: 100%; height: 25%; overflow: hidden; }
.sc-chalkboard .bshot { top: 0; }
.sc-chalkboard .dshot { top: 25%; }
.sc-chalkboard .rshot { top: 50%; }
.sc-chalkboard .tshot { top: 75%; }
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
.sc-chalkboard .lampcone { position: absolute; inset: -10%; pointer-events: none; z-index: 6; will-change: transform;
  background: radial-gradient(ellipse 48% 62% at 50% 0%, rgba(255,214,150,.12), rgba(255,214,150,.05) 55%, transparent 75%); }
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
/* the whole line is up from the start as faint ghost chalk, so a sung line is never missing; each word is chalked over it as it's sung */
.sc-chalkboard .ln .lw.wait { clip-path: none; opacity: .24; transform: none; }
.sc-chalkboard .ln .lw.on { animation: cb-wipe var(--wd, .35s) linear both; }
.sc-chalkboard .lw.inst { animation: none !important; transition: none !important; clip-path: none !important; }
@keyframes cb-wipe { from { clip-path: inset(-20% 100% -20% -10%); } to { clip-path: inset(-20% -25% -20% -10%); } }
.sc-chalkboard .ln.caps { text-transform: uppercase; letter-spacing: .04em; }
.sc-chalkboard .ln .tag { position: absolute; left: 0; bottom: 100%; font: 400 .42em/1 'Kalam', cursive; color: var(--c, ${WHITE}); opacity: .85; white-space: nowrap; filter: url(#chalk-rough); text-transform: none; letter-spacing: 0; }
.sc-chalkboard .ln .therefore { position: absolute; right: 100%; top: 0; margin-right: .2em; font: 700 1em/1 'Cabin Sketch', cursive; color: var(--c, ${WHITE}); filter: url(#chalk-rough); }
.sc-chalkboard .ln.gone { opacity: .06; transition: opacity .5s; }
.sc-chalkboard svg.doodle.gone { opacity: .06; transition: opacity .5s; }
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
@keyframes kk-cl-ink { from { opacity: .3; } to { opacity: 1; } }
.sc-chalkboard .txt.chorus .lw:not(.wait) { text-shadow: 0 0 .25em rgba(255,110,30,.5); }
.sc-chalkboard .pen { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 5; opacity: 0; pointer-events: none; transition: opacity .25s, left .2s cubic-bezier(.4,0,.2,1), top .2s cubic-bezier(.4,0,.2,1); }
.sc-chalkboard .pen::before { content: ''; position: absolute; left: -.5vmin; bottom: 0; width: 1.4vmin; height: 15vmin; border-radius: .7vmin .7vmin .2vmin .2vmin;
  background: linear-gradient(90deg, #1b3a8a, #3c63c9 45%, #142b66); transform: rotate(32deg); transform-origin: 50% 100%; box-shadow: 1.4vmin 1.8vmin 1.4vmin rgba(0,0,0,.4); clip-path: polygon(30% 100%, 70% 100%, 100% 92%, 100% 0, 0 0, 0 92%); }
/* ---- the back of the room: a window at dusk, the noticeboard, lockers ---- */
.sc-chalkboard .rwall { position: absolute; inset: 0;
  background: radial-gradient(ellipse 55% 50% at 28% 30%, rgba(255,150,90,.2), transparent 70%), linear-gradient(#45504f, #353f3e 70%, #283030); }
.sc-chalkboard .rwall::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 9%; background: linear-gradient(#4a3624, #2e2116); box-shadow: 0 -3px 0 #22180f; }
.sc-chalkboard .win { position: absolute; overflow: hidden; border: 1.3vmin solid #d9d2c0; border-radius: 3px;
  box-shadow: 0 1.5vmin 3vmin rgba(0,0,0,.5), inset 0 0 3vmin rgba(0,0,0,.35);
  background: linear-gradient(#1f1b45 0%, #4b2f63 30%, #a34d6a 56%, #e9805a 76%, #f9b96b 90%, #ffd9a0); }
.sc-chalkboard .win svg.yard { position: absolute; left: 0; bottom: 0; width: 100%; height: 70%; }
.sc-chalkboard .win .mull { position: absolute; background: #d9d2c0; box-shadow: 0 0 .6vmin rgba(0,0,0,.4); z-index: 2; }
.sc-chalkboard .win .mull.v { left: 50%; top: 0; bottom: 0; width: .9vmin; translate: -50% 0; }
.sc-chalkboard .win .mull.h { top: 40%; left: 0; right: 0; height: .9vmin; }
.sc-chalkboard .win::after { content: ''; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: linear-gradient(115deg, transparent 28%, rgba(255,255,255,.09) 36%, transparent 44%, transparent 60%, rgba(255,255,255,.05) 64%, transparent 68%); }
.sc-chalkboard .sill { position: absolute; height: 2.4vmin; background: linear-gradient(#e6dfcc, #b9b09a); border-radius: 2px; box-shadow: 0 1.2vmin 1.6vmin rgba(0,0,0,.45); }
.sc-chalkboard .cork { position: absolute; border: 1.1vmin solid #7a5534; border-radius: 3px; box-shadow: 0 1.4vmin 2.4vmin rgba(0,0,0,.45);
  background: radial-gradient(rgba(70,40,10,.18) 1px, transparent 1.6px) 0 0 / 5px 5px, radial-gradient(rgba(255,230,190,.12) 1px, transparent 1.6px) 2px 3px / 7px 7px, #b98a55; }
.sc-chalkboard .tt { position: absolute; display: grid; grid-template-columns: .7fr repeat(5, 1fr); background: #fbfaf2; padding: .5vmin; gap: 1px; rotate: -1.5deg; box-shadow: .3vmin .8vmin 1vmin rgba(0,0,0,.35); font: 700 1.25vmin/1 'Courier Prime', monospace; color: #333; }
.sc-chalkboard .tt > * { background: #fff; display: grid; place-items: center; outline: 1px solid rgba(0,0,0,.15); overflow: hidden; white-space: nowrap; }
.sc-chalkboard .tt .hd { background: #1f3b5c; color: #fff; }
.sc-chalkboard .tt .hot { background: #ffe066; }
.sc-chalkboard .tt .cap { grid-column: 1 / -1; background: none; outline: none; font-size: 1.5vmin; letter-spacing: .1em; padding: .3vmin 0; }
.sc-chalkboard .flyer { position: absolute; padding: .8vmin 1vmin; font: 400 1.7vmin/1.15 'Patrick Hand', cursive; color: #222; box-shadow: .3vmin .8vmin 1vmin rgba(0,0,0,.35); }
.sc-chalkboard .pin { position: absolute; width: 1.7vmin; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; z-index: 3;
  background: radial-gradient(circle at 35% 35%, #ff9a9a, #c1121f 60%, #6d0a12); box-shadow: .25vmin .5vmin .4vmin rgba(0,0,0,.5); }
.sc-chalkboard .lockers { position: absolute; display: flex; gap: .5vmin; }
.sc-chalkboard .locker { flex: 1; position: relative; border-radius: 3px; background: linear-gradient(90deg, #2c5a78, #3f7a9f 40%, #2a5470);
  box-shadow: inset 0 0 0 .3vmin rgba(0,0,0,.25), 0 1vmin 2vmin rgba(0,0,0,.4); }
.sc-chalkboard .locker:nth-child(2) { background: linear-gradient(90deg, #7a2f2f, #a04242 40%, #702a2a); }
.sc-chalkboard .locker .vent { position: absolute; left: 18%; right: 18%; top: 6%; height: 12%; background: repeating-linear-gradient(#10222f 0 .5vmin, transparent .5vmin 1.3vmin); }
.sc-chalkboard .locker .num { position: absolute; left: 50%; top: 22%; translate: -50% 0; font: 700 1.7vmin/1 'Courier Prime', monospace; color: #eef2f5; background: rgba(0,0,0,.35); padding: .3vmin .6vmin; border-radius: 2px; }
.sc-chalkboard .locker .handle { position: absolute; right: 13%; top: 44%; width: 1vmin; height: 7vmin; background: linear-gradient(90deg, #8a9398, #e4e8ea, #8a9398); border-radius: .5vmin; }
.sc-chalkboard .locker .stk { position: absolute; left: 20%; top: 62%; width: 5vmin; height: 5vmin; border-radius: 50%; background: #ffd23f; display: grid; place-items: center; font: 700 2.6vmin/1 'Gochi Hand', cursive; color: #333; rotate: -12deg; box-shadow: 0 .3vmin .4vmin rgba(0,0,0,.35); }
.sc-chalkboard .globe { position: absolute; z-index: 2; }
.sc-chalkboard .globe .ball { position: relative; width: 100%; aspect-ratio: 1; border-radius: 50%; background-color: #3b7fb8; background-repeat: repeat-x; background-size: 200% 100%;
  background-image: radial-gradient(ellipse 9% 22% at 12% 34%, #79b35a 60%, transparent 63%), radial-gradient(ellipse 6% 24% at 24% 64%, #86bd63 60%, transparent 63%), radial-gradient(ellipse 13% 13% at 55% 30%, #8bbf63 60%, transparent 63%), radial-gradient(ellipse 7% 18% at 60% 60%, #c9b46a 60%, transparent 63%), radial-gradient(ellipse 12% 9% at 82% 36%, #79b35a 60%, transparent 63%), radial-gradient(ellipse 5% 5% at 90% 72%, #c9b46a 60%, transparent 63%);
  box-shadow: inset -1.6vmin -1.2vmin 2.4vmin rgba(0,0,0,.55), inset .8vmin .8vmin 1.6vmin rgba(255,255,255,.28); }
.sc-chalkboard .globe .arc { position: absolute; left: -9%; top: -9%; width: 118%; aspect-ratio: 1; border-radius: 50%; border: .5vmin solid #c7a54a; border-left-color: transparent; border-bottom-color: transparent; rotate: 20deg; }
.sc-chalkboard .globe .stand { position: absolute; left: 50%; top: 100%; width: 1vmin; height: 2.4vmin; translate: -50% 0; background: #9c7f32; }
.sc-chalkboard .globe .stand::after { content: ''; position: absolute; left: 50%; bottom: -1vmin; width: 7vmin; height: 1.2vmin; translate: -50% 0; border-radius: 50%; background: #5e4a1c; }
.sc-chalkboard .bell { position: absolute; width: 5.5vmin; height: 5.5vmin; z-index: 3; transform-origin: 50% 20%; }
.sc-chalkboard .bell::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff1b3, #d9a520 45%, #8a6210); box-shadow: 0 .8vmin 1.2vmin rgba(0,0,0,.45); }
.sc-chalkboard .bell::after { content: ''; position: absolute; left: 50%; top: 50%; width: 1.2vmin; height: 1.2vmin; translate: -50% -50%; border-radius: 50%; background: #3a2a08; }
.sc-chalkboard .rwave { position: absolute; width: 5.5vmin; height: 5.5vmin; border-radius: 50%; border: .4vmin solid rgba(255,226,160,.85); border-top-color: transparent; border-bottom-color: transparent; pointer-events: none; z-index: 3; }
/* the cards in the back of the room */
.sc-chalkboard .notice { position: absolute; z-index: 4; box-shadow: 0 1.2vmin 1.8vmin rgba(0,0,0,.45); }
.sc-chalkboard .notice .hd { position: absolute; left: 6%; right: 6%; top: 5%; text-align: center; font: 400 1em/1.1 'Permanent Marker', cursive; letter-spacing: .06em; border-bottom: .3vmin dashed rgba(0,0,0,.25); padding-bottom: .3em; }
.sc-chalkboard .notice .ft { position: absolute; right: 6%; bottom: 4%; font: 400 .7em/1 'Patrick Hand', cursive; color: rgba(0,0,0,.5); }
.sc-chalkboard .ctxt { position: absolute; --ghost: .14; --gblur: 1px; color: var(--ink, #222); }
.sc-chalkboard .ctxt .lw.wait { transform: none; }
.sc-chalkboard .ctxt .lw:not(.wait) { animation: kk-cl-ink .45s ease-out; }
.sc-chalkboard .slip { position: absolute; z-index: 5; width: 4vmin; height: 2.4vmin; background: linear-gradient(90deg, #fffbe8 48%, #e8e0c4 52%); box-shadow: .2vmin .5vmin .6vmin rgba(0,0,0,.4); }
.sc-chalkboard .lnote { position: absolute; z-index: 4; transform-origin: 50% 0; box-shadow: 0 1.4vmin 2vmin rgba(0,0,0,.45);
  background: linear-gradient(90deg, transparent 49.6%, rgba(0,0,0,.08) 50%, transparent 50.4%), linear-gradient(transparent 32.9%, rgba(0,0,0,.08) 33.3%, transparent 33.7%, transparent 66.3%, rgba(0,0,0,.08) 66.7%, transparent 67.1%), repeating-linear-gradient(transparent 0 2.6vmin, rgba(60,90,150,.18) 2.6vmin calc(2.6vmin + 1px)), #fffbe8; }
.sc-chalkboard .lnote .from { position: absolute; right: 7%; bottom: 5%; font: 400 1em/1 'Nanum Pen Script', cursive; color: #b3261e; }
.sc-chalkboard .wtxt { position: absolute; z-index: 4; --ghost: 1; color: #fbf7ee; text-shadow: 0 0 .05em rgba(255,255,255,.6), 0 .04em .12em rgba(30,10,40,.6); }
.sc-chalkboard .wtxt .lw.wait { clip-path: inset(-20% 100% -20% -10%); opacity: 1; transform: none; }
.sc-chalkboard .wtxt .lw { clip-path: inset(-20% -25% -20% -10%); transition: clip-path .35s linear; }
/* ---- the teacher's desk ---- */
.sc-chalkboard .tdesk { position: absolute; inset: 0; background: radial-gradient(ellipse 60% 60% at 50% 45%, rgba(255,200,130,.3), transparent 72%), repeating-linear-gradient(91deg, rgba(0,0,0,.14) 0 2px, transparent 2px 13px), linear-gradient(170deg, #5a3a22, #3e2816 70%, #26180d); }
.sc-chalkboard .tdesk::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 90% 85% at 50% 50%, transparent 50%, rgba(0,0,0,.6)); pointer-events: none; }
.sc-chalkboard .blotter { position: absolute; border-radius: .6vmin; background: radial-gradient(ellipse at 40% 40%, #2f5a45, #1d3a2c); box-shadow: inset 0 0 0 .8vmin #6b2a1c, 0 1vmin 2vmin rgba(0,0,0,.4); }
.sc-chalkboard .apple { position: absolute; width: 8vmin; height: 7.4vmin; border-radius: 48% 48% 50% 50%; background: radial-gradient(circle at 34% 30%, #ff8f8f, #d32222 45%, #7d0f0f); box-shadow: .8vmin 1.4vmin 1.6vmin rgba(0,0,0,.5); }
.sc-chalkboard .apple::before { content: ''; position: absolute; left: 48%; top: -1.4vmin; width: .6vmin; height: 2vmin; background: #4a2e14; rotate: 12deg; border-radius: .3vmin; }
.sc-chalkboard .apple::after { content: ''; position: absolute; left: 54%; top: -1.6vmin; width: 3vmin; height: 1.5vmin; background: #4f9a3a; border-radius: 0 100% 0 100%; rotate: -14deg; }
.sc-chalkboard .mug { position: absolute; width: 10vmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #3b2210 52%, #f2efe6 54% 70%, #cfc9bb 74%); box-shadow: 1vmin 1.6vmin 2vmin rgba(0,0,0,.5); }
.sc-chalkboard .mug::after { content: ''; position: absolute; right: -2.6vmin; top: 36%; width: 3.4vmin; height: 2.8vmin; border: 1vmin solid #e8e4d8; border-left: none; border-radius: 0 50% 50% 0; }
.sc-chalkboard .pile { position: absolute; background: #f3efe2; box-shadow: .4vmin .4vmin 0 #e3ddcb, .8vmin .8vmin 0 #d9d2bd, 1.2vmin 1.4vmin 1.6vmin rgba(0,0,0,.45); }
.sc-chalkboard .test { position: absolute; z-index: 2; background: #fbfaf4; box-shadow: 0 1.4vmin 2.2vmin rgba(0,0,0,.5); color: #222; }
.sc-chalkboard .test .th { position: absolute; left: 6%; right: 22%; top: 3%; font: 700 1em/1.25 'Courier Prime', monospace; letter-spacing: .05em; }
.sc-chalkboard .test .th small { display: block; font-weight: 400; letter-spacing: 0; }
.sc-chalkboard .test .th em { font: 700 1.3em/1 'Nanum Pen Script', cursive; color: #1b2a6b; font-style: normal; padding: 0 .3em; }
.sc-chalkboard .test .rule { position: absolute; left: 6%; right: 6%; top: 15%; border-top: .3vmin solid #222; }
.sc-chalkboard .test .score { position: absolute; right: 5%; top: 2.5%; width: 15%; aspect-ratio: 1; border-radius: 50%; border: .35vmin solid #c1121f; color: #c1121f; display: grid; place-items: center; font: 700 1.5em/1 'Caveat', cursive; rotate: -8deg; }
.sc-chalkboard .test .qt { position: absolute; left: 7%; right: 6%; font: 400 1em/1.2 'Courier Prime', monospace; color: #333; }
.sc-chalkboard .test .ctxt { border-bottom: .2vmin dotted rgba(0,0,0,.35); }
.sc-chalkboard .test svg.mk { position: absolute; overflow: visible; pointer-events: none; z-index: 3; }
.sc-chalkboard .test svg.mk path { fill: none; stroke: #c1121f; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.sc-chalkboard .test .cm { position: absolute; z-index: 3; color: #c1121f; font: 700 1em/1 'Caveat', cursive; white-space: nowrap; }
.sc-chalkboard .test .stamp { position: absolute; z-index: 3; left: 50%; top: 50%; padding: .2em .5em; border: .45vmin solid #1b4fd1; color: #1b4fd1; font: 700 1em/1 'Courier Prime', monospace; letter-spacing: .12em; mix-blend-mode: multiply; opacity: .78; }
.sc-chalkboard .pen.red::before { background: linear-gradient(90deg, #8a1010, #d13c3c 45%, #6d0c0c); }
/* ---- the overhead projector ---- */
.sc-chalkboard .screen { position: absolute; left: 4%; right: 4%; top: 0; height: 92%; z-index: 5; transform: translateY(-101%); transition: transform 1s cubic-bezier(.5,0,.2,1);
  background: linear-gradient(90deg, #cfcfc8, #ecece6 18%, #f2f2ec 82%, #cdcdc6); box-shadow: 0 1.2vmin 2vmin rgba(0,0,0,.55); }
.sc-chalkboard .screen.down { transform: none; }
.sc-chalkboard .screen .rod { position: absolute; left: -1%; right: -1%; bottom: -1.2vmin; height: 1.4vmin; border-radius: .7vmin; background: linear-gradient(#555, #222); }
.sc-chalkboard .screen .rod::after { content: ''; position: absolute; left: 50%; top: 100%; width: .5vmin; height: 3vmin; translate: -50% 0; background: #333; border-radius: 0 0 .5vmin .5vmin; }
.sc-chalkboard .proj { position: absolute; left: 9%; right: 9%; top: 7%; bottom: 10%; overflow: hidden; transform: perspective(900px) rotateX(5deg);
  background: radial-gradient(ellipse at 50% 42%, #fffef4, #f5f3de 65%, #e2dfc2); box-shadow: 0 0 5vmin rgba(255,250,215,.75); opacity: 0; transition: opacity .5s .7s; }
.sc-chalkboard .screen.down .proj { opacity: 1; }
.sc-chalkboard .film { position: absolute; inset: 5% 6%; border: 1px solid rgba(70,90,120,.35); background: rgba(190,210,235,.12); }
.sc-chalkboard .film .ctxt { --ghost: 0; }
.sc-chalkboard .film .lw.wait { clip-path: inset(-20% 100% -20% -10%); opacity: 1; transform: none; animation: none; }
.sc-chalkboard .film .lw { clip-path: inset(-20% -25% -20% -10%); transition: clip-path .3s linear; }
.sc-chalkboard .beam { position: absolute; left: 22%; right: 22%; bottom: 0; height: 80%; z-index: 8; pointer-events: none; opacity: 0; transition: opacity .8s; mix-blend-mode: screen;
  clip-path: polygon(44% 100%, 56% 100%, 100% 0, 0 0); background: linear-gradient(to top, rgba(255,250,220,.32), rgba(255,250,220,.05)); }
.sc-chalkboard .ohp { position: absolute; left: 50%; bottom: -2vmin; width: 22vmin; height: 12vmin; translate: -50% 260%; z-index: 9; transition: translate .9s cubic-bezier(.3,0,.2,1);
  background: linear-gradient(#3a3a3e, #1a1a1d); border-radius: 1vmin 1vmin 0 0; box-shadow: 0 -1vmin 2vmin rgba(0,0,0,.5); }
.sc-chalkboard .ohp::before { content: ''; position: absolute; left: 50%; bottom: 100%; width: 1.4vmin; height: 9vmin; translate: -50% 0; background: #2a2a2e; }
.sc-chalkboard .ohp::after { content: ''; position: absolute; left: 50%; bottom: calc(100% + 8vmin); width: 9vmin; height: 4vmin; translate: -50% 0; border-radius: .8vmin; background: linear-gradient(#444, #1d1d20); box-shadow: 0 .6vmin 0 rgba(255,250,220,.5); }
.sc-chalkboard .ohp.on { translate: -50% 0; }
/* ---- a paper aeroplane across the room ---- */
.sc-chalkboard .pplane { position: absolute; left: 0; top: 0; width: 13vmin; z-index: 30; pointer-events: none; filter: drop-shadow(.6vmin 1.6vmin 1vmin rgba(0,0,0,.4)); }
.sc-chalkboard .pplane svg { display: block; width: 100%; }
.sc-chalkboard .pplane b { position: absolute; left: 30%; top: 22%; font: 700 2vmin/1 'Caveat', cursive; color: #1b2a6b; white-space: nowrap; rotate: -12deg; }
.sc-chalkboard canvas.fx { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 20; }
`);

// Collage skin: cut card and paper, flat colour with grain, soft cut-paper
// shadows; no glossy gradients or glows.

// paper grain as a bitmap drawn once: an SVG noise filter is recomputed every
// time a moving or zooming element is redrawn, a bitmap is just scaled
function grainPNG(k) {
  try {
    const c = document.createElement('canvas'); c.width = c.height = 200;
    const g = c.getContext('2d'), d = g.createImageData(200, 200), px = d.data;
    for (let i = 0; i < px.length; i += 4) {
      px[i] = 77; px[i + 1] = 64; px[i + 2] = 51;
      px[i + 3] = Math.round(255 * k * (0.22 + Math.random() * 0.56));
    }
    g.putImageData(d, 0, 0);
    return `url("${c.toDataURL('image/png')}")`;
  } catch { return 'none'; }
}
const PG = grainPNG(.5);
const SIDE = 'linear-gradient(90deg, transparent 84%, rgba(30,20,10,.16) 84%)';
const CUT = 'polygon(.6% 1%, 50% 0, 99.4% .8%, 100% 50%, 99.2% 99.4%, 50% 100%, .4% 99%, 0 50%)';
const TORN = 'polygon(0 2%, 6% 0, 13% 1.6%, 21% .2%, 30% 1.8%, 39% 0, 48% 1.4%, 57% .2%, 66% 1.8%, 75% 0, 84% 1.5%, 92% .3%, 100% 1.6%, 99% 100%, 1% 99%)';
const SH = 'drop-shadow(0 .5vmin .7vmin rgba(15,8,4,.32))';
css('chalkboard-paper', `
.sc-chalkboard .wall { background: #3f3e33; background-image: ${PG}; }
.sc-chalkboard .wall::after, .sc-chalkboard .rwall::after { background: #3a2a1c; background-image: ${PG}; clip-path: polygon(0 6%, 8% 0, 17% 5%, 26% 1%, 38% 6%, 50% 0, 61% 5%, 73% 1%, 85% 6%, 94% 1%, 100% 4%, 100% 100%, 0 100%); }
.sc-chalkboard .clock { background: #ece5d6; background-image: ${PG}; filter: ${SH}; }
.sc-chalkboard .frame { background: #5a3a22; background-image: ${PG}, ${SIDE}; }
.sc-chalkboard .pendant::after { background: #1d1d1a; background-image: ${PG}; }
.sc-chalkboard .tray { background: #5e4128; background-image: ${PG}; }
.sc-chalkboard .eraser { background: linear-gradient(#8a5c30 0 48%, #ddd5c6 48%), ${PG}; background-blend-mode: multiply; box-shadow: none; filter: ${SH}; }
.sc-chalkboard .chalk::before, .sc-chalkboard .bit { background: #f2f0ea; background-image: ${PG}; box-shadow: none; filter: ${SH}; }
.sc-chalkboard .desk { background: #553a23; background-image: ${PG}, repeating-linear-gradient(88deg, rgba(0,0,0,.14) 0 2px, transparent 2px 19px); }
.sc-chalkboard .desk::before { background: #120d09; }
.sc-chalkboard .pencil { background: #f2bf2f; background-image: ${PG}, linear-gradient(transparent 55%, rgba(0,0,0,.14) 55%); box-shadow: none; filter: ${SH}; }
.sc-chalkboard .rubber { background: #ef97a6; background-image: ${PG}; box-shadow: none; filter: ${SH}; clip-path: ${CUT}; }
.sc-chalkboard .ruler { filter: ${SH}; box-shadow: none; }
.sc-chalkboard .rwall { background: #3e4847; background-image: ${PG}; }
.sc-chalkboard .win { background: #3b2f63; background-image: ${PG}, linear-gradient(#2a2452 0 22%, #6b3a6c 22% 44%, #c45d62 44% 64%, #ee8a58 64% 82%, #f9c17a 82%); }
.sc-chalkboard .win::after { display: none; }
.sc-chalkboard .sill { background: #ddd4bf; background-image: ${PG}; box-shadow: none; filter: ${SH}; }
.sc-chalkboard .cork { background-color: #b98a57; background-image: ${PG}, radial-gradient(rgba(70,40,10,.2) 1px, transparent 1.6px); background-size: auto, 5px 5px; }
.sc-chalkboard .tt, .sc-chalkboard .flyer, .sc-chalkboard .notice { background-image: ${PG}; box-shadow: none; filter: ${SH}; }
.sc-chalkboard .flyer { clip-path: ${TORN}; }
.sc-chalkboard .pin { background: #e0262f; background-image: ${PG}; }
.sc-chalkboard .locker { background: #34688a; background-image: ${PG}, ${SIDE}; box-shadow: inset 0 0 0 .3vmin rgba(0,0,0,.25); filter: ${SH}; }
.sc-chalkboard .locker:nth-child(2) { background: #933838; background-image: ${PG}, ${SIDE}; }
.sc-chalkboard .locker .handle { background: #b9c0c4; background-image: ${PG}; }
.sc-chalkboard .slip { background: #fbf6e0; background-image: ${PG}; box-shadow: none; filter: ${SH}; }
.sc-chalkboard .lnote { box-shadow: none; filter: ${SH}; }
.sc-chalkboard .tdesk { background: #553a23; background-image: ${PG}, repeating-linear-gradient(88deg, rgba(0,0,0,.14) 0 2px, transparent 2px 19px); }
.sc-chalkboard .blotter { background: #24493a; background-image: ${PG}; }
.sc-chalkboard .apple { background: #d32d2d; background-image: ${PG}; box-shadow: none; filter: ${SH}; border-radius: 46% 50% 44% 48% / 50% 52% 44% 46%; }
.sc-chalkboard .mug { background: radial-gradient(circle, #3b2210 52%, #f2efe6 54%); box-shadow: none; filter: ${SH}; }
.sc-chalkboard .pile { background-image: ${PG}; box-shadow: .4vmin .4vmin 0 #e3ddcb, .8vmin .8vmin 0 #d9d2bd; filter: ${SH}; }
.sc-chalkboard .test { background-image: ${PG}; box-shadow: none; filter: ${SH}; }
.sc-chalkboard .bell::before { background: #d9a520; background-image: ${PG}; }
.sc-chalkboard .banner { position: absolute; left: 14%; right: 14%; top: 1.2%; height: 6.5%; display: flex; gap: 1.2%; justify-content: center; z-index: 2; pointer-events: none;
  filter: drop-shadow(0 .3vmin .4vmin rgba(0,0,0,.35)); }
.sc-chalkboard .banner b { height: 100%; aspect-ratio: .9; display: grid; place-items: center; background: var(--c); background-image: ${PG}; rotate: var(--r); --core: .35vmin;
  font: 400 3vmin/1 'Alfa Slab One', serif; color: #2a2620; }
@media (max-aspect-ratio: 1/1) { .sc-chalkboard .banner { left: 3%; right: 3%; height: 4.2%; } .sc-chalkboard .banner b { font-size: 2.2vmin; } .sc-chalkboard .banner b:nth-child(n+9) { display: none; } }
.sc-chalkboard .ln.giant .lw { font-size: .62em; vertical-align: middle; }
.sc-chalkboard .ln.giant .lw.giant1 { font-size: 1.85em; font-family: 'Cabin Sketch', cursive; font-weight: 700; }
.sc-chalkboard .ln.tiny .tag { font-size: .7em; opacity: .8; }
.sc-chalkboard .notice .ctxt.pt .lw, .sc-chalkboard .lnote .ctxt.pt .lw { --ghost: 0; }
.sc-chalkboard .sheet .txt.pt-caption .lw, .sc-chalkboard .ctxt.pt-caption .lw { color: #2a2620; }
`);


// a paper treatment adds borders, padding and scraps the first fit didn't
// measure: shrink again until the dressed words sit inside their box
function refit(box) {
  box.classList.add('kk-fitting');
  let s = parseFloat(getComputedStyle(box).fontSize) || 16;
  for (let i = 0; i < 18 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && s > 9; i++) { s *= 0.92; box.style.fontSize = s + 'px'; }
  box.classList.remove('kk-fitting');
}

export default function chalkboard(root, ctx) {
  root.classList.add('sc-chalkboard');
  useFonts('Kalam:wght@400;700', 'Gochi+Hand', 'Schoolbell', 'Cabin+Sketch:wght@700', 'Patrick+Hand', 'Caveat:wght@700', 'Rock+Salt', 'Special+Elite', 'Courier+Prime:wght@400;700', 'Indie+Flower', 'Architects+Daughter', 'Fredericka+the+Great', 'Nanum+Pen+Script', 'Reenie+Beanie', 'Permanent+Marker', 'Alfa+Slab+One');
  const defs = svg('svg', { width: 0, height: 0, style: 'position:absolute' }, root);
  defs.innerHTML = '<filter id="chalk-rough"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/><feComposite in2="SourceGraphic" operator="in"/></filter>';

  const cam = el('div', 'cam', root);
  const zoom = el('div', 'zoom', cam);
  const world = el('div', 'world', zoom);
  const bshot = el('div', 'shot bshot', world);
  const dshot = el('div', 'shot dshot', world);
  const rshot = el('div', 'shot rshot', world);
  const tshot = el('div', 'shot tshot', world);
  const fx = canvas(root, 'fx');

  /* ---------- the board shot ---------- */
  el('div', 'wall', bshot);
  const clock = el('div', 'clock', bshot);
  // an alphabet banner of cut-paper cards along the top of the wall
  const banner = el('div', 'banner', bshot);
  ['Aa', 'Bb', 'Cc', 'Dd', 'Ee', 'Ff', 'Gg', 'Hh', 'Ii', 'Jj', 'Kk'].forEach((t, i) => {
    const b = el('b', null, banner, t);
    b.style.setProperty('--c', ['#ff8fab', '#ffd23f', '#7fd1c7', '#9fc5ff', '#c9f5a2', '#ffb070'][i % 6]);
    b.style.setProperty('--r', rand(-6, 6).toFixed(1) + 'deg');
    tear(b, 'trbl', 2.4);
  });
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
  const bell = el('div', 'bell', bshot);
  const screen = el('div', 'screen', board);
  el('i', 'rod', screen);
  const proj = el('div', 'proj', screen);
  const beam = el('div', 'beam', bshot);
  const ohp = el('div', 'ohp', bshot);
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

  /* ---------- the back of the room ---------- */
  el('div', 'rwall', rshot);
  const win = el('div', 'win', rshot);
  const yard = svg('svg', { class: 'yard', viewBox: '0 0 400 200', preserveAspectRatio: 'xMidYMax slice' }, win);
  yard.innerHTML = yardSVG();
  const swing = yard.querySelector('.sw');
  el('i', 'mull v', win); el('i', 'mull h', win);
  const sill = el('div', 'sill', rshot);
  const globe = el('div', 'globe', rshot);
  const ball = el('div', 'ball', globe);
  el('i', 'arc', globe); el('i', 'stand', globe);
  const cork = el('div', 'cork', rshot);
  const tt = el('div', 'tt', cork);
  el('div', 'cap', tt, 'TIMETABLE — 7B');
  const SUBJ = ['Maths', 'Eng', 'Art', 'Sci', 'PE', 'Hist', 'Geog', 'Drama', 'French', 'Music'];
  ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d) => el('div', 'hd', tt, d));
  const hot = randi(0, 19);
  for (let r = 0; r < 4; r++) { el('div', 'hd', tt, String(r + 1)); for (let c = 0; c < 5; c++) el('div', r * 5 + c === hot ? 'hot' : null, tt, r * 5 + c === hot ? 'Music ♪' : pick(SUBJ)); }
  const flyers = [['Choir — Thurs 3.30 ♪', '#fff3a8', -4], ['LOST: one red jumper', '#d9f0ff', 3], ['Bake sale Fri!', '#ffd6e0', -2]].map(([s, bg, r]) => {
    const f = el('div', 'flyer', cork, s);
    Object.assign(f.style, { background: bg, rotate: r + 'deg' });
    Object.assign(el('i', 'pin', f).style, { left: '50%', top: '6%' });
    return f;
  });
  Object.assign(el('i', 'pin', tt).style, { left: '50%', top: '0' });
  const lockers = el('div', 'lockers', rshot);
  const lockerEls = [0, 1, 2].map((i) => {
    const l = el('div', 'locker', lockers);
    el('i', 'vent', l); el('b', 'num', l, String(randi(10, 99))); el('i', 'handle', l);
    if (i === 1) el('i', 'stk', l, '☺');
    return l;
  });
  const rbell = el('div', 'bell', rshot);
  let globeX = 0, globeSpin = 0.03, rcard = null, rkind = '';

  /* ---------- the teacher's desk ---------- */
  el('div', 'tdesk', tshot);
  const blotter = el('div', 'blotter', tshot);
  const apple = el('div', 'apple', tshot);
  const mug = el('div', 'mug', tshot);
  const pile = el('div', 'pile', tshot);
  const spen = el('div', 'pen', tshot);
  const redpen = el('div', 'pen red', tshot);
  let test = null;

  const seq = sequencer();
  let lines = [], cur = null, said = -1, t = 0, handIdx = 0, qn = randi(1, 4);
  let mode = 'board', inMode = 0, stay = randi(3, 5), lastChorus = null, gapSeam = false, moving = false;
  let front = null, fire = null, embers = [], smoke = [], ash = [], tongues = [], heat = 0, fxClear = false;
  let W = 1, H = 1, paused = false, lastPen = -1, lastPaper = '', liveLyr = null, rang = false;
  const held = new Set();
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
    // the back of the room
    const put = (e, o) => Object.assign(e.style, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? v + '%' : v])));
    if (tall) {
      put(win, { left: 6, top: 5, width: 88, height: 33 }); put(sill, { left: 3, top: 38.5, width: 94 });
      put(globe, { left: 74, top: 30.5, width: '8vmin' }); put(cork, { left: 4, top: 46, width: 54, height: 34 });
      put(tt, { left: 6, top: 6, width: 84, height: 50 }); put(lockers, { left: 62, top: 44, width: 35, height: 47 }); put(rbell, { left: 20, top: 84 });
      [[8, 66], [40, 70], [64, 62]].forEach(([l, tp], i) => put(flyers[i], { left: l, top: tp }));
    } else {
      put(win, { left: 4, top: 9, width: 42, height: 56 }); put(sill, { left: 2.5, top: 65.5, width: 45 });
      put(globe, { left: 36.5, top: 51.5, width: '9vmin' }); put(cork, { left: 50, top: 10, width: 26, height: 48 });
      put(tt, { left: 5, top: 5, width: 86, height: 52 }); put(lockers, { left: 79, top: 6, width: 20, height: 85 }); put(rbell, { left: 64, top: 66 });
      [[4, 66], [42, 74], [62, 62]].forEach(([l, tp], i) => put(flyers[i], { left: l, top: tp }));
    }
    // the teacher's desk
    if (tall) { put(blotter, { left: 3, top: 8, width: 94, height: 84 }); put(apple, { left: 74, top: 2 }); put(mug, { left: 6, top: 89 }); put(pile, { left: 60, top: 90, width: '30vmin', height: '20vmin' }); }
    else { put(blotter, { left: 14, top: 4, width: 72, height: 92 }); put(apple, { left: 85, top: 14 }); put(mug, { left: 4, top: 62 }); put(pile, { left: 2, top: 8, width: '22vmin', height: '28vmin' }); }
    Object.assign(bell.style, tall ? { left: '84%', top: '2vmin' } : { left: '2.5vmin', top: '2vmin' });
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
  const POS = { board: 0, desk: 1, room: 2, mark: 3 };
  async function goto(next) {
    if (next === mode) return;
    const prev = mode, a0 = POS[prev] * -25, a1 = POS[next] * -25;
    mode = next; inMode = 0; stay = randi(3, 5); moving = true;
    zoom.style.transform = 'none';
    if (prev === 'board' && ohpOn) screenDown(false, true);
    const dir = a1 < a0 ? 1 : -1;
    world.getAnimations().forEach((x) => x.cancel());
    world.style.transform = `translateY(${a0}%)`;
    const a = anim(world, [
      { transform: `translateY(${a0}%)` },
      { transform: `translateY(${(a0 + a1) / 2}%) rotateX(${dir * 9}deg) scale(.94)`, offset: 0.5 },
      { transform: `translateY(${a1}%)` },
    ], { duration: still.matches ? 1 : 520 + Math.abs(a1 - a0) * 5, easing: 'cubic-bezier(.65,0,.3,1)' }); // quick: the line waits for this move
    await a.finished.catch(() => {});
    world.style.transform = `translateY(${a1}%)`;
    a.cancel();
    moving = false;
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

  let doomed = [], lastBoard = '', lastTreat = '';
  async function write(line, alive) {
    const BW = board.clientWidth, BH = board.clientHeight;
    const big = !!line.isChorus;
    let live = lines.filter((x) => x.isConnected && !x.classList.contains('gone') && x.tagName === 'DIV');
    // what has to go comes off when the new line's first word goes up, so the board is never bare
    if (doomed.length) { erase(doomed); doomed = []; }
    // the new line shows at once as ghost chalk, so whatever it would sit on comes off now
    if (big && live.length) { erase(live); live = []; }
    else if (live.length >= 3) { erase([live[0]]); live = live.slice(1); await wait(0.3); }
    if (!alive()) return;
    // how this line goes up: plain, block capitals, a numbered question, therefore, or framed
    // giant: one word huge in coloured chalk; rainbow: a chalk colour per word; tiny: small print in a corner, the camera leans right in
    const style = big ? 'big' : pick(['plain', 'caps', 'q', 'maths', 'frame', 'giant', 'rainbow'].concat(W < H ? [] : ['tiny']).filter((x) => x !== lastBoard));
    lastBoard = style;
    const hand = big ? BIG : style === 'caps' ? pick(CAPS) : HANDS[handIdx = (handIdx + 1 + Math.floor(rand(0, HANDS.length - 1))) % HANDS.length];
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const c = big ? pick(COLORS) : chance(0.25) ? pick(COLORS) : WHITE;
    const wFrac = big ? 0.86 : style === 'tiny' ? 0.3 : style === 'giant' ? 0.74 : rand(0.48, 0.66), hFrac = big ? 0.6 : style === 'tiny' ? 0.15 : style === 'giant' ? 0.46 : rand(0.24, 0.36);
    const maxW = BW * wFrac, maxH = BH * hFrac;
    const words = line.words;
    const text = style === 'caps' ? words.join(' ').toUpperCase() : words.join(' ');
    const { size, rows } = fitRows(text, { family: hand.fam, weight: hand.w, maxWidth: maxW * (style === 'caps' ? 0.92 : 1), maxHeight: maxH, maxSize: BH * (big ? 0.25 : 0.15) * (hand.scale || 1), lineHeight: hand.lh });
    const hgt = rows.length * size * hand.lh;
    let pos;
    if (big) pos = { x: (BW - maxW) / 2, y: (BH - hgt) / 2 };
    else {
      pos = spot(BW, BH, maxW, hgt);
      if (pos.overlap > 0 && live.length) { const old = live[0]; const r = rel(old); erase([old]); pos = { x: clamp(r.x, BW * 0.06, BW * 0.95 - maxW), y: clamp(r.y, BH * 0.1, BH * 0.9 - hgt) }; }
    }
    const holder = el('div', 'ln' + (style === 'caps' ? ' caps' : '') + (style === 'giant' || style === 'tiny' ? ' ' + style : ''), board);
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
    if (style === 'rainbow') { const o = Math.floor(rand(0, COLORS.length)); spans.forEach((sp, i) => sp.style.setProperty('--c', COLORS[(o + i) % COLORS.length])); }
    if (style === 'giant') {
      let gi = 0; words.forEach((w, i) => { if (w.replace(/\W/g, '').length > words[gi].replace(/\W/g, '').length) gi = i; });
      if (line.kw) { const k = Object.keys(line.kw).map(Number)[0]; if (k != null && k < words.length) gi = k; }
      spans[gi].classList.add('giant1'); spans[gi].style.setProperty('--c', pick(COLORS));
      for (let i = 0; i < 14 && (holder.scrollHeight > holder.clientHeight + 2 || holder.scrollWidth > holder.clientWidth + 2); i++) { fsz *= 0.93; holder.style.fontSize = fsz + 'px'; }
    }
    if (style === 'tiny') el('div', 'tag', holder, pick(['(small print)', 'p.s.', 'psst —', 'footnote:', '*']));
    if (style === 'q') el('div', 'tag', holder, pick([`Q${qn++}.`, 'notes:', 'remember!', `p. ${randi(12, 140)}`, 'NB', 'homework:']));
    if (style === 'maths') el('div', 'therefore', holder, '∴');
    lines.push(holder);
    cur = { line, holder, spans, c, big, style, lit: -1, marked: 0 };
    // the camera leans in on the line (out wide for the chorus)
    const fr = frame.getBoundingClientRect(), rr = root.getBoundingClientRect(), k = scale();
    const bx = (fr.left - rr.left) / k + frame.clientLeft + 16, by = (fr.top - rr.top) / k + 16;
    if (big) frameOn(W / 2, H / 2, 1.02);
    else frameOn(bx + pos.x + maxW / 2, by + pos.y + hgt / 2, style === 'tiny' ? (W < H ? 1.5 : 1.7) : W < H ? 1.08 : rand(1.08, 1.16));
    chalk.style.opacity = 1;
    if (!line.wordTimes?.length) {
      const per = clamp((line.duration * 0.6) / Math.max(1, words.length), 90, 500);
      for (let i = 0; i < words.length; i++) { if (!alive()) return; reveal(i, per); await wait(per / 1000); }
    } else if (said >= 0) reveal(said, 120);
  }

  function reveal(i, ms = 300) {
    if (!cur || i <= cur.lit) return;
    if (doomed.length) { erase(doomed); doomed = []; }
    for (let k = cur.lit + 1; k <= i; k++) {
      const s = cur.spans[k];
      if (!s) continue;
      s.style.setProperty('--wd', clamp(ms, 80, 600) + 'ms');
      s.classList.remove('wait');
      // words skipped over in one go (a late start, a slow frame) are written at once; only the newest is wiped on
      if (k < i || i - cur.lit > 1) s.classList.add('inst');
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
    // doodles in the margins
    const margin = kind === 'ruled' || kind === 'note';
    const spots = margin ? [[0.065, 0.25], [0.065, 0.5], [0.065, 0.75]] : [[0.94, 0.07], [0.06, 0.93], [0.94, 0.93], [0.06, 0.07]];
    const ds = margin ? w * 0.026 : Math.min(w, h) * 0.04;
    g.save();
    g.strokeStyle = pick(['rgba(40,40,60,.5)', 'rgba(27,42,107,.5)', 'rgba(110,110,110,.55)', 'rgba(179,38,30,.42)']);
    g.lineWidth = Math.max(1.3, w / 420); g.lineCap = 'round'; g.lineJoin = 'round';
    spots.sort(() => Math.random() - 0.5).slice(0, randi(1, 3)).forEach(([u, v]) => pick(DOODLES)(g, u * w, v * h, ds));
    g.restore();
  }

  async function makeSheet(line) {
    const kind = pick(['ruled', 'note', 'card', 'graph', 'note', 'ruled'].filter((p) => p !== lastPaper));
    lastPaper = kind;
    const bx = sheetBox(line.isChorus ? 'ruled' : kind);
    const s = el('div', 'sheet live', dpersp);
    s.style.visibility = 'hidden'; // shown by deskLine once its words are on it, never as a blank page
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
    const base = { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: bx.h * (kind === 'card' ? 0.24 : 0.18) * (hand.max || 1), gap: 0.3, fill: 0.96 };
    // some pages are stamped, scrawled in marker, captioned small or pasted up from cut-out words
    const tr = !big && chance(0.45) ? nextTreat(lastTreat, ['stamp', 'marker', 'caption', 'ransom', 'cutout', 'label']) : null;
    lastTreat = tr || 'pen';
    if (tr) await fontReady(treatOpts(tr).family.split(',')[0].replace(/'/g, ''), treatOpts(tr).weight);
    sheet.lyr = lyric(txt, line, tr ? { ...treatOpts(tr, base), entrance: false } : base);
    if (tr) { dress(txt, tr); refit(txt); }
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
    // slides in alongside the old one going out, words already on it, so the line reads at once
    const start = from.up ? `translate(${rand(-6, 6)}%, 55%) rotate(${-from.dir * 12}deg) scale(.85)` : `translate(${-from.dir * 55}%, ${rand(-8, 8)}%) rotate(${-from.dir * 10}deg) scale(.88)`;
    anim(sheet.el, [{ transform: start, opacity: 0.85 }, { transform: base, opacity: 1 }], { duration: still.matches ? 1 : 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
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


  /* ---------- bell, aeroplane ---------- */
  // the school bell goes at the song's seams
  function ring() {
    if (still.matches) return;
    for (const b of [bell, rbell]) {
      anim(b, [0, 16, -14, 12, -9, 6, -3, 0].map((r) => ({ rotate: r + 'deg' })), { duration: 1300, easing: 'linear', fill: 'none' });
      for (let j = 0; j < 3; j++) {
        const w = el('i', 'rwave', b.parentNode);
        Object.assign(w.style, { left: b.style.left, top: b.style.top });
        out(w, [{ opacity: 0.9, transform: 'scale(.8)' }, { opacity: 0, transform: 'scale(2.6)' }], { duration: 900, delay: j * 220, easing: 'ease-out' });
      }
    }
  }
  // someone at the back throws a paper aeroplane, sometimes with a word on it
  function plane(word) {
    if (still.matches) return;
    const p = el('div', 'pplane', root);
    p.innerHTML = PLANE;
    const ltr = chance(0.5), y0 = rand(0.12, 0.55) * H, y1 = y0 + rand(-0.2, 0.3) * H, dip = rand(-0.12, 0.12) * H;
    if (!ltr) p.firstChild.style.transform = 'scaleX(-1)';
    if (word) el('b', null, p, word);
    const fr = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6, x = ltr ? -0.18 * W + u * 1.36 * W : 1.18 * W - u * 1.36 * W;
      const y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * dip + Math.sin(u * Math.PI * 3) * H * 0.02;
      fr.push({ transform: `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) rotate(${((ltr ? 1 : -1) * ((y1 - y0) / W) * 40 + Math.cos(u * Math.PI * 3) * 6).toFixed(1)}deg)` });
    }
    out(p, fr, { duration: rand(2400, 3300), easing: 'linear' });
  }
  const planeWord = (line) => {
    const kws = line.words.filter((w, i) => line.kw?.[i]);
    const long = line.words.filter((w) => w.replace(/\W/g, '').length > 3);
    return chance(0.6) ? (kws[0] || pick(long.length ? long : [''])).replace(/[^\p{L}\p{N}'’-]/gu, '') : '';
  };

  // a lyric on a card that isn't chalk: words light as they're sung
  function follow(lyr, line, alive, onDone) {
    let done = false;
    const fin = () => { if (!done) { done = true; onDone?.(); } };
    const fn = (k) => { lyr.light(k); if (k >= lyr.spans.length - 1) fin(); };
    if (!line.wordTimes?.length) later(0.8, () => alive() && fin());
    // words already sung when the line goes up are just there: no wipe that a slow first frame could catch at zero
    else if (said >= 0) { lyr.spans.slice(0, said + 1).forEach((sp) => sp.classList.add('inst')); fn(said); }
    return fn;
  }

  /* ---------- the overhead projector ---------- */
  let ohpOn = false;
  async function screenDown(on, quick) {
    if (on === ohpOn) return;
    ohpOn = on;
    screen.classList.toggle('down', on);
    beam.style.opacity = on ? 1 : 0;
    ohp.classList.toggle('on', on);
    if (!quick) await wait(on ? 1.1 : 0.8);
  }
  async function ohpLine(line, alive) {
    cur = null; chalk.style.opacity = 0;
    // the film slides on while the screen is still coming down, so the screen is never blank for long
    if (!ohpOn) { frameOn(W / 2, H / 2, 1); screenDown(true); await wait(still.matches ? 0 : 0.45); if (!alive()) return; }
    const old = proj.querySelector('.film:not(.away)');
    if (old) { old.classList.add('away'); out(old, [{ transform: 'none' }, { transform: `translateX(${pick([-1, 1]) * 120}%) rotate(${rand(-8, 8)}deg)` }], { duration: still.matches ? 1 : 600, easing: 'ease-in' }); }
    const hand = pick(MARKERS);
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const film = el('div', 'film', proj);
    film.style.rotate = rand(-2, 2).toFixed(1) + 'deg';
    const box = el('div', 'ctxt', film);
    Object.assign(box.style, { left: '7%', top: '9%', width: '86%', height: '82%' });
    box.style.setProperty('--ink', pick(OHP_INKS));
    box.style.setProperty('--ljust', 'center');
    const lyr = lyric(box, line, { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: proj.clientHeight * 0.2, gap: 0.3, fill: 0.95 });
    anim(film, [{ transform: 'translateX(-115%) rotate(-6deg)' }, { transform: 'none' }], { duration: still.matches ? 1 : 650, easing: 'cubic-bezier(.2,.8,.3,1)' });
    frameOn(W / 2, H * 0.46, W < H ? 1.04 : 1.07);
    liveLyr = follow(lyr, line, alive);
  }

  /* ---------- the back of the room ---------- */
  function retireRoom() {
    const c = rcard;
    rcard = null;
    if (!c) return;
    const dur = still.matches ? 1 : 800;
    if (c.kind === 'notice') out(c.el, [{ transform: `rotate(${c.rot}deg)` }, { transform: `translateY(130%) rotate(${c.rot + rand(-30, 30)}deg)`, opacity: 0.4 }], { duration: dur, easing: 'cubic-bezier(.5,0,.9,.5)' });
    else if (c.kind === 'locker') out(c.el, [{ transform: `rotate(${c.rot}deg)` }, { transform: `rotate(${c.rot + 90}deg) scale(.15)`, opacity: 0 }], { duration: dur, easing: 'ease-in' });
    else out(c.el, [{ opacity: 1 }, { opacity: 0, transform: 'translateX(4%)' }], { duration: dur });
  }
  async function roomLine(line, alive) {
    const kind = rkind = pick(['notice', 'locker', 'window', 'notice', 'locker'].filter((k) => k !== rkind));
    retireRoom();
    globeSpin = 0.45;
    const tall = W < H;
    const hand = kind === 'window' ? pick([MARKERS[0], MARKERS[1], { fam: "'Rock Salt'", w: 400, lh: 1.4, max: 0.75 }]) : kind === 'locker' ? pick(PENS.concat(MARKERS.slice(2))) : pick(MARKERS);
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const rr = (e) => { const r = e.getBoundingClientRect(), s = rshot.getBoundingClientRect(), k = scale(); return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }; };
    let c, box, lyr, focus;
    if (kind === 'window') {
      const r = rr(win);
      box = el('div', 'wtxt', rshot);
      Object.assign(box.style, { left: r.x + r.w * 0.07 + 'px', top: r.y + r.h * 0.08 + 'px', width: r.w * 0.86 + 'px', height: r.h * 0.84 + 'px', rotate: rand(-3, 2).toFixed(1) + 'deg' });
      box.style.setProperty('--ljust', 'center');
      lyr = lyric(box, line, { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: r.h * 0.26 * (hand.max || 1), gap: 0.3, fill: 0.95 });
      c = { kind, el: box, rot: 0 };
      focus = [r.x + r.w / 2, r.y + r.h / 2];
    } else {
      const anchor = rr(kind === 'notice' ? cork : lockers);
      const w = tall ? W * 0.84 : W * (kind === 'notice' ? 0.42 : 0.44), h = tall ? H * 0.34 : H * (kind === 'notice' ? 0.52 : 0.46);
      const x = clamp(anchor.x + anchor.w / 2 - w / 2, W * 0.03, W * 0.97 - w);
      const y = clamp(anchor.y + anchor.h * (kind === 'notice' ? 0.45 : 0.4) - h / 2, H * 0.04, H * 0.92 - h);
      const rot = rand(-3.5, 3.5);
      const card = el('div', kind === 'notice' ? 'notice' : 'lnote', rshot);
      Object.assign(card.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', transform: `rotate(${rot}deg)`, fontSize: Math.min(w, h) * 0.075 + 'px' });
      box = el('div', 'ctxt', card);
      if (kind === 'notice') {
        const [title, col] = pick(NOTICES);
        card.style.background = pick(PAPERS);
        const hd = el('div', 'hd', card, title);
        hd.style.color = col;
        el('div', 'ft', card, pick(['— Mr Tan', 'see office', 'room 12', 'all welcome', 'by Friday']));
        Object.assign(el('i', 'pin', card).style, { left: '50%', top: '3%' });
        Object.assign(box.style, { left: '8%', top: '24%', width: '84%', height: '62%' });
        box.style.setProperty('--ink', pick(['#1a1a1a', '#14233a', '#2b2b33', col]));
      } else {
        el('div', 'from', card, pick(SIGNS));
        Object.assign(box.style, { left: '8%', top: '9%', width: '84%', height: '74%', rotate: rand(-2, 2).toFixed(1) + 'deg' });
        box.style.setProperty('--ink', pick(INKS)[0]);
      }
      box.style.setProperty('--ljust', pick(['center', 'flex-start']));
      const base = { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: h * 0.2 * (hand.max || 1), gap: 0.3, fill: 0.95 };
      // notices get pasted-up type; locker notes stay handwritten more often
      const tr = chance(kind === 'notice' ? 0.7 : 0.35) ? nextTreat(lastTreat, kind === 'notice' ? ['ransom', 'stamp', 'label', 'poster', 'cutout', 'stencil'] : ['marker', 'caption', 'ransom', 'label']) : null;
      lastTreat = tr || 'pen';
      if (tr) { await fontReady(treatOpts(tr).family.split(',')[0].replace(/'/g, ''), treatOpts(tr).weight); if (!alive()) return; }
      lyr = lyric(box, line, tr ? { ...treatOpts(tr, base), entrance: false } : base);
      if (tr) { dress(box, tr); refit(box); }
      tear(card, kind === 'notice' ? pick(['b', 'tb', 'trbl']) : 'trbl', 1.4);
      c = { kind, el: card, rot };
      focus = [x + w / 2, y + h / 2];
      if (kind === 'notice') anim(card, [{ transform: `translateY(-40%) rotate(${rot - 8}deg) scale(1.05)`, opacity: 0 }, { transform: `rotate(${rot + 1.5}deg)`, opacity: 1, offset: 0.7 }, { transform: `rotate(${rot}deg)` }], { duration: still.matches ? 1 : 450, easing: 'ease-out' });
      else {
        // a folded slip is pushed out through a locker vent, then opens up
        const lk = rr(pick(lockerEls)), slip = el('div', 'slip', rshot);
        Object.assign(slip.style, { left: lk.x + lk.w * 0.5 - 20 + 'px', top: lk.y + lk.h * 0.1 + 'px' });
        out(slip, [{ transform: 'scaleY(.1)', opacity: 1 }, { transform: 'scaleY(1) translateY(30%)', offset: 0.25 }, { transform: `translate(${rand(-40, 40)}px, ${lk.h * 0.7}px) rotate(${rand(200, 400)}deg)`, opacity: 0.6 }], { duration: still.matches ? 1 : 900, easing: 'ease-in' });
        anim(card, [{ transform: `rotate(${rot}deg) scale(.12) rotateX(75deg)`, opacity: 0 }, { transform: `rotate(${rot}deg) scale(.5, .2)`, opacity: 1, offset: 0.4 }, { transform: `rotate(${rot}deg)` }], { duration: still.matches ? 1 : 520, delay: still.matches ? 0 : 150, easing: 'cubic-bezier(.3,.7,.3,1)' });
      }
    }
    rcard = c;
    frameOn(focus[0], focus[1], tall ? 1.04 : rand(1.05, 1.1));
    liveLyr = follow(lyr, line, alive);
  }

  /* ---------- the teacher's desk: a test, marked in red ---------- */
  function newTest() {
    const tall = W < H;
    // on wide screens the sheet leaves room above it, so leaning in on a lower answer never crops the title
    const w = tall ? W * 0.88 : Math.min(W * 0.56, H * 0.82 * 0.8), h = tall ? Math.min(H * 0.8, w * 1.4) : H * 0.82;
    const x = (W - w) / 2 + (tall ? 0 : W * 0.03), y = (H - h) / 2;
    const e = el('div', 'test', tshot);
    const rot = rand(-2.5, 2.5);
    Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px', transform: `rotate(${rot}deg)`, fontSize: h * 0.026 + 'px' });
    const th = el('div', 'th', e, pick(TESTS));
    const nm = el('small', null, th, 'Name: ');
    el('em', null, nm, pick(['Kopi', 'S. Lim', 'Mei', 'Jun', 'Ash']));
    nm.append(' Class: 7B');
    el('div', 'rule', e);
    const score = el('div', 'score', e);
    anim(e, [{ transform: `translateY(60%) rotate(${rot + 4}deg)` }, { transform: `rotate(${rot}deg)` }], { duration: still.matches ? 1 : 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
    return { el: e, rot, w, h, n: 0, right: 0, score };
  }
  function retireTest(tst) {
    out(tst.el, [{ transform: `rotate(${tst.rot}deg)` }, { transform: `translate(${-W * 0.5}px, ${-H * 0.2}px) rotate(${tst.rot - 25}deg) scale(.5)`, opacity: 0 }], { duration: still.matches ? 1 : 800, easing: 'ease-in' });
  }
  function penTo(p, x, y) { p.style.left = x + 'px'; p.style.top = y + 'px'; }
  const inT = (e) => { const r = e.getBoundingClientRect(), s = tshot.getBoundingClientRect(), k = scale(); return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k }; };
  async function markLine(line, alive) {
    if (!test || test.n >= 2) { if (test) retireTest(test); test = newTest(); }
    const tst = test, i = tst.n++;
    const hand = pick(PENS.filter((p) => !/Courier|Elite/.test(p.fam)));
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const top = 0.2 + i * 0.4;
    const qt = el('div', 'qt', tst.el, `${qn++}. ${pick(PROMPTS)}`);
    qt.style.top = top * 100 + '%';
    const box = el('div', 'ctxt', tst.el);
    Object.assign(box.style, { left: '9%', top: (top + 0.05) * 100 + '%', width: '72%', height: '30%', rotate: rand(-1.5, 1).toFixed(1) + 'deg' });
    box.style.setProperty('--ink', pick(INKS)[0]);
    box.style.setProperty('--ljust', 'flex-start');
    const lyr = lyric(box, line, { entrance: false, family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: tst.h * 0.085 * (hand.max || 1), gap: 0.3, fill: 0.95 });
    // from its resting layout, not its rect: a new sheet may still be sliding in
    const r = { x: tst.el.offsetLeft, y: tst.el.offsetTop, w: tst.w, h: tst.h };
    frameOn(r.x + r.w / 2, r.y + r.h * (top + 0.18), W < H ? 1.04 : 1.05);
    const fn = follow(lyr, line, alive, () => later(0.35, () => alive() && tst.el.isConnected && mark(tst, box)));
    liveLyr = (k) => {
      fn(k);
      const sp = lyr.spans[Math.min(k, lyr.spans.length - 1)];
      if (!sp) return;
      const b = inT(sp);
      penTo(spen, b.x + b.w, b.y + b.h * 0.85);
      spen.style.opacity = k >= lyr.spans.length - 1 ? 0 : 1;
    };
  }
  // the red pen comes in: a tick or a cross, a comment, the score
  function mark(tst, box) {
    spen.style.opacity = 0;
    const ok = chance(0.8);
    const bh = box.offsetHeight, bw = box.offsetWidth;
    const s = svg('svg', { class: 'mk', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, tst.el);
    const sz = Math.min(bh * 0.6, tst.w * 0.12);
    Object.assign(s.style, { left: box.offsetLeft + bw + tst.w * 0.02 + 'px', top: box.offsetTop + bh * 0.2 + 'px', width: sz + 'px', height: sz + 'px' });
    const p = svg('path', { d: ok ? 'M8 55 L38 88 L94 8' : 'M10 10 L90 90 M90 10 L10 90', 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, s);
    anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: still.matches ? 1 : 450, easing: 'ease-out' });
    const m = inT(s);
    redpen.style.opacity = 1;
    penTo(redpen, m.x + m.w, m.y + m.h);
    const cm = el('div', 'cm', tst.el, ok ? pick(MARKS.filter((x) => x !== 'see me' && x !== 'spelling?')) : pick(['see me', 'spelling?', 'not quite', 'hmm?']));
    Object.assign(cm.style, { left: box.offsetLeft + bw * rand(0.55, 0.7) + 'px', top: box.offsetTop + bh * 0.84 + 'px', fontSize: tst.h * 0.045 + 'px', rotate: rand(-6, 4).toFixed(1) + 'deg' });
    anim(cm, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: still.matches ? 1 : 600, delay: still.matches ? 0 : 450 });
    later(0.5, () => { const c = inT(cm); penTo(redpen, c.x + c.w, c.y + c.h); });
    if (ok) tst.right++;
    later(1.1, () => {
      tst.score.textContent = `${tst.right}/${tst.n}`;
      const sc = inT(tst.score);
      penTo(redpen, sc.x + sc.w * 0.8, sc.y + sc.h * 0.8);
      if (tst.n >= 2 && tst.right === tst.n && tst.el.isConnected) {
        const st = el('div', 'stamp', tst.el, pick(['EXCELLENT', 'GOLD STAR', 'TOP MARKS', 'CHECKED']));
        st.style.fontSize = tst.h * 0.05 + 'px';
        const rot = rand(-18, -8);
        anim(st, [{ transform: `translate(-50%, -50%) rotate(${rot}deg) scale(2.2)`, opacity: 0 }, { transform: `translate(-50%, -50%) rotate(${rot}deg) scale(1)`, opacity: 0.78 }], { duration: still.matches ? 1 : 300, easing: 'cubic-bezier(.5,0,.8,.6)' });
      }
      later(0.6, () => { redpen.style.opacity = 0; });
    });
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
  async function deskLine(line, alive, burnIt, pre) {
    const next = await (pre || makeSheet(line));
    if (!alive()) { next.el.remove(); return; }
    next.el.style.visibility = '';
    cur = null;
    chalk.style.opacity = 0;
    if (front) {
      if (burnIt) {
        dpersp.insertBefore(next.el, front.el);
        bake(front);
        startFire(front, !!line.isChorus);
      } else passIn(next, passAway(front));
    } else anim(next.el, [{ opacity: 0, transform: `rotate(${next.el._rot}deg) translateY(6%)` }, { opacity: 1, transform: `rotate(${next.el._rot}deg)` }], { duration: still.matches ? 1 : 300, easing: 'ease-out' });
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

  let preSheet = null;
  async function onLine(line) {
    const alive = seq.next();
    if (preSheet) { preSheet.then((sh) => sh.el.remove(), () => {}); preSheet = null; }
    said = -1;
    if (!line.isGap) topic.classList.add('gone');
    liveLyr = null;
    if (line.isGap) {
      ring();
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
    else if (turned || gapSeam || inMode >= stay) target = pick(['board', 'board', 'desk', 'desk', 'room', 'mark'].filter((m) => m !== mode));
    if (turned || gapSeam || !rang) ring();
    rang = true;
    gapSeam = false;
    if (target !== mode) {
      // leaving the desks: into the chorus the page goes up in flames first
      if (target === 'board' && mode === 'desk' && chorus && front && !moving) {
        bake(front);
        startFire(front, true);
        front = null;
        pen.style.opacity = 0;
        await wait(0.4);
        if (!alive()) return;
      }
      if (mode === 'board') { chalk.style.opacity = 0; cur = null; }
      pen.style.opacity = 0; spen.style.opacity = 0; redpen.style.opacity = 0;
      // the next page is written while the camera moves down to the desks
      if (target === 'desk') preSheet = makeSheet(line);
      await goto(target);
      if (!alive()) return;
    }
    inMode++;
    if (!chorus && chance(0.15)) later(rand(0.4, 1.4), () => alive() && plane(planeWord(line)));
    if (mode === 'board') {
      if (!chorus && (ohpOn ? chance(0.5) : chance(0.2))) { await ohpLine(line, alive); return; }
      if (ohpOn) screenDown(false, true);
      if (chorus && loud && !still.matches) for (let i = 0; i < 24; i++) embers.push({ x: rand(W), y: H + 10, vx: rand(-30, 30), vy: rand(-200, -90), life: 0, max: rand(1.5, 3.5), s: rand(1, 3) });
      await write(line, alive);
    } else if (mode === 'desk') {
      const pre = preSheet; preSheet = null;
      await deskLine(line, alive, loud || chance(0.28), pre);
    } else if (mode === 'room') {
      await roomLine(line, alive);
    } else {
      await markLine(line, alive);
    }
  }

  const clearAll = () => {
    board.querySelectorAll('.ln, .doodle, .smear').forEach((g) => g.remove());
    dpersp.querySelectorAll('.sheet').forEach((s) => s.remove());
    lines = []; doomed = []; cur = null; front = null; fire = null; embers = []; smoke = []; ash = []; tongues = []; heat = 0;
    chalk.style.opacity = 0; pen.style.opacity = 0; spen.style.opacity = 0; redpen.style.opacity = 0;
    proj.replaceChildren(); screenDown(false, true);
    rshot.querySelectorAll('.notice, .lnote, .wtxt').forEach((e) => e.remove());
    tshot.querySelectorAll('.test').forEach((e) => e.remove());
    rcard = null; test = null; liveLyr = null; rang = false;
  };

  return {
    meta: 'none',
    onTrack(tr) { clearAll(); qn = randi(1, 4); setTopic(tr || ctx.track); },
    onLine,
    onWord({ index, line }) {
      said = index;
      if (liveLyr) { liveLyr(index); return; }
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
      // hold only what's moving, so finished animations don't replay on resume
      if (p) root.getAnimations({ subtree: true }).forEach((a) => { if (a.playState === 'running') { a.pause(); held.add(a); } });
      else { held.forEach((a) => a.play()); held.clear(); }
    },
    onTick({ dt }) {
      t += dt;
      for (let i = waits.length - 1; i >= 0; i--) if (t >= waits[i].at) { const w = waits.splice(i, 1)[0]; w.r(); }
      hands[0].style.transform = `translateX(-50%) rotate(${(t * 0.5) % 360}deg)`;
      hands[1].style.transform = `translateX(-50%) rotate(${(t * 6) % 360}deg)`;
      // the lamp sways a touch on its cord, and its light swings with it
      const sway = still.matches ? 0 : Math.sin(t * 0.7) * 2.2;
      pendant.style.transform = `rotate(${sway.toFixed(2)}deg)`;
      // the light swings by moving its layer, so the room is never repainted for it
      cone.style.transform = `translateX(${(-sway * 2.1).toFixed(2)}%)`;
      // out of the window a swing still going; the globe turning on the sill
      if (!still.matches) swing.setAttribute('transform', `rotate(${(Math.sin(t * 1.5) * 18).toFixed(1)} 148 105)`);
      globeSpin = Math.max(0.03, globeSpin - dt * 0.12);
      globeX = (globeX + dt * (still.matches ? 0 : globeSpin) * 100) % 200;
      ball.style.backgroundPositionX = -globeX + '%';
      if (fire && dt > 0) burnStep(dt);
      // after a fire, embers keep drifting up through the room for a while
      heat = Math.max(0, heat - dt / 14);
      if (heat > 0 && dt > 0 && !still.matches && Math.random() < heat * 0.5) embers.push({ x: rand(W), y: H + 6, vx: rand(-25, 25), vy: rand(-90, -40), life: 0, max: rand(3, 6), s: rand(0.8, 2.2) });
      const g = fx.g;
      // nothing burning or drifting: leave the effects layer alone once it is clear
      if (!smoke.length && !ash.length && !tongues.length && !embers.length) { if (!fxClear) { g.clearRect(0, 0, fx.w, fx.h); fxClear = true; } return; }
      fxClear = false;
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
