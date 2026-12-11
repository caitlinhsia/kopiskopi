// Silent Film: a night at the picture house. Velvet curtains and a gilt
// proscenium, rows of heads in silhouette, and the projector's beam full of
// dust. On screen the song plays as a silent picture: the album art is the
// footage (grey, grainy, weaving in the gate), cut between intertitles that
// change their dress every line: an art deco card, a line of dialogue, a
// caption under the picture, a portrait in an iris. Each stretch of the song
// gets its own reel tint (sepia, amber, a night blue, rose). The chorus
// irises open onto a sunburst marquee; a gap runs the countdown leader.
// Around it the house is alive: a pianist in the pit plays along, the
// projectionist's porthole shows the reels spinning (and changing at each
// new stretch), an usher's torch sweeps the stalls, and the heads in the
// rows nod, lean and jump. Cards come in more dress too: a Gatsby fan, an
// art nouveau oval, a spinning newspaper extra, a run of filmstrip frames.
import { el, css, anim, rand, pick, chance, sequencer, fontReady, room, lyric, useFonts, canvas, tornPath, cutPath, tape } from './lib.js';
import { artCycler, artFrame } from './art.js';

const DECO = "'Limelight', 'Playfair Display', serif";
const FAT = "'Abril Fatface', 'Playfair Display', serif";
const CINZEL = "'Cinzel', 'Playfair Display', serif";
const PLAY = "'Playfair Display', Georgia, serif";
const POIRET = "'Poiret One', 'Playfair Display', sans-serif";
const ITAL = "'Italiana', 'Playfair Display', serif";
const CDECO = "'Cinzel Decorative', 'Cinzel', serif";
const NEWS = "'Oswald', 'Arial Narrow', sans-serif";
const OLDNEWS = "'Old Standard TT', Georgia, serif";
const TYPE = "'Special Elite', 'Courier New', monospace";
const SCRIPT = "'Pinyon Script', 'Playfair Display', cursive";
const TINTS = [
  { c: '#b48a55', name: 'sepia' },
  { c: '#d6a243', name: 'amber' },
  { c: '#5677a8', name: 'night' },
  { c: '#b56b78', name: 'rose' },
  { c: '#7d9a72', name: 'green' },
];
const GILT = '#d8b46a';
try { CSS.registerProperty({ name: '--a', syntax: '<angle>', inherits: false, initialValue: '0deg' }); } catch { /* already registered */ }

// One art deco corner: a quarter sunburst with stepped lines.
const CORNER = `<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.6">
  <path d="M2 58 V2 H58"/><path d="M8 58 V8 H58"/><path d="M14 30 V14 H30"/>
  <path d="M14 14 L34 34"/><path d="M14 14 L40 22"/><path d="M14 14 L22 40"/>
  <circle cx="14" cy="14" r="3" fill="currentColor"/></svg>`;

const VINE = `<svg viewBox="0 0 120 40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
  <path d="M4 20 C 30 20, 34 4, 56 8 S 84 34, 116 20"/><path d="M30 15 c -6 -8 -14 -6 -16 -2 c 6 4 12 4 16 2z" fill="currentColor"/>
  <path d="M74 26 c 6 8 14 6 16 2 c -6 -4 -12 -4 -16 -2z" fill="currentColor"/><circle cx="56" cy="8" r="2.4" fill="currentColor"/></svg>`;

css('filmcards', `
.sc-filmcards .hall { position: absolute; inset: 0; transform-origin: 50% 42%; will-change: transform; }
.sc-filmcards .proscen { position: absolute; left: 50%; top: 42%; width: calc(var(--sw) * 1.16); aspect-ratio: 1.26; translate: -50% -50%; border-radius: 48% 48% 0 0 / 22% 22% 0 0;
  background: linear-gradient(#2a1a10, #120b07); box-shadow: inset 0 0 0 calc(var(--sw) * .008) ${GILT}, inset 0 0 0 calc(var(--sw) * .016) #3a2614, inset 0 0 0 calc(var(--sw) * .02) rgba(216,180,106,.5), 0 2vmin 6vmin rgba(0,0,0,.6); }
.sc-filmcards .curtain { position: absolute; top: 0; bottom: 16%; width: 18%; z-index: 2;
  background: repeating-linear-gradient(90deg, #4f0a11 0 1.6vmin, #8e1a24 1.6vmin 3vmin, #c23440 3.2vmin, #6a0e17 3.4vmin 4.6vmin);
  box-shadow: inset 0 0 5vmin rgba(0,0,0,.65); transform-origin: 50% 0; }
.sc-filmcards .curtain::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(255,210,170,.12), transparent 40%, rgba(0,0,0,.4)); }
.sc-filmcards.tall .curtain { width: 11%; }
.sc-filmcards.tall { --tie: 8%; }
.sc-filmcards .curtain.l { left: 0; border-radius: 0 0 46% 0; transform-origin: 0 0; }
.sc-filmcards .curtain.r { right: 0; border-radius: 0 0 0 46%; transform-origin: 100% 0; }
.sc-filmcards .curtain.r::after { background: linear-gradient(-90deg, rgba(255,210,170,.12), transparent 40%, rgba(0,0,0,.4)); }
.sc-filmcards .tie { position: absolute; top: 58%; width: 3vmin; height: 7vmin; border-radius: 40%; background: radial-gradient(circle at 40% 35%, #f3d68e, ${GILT} 45%, #7a5a22); box-shadow: 0 .6vmin 1.2vmin rgba(0,0,0,.6); z-index: 3; }
.sc-filmcards .valance { position: absolute; left: 0; right: 0; top: 0; height: 10%; z-index: 3; background: repeating-linear-gradient(90deg, #6e1019 0 3vmin, #a8283a 3vmin 4.4vmin, #6e1019 5vmin); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.6);
  -webkit-mask: radial-gradient(60% 100% at 50% 0, #000 98%, transparent) 0 0 / 7vmin 100%; mask: radial-gradient(60% 100% at 50% 0, #000 98%, transparent) 0 0 / 7vmin 100%; }
.sc-filmcards .fringe { position: absolute; left: 0; right: 0; top: 9.2%; height: 1.2vmin; z-index: 3; background: repeating-linear-gradient(90deg, ${GILT} 0 2px, transparent 2px 5px); opacity: .7; }
.sc-filmcards .screen { position: absolute; left: 50%; top: 42%; width: var(--sw); aspect-ratio: 1.37; translate: -50% -50%; background: #0c0b09; overflow: hidden;
  box-shadow: 0 0 0 calc(var(--sw) * .006) #050403, 0 0 calc(var(--sw) * .3) rgba(255,240,200,.16); }
.sc-filmcards .film { position: absolute; inset: -1.5%; will-change: transform; }
.sc-filmcards .film > .flk { position: absolute; inset: 0; z-index: 9; background: #000; opacity: 0; pointer-events: none; will-change: opacity; }
.sc-filmcards .reel { position: absolute; inset: 0; overflow: hidden; z-index: 0; }
.sc-filmcards .reel .kk-art { filter: grayscale(1) contrast(1.25) brightness(.9) !important; }
.sc-filmcards .shot { position: absolute; inset: 0; z-index: 1; }
.sc-filmcards .card { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, #1d1a15, #080706 75%); color: #f2ead6; }
.sc-filmcards .txt { position: absolute; --ghost: .08; --gblur: 2px; }
.sc-filmcards .txt .lw { transition: opacity .4s ease-out, filter .4s ease-out; }
.sc-filmcards .frame { position: absolute; inset: 6% 6.5%; border: calc(var(--sw) * .004) solid rgba(242,234,214,.85); }
.sc-filmcards .frame::before { content: ''; position: absolute; inset: calc(var(--sw) * .01); border: 1px solid rgba(242,234,214,.5); }
.sc-filmcards .cn { position: absolute; width: 9%; color: rgba(242,234,214,.9); }
.sc-filmcards .cn svg { display: block; width: 100%; }
.sc-filmcards .rule { position: absolute; left: 50%; translate: -50% 0; width: 26%; height: calc(var(--sw) * .02); color: rgba(242,234,214,.85); }
.sc-filmcards .rule::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: currentColor; }
.sc-filmcards .rule::after { content: ''; position: absolute; left: 50%; top: 50%; width: calc(var(--sw) * .016); aspect-ratio: 1; translate: -50% -50%; rotate: 45deg; background: currentColor; }
.sc-filmcards .quote { position: absolute; font: 400 calc(var(--sw) * .22) / 1 ${FAT}; color: rgba(242,234,214,.18); }
.sc-filmcards .band { position: absolute; left: 0; right: 0; bottom: 0; height: 34%; background: linear-gradient(transparent, rgba(5,4,3,.92) 30%); }
.sc-filmcards .iris { position: absolute; isolation: isolate; top: 18%; height: 64%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 calc(var(--sw) * .006) rgba(242,234,214,.7), 0 0 calc(var(--sw) * .08) rgba(0,0,0,.9); }
.sc-filmcards .iris .kk-art { filter: grayscale(1) contrast(1.3) !important; }
.sc-filmcards .burst { position: absolute; inset: -40%; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(242,234,214,.11) 0 6deg, transparent 6deg 12deg); }
.sc-filmcards .tint { position: absolute; inset: 0; mix-blend-mode: multiply; opacity: .62; transition: background-color 1.2s; pointer-events: none; }
.sc-filmcards .glow { position: absolute; inset: 0; opacity: .14; background: radial-gradient(ellipse at 50% 40%, rgba(255,250,235,.7), transparent 65%); pointer-events: none; }
.sc-filmcards canvas.dust { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; will-change: transform; }
.sc-filmcards .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,.75)); pointer-events: none; }
.sc-filmcards .burn { position: absolute; width: 40%; aspect-ratio: 1; border-radius: 50%; pointer-events: none; mix-blend-mode: screen;
  background: radial-gradient(circle, #fff 0 10%, #ffe2a0 22%, #ff8a2a 40%, rgba(160,40,0,.6) 58%, transparent 70%); }
.sc-filmcards .cue { position: absolute; right: 7%; top: 7%; width: 4.5%; aspect-ratio: 1; border-radius: 50%; border: 2px solid rgba(255,255,255,.75); background: rgba(255,255,255,.12); opacity: 0; }
.sc-filmcards .leader { position: absolute; inset: 0; display: grid; place-items: center; color: #e9e1cc; font: 400 calc(var(--sw) * .32) / 1 ${CINZEL}; background: #6e6a62; overflow: hidden; }
.sc-filmcards .leader .sweep { position: absolute; inset: -50%; background: conic-gradient(from 0deg, rgba(0,0,0,.45) 0 var(--a, 0deg), transparent var(--a, 0deg)); }
.sc-filmcards .leader::before, .sc-filmcards .leader::after { content: ''; position: absolute; border-radius: 50%; border: calc(var(--sw) * .006) solid rgba(240,235,220,.85); }
.sc-filmcards .leader::before { width: 64%; aspect-ratio: 1; }
.sc-filmcards .leader::after { width: 52%; aspect-ratio: 1; }
.sc-filmcards .leader .cross { position: absolute; inset: 0; background: linear-gradient(rgba(240,235,220,.7), rgba(240,235,220,.7)) 50% 0 / 2px 100% no-repeat, linear-gradient(rgba(240,235,220,.7), rgba(240,235,220,.7)) 0 50% / 100% 2px no-repeat; }
.sc-filmcards .leader b { position: relative; font-weight: 400; z-index: 1; }
.sc-filmcards .beam { position: absolute; left: 50%; bottom: -4%; width: calc(var(--sw) * 1.05); height: 68%; translate: -50% 0; pointer-events: none; z-index: 4;
  background: linear-gradient(0deg, rgba(255,240,200,.15), rgba(255,240,200,.05) 40%, transparent 62%); clip-path: polygon(48.5% 100%, 51.5% 100%, 100% 0, 0 0); mix-blend-mode: screen; }
.sc-filmcards canvas.motes { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; will-change: transform; }
.sc-filmcards .seats { position: absolute; left: -4%; right: -4%; bottom: -1%; height: 22%; z-index: 5; pointer-events: none; }
.sc-filmcards .row { position: absolute; left: 0; right: 0; bottom: 0; height: 100%; }
.sc-filmcards .head { position: absolute; bottom: 0; background: #040303; border-radius: 48% 48% 10% 10% / 60% 60% 10% 10%; }
.sc-filmcards .head::after { content: ''; position: absolute; left: -45%; right: -45%; bottom: -60%; height: 80%; border-radius: 50% 50% 0 0; background: inherit; }
.sc-filmcards .head.hat::before { content: ''; position: absolute; left: -30%; right: -30%; top: 6%; height: 18%; border-radius: 40%; background: inherit; }
.sc-filmcards .head.hat { border-radius: 30% 30% 10% 10% / 40% 40% 10% 10%; }
.sc-filmcards .row.back .head { background: #0b0807; }
.sc-filmcards .row.back { bottom: 22%; }

.sc-filmcards .gatsby { position: absolute; inset: 0; background: #0b0a08; color: #efe3c4; }
.sc-filmcards .gatsby .arch { position: absolute; inset: 7% 9%; border: calc(var(--sw) * .004) solid rgba(239,227,196,.85); clip-path: polygon(0 14%, 14% 14%, 14% 6%, 30% 6%, 30% 0, 70% 0, 70% 6%, 86% 6%, 86% 14%, 100% 14%, 100% 100%, 0 100%); }
.sc-filmcards .gatsby .arch::before { content: ''; position: absolute; inset: calc(var(--sw) * .012); border: 1px solid rgba(239,227,196,.45); clip-path: inherit; }
.sc-filmcards .gatsby .fan { position: absolute; left: 50%; top: 2%; width: 34%; aspect-ratio: 2; translate: -50% 0; border-radius: 100% 100% 0 0 / 200% 200% 0 0; overflow: hidden;
  background: repeating-conic-gradient(from -90deg at 50% 100%, rgba(239,227,196,.75) 0 2deg, transparent 2deg 11.25deg); -webkit-mask: radial-gradient(circle at 50% 100%, transparent 28%, #000 29%); mask: radial-gradient(circle at 50% 100%, transparent 28%, #000 29%); }
.sc-filmcards .gatsby .steps { position: absolute; left: 50%; bottom: 9%; translate: -50% 0; width: 30%; height: calc(var(--sw) * .03);
  background: linear-gradient(currentColor, currentColor) 50% 0 / 100% 1px no-repeat, linear-gradient(currentColor, currentColor) 50% 50% / 70% 1px no-repeat, linear-gradient(currentColor, currentColor) 50% 100% / 40% 1px no-repeat; opacity: .8; }
.sc-filmcards .nouveau { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, #241d14, #0a0806 80%); color: #f4ead0; }
.sc-filmcards .nouveau .oval { position: absolute; inset: 9% 13%; border-radius: 50%; border: calc(var(--sw) * .004) solid rgba(222,190,120,.85); box-shadow: inset 0 0 0 calc(var(--sw) * .01) rgba(0,0,0,.6), inset 0 0 0 calc(var(--sw) * .013) rgba(222,190,120,.4); }
.sc-filmcards .nouveau .vine { position: absolute; width: 22%; color: rgba(222,190,120,.85); }
.sc-filmcards .nouveau .vine svg { display: block; width: 100%; }
.sc-filmcards .paper { position: absolute; left: 50%; top: 50%; width: 84%; height: 86%; translate: -50% -50%; background: #e9e1cc; color: #17140f; box-shadow: 0 0 calc(var(--sw) * .05) rgba(0,0,0,.8); padding: 0; overflow: hidden; }
.sc-filmcards .paper .mast { position: absolute; left: 4%; right: 4%; top: 3%; text-align: center; font: 700 calc(var(--sw) * .052) / 1 ${OLDNEWS}; letter-spacing: .04em; border-bottom: 3px double #17140f; padding-bottom: 1.2%; }
.sc-filmcards .paper .date { position: absolute; left: 4%; right: 4%; top: 13.5%; display: flex; justify-content: space-between; font: 400 calc(var(--sw) * .016) / 1 ${OLDNEWS}; text-transform: uppercase; border-bottom: 1px solid #17140f; padding-bottom: .8%; }
.sc-filmcards .paper .extra { position: absolute; right: 5%; top: 19%; font: 700 calc(var(--sw) * .024) / 1 ${NEWS}; color: #e9e1cc; background: #9e1b1b; padding: .6% 1.4%; rotate: 6deg; }
.sc-filmcards .paper .cols { position: absolute; left: 4%; right: 4%; bottom: 4%; height: 22%; display: grid; grid-template-columns: repeat(4, 1fr); gap: 3%; }
.sc-filmcards .paper .cols i { background: repeating-linear-gradient(#17140f 0 1px, transparent 1px calc(var(--sw) * .011)); opacity: .45; }
.sc-filmcards .paper .ph { position: absolute; left: 4%; bottom: 4%; width: 22%; height: 22%; background: #555 center / cover; filter: grayscale(1) contrast(1.4); }
.sc-filmcards .strip { position: absolute; left: -10%; right: -10%; top: 56%; height: 34%; background: #15110d; }
.sc-filmcards .strip::before, .sc-filmcards .strip::after { content: ''; position: absolute; left: 0; right: 0; height: 13%; background: radial-gradient(closest-side, transparent 55%, #15110d 60%) 0 0 / calc(var(--sw) * .045) 100%, #d8cfb8; opacity: .9; }
.sc-filmcards .strip::before { top: 0; } .sc-filmcards .strip::after { bottom: 0; }
.sc-filmcards .strip .frames { position: absolute; top: 17%; bottom: 17%; left: 0; display: flex; gap: calc(var(--sw) * .02); will-change: transform; }
.sc-filmcards .strip .fr { height: 100%; aspect-ratio: 1.33; background: #444 center / cover; filter: grayscale(1) contrast(1.3) sepia(.25); border-radius: 3px; flex: none; }
.sc-filmcards .splice { position: absolute; inset: 0; background: #fffdf2; z-index: 6; pointer-events: none; }
.sc-filmcards .splice::after { content: ''; position: absolute; right: 9%; top: 9%; width: 6%; aspect-ratio: 1; border-radius: 50%; background: #0c0b09; }
.sc-filmcards .booth { position: absolute; z-index: 6; width: calc(var(--sw) * .19); aspect-ratio: 1; border-radius: 50%; overflow: hidden; pointer-events: none;
  background: radial-gradient(circle at 50% 40%, #3a2b1d, #120c08 75%); box-shadow: 0 0 0 calc(var(--sw) * .01) #6b5130, 0 0 0 calc(var(--sw) * .014) #2a1c10, 0 1vmin 3vmin rgba(0,0,0,.7), inset 0 0 calc(var(--sw) * .04) rgba(0,0,0,.9); }
.sc-filmcards .booth .rl { position: absolute; border-radius: 50%; aspect-ratio: 1; background: radial-gradient(circle, #ccc 0 9%, #222 10% 14%, #5c5c5c 15% 22%, transparent 23%), repeating-conic-gradient(#8d8d8d 0 12deg, transparent 12deg 60deg), radial-gradient(circle, #2a2622 0 60%, #8d8d8d 61% 64%, transparent 65%); }
.sc-filmcards .booth .rl.a { left: 12%; top: 10%; width: 44%; }
.sc-filmcards .booth .rl.b { left: 46%; top: 42%; width: 40%; }
.sc-filmcards .booth .pj { position: absolute; left: 22%; top: 62%; width: 40%; height: 20%; border-radius: 12% / 30%; background: linear-gradient(#4b4f55, #23262a); }
.sc-filmcards .booth .pj::after { content: ''; position: absolute; right: -14%; top: 25%; width: 20%; height: 50%; border-radius: 30%; background: radial-gradient(circle at 70% 50%, #fff6d8 0 30%, #b9a370 45%, #2d2a26 60%); }
.sc-filmcards .booth .lbl { position: absolute; left: 0; right: 0; bottom: 6%; text-align: center; font: 400 calc(var(--sw) * .022) / 1 ${CINZEL}; color: #f1d58f; letter-spacing: .1em; text-shadow: 0 0 6px #000; }
.sc-filmcards .booth .shutter { position: absolute; inset: 0; background: rgba(255,240,200,.14); mix-blend-mode: screen; }
.sc-filmcards .pit { position: absolute; z-index: 6; bottom: 0; right: 1.5%; width: calc(var(--sw) * .3); aspect-ratio: 1.5; pointer-events: none; }
.sc-filmcards .pit .lamp { position: absolute; left: 34%; top: -30%; width: 120%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle, rgba(255,205,130,.55), rgba(255,180,100,.18) 38%, transparent 66%); }
.sc-filmcards .pit .upright { position: absolute; left: 4%; bottom: 0; width: 58%; height: 62%; background: linear-gradient(180deg, rgba(255,200,130,.22), transparent 30%), linear-gradient(90deg, #3a2213, #5e3820 40%, #2c190d); border-radius: 4% 4% 0 0; box-shadow: inset 0 calc(var(--pw, 100px) * .02) 0 #8a5a33, 0 0 calc(var(--pw, 100px) * .06) rgba(255,190,110,.25); }
.sc-filmcards .pit .upright::before { content: ''; position: absolute; left: -6%; right: -6%; top: 46%; height: 8%; background: repeating-linear-gradient(90deg, #ece4d0 0 6%, #1b1612 6% 6.6%); box-shadow: 0 2px 0 #0b0604; }
.sc-filmcards .pit .upright::after { content: ''; position: absolute; left: 36%; top: 10%; width: 8%; height: 20%; background: radial-gradient(circle at 50% 30%, #ffe6ad 0 25%, #c2862c 40%, transparent 60%); }
.sc-filmcards .pit .pianist { position: absolute; left: 60%; bottom: 0; width: 26%; height: 58%; transform-origin: 50% 100%; filter: drop-shadow(-1px -1px 0 rgba(255,205,140,.75)) drop-shadow(0 0 calc(var(--pw, 100px) * .03) rgba(255,190,110,.45)); }
.sc-filmcards .pit .pianist::before { content: ''; position: absolute; left: 22%; top: 0; width: 46%; aspect-ratio: 1; border-radius: 50%; background: #050403; }
.sc-filmcards .pit .pianist::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 64%; border-radius: 45% 45% 0 0; background: #050403; }
.sc-filmcards .pit .note { position: absolute; left: 30%; top: 10%; font: 400 calc(var(--pw, 100px) * .15) / 1 Georgia, serif; color: rgba(255,220,160,.85); text-shadow: 0 0 8px rgba(255,190,90,.6); }
.sc-filmcards .torch { position: absolute; z-index: 6; bottom: -2%; width: calc(var(--sw) * .55); height: 46%; translate: -50% 0; transform-origin: 50% 100%; pointer-events: none; opacity: 0; mix-blend-mode: screen; will-change: transform, opacity;
  background: linear-gradient(0deg, rgba(255,246,210,.6), rgba(255,246,210,.12) 60%, transparent); clip-path: polygon(47% 100%, 53% 100%, 78% 0, 22% 0); filter: blur(6px); }
`);

// ---- the collage layer: the picture house cut from card, crepe and foil paper
const KK_GR = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .26  0 0 0 0 .2  0 0 0 .6 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
const KK_DOT = 'radial-gradient(circle, rgba(0,0,0,.55) 0 30%, transparent 34%) 0 0 / 4px 4px';
css('filmcards-collage', `
.sc-filmcards { --gr: ${KK_GR}; background: #1a0f0b ${KK_GR}; background-blend-mode: multiply; }
.sc-filmcards::after { content: ''; position: absolute; inset: 0; z-index: 9; pointer-events: none; background: var(--gr); opacity: .2; }
.sc-filmcards .proscen { border-radius: 0; background: #2b1a10 var(--gr); background-blend-mode: multiply;
  clip-path: polygon(0 100%, 0 18%, 6% 8%, 20% 2%, 50% 0, 80% 2%, 94% 8%, 100% 18%, 100% 100%);
  box-shadow: inset 0 0 0 calc(var(--sw) * .012) #c9a45a, inset 0 0 0 calc(var(--sw) * .02) #3a2614; }
.sc-filmcards .proscen::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(201,164,90,.18) 0 2px, transparent 2px 3.2%); clip-path: inherit; mix-blend-mode: screen; }
.sc-filmcards .curtain { background: none; box-shadow: none; filter: drop-shadow(.4vmin .5vmin .6vmin rgba(0,0,0,.5)); }
.sc-filmcards .curtain::after { display: none; }
.sc-filmcards .curtain.l, .sc-filmcards .curtain.r { border-radius: 0; }
.sc-filmcards .curtain i { position: absolute; top: -2%; bottom: 0; width: 34%; background-color: var(--c); background-image: var(--gr), repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 1px, transparent 1px 7px); background-blend-mode: multiply; }
.sc-filmcards .valance { background: #7a121c var(--gr); background-blend-mode: multiply; box-shadow: none; filter: drop-shadow(0 .5vmin .6vmin rgba(0,0,0,.55)); }
.sc-filmcards .fringe { background: repeating-linear-gradient(90deg, #c9a45a 0 3px, transparent 3px 7px); clip-path: ${tornPath('b', 40)}; opacity: .9; }
.sc-filmcards .tie { border-radius: 0; background: #c9a45a var(--gr); background-blend-mode: multiply; clip-path: polygon(50% 0, 100% 30%, 80% 100%, 50% 80%, 20% 100%, 0 30%); box-shadow: none; filter: drop-shadow(.2vmin .4vmin .4vmin rgba(0,0,0,.5)); }
.sc-filmcards .screen { box-shadow: 0 .6vmin 1vmin rgba(0,0,0,.5); }
.sc-filmcards .card, .sc-filmcards .nouveau, .sc-filmcards .gatsby { background: #14110d var(--gr); background-blend-mode: screen; }
.sc-filmcards .card::before, .sc-filmcards .gatsby::before, .sc-filmcards .nouveau::before { content: ''; position: absolute; inset: 0; background: ${KK_DOT}; opacity: .25; mix-blend-mode: multiply; pointer-events: none; }
.sc-filmcards .burst { background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(242,234,214,.13) 0 6deg, transparent 6deg 12deg); }
.sc-filmcards .paper { background: #e9e1cc var(--gr); clip-path: ${tornPath('trbl', 1)}; }
.sc-filmcards .seats .head { background: #0a0807 var(--gr) !important; background-blend-mode: multiply; border-radius: 0; clip-path: var(--cut); }
.sc-filmcards .seats .head::after { border-radius: 0; clip-path: polygon(14% 0, 86% 0, 100% 100%, 0 100%); left: -40%; right: -40%; }
.sc-filmcards .seats .head.hat::before { border-radius: 0; clip-path: polygon(0 100%, 10% 20%, 90% 20%, 100% 100%); background: #1a1410; }
.sc-filmcards .seats .row.back .head { background-color: #1a1210 !important; }
.sc-filmcards .pit .upright { background: #5a3420 var(--gr); background-blend-mode: multiply; border-radius: 0; clip-path: ${cutPath(1.6)}; box-shadow: none; filter: drop-shadow(0 .4vmin .5vmin rgba(0,0,0,.5)); }
.sc-filmcards .pit .upright::before { background: repeating-linear-gradient(90deg, #f1e9d6 0 6%, #1b1612 6% 6.8%); box-shadow: none; clip-path: ${cutPath(2)}; }
.sc-filmcards .pit .upright::after { background: #ffd98a; clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.sc-filmcards .pit .pianist { filter: none; }
.sc-filmcards .pit .pianist::before, .sc-filmcards .pit .pianist::after { display: none; }
.sc-filmcards .pit .pianist i { position: absolute; background-color: var(--c); background-image: var(--gr); background-blend-mode: multiply; }
.sc-filmcards .pit .pianist .bd { left: 4%; right: 0; bottom: 0; height: 62%; --c: #15121a; clip-path: polygon(18% 0, 70% 4%, 100% 100%, 0 100%, 6% 30%); }
.sc-filmcards .pit .pianist .cl { left: 34%; width: 22%; bottom: 46%; height: 16%; --c: #f1e9d6; clip-path: polygon(0 0, 100% 0, 50% 100%); }
.sc-filmcards .pit .pianist .bt { left: 40%; width: 12%; bottom: 52%; height: 8%; --c: #c2125f; clip-path: polygon(0 0, 50% 40%, 100% 0, 100% 100%, 50% 60%, 0 100%); }
.sc-filmcards .pit .pianist .hd { left: 24%; width: 44%; top: 2%; aspect-ratio: .9; --c: #d9a27a; clip-path: polygon(22% 4%, 78% 2%, 98% 34%, 92% 72%, 62% 98%, 30% 96%, 4% 68%, 2% 30%); transform-origin: 50% 100%; }
.sc-filmcards .pit .pianist .hd::after { content: ''; position: absolute; inset: 0; background: ${KK_DOT}; opacity: .3; }
.sc-filmcards .pit .pianist .hr { left: 20%; width: 52%; top: 0; height: 18%; --c: #120e0c; clip-path: polygon(0 100%, 6% 30%, 40% 0, 90% 10%, 100% 70%, 70% 50%, 30% 60%); }
.sc-filmcards .pit .pianist .ar { left: -6%; width: 30%; bottom: 30%; height: 14%; --c: #221e28; transform-origin: 100% 50%; clip-path: polygon(0 20%, 100% 0, 100% 100%, 0 80%); }
.sc-filmcards .booth { box-shadow: 0 .5vmin .8vmin rgba(0,0,0,.5); background: #1e1612 var(--gr); }
.sc-filmcards .booth .pj { background: #3a3530 var(--gr); border-radius: 0; clip-path: ${cutPath(3)}; }
.sc-filmcards .booth .rl { background: radial-gradient(circle, #e9e1cc 0 9%, transparent 10%), repeating-conic-gradient(#2a2622 0 30deg, #0e0c0a 30deg 60deg); clip-path: ${cutPath(1.5)}; border-radius: 0; }
.sc-filmcards .kk-filmtape { position: absolute; z-index: 7; }
.sc-filmcards .card.velvet { background: #5a0b13 var(--gr); background-blend-mode: multiply; }
.sc-filmcards .card.velvet .burst { background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,211,106,.16) 0 5deg, transparent 5deg 10deg); }
.sc-filmcards .tgram { position: absolute; left: 9%; right: 9%; top: 12%; bottom: 12%; background: #e8dcbc var(--gr); clip-path: ${cutPath(1)}; }
.sc-filmcards .tg-head { position: absolute; left: 6%; right: 6%; top: 7%; padding-bottom: .3em; border-bottom: 2px solid #1d1812; font: 700 calc(var(--sw) * .03) / 1 ${OLDNEWS}; letter-spacing: .14em; color: #1d1812; text-align: center; }
.sc-filmcards .tg-meta { position: absolute; left: 6%; top: 19%; font: 400 calc(var(--sw) * .016) / 1 ${TYPE}; color: #5a4c3a; white-space: pre; }
.sc-filmcards .tg-stop { position: absolute; right: 6%; bottom: 7%; font: 400 calc(var(--sw) * .03) / 1 ${TYPE}; color: #a3161c; letter-spacing: .1em; }
.sc-filmcards .tgram .lw.tslip { background: #f6eedb; padding: 0 .1em; margin: 0; rotate: var(--rot); box-shadow: .1vmin .2vmin .3vmin rgba(0,0,0,.25); }
.sc-filmcards .letter { position: absolute; left: 12%; right: 12%; top: 8%; bottom: 8%; background: #f3ead4 var(--gr); clip-path: ${tornPath('b', 1.2)};
  background-image: var(--gr), repeating-linear-gradient(transparent 0 calc(var(--sw) * .052), rgba(80,110,160,.22) calc(var(--sw) * .052) calc(var(--sw) * .054)); }
.sc-filmcards .lt-to { position: absolute; left: 9%; top: 7%; font: 400 calc(var(--sw) * .05) / 1 ${SCRIPT}; color: #2a1d14; }
.sc-filmcards .seal { position: absolute; right: 7%; bottom: 7%; width: 12%; aspect-ratio: 1; background: #8a1c1c var(--gr); background-blend-mode: multiply; clip-path: polygon(50% 0, 64% 8%, 80% 4%, 86% 20%, 100% 30%, 94% 48%, 100% 66%, 86% 76%, 80% 96%, 62% 92%, 50% 100%, 36% 92%, 18% 96%, 14% 78%, 0 68%, 6% 50%, 0 32%, 14% 22%, 20% 4%, 36% 8%); }
.sc-filmcards .lw.scrap { display: inline-block; padding: .02em .16em; margin: .05em .04em; background-color: var(--slip); background-image: var(--gr); background-blend-mode: multiply; color: #1d1812 !important; clip-path: var(--cut); rotate: var(--rot); }
.sc-filmcards .lw.scrap.hero { background-color: #a3161c; color: #fff4dc !important; }
`);

export default function filmcards(root, ctx) {
  root.classList.add('sc-filmcards');
  const { stage } = room(root, { wall: '#140d0a', floor: false, light: ['50%', '38%'], lightColor: 'rgba(255, 225, 170, .14)', vignette: 0.8 });
  const hall = el('div', 'hall', stage);
  el('div', 'proscen', hall);
  const screen = el('div', 'screen', hall);
  const film = el('div', 'film', screen);
  const reel = el('div', 'reel', film);
  const showArt = artFrame(reel, { ms: 300 });
  const shot = el('div', 'shot', film);
  // the lamp's flicker: a dark sheet over the film whose opacity changes (cheap), not a brightness filter (repaints the frame)
  const flk = el('div', 'flk', film);
  const tint = el('div', 'tint', screen);
  el('div', 'glow', screen);
  const dust = canvas(screen, 'dust');
  el('div', 'vig', screen);
  const cue = el('div', 'cue', screen);
  const curtL = el('div', 'curtain l', hall), curtR = el('div', 'curtain r', hall);
  // each curtain is four overlapping torn strips of crepe paper, cut to a swag at the hem
  for (const [c, side] of [[curtL, 'l'], [curtR, 'r']]) {
    const reds = ['#5a0b13', '#9a1c28', '#7a121c', '#b52a36'];
    for (let i = 0; i < 4; i++) {
      const st = el('i', '', c);
      st.style.cssText = `${side === 'l' ? 'left' : 'right'}:${i * 22}%;--c:${reds[i]};clip-path:${tornPath('lrb', 1.8)};` +
        `bottom:${rand(0, 6).toFixed(1)}%;rotate:${rand(-0.6, 0.6).toFixed(2)}deg`;
    }
  }
  el('div', 'tie', hall).style.left = 'calc(var(--tie, 15%))';
  el('div', 'tie', hall).style.right = 'calc(var(--tie, 15%))';
  el('div', 'valance', hall);
  el('div', 'fringe', hall);
  el('div', 'beam', hall);
  const motes = canvas(hall, 'motes');
  // the screen's size, read only on resize (reading it every frame forced a layout)
  let scrW = 0, scrH = 0;
  motes.onResize = () => { scrW = screen.offsetWidth; scrH = screen.offsetHeight; };
  motes.onResize();
  const seats = el('div', 'seats', root);
  const heads = [];
  for (const cls of ['row back', 'row']) {
    const row = el('div', cls, seats);
    let x = rand(-2, 3);
    while (x < 104) {
      const w = rand(3.6, 5.4) * (cls === 'row' ? 1.3 : 1);
      const h = el('div', 'head' + (chance(0.18) ? ' hat' : ''), row);
      h.style.setProperty('--cut', pick(['polygon(20% 8%, 70% 0, 96% 30%, 100% 100%, 0 100%, 4% 34%)', 'polygon(10% 30%, 40% 2%, 80% 6%, 100% 40%, 96% 100%, 2% 100%)',
        'polygon(0 100%, 6% 40%, 30% 6%, 60% 0, 90% 20%, 100% 60%, 100% 100%)', 'polygon(16% 20%, 30% 0, 50% 12%, 70% 0, 86% 22%, 100% 100%, 0 100%)']));
      Object.assign(h.style, { left: x + '%', width: w + 'vmin', height: w * 1.2 + 'vmin' });
      heads.push(h);
      x += w / 1.6 + rand(1.5, 4);
    }
  }
  // the projectionist's porthole: two reels turning, the lamp flickering
  const booth = el('div', 'booth', root);
  booth.innerHTML = '<div class="rl a"></div><div class="rl b"></div><div class="pj"></div><div class="shutter"></div><div class="lbl">REEL 1</div>';
  const reelA = booth.querySelector('.rl.a'), reelB = booth.querySelector('.rl.b'), shutter = booth.querySelector('.shutter'), reelLbl = booth.querySelector('.lbl');
  let reelNo = 1, reelAng = 0, boothOut = 0;
  // the pianist in the pit, lamp on the music stand
  const pit = el('div', 'pit', root);
  el('div', 'lamp', pit); el('div', 'upright', pit);
  const pianist = el('div', 'pianist', pit);
  // the pianist, cut from card and pinned at the neck and shoulder
  for (const c of ['ar', 'bd', 'cl', 'bt', 'hd', 'hr']) el('i', c, pianist);
  const pHead = pianist.querySelector('.hd'), pArm = pianist.querySelector('.ar');
  // the usher's torch, now and then sweeping the stalls
  const torch = el('div', 'torch', root);
  let torchT = -1, torchDur = 4, torchX = 50, torchDir = 1, torchW = 1000;

  // song-clock timers: they stop when the song is paused
  let timers = [];
  const later = (fn, ms) => { timers.push({ t: (ms || 0) / 1000, fn }); };
  let held = [];

  // the curtains part when the picture starts
  anim(curtL, [{ transform: 'scaleX(2.8)' }, { transform: 'scaleX(1)' }], { duration: 1800, easing: 'cubic-bezier(.6,0,.2,1)' });
  anim(curtR, [{ transform: 'scaleX(2.8)' }, { transform: 'scaleX(1)' }], { duration: 1800, easing: 'cubic-bezier(.6,0,.2,1)' });
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lyr = null, said = -1, layoutI = 0, tintI = 0, curUrl = null, curLook = null;
  let frameT = 0, roll = 0, flick = 1, camT = 0, push = 0, pushTo = 0;
  const specks = Array.from({ length: 70 }, () => ({ x: rand(), y: rand(), z: rand(0.3, 1), v: rand(0.004, 0.02), p: rand(6) }));

  // the footage: the cover (and the artist's others) at a new crop each stretch
  const pics = artCycler(ctx, (url, look) => {
    curUrl = url; curLook = look;
    showArt(url, look);
    shot.querySelectorAll('.iris').forEach((ir) => ir._show?.(url, look));
  }, { tilt: 2, every: 3 });
  pics.track();

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    root.style.setProperty('--sw', Math.round(Math.min(W * (tall ? 0.76 : 0.62), H * 0.6 * 1.37)) + 'px');
    root.classList.toggle('tall', tall);
    // the porthole goes high in a corner, clear of the screen
    Object.assign(booth.style, tall ? { right: '4%', left: 'auto', top: '4%' } : { left: '3%', right: 'auto', top: '13%' });
    // the pianist sits in the pit below the screen, bottom right: bigger on tall screens, where there's room under it
    const sw = Math.min(W * (tall ? 0.76 : 0.62), H * 0.6 * 1.37);
    const below = H - (H * 0.42 + sw / 1.37 / 2); // space left under the screen
    const pw = tall ? Math.min(W * 0.5, below * 0.8 * 1.5) : Math.min(sw * 0.4, W * 0.2);
    Object.assign(pit.style, { display: '', width: Math.round(pw) + 'px', right: tall ? '3%' : '1.5%' });
    pit.style.setProperty('--pw', Math.round(pw) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const fontsIn = useFonts('Limelight', 'Abril+Fatface', 'Cinzel:wght@500;700', 'Poiret+One', 'Italiana', 'Cinzel+Decorative:wght@700', 'Oswald:wght@500;600', 'Old+Standard+TT:wght@400;700', 'Special+Elite', 'Pinyon+Script');

  const setTint = (i) => { tintI = i; tint.style.backgroundColor = TINTS[i].c; };
  setTint(0);

  function burn() {
    const b = el('div', 'burn', screen);
    Object.assign(b.style, { left: rand(10, 60) + '%', top: rand(5, 50) + '%' });
    anim(b, [{ transform: 'scale(.05)', opacity: 0 }, { transform: 'scale(.4)', opacity: 1, offset: 0.25 }, { transform: 'scale(3.4)', opacity: 1, offset: 0.8 }, { transform: 'scale(4)', opacity: 0 }], { duration: 900, easing: 'ease-in' }).finished.then(() => b.remove(), () => b.remove());
  }

  // a splice: a white frame with a punched cue mark, two frames long
  // it ends invisible by its own animation, so a sung line is never left behind a white frame
  function splice() {
    if (still) return;
    const f = el('div', 'splice', screen);
    anim(f, [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished.then(() => f.remove(), () => f.remove());
    later(() => f.remove(), 200);
  }
  // reel change: the porthole swings in, the reels swap over
  function reelChange() {
    reelNo += 1;
    reelLbl.textContent = 'REEL ' + reelNo;
    boothOut = 3.2;
    if (!still) anim(booth, [{ transform: 'scale(.6) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
    else booth.style.opacity = '1';
  }
  function torchSweep() {
    if (still || torchT >= 0) return;
    torchT = 0; torchDur = rand(3.5, 5.5); torchDir = chance(0.5) ? 1 : -1; torchX = rand(25, 75); torchW = root.clientWidth || 1000; torch.style.left = torchX + '%';
  }
  // the audience reacts: a nod, a lean to the neighbour, a jump
  function react(kind) {
    if (still) return;
    const n = kind === 'jump' ? Math.ceil(heads.length * 0.5) : kind === 'lean' ? 3 : 6;
    for (let i = 0; i < n; i++) {
      const h = pick(heads);
      const f = kind === 'jump' ? [{ transform: 'translateY(0)' }, { transform: `translateY(-${rand(18, 40).toFixed(0)}%)`, offset: 0.35 }, { transform: 'translateY(0)' }]
        : kind === 'lean' ? [{ transform: 'rotate(0)' }, { transform: `rotate(${pick([-14, 14])}deg) translateX(${pick([-12, 12])}%)`, offset: 0.25 }, { transform: `rotate(${pick([-14, 14])}deg) translateX(${pick([-12, 12])}%)`, offset: 0.75 }, { transform: 'rotate(0)' }]
          : [{ transform: 'translateY(0)' }, { transform: 'translateY(6%)' }, { transform: 'translateY(0)' }];
      anim(h, f, { duration: kind === 'lean' ? 1800 : kind === 'jump' ? 520 : 380, delay: rand(0, 160), easing: 'ease-out' });
    }
  }
  function note() {
    if (still || pit.style.display === 'none') return;
    const n = el('span', 'note', pit, pick(['♪', '♫', '♩', '♬']));
    const dx = rand(-30, 60);
    anim(n, [{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${dx}%, -260%) scale(1.1) rotate(${rand(-20, 20).toFixed(0)}deg)`, opacity: 0 }], { duration: 1900, easing: 'ease-out' }).finished.then(() => n.remove(), () => n.remove());
  }
  const filmUrl = () => (curUrl ? `url("${curUrl}")` : '');

  const box = (parent, l, t, w, h) => { const b = el('div', 'txt', parent); Object.assign(b.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' }); return b; };
  const corners = (c) => [[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].forEach(([x, y, r]) => {
    const n = el('div', 'cn', c); n.innerHTML = CORNER;
    Object.assign(n.style, { [x ? 'right' : 'left']: '4.5%', [y ? 'bottom' : 'top']: '5.5%', rotate: r + 'deg' });
  });
  function irisPic(parent, side) {
    const ir = el('div', 'iris', parent);
    ir.style[side] = '6%';
    const show = artFrame(ir, { ms: 300 });
    ir._show = show;
    if (curUrl) show(curUrl, { ...curLook, rotate: 0 });
    return ir;
  }

  // the intertitle's dress for this line: [family, weight, builder]
  const LAYOUTS = {
    deco(c) { const k = el('div', 'card', c); el('div', 'frame', k); corners(k); const r = el('div', 'rule', k); r.style.bottom = '11%'; return { t: box(k, 14, 15, 72, 66), fam: pick([DECO, PLAY]), w: 400 }; },
    dialogue(c) { const k = el('div', 'card', c); const q1 = el('div', 'quote', k, '“'); Object.assign(q1.style, { left: '5%', top: '-2%' }); const q2 = el('div', 'quote', k, '”'); Object.assign(q2.style, { right: '6%', bottom: '-18%' }); el('div', 'frame', k).style.inset = '9% 10%'; const sh = rand(-5, 5); return { t: box(k, 16 + sh, 17, 68, 64), fam: pick([FAT, PLAY]), w: pick([400, 700]), left: chance(0.7) }; },
    caption(c) { const up = chance(0.35); const b = el('div', 'band', c); if (up) { b.style.top = '0'; b.style.bottom = 'auto'; b.style.background = 'linear-gradient(rgba(5,4,3,.92) 70%, transparent)'; } // on a phone the screen is small, so the caption gets a deeper band
      const tl = root.clientWidth < root.clientHeight; if (tl) b.style.height = '48%'; return { t: tl ? box(c, 4, up ? 3 : 58, 92, 38) : box(c, 8, up ? 6 : 70, 84, 24), fam: pick([CINZEL, PLAY]), w: 700, pic: true }; },
    portrait(c) { const k = el('div', 'card', c); const side = chance(0.5) ? 'left' : 'right'; irisPic(k, side); const r = el('div', 'rule', k); r.style.bottom = '12%'; r.style.left = side === 'left' ? '75%' : '25%'; r.style.width = '18%'; return { t: box(k, side === 'left' ? 56 : 6, 16, 38, 66), fam: pick([CINZEL, PLAY]), w: 700 }; },
    gatsby(c) { const k = el('div', 'gatsby', c); el('div', 'arch', k); el('div', 'fan', k); el('div', 'steps', k); return { t: box(k, 15, 24, 70, 54), fam: pick([POIRET, POIRET, CDECO]), w: 400, upper: true, track: 0.08 }; },
    nouveau(c) {
      const k = el('div', 'nouveau', c); el('div', 'oval', k);
      for (const [l, t, r] of [[50, 6, 0], [50, 85, 180]]) { const v = el('div', 'vine', k); v.innerHTML = VINE; Object.assign(v.style, { left: l + '%', top: t + '%', translate: '-50% 0', rotate: r + 'deg' }); }
      return { t: box(k, 21, 22, 58, 56), fam: ITAL, w: 400 };
    },
    news(c) {
      const k = el('div', 'paper', c);
      const names = ['THE KOPI GAZETTE', 'EVENING STAR', 'THE DAILY CHORUS', 'PICTURE-GOER'];
      el('div', 'mast', k, pick(names));
      const d = el('div', 'date', k); el('span', '', d, 'Vol. ' + Math.floor(rand(3, 40)) + ' No. ' + Math.floor(rand(10, 400))); el('span', '', d, pick(['Late Final', 'Special Edition', 'Price One Cent'])); el('span', '', d, ctx.track?.artist || 'Late City');
      el('div', 'extra', k, 'EXTRA!');
      const cols = el('div', 'cols', k); for (let i = 0; i < 4; i++) el('i', '', cols);
      const ph = el('div', 'ph', k); ph.style.backgroundImage = filmUrl();
      // the spinning front page, straight out of the newsreel
      if (!still) anim(k, [{ transform: 'rotate(-900deg) scale(.04)' }, { transform: 'rotate(0) scale(1)' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)' });
      return { t: box(k, 6, 23, 88, 46), fam: NEWS, w: 600, upper: true, ink: '#17140f', hero: '#9e1b1b', size: 120 };
    },
    strip(c) {
      const k = el('div', 'card', c);
      const st = el('div', 'strip', k);
      const fr = el('div', 'frames', st);
      for (let i = 0; i < 12; i++) { const f = el('div', 'fr', fr); f.style.backgroundImage = filmUrl(); f.style.filter = `grayscale(1) contrast(1.3) brightness(${rand(0.7, 1.1).toFixed(2)})`; }
      st.style.rotate = rand(-3, 3).toFixed(1) + 'deg';
      strips.push(fr);
      return { t: box(k, 8, 7, 84, 46), fam: pick([CINZEL, PLAY, POIRET]), w: 700 };
    },
    marquee(c) { const k = el('div', 'card', c); el('div', 'burst', k); el('div', 'frame', k).style.inset = '5% 5%'; corners(k); return { t: box(k, 12, 14, 76, 72), fam: DECO, w: 400, chorus: true }; },
    // the chorus in red: a velvet card, a gold sunburst, the line in fat cream capitals
    velvet(c) { const k = el('div', 'card velvet', c); el('div', 'burst', k); el('div', 'frame', k).style.inset = '7% 6%'; corners(k); return { t: box(k, 11, 16, 78, 68), fam: FAT, w: 400, upper: chance(0.5), ink: '#fff1d0', hero: '#ffd36a', chorus: true }; },
    // a telegram: typed strips pasted onto a form
    telegram(c) {
      const k = el('div', 'card', c);
      const f = el('div', 'tgram', k);
      f.style.rotate = rand(-2.5, 2.5).toFixed(1) + 'deg';
      el('div', 'tg-head', f, pick(['KOPI UNION TELEGRAPH', 'NIGHT LETTER', 'CABLEGRAM · URGENT']));
      el('div', 'tg-meta', f, `NO. ${Math.floor(rand(100, 999))}   ${pick(['RUSH', 'COLLECT', 'PAID'])}   ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      el('div', 'tg-stop', f, 'STOP');
      if (!still) anim(f, [{ transform: 'translateY(-110%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
      return { t: box(f, 7, 31, 86, 50), fam: TYPE, w: 400, upper: true, ink: '#1d1812', hero: '#a3161c', left: true, size: 80, slips: true };
    },
    // a love letter in copperplate, with a wax seal
    letter(c) {
      const k = el('div', 'card', c);
      const f = el('div', 'letter', k);
      f.style.rotate = rand(-3, 3).toFixed(1) + 'deg';
      el('div', 'lt-to', f, pick(['My dearest,', 'Darling —', 'To you,', 'Dear heart,']));
      el('div', 'seal', f);
      if (!still) anim(f, [{ transform: 'scale(.6) rotate(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
      return { t: box(f, 9, 22, 82, 62), fam: SCRIPT, w: 400, ink: '#2a1d14', hero: '#8a1c1c', size: 130, left: chance(0.5) };
    },
    // words cut from old playbills and glued down one by one
    cutout(c) { const k = el('div', 'card', c); el('div', 'frame', k).style.inset = '6% 6%'; return { t: box(k, 10, 14, 80, 72), fam: pick([FAT, DECO, CINZEL]), w: 700, cut: true, size: 120 }; },
  };
  const INKS = [['#f2ead6', '#e9c97a'], ['#e9c97a', '#fff3cf'], ['#f3c6bd', '#fff1e0'], ['#cfe0f0', '#ffe39a'], ['#fff8e6', '#e88a6a'], ['#e8dcc0', '#9fd1c6']];
  const SLIPS = ['#efe4c8', '#e9c97a', '#d9a8a0', '#bcd3d0', '#f6efe0', '#c9b48a'];
  const ORDER = ['deco', 'telegram', 'strip', 'caption', 'cutout', 'gatsby', 'dialogue', 'letter', 'news', 'portrait', 'nouveau', 'cutout', 'caption', 'telegram', 'strip', 'deco', 'letter', 'gatsby'];
  const CHORUS = ['marquee', 'velvet', 'cutout'];
  let lastKind = '', chorusI = 0, lastInk = -1;
  let strips = [], stripX = 0;

  async function onLine(l) {
    const alive = seq.next();
    pics.line(l);
    const prev = l.prevLine;
    const seam = !prev || prev.isGap || !!prev.isChorus !== !!l.isChorus;
    if (seam && !l.isGap) {
      setTint(l.isChorus ? 1 : (tintI + 1 + Math.floor(rand(0, TINTS.length - 1))) % TINTS.length);
      roll = 1; // the frame slips between reels
      if (!still && chance(0.5)) burn();
      splice();
      reelChange();
      if (l.isChorus) react('jump');
    } else if (chance(0.12)) torchSweep();
    if (!l.isGap && !l.isChorus && chance(0.18)) react('lean');
    // a cue dot flashes in the corner just before the chorus
    if (l.nextLine?.isChorus && !l.isChorus) anim(cue, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 900, delay: Math.max(0, l.duration - 1100) });
    const old = [...shot.children];
    if (l.isGap) {
      old.forEach((o) => o.remove());
      const ld = el('div', 'leader', shot);
      const sw = el('div', 'sweep', ld);
      el('div', 'cross', ld);
      const num = el('b', '', ld, '5');
      let n = 5;
      const step = Math.max(500, Math.min(1000, l.duration / 5.5));
      const tick = () => {
        if (!ld.isConnected || n <= 1) return;
        anim(sw, [{ '--a': '0deg' }, { '--a': '360deg' }], { duration: step, easing: 'linear' });
        later(() => { if (!ld.isConnected) return; n -= 1; num.textContent = String(n); tick(); }, step);
      };
      tick();
      torchSweep();
      lyr = null;
      return;
    }
    // never the same dress twice running, the chorus included
    let kind = l.isChorus ? CHORUS[chorusI++ % CHORUS.length] : ORDER[layoutI++ % ORDER.length];
    if (kind === lastKind) kind = l.isChorus ? CHORUS[chorusI++ % CHORUS.length] : ORDER[layoutI++ % ORDER.length];
    lastKind = kind;
    const c = el('div', 'lay', shot);
    c.style.cssText = 'position:absolute;inset:0';
    const spec = LAYOUTS[kind](c);
    if (spec.left) { spec.t.style.setProperty('--ljust', 'flex-start'); spec.t.style.setProperty('--lalign', 'left'); }
    // the cut: an iris for the chorus, a hard splice otherwise
    if (kind === 'marquee' && !prev?.isChorus) anim(c, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 800, easing: 'cubic-bezier(.5,0,.2,1)' });
    else if (kind === 'portrait') anim(c, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.6,0,.2,1)' });
    else anim(c, [{ opacity: 0, filter: 'brightness(3)' }, { opacity: 1, filter: 'brightness(1)' }], { duration: 160, easing: 'steps(3)' });
    if (chance(0.3)) old.forEach((o) => anim(o, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(3px)' }], { duration: 400, fill: 'forwards' }));
    later(() => { old.forEach((o) => o.remove()); strips = strips.filter((f) => f.isConnected); }, 420);
    const fam = spec.fam;
    // every card sits a touch differently: tilt, size, ink
    if (!still && kind !== 'caption' && kind !== 'news') spec.t.style.rotate = rand(-1.6, 1.6).toFixed(2) + 'deg';
    // a different ink each card
    let ii = Math.floor(rand(0, INKS.length)); if (ii === lastInk) ii = (ii + 1) % INKS.length; lastInk = ii;
    spec.t.style.color = spec.ink || (kind === 'marquee' ? '#f0d48a' : INKS[ii][0]);
    spec.t.style.setProperty('--hero', spec.hero || (kind === 'marquee' ? '#fff3cf' : INKS[ii][1]));
    if (spec.track) spec.t.style.letterSpacing = spec.track + 'em';
    // the card creeps closer while it's up, like a slow push on a title stand
    if (!still) anim(c, [{ transform: 'scale(1)' }, { transform: `scale(${rand(1.02, 1.06).toFixed(3)}) translate(${rand(-1, 1).toFixed(2)}%, ${rand(-1, 1).toFixed(2)}%)` }], { duration: Math.max(1500, l.duration + 600), easing: 'linear', fill: 'forwards' });
    await fontsIn;
    await Promise.all([fontReady(fam, spec.w), fontReady(PLAY, 700)]);
    if (!alive()) return;
    lyr = lyric(spec.t, l, { family: fam, weight: spec.w, lineHeight: fam === DECO ? 1.15 : fam === NEWS ? 1 : 1.1, maxSize: (spec.size || (kind === 'caption' ? 64 : kind === 'strip' ? 90 : 140)) * rand(0.8, 1.1), gap: 0.26, ...(spec.cut || spec.slips ? { fill: 0.84 } : {}), upper: spec.upper || fam === CINZEL || (fam === DECO && chance(0.4)) });
    // pasted-down words: each one on its own scrap, a little crooked
    if (spec.cut || spec.slips) lyr.spans.forEach((w) => {
      w.classList.add(spec.cut ? 'scrap' : 'tslip');
      if (spec.cut) { const bg = pick(SLIPS); w.style.cssText += `;--slip:${bg};--rot:${rand(-5, 5).toFixed(1)}deg;--cut:${cutPath(5)}`; }
      else w.style.cssText += `;--rot:${rand(-1.2, 1.2).toFixed(1)}deg`;
    });
    if (said >= 0) lyr.light(said);
    pushTo = l.isChorus ? 1 : 0;
  }

  function drawDust(dt) {
    const { g, w, h } = dust;
    g.clearRect(0, 0, w, h);
    // dirt and hairs, new every frame like real film
    g.fillStyle = 'rgba(255,255,255,.55)';
    const n = Math.floor(rand(0, 5));
    for (let i = 0; i < n; i++) { g.beginPath(); g.arc(rand(w), rand(h), rand(0.6, 2.4), 0, 7); g.fill(); }
    if (chance(0.25)) {
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1;
      const x = rand(w), y = rand(h);
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + rand(-30, 30), y + rand(-30, 30), x + rand(-30, 30), y + rand(-30, 30), x + rand(-40, 40), y + rand(-40, 40)); g.stroke();
    }
    if (chance(0.3)) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(rand(w), 0, 1, h); }
    if (chance(0.08)) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(rand(w), 0, rand(1, 3), h); }
    void dt;
  }

  function drawMotes(dt) {
    const { g, w, h } = motes;
    g.clearRect(0, 0, w, h);
    if (!scrW) motes.onResize();
    const r = { width: scrW };
    const top = h * 0.42 + scrH / 2, cx = w / 2;
    for (const s of specks) {
      s.y -= s.v * dt * 0.6; s.p += dt;
      if (s.y < 0) { s.y = 1; s.x = rand(); }
      // keep the motes inside the beam's wedge
      const yy = top + (h - top) * s.y * 0.95;
      const spread = (1 - (yy - top) / (h - top + 1)) * r.width * 0.5;
      const x = cx + (s.x - 0.5) * 2 * spread + Math.sin(s.p) * 6;
      g.fillStyle = `rgba(255,240,205,${(0.15 + 0.35 * s.z).toFixed(2)})`;
      g.beginPath(); g.arc(x, yy, s.z * 1.6, 0, 7); g.fill();
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      if (b.bar === 0) flick = 0.86;
      if (chance(0.45)) note();
      if (!still) { anim(pianist, [{ transform: 'translateY(0) rotate(0)' }, { transform: `translateY(3%) rotate(${pick([-4, 4])}deg)` }, { transform: 'translateY(0) rotate(0)' }], { duration: 300, easing: 'ease-out' }); anim(pArm, [{ transform: 'rotate(0)' }, { transform: `rotate(${rand(-14, 10).toFixed(0)}deg)` }, { transform: 'rotate(0)' }], { duration: 260, easing: 'ease-out' }); anim(pHead, [{ transform: 'rotate(0)' }, { transform: `rotate(${pick([-8, 6])}deg)` }, { transform: 'rotate(0)' }], { duration: 420, easing: 'ease-out' }); }
      if (pushTo && chance(0.5)) react('nod');
    },
    onTick({ dt }) {
      if (!dt) return;
      frameT += dt; camT += dt;
      if (timers.length) {
        const due = [];
        timers = timers.filter((x) => { x.t -= dt; if (x.t <= 0) { due.push(x.fn); return false; } return true; });
        due.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
      }
      // the reels turn; the porthole slips away again after a reel change
      reelAng += dt * 260;
      reelA.style.rotate = reelAng.toFixed(1) + 'deg';
      reelB.style.rotate = (reelAng * 1.18).toFixed(1) + 'deg';
      if (boothOut > 0) {
        boothOut -= dt;
        if (boothOut <= 0) anim(booth, [{ opacity: 1 }, { opacity: 0.35 }], { duration: 900, fill: 'forwards' });
      }
      // the filmstrip runs through
      if (strips.length) {
        stripX -= dt * (still ? 0 : 40);
        strips.forEach((f) => { const w = f._w || (f._w = f.firstElementChild?.offsetWidth || 100); if (stripX < -(w * 1.15)) stripX += w * 1.15; f.style.transform = `translateX(${stripX.toFixed(1)}px)`; });
      }
      // the usher's torch sweeps along the rows
      if (torchT >= 0) {
        torchT += dt;
        const k = torchT / torchDur;
        if (k >= 1) { torchT = -1; torch.style.opacity = '0'; }
        else {
          // moved with translate, not left, so the sweep never triggers layout
          torch.style.translate = `calc(-50% + ${(torchDir * (k - 0.5) * 0.3 * torchW).toFixed(1)}px) 0`;
          torch.style.rotate = (torchDir * (Math.sin(k * Math.PI * 2) * 22)).toFixed(1) + 'deg';
          torch.style.opacity = (Math.sin(k * Math.PI) * 0.9).toFixed(2);
        }
      }
      roll = Math.max(0, roll - dt * 2.5);
      push += (pushTo - push) * Math.min(1, dt * 1.2);
      // the camera sits in the stalls: a slow drift, closer for the chorus
      if (!still) hall.style.transform = `translate(${(Math.sin(camT * 0.13) * 0.8).toFixed(2)}%, ${(Math.cos(camT * 0.09) * 0.5).toFixed(2)}%) scale(${(1 + push * 0.07).toFixed(4)})`;
      // 18 frames a second: the gate weaves, the lamp breathes
      if (frameT >= 1 / 18) {
        frameT = 0;
        flick += (1 - flick) * 0.3;
        const b = (rand(0.9, 1.04) * flick).toFixed(3);
        const jy = still ? 0 : rand(-0.25, 0.25) - roll * 100 * (roll > 0.02 ? 1 : 0);
        film.style.transform = `translate(${still ? 0 : rand(-0.15, 0.15).toFixed(2)}%, ${jy.toFixed(2)}%)`;
        flk.style.opacity = Math.max(0, 1 - b).toFixed(3);
        shutter.style.opacity = rand(0.2, 1).toFixed(2);
        drawDust(dt);
      }
      drawMotes(dt);
    },
    onTrack() { pics.track(); },
    onPause(p) {
      if (p) { held = root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running'); held.forEach((a) => a.pause()); }
      else { held.forEach((a) => { if (a.playState === 'paused') a.play(); }); held = []; }
    },
    onReset() { shot.textContent = ''; lyr = null; },
    destroy() { timers = []; seq.cancel(); ro.disconnect(); dust.destroy?.(); motes.destroy?.(); },
  };
}
