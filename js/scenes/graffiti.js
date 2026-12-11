// Back Alley: a brick alley at night, two lamps, wet ground. The camera
// drifts along it. Most lines go up on the wall in a different style each
// time: a marker tag, spray paint with drips, a stencil, a pasted-up poster,
// or (on the chorus) fat throw-up letters with a 3D drop. Further down the
// alley is a shopfront: some lines are sign-painted on its big window
// instead, the camera glides over to it, and when the next line comes the
// window cracks and bursts, the words flying off in the shards. Loud words
// smash the bottles lined up by the wall, or put a crack in the window.
// The wall itself changes at the song's seams: brick, a roller shutter that
// rattles down, white tiles, or a train that pulls in (and leaves with the
// words on it). Lines also go up as gig posters, "hello my name is"
// stickers, bubble letters and paint marker; stencils are taped on, sprayed
// through and lifted off. Round about: a fire escape, a neon blade sign that
// stutters, a dumpster whose lid bangs on the big beats, a phone booth that
// rings in the gaps, and now and then a cat walking through.
import { el, css, canvas, anim, out, sleep, rand, pick, chance, sequencer, fitRows, fontReady, useFonts, clamp } from './lib.js';

const COLORS = ['#ff3d7f', '#2ee6d6', '#ffe14a', '#8cff3d', '#ff8c1a', '#b26bff', '#ffffff', '#3da5ff'];
const STYLES = {
  tag:     { fam: "'Sedgwick Ave Display'", w: 400, lh: 1.0 },
  spray:   { fam: "'Rubik Spray Paint'", w: 400, lh: 1.0 },
  drip:    { fam: "'Rubik Wet Paint'", w: 400, lh: 1.05 },
  stencil: { fam: "'Stardos Stencil'", w: 700, lh: 1.0, upper: true },
  paste:   { fam: "'Anton'", w: 400, lh: 1.0, upper: true },
  throw:   { fam: "'Knewave'", w: 400, lh: 1.0 },
  bubble:  { fam: "'Rubik Bubbles'", w: 400, lh: 1.0 },
  marker:  { fam: "'Permanent Marker'", w: 400, lh: 1.05 },
  sticker: { fam: "'Permanent Marker'", w: 400, lh: 1.0 },
  ransom:  { fam: "'Anton'", w: 400, lh: 1.15 },
  dymo:    { fam: "'Rubik Mono One'", w: 400, lh: 1.4, upper: true },
  gig:     { fam: "'Bungee'", w: 400, lh: 0.95, upper: true },
};
const GIGS = [["'Bungee'", 400, 0.95], ["'Rubik Mono One'", 400, 1.0], ["'Alfa Slab One'", 400, 1.0]];
const POSTER = [['#f2d230', '#141414'], ['#e8412c', '#fff6e6'], ['#1c2b6b', '#ffd94a'], ['#f0e9d8', '#c2122f'], ['#11a37f', '#101010'], ['#ff7eb6', '#1a1033']];
const SURF = ['brick', 'shutter', 'tiles', 'train'];
// cut-out words for the ransom paste-up: face, weight, paper, ink
const RANSOM = [["'Anton'", 400, '#f2d230', '#141414'], ["'Playfair Display'", 900, '#f6f1e4', '#c2122f'], ["'Bungee'", 400, '#141414', '#f6f1e4'], ["'Special Elite'", 400, '#e9e2cf', '#1b1b1b'], ["'Alfa Slab One'", 400, '#ff2e88', '#fff'], ["'Abril Fatface'", 400, '#14a3a0', '#fff6e6'], ["'Rubik Mono One'", 400, '#f0e9d8', '#1d3fd6'], ["'Bebas Neue'", 400, '#e8412c', '#fff6e6']];
const INKS = {
  brick: COLORS,
  shutter: COLORS,
  tiles: ['#e0115f', '#1d3fd6', '#151515', '#0a8a4a', '#ff5a00', '#7a1fd1'],
  train: ['#ff2e6a', '#1d3fd6', '#151515', '#00a37a', '#ff6a00', '#8a2be2'],
};
const BLADES = ['BAR', 'HOTEL', 'LIVE', 'OPEN', 'KTV'];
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
.sc-graffiti .cone { position: absolute; top: 2vmin; width: 140vmin; height: 110%; translate: -50% 0; pointer-events: none; z-index: 1; opacity: calc(var(--glow, 1) * .5);
  background: radial-gradient(ellipse 30% 70% at 50% 0%, rgba(255,236,190,.55), rgba(255,236,190,.14) 50%, transparent 75%); }
.sc-graffiti .vig { position: absolute; inset: 0; pointer-events: none; z-index: 9; background: radial-gradient(ellipse 80% 90% at 50% 35%, transparent 55%, rgba(0,0,0,.45)); }
.sc-graffiti .sweep { position: absolute; top: 0; bottom: 0; width: 30%; pointer-events: none; z-index: 8; background: linear-gradient(90deg, transparent, rgba(255,250,230,.12), transparent); opacity: 0; }
.sc-graffiti .flash { position: absolute; inset: 0; pointer-events: none; z-index: 8; background: #fff; opacity: 0; }
.sc-graffiti .glass { z-index: 7; }
.sc-graffiti .piece { position: absolute; z-index: 2; --ghost: 1; transform-origin: 50% 50%; }
.sc-graffiti .piece .lw { color: var(--col); }
.sc-graffiti .piece .lw.wait { clip-path: inset(-30% 100% -30% -10%); opacity: 1; transform: none; filter: none; }
.sc-graffiti .piece .lw.on { clip-path: inset(-30% -10% -30% -10%); transition: clip-path var(--wd, .3s) linear; }
.sc-graffiti .piece.tag .lw { text-shadow: 0 0 .05em var(--col), .03em .04em 0 rgba(0,0,0,.4); }
.sc-graffiti .piece.spray .lw { text-shadow: 0 0 .08em var(--col), 0 0 .3em color-mix(in srgb, var(--col) 40%, transparent); }
.sc-graffiti .piece.drip .lw { text-shadow: .03em .05em 0 rgba(0,0,0,.45); }
.sc-graffiti .piece.stencil .lw { color: var(--col); text-shadow: 0 0 .04em var(--col); letter-spacing: .04em; }
.sc-graffiti .piece.throw .lw { -webkit-text-stroke: .06em #111; paint-order: stroke fill; letter-spacing: .02em;
  text-shadow: .05em .05em 0 #111, .09em .09em 0 #111, .12em .12em 0 var(--col2), 0 0 .3em color-mix(in srgb, var(--col) 50%, transparent); }
.sc-graffiti .piece.paste { padding: .4em .5em; background: #efe7d2; box-shadow: .04em .08em .2em rgba(0,0,0,.5);
  background-image: linear-gradient(170deg, rgba(255,255,255,.4), transparent 40%), repeating-linear-gradient(95deg, rgba(0,0,0,.035) 0 1px, transparent 1px 6px); }
.sc-graffiti .piece.paste .lw { color: #141414; filter: none; }
.sc-graffiti .piece.paste .lw:nth-child(3n) { color: var(--col); }
.sc-graffiti .board { position: absolute; z-index: 1; background: radial-gradient(closest-side, var(--col), transparent); opacity: 0; border-radius: 6px; }
.sc-graffiti .drp { position: absolute; width: var(--dw, 5px); border-radius: 0 0 4px 4px; background: var(--col); height: 0; opacity: .9; }
.sc-graffiti .drp::after { content: ''; position: absolute; bottom: -3px; left: -1px; right: -1px; height: 7px; border-radius: 50%; background: var(--col); }
.sc-graffiti .mist { position: absolute; width: 5px; height: 5px; border-radius: 50%; background: radial-gradient(closest-side, var(--col), transparent); pointer-events: none; z-index: 2; }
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
/* the wall changes at the seams */
.sc-graffiti .surf { position: absolute; left: 0; top: 0; bottom: 14%; }
.sc-graffiti .surf.s-shutter { background: linear-gradient(90deg, rgba(0,0,0,.4), transparent 6%, transparent 94%, rgba(0,0,0,.4)), radial-gradient(ellipse 60% 50% at 40% 35%, rgba(255,230,190,.16), transparent 70%),
  repeating-linear-gradient(#9aa0a8 0 12px, #7b8088 12px 14px, #b5bac2 14px 24px, #6c7178 24px 26px); box-shadow: inset 0 18px 0 #3a3d42, inset 0 22px 14px rgba(0,0,0,.5); }
.sc-graffiti .surf.s-shutter::after { content: ''; position: absolute; left: 50%; bottom: 3%; width: 4.5vmin; height: 5vmin; translate: -50% 0; border-radius: 6px; background: linear-gradient(#c9a43a, #7d6118); box-shadow: 0 0 0 .5vmin rgba(0,0,0,.25), .6vmin 1vmin 1vmin rgba(0,0,0,.5); }
.sc-graffiti .surf.s-shutter::before { content: ''; position: absolute; left: 50%; bottom: calc(3% + 4.4vmin); width: 3vmin; height: 3vmin; translate: -50% 0; border: .6vmin solid #9a9ea4; border-bottom: 0; border-radius: 2vmin 2vmin 0 0; }
.sc-graffiti .surf.s-tiles { background-color: #e4e0d4;
  background-image: radial-gradient(ellipse 30% 45% at 15% 80%, rgba(80,60,30,.25), transparent 70%), radial-gradient(ellipse 25% 40% at 80% 20%, rgba(255,255,240,.5), transparent 70%), linear-gradient(transparent 85%, rgba(60,50,30,.3)),
    linear-gradient(rgba(70,70,64,.45) 2px, transparent 2px), linear-gradient(90deg, rgba(70,70,64,.45) 2px, transparent 2px), linear-gradient(160deg, rgba(255,255,255,.5), transparent 40%);
  background-size: 100% 100%, 100% 100%, 100% 100%, var(--tw) var(--th), var(--tw) var(--th), var(--tw) var(--th); }
.sc-graffiti .surf.s-train { background: linear-gradient(transparent 0 6%, #2a2d33 6% 7%, transparent 7% 92%, #2a2d33 92% 93%, transparent 93%),
  linear-gradient(transparent 41%, var(--stripe) 41% 47%, transparent 47%), repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 1px, transparent 1px 34px), linear-gradient(#d9dde2, #b7bcc4 40%, #9ca2ab 85%, #6b7079); }
.sc-graffiti .surf.s-train .tw { position: absolute; top: 12%; height: 24%; border-radius: 1vmin; background: linear-gradient(170deg, #4b6a86, #1a2533 60%, #0e141c); box-shadow: inset 0 0 0 .5vmin #2a2d33, inset 0 0 2vmin rgba(255,220,160,.25); }
.sc-graffiti .surf.s-train .tw::after { content: ''; position: absolute; inset: 20% 10% 30%; background: radial-gradient(ellipse at 40% 70%, rgba(255,215,150,.45), transparent 70%); }
.sc-graffiti .surf.s-train .td { position: absolute; top: 9%; bottom: 3%; width: 9%; background: linear-gradient(90deg, #a9aeb6, #c9cdd3 48%, #2a2d33 48% 52%, #c9cdd3 52%); box-shadow: inset 0 0 0 .4vmin #4b4f56; }
.sc-graffiti .surf.s-train .tn { position: absolute; right: 3%; top: 55%; font: 400 4vmin/1 'Bebas Neue', sans-serif; letter-spacing: .1em; color: #2a2d33; opacity: .7; }
.sc-graffiti .fire { position: absolute; z-index: 1; overflow: visible; pointer-events: none; filter: drop-shadow(1.2vmin 1.6vmin .8vmin rgba(0,0,0,.45)); transition: opacity .6s; }
.sc-graffiti .fire path { fill: none; stroke: #17171a; vector-effect: non-scaling-stroke; }
.sc-graffiti .blade { position: absolute; z-index: 5; display: flex; flex-direction: column; justify-content: space-evenly; align-items: center; background: linear-gradient(90deg, #101014, #1d1d24 50%, #101014);
  border: .4vmin solid #2c2c33; border-radius: .6vmin; box-shadow: 1vmin 1.6vmin 2vmin rgba(0,0,0,.5); font: 400 var(--bs, 4vmin)/1 'Monoton', sans-serif; color: #7cf3ff; transition: opacity .6s; }
.sc-graffiti .blade::before { content: ''; position: absolute; left: 100%; top: 18%; width: 3vmin; height: .6vmin; background: #2c2c33; box-shadow: 0 calc(var(--bh2, 20vmin)) 0 #2c2c33; }
.sc-graffiti .blade span { text-shadow: 0 0 .15em #7cf3ff, 0 0 .45em #22c7ff, 0 0 .9em #0aa0ff; transition: opacity .05s; }
.sc-graffiti .blade span.off { opacity: .12; text-shadow: none; }
.sc-graffiti .dump { position: absolute; z-index: 3; translate: 0 -100%; }
.sc-graffiti .dump .body { position: absolute; inset: 18% 0 0; background: linear-gradient(90deg, rgba(0,0,0,.35), transparent 15%, transparent 85%, rgba(0,0,0,.35)), repeating-linear-gradient(90deg, #255c3b 0 18%, #1d4c30 18% 20%); border-radius: .4vmin; box-shadow: 1vmin 1.4vmin 2vmin rgba(0,0,0,.55); clip-path: polygon(3% 0, 97% 0, 100% 100%, 0 100%); }
.sc-graffiti .dump .body::after { content: 'NO DUMPING'; position: absolute; left: 50%; top: 40%; translate: -50% 0; font: 400 calc(var(--dh) * .12)/1 'Stardos Stencil', sans-serif; color: rgba(255,240,200,.55); letter-spacing: .08em; white-space: nowrap; }
.sc-graffiti .dump .lid { position: absolute; left: -2%; right: -2%; top: 8%; height: 12%; background: linear-gradient(#1b3f29, #0f2a1a); border-radius: .5vmin .5vmin .2vmin .2vmin; transform-origin: 0 100%; box-shadow: 0 .4vmin .6vmin rgba(0,0,0,.4); }
.sc-graffiti .dump .wh { position: absolute; bottom: -6%; width: 12%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(#666 25%, #111 30%); }
.sc-graffiti .booth { position: absolute; z-index: 3; background: linear-gradient(90deg, #6b1414, #b52020 12%, #b52020 88%, #6b1414); border-radius: .8vmin .8vmin 0 0; box-shadow: 1vmin 1.6vmin 2.4vmin rgba(0,0,0,.6); }
.sc-graffiti .booth .hd { position: absolute; left: 8%; right: 8%; top: 2%; height: 9%; display: grid; place-items: center; background: #111; color: #fff4d6; font: 400 calc(var(--bw) * .14)/1 'Bebas Neue', sans-serif; letter-spacing: .14em; }
.sc-graffiti .booth .gl { position: absolute; left: 12%; right: 12%; top: 15%; bottom: 8%; background: repeating-linear-gradient(transparent 0 18%, #8f1717 18% 19.5%), radial-gradient(ellipse at 50% 30%, rgba(255,236,180,var(--lit, .55)), rgba(255,220,150,.08) 70%), #1c1410; }
.sc-graffiti .booth .rx { position: absolute; left: 58%; top: 38%; width: 9%; height: 17%; border-radius: 40% 40% 30% 30%; background: linear-gradient(90deg, #050505, #333 50%, #050505); transform-origin: 50% 0; }
.sc-graffiti .booth .cb { position: absolute; left: 30%; top: 34%; width: 24%; height: 22%; border-radius: .4vmin; background: linear-gradient(#5c5f66, #2c2e33); box-shadow: inset 0 0 0 .3vmin #1a1b1e; }
.sc-graffiti .booth .cb::after { content: ''; position: absolute; left: 20%; right: 20%; top: 18%; height: 30%; background: repeating-linear-gradient(90deg, #ccc 0 22%, transparent 22% 33%); opacity: .7; }
.sc-graffiti .ring { position: absolute; z-index: 6; font: 400 calc(var(--bw) * .22)/1 'Permanent Marker', cursive; color: #fff3c8; text-shadow: 0 0 .3em rgba(255,220,120,.7); pointer-events: none; }
.sc-graffiti .cat { position: absolute; z-index: 5; pointer-events: none; overflow: visible; }
.sc-graffiti .cat .bd { fill: #0b0909; }
.sc-graffiti .cat .lg { fill: #0b0909; transform-box: fill-box; transform-origin: 50% 0; animation: kk-cat .5s ease-in-out infinite alternate; }
.sc-graffiti .cat .lg.b { animation-delay: -.25s; }
.sc-graffiti .cat .tl { fill: none; stroke: #0b0909; stroke-width: 5; stroke-linecap: round; transform-box: fill-box; transform-origin: 0 100%; animation: kk-tail 1.6s ease-in-out infinite alternate; }
.sc-graffiti .cat .ey { fill: #e8f56a; }
@keyframes kk-cat { from { transform: rotate(-22deg); } to { transform: rotate(22deg); } }
@keyframes kk-tail { from { transform: rotate(-10deg); } to { transform: rotate(14deg); } }
/* more ways onto the wall */
.sc-graffiti .piece.bubble .lw { -webkit-text-stroke: .045em #111; paint-order: stroke fill; text-shadow: .06em .06em 0 #111, 0 0 .25em color-mix(in srgb, var(--col) 45%, transparent); }
.sc-graffiti .piece.marker .lw { text-shadow: 0 0 .03em var(--col); filter: none; }
.sc-graffiti .piece.sticker { padding: 1.55em .45em .35em; border-radius: .22em; background: linear-gradient(#d6202a 0 1.25em, #fbfbf7 1.25em); box-shadow: .03em .06em .15em rgba(0,0,0,.45); }
.sc-graffiti .piece.sticker::before { content: 'HELLO'; position: absolute; left: 0; right: 0; top: .1em; text-align: center; font: 400 .62em/1 'Anton', sans-serif; letter-spacing: .14em; color: #fff; }
.sc-graffiti .piece.sticker::after { content: 'my name is'; position: absolute; left: 0; right: 0; top: 2.5em; text-align: center; font: 700 .3em/1 'Arial', sans-serif; color: #fff; letter-spacing: .04em; }
.sc-graffiti .piece.sticker .lw { color: #141414; filter: none; }
.sc-graffiti .piece.sticker .lw.kw, .sc-graffiti .piece.sticker .lw:nth-child(4n+2) { color: var(--col2); }
.sc-graffiti .piece.gig { padding: .32em .42em 1.25em; background: var(--pc); box-shadow: .04em .08em .2em rgba(0,0,0,.5); background-image: linear-gradient(170deg, rgba(255,255,255,.3), transparent 35%), repeating-linear-gradient(95deg, rgba(0,0,0,.04) 0 1px, transparent 1px 6px); }
.sc-graffiti .piece.gig .lw { color: var(--ink); filter: none; }
.sc-graffiti .piece.gig .foot { position: absolute; left: .55em; right: .55em; bottom: .32em; display: flex; justify-content: space-between; font: 400 .28em/1 'Bebas Neue', sans-serif; letter-spacing: .18em; color: var(--ink); opacity: .85; border-top: .08em solid var(--ink); padding-top: .25em; }
.sc-graffiti .piece.gig::before, .sc-graffiti .piece.gig::after, .sc-graffiti .backer::before { content: ''; position: absolute; top: .12em; width: .4em; height: .07em; background: #c9c9c9; box-shadow: 0 .02em .03em rgba(0,0,0,.5); }
.sc-graffiti .piece.gig::before { left: .15em; } .sc-graffiti .piece.gig::after { right: .15em; }
.sc-graffiti .backer { position: absolute; z-index: 1; box-shadow: .04em .08em .2em rgba(0,0,0,.4); background: linear-gradient(transparent 62%, rgba(0,0,0,.18) 62% 64%, transparent 64% 70%, rgba(0,0,0,.18) 70% 72%, transparent 72%), var(--pc); }
.sc-graffiti .backer i { position: absolute; left: 10%; right: 10%; top: 10%; height: 40%; background: var(--ink); opacity: .75; clip-path: polygon(0 0, 100% 8%, 96% 100%, 4% 92%); }
.sc-graffiti .sheet { position: absolute; pointer-events: none; overflow: visible; filter: drop-shadow(.4vmin .8vmin .6vmin rgba(0,0,0,.45)); z-index: 3; }
`);

// Collage skin: every object in the alley is cut or torn from paper, photocopied
// card and tape, with soft cut-paper shadows; no glossy gradients or glows.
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
const PG = grainPNG(.6);
const DOT = 'radial-gradient(circle, rgba(0,0,0,.5) 0 30%, transparent 34%) 0 0 / 4px 4px';
const CUT = 'polygon(1% 2%, 49% 0, 99% 1.5%, 100% 50%, 98.5% 99%, 50% 100%, 0 98%, .8% 50%)';
const SH = 'drop-shadow(0 .5vmin .7vmin rgba(15,8,4,.32))';
css('graffiti-paper', `
.sc-graffiti .wall::after { background: ${PG}, ${DOT}, linear-gradient(transparent 70%, rgba(20,8,4,.35)); background-blend-mode: multiply; opacity: .55; mix-blend-mode: multiply; }
.sc-graffiti .surf::after { content: ''; position: absolute; inset: 0; background: ${PG}; opacity: .35; pointer-events: none; }
.sc-graffiti .surf.s-shutter::after { content: ''; inset: auto; }
.sc-graffiti .ground { background: #1a1512; background-image: ${PG}; box-shadow: none; clip-path: polygon(0 6%, 4% 2%, 9% 7%, 15% 1%, 22% 6%, 30% 2%, 37% 8%, 45% 3%, 52% 7%, 60% 1%, 68% 6%, 75% 2%, 83% 8%, 90% 3%, 96% 7%, 100% 2%, 100% 100%, 0 100%); }
.sc-graffiti .pipe { background: #5c5e63; background-image: ${PG}, linear-gradient(90deg, transparent 62%, rgba(0,0,0,.28) 62%); box-shadow: none; filter: ${SH}; clip-path: polygon(8% 0, 92% 0, 100% 100%, 0 100%); }
.sc-graffiti .pipe::before, .sc-graffiti .pipe::after { background: #3d3f43; border-radius: 0; clip-path: ${CUT}; }
.sc-graffiti .lamp { background: #151312; background-image: ${PG}; filter: ${SH}; }
.sc-graffiti .lamp::after { background: #fff1c4; background-image: ${PG}; box-shadow: none; border-radius: 45% 55% 50% 50%; }
.sc-graffiti .cone { opacity: .5; }
.sc-graffiti .shop .sign { background: #141518; background-image: ${PG}; border: 0; filter: ${SH}; clip-path: ${CUT}; }
.sc-graffiti .shop .awning { filter: ${SH}; }
.sc-graffiti .shop .awning::after { background: ${PG}; opacity: .5; }
.sc-graffiti .shop .open { color: #ff2e88; text-shadow: .03em .05em .04em rgba(0,0,0,.55); opacity: 1; }
.sc-graffiti .shop .kick { background: #24201e; background-image: ${PG}; }
.sc-graffiti .shop .frame::after { content: ''; position: absolute; inset: 0; background: ${PG}, ${DOT}; opacity: .55; pointer-events: none; z-index: 1; }
.sc-graffiti .bottle { background: var(--bc); background-image: ${PG}, linear-gradient(90deg, transparent 58%, rgba(0,0,0,.3) 58%); border-radius: 0; filter: ${SH}; opacity: 1; }
.sc-graffiti .crate { background: #6a4a2c; background-image: ${PG}, repeating-linear-gradient(transparent 0 23%, #2a1c10 23% 26%); border: 0; box-shadow: none; filter: ${SH}; clip-path: ${CUT}; }
.sc-graffiti .dump .body { background: #2a6a43; background-image: ${PG}, repeating-linear-gradient(90deg, transparent 0 18%, rgba(0,0,0,.22) 18% 19.5%); box-shadow: none; filter: ${SH}; border-radius: 0; }
.sc-graffiti .dump .lid { background: #1c4a2e; background-image: ${PG}; border-radius: 0; box-shadow: none; clip-path: ${CUT}; }
.sc-graffiti .dump .wh { background: #111; background-image: ${PG}; }
.sc-graffiti .booth { background: #b8231f; background-image: ${PG}, linear-gradient(90deg, transparent 88%, rgba(0,0,0,.25) 88%); border-radius: 0; box-shadow: none; filter: ${SH}; clip-path: ${CUT}; }
.sc-graffiti .booth .rx, .sc-graffiti .booth .cb { background: #1d1e21; background-image: ${PG}; }
.sc-graffiti .blade { background: #121216; background-image: ${PG}; filter: ${SH}; }
.sc-graffiti .blade span { color: #2ee6d6; text-shadow: .03em .05em .03em rgba(0,0,0,.7); }
.sc-graffiti .blade span.off { color: #3a4a4a; opacity: .7; }
.sc-graffiti .ring { text-shadow: .04em .06em .05em rgba(0,0,0,.6); }
.sc-graffiti .spark { filter: none; }
.sc-graffiti .surf.s-train .tw { background: #22303f; background-image: ${PG}; box-shadow: inset 0 0 0 .5vmin #2a2d33; border-radius: 0; }
.sc-graffiti .surf.s-train .tw::after { background: #f2c76b; opacity: .35; inset: 30% 18% 34%; clip-path: ${CUT}; }
.sc-graffiti .surf.s-train .td { background: #b9bdc4; background-image: ${PG}, linear-gradient(90deg, transparent 48%, #2a2d33 48% 52%, transparent 52%); }
.sc-graffiti .piece.paste { background: #efe7d2; background-image: ${PG}; box-shadow: none; filter: ${SH}; clip-path: polygon(0 3%, 6% 0, 14% 2%, 24% 0, 40% 1.5%, 58% 0, 72% 2%, 86% 0, 100% 1%, 99% 30%, 100% 62%, 98.5% 100%, 80% 98%, 60% 100%, 38% 98.5%, 18% 100%, 2% 98%, 0 70%, 1% 36%); }
.sc-graffiti .piece.throw .lw { text-shadow: .05em .05em 0 #111, .09em .09em 0 #111, .12em .12em 0 var(--col2); }
.sc-graffiti .piece.spray .lw { text-shadow: 0 0 .06em var(--col); }
/* ransom: each word cut from a different magazine and pasted up */
.sc-graffiti .piece.ransom { display: flex; flex-wrap: wrap; justify-content: var(--ljust, center); align-content: center; gap: .18em .14em; }
.sc-graffiti .piece.ransom .lw { color: var(--rc); background: var(--rb); background-image: ${PG}; padding: .04em .16em .02em; filter: drop-shadow(0 .05em .06em rgba(0,0,0,.45)); margin: 0 !important; }
.sc-graffiti .piece.ransom .lw.wait { clip-path: none; opacity: 0; transform: translateY(-.25em) rotate(-8deg) scale(1.2); }
.sc-graffiti .piece.ransom .lw.on { opacity: 1; transition: opacity .12s, transform .28s cubic-bezier(.2,1.6,.4,1); }
/* label maker: white letters pressed into strips of coloured tape */
.sc-graffiti .piece.dymo { display: flex; flex-direction: column; align-items: var(--ljust, center); justify-content: center; gap: .25em; }
.sc-graffiti .piece.dymo .row { background: var(--col2); background-image: ${PG}, linear-gradient(transparent 46%, rgba(255,255,255,.08) 50%, transparent 54%); padding: .12em .45em .08em; filter: ${SH}; clip-path: polygon(0 0, 100% 0, 98% 50%, 100% 100%, 0 100%, 2% 50%); white-space: nowrap; }
.sc-graffiti .piece.dymo .lw { color: #f6f3ea; text-shadow: 0 .04em 0 rgba(0,0,0,.35), 0 -.03em 0 rgba(255,255,255,.35); filter: none; letter-spacing: .08em; }
.sc-graffiti .piece.dymo .lw.wait { clip-path: inset(0 100% 0 0); }
`);

export default function graffiti(root, ctx) {
  root.classList.add('sc-graffiti');
  useFonts('Sedgwick+Ave+Display', 'Rubik+Spray+Paint', 'Rubik+Wet+Paint', 'Stardos+Stencil:wght@700', 'Anton', 'Knewave', 'Unbounded:wght@800', 'Bebas+Neue', 'Monoton',
    'Rubik+Bubbles', 'Permanent+Marker', 'Bungee', 'Rubik+Mono+One', 'Alfa+Slab+One', 'Special+Elite', 'Abril+Fatface', 'Playfair+Display:wght@900');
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
  // the fire escape, the blade sign, the dumpster and the phone booth
  const fire = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  fire.setAttribute('class', 'fire');
  fire.setAttribute('viewBox', '0 0 100 200');
  fire.setAttribute('preserveAspectRatio', 'none');
  fire.innerHTML = `<path d="M0 60 H100 M0 52 H100 M0 44 H100 M4 44 V60 M30 44 V60 M56 44 V60 M82 44 V60 M98 44 V60" stroke-width="2.4" />
    <path d="M0 160 H100 M0 152 H100 M0 144 H100 M4 144 V160 M30 144 V160 M56 144 V160 M82 144 V160 M98 144 V160" stroke-width="2.4" />
    <path d="M18 60 L70 144 M28 60 L80 144" stroke-width="2" /><path d="M23 68 L33 68 M30 80 L40 80 M37 92 L47 92 M45 104 L55 104 M52 116 L62 116 M60 128 L70 128" stroke-width="1.6" />
    <path d="M86 160 V200 M96 160 V200 M86 170 H96 M86 180 H96 M86 190 H96" stroke-width="1.6" /><path d="M2 0 V44 M98 0 V44" stroke-width="1.4" />`;
  world.appendChild(fire);
  const blade = el('div', 'blade', world);
  const dump = el('div', 'dump', world);
  el('div', 'body', dump);
  const lid = el('div', 'lid', dump);
  el('div', 'wh', dump).style.left = '8%';
  el('div', 'wh', dump).style.right = '8%';
  const booth = el('div', 'booth', world);
  el('div', 'hd', booth, 'TELEPHONE');
  el('div', 'gl', booth);
  el('div', 'cb', booth);
  const rx = el('div', 'rx', booth);
  const can = el('div', 'can', world);
  can.style.opacity = 0;
  const c = canvas(root, 'glass');
  const sweep = el('div', 'sweep', root);
  const flash = el('div', 'flash', root);
  el('div', 'vig', root);

  const seq = sequencer();
  let pieces = [], cur = null, said = -1, t = 0, lastStyle = '', W = 1, H = 1, win = null, bottles = [], lineNo = 0;
  let surfKind = 'brick', surfEl = null, trainIn = 0, obstacles = [], timers = [], cat = null, lastChorus = false, sheet = null;
  const later = (sec, fn) => timers.push({ at: t + (still.matches ? 0 : sec), fn });
  function setBlade(word) { blade.textContent = ''; [...word].forEach((ch) => el('span', null, blade, ch)); }
  setBlade(pick(BLADES));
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
    // decor, and the parts of the wall it takes up
    obstacles = [];
    const fr = tall ? { x: W * 0.6, y: 0, w: W * 0.3, h: H * 0.17 } : { x: W * 0.02, y: 0, w: W * 0.15, h: H * 0.36 };
    Object.assign(fire.style, { left: fr.x + 'px', top: fr.y + 'px', width: fr.w + 'px', height: fr.h + 'px' });
    obstacles.push({ ...fr, k: 1.5 });
    blade.style.display = tall ? 'none' : '';
    if (!tall) {
      const bw = Math.max(34, W * 0.045), bh = H * 0.42;
      Object.assign(blade.style, { left: W * 0.885 + 'px', top: H * 0.08 + 'px', width: bw + 'px', height: bh + 'px' });
      blade.style.setProperty('--bs', bw * 0.72 + 'px');
      blade.style.setProperty('--bh2', bh * 0.6 + 'px');
      obstacles.push({ x: W * 0.87, y: H * 0.06, w: bw + W * 0.03, h: bh + H * 0.04, k: 4 });
    }
    const dw = tall ? W * 0.42 : W * 0.2, dh = tall ? H * 0.11 : H * 0.17;
    const dx = tall ? W * 0.52 : W * 0.64;
    Object.assign(dump.style, { left: dx + 'px', top: gy + H * 0.035 + 'px', width: dw + 'px', height: dh + 'px' });
    dump.style.setProperty('--dh', dh + 'px');
    obstacles.push({ x: dx, y: gy + H * 0.035 - dh, w: dw, h: dh, k: 4 });
    booth.style.display = tall ? 'none' : '';
    if (!tall) {
      const bw = W * 0.12;
      Object.assign(booth.style, { left: W * 1.86 + 'px', top: H * 0.3 + 'px', width: bw + 'px', height: gy + H * 0.03 - H * 0.3 + 'px' });
      booth.style.setProperty('--bw', bw + 'px');
    }
    if (surfEl) sizeSurf(surfEl);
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
      const area = (r) => Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y));
      const recent = taken.slice(-2);
      // on a phone there's little room: keep well clear of the last line above all
      const ov = recent.reduce((a, r, i) => a + area(r) * (W < H && i === recent.length - 1 ? 4 : 1), 0) + obstacles.reduce((a, r) => a + area(r) * r.k, 0);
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
      const tall = W < H;
      p.style.opacity = paste ? (i >= pieces.length - 2 ? '.16' : '.08') : tall ? (i >= pieces.length - 1 ? '.14' : '.06') : i >= pieces.length - 2 ? '.2' : '.1';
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
    if (sheet) { sheet.remove(); sheet = null; }
    if (line.isGap) {
      fadeOld(); go(0); burstSweep(); ringBooth();
      if (!cat) walkCat();
      if (chance(0.5)) changeSurface();
      return;
    }
    const seam = lineNo > 1 && !!line.isChorus !== lastChorus;
    lastChorus = !!line.isChorus;
    if (!cat && chance(0.1)) walkCat();
    const glass = line.isChorus ? chance(0.4) : chance(0.24);
    if (glass) return glassLine(line, alive);
    if (seam && chance(0.7)) changeSurface();
    // back to the wall straight away: the shards can finish falling off to the side
    go(0, pane || cracking ? 0.12 : 0);
    const big = !!line.isChorus;
    const short = line.words.length <= 5;
    const opts = ['tag', 'spray', 'drip', 'stencil', 'paste', 'ransom', 'tag', 'bubble', 'marker', 'gig', 'dymo', ...(short ? ['sticker', 'ransom'] : [])];
    const style = big ? pick(['throw', 'throw', 'bubble']) : pick(opts.filter((s) => s !== lastStyle));
    lastStyle = style;
    const S = { ...STYLES[style] };
    if (style === 'gig') { const g = pick(GIGS); S.fam = g[0]; S.w = g[1]; S.lh = g[2]; }
    await Promise.race([fontReady(S.fam, S.w), sleep(1500)]);
    if (!alive()) return;
    // the old lines fade only once the new one is ready to go up, so the wall never shows just a faded line
    fadeOld();
    const col = pick(INKS[surfKind]);
    const words = S.upper ? line.words.map((w) => w.toUpperCase()) : line.words;
    const tall = W < H;
    const boxed = style === 'paste' || style === 'gig' || style === 'sticker' || style === 'ransom' || style === 'dymo';
    const maxW = W * (tall ? (style === 'sticker' ? 0.7 : 0.82) : big ? 0.8 : style === 'sticker' ? rand(0.3, 0.38) : style === 'ransom' ? rand(0.48, 0.6) : boxed ? rand(0.36, 0.5) : rand(0.4, 0.68));
    const maxH = H * (big ? 0.44 : style === 'sticker' ? 0.2 : rand(0.22, 0.32));
    const { size, rows } = fitRows(words.join(' '), { family: S.fam, weight: S.w, maxWidth: maxW * (boxed ? 0.85 : 1), maxHeight: maxH, maxSize: H * (big ? 0.2 : rand(0.1, 0.15)), lineHeight: S.lh });
    const hgt = rows.length * size * S.lh + (style === 'paste' ? size * 0.8 : style === 'gig' ? size * 1.6 : style === 'sticker' ? size * 1.9 : 0);
    const pos = big ? { x: (W - maxW) / 2, y: H * 0.22 } : spot(maxW, hgt);
    const p = el('div', 'piece kk-lyric ' + style, world);
    Object.assign(p.style, { left: pos.x + 'px', top: pos.y + 'px', width: maxW + 'px', height: hgt * (style === 'ransom' ? 1.6 : 1.1) + 'px', font: `${S.w} ${size}px / ${S.lh} ${S.fam}`, overflow: 'visible', alignContent: 'center' });
    p.style.setProperty('--col', col);
    p.style.setProperty('--col2', pick(COLORS.filter((x) => x !== col)));
    if (style === 'sticker') p.style.setProperty('--col2', pick(['#d6202a', '#1d3fd6', '#0a8a4a', '#7a1fd1', '#e0115f']));
    p.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'center', 'flex-end']));
    p.style.rotate = (big ? rand(-4, 4) : boxed ? rand(-4, 4) : rand(-9, 7)).toFixed(1) + 'deg';
    if (!big && !boxed && chance(0.35)) p.style.opacity = rand(0.78, 0.92).toFixed(2);
    if (style === 'gig') {
      const [pc, ink] = pick(POSTER);
      p.style.setProperty('--pc', pc); p.style.setProperty('--ink', ink);
      const foot = el('div', 'foot', p);
      el('span', null, foot, pick(['LIVE', 'TONIGHT', 'ONE NIGHT ONLY', 'SOLD OUT']));
      el('span', null, foot, `${pick(['FRI', 'SAT', 'THU'])} ${pick(['9PM', '10PM', '8PM'])} · ${pick(SHOPS)}`);
      // older posters pasted under this one
      for (let k = 0; k < 2; k++) {
        const bk = el('div', 'backer', world);
        const [bc, bi] = pick(POSTER);
        bk.style.setProperty('--pc', bc); bk.style.setProperty('--ink', bi);
        el('i', null, bk);
        Object.assign(bk.style, { left: pos.x + rand(-0.25, 0.35) * maxW + 'px', top: pos.y + rand(-0.25, 0.2) * hgt + 'px', width: maxW * rand(0.55, 0.8) + 'px', height: hgt * rand(0.9, 1.2) + 'px', rotate: rand(-6, 6).toFixed(1) + 'deg', fontSize: size + 'px' });
        pieces.push(bk);
      }
    }
    const spans = words.map((w, i) => {
      const kw = line.kw?.[i];
      const s = el('span', 'lw wait' + (kw ? ` kw kw-${kw}` : ''), p, w);
      if (i < words.length - 1) s.style.marginRight = style === 'tag' ? '0.2em' : '0.3em';
      return s;
    });
    if (style === 'gig') p.appendChild(p.querySelector('.foot'));
    if (style === 'ransom') {
      spans.forEach((s) => {
        const [f, w, bg, fg] = pick(RANSOM);
        s.style.cssText += `;font-family:${f};font-weight:${w};--rb:${bg};--rc:${fg};rotate:${rand(-7, 7).toFixed(1)}deg;font-size:${rand(0.82, 1.18).toFixed(2)}em`;
        if (chance(0.3)) s.style.textTransform = 'uppercase';
      });
    }
    if (style === 'dymo') {
      // one strip of tape per row the text fits into
      let row = null, rw = 0;
      const cap = maxW * 0.9;
      spans.forEach((s) => {
        const w = s.textContent.length * size * 0.82;
        if (!row || rw + w > cap) { row = el('div', 'row', p); row.style.rotate = rand(-3, 3).toFixed(1) + 'deg'; rw = 0; }
        row.appendChild(s); rw += w + size * 0.5;
      });
    }
    let f = size;
    for (let i = 0; i < 12 && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2); i++) { f *= 0.92; p.style.fontSize = f + 'px'; }
    pieces.push(p);
    cur = { line, p, spans, style, col, lit: -1, size: f };
    if (trainIn > t && !still.matches) anim(p, [{ translate: `${W * 1.3}px 0` }, { translate: '0 0' }], { duration: (trainIn - t) * 1000, easing: 'cubic-bezier(.2,.7,.2,1)' });
    if (boxed) {
      if (!still.matches) anim(p, [{ transform: 'scale(1.15) rotate(4deg)', opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out', fill: 'none' });
    } else if (style === 'stencil') {
      const b = el('div', 'board', world);
      Object.assign(b.style, { left: pos.x - maxW * 0.03 + 'px', top: pos.y - hgt * 0.1 + 'px', width: maxW * 1.06 + 'px', height: hgt * 1.3 + 'px', rotate: p.style.rotate });
      b.style.setProperty('--col', col);
      anim(b, [{ opacity: 0 }, { opacity: 0.16 }], { duration: 900 });
      pieces.push(b);
      stencilSheet(p, S, f, spans);
    }
    can.style.setProperty('--col', col);
    if (!boxed) can.style.opacity = 1;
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
      if (cur.style !== 'paste' && cur.style !== 'gig' && cur.style !== 'sticker') {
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
      later((ms + 150) / 1000, () => {
        if (cur === hold) can.style.opacity = 0;
        if (hold.style === 'throw') sparks(hold.p);
        if (hold.sheet) liftSheet(hold.sheet);
      });
    }
  }

  function mist(x, y, w, h, col) {
    if (still.matches) return;
    for (let k = 0; k < 6; k++) {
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


  // ---------- stencils, surfaces, the things in the alley ----------
  const mctx = document.createElement('canvas').getContext('2d');
  /** A cardboard stencil taped over the spot: the letters are cut out of it, the paint goes through. */
  function stencilSheet(p, S, f, spans) {
    if (still.matches) return;
    const pad = f * 0.6, pw = p.clientWidth, ph = p.clientHeight;
    mctx.font = `${S.w} ${f}px ${S.fam}`;
    const tm = mctx.measureText('HG');
    const asc = tm.fontBoundingBoxAscent || f * 0.8, desc = tm.fontBoundingBoxDescent || f * 0.2;
    const id = 'kkst' + Math.random().toString(36).slice(2, 8);
    const NS = 'http://www.w3.org/2000/svg';
    const sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('class', 'sheet');
    sv.setAttribute('width', pw + pad * 2); sv.setAttribute('height', ph + pad * 2);
    Object.assign(sv.style, { left: -pad + 'px', top: -pad + 'px' });
    const holes = spans.map((s) => {
      const y = s.offsetTop + pad + (s.offsetHeight - (asc + desc)) / 2 + asc;
      return `<text x="${(s.offsetLeft + pad).toFixed(1)}" y="${y.toFixed(1)}" style="font: ${S.w} ${f}px ${S.fam}; letter-spacing: .04em">${s.textContent.replace(/[<&]/g, '')}</text>`;
    }).join('');
    sv.innerHTML = `<defs><mask id="${id}" maskUnits="userSpaceOnUse"><rect width="100%" height="100%" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="${(f * 0.05).toFixed(1)}">${holes}</g></mask>
      <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c79a62"/><stop offset=".6" stop-color="#b0814a"/><stop offset="1" stop-color="#94683a"/></linearGradient></defs>
      <rect width="100%" height="100%" rx="3" fill="url(#${id}g)" mask="url(#${id})"/>
      <g fill="none" stroke="rgba(60,35,10,.55)" stroke-width="1.2">${holes}</g>
      <rect x="${pad * 0.2}" y="${pad * 0.15}" width="${pad * 1.4}" height="${pad * 0.45}" fill="rgba(235,225,190,.85)" transform="rotate(-8 ${pad} ${pad * 0.4})"/>
      <rect x="${pw + pad * 0.4}" y="${ph + pad * 1.3}" width="${pad * 1.4}" height="${pad * 0.45}" fill="rgba(235,225,190,.85)" transform="rotate(10 ${pw + pad} ${ph + pad * 1.5})"/>`;
    p.appendChild(sv);
    anim(sv, [{ transform: 'translate(-30px,-50px) rotate(-6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'ease-out' });
    sheet = sv;
    if (cur) cur.sheet = sv;
  }
  function liftSheet(sv) {
    if (!sv.isConnected) return;
    if (sheet === sv) sheet = null;
    const a = anim(sv, [{ transform: 'none', opacity: 1 }, { transform: 'translate(24px,-40px) rotate(-10deg) scale(1.03)', opacity: 1, offset: 0.45 }, { transform: 'translate(140px,-280px) rotate(-34deg) scale(1.08)', opacity: 0 }],
      { duration: 1200, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    a.finished.then(() => sv.remove(), () => {});
  }

  function sizeSurf(e) {
    Object.assign(e.style, { width: W + 'px' });
    const tw = Math.round(clamp(H * 0.075, 28, 64));
    e.style.setProperty('--tw', tw + 'px'); e.style.setProperty('--th', Math.round(tw * 0.5) + 'px');
  }
  function makeSurf(kind) {
    const e = el('div', 'surf s-' + kind, null);
    wall.after(e);
    sizeSurf(e);
    if (kind === 'train') {
      e.style.setProperty('--stripe', pick(['#d8232a', '#1a7f6e', '#f2a900', '#2457c5']));
      [0.04, 0.22, 0.6, 0.78].forEach((x) => Object.assign(el('div', 'tw', e).style, { left: x * 100 + '%', width: '15%' }));
      Object.assign(el('div', 'td', e).style, { left: '43%' });
      el('div', 'tn', e, `${pick(['K', 'R', 'M'])}${Math.floor(rand(100, 999))}`);
    }
    return e;
  }
  /** At a seam the wall changes: a shutter rattles down, tiles wipe across, a train pulls in or leaves. */
  function changeSurface() {
    const next = pick(SURF.filter((k) => k !== surfKind));
    const old = surfEl, oldKind = surfKind, oldPieces = pieces.splice(0);
    const slow = still.matches;
    if (oldKind === 'train' && old && !slow) {
      // the train leaves, and takes the words on it with it
      [old, ...oldPieces].forEach((e) => anim(e, [{ translate: '0 0' }, { translate: `${-W * 1.4}px 0` }], { duration: 1300, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }).finished.then(() => e.remove(), () => {}));
    } else {
      oldPieces.forEach((e) => out(e, [{ opacity: getComputedStyle(e).opacity }, { opacity: 0 }], { duration: slow ? 1 : 400 }));
      if (old) later(next === 'brick' ? 0 : 0.9, () => (next === 'brick' ? out(old, [{ opacity: 1 }, { opacity: 0 }], { duration: slow ? 1 : 600 }) : old.remove()));
    }
    surfKind = next;
    surfEl = next === 'brick' ? null : makeSurf(next);
    const trainy = next === 'train';
    [fire, blade, pipe].forEach((e) => { e.style.opacity = trainy ? 0 : ''; });
    if (!surfEl || slow) return;
    if (trainy) {
      trainIn = t + 1.3;
      anim(surfEl, [{ translate: `${W * 1.3}px 0` }, { translate: `${-W * 0.01}px 0`, offset: 0.85 }, { translate: '0 0' }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.2,1)' });
      burstSweep();
    } else if (next === 'shutter') {
      anim(surfEl, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 900, easing: 'cubic-bezier(.5,0,.7,1)' });
      later(0.9, () => kick2());
    } else {
      anim(surfEl, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 800, easing: 'cubic-bezier(.6,0,.2,1)' });
    }
  }

  function bang() {
    if (still.matches) return;
    anim(lid, [{ rotate: '0deg' }, { rotate: '-30deg', offset: 0.35 }, { rotate: '0deg', offset: 0.68 }, { rotate: '-7deg', offset: 0.82 }, { rotate: '0deg' }], { duration: 460, easing: 'ease-out' });
    later(0.3, () => { shakeT = Math.max(shakeT, 0.12); });
  }

  function ringBooth() {
    if (still.matches || booth.style.display === 'none') return;
    for (let i = 0; i < 3; i++) later(i * 0.7, () => {
      anim(rx, [{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-9deg' }, { rotate: '7deg' }, { rotate: '0deg' }], { duration: 420 });
      anim(booth, [{ '--lit': 0.55 }, { '--lit': 1 }, { '--lit': 0.55 }], { duration: 420 });
      const r = el('div', 'ring', world, pick(['rrring', 'ring!', 'brrr']));
      Object.assign(r.style, { left: W * 1.86 + rand(-0.02, 0.06) * W + 'px', top: H * rand(0.18, 0.26) + 'px', rotate: rand(-14, 14) + 'deg' });
      out(r, [{ opacity: 0, transform: 'translateY(10px) scale(.8)' }, { opacity: 1, transform: 'none', offset: 0.25 }, { opacity: 0, transform: 'translateY(-24px)' }], { duration: 1100 });
    });
  }

  /** A cat walks along the bottom of the wall. */
  function walkCat() {
    if (still.matches) return;
    const NS = 'http://www.w3.org/2000/svg';
    const sv = document.createElementNS(NS, 'svg');
    sv.setAttribute('class', 'cat');
    sv.setAttribute('viewBox', '0 0 120 70');
    sv.innerHTML = `<path class="tl" d="M14 30 C 2 22, 2 6, 12 2" />
      <rect class="lg" x="22" y="40" width="7" height="26" rx="3"/><rect class="lg b" x="32" y="40" width="7" height="26" rx="3"/>
      <rect class="lg b" x="76" y="40" width="7" height="26" rx="3"/><rect class="lg" x="86" y="40" width="7" height="26" rx="3"/>
      <path class="bd" d="M14 30 C 20 22, 60 20, 84 24 C 92 18, 96 12, 98 6 L 102 16 L 106 6 L 110 18 C 118 24, 116 38, 104 42 C 96 46, 88 46, 84 46 C 60 50, 30 50, 18 44 C 12 40, 10 34, 14 30 Z"/>
      <circle class="ey" cx="106" cy="27" r="2.2"/>`;
    world.appendChild(sv);
    const h = Math.max(26, H * 0.075), w = h * (120 / 70);
    const dir = chance(0.5) ? 1 : -1;
    const lo = cam.panel ? W : 0;
    Object.assign(sv.style, { width: w + 'px', height: h + 'px', top: H * 0.86 + H * 0.045 - h + 'px', transform: dir < 0 ? 'scaleX(-1)' : '' });
    cat = { el: sv, x: dir > 0 ? lo - w : lo + W, dir, speed: W * rand(0.07, 0.1), lo, w };
    sv.style.left = cat.x + 'px';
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
    await Promise.race([document.fonts.load(`${sty}${wt} 40px ${fam}`).catch(() => {}), sleep(700)]);
    if (!alive()) return;
    go(1, cracking ? 0.35 : 0);
    // the wall lines left behind fade now, so a half-seen old line never passes for the current one
    fadeOld();
    sign.textContent = lineNo % 3 === 0 ? pick(SHOPS) : sign.textContent;
    pane = makePane(line, kind, fam, wt, sty);
    pane.born = t + (cam.panel === 1 && Math.abs(cam.cx - W * 1.5) < W * 0.1 ? 0.1 : 0.45);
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
  let canvasClear = false;
  function draw(dt) {
    const g = c.g;
    // nothing on the glass layer: clear it once, then leave it alone
    const busy = remnants.length || pane || cracking || shards.length || sparkles.length;
    if (!busy) { if (!canvasClear) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.cv.width, c.cv.height); canvasClear = true; } return; }
    canvasClear = false;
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
    world.querySelectorAll('.backer, .ring').forEach((x) => x.remove());
    if (sheet) { sheet.remove(); sheet = null; }
    go(0);
  }

  return {
    meta: 'light',
    onTick({ dt, beat }) {
      t += dt;
      // (the lamp cones are a fixed cut-paper wash now: no per-frame glow to restyle)
      if (!paused) open.style.opacity = Math.random() < 0.01 ? 0.3 : 1;
      if (dt > 0) {
        if (timers.length) { const due = timers.filter((x) => x.at <= t); timers = timers.filter((x) => x.at > t); due.forEach((x) => x.fn()); }
        // the blade sign stutters: a letter drops out, now and then the whole thing
        if (!still.matches) {
          const ls = blade.children;
          if (ls.length && Math.random() < dt * 1.4) { const L = ls[Math.floor(Math.random() * ls.length)]; L.classList.add('off'); later(rand(0.05, 0.5), () => L.classList.remove('off')); }
          if (Math.random() < dt * 0.15) { [...ls].forEach((L) => L.classList.add('off')); later(0.12, () => [...ls].forEach((L) => L.classList.remove('off'))); }
        }
        if (cat) {
          cat.x += cat.dir * cat.speed * dt;
          cat.el.style.left = cat.x.toFixed(1) + 'px';
          if (cat.x > cat.lo + W + 10 || cat.x < cat.lo - cat.w - 10) { cat.el.remove(); cat = null; }
        }
      }
      // camera
      if (cam.wait > 0) cam.wait -= dt;
      else {
        const tx = cam.panel ? W * 1.5 : W * 0.5;
        const drift = still.matches ? 0 : Math.sin(t * 0.09) * W * 0.012;
        const ts = still.matches ? 1.04 : (cam.chorus ? 1.09 : 1.05) + Math.sin(t * 0.13) * 0.008;
        const k = still.matches ? 1 : Math.min(1, dt * 3.4);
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
    onBeat(b) {
      if (b.bar === 0 && (cam.chorus || (b.energy || 0) > 0.75) && cam.panel === 0 && chance(0.45)) bang();
      if (b.bar === 0 && cur && !cur.glass && can.style.opacity === '1' && !still.matches) anim(can, [{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 160, fill: 'none' });
    },
    onWord({ index, line }) {
      said = index;
      const next = line?.wordTimes?.[index + 1], now = line?.wordTimes?.[index];
      reveal(index, next && now ? (next - now) * 0.8 : 280);
      if (LOUD.has(line?.kw?.[index])) { smashBottle(); if (cam.panel === 0) bang(); }
    },
    onPause(p) { paused = p; root.getAnimations({ subtree: true }).forEach((a) => (p ? a.playState === 'running' && a.pause() : a.playState === 'paused' && a.play())); },
    onTrack() {
      clearAll(); sign.textContent = pick(SHOPS); setBlade(pick(BLADES));
      if (surfEl) { surfEl.remove(); surfEl = null; surfKind = 'brick'; [fire, blade, pipe].forEach((e) => { e.style.opacity = ''; }); }
      lastChorus = false;
    },
    onReset() { clearAll(); },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); c.destroy(); timers = []; },
  };
}
