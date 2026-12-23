// Writing Desk: a desk at night under a green lamp, with the typewriter at
// one end and an open diary at the other. The camera slides along the desk
// between them at the song's seams: one stretch is hammered out key by key
// (ding, carriage return, the sheet ripped out and balled up or tossed when
// it's full), the next is handwritten in the diary in gel pen, with stickers
// on the loaded words, doodles in the margins and page turns. Now and then a
// short line arrives as a text instead: the phone buzzes on the wood and the
// lyric sits in the notification. The chorus leans in, wherever it lands.
import { el, css, anim, rand, chance, pick, sequencer, clamp, fontReady, useFonts, noise, lyric, songBits } from './lib.js';
import { coversFor } from './art.js';


// the collage: the desk, the wall, the machine and the phone are cut from card and
// paper (grain, cut edges, tape, soft paper shadows) instead of chrome and glow
const WGRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .25  0 0 0 .55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
const WSH = '0 4px 8px rgba(10,6,2,.4), 0 18px 30px rgba(10,6,2,.28)';
const WP = (c) => `background: ${c}; background-image: ${WGRAIN}; background-blend-mode: multiply;`;

css('typewriter', `
.sc-typewriter { overflow: hidden; background: #160d07; }
.sc-typewriter::after { content: ''; position: absolute; inset: 0; z-index: 4; pointer-events: none; background: radial-gradient(ellipse 55% 50% at 52% 28%, rgba(255,205,130,.12), transparent 70%), radial-gradient(ellipse at 55% 40%, transparent 40%, rgba(8,4,2,.68)); } /* the lamp's pool on the desk, falling off into the dark room */
.sc-typewriter .cam { position: absolute; inset: 0; transform-origin: 50% 45%; }
.sc-typewriter .world { position: absolute; left: 0; top: 0; width: 200%; height: 100%; background:
  radial-gradient(ellipse 30% 55% at 31% 28%, rgba(255,214,150,.30), transparent 70%),
  radial-gradient(ellipse 28% 60% at 74% 34%, rgba(255,214,150,.26), transparent 70%),
  repeating-linear-gradient(92deg, rgba(0,0,0,.10) 0 2px, transparent 2px 9px, rgba(255,255,255,.03) 9px 10px, transparent 10px 23px),
  linear-gradient(170deg, #5a3a24, #2e1d12 55%, #160d07); }
.sc-typewriter .station { position: absolute; top: 0; width: 50%; height: 100%; overflow: hidden; }
.sc-typewriter .station.tw { left: 0; } .sc-typewriter .station.dy { left: 50%; }
.sc-typewriter .lamp { position: absolute; left: 50%; top: -3%; width: 34vmin; height: 20vmin; translate: -50% 0; z-index: 3; pointer-events: none; }
.sc-typewriter .lamp::before { content: ''; position: absolute; inset: 0; clip-path: polygon(28% 0, 72% 0, 100% 100%, 0 100%); background: linear-gradient(90deg, #12291f, #2f5a45 45%, #0d1d16); }
.sc-typewriter .lamp::after { content: ''; position: absolute; left: 4%; right: 4%; bottom: -6%; height: 16%; border-radius: 50%; background: radial-gradient(closest-side, #fff6d8, #ffd98a 55%, rgba(255,200,120,0)); filter: blur(2px); }
.sc-typewriter .rig { position: absolute; left: 0; top: 0; width: 1000px; height: 1000px; transform-origin: 0 0; will-change: transform; }
.sc-typewriter .shadow { position: absolute; left: 0; top: 820px; width: 1000px; height: 260px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.65), transparent); filter: blur(10px); }

/* carriage: paper + platen, steps left as it types */
.sc-typewriter .carriage { position: absolute; left: 0; top: 0; width: 0; height: 1000px; will-change: transform; }
.sc-typewriter .paper { position: absolute; bottom: 430px; left: 0; padding: 70px var(--pad) 40px; color: #1c1a1a; transform-origin: 50% 100%;
  box-shadow: 0 30px 50px -20px rgba(0,0,0,.55), 0 2px 6px rgba(0,0,0,.25); }
.sc-typewriter .paper::before { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(0,0,0,.05), transparent 8%, transparent 92%, rgba(0,0,0,.06)), linear-gradient(transparent 70%, rgba(0,0,0,.14)); }
.sc-typewriter .paper.p-plain { background: #f7f2e7; }
.sc-typewriter .paper.p-legal { background: #f5e9a8 repeating-linear-gradient(transparent 0 calc(var(--lh) - 2px), rgba(60,110,170,.35) calc(var(--lh) - 2px) var(--lh)) 0 calc(70px + var(--lh) * .12); }
.sc-typewriter .paper.p-legal::after { content: ''; position: absolute; top: 0; bottom: 0; left: calc(var(--pad) * .6); width: 2px; background: rgba(200,40,40,.45); box-shadow: 5px 0 rgba(200,40,40,.3); }
.sc-typewriter .paper.p-onion { background: #e9ece6; }
.sc-typewriter .paper.p-blue { background: #e6edf3 linear-gradient(90deg, transparent calc(100% - 26px), rgba(0,0,0,.04) calc(100% - 26px)); }
.sc-typewriter .paper .holes { position: absolute; left: 14px; top: 0; bottom: 0; width: 18px; background: radial-gradient(circle 7px at 9px 50%, #2e1d12 6px, transparent 7.5px) 0 0 / 18px 160px repeat-y; opacity: .9; }
.sc-typewriter .paper .ring { position: absolute; width: 150px; height: 150px; border-radius: 50%; border: 9px solid rgba(120,70,30,.13); border-left-color: rgba(120,70,30,.05); filter: blur(.6px); }
.sc-typewriter .row { height: var(--lh); white-space: pre; font: var(--fw) var(--fs)/var(--lh) var(--ff); position: relative; }
.sc-typewriter .row { transition: opacity .5s; } .sc-typewriter .row.past { opacity: .62; } /* typed ink stays on the page: earlier lines step back, they do not fade away */
.sc-typewriter .hdr { white-space: pre; font: var(--fw) calc(var(--fs) * .78)/1 var(--ff); color: #6b6258; letter-spacing: .08em; text-transform: uppercase; margin-bottom: calc(var(--lh) * .9); padding-bottom: 10px; border-bottom: 2px solid rgba(0,0,0,.18); width: calc(var(--cw) * 22); }
.sc-typewriter .ch { display: inline-block; width: var(--cw); text-align: center; position: relative; }
.sc-typewriter .ch.red { color: #b3201c; }
.sc-typewriter .row.dry .ch { opacity: .55 !important; filter: blur(.3px); }
.sc-typewriter .row.caps { text-transform: uppercase; letter-spacing: 0; }
.sc-typewriter .ch.kw { text-shadow: .7px .3px 0 currentColor, -.4px 0 0 currentColor; }
.sc-typewriter .ch.kw::after { content: ''; position: absolute; left: -1px; right: -1px; bottom: .14em; height: 2px; background: currentColor; opacity: .75; }
.sc-typewriter .ch .x { position: absolute; left: 0; right: 0; top: 0; color: #1c1a1a; }
.sc-typewriter .platen { position: absolute; top: 548px; height: 64px; border-radius: 32px; z-index: 2;
  background: linear-gradient(#5a5a5a, #1a1a1a 30%, #050505 55%, #2b2b2b 85%, #6a6a6a); box-shadow: 0 14px 22px rgba(0,0,0,.55); }
.sc-typewriter .platen::before, .sc-typewriter .platen::after { content: ''; position: absolute; top: -10px; width: 54px; height: 84px; border-radius: 14px;
  background: linear-gradient(90deg, #1b1b1b, #6a6a6a 35%, #2a2a2a 70%, #111); box-shadow: 0 10px 18px rgba(0,0,0,.5); }
.sc-typewriter .platen::before { left: -46px; } .sc-typewriter .platen::after { right: -46px; }
.sc-typewriter .lever { position: absolute; top: 470px; width: 150px; height: 20px; border-radius: 10px; z-index: 3; transform-origin: 100% 50%; rotate: -14deg;
  background: linear-gradient(#f4f4f4, #9a9a9a 45%, #5a5a5a 60%, #d8d8d8); box-shadow: 0 8px 12px rgba(0,0,0,.45); }
.sc-typewriter .lever::before { content: ''; position: absolute; left: -16px; top: -8px; width: 36px; height: 36px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff, #8b8b8b 60%, #444); }
.sc-typewriter .scale { position: absolute; top: 538px; height: 12px; z-index: 3; background: repeating-linear-gradient(90deg, #d9d2c0 0 1px, transparent 1px var(--cw)), linear-gradient(#e9e3d3, #b8b09b); border-radius: 2px; opacity: .9; }

/* machine body */
.sc-typewriter .body { position: absolute; left: 30px; top: 590px; width: 940px; height: 410px; clip-path: polygon(10% 0, 90% 0, 100% 100%, 0 100%);
  background: radial-gradient(ellipse 50% 30% at 50% 0%, rgba(255,255,255,.18), transparent 70%), linear-gradient(#2c3a33, #18221d 30%, #0d1310 80%); }
.sc-typewriter .body::before { content: ''; position: absolute; left: 10%; right: 10%; top: 0; height: 3px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent); }
.sc-typewriter .basket { position: absolute; left: 330px; top: 590px; width: 340px; height: 120px; overflow: hidden; z-index: 1; }
.sc-typewriter .basket::before { content: ''; position: absolute; left: 0; top: -170px; width: 340px; height: 340px; border-radius: 50%;
  background: repeating-conic-gradient(from 90deg at 50% 50%, #9a9a9a 0 .6deg, #1a1a1a .6deg 4deg); -webkit-mask: radial-gradient(circle, transparent 38%, #000 39%, #000 70%, transparent 71%); mask: radial-gradient(circle, transparent 38%, #000 39%, #000 70%, transparent 71%); opacity: .75; }
.sc-typewriter .spool { position: absolute; top: 606px; width: 120px; height: 66px; border-radius: 50%; z-index: 1;
  background: radial-gradient(ellipse at 50% 50%, #ddd 0 10%, #222 12%, #222 30%, #3b0f0f 32%, #170606 66%, #6b6b6b 68%, #2a2a2a 76%, transparent 78%); }
.sc-typewriter .badge { position: absolute; left: 430px; top: 712px; width: 140px; z-index: 1; text-align: center; font: 700 15px/1 'Playfair Display', serif; letter-spacing: .32em; color: #e9d9a8; text-shadow: 0 1px 0 rgba(0,0,0,.7); opacity: .85; }
.sc-typewriter .guide { position: absolute; left: 474px; top: 536px; width: 52px; height: 30px; z-index: 3; border-radius: 4px 4px 10px 10px;
  background: linear-gradient(rgba(220,230,240,.35), rgba(160,170,180,.2)); border: 1px solid rgba(255,255,255,.35); }
.sc-typewriter .ribbon { position: absolute; left: 448px; top: 552px; width: 104px; height: 12px; z-index: 3; background: linear-gradient(#111 50%, #8e1712 50%); opacity: .95; border-radius: 2px; }

/* keyboard, receding */
.sc-typewriter .kb { position: absolute; left: 90px; top: 742px; width: 820px; height: 250px; transform: perspective(900px) rotateX(34deg); transform-origin: 50% 0; z-index: 1; }
.sc-typewriter .krow { display: flex; justify-content: center; gap: 12px; margin-bottom: 10px; }
.sc-typewriter .krow:nth-child(2) { padding-left: 26px; } .sc-typewriter .krow:nth-child(3) { padding-left: 52px; } .sc-typewriter .krow:nth-child(4) { padding-left: 78px; }
.sc-typewriter .key { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; font: 700 19px/1 'Courier Prime', monospace; color: #f1ead8;
  background: radial-gradient(circle at 50% 32%, #3b3b3b, #0b0b0b 72%); box-shadow: 0 0 0 4px #c9c9c9, 0 0 0 6px #666, 0 10px 0 2px #050505, 0 16px 16px rgba(0,0,0,.6);
  transition: transform .05s, box-shadow .05s; }
.sc-typewriter .key.down { transform: translateY(7px); box-shadow: 0 0 0 4px #c9c9c9, 0 0 0 6px #666, 0 3px 0 2px #050505, 0 6px 8px rgba(0,0,0,.6); }
.sc-typewriter .space { margin: 4px auto 0; width: 420px; height: 30px; border-radius: 15px; background: linear-gradient(#e2e2e2, #8a8a8a 50%, #5a5a5a); box-shadow: 0 9px 0 #050505, 0 14px 14px rgba(0,0,0,.5); transition: transform .05s; }
.sc-typewriter .space.down { transform: translateY(6px); }
.sc-typewriter .bar { position: absolute; left: 497px; top: 540px; width: 6px; height: 120px; z-index: 2; background: linear-gradient(#e8e8e8, #777); transform-origin: 50% 100%; opacity: 0; border-radius: 3px; }
.sc-typewriter .ding { position: absolute; font: 700 30px 'Special Elite', monospace; color: #b3122e; pointer-events: none; z-index: 5; text-shadow: 0 1px 0 rgba(255,255,255,.5); } /* red ink: pale yellow vanished on the paper */
.sc-typewriter .fly { position: absolute; z-index: 6; pointer-events: none; }

.sc-typewriter .dy .persp { position: absolute; inset: 0; perspective: 1400px; perspective-origin: 50% 20%; }
.sc-typewriter .dy .book { position: absolute; left: 50%; top: var(--btop); width: var(--bw); height: var(--bh); translate: -50% -50%; transform: rotateX(14deg) rotateZ(-1.5deg) scale(calc(1 + var(--push, 0) * .05)); transform-style: preserve-3d;
  border-radius: 10px; background: linear-gradient(#7b2f6e, #561f4d); padding: 10px; box-shadow: 0 30px 60px -10px rgba(60,10,40,.6), 0 8px 16px rgba(60,10,40,.4); transition: transform 1.2s cubic-bezier(.3,.7,.2,1); }
.sc-typewriter .dy .spread { position: absolute; inset: 10px; display: grid; grid-template-columns: 1fr 1fr; transform-style: preserve-3d; }
.sc-typewriter .dy .pg { position: relative; overflow: hidden; background:
  linear-gradient(transparent calc(var(--rule) - 1.5px), rgba(110,150,220,.32) calc(var(--rule) - 1.5px), rgba(110,150,220,.32) var(--rule)) 0 calc(var(--rule) * 1.6) / 100% var(--rule), #fffdf6; }
.sc-typewriter .dy .pg.l { border-radius: 4px 0 0 4px; box-shadow: inset -30px 0 30px -22px rgba(0,0,0,.4); }
.sc-typewriter .dy .pg.r { border-radius: 0 4px 4px 0; box-shadow: inset 30px 0 30px -22px rgba(0,0,0,.4); }
.sc-typewriter .dy .pg.l::before { content: ''; position: absolute; left: 8%; top: 0; bottom: 0; width: 1.5px; background: rgba(230,90,110,.45); }
.sc-typewriter .dy .bm { position: absolute; left: 51%; top: -14px; width: 16px; height: 110%; background: linear-gradient(90deg, #a0215a, #d6407e, #a0215a); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 96%, 0 100%); z-index: 4; opacity: .9; transform: translateZ(2px); }
.sc-typewriter .dy .date { position: absolute; left: 12%; top: 3%; font: 700 calc(var(--rule) * 1.1) / 1 'Caveat', cursive; color: #c2347c; white-space: nowrap; }
.sc-typewriter .dy .entry { position: absolute; display: flex; transform-origin: 0 50%; }
.sc-typewriter .dy .entry .txt { flex: 1; min-height: 0; position: relative; --ljust: flex-start; --lalign: left; --ghost: 0; --gblur: 1px; color: var(--pen); }
.sc-typewriter .dy .entry .txt .lw:not(.wait) { animation: kk-dy .32s ease-out; }
@keyframes kk-dy { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -6% -20% 0); } }
.sc-typewriter .dy .entry.chorus .txt .lw:not(.wait) { background: linear-gradient(transparent 40%, var(--hl) 40%, var(--hl) 86%, transparent 86%); }
.sc-typewriter .dy .ring { position: absolute; pointer-events: none; overflow: visible; }
.sc-typewriter .dy .ring path, .sc-typewriter .dy .doodle path { fill: none; stroke: var(--pen); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.sc-typewriter .dy .draw path { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: kk-draw 1.1s ease-out forwards; }
@keyframes kk-draw { to { stroke-dashoffset: 0; } }
.sc-typewriter .dy .doodle { position: absolute; pointer-events: none; overflow: visible; opacity: .85; }
.sc-typewriter .dy .stk { position: absolute; z-index: 3; filter: drop-shadow(2px 5px 4px rgba(60,10,40,.35)); pointer-events: none; }
.sc-typewriter .dy .stk path { stroke: #fff; stroke-width: 9; stroke-linejoin: round; paint-order: stroke; }
.sc-typewriter .dy .stk .face { fill: none; stroke: #5a3a00; stroke-width: 4; stroke-linecap: round; paint-order: normal; }
.sc-typewriter .dy .stk .shine { fill: rgba(255,255,255,.55); stroke: none; }
.sc-typewriter .dy .washi { position: absolute; height: calc(var(--rule) * .9); z-index: 3; opacity: .85; background: repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 8px, transparent 8px 16px), var(--wc);
  clip-path: polygon(0 10%, 3% 0, 6% 12%, 100% 0, 97% 90%, 100% 100%, 0 100%, 3% 88%); }
.sc-typewriter .dy .snap { position: absolute; background: #fff; padding: 6px 6px 18px; box-shadow: 2px 6px 10px rgba(0,0,0,.25); z-index: 2; }
.sc-typewriter .dy .snap img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }
.sc-typewriter .dy .leaf { position: absolute; top: 0; bottom: 0; transform-style: preserve-3d; transform-origin: 0 50%; z-index: 5; }
.sc-typewriter .dy .leaf > div { position: absolute; inset: 0; backface-visibility: hidden; }
.sc-typewriter .dy .leaf .back { transform: rotateY(180deg); }
.sc-typewriter .dy.tall .spread { grid-template-columns: 1fr; }
.sc-typewriter .dy.tall .pg.l { display: none; }
.sc-typewriter .dy.tall .pg.r { border-radius: 4px; }
.sc-typewriter .dy.tall .bm { left: auto; right: 3%; }

/* desk things round the diary */
.sc-typewriter .dy .env { position: absolute; left: -3%; bottom: 9%; width: 30%; aspect-ratio: 1.6; rotate: -14deg; background: linear-gradient(160deg, #f1e6cf, #d9c7a2); box-shadow: 0 14px 24px rgba(0,0,0,.5); }
.sc-typewriter .dy .env::before { content: ''; position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 50% 58%); background: linear-gradient(#e6d6b4, #cdb98f); filter: drop-shadow(0 2px 2px rgba(0,0,0,.2)); }
.sc-typewriter .dy .env::after { content: ''; position: absolute; left: 50%; top: 52%; width: 16%; aspect-ratio: 1; translate: -50% -50%; border-radius: 46% 54% 50% 48%; background: radial-gradient(circle at 40% 35%, #d8484a, #8e1717 70%); box-shadow: 0 2px 4px rgba(0,0,0,.4); }
.sc-typewriter .dy .pencil { position: absolute; right: -6%; top: 12%; width: 38%; height: 2.2vmin; rotate: 62deg; border-radius: 0 40% 40% 0; background: linear-gradient(#f6cf3a, #e0a91c 50%, #b88512); box-shadow: 0 8px 12px rgba(0,0,0,.45); clip-path: polygon(8% 0, 100% 0, 100% 100%, 8% 100%, 0 50%); }
.sc-typewriter .dy .mugring { position: absolute; left: 4%; top: 6%; width: 18vmin; aspect-ratio: 1; border-radius: 50%; border: 1.4vmin solid rgba(70,35,15,.35); border-right-color: rgba(70,35,15,.12); filter: blur(1px); }

/* the phone face up on the desk */
.sc-typewriter .ph { position: absolute; z-index: 6; width: var(--pw); height: calc(var(--pw) * 2.05); border-radius: calc(var(--pw) * .15); background: #0b0b0d; box-shadow: 0 40px 70px -10px rgba(0,0,0,.75), 0 0 0 2px #2c2c30, inset 0 0 0 1px #4a4a50; }
.sc-typewriter .ph .scr { position: absolute; inset: calc(var(--pw) * .035); border-radius: calc(var(--pw) * .12); overflow: hidden; color: #fff;
  background: linear-gradient(rgba(10,10,20,.35), rgba(10,10,20,.6)), var(--wall, linear-gradient(160deg, #3a2b6b, #b0456e)); background-size: cover; background-position: center; }
.sc-typewriter .ph .scr::before { content: ''; position: absolute; left: 50%; top: 2.2%; width: 30%; height: 3.4%; translate: -50% 0; border-radius: 99px; background: #000; }
.sc-typewriter .ph .clk { position: absolute; left: 0; right: 0; top: 12%; text-align: center; font: 600 calc(var(--pw) * .22) / 1 'Schibsted Grotesk', sans-serif; letter-spacing: -.02em; text-shadow: 0 2px 10px rgba(0,0,0,.3); }
.sc-typewriter .ph .day { position: absolute; left: 0; right: 0; top: 8%; text-align: center; font: 500 calc(var(--pw) * .05) / 1 'Schibsted Grotesk', sans-serif; opacity: .85; }
.sc-typewriter .ph .note { position: absolute; left: 4.5%; right: 4.5%; top: 36%; padding: calc(var(--pw) * .045) calc(var(--pw) * .05); border-radius: calc(var(--pw) * .07); background: rgba(246,246,250,.88); color: #111; box-shadow: 0 6px 20px rgba(0,0,0,.25); }
.sc-typewriter .ph .note .hd { display: flex; align-items: center; gap: .5em; font: 600 calc(var(--pw) * .042) / 1 'Schibsted Grotesk', sans-serif; color: #666; letter-spacing: .04em; }
.sc-typewriter .ph .note .hd i { width: 1.5em; height: 1.5em; border-radius: .4em; background: linear-gradient(#5df07a, #20c447); }
.sc-typewriter .ph .note .hd em { margin-left: auto; font-style: normal; letter-spacing: 0; }
.sc-typewriter .ph .note .who { display: block; margin: .55em 0 .2em; font: 700 calc(var(--pw) * .062) / 1.1 'Schibsted Grotesk', sans-serif; }
.sc-typewriter .ph .note .msg { position: relative; height: calc(var(--pw) * .5); --ljust: flex-start; --lalign: left; --ghost: 0; }
/* the wall above the desk: a cork board, a tear-off calendar, fairy lights */
.sc-typewriter .wall { position: absolute; left: 0; top: -100%; width: 100%; height: 100%; background:
  radial-gradient(ellipse 38% 55% at 25% 100%, rgba(255,214,150,.24), transparent 70%),
  radial-gradient(ellipse 38% 55% at 75% 100%, rgba(255,214,150,.2), transparent 70%),
  repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 3px, transparent 3px 60px),
  linear-gradient(#1a140f, #3b2c21 80%, #2a1c12); }
.sc-typewriter .wall::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 3%; background: linear-gradient(#6b4a30, #2e1d12); box-shadow: 0 -6px 14px rgba(0,0,0,.4); }
.sc-typewriter .wall .lights { position: absolute; left: 0; right: 0; top: 2%; height: 9%; pointer-events: none;
  background: radial-gradient(circle at 50% 70%, #fff3c4 0 6%, rgba(255,200,110,.55) 10%, transparent 30%) 0 0 / 4.2% 100% repeat-x; filter: blur(.4px); }
.sc-typewriter .wall .lights::before { content: ''; position: absolute; left: 0; right: 0; top: 30%; height: 40%; border-bottom: 2px solid rgba(20,15,10,.8); border-radius: 0 0 50% 50% / 0 0 100% 100%; }
.sc-typewriter .wall .half { position: absolute; top: 0; width: 50%; height: 100%; overflow: hidden; }
.sc-typewriter .wall .half.l { left: 0; } .sc-typewriter .wall .half.r { left: 50%; }
.sc-typewriter .wall .board { position: absolute; left: 5%; right: 5%; top: 12%; bottom: 8%; border: 1.3vmin solid #5d3b22; border-radius: 6px;
  background: radial-gradient(circle at 30% 30%, rgba(0,0,0,.12) 0 1px, transparent 1.5px) 0 0 / 7px 7px, radial-gradient(circle at 70% 60%, rgba(255,255,255,.08) 0 1px, transparent 1.5px) 0 0 / 11px 11px, linear-gradient(140deg, #c49463, #a8774a);
  box-shadow: inset 0 0 40px rgba(60,30,10,.5), 0 20px 40px rgba(0,0,0,.5); }
.sc-typewriter .wall .note { position: absolute; left: 50%; top: 50%; translate: -50% -50%; display: flex; padding: 5% 6%; z-index: 2; box-shadow: 0 14px 24px -8px rgba(0,0,0,.55);
  transition: left .9s cubic-bezier(.5,0,.2,1), top .9s cubic-bezier(.5,0,.2,1), scale .9s cubic-bezier(.5,0,.2,1), rotate .9s, opacity .6s; }
.sc-typewriter .wall .note.old { z-index: 1; }
.sc-typewriter .wall .note .txt { flex: 1; min-height: 0; position: relative; color: var(--ink); --ljust: center; --lalign: center; --ghost: 0; }
.sc-typewriter .wall .note.sticky { background: linear-gradient(170deg, var(--bg), color-mix(in srgb, var(--bg), #000 8%)); aspect-ratio: 1; }
.sc-typewriter .wall .note.index { background: #fbfaf4 linear-gradient(transparent 21%, rgba(220,60,60,.5) 21% 22%, transparent 22%), #fbfaf4; aspect-ratio: 1.6; padding-top: 15%; }
.sc-typewriter .wall .note.index .txt { background: repeating-linear-gradient(transparent 0 calc(25% - 1px), rgba(80,130,200,.3) calc(25% - 1px) 25%); }
.sc-typewriter .wall .note.torn { background: #fffdf6 linear-gradient(90deg, transparent 12%, rgba(230,90,110,.4) 12% 12.6%, transparent 12.6%); aspect-ratio: 1.25; padding-left: 16%;
  clip-path: polygon(0 0, 100% 0, 100% 94%, 94% 98%, 88% 93%, 81% 99%, 74% 94%, 66% 98%, 58% 93%, 50% 99%, 42% 94%, 34% 98%, 26% 93%, 18% 99%, 10% 94%, 4% 98%, 0 94%); }
.sc-typewriter .wall .note.photo { background: #fff; aspect-ratio: .8; flex-direction: column; padding: 5% 5% 0; }
.sc-typewriter .wall .note.photo img { width: 100%; aspect-ratio: 1; object-fit: cover; display: block; filter: sepia(.25) saturate(1.1); }
.sc-typewriter .wall .note.photo .txt { margin: 3% 0; }
.sc-typewriter .wall .pinhead { position: absolute; left: 50%; top: 2%; width: 2.6vmin; height: 2.6vmin; translate: -50% 0; border-radius: 50%; z-index: 3;
  background: radial-gradient(circle at 35% 30%, #fff 0 8%, var(--pc) 30%, color-mix(in srgb, var(--pc), #000 45%) 80%); box-shadow: 2px 4px 4px rgba(0,0,0,.45); }
.sc-typewriter .wall .scrib { position: absolute; padding: 1.2vmin 1.6vmin; font: 400 3.2vmin/1.05 'Reenie Beanie', 'Caveat', cursive; color: #2b2b2b; box-shadow: 0 8px 14px -6px rgba(0,0,0,.5); }
.sc-typewriter .cal { position: absolute; left: 50%; top: 54%; translate: -50% -50%; width: var(--calw); aspect-ratio: .74; }
.sc-typewriter .cal .rings { position: absolute; left: 8%; right: 8%; top: -2.5%; height: 6%; z-index: 5;
  background: radial-gradient(ellipse 30% 45% at 50% 50%, transparent 0 40%, #c9c9c9 46%, #4a4a4a 62%, transparent 66%) 0 0 / 12.5% 100% repeat-x; }
.sc-typewriter .cal::before { content: ''; position: absolute; left: 50%; top: -9%; width: 2.2%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: #888; box-shadow: 0 2px 2px rgba(0,0,0,.6); }
.sc-typewriter .cal .page { position: absolute; inset: 0; display: flex; flex-direction: column; background: #fbf8f1; transform-origin: 50% 0; border-radius: 2px;
  box-shadow: 0 2px 0 #ece6d8, 0 4px 0 #dcd5c4, 0 6px 0 #cfc7b4, 0 22px 34px rgba(0,0,0,.55); }
.sc-typewriter .cal .page.gone { box-shadow: 0 10px 24px rgba(0,0,0,.35); }
.sc-typewriter .cal .mo { background: #c8312b; color: #fff; font: 400 calc(var(--calw) * .1)/1 'Bebas Neue', sans-serif; letter-spacing: .22em; text-align: center; padding: 8% 0 3%; }
.sc-typewriter .cal .num { font: 900 calc(var(--calw) * .3)/1 'Playfair Display', serif; text-align: center; color: #222; margin-top: 3%; }
.sc-typewriter .cal .page.red .num { color: #c8312b; }
.sc-typewriter .cal .wd { font: 400 calc(var(--calw) * .075)/1 'Bebas Neue', sans-serif; letter-spacing: .32em; text-align: center; color: #c8312b; margin: 1% 0 2%; }
.sc-typewriter .cal .memo { flex: 1; min-height: 0; position: relative; margin: 0 9% 7%; color: var(--ink); --ljust: center; --lalign: center; --ghost: 0;
  background: repeating-linear-gradient(transparent 0 calc(var(--calw) * .1 - 1px), rgba(0,0,0,.1) calc(var(--calw) * .1 - 1px) calc(var(--calw) * .1)); }
.sc-typewriter .cal .memo .pre { position: absolute; left: 0; right: 0; top: 30%; text-align: center; font: 400 calc(var(--calw) * .09)/1 'Reenie Beanie', 'Caveat', cursive; color: #555; }

/* a hand on the carriage lever */
.sc-typewriter .hand { display: none !important; position: absolute; left: -422px; top: 412px; width: 220px; height: 140px; z-index: 4; pointer-events: none; opacity: 0; filter: drop-shadow(0 12px 10px rgba(0,0,0,.5)); }
/* the ribbon tin */
.sc-typewriter .tin { position: absolute; left: 640px; top: 640px; width: 150px; height: 150px; z-index: 5; border-radius: 50%; display: grid; place-items: center; text-align: center;
  font: 400 22px/1 'Bebas Neue', sans-serif; letter-spacing: .14em; color: #f3e6c4; background: radial-gradient(circle at 40% 35%, #8b7a5a, #3b3122 70%); box-shadow: 0 0 0 6px #b9a679, 0 16px 20px rgba(0,0,0,.55); }
.sc-typewriter .tin b { display: block; width: 46px; height: 10px; margin: 6px auto 0; border-radius: 2px; }
/* red pen on the typed page */
.sc-typewriter .redx { position: absolute; height: 6px; z-index: 2; background: radial-gradient(circle at 50% 0, transparent 2.4px, #c4161c 2.6px 3.6px, transparent 3.8px) 0 0 / 8px 6px repeat-x, radial-gradient(circle at 50% 100%, transparent 2.4px, #c4161c 2.6px 3.6px, transparent 3.8px) 4px 0 / 8px 6px repeat-x; rotate: -1deg; }
.sc-typewriter .redw { position: absolute; white-space: nowrap; font: 400 calc(var(--fs) * 1.5)/1 'Reenie Beanie', 'Caveat', cursive; color: #c4161c; rotate: -4deg; z-index: 2; }
.sc-typewriter .redm { position: absolute; font: 700 calc(var(--fs) * 1.1)/1 'Caveat', cursive; color: #c4161c; rotate: -10deg; }

/* a postcard or an envelope on the desk, and the stack of sent ones */
.sc-typewriter .dy .post { position: absolute; left: 50%; top: var(--btop); width: var(--qw); height: var(--qh); translate: -50% -50%; z-index: 6; perspective: 1600px; }
.sc-typewriter .dy .post .flip { position: absolute; inset: 0; transform-style: preserve-3d; }
.sc-typewriter .dy .post .face { position: absolute; inset: 0; backface-visibility: hidden; border-radius: 4px; overflow: hidden; box-shadow: 0 30px 50px -10px rgba(0,0,0,.65); }
.sc-typewriter .dy .post .front { background: #222; }
.sc-typewriter .dy .post .front img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: saturate(1.3) contrast(1.05); }
.sc-typewriter .dy .post .front .gr { position: absolute; left: 6%; right: 6%; bottom: 8%; font: 400 calc(var(--qw) * .07)/1.1 'Pacifico', cursive; color: #fff; text-shadow: 3px 3px 0 #e8335f, 6px 6px 0 rgba(0,0,0,.35); rotate: -6deg; }
.sc-typewriter .dy .post .front .gr b { display: block; font: 400 calc(var(--qw) * .13)/1 'Bebas Neue', sans-serif; letter-spacing: .04em; text-shadow: 4px 4px 0 #ffb627, 8px 8px 0 rgba(0,0,0,.35); rotate: 3deg; margin-top: 2%; }
.sc-typewriter .dy .post .back { transform: rotateY(180deg); background: #fbf6ea; display: grid; grid-template-columns: 58% 42%; }
.sc-typewriter .dy .post.tall .back { grid-template-columns: 1fr; grid-template-rows: 62% 38%; }
.sc-typewriter .dy .post .m { position: relative; padding: 9% 6% 9% 8%; display: flex; }
.sc-typewriter .dy .post .m .txt, .sc-typewriter .dy .post .to .txt { flex: 1; min-height: 0; position: relative; color: var(--ink); --ljust: flex-start; --lalign: left; --ghost: 0; }
.sc-typewriter .dy .post .a { position: relative; border-left: 2px solid rgba(0,0,0,.25); margin: 8% 0; padding: 0 7%; }
.sc-typewriter .dy .post.tall .a { border-left: 0; border-top: 2px solid rgba(0,0,0,.25); margin: 0 8%; padding: 6% 0; }
.sc-typewriter .dy .post .a .ln { position: absolute; left: 7%; right: 7%; height: 1.5px; background: rgba(0,0,0,.35); }
.sc-typewriter .dy .post .a .nm { position: absolute; left: 9%; font: 400 calc(var(--qw) * .045)/1 'Reenie Beanie', 'Caveat', cursive; color: #333; white-space: nowrap; }
.sc-typewriter .dy .post .stamp { position: absolute; right: 6%; top: 7%; width: 19%; aspect-ratio: .82; padding: 2.2%; background: #fff; z-index: 2; box-shadow: 1px 2px 3px rgba(0,0,0,.3);
  outline: 4px dotted #fbf6ea; outline-offset: -2px; }
.sc-typewriter .dy .post.tall .stamp { width: 15%; }
.sc-typewriter .dy .post .stamp img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sc-typewriter .dy .post .pm { position: absolute; right: 14%; top: 12%; width: 30%; z-index: 3; overflow: visible; opacity: .78; }
.sc-typewriter .dy .post .pm * { fill: none; stroke: #1d2a5a; stroke-width: 2.4; }
.sc-typewriter .dy .post .pm text { fill: #1d2a5a; stroke: none; font: 700 11px 'Courier Prime', monospace; letter-spacing: 1px; }
.sc-typewriter .dy .post.letter .face { background: linear-gradient(160deg, #f3e8d0, #ddc9a2); }
.sc-typewriter .dy .post.letter .ret { position: absolute; left: 6%; top: 7%; font: 400 calc(var(--qw) * .04)/1.15 'Reenie Beanie', 'Caveat', cursive; color: #5a4a3a; white-space: pre; }
.sc-typewriter .dy .post.letter .to { position: absolute; left: 14%; right: 10%; top: 34%; bottom: 10%; display: flex; flex-direction: column; }
.sc-typewriter .dy .post.letter .to i { font: 700 calc(var(--qw) * .035)/1 'Courier Prime', monospace; font-style: normal; letter-spacing: .2em; color: #6b5a44; margin-bottom: 2%; }
.sc-typewriter .dy .post.letter .to .txt { background: repeating-linear-gradient(transparent 0 calc(33.3% - 2px), rgba(80,60,40,.3) calc(33.3% - 2px) 33.3%); }
.sc-typewriter .dy .post.letter .air { position: absolute; inset: 0; pointer-events: none; border: calc(var(--qw) * .018) solid transparent;
  border-image: repeating-linear-gradient(45deg, #c8312b 0 12px, transparent 12px 24px, #1d4e9e 24px 36px, transparent 36px 48px) 30; }
.sc-typewriter .dy .sent { position: absolute; right: 2%; bottom: 3%; width: 17%; aspect-ratio: 1.55; z-index: 1; }
.sc-typewriter .dy.tall .sent { right: auto; left: 3%; bottom: 1.5%; width: 30%; }
.sc-typewriter .dy .sent .lt { position: absolute; inset: 0; border-radius: 2px; background: linear-gradient(160deg, #f3e8d0, #d8c39a); box-shadow: 0 4px 8px rgba(0,0,0,.45); overflow: hidden; }
.sc-typewriter .dy .sent .lt::before { content: ''; position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 50% 55%); background: rgba(0,0,0,.08); }
.sc-typewriter .dy .sent .lt.pc { background: #fbf6ea; }
.sc-typewriter .dy .sent .lt.pc::before { clip-path: none; background: none; border-left: 1px solid rgba(0,0,0,.2); left: 58%; }
.sc-typewriter .dy .sent .lt img { position: absolute; right: 6%; top: 8%; width: 18%; aspect-ratio: .82; object-fit: cover; }
.sc-typewriter .dy .sent::after { content: ''; position: absolute; left: -4%; right: -4%; top: 48%; height: 2px; background: #b98a5a; z-index: 30; box-shadow: 0 1px 1px rgba(0,0,0,.4); }
@media (prefers-reduced-motion: reduce) { .sc-typewriter .wall .note { transition: none; } }
`);
css('typewriter-collage', `
.sc-typewriter .paper { box-shadow: ${WSH}; background-image: ${WGRAIN} !important; background-blend-mode: multiply; }
@property --tw-b { syntax: '<percentage>'; inherits: true; initial-value: 0%; }
.sc-typewriter .paper.burning { z-index: 3; animation: kk-tw-burn 1.45s cubic-bezier(.5,0,.8,.6) forwards;
  -webkit-mask: radial-gradient(circle at var(--bx) var(--by), transparent var(--tw-b), #000 calc(var(--tw-b) + 4%)); mask: radial-gradient(circle at var(--bx) var(--by), transparent var(--tw-b), #000 calc(var(--tw-b) + 4%)); }
.sc-typewriter .paper.burning::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(circle at var(--bx) var(--by), transparent var(--tw-b), #ffb43a calc(var(--tw-b) + 1%), #c2410c calc(var(--tw-b) + 3%), rgba(40,18,6,.85) calc(var(--tw-b) + 5%), rgba(90,50,20,.35) calc(var(--tw-b) + 11%), transparent calc(var(--tw-b) + 18%)); }
@keyframes kk-tw-burn { to { --tw-b: 150%; } }
.sc-typewriter .ember { position: absolute; z-index: 6; width: 5px; height: 5px; border-radius: 50%; background: #ffb43a; box-shadow: 0 0 8px 2px rgba(255,120,30,.8); pointer-events: none; }
.sc-typewriter .ph .note .hd i { background: #2fc556; }
.sc-typewriter .wall .board { box-shadow: ${WSH}; }
.sc-typewriter .tw-tape { position: absolute; z-index: 7; }
/* type that reads: a heavier strike on every face, and dry rows only a little faded */
.sc-typewriter .row { -webkit-text-stroke: .5px currentColor; }
.sc-typewriter .row.dry .ch { opacity: .74 !important; filter: none; }
/* collage entries in the diary: cut-out magazine letters, embossed label tape */
.sc-typewriter .dy .entry.clip .txt .lw { display: inline-block; padding: .04em .14em 0; margin: .03em .03em; color: #1a1714; background: #efe6d2; background-image: ${WGRAIN}; background-blend-mode: multiply; rotate: -2deg; clip-path: polygon(3% 5%, 97% 0, 100% 94%, 0 100%); filter: none; }
.sc-typewriter .dy .entry.clip .txt .lw:nth-child(4n+2) { background-color: #d6336c; color: #fff6ea; rotate: 3deg; font-family: 'Abril Fatface', serif; }
.sc-typewriter .dy .entry.clip .txt .lw:nth-child(4n+3) { background-color: #1f8a86; color: #fff6ea; rotate: -3.5deg; font-family: 'Special Elite', monospace; }
.sc-typewriter .dy .entry.clip .txt .lw:nth-child(4n) { background-color: #f2c94c; rotate: 1.5deg; font-family: 'Shrikhand', serif; }
.sc-typewriter .dy .entry.clip .txt .lw.wait { opacity: 0; }
.sc-typewriter .dy .entry.dymo .txt .lw { display: inline-block; padding: .14em .3em .06em; margin: .06em .02em; color: #fff8ee; background: var(--dymo, #c8302a); letter-spacing: .08em; text-shadow: 0 1px 0 rgba(0,0,0,.25); border-radius: 2px; }
.sc-typewriter .dy .entry.dymo .txt .lw.wait { opacity: 0; }
`);

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM,.'];
const MAX_COLS = 22;
const FS = 34, LH = FS * 1.5; // rig units
// one face per sheet: each machine change of typeface feels like a new page
const FACES = [
  { ff: "'Courier Prime', monospace", fam: "'Courier Prime'", fw: 700 },
  { ff: "'Special Elite', monospace", fam: "'Special Elite'", fw: 400 },
  { ff: "'Cutive Mono', monospace", fam: "'Cutive Mono'", fw: 400 },
  { ff: "'Courier Prime', monospace", fam: "'Courier Prime'", fw: 400 },
  { ff: "'Xanh Mono', monospace", fam: "'Xanh Mono'", fw: 400 },
  { ff: "'Syne Mono', monospace", fam: "'Syne Mono'", fw: 400 },
  { ff: "'Anonymous Pro', monospace", fam: "'Anonymous Pro'", fw: 700 },
  { ff: "'IBM Plex Mono', monospace", fam: "'IBM Plex Mono'", fw: 500 },
];
const PAPERS = ['p-plain', 'p-legal', 'p-onion', 'p-plain', 'p-blue'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

// ---- the diary's kit
const SVGNS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HANDS = [
  { fam: "'Caveat', cursive", w: 700, lh: 1.02 },
  { fam: "'Indie Flower', cursive", w: 400, lh: 1.15 },
  { fam: "'Patrick Hand', cursive", w: 400, lh: 1.1 },
  { fam: "'Gloria Hallelujah', cursive", w: 400, lh: 1.25 },
  { fam: "'Nanum Pen Script', cursive", w: 400, lh: 0.9 },
  { fam: "'Sue Ellen Francisco', cursive", w: 400, lh: 1.0 },
  { fam: "'Shadows Into Light', cursive", w: 400, lh: 1.1 },
  { fam: "'Reenie Beanie', cursive", w: 400, lh: 0.95 },
  { fam: "'Kalam', cursive", w: 400, lh: 1.15 },
  { fam: "'Covered By Your Grace', cursive", w: 400, lh: 1.05 },
  { fam: "'Nothing You Could Do', cursive", w: 400, lh: 1.35 },
];
// the wall's own hands: markers and pens on cards
const WALL_HANDS = [HANDS[0], HANDS[7], HANDS[8], HANDS[9], { fam: "'Permanent Marker', cursive", w: 400, lh: 1.1 }, { fam: "'Rock Salt', cursive", w: 400, lh: 1.3 }, HANDS[2]];
const NOTE_BG = ['#fff27a', '#ffd1e3', '#bfeaff', '#d4f7b8', '#ffd9a8', '#e6d4ff'];
const PIN_C = ['#e8335f', '#2f7bd9', '#25a35a', '#f2b51d', '#8a4fd1'];
const INKS = [['#111', '#8e1712', '#1c1a1a', 'BLACK/RED'], ['#1d2f6b', '#8e1712', '#1d2f6b', 'BLUE/RED'], ['#3b2266', '#b3201c', '#3b2266', 'VIOLET'], ['#0f3d2e', '#8e1712', '#14402f', 'GREEN'], ['#4a2a12', '#8e1712', '#4a2a12', 'BROWN']];
const HAND_SVG = '<svg viewBox="0 0 220 140"><path d="M0 34h96v84H0z" fill="#2b3550"/><path d="M0 34h96v10H0z" fill="#1d2440"/>' +
  '<path d="M92 48c22-12 60-12 86-4 18 6 26 16 18 26-6 8-24 8-40 6l4 14c2 12-10 18-20 12l-14-8c-12 8-26 8-34 0z" fill="#e2b48f" stroke="#a87652" stroke-width="2"/>' +
  '<path d="M128 56c14-2 30 0 40 4M126 66c12 0 24 2 32 6" stroke="#a87652" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const PENS = ['#4a2385', '#a8285f', '#18566c', '#232360', '#9c2a59', '#1f5a33', '#5c2fa8', '#a8352b']; // pen inks dark enough to read on white, even under a highlighter
const STICKERS = {
  heart: { d: 'M50 88C20 68 5 50 8 30 11 12 32 6 50 24 68 6 89 12 92 30 95 50 80 68 50 88z', c: ['#ff4f8b', '#ff7aa8', '#e8335f'] },
  star: { d: 'M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z', c: ['#ffd23f', '#ffb627', '#9fd8ff'] },
  moon: { d: 'M62 8a42 42 0 1 0 30 70A36 36 0 1 1 62 8z', c: ['#ffe48a', '#c9b6ff'] },
  flame: { d: 'M50 94c-22 0-36-16-34-36 2-18 16-24 18-44 10 10 14 20 12 30 6-4 10-10 10-18 14 12 24 28 22 42-2 16-12 26-28 26z', c: ['#ff7a2f', '#ff4d3d'] },
  bolt: { d: 'M58 4L18 56h26l-8 40 46-56H54z', c: ['#ffe14d', '#7bdff2'] },
  drop: { d: 'M50 6C36 30 20 48 20 64a30 30 0 0 0 60 0C80 48 64 30 50 6z', c: ['#7cc6ff', '#a3e4ff'] },
  flower: { d: 'M50 36a14 14 0 1 1 14-14 14 14 0 1 1 14 14 14 14 0 1 1-14 14 14 14 0 1 1-14 14 14 14 0 1 1-14-14 14 14 0 1 1-14-14 14 14 0 1 1 14-14 14 14 0 1 1 14 14z', c: ['#ff9ec7', '#c5a3ff', '#ffd166'] },
  cloud: { d: 'M28 78a20 20 0 0 1-2-40 26 26 0 0 1 50-6 22 22 0 0 1 2 46z', c: ['#ffffff', '#dff1ff'] },
  coin: { d: 'M50 8a42 42 0 1 1 0 84 42 42 0 1 1 0-84z', c: ['#ffcf3f'] },
  smile: { d: 'M50 8a42 42 0 1 1 0 84 42 42 0 1 1 0-84z', c: ['#ffe14d'] },
  sparkle: { d: 'M50 4c4 26 12 38 46 46-34 8-42 20-46 46-4-26-12-38-46-46 34-8 42-20 46-46z', c: ['#fff1a8', '#ffc2e2', '#bdf0ff'] },
};
const KIND_STICKER = { love: 'heart', fire: 'flame', light: 'star', dream: 'moon', cry: 'drop', rain: 'cloud', money: 'coin', shake: 'bolt', fast: 'bolt', up: 'cloud', dance: 'sparkle', cold: 'sparkle', dark: 'moon', break: 'bolt', down: 'drop' };
// who's texting

export default function typewriter(root, ctx) {
  root.classList.add('sc-typewriter');
  useFonts('Cutive+Mono', 'Indie+Flower', 'Patrick+Hand', 'Gloria+Hallelujah', 'Nanum+Pen+Script', 'Sue+Ellen+Francisco', 'Shadows+Into+Light',
    'Xanh+Mono', 'Syne+Mono', 'Anonymous+Pro:wght@700', 'IBM+Plex+Mono:wght@500', 'Reenie+Beanie', 'Kalam', 'Covered+By+Your+Grace', 'Nothing+You+Could+Do', 'Archivo+Black', 'Rubik+Mono+One', 'Abril+Fatface', 'Shrikhand', 'Special+Elite', 'Permanent+Marker');
  const cam = el('div', 'cam', root);
  const world = el('div', 'world', cam);
  const twSt = el('div', 'station tw', world);
  const dySt = el('div', 'station dy', world);
  el('div', 'lamp', world);

  // timers on the song's clock, so pausing freezes the typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const wait = (ms) => new Promise((r) => later(r, ms));
  const seq = sequencer();
  // never hold a line back for its font: lyric() resizes the words when the real face arrives
  const fontSoon = (fam, w) => Promise.race([fontReady(fam, w), wait(140)]);

  // ================= the typewriter =================
  const rig = el('div', 'rig', twSt);
  el('div', 'shadow', rig);
  el('div', 'body', rig);
  el('div', 'basket', rig);
  const spoolL = el('div', 'spool', rig); spoolL.style.left = '190px';
  const spoolR = el('div', 'spool', rig); spoolR.style.left = '690px';
  el('div', 'badge', rig, 'KOPI · 5');
  const carriage = el('div', 'carriage', rig);
  const platen = el('div', 'platen', carriage);
  const scale = el('div', 'scale', carriage);
  const lever = el('div', 'lever', carriage);
  const ribbon = el('div', 'ribbon', rig);
  el('div', 'guide', rig);
  const bar = el('div', 'bar', rig);
  const kb = el('div', 'kb', rig);
  const keyEls = {};
  ROWS.forEach((r) => { const row = el('div', 'krow', kb); for (const c of r) keyEls[c] = el('div', 'key', row, c); });
  const space = el('div', 'space', kb);

  let face = FACES[0], cw = 20, col = 0, rowEl = null, paper = null, rowsOnSheet = 0, sheetN = 0, lastChorus = false;
  let target = { x: 0 }, view = null, t = 0, push = 0, said = -1, typingWord = 0;
  let shot = '', shotUntil = 0, lastShot = '', shotRun = 0;
  let PW = 600, paperH = 600, inkSet = null;
  const wordBank = [];
  const hand = el('div', 'hand', carriage);
  hand.innerHTML = HAND_SVG;

  function measureFace() {
    cw = FS * 0.6;
    PW = MAX_COLS * cw + cw * 6;
    root.style.setProperty('--cw', cw + 'px');
    root.style.setProperty('--pad', cw * 3 + 'px');
    platen.style.width = PW + 80 + 'px'; platen.style.left = '-40px';
    scale.style.width = PW + 'px'; scale.style.left = '0px';
    lever.style.left = '-210px';
  }
  root.style.setProperty('--fs', FS + 'px');
  root.style.setProperty('--lh', LH + 'px');

  function setFace(f) {
    face = f;
    root.style.setProperty('--ff', f.ff);
    root.style.setProperty('--fw', f.fw);
    measureFace();
  }

  // the old sheet is ripped out: tossed over the shoulder, or balled up first
  function tossSheet(old) {
    const dir = chance(0.5) ? 1 : -1;
    const a = !still.matches && chance(0.5)
      ? anim(old, [
        { transform: 'none', borderRadius: '0', filter: 'none' },
        { transform: `translate(${dir * 40}px, -160px) rotate(${dir * 4}deg)`, offset: 0.2 },
        { transform: `translate(${dir * 90}px, -260px) scale(.32, .28) rotate(${dir * 160}deg)`, borderRadius: '42%', filter: 'brightness(.8) contrast(1.4)', offset: 0.55 },
        { transform: `translate(${dir * rand(500, 800)}px, 300px) scale(.2) rotate(${dir * 420}deg)`, borderRadius: '48%', filter: 'brightness(.7) contrast(1.4)' }],
      { duration: 1400, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'forwards' })
      : anim(old, [{ transform: 'none' }, { transform: `translate(${dir * rand(60, 140)}px, -120px) rotate(${dir * rand(3, 7)}deg)`, offset: 0.25 },
        { transform: `translate(${dir * rand(500, 900)}px, -1300px) rotate(${dir * rand(25, 50)}deg)` }], { duration: 1100, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    a.finished.then(() => old.remove(), () => old.remove());
  }

  // the chorus can set the full sheet alight: it burns away from one edge, embers going up, and the
  // fresh sheet rolls up through the smoke
  function burnSheet(old) {
    old.classList.add('burning');
    old.style.setProperty('--bx', pick(['0%', '100%', '50%', '15%', '85%']));
    old.style.setProperty('--by', pick(['100%', '100%', '70%']));
    const r = old.getBoundingClientRect(), o = twSt.getBoundingClientRect(), k = (twSt.offsetWidth || 1) / (o.width || 1);
    for (let i = 0; i < 26; i++) {
      const e = el('i', 'ember', twSt);
      const x = (r.left - o.left + rand(0.05, 0.95) * r.width) * k, y = (r.top - o.top + rand(0.3, 1) * r.height) * k;
      Object.assign(e.style, { left: x + 'px', top: y + 'px' });
      anim(e, [{ transform: 'translate(0,0) scale(1)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${rand(-80, 80).toFixed(0)}px, ${-rand(220, 520).toFixed(0)}px) scale(.3)`, opacity: 0 }],
        { duration: rand(1100, 2200), delay: rand(0, 900), easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).finished.then(() => e.remove(), () => e.remove());
    }
    setTimeout(() => old.remove(), 1500);
  }

  // a fresh sheet rolls up out of the platen
  function newSheet(track, rip = true, fast = false, burn = false) {
    const old = paper;
    if (old && rip && burn && !still.matches) burnSheet(old); else if (old && rip) tossSheet(old); else old?.remove();
    sheetN++;
    setFace(sheetN === 1 ? FACES[0] : pick(FACES.filter((f) => f !== face)));
    paper = el('div', 'paper ' + (sheetN === 1 ? 'p-plain' : pick(PAPERS)), carriage);
    paper.style.rotate = (sheetN === 1 ? 0 : rand(-1.6, 1.6)).toFixed(2) + 'deg';
    paper.style.color = inkSet ? inkSet[2] : sheetN === 1 ? '#1c1a1a' : pick(['#1c1a1a', '#1c1a1a', '#1d2f6b', '#3b2266', '#2a2a2a']);
    paper.style.width = PW + 'px';
    if (paper.classList.contains('p-legal') || chance(0.3)) el('div', 'holes', paper);
    if (chance(0.35)) { const r = el('div', 'ring', paper); r.style.right = rand(-40, 60) + 'px'; r.style.top = rand(-40, 80) + 'px'; }
    const tr = track || ctx.track;
    if (tr) el('div', 'hdr', paper, `${tr.name}`.slice(0, MAX_COLS).toUpperCase() + '\n' + `${tr.artists}`.slice(0, MAX_COLS));
    rowsOnSheet = 0;
    col = 0;
    newRow(false);
    const h = paper.offsetHeight;
    anim(paper, [{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: rip ? (fast ? 380 : 700) : 0, delay: burn ? 650 : rip && !fast ? 350 : 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    place(false);
  }

  function newRow(scroll = true) {
    rowEl = el('div', 'row', paper);
    rowsOnSheet++;
    if (scroll) anim(paper, [{ transform: `translateY(${LH}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (scroll) anim(platen, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], { duration: 260 });
    while (paper.querySelectorAll('.row').length > 26) paper.querySelector('.row').remove();
    paperH = paper.offsetHeight;
  }

  // the carriage steps left so the type point (rig x 500) is always the next column
  function place(animate = true, dur = 70) {
    const head = cw * 3 + col * cw + cw / 2;
    const x = 500 - head;
    target.x = x;
    if (animate) anim(carriage, [{ transform: carriage.style.transform || 'none' }, { transform: `translateX(${x}px)` }], { duration: dur, easing: 'cubic-bezier(.3,.7,.3,1)' });
    carriage.style.transform = `translateX(${x}px)`;
  }

  function press(ch) {
    const k = ch === ' ' ? space : keyEls[ch.toUpperCase()];
    if (!k) return;
    k.classList.add('down');
    later(() => k.classList.remove('down'), 70);
  }

  let jolt = 0;
  function strike(ch, cls = '') {
    press(ch);
    const c = el('span', 'ch' + (cls ? ' ' + cls : ''), rowEl, ch === ' ' ? ' ' : ch);
    if (ch !== ' ') {
      c.style.opacity = rand(0.88, 1).toFixed(2);
      c.style.transform = `translateY(${rand(-1.5, 1.5).toFixed(1)}px) rotate(${rand(-2.5, 2.5).toFixed(1)}deg)`;
      const idx = (ch.toUpperCase().charCodeAt(0) * 7) % 41;
      const ang = -78 + idx * 3.9;
      anim(bar, [{ opacity: 1, transform: `rotate(${ang}deg) scaleY(.55)` }, { opacity: 1, transform: 'rotate(0) scaleY(1)', offset: 0.5 }, { opacity: 0, transform: `rotate(${ang}deg) scaleY(.55)` }], { duration: 110 });
      anim(ribbon, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], { duration: 90 });
      anim(paper, [{ transform: 'translateY(0)' }, { transform: 'translateY(1.5px)' }, { transform: 'translateY(0)' }], { duration: 60 });
      jolt = Math.min(1, jolt + 0.25);
    }
    col++;
    place();
    return c;
  }

  async function carriageReturn(alive) {
    const near = col > MAX_COLS - 6;
    col = 0;
    newRow();
    if (near) {
      anim(platen, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '0 0' }], { duration: 160 });
      // the bell
      const d = el('div', 'ding', twSt, 'ding!');
      Object.assign(d.style, { left: rand(58, 72) + '%', top: rand(12, 26) + '%' });
      if (!still.matches) anim(d, [{ opacity: 0, transform: 'translateY(10px) rotate(-6deg)' }, { opacity: 1, transform: 'translateY(0) rotate(-6deg)', offset: 0.2 }, { opacity: 0, transform: 'translateY(-30px) rotate(4deg)' }], { duration: 900 }).finished.then(() => d.remove(), () => d.remove());
      else d.remove();
    }
    anim(lever, [{ rotate: '-14deg' }, { rotate: '-30deg', offset: 0.4 }, { rotate: '-14deg' }], { duration: 380, easing: 'ease-out' });
    place(true, 280);
    jolt = 1;
    await wait(160);
    return alive ? alive() : true;
  }

  // a fresh ribbon: the tin comes in, the old ribbon lifts out, the new colour drops in
  async function ribbonChange(alive) {
    const next = pick(INKS.filter((i) => i !== inkSet));
    const tin = el('div', 'tin', rig, 'NEW<br>RIBBON');
    tin.innerHTML = `NEW<br>RIBBON<b style="background:linear-gradient(90deg, ${next[0]} 50%, ${next[1]} 50%)"></b>`;
    if (!still.matches) {
      anim(tin, [{ transform: 'translate(420px, 260px) rotate(40deg)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1.1)' });
      anim(ribbon, [{ transform: 'none', opacity: 0.95 }, { transform: 'translateY(-70px) rotate(-8deg)', opacity: 0 }], { duration: 380, delay: 300, easing: 'ease-in' });
    }
    await wait(700);
    inkSet = next;
    ribbon.style.background = `linear-gradient(${next[0]} 50%, ${next[1]} 50%)`;
    if (paper) paper.style.color = next[2];
    if (!still.matches) {
      anim(ribbon, [{ transform: 'translateY(-70px) rotate(6deg)', opacity: 0 }, { transform: 'none', opacity: 0.95 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1.2)' });
      anim(tin, [{ transform: 'none', opacity: 1 }, { transform: 'translate(380px, 320px) rotate(-30deg)', opacity: 0 }], { duration: 500, delay: 450, easing: 'ease-in' }).finished.then(() => tin.remove(), () => tin.remove());
    } else tin.remove();
    await wait(420);
    return alive ? alive() : true;
  }

  // the red pen: a word on the typed page is struck through and the fix goes
  // out in the right margin on the same line, with an arrow, so it never sits
  // on top of the row above
  function redPen(rows) {
    rows = rows.filter((r) => r?.isConnected);
    if (!rows.length) return;
    // the row with the most room left at its end
    const room = (r) => MAX_COLS + 2 - r.querySelectorAll('.ch').length;
    const row = rows.reduce((a, b) => (room(b) > room(a) ? b : a));
    const space = room(row) - 1.6; // in columns, after the arrow
    const words = [];
    let cur = [];
    for (const c of row.querySelectorAll('.ch')) {
      if (c.textContent.trim() && !c.querySelector('.x')) cur.push(c);
      else if (cur.length) { words.push(cur); cur = []; }
    }
    if (cur.length) words.push(cur);
    const cand = words.filter((w) => w.length >= 3);
    if (!cand.length || space < 3) return;
    const w = pick(cand);
    const was = w.map((c) => c.textContent).join('').toLowerCase();
    // the handwriting runs about one typed column per letter at this size
    void was;
    const spare = ['♡', '!!'].filter((x) => x.length <= space);
    if (!spare.length) return;
    const fix = pick(spare);
    const x0 = w[0].offsetLeft, x1 = w[w.length - 1].offsetLeft + w[w.length - 1].offsetWidth;
    const last = [...row.querySelectorAll('.ch')].pop();
    const end = last.offsetLeft + last.offsetWidth;
    const line = el('div', 'redx', row);
    Object.assign(line.style, { left: x0 - 2 + 'px', width: x1 - x0 + 4 + 'px', top: LH * 0.86 + 'px' });
    const word = el('div', 'redw', row, '← ' + fix);
    Object.assign(word.style, { left: end + cw * 0.6 + 'px', top: '0px', lineHeight: LH + 'px' });
    // the note stays on the paper: on a narrow page there may be no margin left for it
    const pageW = row.offsetParent?.clientWidth || Infinity;
    // and on a phone the page runs past the screen: the note must also end inside the screen
    const scr = root.getBoundingClientRect(), wr = word.getBoundingClientRect();
    if (row.offsetLeft + word.offsetLeft + word.offsetWidth > pageW - cw * 0.5 || wr.right > scr.right - 10 || wr.left < scr.left + 4) word.remove();
    const d = still.matches ? 0 : 1;
    anim(line, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 260 * d, easing: 'ease-out', fill: 'backwards' });
    anim(word, [{ clipPath: 'inset(-30% 100% -30% 0)' }, { clipPath: 'inset(-30% -10% -30% 0)' }], { duration: 520 * d, delay: 300 * d, easing: 'ease-out', fill: 'backwards' });
    if (chance(0.4)) {
      const m = el('div', 'redm', row, pick(['!!', '♡', '?', '✓', 'yes']));
      Object.assign(m.style, { left: -cw * 2.4 + 'px', top: '0px', lineHeight: LH + 'px' });
      anim(m, [{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'none' }], { duration: 260 * d, delay: 800 * d, fill: 'backwards' });
    }
  }

  function wrapCols(text, max) {
    const rows = [];
    let row = '';
    for (const w of text.split(' ')) {
      if ((row + ' ' + w).trim().length > max && row) { rows.push(row); row = w; } else row = (row + ' ' + w).trim();
    }
    if (row) rows.push(row);
    return rows;
  }

  async function typeLine(line, alive) {
    typingWord = 0;
    await fontSoon(face.fam, face.fw);
    if (!alive()) return;
    const chorusIn = line.isChorus && !lastChorus && rowsOnSheet > 4;
    if (!line.isGap) lastChorus = !!line.isChorus;
    if (rowsOnSheet > 11 || chorusIn) { newSheet(null, true, true, chorusIn && chance(0.65)); await wait(300); if (!alive()) return; }
    else if (col > 0) { if (!(await carriageReturn(alive))) return; }
    if (line.isGap) {
      if (chance(0.5)) { await ribbonChange(alive); return; }
      for (const ch of '        *  *  *') { if (!alive()) return; strike(ch); await wait(110); }
      return;
    }
    const t0 = tq.t, lineRows = [];
    paper.querySelectorAll('.row').forEach((r) => { if (r !== rowEl || r.textContent.trim()) r.classList.add('past'); }); // the lines already typed step back; the one being typed leads
    const indent = line.isChorus ? 0 : chance(0.25) ? 4 : chance(0.2) ? 2 : 0;
    const rows = wrapCols(line.text, MAX_COLS - indent);
    const style = line.isChorus ? '' : chance(0.12) ? 'dry' : line.text.length < 18 && chance(0.2) ? 'caps' : '';
    const chars = rows.join('').length + rows.length;
    const delay = clamp((line.duration * 0.55) / chars, 18, 130);
    const typoRow = -1; // the backwards-word typo read as a glitch, not a joke: lines are typed clean
    const kwIdx = new Set((line.keywords || []).map((k) => k.index));
    let wi = 0;
    const cls = (inWord) => [line.isChorus ? 'red' : '', inWord && kwIdx.has(wi) ? 'kw' : ''].filter(Boolean).join(' ');
    // typed with the singing: a word isn't started before it's sung, and once it is, it goes down quickly
    const timed = !!line.wordTimes?.length;
    const pace = (ch) => (said > typingWord ? 14 : timed ? rand(22, 38) * (ch === ' ' ? 1.2 : 1) : delay * rand(0.55, 1.45) * (ch === ' ' ? 1.3 : 1));
    const hold = async () => { if (!timed) return true; let w = 0; while (said < wi && w < 3000) { if (!alive()) return false; await wait(25); w += 25; } return alive(); };
    for (let r = 0; r < rows.length; r++) {
      if (r > 0) { if (!(await carriageReturn(alive))) return; }
      let text = rows[r];
      const lead = line.isChorus ? Math.floor((MAX_COLS - text.length) / 2) : indent;
      for (let i = 0; i < lead; i++) { col++; }
      if (lead) { place(true, 80); await wait(60); if (!alive()) return; }
      if (r === typoRow) {
        const words = text.split(' ');
        const wj = Math.floor(rand(0, words.length));
        const bad = words[wj].split('').reverse().join('');
        if (bad !== words[wj] && col + text.length + bad.length + 1 <= MAX_COLS) {
          const before = words.slice(0, wj).join(' ') + (wj ? ' ' : '');
          for (const ch of before) { if (!alive()) return; if (ch === ' ') { wi++; typingWord = wi; } strike(ch, cls(ch !== ' ')); await wait(pace(ch)); }
          const cells = [];
          for (const ch of bad) { if (!alive()) return; cells.push(strike(ch)); await wait(delay * rand(0.6, 1.4)); }
          await wait(250);
          col -= bad.length; place(true, 150); await wait(180);
          for (const c of cells) { if (!alive()) return; press('x'); el('span', 'x', c, 'x'); col++; place(); await wait(delay * 0.8); }
          strike(' ');
          text = words.slice(wj).join(' ');
        }
      }
      if (style) rowEl.classList.add(style);
      lineRows.push(rowEl); rowEl.classList.remove('past');
      rest = { rows, r, text, k: 0, red: !!line.isChorus };
      let fresh = true;
      for (const ch of text) {
        if (!alive()) return;
        if (ch === ' ') { wi++; typingWord = wi; fresh = true; }
        else if (fresh) { fresh = false; if (!(await hold())) return; }
        strike(ch, cls(ch !== ' '));
        rest.k++;
        await wait(pace(ch));
      }
      wi++; typingWord = wi;
    }
    rest = null;
    for (const w of line.text.toLowerCase().split(/\s+/)) { const c = w.replace(/[^a-z']/g, ''); if (c.length >= 3 && !wordBank.includes(c)) wordBank.push(c); }
    while (wordBank.length > 40) wordBank.shift();
    // an editor's pass in red, when there's time left in the line
    const left = line.duration - (tq.t - t0) * 1000;
    if (!line.isChorus && left > 1100 && chance(0.28)) { await wait(Math.min(400, left * 0.2)); if (alive()) redPen(lineRows); }
  }

  // the next line came before this one was finished: bang the rest out at once
  let rest = null;
  function flush() {
    if (!rest) return;
    const { rows, r, text, k, red } = rest;
    rest = null;
    for (const ch of text.slice(k)) strike(ch, red ? 'red' : '');
    for (let j = r + 1; j < rows.length; j++) {
      col = 0; newRow(false);
      if (red) col += Math.floor((MAX_COLS - rows[j].length) / 2);
      for (const ch of rows[j]) strike(ch, red ? 'red' : '');
    }
    place(false);
  }

  // typewriter camera: keep the page in view, drift with the carriage, lean in on the chorus
  function frame(dt) {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    const tall = W < H;
    const REMOTE = 70;
    const avail = Math.max(200, H - REMOTE);
    const wob = still.matches ? 0 : 1;
    let s, cx, top;
    if (tall) {
      // a phone: frame the typed columns edge to edge so the line reads large,
      // with the type point a little below the middle and only the top of the keys showing
      s = Math.min((W * 0.8) / (MAX_COLS * cw), avail / 760); // a clear margin either side: the rows run a little wider than the columns
      cx = target.x + cw * (3 + MAX_COLS / 2);
      top = avail * 0.6 - 535 * s;
    } else {
      // in close on the page: the typed line is the star, the machine only its top edge
      s = Math.min((W * 0.86) / PW, Math.max(22 / FS, (H * 0.74) / 420)); // the page and a margin always fit the width, even on a near-square screen
      cx = 500 + (target.x + PW / 2 - 500) * 0.3;
      top = H * 0.6 - 520 * s;
    }
    s *= 1 + push * 0.04;
    // other angles on the machine, for the start of a line: the whole desk under the lamp, or low on the keys as they strike;
    // the camera holds there for a beat and then rises back to the page as the words come up
    if (shot && t < shotUntil && !tall) {
      if (shot === 'wide') { s = Math.min(W / 1500, H / 1050); cx = 520; top = H * 0.52 - 560 * s; }
      else if (shot === 'keys') { s = Math.min(s, H / 560); top = H * 0.4 - 560 * s; } // same width as the page shot (so nothing is cut), dropped low over the keys // low over the keys, the line being typed at the top of the frame
      else if (shot === 'carriage') { s = Math.min(W / 700, H / 420); cx = 500 + (target.x + PW / 2 - 500) * 0.9 + 260; top = H * 0.55 - 560 * s; }
    }
    // a long sheet grows up past the top: slide down so its header stays on screen,
    // but never so far that the type point drops off the bottom
    const paperTop = 570 - paperH;
    const floor = (tall ? avail : H - 60) - 640 * s;
    top = Math.max(top, Math.min(14 - paperTop * s, floor));
    const want = { s, x: W / 2 - cx * s + noise(t * 0.2, 1) * 5 * wob, y: top + noise(t * 0.17, 4) * 4 * wob + jolt * 2 * s };
    if (!view || dt === null) view = want;
    else {
      const k = 1 - Math.exp(-dt * 3.2);
      // on a phone the page is framed edge to edge, so x keeps up with the carriage
      const kx = tall ? 1 - Math.exp(-dt * 30) : k;
      view = { s: view.s + (want.s - view.s) * k, x: view.x + (want.x - view.x) * kx, y: view.y + (want.y - view.y) * k };
    }
    rig.style.transform = `translate(${view.x.toFixed(1)}px, ${view.y.toFixed(1)}px) scale(${view.s.toFixed(4)})`;
  }

  // ================= the diary =================
  el('div', 'env', dySt);
  el('div', 'pencil', dySt);
  el('div', 'mugring', dySt);
  const persp = el('div', 'persp', dySt);
  const book = el('div', 'book', persp);
  const spread = el('div', 'spread', book);
  const L = el('div', 'pg l', spread);
  const R = el('div', 'pg r', spread);
  el('div', 'bm', book);
  // one date for the whole desk: the calendar's page, which the diary dates its entries by too
  let calDay = new Date(), calN = 0;
  let dcur = null, slots = [], covers = [], dtall = false;

  const pages = () => (dtall ? [R] : [L, R]);

  let pendingSpread = false;
  function freshSpread() {
    pendingSpread = false;
    [L, R].forEach((p) => { p.textContent = ''; });
    const first = pages()[0];
    el('div', 'date', first, `${pick(['Dear diary,', 'dear diary', 'ok so', 'Diary -', 'today:', '3am.'])} ${MONTHS[calDay.getMonth()]} ${calDay.getDate()}`); // the same day as the calendar on the desk
    slots = [];
    for (const p of pages()) {
      const top = p === first ? 13 : 6;
      if (dtall) slots.push([p, 9, top, 82, 26], [p, 12, top + 30, 80, 26], [p, 8, top + 60, 84, 26]);
      else slots.push([p, 10, top, 82, 40 - (top - 6)], [p, 9, 52, 84, 40]);
    }
    slots.forEach((s) => { s[1] += rand(-3, 3); s[2] += rand(-2, 2); });
    if (covers.length && chance(0.6)) {
      const p = pick(pages());
      const snap = el('div', 'snap', p);
      const img = el('img', null, snap); img.alt = ''; img.src = pick(covers);
      const w = dtall ? 28 : 30;
      Object.assign(snap.style, { width: w + '%', right: rand(4, 10) + '%', [chance(0.5) ? 'top' : 'bottom']: rand(4, 9) + '%', rotate: rand(-9, 9) + 'deg' });
      washi(snap, -8, 30);
      for (const s of slots) if (s[0] === p) s[3] -= w * 0.9;
    }
  }

  function washi(parent, top, left) {
    const w = el('div', 'washi', parent);
    w.style.setProperty('--wc', pick(['rgba(255,158,199,.8)', 'rgba(158,216,255,.8)', 'rgba(255,214,102,.8)', 'rgba(180,230,160,.8)']));
    Object.assign(w.style, { width: '60%', top: top + 'px', left: left + '%', translate: '-50% 0', rotate: rand(-10, 10) + 'deg' });
  }

  function sticker(page, name, { x, y, size }) {
    const def = STICKERS[name] || STICKERS.star;
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('class', 'stk');
    s.setAttribute('viewBox', '-8 -8 116 116');
    s.innerHTML = `<path d="${def.d}" fill="${pick(def.c)}"/>` +
      (name === 'smile' ? '<circle class="face" cx="36" cy="40" r="2"/><circle class="face" cx="64" cy="40" r="2"/><path class="face" d="M30 58q20 22 40 0"/>' : '') +
      (name === 'coin' ? '<path class="face" d="M50 26v48M60 36c-4-6-20-6-20 4s20 6 20 16-16 10-20 4"/>' : '') +
      '<ellipse class="shine" cx="34" cy="30" rx="10" ry="6" transform="rotate(-30 34 30)"/>';
    Object.assign(s.style, { left: x + '%', top: y + '%', width: size, height: size, rotate: rand(-20, 20) + 'deg' });
    page.appendChild(s);
    if (!still.matches) anim(s, [{ transform: 'scale(1.6) translateY(-20px)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    return s;
  }

  function doodle(entry) {
    const d = document.createElementNS(SVGNS, 'svg');
    d.setAttribute('class', 'doodle draw');
    const kind = pick(['under', 'stars', 'arrow', 'spiral', 'under']);
    const paths = {
      under: ['0 0 300 30', 'M6 18 C 60 8, 110 26, 170 14 S 260 8, 294 16'],
      stars: ['0 0 100 60', 'M20 10l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1zM70 30l2 5 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z'],
      arrow: ['0 0 120 60', 'M8 50 C 30 20, 70 10, 108 18 M96 8 L110 18 L98 30'],
      spiral: ['0 0 60 60', 'M30 30 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a10 10 0 1 1 -10 -10 a14 14 0 1 1 14 14'],
    }[kind];
    d.setAttribute('viewBox', paths[0]);
    d.innerHTML = `<path d="${paths[1]}"/>`;
    if (kind === 'under') Object.assign(d.style, { left: '0', bottom: '-12%', width: '70%', height: '18%' });
    else if (kind === 'arrow') Object.assign(d.style, { left: '-16%', top: '-6%', width: '18%', height: '30%' });
    else Object.assign(d.style, { right: '-10%', top: '-14%', width: '14%', height: '30%' });
    d.setAttribute('preserveAspectRatio', 'none');
    entry.appendChild(d);
  }

  function ringWord(entry, span) {
    const box = entry.querySelector('.txt');
    const r = document.createElementNS(SVGNS, 'svg');
    r.setAttribute('class', 'ring draw');
    r.setAttribute('viewBox', '0 0 100 50');
    r.setAttribute('preserveAspectRatio', 'none');
    r.innerHTML = '<path d="M60 4 C 90 2, 99 20, 94 32 C 88 46, 30 50, 10 40 C -4 32, 4 10, 30 6 C 44 4, 56 6, 66 10"/>';
    const pad = span.offsetHeight * 0.25;
    Object.assign(r.style, { left: span.offsetLeft - pad + 'px', top: span.offsetTop - pad * 0.6 + 'px', width: span.offsetWidth + pad * 2 + 'px', height: span.offsetHeight + pad * 1.2 + 'px' });
    box.appendChild(r);
  }

  function turnPage() {
    const leaf = el('div', 'leaf', spread);
    Object.assign(leaf.style, { left: R.offsetLeft + 'px', width: R.offsetWidth + 'px' });
    const front = el('div', 'pg r', leaf);
    while (R.firstChild) front.appendChild(R.firstChild);
    el('div', 'pg l back', leaf);
    const a = anim(leaf, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-90deg) translateZ(10px)', offset: 0.5 }, { transform: 'rotateY(-180deg)' }], { duration: still.matches ? 0 : 1000, easing: 'cubic-bezier(.45,.05,.3,1)' });
    a.finished.then(() => leaf.remove(), () => leaf.remove());
    pendingSpread = true;
    later(() => { if (pendingSpread) freshSpread(); }, 300);
  }

  async function writeLine(l, alive) {
    if (l.isGap) {
      sticker(pick(pages()), pick(['flower', 'sparkle', 'smile', 'star']), { x: rand(10, 75), y: rand(55, 80), size: 'calc(var(--rule) * 2.4)' });
      return;
    }
    // the chorus starts on a clean page, so it gets the room
    const chorusIn = l.isChorus && slots.length < (dtall ? 3 : 4);
    if (!slots.length || (chorusIn && dcur && !dcur.line.isChorus)) { turnPage(); await wait(320); if (!alive()) return; }
    if (pendingSpread || !slots.length) freshSpread(); // the new spread wasn't laid out yet (song paused, or a fast line): lay it out now
    let si = 0;
    if (l.isChorus) slots.forEach((s, i) => { if (s[3] * s[4] > slots[si][3] * slots[si][4]) si = i; });
    let [page, x, y, w, h] = slots.splice(si, 1)[0];
    // a chorus line on a fresh page takes the page's next slot too: bigger writing
    if (l.isChorus) {
      const j = slots.findIndex((s) => s[0] === page);
      if (j >= 0) { const s2 = slots.splice(j, 1)[0]; const y2 = Math.max(y + h, s2[2] + s2[4]); y = Math.min(y, s2[2]); h = y2 - y; x = Math.min(x, s2[1]); w = Math.max(w, s2[3]); }
      // nothing else gets written inside the space it took
      slots = slots.filter((s) => s[0] !== page || s[2] >= y + h - 2 || s[2] + s[4] <= y + 2);
    }
    // now and then the line is pasted in instead: magazine cut-outs, or label tape
    const paste = l.words.length <= 9 && chance(l.isChorus ? 0.3 : 0.18) ? pick(['clip', 'dymo']) : '';
    const entry = el('div', 'entry' + (l.isChorus ? ' chorus' : '') + (paste ? ' ' + paste : ''), page);
    const hand = paste === 'clip' ? { fam: "'Archivo Black', sans-serif", w: 400, lh: 1.4 } : paste === 'dymo' ? { fam: "'Rubik Mono One', sans-serif", w: 400, lh: 1.6 } : l.isChorus ? pick([HANDS[0], HANDS[3], HANDS[1]]) : pick(HANDS);
    if (paste === 'dymo') entry.style.setProperty('--dymo', pick(['#c8302a', '#1d1d1f', '#2a56b8', '#1f7a4a']));
    const pen = pick(PENS);
    entry.style.setProperty('--pen', pen);
    entry.style.setProperty('--hero', pick(PENS.filter((p) => p !== pen)));
    entry.style.setProperty('--hl', pick(['rgba(255,226,80,.55)', 'rgba(255,170,210,.5)', 'rgba(150,210,255,.5)']));
    Object.assign(entry.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%', rotate: rand(-4, 3) + 'deg' });
    const txt = el('div', 'txt', entry);
    dcur = { entry, page, lyr: null, line: l, ringed: new Set() };
    if (chance(0.45)) doodle(entry);
    await fontSoon(hand.fam.split(',')[0], hand.w);
    if (!alive()) return;
    dcur.lyr = lyric(txt, l, { family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: paste ? 70 : l.isChorus ? 150 : 110, gap: paste ? 0.36 : 0.24, fill: paste ? 0.86 : 0.96 });
    if (said >= 0) dcur.lyr.light(said);
    if (l.isChorus) {
      const kw = l.keywords?.[0]?.kind;
      sticker(page, KIND_STICKER[kw] || pick(['heart', 'star', 'sparkle']), { x: x + w - 10 + rand(-4, 2), y: Math.max(1, y - 6), size: 'calc(var(--rule) * 2.8)' });
    }
  }

  function diaryWord(index, line) {
    if (!dcur?.lyr || dcur.line !== line) return;
    dcur.lyr.light(index);
    const kind = line.kw?.[index];
    if (kind && !dcur.ringed.has(index)) {
      dcur.ringed.add(index);
      const span = dcur.lyr.spans[index];
      if (span) {
        if (chance(0.6)) ringWord(dcur.entry, span);
        const pr = dcur.page.getBoundingClientRect(), sr = span.getBoundingClientRect();
        if (pr.width) sticker(dcur.page, KIND_STICKER[kind] || 'star', {
          x: Math.min(86, ((sr.right - pr.left) / pr.width) * 100 + rand(-2, 3)),
          y: Math.max(0, ((sr.top - pr.top) / pr.height) * 100 - rand(6, 10)),
          size: 'calc(var(--rule) * 1.7)',
        });
      }
    }
  }

  // ================= post: a postcard or a letter, then onto the sent pile =================
  const sent = el('div', 'sent', dySt);
  let post = null;
  function addLetter(kind, img) {
    const lt = el('div', 'lt' + (kind === 'card' ? ' pc' : ''), sent);
    if (img) { const i = el('img', null, lt); i.alt = ''; i.src = img; }
    const n = sent.children.length;
    Object.assign(lt.style, { rotate: rand(-14, 14).toFixed(1) + 'deg', translate: `${rand(-8, 8).toFixed(0)}% ${(-n * 5).toFixed(0)}%`, zIndex: n });
    while (sent.children.length > 8) sent.firstChild.remove();
  }
  addLetter('letter'); addLetter('card'); addLetter('letter');

  function postmark(parent) {
    const d = new Date(calDay.getTime() - 86400000); // posted the day before
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'pm');
    svg.setAttribute('viewBox', '0 0 160 70');
    svg.innerHTML = `<circle cx="35" cy="35" r="30"/><circle cx="35" cy="35" r="22"/><text x="35" y="31" text-anchor="middle">${MONTHS[d.getMonth()].toUpperCase()}</text><text x="35" y="45" text-anchor="middle">${d.getDate()}</text>` +
      '<path d="M70 20q10-6 20 0t20 0 20 0 20 0M70 35q10-6 20 0t20 0 20 0 20 0M70 50q10-6 20 0t20 0 20 0 20 0"/>';
    svg.style.rotate = rand(-14, 8) + 'deg';
    parent.appendChild(svg);
    if (!still.matches) anim(svg, [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 0.78, transform: 'scale(.97)', offset: 0.6 }, { opacity: 0.78, transform: 'none' }], { duration: 260, easing: 'ease-out', fill: 'backwards' });
  }

  async function postLine(l, alive) {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    const avail = H - 80;
    const kind = chance(0.55) ? 'card' : 'letter';
    let qw, qh;
    if (dtall) { qw = W * 0.9; qh = Math.min(avail * 0.8, qw * (kind === 'card' ? 1.38 : 1.0)); }
    else { const ar = kind === 'card' ? 1.5 : 1.75; qw = Math.min(W * 0.66, avail * 0.82 * ar); qh = qw / ar; }
    const p = el('div', 'post ' + kind + (dtall ? ' tall' : ''), dySt);
    p.style.setProperty('--qw', qw + 'px');
    p.style.setProperty('--qh', qh + 'px');
    const pen = pick(['#1d2a6b', '#2b2b2b', '#5b2a9e', '#1f4f8b', '#7a1f3a']);
    p.style.setProperty('--ink', pen);
    const flip = el('div', 'flip', p);
    const img = covers.length ? pick(covers) : ctx.track?.artUrl;
    const hand = pick(HANDS.filter((h) => h !== HANDS[4]));
    let box, rot = rand(-5, 5);
    post = { p, lyr: null, line: l, kind, img };
    persp.style.transition = 'filter .5s'; persp.style.filter = 'brightness(.6) blur(2px)';
    if (kind === 'card') {
      // the picture side first, then it flips over to the writing
      const front = el('div', 'face front', flip);
      if (img) { const i = el('img', null, front); i.alt = ''; i.src = img; }
      const kw = (l.keywords || [])[0];
      const place = kw ? l.text.split(/\s+/)[kw.index] : pick(songBits(ctx).words.length ? songBits(ctx).words : [songBits(ctx).title]);
      el('div', 'gr', front, 'Greetings from').appendChild(el('b', null, null, String(place || 'here').replace(/[^\w' ]/g, '').toUpperCase()));
      const back = el('div', 'face back', flip);
      const m = el('div', 'm', back);
      box = el('div', 'txt', m);
      const a = el('div', 'a', back);
      const st = el('div', 'stamp', a);
      if (img) { const i = el('img', null, st); i.alt = ''; i.src = img; }
      const rows = dtall ? [52, 70, 88] : [48, 62, 76, 90];
      const names = [pick(['to you', 'you ♡', 'for you', 'to: the one']), pick(['the flat upstairs', '12 Kopi Lane', 'wherever you are', 'the old place']), pick(['SINGAPORE', 'LONDON', 'somewhere', 'HOME']), '']; 
      rows.forEach((y, i) => { const ln = el('div', 'ln', a); ln.style.top = y + '%'; if (names[i]) { const n = el('div', 'nm', a, names[i]); n.style.top = `calc(${y}% - var(--qw) * .05)`; } });
      if (!still.matches) {
        anim(p, [{ transform: `translateY(90vh) rotate(${rot * 3}deg)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2,.8,.25,1)' });
        anim(flip, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(0)', offset: 0.3 }, { transform: 'rotateY(180deg)' }], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' });
      } else flip.style.transform = 'rotateY(180deg)';
      p.style.rotate = rot + 'deg';
      flip.style.transform = 'rotateY(180deg)';
      await wait(still.matches ? 0 : 420);
    } else {
      const f = el('div', 'face', flip);
      el('div', 'air', f);
      el('div', 'ret', f, pick(['from: me\nupstairs', 'me x\nthe desk', 'sender:\nyou know who']));
      const st = el('div', 'stamp', f);
      if (img) { const i = el('img', null, st); i.alt = ''; i.src = img; }
      const to = el('div', 'to', f);
      el('i', null, to, pick(['TO:', 'FOR:', 'ATTN:', 'DELIVER TO:']));
      box = el('div', 'txt', to);
      p.style.rotate = rot + 'deg';
      if (!still.matches) anim(p, [{ transform: `translate(-80vw, 30vh) rotate(-30deg)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.25,1)' });
      await wait(still.matches ? 0 : 200);
    }
    if (!alive()) return;
    await fontSoon(hand.fam.split(',')[0], hand.w);
    if (!alive() || post?.p !== p) return;
    post.lyr = lyric(box, l, { family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: qw * 0.12, gap: 0.24, fill: 0.95, entrance: false });
    if (said >= 0) post.lyr.light(said);
    // the stamp goes on, then the postmark
    const left = l.duration - (kind === 'card' ? 1500 : 900);
    await wait(clamp(left * 0.55, 300, 2500));
    if (!alive() || post?.p !== p) return;
    const st = p.querySelector('.stamp');
    if (!still.matches) anim(st, [{ transform: 'scale(2.4) rotate(20deg)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'ease-in' });
    if (!still.matches) anim(p, [{ translate: '-50% -50%' }, { translate: '-50% calc(-50% + 4px)' }, { translate: '-50% -50%' }], { duration: 160, delay: 230 });
    await wait(360);
    if (alive() && post?.p === p) postmark(st.parentElement);
  }

  function postOut() {
    persp.style.filter = '';
    if (!post) return;
    const { p, kind, img } = post;
    post = null;
    if (still.matches) { p.remove(); addLetter(kind, img); return; }
    const pr = p.getBoundingClientRect(), sr = sent.getBoundingClientRect();
    const dx = sr.left + sr.width / 2 - (pr.left + pr.width / 2), dy = sr.top + sr.height / 2 - (pr.top + pr.height / 2);
    const sc = sr.width / Math.max(1, pr.width);
    anim(p, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-30px) scale(1.03)', opacity: 1, offset: 0.2 }, { transform: `translate(${dx}px, ${dy}px) scale(${sc}) rotate(${rand(-25, 25)}deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.5,0,.3,1)' })
      .finished.then(() => { p.remove(); addLetter(kind, img); }, () => p.remove());
  }

  // ================= the wall above the desk =================
  const wall = el('div', 'wall', world);
  el('div', 'lights', wall);
  const wL = el('div', 'half l', wall), wR = el('div', 'half r', wall);
  const board = el('div', 'board', wR);
  // a couple of scraps that live on the wall by the calendar
  [['ideas →', '#fff27a', 8, 20, -7], ['don\'t forget', '#bfeaff', 74, 72, 6]].forEach(([t, bg, x, y, r]) => {
    const n = el('div', 'scrib', wL, t);
    Object.assign(n.style, { left: x + '%', top: y + '%', background: bg, rotate: r + 'deg' });
  });
  const cal = el('div', 'cal', wL);
  el('div', 'rings', cal);
  let wallCur = null, feat = null, olds = [];
  const WEEK = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  function calPage(pre) {
    if (calN++) calDay = new Date(calDay.getTime() + 86400000); // tearing off a page moves the desk to the next day
    const pg = el('div', 'page' + (calDay.getDay() === 0 ? ' red' : ''), cal);
    cal.insertBefore(pg, cal.querySelector('.page') || cal.querySelector('.rings'));
    el('div', 'mo', pg, `${MONTHS[calDay.getMonth()].toUpperCase()} ${calDay.getFullYear()}`);
    el('div', 'num', pg, String(calDay.getDate()));
    el('div', 'wd', pg, WEEK[calDay.getDay()]);
    const memo = el('div', 'memo', pg);
    memo.style.setProperty('--ink', pick(['#1d2a6b', '#c2347c', '#2b2b2b', '#1f6f8b']));
    if (pre) el('div', 'pre', memo, pre);
    return { pg, memo };
  }
  { const b = songBits(ctx); calPage(pick([`${b.artist} ♡`, `${b.title} on repeat`, `${b.album} out!!`, `“${b.pick(b.phrases, 4)}”`])); }

  async function calLine(l, alive) {
    const old = [...cal.querySelectorAll('.page')].pop();
    const { memo } = calPage();
    if (old) {
      const dir = pick([-1, 1]);
      old.classList.add('gone');
      // torn off at the rings, and it flutters down past the desk
      if (still.matches) old.remove();
      else anim(old, [{ transform: 'none' }, { transform: `perspective(900px) rotateX(-38deg) rotate(${dir * 4}deg)`, offset: 0.25 }, { transform: `perspective(900px) translate(${dir * 50}%, 170%) rotateX(-8deg) rotate(${dir * 42}deg)`, opacity: 0.9 }], { duration: 1150, easing: 'cubic-bezier(.4,0,.7,.6)' })
        .finished.then(() => old.remove(), () => old.remove());
    }
    const hand = pick(WALL_HANDS);
    await fontSoon(hand.fam.split(',')[0], hand.w);
    await wait(still.matches ? 0 : 120);
    if (!alive()) return;
    wallCur = { line: l, lyr: lyric(memo, l, { family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: 90, gap: 0.24, fill: 0.95, entrance: false }) };
    if (said >= 0) wallCur.lyr.light(said);
  }

  const SLOTS = [[13, 13], [87, 12], [11, 86], [88, 87], [50, 8], [50, 92], [9, 50], [91, 50]];
  async function pinLine(l, alive) {
    if (feat) {
      const used = new Set(olds.map((o) => o.dataset.slot));
      const free = SLOTS.map((_, i) => String(i)).filter((i) => !used.has(i));
      if (!free.length) { const o = olds.shift(); used.delete(o.dataset.slot); o.style.opacity = 0; later(() => o.remove(), 700); free.push(o.dataset.slot); }
      const si = pick(free), [x, y] = SLOTS[si];
      feat.dataset.slot = si;
      feat.classList.add('old');
      Object.assign(feat.style, { left: x + '%', top: y + '%', scale: dtall ? '.34' : '.32', rotate: rand(-14, 14).toFixed(1) + 'deg' });
      olds.push(feat);
    }
    const kinds = ['sticky', 'sticky', 'index', 'torn'];
    if (covers.length && !l.isChorus) kinds.push('photo');
    const kind = pick(kinds);
    const n = el('div', 'note ' + kind, board);
    const widths = dtall ? { sticky: 74, index: 86, torn: 82, photo: 64 } : { sticky: 44, index: 52, torn: 50, photo: 32 };
    n.style.width = widths[kind] + '%';
    n.style.rotate = rand(-4, 4).toFixed(1) + 'deg';
    n.style.setProperty('--bg', pick(NOTE_BG));
    n.style.setProperty('--ink', pick(['#1d1d1d', '#1d2a6b', '#7a1f3a', '#1f4f3b']));
    n.style.setProperty('--pc', pick(PIN_C));
    if (kind === 'photo') { const i = el('img', null, n); i.alt = ''; i.src = pick(covers); }
    const box = el('div', 'txt', n);
    el('i', 'pinhead', n);
    feat = n;
    if (!still.matches) anim(n, [{ opacity: 0, transform: 'translateY(-14%) scale(1.12) rotate(-6deg)' }, { opacity: 1, transform: 'scale(.97)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.3,.8,.4,1)' });
    const hand = pick(WALL_HANDS);
    await fontSoon(hand.fam.split(',')[0], hand.w);
    if (!alive() || feat !== n) return;
    wallCur = { line: l, lyr: lyric(box, l, { family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: 120, gap: 0.24, fill: 0.95, entrance: false }) };
    if (said >= 0) wallCur.lyr.light(said);
  }

  // ================= the phone on the desk =================
  let phone = null;
  function phoneIn(l) {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    const tall = W < H;
    const pw = Math.round(tall ? Math.min(W * 0.6, (H - 90) * 0.3) : Math.min((H - 90) * 0.44, W * 0.26));
    const ph = el('div', 'ph', root);
    ph.style.setProperty('--pw', pw + 'px');
    const left = tall ? (W - pw) / 2 + rand(-0.12, 0.12) * W : pick([rand(0.08, 0.22), rand(0.38, 0.48), rand(0.62, 0.72)]) * W;
    Object.assign(ph.style, { left: clamp(left, 10, W - pw - 10) + 'px', top: Math.max(10, (H - 80 - pw * 2) * rand(0.35, 0.65)) + 'px' });
    const rz = rand(-9, 9).toFixed(1);
    const rest = `perspective(1400px) rotateX(10deg) rotate(${rz}deg)`;
    ph.style.transform = rest;
    const scr = el('div', 'scr', ph);
    if (ctx.track?.artUrl) scr.style.setProperty('--wall', `url("${ctx.track.artUrl}")`);
    const d = new Date();
    el('div', 'clk', scr, `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`);
    el('div', 'day', scr, d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    const note = el('div', 'note', scr);
    const hd = el('div', 'hd', note);
    el('i', null, hd);
    el('span', null, hd, 'MESSAGES');
    el('em', null, hd, 'now');
    { const b = songBits(ctx); el('b', 'who', note, pick([b.artist, b.title, ...b.words.slice(0, 4)])); }
    const msg = el('div', 'msg', note);
    const lyr = lyric(msg, l, { family: "'Schibsted Grotesk', sans-serif", weight: 500, lineHeight: 1.24, maxSize: pw * 0.12, gap: 0.26, fill: 0.98, entrance: 'rise' });
    if (said >= 0) lyr.light(said);
    phone = { ph, lyr, line: l, rest, rz };
    if (!still.matches) {
      anim(ph, [{ transform: `translateY(120vh) ${rest} rotate(${rz * 3}deg)` }, { transform: `translateY(0) ${rest} rotate(0deg)` }], { duration: 650, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
      // it buzzes on the wood
      anim(ph, [{ translate: '0 0' }, { translate: '-5px 1px' }, { translate: '5px -1px' }, { translate: '-4px 0' }, { translate: '4px 1px' }, { translate: '0 0' }], { duration: 260, delay: 650, iterations: 3 });
      anim(note, [{ opacity: 0, transform: 'translateY(-30%) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 700, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' });
    }
    anim(world, [{ filter: 'brightness(1)' }, { filter: 'brightness(.62) blur(1.5px)' }], { duration: 500, fill: 'forwards' });
  }
  function phoneOut() {
    if (!phone) return;
    const { ph, rest, rz } = phone;
    phone = null;
    anim(world, [{ filter: 'brightness(.62) blur(1.5px)' }, { filter: 'brightness(1)' }], { duration: 500, fill: 'forwards' });
    if (still.matches) { ph.remove(); return; }
    anim(ph, [{ transform: `translate(0, 0) ${rest} rotate(0deg)` }, { transform: `translate(${pick([-1, 1]) * 30}vw, 110vh) ${rest} rotate(${-rz * 3}deg)` }], { duration: 600, easing: 'cubic-bezier(.5,0,.8,.4)' })
      .finished.then(() => ph.remove(), () => ph.remove());
  }

  // ================= where the camera is =================
  let mode = 'type', run = 0, runMax = 3, sinceBuzz = 0, lastSect = null, curX = 0, curY = 0, push2 = 0;
  let wallKind = 'pin', wallNext = 'type', sinceWall = 0, sincePost = 0, arrived = false;
  // the camera slides along the desk, or tilts up to the wall above it
  async function moveTo(want, wx = 0) {
    const x = want === 'type' ? 0 : want === 'diary' ? -50 : wx;
    const y = want === 'wall' ? 100 : 0;
    if (x === curX && y === curY) { mode = want; return; }
    if (mode === 'type') flush();
    postOut();
    mode = want;
    arrived = true;
    const to = `translate(${x}%, ${y}%)`;
    if (still.matches) { world.style.transform = to; curX = x; curY = y; return; }
    const dur = y !== curY && x === curX ? 1000 : 1250;
    const a = anim(world, [{ transform: `translate(${curX}%, ${curY}%)` }, { transform: to }], { duration: dur, easing: 'cubic-bezier(.65,0,.3,1)' });
    const tilt = x !== curX ? (x ? -1.5 : 1.5) : 0;
    anim(cam, [{ transform: 'scale(1) rotate(0)' }, { transform: `scale(${y !== curY && x === curX ? 0.86 : 0.74}) rotate(${tilt}deg)`, offset: 0.5 }, { transform: 'scale(1) rotate(0)' }], { duration: dur, easing: 'ease-in-out', fill: 'none' });
    curX = x; curY = y;
    a.finished.then(() => { world.style.transform = to; a.cancel(); }, () => {});
    await wait(dur * 0.32);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (mode === 'type') flush();
    phoneOut();
    postOut();
    said = -1;
    sinceBuzz++; sinceWall++; sincePost++;
    // now and then a short line comes in as a text instead: the phone buzzes on the desk
    if (!l.isGap && !l.isChorus && l.text.length <= 52 && sinceBuzz >= 4 && run >= 1 && chance(0.28)) {
      sinceBuzz = 0;
      phoneIn(l);
      return;
    }
    // the camera moves to the other end of the desk at the seams, or after a stretch
    const seam = !l.isGap && lastSect !== null && !!l.isChorus !== lastSect;
    if (!l.isGap) lastSect = !!l.isChorus;
    arrived = false;
    if ((seam || run >= runMax) && !l.isGap) {
      if (mode === 'wall') {
        await moveTo(wallNext);
        run = 0; runMax = Math.round(rand(2, 5));
      } else if (sinceWall >= 5 && chance(0.4)) {
        // look up at the wall for a line or two: pin a note, or tear off a day
        wallNext = mode === 'type' ? 'diary' : 'type';
        wallKind = chance(mode === 'type' ? 0.5 : 0.75) ? 'pin' : 'cal';
        sinceWall = 0;
        await moveTo('wall', wallKind === 'cal' ? 0 : -50);
        run = 0; runMax = chance(0.5) ? 1 : 2;
      } else {
        await moveTo(mode === 'type' ? 'diary' : 'type');
        run = 0; runMax = Math.round(rand(2, 5));
      }
      if (!alive()) return;
    }
    run++;
    if (mode === 'wall') return l.isGap ? undefined : wallKind === 'cal' ? calLine(l, alive) : pinLine(l, alive);
    if (mode === 'type') {
      // every few lines, open on a different angle before settling on the page
      shotRun++;
      if (!l.isGap && shotRun >= 1 && chance(0.6)) {
        shotRun = 0;
        const opts = ['wide', 'keys'].filter((k) => k !== lastShot); // both keep the type point in shot, so the line is never lost
        shot = lastShot = pick(opts);
        shotUntil = t + clamp((l.duration || 2500) / 1000 * 0.32, 0.6, 1.4);
      }
      return typeLine(l, alive);
    }
    // in the diary stretch, a line can go out as a postcard or a letter instead
    if (!l.isGap && !l.isChorus && l.duration > 2600 && sincePost >= 3 && run > 1 && chance(0.3)) { sincePost = 0; return postLine(l, alive); }
    return writeLine(l, alive);
  }

  // on a wide screen the open diary is mostly blank paper: the camera moves in on the entry being written
  const dcam = { s: 1, x: 0, y: 0 };
  let dwant = { s: 1, x: 0, y: 0 }, dlook = 0;
  function diaryCam(dt) {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    // measuring the words forces a layout: only a few times a second
    dlook -= dt || 1;
    if (dlook <= 0) { dlook = 0.25; dwant = diaryWant(W, H); }
    const want = dwant;
    const f = dt == null ? 1 : 1 - Math.exp(-dt * 2.4);
    dcam.s += (want.s - dcam.s) * f; dcam.x += (want.x - dcam.x) * f; dcam.y += (want.y - dcam.y) * f;
    persp.style.transformOrigin = '0 0';
    persp.style.transform = Math.abs(dcam.s - 1) < 0.002 && Math.abs(dcam.x) < 0.5 ? '' : `translate(${dcam.x.toFixed(1)}px, ${dcam.y.toFixed(1)}px) scale(${dcam.s.toFixed(4)})`;
  }
  function diaryWant(W, H) {
    let want = { s: 1, x: 0, y: 0 };
    const sp = mode === 'diary' && !dtall && dcur?.lyr?.spans;
    if (sp && sp.length && !still.matches) {
      const rs = sp.map((e) => e.getBoundingClientRect()).filter((q) => q.width > 1);
      if (rs.length) {
        const R0 = root.getBoundingClientRect();
        // back out the camera already applied, to get the words' place on the unmoved desk
        const un = (x, y) => [(x - R0.left - dcam.x) / dcam.s, (y - R0.top - dcam.y) / dcam.s];
        const [l, t] = un(Math.min(...rs.map((q) => q.left)), Math.min(...rs.map((q) => q.top)));
        const [r, b] = un(Math.max(...rs.map((q) => q.right)), Math.max(...rs.map((q) => q.bottom)));
        const k = clamp(Math.min((W * 0.7) / Math.max(1, r - l), (H * 0.5) / Math.max(1, b - t)), 1, 1.7);
        want = { s: k, x: clamp(W / 2 - ((l + r) / 2) * k, W - W * k, 0), y: clamp(H * 0.48 - ((t + b) / 2) * k, H - H * k, 0) };
      }
    }
    return want;
  }

  // ================= sizing =================
  function size() {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    dtall = W < H;
    dySt.classList.toggle('tall', dtall);
    const avail = H - 80;
    const w = dtall ? W * 0.92 : Math.min(W * 0.8, avail * 1.4);
    const h = dtall ? Math.min(avail * 0.84, w * 1.45) : Math.min(avail * 0.86, w * 0.64);
    dySt.style.setProperty('--bw', Math.round(w) + 'px');
    dySt.style.setProperty('--bh', Math.round(h) + 'px');
    dySt.style.setProperty('--btop', Math.round(avail * 0.52) + 'px');
    dySt.style.setProperty('--rule', Math.round(h * 0.062) + 'px');
    root.style.setProperty('--calw', Math.round(dtall ? Math.min(W * 0.7, H * 0.5) : Math.min(W * 0.32, H * 0.58)) + 'px');
    frame(null);
  }

  function newTrack() {
    const tr = ctx.track;
    covers = tr?.artUrl ? [tr.artUrl] : [];
    if (tr) coversFor(tr).then((list) => { if (ctx.track === tr && list.length) covers = list; });
    freshSpread();
  }

  setFace(FACES[0]);
  newSheet(null, false);
  size();
  newTrack();
  fontReady(face.fam, face.fw).then(() => { measureFace(); if (paper) paper.style.width = PW + 'px'; place(false); frame(null); });
  const ro = new ResizeObserver(size);
  ro.observe(root);

  let held = [];
  return {
    meta: 'light',
    onTrack(track) { phoneOut(); newSheet(track, !!paper && rowsOnSheet > 1); newTrack(); },
    onLine,
    onWord({ index, line }) {
      said = Math.max(said, index);
      if (phone?.line === line) phone.lyr.light(index);
      else if (post?.line === line) post.lyr?.light(index);
      else if (mode === 'wall') { if (wallCur?.line === line) wallCur.lyr.light(index); }
      else if (mode === 'diary') diaryWord(index, line);
    },
    onBeat(b) {
      if (mode === 'diary' && b.bar === 0 && !still.matches) anim(book, [{ scale: '1' }, { scale: '1.008' }, { scale: '1' }], 260);
    },
    onTick({ dt, line }) {
      if (!dt) return;
      t += dt;
      tq.t += dt;
      if (tq.q.length) {
        const due = tq.q.filter((x) => x.at <= tq.t);
        if (due.length) { tq.q = tq.q.filter((x) => x.at > tq.t); due.forEach((x) => x.fn()); }
      }
      push += ((line?.isChorus ? 1 : 0) - push) * Math.min(1, dt * 1.5);
      jolt *= Math.pow(0.02, dt);
      frame(dt);
      // the diary leans in for the chorus too
      push2 += ((mode === 'diary' && line?.isChorus ? 1 : 0) - push2) * Math.min(1, dt * 1.2);
      book.style.setProperty('--push', push2.toFixed(3));
      diaryCam(dt);
    },
    onPause(p) {
      if (p) { held = root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running'); held.forEach((a) => a.pause()); }
      else { held.forEach((a) => { if (a.playState === 'paused') a.play(); }); held = []; }
    },
    onReset() { col = 0; place(false); dcur = null; phoneOut(); postOut(); wallCur = null; },
    destroy() { seq.cancel(); ro.disconnect(); tq.q = []; },
  };
}
