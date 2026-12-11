// Neon City: a wet street at night, two blocks of it. On one, a brick
// shopfront with a lit window, a blade sign over the pavement and little
// signs buzzing in the windows; each line there is a new neon sign (its own
// colour, lettering and spot on the wall) whose tubes buzz on word by word,
// a few stuttering, and the chorus is a marquee of chasing bulbs. Down the
// street a rooftop billboard on its scaffold shows the album: when the song
// moves on to a new stretch the camera tracks along the street to it, the
// slats turn over and the line goes up in poster type, LED, hand paint or
// neon. Everything mirrors in the wet road, rippling with the rain.
import { el, css, anim, rand, pick, chance, sequencer, fitRows, fontReady, canvas, clamp, useFonts, lyric, palette, tornPath } from './lib.js';
import { artCycler, artFrame } from './art.js';

const COLORS = ['#ff4fa3', '#45d6ff', '#ffb43d', '#7dff6a', '#b18cff', '#ff5a3c', '#fff2c4'];
const STYLES = [
  { font: "'Yellowtail'", w: 400, case: 'none', lh: 1.15, box: false },
  { font: "'Tilt Neon'", w: 400, case: 'upper', lh: 1.1, box: true },
  { font: "'Neonderthaw'", w: 400, case: 'none', lh: 1.05, box: false, big: 1.25 },
  { font: "'Monoton'", w: 400, case: 'upper', lh: 1.25, box: false, small: 0.8 },
  { font: "'Bebas Neue'", w: 400, case: 'upper', lh: 1.05, box: true },
  { font: "'Pacifico'", w: 400, case: 'none', lh: 1.25, box: false },
];
const MARQUEE = { font: "'Tilt Neon'", w: 400, case: 'upper', lh: 1.1, box: false, marquee: true };
// spots on the wall, as % of the wall: [x, y, width, tilt]
const SPOTS = [[50, 34, 74, 0], [38, 28, 58, -3], [62, 40, 56, 2.5], [44, 46, 62, 0], [58, 26, 60, -1.5], [50, 50, 70, 1]];
const SPOTS_TALL = [[50, 40, 90, 0], [50, 46, 88, -2], [50, 38, 86, 2], [50, 50, 90, 0]];

css('neonsign', `
.sc-neonsign { background: #07060a; overflow: hidden; }
.sc-neonsign .world { position: absolute; top: -2%; bottom: -2%; left: -4%; width: 216%; transform-origin: 25% 60%; will-change: transform; }
.sc-neonsign .blk { position: absolute; top: 0; bottom: 0; width: 50%; }
.sc-neonsign .blk.b { left: 50%; }
.sc-neonsign .sky { position: absolute; inset: 0 0 30% 0; background: radial-gradient(circle at 78% 14%, #f4ecd8 0 1.6vmin, transparent 1.7vmin), #0b0a18; }
.sc-neonsign .sky::before { content: ''; position: absolute; inset: 30% 0 0; background: #1c1430; clip-path: var(--tear1); }
.sc-neonsign .sky::after { content: ''; position: absolute; inset: 60% 0 0; background: #3a1f34; clip-path: var(--tear2); }
.sc-neonsign .bld { clip-path: var(--tearb); }
.sc-neonsign .wall { clip-path: var(--tearw); }
.sc-neonsign .far { position: absolute; left: -5%; right: -5%; bottom: 30%; height: 70%; will-change: transform; }
.sc-neonsign .bld { position: absolute; bottom: 0; background-color: #0d0c14;
  background-image: repeating-linear-gradient(90deg, transparent 0 9px, rgba(0,0,0,.9) 9px 16px), repeating-linear-gradient(transparent 0 10px, rgba(0,0,0,.9) 10px 22px), linear-gradient(var(--win, rgba(255,200,120,.16)), var(--win, rgba(255,200,120,.16))); }
.sc-neonsign .bld::before { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent, rgba(7,6,10,.7)); }
.sc-neonsign .upper { position: absolute; left: 0; right: 0; top: 0; height: 70%; }
/* the billboard block: a dark building with a billboard on its roof */
.sc-neonsign .facade { position: absolute; left: 14%; right: 14%; top: 70%; bottom: 0; background-color: #1a1522;
  background-image: linear-gradient(#2a2433, #2a2433) 0 0 / 100% 5% no-repeat, repeating-linear-gradient(90deg, transparent 0 6%, rgba(255,205,140,.32) 6% 10%, transparent 10% 14%, rgba(150,190,255,.22) 14% 18%, transparent 18% 22%), repeating-linear-gradient(transparent 0 12%, rgba(10,8,14,.92) 12% 30%);
  background-size: 100% 5%, 100% 46%, 100% 46%; background-repeat: no-repeat; box-shadow: inset 0 0 4vmin rgba(0,0,0,.7), 0 -.4vmin 0 #2f2838; }
.sc-neonsign.tall .facade { top: 78%; left: 4%; right: 4%; }
/* the corner shop on the ground floor of the billboard block */
.sc-neonsign .corner { position: absolute; left: 6%; right: 6%; bottom: 0; height: 48%; display: grid; grid-template-columns: 1fr 18%; gap: 3%; }
.sc-neonsign .corner .cwin { position: relative; background: linear-gradient(#d9f2ff, #9fd2ea 60%, #7fb7d4); box-shadow: inset 0 0 0 .5vmin #0e0c12, 0 0 5vmin rgba(160,220,255,.35); overflow: hidden; }
.sc-neonsign .corner .cwin::before { content: ''; position: absolute; inset: 22% 4% 0; background: repeating-linear-gradient(90deg, #e5484d 0 7%, #f2c94c 7% 12%, #3fb68b 12% 18%, #5b8def 18% 23%, #fff 23% 26%), repeating-linear-gradient(transparent 0 30%, #5b4a3a 30% 34%); background-blend-mode: multiply; opacity: .55; }
.sc-neonsign .corner .cwin::after { content: ''; position: absolute; left: 62%; bottom: 0; width: 9%; height: 52%; border-radius: 40% 40% 0 0; background: rgba(20,30,40,.7); }
.sc-neonsign .corner .cdoor { background: linear-gradient(#bfe6f6, #7fb7d4); box-shadow: inset 0 0 0 .5vmin #0e0c12; }
.sc-neonsign .corner .awn { position: absolute; left: -3%; right: -3%; top: -16%; height: 16%; background: repeating-linear-gradient(90deg, #1f7a5a 0 8%, #e9efe6 8% 16%); clip-path: polygon(0 0, 100% 0, 97% 100%, 3% 100%); box-shadow: 0 .4vmin .8vmin rgba(0,0,0,.5); }
.sc-neonsign .corner .csign { position: absolute; left: 50%; top: -48%; translate: -50% 0; padding: .1em .45em; font: 400 calc(var(--bw) * .045) / 1 'Monoton', 'Tilt Neon', sans-serif; letter-spacing: .06em;
  color: #fff; text-shadow: 0 0 .05em #fff, 0 0 .2em #4ff2c1, 0 0 .55em #4ff2c1; white-space: nowrap; animation: kk-ncorner 5.5s steps(1) infinite; }
.sc-neonsign .corner .csign b { font-weight: 400; animation: kk-ncorner2 3.1s steps(1) infinite; }
.sc-neonsign.paused .corner .csign, .sc-neonsign.paused .corner .csign b { animation-play-state: paused; }
@keyframes kk-ncorner { 0%, 61%, 66%, 100% { opacity: 1; } 62%, 65% { opacity: .25; } 63% { opacity: .9; } }
@keyframes kk-ncorner2 { 0%, 40%, 100% { color: #fff; text-shadow: 0 0 .05em #fff, 0 0 .2em #4ff2c1, 0 0 .55em #4ff2c1; } 41%, 47% { color: #2c3a36; text-shadow: none; } }
@media (prefers-reduced-motion: reduce) { .sc-neonsign .corner .csign, .sc-neonsign .corner .csign b { animation: none; } }
.sc-neonsign .bb-rig { position: absolute; left: 50%; bottom: 30%; width: var(--bw); translate: -50% 0; }
.sc-neonsign.tall .bb-rig { bottom: 22%; }
.sc-neonsign .bb-board { position: relative; width: 100%; aspect-ratio: 2.6; display: grid; grid-template-columns: 34% 1fr; background: var(--acc);
  box-shadow: 0 0 0 calc(var(--bw) * .012) #23252c, 0 0 0 calc(var(--bw) * .016) #3a3d46, 0 calc(var(--bw) * .03) calc(var(--bw) * .06) rgba(0,0,0,.6), 0 0 calc(var(--bw) * .12) color-mix(in srgb, var(--acc) 35%, transparent); overflow: hidden; }
.sc-neonsign .bb-board::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, transparent calc(25% - 1px), rgba(0,0,0,.12) 25%, transparent calc(25% + 1px), transparent calc(50% - 1px), rgba(0,0,0,.12) 50%, transparent calc(50% + 1px), transparent calc(75% - 1px), rgba(0,0,0,.12) 75%, transparent calc(75% + 1px)),
    linear-gradient(rgba(255,240,200,.32), transparent 35%, transparent 60%, rgba(0,0,0,.35)); }
.sc-neonsign .bb-art { position: relative; background: #222; overflow: hidden; }
.sc-neonsign .bb-art::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(90deg, transparent 70%, var(--skin-bg, var(--acc))); }
.sc-neonsign .bb-copy { position: relative; padding: 5% 5% 5% 3%; display: flex; flex-direction: column; min-height: 0; }
.sc-neonsign .bb-txt { flex: 1; min-height: 0; color: var(--ink); --ljust: flex-start; --lalign: left; --ghost: 0; letter-spacing: .01em; }
.sc-neonsign .bb-txt .lw:not(.wait) { animation: kk-nbb .3s cubic-bezier(.2,.8,.2,1); }
@keyframes kk-nbb { from { clip-path: inset(0 0 100% 0); transform: translateY(-.1em); } to { clip-path: inset(0 0 0 0); } }
.sc-neonsign .bb-tag { font: 600 calc(var(--bw) * .016) / 1 'Inter Tight', sans-serif; letter-spacing: .14em; color: var(--ink); opacity: .7; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-neonsign .bb-legs { position: relative; height: calc(var(--bw) * .1); display: flex; justify-content: space-around; }
.sc-neonsign .bb-legs i { width: calc(var(--bw) * .018); background: linear-gradient(90deg, #1a1c22, #3d404a, #1a1c22); }
.sc-neonsign .bb-legs::before { content: ''; position: absolute; left: 4%; right: 4%; top: 0; height: calc(var(--bw) * .014); background: #2b2e36; }
.sc-neonsign .bb-lamp { position: absolute; top: 0; width: calc(var(--bw) * .05); height: calc(var(--bw) * .02); background: #2b2e36; border-radius: 3px; }
.sc-neonsign .bb-lamp::after { content: ''; position: absolute; left: 50%; bottom: 100%; width: calc(var(--bw) * .22); height: calc(var(--bw) * .38); translate: -50% 0;
  background: linear-gradient(0deg, rgba(255,236,190,.22), transparent 80%); clip-path: polygon(45% 100%, 55% 100%, 100% 0, 0 0); mix-blend-mode: screen; pointer-events: none; }
.sc-neonsign.tall .bb-board { aspect-ratio: .82; grid-template-columns: 1fr; grid-template-rows: 46% 1fr; }
.sc-neonsign.tall .bb-art::after { background: linear-gradient(transparent 70%, var(--skin-bg, var(--acc))); }
.sc-neonsign.tall .bb-tag { font-size: calc(var(--bw) * .03); }
.sc-neonsign .bb-bulbs { position: absolute; inset: calc(var(--bw) * -.02); bottom: auto; aspect-ratio: 2.45; pointer-events: none; border: calc(var(--bw) * .011) dotted #ffe9a8; opacity: 0; transition: opacity .3s; }
.sc-neonsign.tall .bb-bulbs { aspect-ratio: .78; }
.sc-neonsign .bb-bulbs.on { opacity: 1; animation: kk-nchase .35s steps(1) infinite; filter: drop-shadow(0 0 5px #ffcf60); }
@keyframes kk-nchase { 50% { border-color: #ff9f3a; } }
.sc-neonsign .bb-board.s-led { background: #050505; }
.sc-neonsign .bb-board.s-led .bb-art { filter: contrast(1.3) saturate(1.4); }
.sc-neonsign .bb-board.s-led .bb-copy::before { content: ''; position: absolute; inset: 0; z-index: 2; pointer-events: none; background: radial-gradient(circle, transparent 50%, rgba(5,5,5,.85) 62%) 0 0 / 4px 4px; }
.sc-neonsign .bb-board.s-led .bb-txt { color: #ffb43a; text-shadow: 0 0 .12em rgba(255,160,40,.8); }
.sc-neonsign .bb-board.s-led .bb-tag { color: #ffb43a; }
.sc-neonsign .bb-board.s-paint { background: #efe6d2; }
.sc-neonsign .bb-board.s-paint .bb-art { filter: saturate(.8) contrast(.95) sepia(.2); }
.sc-neonsign .bb-board.s-paint .bb-txt { color: #b3271e; }
.sc-neonsign .bb-board.s-paint .bb-tag { color: #1d1a17; }
.sc-neonsign .bb-board.s-neon { background: #0c0716; }
.sc-neonsign .bb-board.s-neon .bb-art { filter: saturate(1.3) brightness(.85); }
.sc-neonsign .bb-board.s-neon .bb-txt { color: #fff6fd; text-shadow: 0 0 .05em #fff, 0 0 .18em #ff3fc8, 0 0 .45em #ff3fc8; }
.sc-neonsign .bb-board.s-neon .bb-txt .lw.wait { text-shadow: none; color: #4a2a52; opacity: 1; }
.sc-neonsign .bb-board.s-neon .bb-tag { color: #6ff4ff; text-shadow: 0 0 6px #3ef2ff; }
.sc-neonsign .bb-slats { position: absolute; inset: 0; display: flex; z-index: 4; pointer-events: none; }
.sc-neonsign .bb-slats i { flex: 1; background: linear-gradient(90deg, #2a2d36, #6b6f7a 45%, #2a2d36); transform: scaleX(0); }
.sc-neonsign .bb-glow { position: absolute; left: 50%; top: 4%; width: var(--bw); height: 30%; translate: -50% 0; background: var(--acc); opacity: .28; filter: blur(18px); }
.sc-neonsign .wall { position: absolute; left: 12%; right: 12%; top: 16%; bottom: 0; background-color: #2a1714;
  background-image: linear-gradient(rgba(0,0,0,.4) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,.4) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,.4) 2px, transparent 2px), radial-gradient(ellipse at 50% 30%, rgba(255,255,255,.04), rgba(0,0,0,.55) 80%);
  background-size: 100% 26px, 64px 52px, 64px 52px, 100% 100%; background-position: 0 0, 0 0, 32px 26px, 0 0;
  box-shadow: inset 0 0 8vmin rgba(0,0,0,.8); }
.sc-neonsign .wall::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 3%; background: linear-gradient(#141010, #231816); box-shadow: 0 .8vmin 1.4vmin rgba(0,0,0,.6); }
.sc-neonsign .spill { position: absolute; inset: 0; mix-blend-mode: screen; pointer-events: none; transition: background .3s; }
.sc-neonsign .shop { position: absolute; left: 9%; bottom: 0; width: 30%; height: 34%; background: linear-gradient(#ffc87a, #e48a3a); box-shadow: inset 0 0 0 .9vmin #120c0b, 0 0 6vmin rgba(255,170,90,.35); overflow: hidden; }
.sc-neonsign .shop::before { content: ''; position: absolute; inset: .9vmin; background: repeating-linear-gradient(rgba(60,30,10,.55) 0 4px, transparent 4px 13px); }
.sc-neonsign .shop::after { content: ''; position: absolute; left: 10%; bottom: 0; width: 22%; height: 46%; border-radius: 40% 40% 0 0; background: rgba(40,20,10,.65); box-shadow: 9vmin 1vmin 0 -1vmin rgba(40,20,10,.5); }
.sc-neonsign .door { position: absolute; right: 12%; bottom: 0; width: 13%; height: 44%; background: linear-gradient(#16100e, #0c0807); box-shadow: inset 0 0 0 .6vmin #241a17; }
.sc-neonsign .door::after { content: ''; position: absolute; left: 18%; right: 18%; top: 10%; height: 34%; background: rgba(255,190,110,.25); }
.sc-neonsign .lamp { position: absolute; left: 6%; bottom: 0; width: .9vmin; height: 64%; background: linear-gradient(90deg, #111, #333, #111); }
.sc-neonsign .lamp::before { content: ''; position: absolute; left: 0; top: 0; width: 7vmin; height: .9vmin; background: #222; }
.sc-neonsign .lamp::after { content: ''; position: absolute; left: 5vmin; top: .9vmin; width: 4vmin; height: 2vmin; border-radius: 0 0 50% 50%; background: #ffe6b0; box-shadow: 0 0 4vmin 2vmin rgba(255,220,160,.35), 0 3vmin 14vmin 6vmin rgba(255,210,150,.12); }
.sc-neonsign .deco { position: absolute; font: 400 var(--ds, 22px) / 1 'Tilt Neon', sans-serif; color: #fff; white-space: nowrap; }
.sc-neonsign .deco.on { text-shadow: 0 0 .05em #fff, 0 0 .2em var(--c), 0 0 .5em var(--c), 0 0 1em var(--c); }
.sc-neonsign .deco:not(.on) { color: #3a2b30; }
.sc-neonsign .deco { transition: opacity .3s; }
.sc-neonsign .deco.hush { opacity: 0; }
.sc-neonsign .deco svg { display: block; width: var(--ds); height: var(--ds); overflow: visible; }
.sc-neonsign .deco svg path, .sc-neonsign .deco svg rect { fill: none; stroke: #4a3a3e; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.sc-neonsign .deco.on svg path, .sc-neonsign .deco.on svg rect { stroke: #fff; filter: drop-shadow(0 0 2px var(--c)) drop-shadow(0 0 6px var(--c)) drop-shadow(0 0 14px var(--c)); }
.sc-neonsign .deco.boxed { padding: .25em .45em; border: .1em solid currentColor; border-radius: .3em; }
.sc-neonsign .deco.boxed.on { box-shadow: 0 0 .2em var(--c), 0 0 .6em var(--c), inset 0 0 .3em var(--c); }
.sc-neonsign .deco.vert { writing-mode: vertical-rl; text-orientation: upright; letter-spacing: -.1em; }
.sc-neonsign .blade { position: absolute; right: 7.5%; top: 24%; width: 9%; height: 46%; transform: perspective(60vmin) rotateY(-38deg); transform-origin: 100% 50%;
  background: linear-gradient(90deg, #14100f, #201817); box-shadow: inset 0 0 0 .5vmin #2e2321, -1vmin 1.4vmin 2.4vmin rgba(0,0,0,.6); display: grid; place-items: center; }
.sc-neonsign .blade .deco { position: static; }
.sc-neonsign .board { position: absolute; translate: -50% -50%; padding: calc(var(--fs) * .3) calc(var(--fs) * .45); border-radius: calc(var(--fs) * .12);
  background: linear-gradient(rgba(16,12,18,.82), rgba(10,8,12,.9)); box-shadow: inset 0 0 0 1px rgba(255,255,255,.06), 0 calc(var(--fs) * .2) calc(var(--fs) * .5) rgba(0,0,0,.55); }
.sc-neonsign .board.clear { background: none; box-shadow: none; }
.sc-neonsign .board .bolt { position: absolute; width: calc(var(--fs) * .12); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #d8d8d8, #555 60%, #222); }
.sc-neonsign .board .wire { position: absolute; left: 70%; bottom: 100%; width: 2px; height: 60vh; background: #0a0809; }
.sc-neonsign .sign { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-content: center; text-align: center; --ghost: 1;
  font: var(--fw, 400) var(--fs) / var(--lh, 1.15) var(--font); }
.sc-neonsign .sign .lw { display: inline-block; white-space: pre; margin: 0 .14em; }
.sc-neonsign .sign .c { display: inline-block; color: #7d5a64; -webkit-text-stroke: 1px rgba(255,255,255,.22); transition: color .06s, text-shadow .06s; }
.sc-neonsign .sign .c.lit { color: #fff7fb; -webkit-text-stroke: 0; text-shadow: 0 0 calc(var(--fs) * .03) #fff, 0 0 calc(var(--fs) * .1 * var(--glow, 1)) var(--neon), 0 0 calc(var(--fs) * .28 * var(--glow, 1)) var(--neon), 0 0 calc(var(--fs) * .55 * var(--glow, 1)) var(--neon); }
.sc-neonsign .sign.two .c.lit { color: var(--neon2); }
.sc-neonsign .sign .lw.hero { font-size: 1.14em; }
.sc-neonsign .sign .lw.hero .c.lit { color: #fff; text-shadow: 0 0 calc(var(--fs) * .03) #fff, 0 0 calc(var(--fs) * .1 * var(--glow, 1)) var(--neon2), 0 0 calc(var(--fs) * .3 * var(--glow, 1)) var(--neon2), 0 0 calc(var(--fs) * .6 * var(--glow, 1)) var(--neon2); }
.sc-neonsign .board.boxed::after { content: ''; position: absolute; inset: calc(var(--fs) * .12); border-radius: calc(var(--fs) * .1); border: calc(var(--fs) * .055) solid #3d2c31; pointer-events: none; transition: border-color .1s, box-shadow .1s; }
.sc-neonsign .board.boxed.lit::after { border-color: #fff; box-shadow: 0 0 calc(var(--fs) * .08) var(--neon2), 0 0 calc(var(--fs) * .3) var(--neon2), inset 0 0 calc(var(--fs) * .2) var(--neon2); }
.sc-neonsign .board.dead .c, .sc-neonsign .board.dead .c.lit { color: #2c2226; text-shadow: none; transition: color .5s, text-shadow .5s; }
.sc-neonsign .board.dead::after { border-color: #2c2226 !important; box-shadow: none !important; }
.sc-neonsign .bulbs { position: absolute; inset: calc(var(--fs) * -.05); border-radius: calc(var(--fs) * .16); pointer-events: none;
  background: radial-gradient(circle, #fff3c2 0 30%, #ffb43d 42%, transparent 52%) 0 0 / calc(var(--fs) * .32) calc(var(--fs) * .32);
  -webkit-mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  padding: calc(var(--fs) * .2); filter: drop-shadow(0 0 6px #ffb43d); animation: kk-neon-chase .5s steps(2) infinite; }
@keyframes kk-neon-chase { 50% { background-position: calc(var(--fs) * .16) calc(var(--fs) * .16); } }
.sc-neonsign .heart { position: absolute; width: calc(var(--fs) * 1.1); aspect-ratio: 1; }
.sc-neonsign .heart path { fill: none; stroke: #ff3d8b; stroke-width: 3; stroke-linecap: round; filter: drop-shadow(0 0 6px #ff3d8b) drop-shadow(0 0 16px #ff3d8b); }
.sc-neonsign .refl { position: absolute; left: 0; right: 0; top: 0; height: 70%; transform-origin: 50% 100%; transform: scaleY(-1); pointer-events: none; opacity: .8; filter: blur(1.5px);
  /* ripples from a striped mask rather than a displacement filter: the filter re-ran over the whole mirrored street whenever a letter lit */
  -webkit-mask: linear-gradient(0deg, rgba(0,0,0,.9) 55%, transparent 100%), repeating-linear-gradient(0deg, #000 0 .5vmin, rgba(0,0,0,.45) .5vmin .8vmin); -webkit-mask-composite: source-in;
  mask: linear-gradient(0deg, rgba(0,0,0,.9) 55%, transparent 100%), repeating-linear-gradient(0deg, #000 0 .5vmin, rgba(0,0,0,.45) .5vmin .8vmin); mask-composite: intersect; }
.sc-neonsign .refl .bld, .sc-neonsign .refl .sky { display: none; }
.sc-neonsign .street { position: absolute; left: 0; right: 0; top: 70%; bottom: 0; background: linear-gradient(rgba(10,8,12,.55), rgba(5,4,6,.85)); }
.sc-neonsign .street::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 4%; background: linear-gradient(#3a3036, #19141a); }
.sc-neonsign .street::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 14%, rgba(255,255,255,.025) 14% 14.4%); }
.sc-neonsign.tall .wall { left: 3%; right: 3%; top: 20%; }
.sc-neonsign.tall .shop { width: 46%; height: 26%; }
.sc-neonsign.tall .blade { right: 0; top: 12%; width: 13%; height: 30%; }
.sc-neonsign.tall .lamp { display: none; }
.sc-neonsign canvas.rain { position: absolute; inset: 0; pointer-events: none; }
.sc-neonsign svg.defs { position: absolute; width: 0; height: 0; }
`);

const CUP = '<svg viewBox="0 0 40 40"><path d="M8 14 h20 v8 a10 10 0 0 1 -20 0 z"/><path d="M28 16 h3 a4 4 0 0 1 0 8 h-3"/><path d="M14 4 q-3 4 0 7 M20 3 q-3 4 0 7"/><path d="M6 35 h26"/></svg>';
const ARROW = '<svg viewBox="0 0 40 40"><path d="M20 4 v28 M10 22 l10 10 l10 -10"/></svg>';

export default function neonsign(root, ctx) {
  root.classList.add('sc-neonsign');
  [['--tear1', 't', 3], ['--tear2', 't', 4], ['--tearb', 't', 2], ['--tearw', 't', 1.2]].forEach(([k, sd, r]) => root.style.setProperty(k, tornPath(sd, r, 2.5)));
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('class', 'defs');
  defs.innerHTML = '<filter id="kk-neon-ripple"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter>';
  root.appendChild(defs);
  const turb = defs.querySelector('feTurbulence');
  const world = el('div', 'world', root);
  el('div', 'sky', world);
  const far = el('div', 'far', world);
  for (let x = 0; x < 110;) {
    const w = rand(3, 7), b = el('div', 'bld', far);
    Object.assign(b.style, { left: x + '%', width: w + '%', height: rand(35, 95) + '%' });
    b.style.setProperty('--win', `rgba(${pick(['255,200,120', '160,200,255', '255,150,200'])},${rand(0.06, 0.22).toFixed(2)})`);
    x += w + rand(0, 2);
  }
  // block A (the shopfront) and its reflection; block B (the billboard) and its glow in the road
  const reflA = el('div', 'blk a', world), reflB = el('div', 'blk b', world);
  const street = el('div', 'street', world);
  const upA = el('div', 'blk a', world), upB = el('div', 'blk b', world);
  const refl = el('div', 'refl', reflA);
  const upper = el('div', 'upper', upA);
  const bbUpper = el('div', 'upper', upB);
  const facade = el('div', 'facade', bbUpper);
  const corner = el('div', 'corner', facade);
  const cwin = el('div', 'cwin', corner);
  el('div', 'cdoor', corner);
  el('div', 'awn', corner);
  const csign = el('div', 'csign', corner);
  const SHOPS = [['MINI', 'MART'], ['KOPI', ' 24'], ['NITE', 'OWL'], ['CORNER', ' STORE'], ['LOTTO', ' · ATM']];
  const nameShop = () => { const [a, b] = pick(SHOPS); csign.textContent = a; el('b', '', csign, b); };
  nameShop();
  const rig = el('div', 'bb-rig', bbUpper);
  const bbBoard = el('div', 'bb-board', rig);
  const bbBulbs = el('div', 'bb-bulbs', rig);
  const bbArt = el('div', 'bb-art', bbBoard);
  const bbCopy = el('div', 'bb-copy', bbBoard);
  const bbTag = el('div', 'bb-tag', bbCopy);
  const bbTxt = el('div', 'bb-txt', bbCopy);
  const slats = el('div', 'bb-slats', bbBoard);
  for (let i = 0; i < 14; i++) el('i', null, slats);
  const legs = el('div', 'bb-legs', rig);
  [0, 1, 2, 3].forEach(() => el('i', null, legs));
  const lamps = [12, 38, 62, 88].map((x) => { const l = el('div', 'bb-lamp', legs); l.style.left = `calc(${x}% - var(--bw) * .025)`; return l; });
  const glowWrap = el('div', 'street', reflB);
  glowWrap.style.background = 'none';
  el('div', 'bb-glow', glowWrap);
  // the upper street is built twice: once for real, once upside down in the wet road
  const build = (host) => {
    const wall = el('div', 'wall', host);
    const spill = el('div', 'spill', wall);
    el('div', 'shop', wall);
    el('div', 'door', wall);
    el('div', 'lamp', host);
    const blade = el('div', 'blade', host);
    return { wall, spill, blade };
  };
  const real = build(upper), ghost = build(refl);
  const rain = canvas(root, 'rain');
  const sizeUp = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--bw', Math.round(tall ? Math.min(W * 0.86, H * 0.44 / 1.32) : Math.min(W * 0.7, H * 0.37 / 0.485)) + 'px');
  };
  sizeUp();
  const ro = new ResizeObserver(sizeUp);
  ro.observe(root);
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drops = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), v: rand(0.6, 1.3), z: rand(0.3, 1) }));
  const splashes = [];
  let glowT = 0, glowSet = -1;
  let sign = null, glow = 1, kick = 0, camX = 0, camTo = 0, camT = 0, push = 0, pushTo = 0, ti = 0, rippleT = 0;
  let decos = [];
  // where the words are: 'neon' (the shopfront) or 'bb' (the billboard down the street)
  let loc = 'bb', stay = 0, lastChorus = null, pan = 0, panTo = 0, skin = 'vinyl', lyr = null, said = -1;
  const SKINS = ['vinyl', 'led', 'paint', 'neon'];
  const SKIN_FONT = { vinyl: "'Bebas Neue', 'Inter Tight', sans-serif", led: "'VT323', monospace", paint: "'Permanent Marker', cursive", neon: "'Pacifico', cursive" };
  const paint = () => { const p = palette(ctx); root.style.setProperty('--acc', p.accent); root.style.setProperty('--ink', p.ink); };
  const pics = artCycler(ctx, artFrame(bbArt), { tilt: 5 });
  const cover = () => { pics.track(); bbTag.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'now playing'; };
  paint(); cover();
  /** The slats turn over and the board comes back as a different ad. */
  function flip(next) {
    const swap = () => {
      bbBoard.classList.remove('s-' + skin);
      skin = next;
      if (skin !== 'vinyl') bbBoard.classList.add('s-' + skin);
      bbBoard.style.setProperty('--skin-bg', getComputedStyle(bbBoard).backgroundColor);
    };
    if (still) return swap();
    [...slats.children].forEach((sl, i) => anim(sl, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)', offset: 0.45 }, { transform: 'scaleX(1)', offset: 0.55 }, { transform: 'scaleX(0)' }], { duration: 560, delay: i * 18, easing: 'ease-in-out' }));
    setTimeout(swap, 280 + 7 * 18);
  }
  async function billboardTitle() {
    const fam = SKIN_FONT.vinyl;
    await fontReady("'Bebas Neue'");
    lyr = lyric(bbTxt, { text: ctx.track?.name || '♪', words: [] }, { family: fam, lineHeight: 0.92, maxSize: 400, gap: 0.22, timed: false, entrance: 'rise', hero: false });
  }
  const fontsIn = useFonts('Yellowtail', 'Tilt+Neon', 'Neonderthaw', 'Monoton');

  // little signs in the windows, each its own colour and temper
  function dressStreet() {
    for (const d of decos) d.forEach((x) => x.remove());
    decos = [];
    const cols = COLORS.slice().sort(() => Math.random() - 0.5);
    const items = [
      { html: 'OPEN', cls: 'boxed', x: 14, y: 70, s: 0.035, c: cols[0] },
      { svg: CUP, x: 30, y: 72, s: 0.06, c: cols[1] },
      { html: pick(['24 HRS', 'KOPI', 'LATE', 'BAR']), cls: 'vert', x: 0, y: 0, s: 0.042, c: cols[2], blade: true },
      { svg: ARROW, x: 79, y: 60, s: 0.05, c: cols[3] },
      { html: pick(['cold drinks', 'live music', 'open late', 'no vacancy']), x: 70, y: 18, s: 0.03, c: cols[4] },
    ];
    for (const it of items) {
      const pair = [real, ghost].map((side) => {
        const d = el('div', 'deco on ' + (it.cls || ''), it.blade ? side.blade : side.wall);
        if (it.svg) d.innerHTML = it.svg; else d.textContent = it.html;
        if (!it.blade) Object.assign(d.style, { left: it.x + '%', top: it.y + '%' });
        d.style.setProperty('--c', it.c);
        d.style.setProperty('--ds', Math.round(Math.min(root.clientWidth, root.clientHeight * 1.5) * it.s) + 'px');
        return d;
      });
      decos.push(pair);
    }
  }
  dressStreet();

  const heroOf = (words, kws) => {
    if (words.length < 3) return -1;
    const k = Object.keys(kws || {}).map(Number).find((i) => i < words.length);
    if (k != null) return k;
    let h = -1;
    words.forEach((w, i) => { if (w.replace(/\W/g, '').length >= 5 && (h < 0 || w.length > words[h].length)) h = i; });
    return h;
  };
  function makeSign(host, words, st, kws) {
    const hero = heroOf(words, kws);
    const board = el('div', 'board' + (st.box ? ' boxed' : '') + (st.marquee || st.box || chance(0.5) ? '' : ' clear'), host);
    const s = el('div', 'sign kk-lyric', board);
    const chars = [];
    words.forEach((w, i) => {
      const span = el('span', 'lw wait' + (kws[i] ? ` kw kw-${kws[i]}` : '') + (i === hero ? ' hero' : ''), s);
      const cs = [];
      for (const ch of w) cs.push(el('span', 'c', span, ch));
      chars.push(cs);
    });
    if (!board.classList.contains('clear')) {
      [[4, 8], [96, 8], [4, 92], [96, 92]].forEach(([x, y]) => { const b = el('span', 'bolt', board); Object.assign(b.style, { left: `calc(${x}% - var(--fs) * .06)`, top: `calc(${y}% - var(--fs) * .06)` }); });
      el('span', 'wire', board);
    }
    if (st.marquee) el('span', 'bulbs', board);
    return { board, s, chars };
  }

  function lightWord(i, quick) {
    if (!sign) return;
    const pairs = [sign.a, sign.b];
    const n = pairs[0].chars[i]?.length || 0;
    pairs.forEach((p) => p.chars[i]?.[0]?.parentNode.classList.remove('wait'));
    for (let k = 0; k < n; k++) {
      const on = (v) => pairs.forEach((p) => p.chars[i][k]?.classList.toggle('lit', v));
      const t0 = quick ? 0 : k * 28;
      if (!still && chance(sign.chorus ? 0.08 : 0.16)) {
        const id = sign.id;
        const at = (ms, v) => setTimeout(() => sign && sign.id === id && on(v), t0 + ms);
        at(0, true); at(50, false); at(110, true); at(150, false); at(rand(240, 480), true);
      } else if (t0) { const id = sign.id; setTimeout(() => sign && sign.id === id && on(true), t0); } else on(true);
    }
    if (sign.box && i === 0) [sign.a, sign.b].forEach((p) => p.board.classList.add('lit'));
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    pics.line(line);
    const chorus = !!line.isChorus;
    const was = loc;
    if (!line.isGap) {
      // move along the street at the seams: a new stretch, or into and out of the chorus
      if (stay <= 0 || (lastChorus !== null && chorus !== lastChorus)) { loc = loc === 'neon' ? 'bb' : 'neon'; stay = Math.floor(rand(2, 4)); }
      stay--; lastChorus = chorus;
    }
    bbBulbs.classList.toggle('on', chorus && loc === 'bb');
    if (sign) {
      const old = sign;
      if (chance(0.5)) {
        [old.a, old.b].forEach((p) => p.board.classList.add('dead'));
        [old.a, old.b].forEach((p) => anim(p.board, [{ opacity: 1 }, { opacity: 0.45, offset: 0.4 }, { opacity: 0 }], { duration: 380, fill: 'forwards' })); // dark, then gone before the next one is up
      } else {
        // a stutter, then out
        [old.a, old.b].forEach((p) => anim(p.board, [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 0.9 }, { opacity: 0.1 }, { opacity: 0.6 }, { opacity: 0 }], { duration: 380, easing: 'steps(6)', fill: 'forwards' }));
      }
      setTimeout(() => { old.a.board.remove(); old.b.board.remove(); }, 450);
      sign = null;
    }
    if (line.isGap) {
      pushTo = 0; camTo = 0;
      lamps.forEach((lp, i) => anim(lp, [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 500, delay: i * 90 }));
      return;
    }
    if (loc === 'bb') {
      panTo = 1; pushTo = 0.15; camTo = 0;
      const next = chorus ? (skin === 'neon' ? 'led' : 'neon') : pick(SKINS.filter((x) => x !== skin));
      flip(next);
      const fam = SKIN_FONT[next];
      await Promise.all([fontReady(fam), new Promise((r) => setTimeout(r, still ? 0 : 300))]);
      if (!alive()) return;
      lyr = lyric(bbTxt, line, { family: fam, lineHeight: next === 'neon' || next === 'paint' ? 1.15 : 0.92, maxSize: 400, gap: 0.22, upper: next === 'vinyl' || next === 'led' });
      if (said >= 0) lyr.light(said);
      return;
    }
    panTo = 0;
    if (was === 'bb') billboardTitle();
    const st = chorus ? MARQUEE : STYLES[ti++ % STYLES.length];
    await fontsIn;
    await fontReady(st.font, st.w);
    if (!alive()) return;
    const tall = root.clientWidth < root.clientHeight;
    const [x, y, wPct, tilt] = chorus ? [50, 36, tall ? 92 : 80, 0] : pick(tall ? SPOTS_TALL : SPOTS);
    const wall = real.wall;
    const words = line.words.map((w) => (st.case === 'upper' ? w.toUpperCase() : w));
    const W = wall.clientWidth * wPct / 100 * 0.82, H = wall.clientHeight * (chorus ? 0.5 : 0.38);
    const { size } = fitRows(words.join(' '), { family: st.font, weight: st.w, maxWidth: W, maxHeight: H, maxSize: H * 0.62 * (st.big || 1), lineHeight: st.lh });
    const fs = size * (st.small || 1) * rand(0.86, 1.02);
    const col = chorus ? '#ff3d8b' : pick(COLORS);
    const col2 = chorus ? '#ffb43d' : pick(COLORS.filter((c) => c !== col));
    const make = (host) => {
      const p = makeSign(host, words, st, line.kw || {});
      Object.assign(p.board.style, { left: x + '%', top: y + '%', maxWidth: wPct + '%', rotate: tilt + 'deg' });
      p.board.style.setProperty('--fs', fs + 'px');
      p.board.style.setProperty('--font', st.font);
      p.board.style.setProperty('--lh', st.lh);
      p.board.style.setProperty('--neon', col);
      p.board.style.setProperty('--neon2', col2);
      if (chance(0.25) && !chorus) p.s.classList.add('two');
      return p;
    };
    const a = make(real.wall), b = make(ghost.wall);
    // keep the sign inside the frame (where the camera will settle) and below the sat-nav up top,
    // and switch off any little window sign it would sit on
    {
      const rr = root.getBoundingClientRect(), br = a.board.getBoundingClientRect(), wall = real.wall;
      const settle = (pan - panTo) * 0.5 * world.offsetWidth;
      const L = br.left - rr.left + settle, R = L + br.width, T = br.top - rr.top, B = T + br.height;
      const top = rr.height * (tall ? 0.15 : 0.17), pad = rr.width * 0.03;
      let dx = 0, dy = 0;
      if (L < pad) dx = pad - L; else if (R > rr.width - pad) dx = rr.width - pad - R;
      if (T < top) dy = top - T; else if (B > rr.height * 0.66) dy = Math.max(top - T, rr.height * 0.66 - B);
      if (dx || dy) for (const p of [a, b]) Object.assign(p.board.style, { left: x + dx / wall.clientWidth * 100 + '%', top: y + dy / wall.clientHeight * 100 + '%' });
      const nb = a.board.getBoundingClientRect();
      for (const pair of decos) {
        const d = pair[0].getBoundingClientRect();
        const hit = d.right > nb.left - 12 && d.left < nb.right + 12 && d.bottom > nb.top - 12 && d.top < nb.bottom + 12;
        pair.forEach((e) => e.classList.toggle('hush', hit));
      }
    }
    if (a.s.classList.contains('two')) b.s.classList.add('two'); else b.s.classList.remove('two');
    sign = { a, b, id: Math.random(), chorus, box: st.box || st.marquee, col, tilt, sw: rand(0.4, 1.4), ph: rand(6) };
    glowSet = -1;
    b.board.style.rotate = tilt.toFixed(2) + 'deg'; // the reflection holds still: moving it re-filtered the whole puddle every frame
    // some signs come into focus, as if the camera pulled focus onto them
    if (!still && chance(0.35)) [a, b].forEach((p) => anim(p.board, [{ filter: 'blur(8px)', opacity: 0.4 }, { filter: 'blur(0)', opacity: 1 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }));
    real.spill.style.background = ghost.spill.style.background = `radial-gradient(ellipse ${wPct * 0.9}% 40% at ${x}% ${y}%, color-mix(in srgb, ${col} 30%, transparent), transparent 70%)`;
    // the camera drifts toward the sign that's on
    camTo = (50 - x) * 0.6;
    pushTo = chorus ? 1 : 0;
    if (!line.wordTimes?.length) words.forEach((_, i) => setTimeout(() => alive() && lightWord(i), i * Math.min(260, line.duration * 0.5 / words.length)));
    else lightWord(0);
    if (chorus && !line.prevLine?.isChorus) {
      setTimeout(() => {
        if (!alive() || !sign) return;
        const h = el('div', 'heart', a.board);
        h.innerHTML = '<svg viewBox="0 0 40 40"><path d="M20 34 C 6 24 2 16 6 10 C 10 4 18 6 20 12 C 22 6 30 4 34 10 C 38 16 34 24 20 34 Z"/></svg>';
        Object.assign(h.style, { right: `calc(var(--fs) * -.5)`, top: `calc(var(--fs) * -.8)` });
        anim(h, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 1 }], 600);
      }, 500);
    }
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; if (loc === 'bb') lyr?.light(index); else lightWord(index); },
    onColors: paint,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt, beat, playing }) {
      if (!dt) return;
      const ms = dt * 1000;
      camT += dt;
      kick *= Math.pow(0.03, dt);
      glow += ((0.85 + beat.energy * 0.3 + kick * 0.25 * beat.level) - glow) * Math.min(1, ms / 60);
      // the glow only steps a few times a second, and only on the sign itself: setting it on the
      // whole street every frame restyled and repainted everything (the reflection too)
      glowT += dt;
      const gq = Math.round(glow * 12) / 12;
      if (sign && glowT > 0.15 && gq !== glowSet) { glowT = 0; glowSet = gq; sign.a.board.style.setProperty('--glow', gq.toFixed(3)); sign.b.board.style.setProperty('--glow', gq.toFixed(3)); }
      camX += (camTo - camX) * Math.min(1, dt * 0.6);
      // tracking shot along the street, eased so it starts and lands gently
      const dp = panTo - pan;
      pan += Math.sign(dp) * Math.min(Math.abs(dp), dt * (0.25 + 1.6 * Math.sin(Math.PI * clamp(Math.min(pan, 1 - pan) * 2 + 0.15, 0, 1)) ));
      push += (pushTo - push) * Math.min(1, dt * 0.8);
      if (!still && sign) {
        // hanging signs sway a little on their wires
        const sw = Math.sin(camT * 0.9 * sign.sw + sign.ph) * 0.8 * sign.sw;
        sign.a.board.style.rotate = (sign.tilt + sw).toFixed(2) + 'deg';
      }
      if (!still) {
        world.style.transformOrigin = `${(25 + pan * 50).toFixed(2)}% 60%`;
        world.style.transform = `translateX(${(-pan * 50 + camX * 0.06 + Math.sin(camT * 0.1) * 0.3).toFixed(3)}%) scale(${(1.02 + push * 0.05).toFixed(4)})`;
        far.style.transform = `translateX(${(pan * 14 - camX * 0.04).toFixed(2)}%)`;
      } else {
        pan = panTo;
        world.style.transformOrigin = `${25 + pan * 50}% 60%`;
        world.style.transform = `translateX(${-pan * 50}%)`;
      }
      // the window signs have tempers
      if (chance(dt * 0.8) && decos.length) {
        const pair = pick(decos);
        pair.forEach((d) => d.classList.remove('on'));
        setTimeout(() => pair.forEach((d) => d.classList.add('on')), rand(60, 400));
      }
      // the puddle ripple stays put: re-seeding it re-filtered the whole mirrored street every 0.12s
      const { g, w, h } = rain;
      g.clearRect(0, 0, w, h);
      g.lineWidth = 1;
      for (const d of drops) {
        if (playing) { d.y += d.v * ms / 650 * (0.6 + d.z * 0.6); d.x -= ms / 9000; }
        if (d.y > 0.7 + d.z * 0.3) { if (chance(0.3)) splashes.push({ x: d.x * w, y: d.y * h, t: 0 }); d.y = -0.05; d.x = Math.random() * 1.1; }
        if (d.x < -0.05) d.x = 1.05;
        g.strokeStyle = `rgba(200,210,235,${(0.12 + d.z * 0.22).toFixed(2)})`;
        g.beginPath(); g.moveTo(d.x * w, d.y * h); g.lineTo(d.x * w - 2 * d.z, d.y * h + 10 + 14 * d.z); g.stroke();
      }
      g.strokeStyle = 'rgba(210,220,240,.35)';
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.t += dt;
        if (s.t > 0.4) { splashes.splice(i, 1); continue; }
        g.beginPath(); g.ellipse(s.x, s.y, 2 + s.t * 30, 1 + s.t * 6, 0, 0, 7); g.stroke();
      }
    },
    onPause(p) { root.classList.toggle('paused', !!p); },
    onTrack() { if (sign) { sign.a.board.remove(); sign.b.board.remove(); } sign = null; dressStreet(); nameShop(); cover(); paint(); billboardTitle(); },
    onReset() { bbTxt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); rain.destroy(); ro.disconnect(); },
  };
}
