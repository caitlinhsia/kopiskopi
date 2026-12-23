// Fridge Magnets: a fridge in the kitchen at night.
//   verses: letter magnets start as a jumble on the door and slide into the line
//     word by word as it's sung (tiles, poetry words, label tape, toy letters, cut-outs),
//     or the line goes on the shopping list on the freezer
//   chorus, in order: magnets on the door; then the door opens on a tidy, stocked fridge
//     and the crisper drawer slides out with the line on a note lying in it at an angle;
//     then the drawer shuts and the line is on eggs in the carton, each egg turning round
//     as its word is sung; drawer and eggs take turns until the chorus is over.
// Door moves and the camera run on the song clock, so pausing freezes them.
import { el, css, anim, rand, randi, pick, sequencer, fontReady, useFonts, measure, clamp, lyric, chance, cutPath } from './lib.js';
import { artCycler, applyLook } from './art.js';
import { treatOpts, dress, tear } from './papertext.js';

const SERIF = "'Playfair Display', Georgia, serif";
const TOY = "'Fredoka', 'Inter Tight', sans-serif";
const DYMO = "'Courier Prime', monospace";
const SANS = "'Inter Tight', sans-serif";
const HANDS = ["'Gochi Hand', cursive", "'Reenie Beanie', cursive", "'Caveat', cursive", "'Patrick Hand', cursive"];
const CRAYON = ["'Schoolbell', cursive", "'Gloria Hallelujah', cursive", "'Patrick Hand', cursive"];
const TOYS = ['#e63a2e', '#f5b400', '#1f7ae0', '#22a356', '#9b3fd1', '#ff7a1a'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

// what's in the fridge: real groceries (carton, jar, can, bottle), each lit like glass, foil or card, with its own label face
// each chorus takes one shelf's worth of things, never the same set twice running

const HAND = `<svg viewBox="0 0 100 190" aria-hidden="true">
  <g fill="#c58c6a"><rect x="14" y="4" width="15" height="62" rx="7.5"/><rect x="31" y="0" width="15" height="66" rx="7.5"/><rect x="48" y="2" width="15" height="64" rx="7.5"/><rect x="65" y="10" width="14" height="56" rx="7"/>
  <path d="M80 70 Q98 52 96 42 Q90 36 82 44 L72 60 Z"/><rect x="12" y="44" width="70" height="78" rx="24"/></g>
  <g fill="#a8724f" opacity=".55"><rect x="14" y="40" width="65" height="6" rx="3"/></g>
  <rect x="8" y="112" width="80" height="78" rx="8" fill="#2f4a6b"/><path d="M8 122 H88 M8 132 H88" stroke="#3c5c84" stroke-width="4"/></svg>`;

const PULP = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .31  0 0 0 0 .24  0 0 0 .38 0"/></filter><rect width="160" height="160" filter="url(#n)"/></svg>')}")`;
const SPECK = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><g fill="#8a6440" fill-opacity=".22"><circle cx="12" cy="20" r=".9"/><circle cx="40" cy="8" r=".6"/><circle cx="66" cy="30" r="1.1"/><circle cx="24" cy="58" r=".7"/><circle cx="58" cy="70" r=".9"/><circle cx="80" cy="52" r=".6"/><circle cx="34" cy="38" r=".5"/><circle cx="8" cy="80" r=".8"/></g></svg>')}")`;
css('magnets', `
.sc-magnets { background: #1a1512; overflow: hidden; }
.sc-magnets .cam { position: absolute; inset: 0; transform-origin: 0 0; will-change: transform; perspective: 2600px; perspective-origin: 50% 40%;
  background: radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255,226,180,.28), transparent 70%),
    repeating-linear-gradient(0deg, transparent 0 calc(var(--tile) - 2px), rgba(0,0,0,.28) calc(var(--tile) - 2px) var(--tile)),
    repeating-linear-gradient(90deg, transparent 0 calc(var(--tile) * 2 - 2px), rgba(0,0,0,.22) calc(var(--tile) * 2 - 2px) calc(var(--tile) * 2)),
    linear-gradient(#5b4c40, #3a2f27); }
.sc-magnets .spill { position: absolute; inset: 0; pointer-events: none; opacity: 0;
  background: radial-gradient(ellipse 40% 60% at 50% 60%, rgba(200,230,255,.32), transparent 70%); }
.sc-magnets .floor { position: absolute; left: 0; right: 0; bottom: 0; height: 9%; background: linear-gradient(#2a211b, #15100d); box-shadow: 0 -1px 0 rgba(255,255,255,.06); }
.sc-magnets .clock { position: absolute; width: 7%; aspect-ratio: 1; border-radius: 50%; background: #f4efe4; box-shadow: 0 0 0 .5vmin #2b2420, 0 .8vmin 1.4vmin rgba(0,0,0,.5); }
.sc-magnets .clock i { position: absolute; left: 50%; bottom: 50%; width: 6%; background: #222; transform-origin: 50% 100%; border-radius: 2px; }
.sc-magnets .counter { position: absolute; bottom: 9%; height: 30%; background: linear-gradient(#3d3129, #2a211b); box-shadow: inset 0 1.4vmin 0 #6f5a49, 0 -.4vmin 1vmin rgba(0,0,0,.3); }
.sc-magnets .kettle { position: absolute; bottom: 100%; width: 32%; aspect-ratio: 1; border-radius: 40% 40% 12% 12%; background: linear-gradient(90deg, #7f8b91, #e6ecef 40%, #8b979d); }
.sc-magnets .kettle::after { content: ''; position: absolute; right: -24%; top: 30%; width: 34%; height: 14%; background: #7f8b91; border-radius: 0 40% 40% 0; rotate: -24deg; }
.sc-magnets .mug { position: absolute; bottom: 100%; width: 16%; aspect-ratio: .9; border-radius: 0 0 26% 26%; background: #c4161c; }
.sc-magnets .fridge { position: absolute; /* flat, with its own perspective: the doors still swing in depth, but the fridge and everything on its shelves are no longer depth-sorted together every frame */ transform-style: flat; perspective: 2600px; perspective-origin: 30% 40%; }
.sc-magnets .shadow { position: absolute; left: -4%; right: -4%; bottom: -2%; height: 6%; background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.55), transparent 72%); }
.sc-magnets .body { position: absolute; inset: 0; border-radius: calc(var(--fw) * .03); background: linear-gradient(90deg, #aab3b6, #e3e8e9 8%, #eef1f1 50%, #d3d9db 92%, #9da7aa);
  box-shadow: 0 30px 60px -20px rgba(0,0,0,.7), inset 0 0 0 1px rgba(0,0,0,.15); }
.sc-magnets .inside, .sc-magnets .fin { position: absolute; left: 3.5%; right: 3.5%; overflow: hidden; border-radius: 6px; }
.sc-magnets .inside { top: 29.5%; bottom: 2.5%;
  background: radial-gradient(ellipse 60% 26% at 50% 0%, #ffffff, rgba(255,255,255,0) 100%), radial-gradient(120% 90% at 50% 10%, transparent 50%, rgba(40,70,90,.28)), linear-gradient(#eef5f8, #d6e4ea 45%, #b6c9d2 85%, #9fb4be);
  box-shadow: inset 0 0 0 calc(var(--fw) * .012) #e9eef0, inset 0 20px 50px rgba(60,90,110,.35), inset 0 -30px 40px rgba(40,60,80,.25); }
.sc-magnets .inside::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 8%; background: linear-gradient(#fff, rgba(255,255,255,0)); }
.sc-magnets .lamp { position: absolute; left: 50%; top: 2%; width: 22%; height: 3%; translate: -50% 0; border-radius: 99px; background: #fffbe8; box-shadow: 0 0 30px 10px rgba(255,250,220,.7); opacity: 0; }
.sc-magnets .shelf { position: absolute; left: 0; right: 0; height: 1.6%; background: linear-gradient(rgba(255,255,255,.95) 0 18%, rgba(190,220,230,.45) 18% 70%, rgba(120,160,175,.7)); box-shadow: 0 1px 0 rgba(255,255,255,.6), 0 14px 22px -8px rgba(30,60,80,.5); }
.sc-magnets .crisper { position: absolute; left: 4%; right: 4%; bottom: 3%; height: 15%; border-radius: 4px; background: linear-gradient(rgba(220,240,250,.55), rgba(180,210,225,.75)); box-shadow: inset 0 2px 0 rgba(255,255,255,.8); }
.sc-magnets .mist { position: absolute; width: 40%; aspect-ratio: 2; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,.7), transparent); pointer-events: none; }
/* the freezer's inside: frost, ice trays, the tub */
.sc-magnets .fin { top: 2%; height: 25%; background: radial-gradient(ellipse 80% 60% at 50% 20%, #ffffff, #dcecf5 60%, #b7d0de);
  box-shadow: inset 0 0 0 calc(var(--fw) * .012) #eef4f7, inset 0 14px 30px rgba(60,90,110,.35); }
.sc-magnets .fin::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 20% 30%, rgba(255,255,255,.9) 0 1px, transparent 2px) 0 0 / 14px 14px, radial-gradient(circle at 70% 60%, rgba(255,255,255,.7) 0 1px, transparent 2px) 0 0 / 22px 22px; opacity: .7; }
.sc-magnets .tray { position: absolute; left: 6%; bottom: 10%; width: 30%; height: 18%; border-radius: 4px; background: repeating-linear-gradient(90deg, rgba(120,170,200,.55) 0 2px, rgba(230,245,255,.9) 2px 18%); box-shadow: 0 4px 8px rgba(40,70,90,.3); }
.sc-magnets .peas { position: absolute; left: 8%; top: 18%; width: 24%; height: 44%; border-radius: 10% 10% 16% 16%; background: linear-gradient(160deg, #3aa356, #1f7a3a); rotate: -8deg; box-shadow: 0 4px 10px rgba(0,0,0,.25); }
.sc-magnets .peas::after { content: 'PEAS'; position: absolute; left: 0; right: 0; top: 34%; text-align: center; font: 400 calc(var(--fw) * .03)/1 'Archivo Black', sans-serif; color: #fff; }
.sc-magnets .tub { position: absolute; right: 7%; bottom: 8%; width: 54%; height: 76%; border-radius: 6% 6% 14% 14% / 10% 10% 18% 18%; background: var(--tub); box-shadow: inset -10px 0 20px rgba(0,0,0,.12), 0 8px 14px rgba(40,70,90,.35); display: grid; place-items: center; }
.sc-magnets .tub::before { content: ''; position: absolute; left: -3%; right: -3%; top: -8%; height: 16%; border-radius: 8px; background: color-mix(in srgb, var(--tub) 70%, #fff); box-shadow: 0 3px 0 color-mix(in srgb, var(--tubink) 40%, transparent); }
.sc-magnets .tub small { position: absolute; left: 0; right: 0; bottom: 8%; text-align: center; font: 400 calc(var(--fw) * .022)/1 'Archivo Black', sans-serif; letter-spacing: .12em; color: var(--tubink); opacity: .8; }
.sc-magnets .tub .lbl { position: absolute; left: 8%; right: 8%; top: 14%; bottom: 24%; color: var(--tubink); display: flex; flex-wrap: wrap; align-content: center; justify-content: center; text-align: center; }
/* freezer door on top, main door below */
.sc-magnets .freezer, .sc-magnets .door { position: absolute; left: 1.5%; right: 1.5%; border-radius: calc(var(--fw) * .025); transform-style: preserve-3d; transform-origin: 0 50%; }
.sc-magnets .freezer { top: 1%; height: 27%; }
.sc-magnets .door { top: 29%; bottom: 1.5%; }
.sc-magnets .face, .sc-magnets .back { position: absolute; inset: 0; border-radius: inherit; backface-visibility: hidden; }
.sc-magnets .face { background:
  linear-gradient(100deg, rgba(255,255,255,0) 25%, rgba(255,255,255,.5) 40%, rgba(255,255,255,0) 58%),
  repeating-linear-gradient(90deg, rgba(0,0,0,.014) 0 1px, transparent 1px 3px),
  linear-gradient(180deg, #f6f8f8, #e2e7e8 60%, #cdd4d6);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.12), inset 0 -6px 12px rgba(0,0,0,.08), 0 4px 10px rgba(0,0,0,.18); }
.sc-magnets .back { transform: rotateY(180deg); background: linear-gradient(90deg, #d5dde0, #f1f4f5 50%, #cfd8db);
  box-shadow: inset 0 0 0 calc(var(--fw) * .02) #e8edef, inset 0 0 30px rgba(0,0,0,.2); overflow: hidden; }
.sc-magnets .back .rack { position: absolute; left: 8%; right: 8%; height: 18%; border-bottom: 4px solid rgba(255,255,255,.9); background: linear-gradient(transparent 60%, rgba(160,190,205,.35)); }
.sc-magnets .back .rack i { position: absolute; bottom: 0; width: 13%; border-radius: 30% 30% 4px 4px / 12% 12% 4px 4px; }
.sc-magnets .handle { position: absolute; right: 4%; width: 2.6%; min-width: 10px; border-radius: 99px; transform: translateZ(14px);
  background: linear-gradient(90deg, #8a969c, #f8fafa 45%, #7d8a91); box-shadow: -8px 12px 16px rgba(0,0,0,.28); }
.sc-magnets .freezer .handle { bottom: 8%; height: 60%; }
.sc-magnets .door .handle { top: 4%; height: 40%; }
.sc-magnets .menu { position: absolute; left: 6%; top: 12%; width: 24%; max-width: 160px; padding: 3% 3% 9%; background: #fbfbf7; rotate: -4deg; box-shadow: 0 6px 14px rgba(0,0,0,.28); transform: translateZ(2px); }
.sc-magnets .menu .ph { overflow: hidden; }
.sc-magnets .menu img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }
.sc-magnets .pin { position: absolute; left: 50%; top: -6%; width: 18%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffd166, #e09a00 60%, #9a6500); box-shadow: 0 3px 5px rgba(0,0,0,.35); z-index: 2; }
.sc-magnets .pin.red { background: radial-gradient(circle at 35% 30%, #ff8a7a, #d3262b 60%, #7d0c10); }
.sc-magnets .pin.blue { background: radial-gradient(circle at 35% 30%, #8ac4ff, #1f6fd1 60%, #0b3a7a); }
/* the shopping list pad */
.sc-magnets .pad { position: absolute; right: 7%; top: 9%; width: 42%; height: 82%; transform: translateZ(2px); rotate: 2deg; padding: 5% 6% 2%;
  background: repeating-linear-gradient(180deg, transparent 0 calc(var(--rule) - 1px), rgba(70,110,170,.28) calc(var(--rule) - 1px) var(--rule)), #fff8c4;
  box-shadow: 0 6px 14px rgba(0,0,0,.28); display: flex; flex-direction: column; gap: 2%; }
.sc-magnets .pad h6 { margin: 0 0 2%; font: 400 calc(var(--fw) * .034)/1 'Reenie Beanie', cursive; color: #c4161c; letter-spacing: .02em; }
.sc-magnets .item-l { position: relative; display: flex; gap: .4em; align-items: center; flex: 0 0 auto; color: #23306a; transition: opacity .4s, color .4s; }
.sc-magnets .item-l .bx { flex: 0 0 auto; width: .8em; height: .8em; border: 2px solid currentColor; border-radius: 2px; position: relative; }
.sc-magnets .item-l.done .bx::after { content: ''; position: absolute; left: .12em; top: -.25em; width: .35em; height: .7em; border: solid #c4161c; border-width: 0 .14em .14em 0; rotate: 40deg; }
.sc-magnets .item-l .tx { flex: 1; min-width: 0; height: 100%; display: flex; flex-wrap: wrap; align-content: center; }
.sc-magnets .item-l.done { opacity: .5; }
.sc-magnets .item-l.done .tx { overflow: hidden; align-content: flex-start; line-height: 1.1; }
.sc-magnets .item-l.done .tx > span { font-size: .62em; }
.sc-magnets .item-l .strike { position: absolute; left: 1.2em; right: 0; top: 52%; height: .12em; background: #c4161c; border-radius: 9px; transform-origin: 0 50%; scale: 0 1; transition: scale .5s ease .1s; }
.sc-magnets .item-l.done .strike { scale: 1 1; }
/* paper stuck on the door: a kid's drawing, a takeaway menu */
.sc-magnets .paper { position: absolute; transform: translateZ(2px); box-shadow: 0 8px 16px rgba(0,0,0,.3); }
.sc-magnets .drawing { background: #fdfcf7; }
.sc-magnets .drawing svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-magnets .drawing .lbl { position: absolute; left: 6%; right: 6%; top: 8%; height: 44%; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; text-align: center; }
.sc-magnets .drawing .sig { position: absolute; right: 6%; bottom: 4%; font: 400 calc(var(--fw) * .026)/1 'Schoolbell', cursive; color: #1f6fd1; }
.sc-magnets .take { background: #fffdf6; padding: 0; overflow: hidden; }
.sc-magnets .take header { background: #c4161c; color: #fff4d6; padding: 4% 6% 3%; font: 400 calc(var(--fw) * .04)/1 'Alfa Slab One', serif; letter-spacing: .02em; }
.sc-magnets .take header small { display: block; margin-top: 2%; font: 500 calc(var(--fw) * .017)/1 'Oswald', sans-serif; letter-spacing: .14em; color: #ffd166; }
.sc-magnets .take .rows { padding: 2% 6%; font: 500 calc(var(--fw) * .019)/1.55 'Oswald', sans-serif; color: #4a3a2a; }
.sc-magnets .take .rows div { display: flex; gap: .3em; white-space: nowrap; }
.sc-magnets .take .rows div::after { content: ''; order: 2; flex: 1; border-bottom: 1px dotted rgba(74,58,42,.5); margin-bottom: .35em; }
.sc-magnets .take .rows b { order: 3; font-weight: 500; }
.sc-magnets .take .order { position: relative; margin: 1% 4%; height: 38%; color: #121212; display: flex; flex-wrap: wrap; align-content: center; padding: 0 3%; }
.sc-magnets .take .order em { position: absolute; left: 3%; top: -12%; font: 500 calc(var(--fw) * .018)/1 'Oswald', sans-serif; color: #c4161c; font-style: normal; letter-spacing: .12em; }
.sc-magnets .take svg.ring { position: absolute; left: -2%; top: -14%; width: 104%; height: 128%; overflow: visible; pointer-events: none; }
.sc-magnets .take svg.ring path { fill: none; stroke: #1f4fd1; stroke-width: 2.2; stroke-linecap: round; stroke-dasharray: 400; stroke-dashoffset: 400; }
/* the leftovers tub inside the fridge */
.sc-magnets .left { position: absolute; left: 50%; width: 46%; height: 21%; translate: -50% 0; border-radius: 8% 8% 14% 14%; transform-origin: 50% 100%;
  background: linear-gradient(90deg, rgba(220,232,240,.92), rgba(255,255,255,.96) 45%, rgba(210,224,234,.92)); box-shadow: 0 10px 18px rgba(40,70,90,.35); }
.sc-magnets .left::before { content: ''; position: absolute; left: -3%; right: -3%; top: -10%; height: 16%; border-radius: 6px; background: linear-gradient(rgba(255,255,255,.38), rgba(255,255,255,.06) 35%, transparent 60%, rgba(0,0,0,.22)), var(--lid, #e84a4a); box-shadow: 0 2px 2px rgba(0,0,0,.18), inset 0 -1px 0 rgba(0,0,0,.2); }
.sc-magnets .left::after { content: ''; position: absolute; left: 6%; right: 6%; top: 18%; bottom: 10%; border-radius: 8%; background: var(--food, #d88a3a); opacity: .45; }
.sc-magnets .left .tape { position: absolute; z-index: 2; left: 6%; right: 6%; top: 26%; height: 50%; background: #efe2b8; rotate: -2deg; box-shadow: 0 2px 4px rgba(0,0,0,.18);
  display: flex; flex-wrap: wrap; align-content: center; justify-content: center; text-align: center; color: #1a1a1a; padding: 0 3%; }
.sc-magnets .hand { display: none !important; position: absolute; left: 0; top: 0; z-index: 9; pointer-events: none; opacity: 0; will-change: transform; filter: drop-shadow(0 1.2vmin 1.4vmin rgba(0,0,0,.35)); }
.sc-magnets .hand svg { display: block; width: 100%; height: 100%; }
/* the verse: magnets on the door */
.sc-magnets .txt { position: absolute; --ghost: 0; transform: translateZ(3px); }
.sc-magnets .txt .lw { color: #121212; }
.sc-magnets .txt .lw.wait { opacity: 0; transform: translateY(-.6em) scale(1.15) rotate(var(--r, 0deg)); filter: none; }
.sc-magnets .txt .lw:not(.wait) { transform: rotate(var(--r, 0deg)); transition: opacity .1s, transform .3s cubic-bezier(.3,1.7,.5,1); }
.sc-magnets .txt.tiles .lw { padding: .1em .32em .14em; margin-bottom: .32em; background: linear-gradient(#fff, #f0eee8); box-shadow: 0 .04em 0 rgba(0,0,0,.2), 0 .12em .2em rgba(0,0,0,.26); }
.sc-magnets .txt.poetry .lw.hero:not(.wait), .sc-magnets .txt.dymo .lw.hero:not(.wait), .sc-magnets .txt.poetry .lw.hero > .core, .sc-magnets .txt.dymo .lw.hero > .core { color: #fff; }
.sc-magnets .txt.poetry .lw { padding: .12em .34em .16em; margin-bottom: .3em; color: #f4f1ea; background: linear-gradient(#262626, #111); box-shadow: 0 .05em 0 #000, 0 .14em .22em rgba(0,0,0,.35); }
.sc-magnets .txt.dymo .lw { padding: .16em .4em; margin-bottom: .34em; color: #fff; letter-spacing: .08em; background: var(--tape, #c4161c); border-radius: .08em;
  text-shadow: 0 -1px 0 rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.35); box-shadow: 0 .06em .14em rgba(0,0,0,.35), inset 0 .05em 0 rgba(255,255,255,.25); }
.sc-magnets .txt.toy .lw { padding: 0 .05em; letter-spacing: .02em; }
.sc-magnets .txt.toy .lw b { display: inline-block; font-weight: 700; color: var(--c); rotate: var(--lr, 0deg);
  text-shadow: 0 .045em 0 color-mix(in srgb, var(--c) 55%, #000), 0 .12em .14em rgba(0,0,0,.3); }
.sc-magnets .crayon { --ghost: 0; }
.sc-magnets .crayon .lw { color: var(--c, #2b2b2b); --hero: var(--c, #2b2b2b); }
.sc-magnets .crayon .lw.hero:not(.wait) { text-decoration: underline wavy .06em; text-underline-offset: .12em; }
/* the chorus: food floating in the open fridge */
.sc-magnets .float { position: absolute; inset: 0; transform-style: preserve-3d; perspective: 900px; }
.sc-magnets .item { position: absolute; transform-style: preserve-3d; will-change: transform; animation: mgIn .22s ease-out .16s both; }
@keyframes mgIn { from { opacity: 0; } to { opacity: 1; } } /* new food waits for the last line's to clear the shelf */
.sc-magnets .item .sh { position: absolute; left: 4%; right: 4%; bottom: -14%; height: 22%; border-radius: 50%; background: radial-gradient(closest-side, rgba(30,60,80,.42), rgba(30,60,80,0)); }
.sc-magnets .item .bd { position: absolute; inset: 0; display: grid; place-items: center; }
.sc-magnets .item .lw { position: relative; z-index: 2; white-space: nowrap; transition: transform .25s, filter .25s, opacity .2s; }
.sc-magnets .item.wait { filter: saturate(.6) brightness(.92); }
.sc-magnets .item.wait .lw { opacity: .42; } /* the jar is there before its word is sung; the label isn't readable yet */
.sc-magnets .item.lit .lw { opacity: 1; }
.sc-magnets .milk .bd, .sc-magnets .juice .bd { top: 18%; background: linear-gradient(90deg, #dfe6ea, #fff 40%, #e6ecef); border-radius: 2px; box-shadow: inset -8px 0 14px rgba(0,0,0,.1); }
.sc-magnets .milk .bd::before, .sc-magnets .juice .bd::before { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 22%; background: inherit; clip-path: polygon(0 100%, 12% 0, 88% 0, 100% 100%); filter: brightness(.95); }
.sc-magnets .milk .lw { color: #1d5fbf; }
.sc-magnets .milk .bd::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: #2f74d4; }
.sc-magnets .juice .bd { background: linear-gradient(90deg, #ef8a12, #ffb03b 40%, #f08a1a); }
.sc-magnets .juice .lw { color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.25); }
.sc-magnets .jar .bd { top: 14%; border-radius: 14% 14% 18% 18%; background: linear-gradient(90deg, rgba(120,10,30,.95), rgba(200,40,60,.95) 40%, rgba(110,10,30,.95)); box-shadow: inset 6px 0 10px rgba(255,255,255,.25); }
.sc-magnets .jar .bd::before { content: ''; position: absolute; left: 6%; right: 6%; top: -14%; height: 16%; border-radius: 4px 4px 2px 2px; background: repeating-linear-gradient(90deg, #c9a24a 0 3px, #e6c56c 3px 6px); }
.sc-magnets .jar .lw { padding: .05em .4em; background: #fdf4e0; color: #5a2a14; border-radius: 3px; }
.sc-magnets .can .bd { border-radius: 8% / 5%; background: linear-gradient(90deg, #8f0f12, #e3262b 35%, #ff7a7a 45%, #c41c20 60%, #7e0c0f); }
.sc-magnets .can .bd::before { content: ''; position: absolute; left: 4%; right: 4%; top: -3%; height: 6%; border-radius: 50%; background: linear-gradient(90deg, #8a9196, #e9eef1, #8a9196); }
.sc-magnets .can .lw { color: #fff; text-shadow: 0 2px 3px rgba(0,0,0,.35); }
.sc-magnets .bottle .bd::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #0e4f2c, #2fa860 40%, #0d4a2a); clip-path: polygon(40% 0, 60% 0, 60% 16%, 92% 34%, 92% 100%, 8% 100%, 8% 34%, 40% 16%); }
.sc-magnets .bottle .lw { margin-top: 34%; padding: .05em .3em; background: #f6ecd2; color: #3b2a12; border-radius: 3px; }
.sc-magnets .box .bd::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #ece6da, #fffaf0 50%, #e5ddcf); clip-path: polygon(0 18%, 100% 18%, 88% 100%, 12% 100%); }
.sc-magnets .box .bd::after { content: ''; position: absolute; left: 30%; right: 30%; top: 0; height: 26%; border: 2px solid #9aa0a4; border-bottom: 0; border-radius: 50% 50% 0 0; }
.sc-magnets .box .lw { margin-top: 18%; color: #b4141c; }
.sc-magnets .apple .bd { border-radius: 48% 48% 46% 46% / 52% 52% 44% 44%; background: radial-gradient(circle at 34% 32%, #ff8f7a, #d61f1f 45%, #8a0d10); }
.sc-magnets .apple .bd::before { content: ''; position: absolute; left: 50%; top: -12%; width: 26%; height: 22%; border-radius: 0 80% 0 80%; background: #3e9a3a; }
.sc-magnets .apple .lw { padding: .05em .3em; background: #fff; color: #222; border-radius: 50px; }
.sc-magnets .egg .bd { border-radius: 50% 50% 48% 48% / 60% 60% 40% 40%; background: radial-gradient(circle at 38% 30%, #fffdf6, #efe2c8 60%, #cdb894); }
.sc-magnets .egg .lw { color: #6b4a2a; }
.sc-magnets .cheese .bd::before { content: ''; position: absolute; inset: 0; clip-path: polygon(0 100%, 100% 100%, 100% 30%, 0 0);
  background: radial-gradient(circle at 18% 78%, #d99a1e 5%, transparent 6%), radial-gradient(circle at 88% 50%, #d99a1e 4%, transparent 5%), radial-gradient(circle at 92% 88%, #d99a1e 3%, transparent 4%), linear-gradient(160deg, #ffe07a, #f2b632); }
.sc-magnets .cheese .lw { margin-top: 30%; color: #6a3b00; font-style: italic; }
/* materials: the shelf light comes from above and a little left; glass shows a hard specular streak, foil a soft band, card only shading */
.sc-magnets .milk .bd, .sc-magnets .juice .bd { background: linear-gradient(90deg, #cfd6d9 0%, #f7f8f6 18%, #ffffff 34%, #eef1f0 62%, #c9d0d3 100%); border-radius: 1px; box-shadow: inset 0 -.5vmin .8vmin rgba(0,0,0,.08), 0 .3vmin .5vmin rgba(20,40,60,.25); }
.sc-magnets .milk .bd::before, .sc-magnets .juice .bd::before { background: linear-gradient(90deg, #bfc7ca, #eef1f0 30%, #fff 45%, #d9dfe1 70%, #b7c0c3); filter: none; }
.sc-magnets .milk .bd::after { background: linear-gradient(90deg, #1f5fae, #3a7fd6 35%, #2b6cc0 70%, #1b4f92); }
.sc-magnets .juice .bd { background: linear-gradient(90deg, #c8650a 0%, #f39320 22%, #ffb54a 36%, #f08a18 64%, #b85a07 100%); }
.sc-magnets .juice .bd::before { background: linear-gradient(90deg, #b25806, #ee8c1c 35%, #ffab3e 48%, #c96a0c); }
.sc-magnets .jar .bd { border-radius: 16% 16% 20% 20% / 10% 10% 14% 14%; background: linear-gradient(90deg, rgba(70,6,18,.96) 0%, rgba(150,20,40,.94) 22%, rgba(255,255,255,.55) 27%, rgba(150,20,40,.94) 31%, rgba(120,12,32,.95) 70%, rgba(60,4,14,.97) 100%);
  box-shadow: inset 0 0 0 .25vmin rgba(255,255,255,.18), inset 0 -1vmin 1.2vmin rgba(0,0,0,.35), 0 .4vmin .6vmin rgba(20,30,40,.3); }
.sc-magnets .jar .bd::before { background: linear-gradient(180deg, #f2d98c 0%, #c99a32 40%, #8a6418 100%), repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 2px, transparent 2px 5px); background-blend-mode: multiply; border-radius: 3px; box-shadow: 0 .15vmin .2vmin rgba(0,0,0,.35); }
.sc-magnets .jar .lw { background: linear-gradient(180deg, #fffaf0, #f1e6cf); color: #4a2412; box-shadow: 0 0 0 1px rgba(90,50,20,.18); }
.sc-magnets .can .bd { border-radius: 6% / 4%; background: linear-gradient(90deg, #5c0709 0%, #b5181d 16%, #e8353a 30%, #ffc2c2 37%, #e3262b 44%, #b0161a 72%, #4d0507 100%); box-shadow: 0 .4vmin .6vmin rgba(20,30,40,.3); }
.sc-magnets .can .bd::before { background: linear-gradient(90deg, #6d7478, #e8ecee 35%, #ffffff 42%, #a6adb1 70%, #5f666a); top: -2.5%; height: 5%; }
.sc-magnets .can .bd::after { content: ''; position: absolute; left: 3%; right: 3%; bottom: -1.5%; height: 3.5%; border-radius: 50%; background: linear-gradient(90deg, #5f666a, #c9cfd2 40%, #5f666a); }
.sc-magnets .bottle .bd { filter: drop-shadow(0 .4vmin .5vmin rgba(20,30,40,.3)); }
.sc-magnets .bottle .bd::before { background: linear-gradient(90deg, rgba(8,40,22,.95) 0%, rgba(30,120,70,.9) 22%, rgba(255,255,255,.6) 27%, rgba(30,120,70,.9) 31%, rgba(18,90,50,.92) 70%, rgba(6,34,18,.96) 100%); }
.sc-magnets .bottle .lw { background: linear-gradient(180deg, #f8f1de, #e9dcbc); color: #2b1d0c; box-shadow: 0 0 0 1px rgba(60,40,10,.2); font-style: italic; }
/* eggs, written on in pen */
.sc-magnets .egg .bd { border-radius: 50% 50% 47% 47% / 60% 60% 40% 40%; background: radial-gradient(ellipse at 34% 28%, #fffdf8 0%, #f3e6d2 38%, #d9c2a2 100%); box-shadow: inset -.4vmin -.6vmin 1vmin rgba(120,80,40,.22), 0 .4vmin .6vmin rgba(20,30,40,.28); }
.sc-magnets .egg:nth-child(3n) .bd { background: radial-gradient(ellipse at 34% 28%, #f6dcc0 0%, #d9a77a 42%, #a8724a 100%); }
.sc-magnets .egg .lw { color: #2a2a6a; margin-top: 12%; }
/* a yogurt pot: foil lid, a printed band */
.sc-magnets .yogurt .bd { top: 10%; clip-path: polygon(0 0, 100% 0, 90% 100%, 10% 100%); background: linear-gradient(90deg, #e9ecef 0%, #fff 30%, #f4f6f7 60%, #d5dadd 100%); }
.sc-magnets .yogurt .bd::before { content: ''; position: absolute; left: 0; right: 0; top: 58%; bottom: 0; background: linear-gradient(90deg, #b8186a, #ec4a98 35%, #c51f76); }
.sc-magnets .yogurt::before { content: ''; position: absolute; left: -2%; right: -2%; top: 4%; height: 9%; border-radius: 40%; z-index: 1; background: linear-gradient(90deg, #9aa3a8, #f2f5f6 40%, #c3cacd 60%, #8e979c); box-shadow: 0 .15vmin .2vmin rgba(0,0,0,.25); }
.sc-magnets .yogurt .lw { color: #8a0f4e; margin-top: -18%; }
/* a takeaway box with its wire handle */
.sc-magnets .takeout .bd { top: 16%; clip-path: polygon(0 0, 100% 0, 88% 100%, 12% 100%); background: linear-gradient(90deg, #e8e2d6, #fffdf8 35%, #f4efe4 65%, #d8d0c0); }
.sc-magnets .takeout .bd::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 12%; background: repeating-linear-gradient(90deg, #c4161c 0 8%, transparent 8% 12%); opacity: .85; }
.sc-magnets .takeout::before { content: ''; position: absolute; left: 28%; right: 28%; top: 0; height: 26%; border: .35vmin solid #8d959a; border-bottom: 0; border-radius: 50% 50% 0 0 / 100% 100% 0 0; }
.sc-magnets .takeout .lw { color: #b3121a; margin-top: 8%; }
/* an orange with its little sticker */
.sc-magnets .orange .bd { border-radius: 50%; background: radial-gradient(circle at 34% 30%, #ffc46b 0%, #ff8a1a 34%, #e86a00 70%, #b84f00 100%); box-shadow: inset -.6vmin -.8vmin 1.2vmin rgba(120,40,0,.35), 0 .4vmin .6vmin rgba(20,30,40,.3); }
.sc-magnets .orange .bd::before { content: ''; position: absolute; left: 47%; top: -3%; width: 9%; height: 12%; border-radius: 40%; background: #4d7a1e; rotate: 20deg; }
.sc-magnets .orange .lw { padding: .12em .4em; border-radius: 999px; background: linear-gradient(180deg, #fff, #eaf3e0); color: #2c6a1c; box-shadow: 0 .1vmin .2vmin rgba(0,0,0,.25); }
/* a block of butter in its foil */
.sc-magnets .butter .bd { top: 6%; border-radius: 3px; background: linear-gradient(180deg, #fff3b0 0%, #f6dc63 45%, #e2bf3a 100%); box-shadow: inset 0 .3vmin 0 rgba(255,255,255,.5), 0 .4vmin .6vmin rgba(20,30,40,.28); }
.sc-magnets .butter .bd::after { content: ''; position: absolute; left: 0; right: 0; top: 0; bottom: 0; background: linear-gradient(115deg, transparent 0 68%, rgba(255,255,255,.35) 68% 72%, transparent 72%); }
.sc-magnets .butter .lw { color: #1d3f8a; font-style: italic; }
.sc-magnets .item .sh { background: radial-gradient(closest-side, rgba(20,40,55,.5), rgba(20,40,55,0)); }
.sc-magnets .paper .pin { width: 9%; top: -3.5%; left: 50%; }
.sc-magnets .pad .pin { width: 11%; top: -3%; left: 82%; }
.sc-magnets .take .lw.hero:not(.wait) { scale: 1; }
.sc-magnets .take .lw.hero:not(.wait):not(:has(> .core)), .sc-magnets .take .lw.hero:not(.wait) > .core { color: #c4161c; }
@media (prefers-reduced-motion: reduce) { .sc-magnets .item-l .strike { transition: none; } }
`);

// Collage skin: the kitchen is cut card and paper. Flat colour with grain,
// a darker paper strip for the shaded side, soft cut-paper shadows; no chrome
// gradients, no glossy highlights.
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
const SH = 'drop-shadow(0 .5vmin .7vmin rgba(15,8,4,.32))';
// box shadows are drawn once; drop-shadow filters were redrawn every frame while the camera moved
const BSH = '0 .5vmin .9vmin rgba(15,8,4,.3)';
css('magnets-paper', `
.sc-magnets .menu { background: #fbfbf7; background-image: ${PG}; box-shadow: none; box-shadow: ${BSH}; }
.sc-magnets .menu img { filter: contrast(1.15) saturate(.85); }
.sc-magnets .pin { background: #e0a400; background-image: ${PG}; box-shadow: 0 .25vmin .35vmin rgba(0,0,0,.4); }
.sc-magnets .pin.red { background: #ff2e88; background-image: ${PG}; }
.sc-magnets .pin.blue { background: #14a3a0; background-image: ${PG}; }
.sc-magnets .pad { background: repeating-linear-gradient(180deg, transparent 0 calc(var(--rule) - 1px), rgba(70,110,170,.28) calc(var(--rule) - 1px) var(--rule)), ${PG}, #fff8c4; box-shadow: none; box-shadow: ${BSH};
  clip-path: polygon(0 1.5%, 5% 0, 11% 1.4%, 18% 0, 26% 1.2%, 35% 0, 44% 1.5%, 53% 0, 62% 1.2%, 71% 0, 80% 1.5%, 89% 0, 100% 1%, 100% 100%, 0 100%); }
.sc-magnets .paper { box-shadow: none; box-shadow: ${BSH}; }
.sc-magnets .drawing { background: #fdfcf7; background-image: ${PG}; }
.sc-magnets .take { background: #fffdf6; background-image: ${PG}; }
.sc-magnets .take header { background: #c4161c; background-image: ${PG}; }
.sc-magnets .left { background: rgba(236,242,244,.95); background-image: ${PG}, ${SIDE}; box-shadow: none; box-shadow: ${BSH}; }
.sc-magnets .left .tape { background: #efe2b8; background-image: ${PG}; box-shadow: none; clip-path: polygon(0 6%, 3% 0, 100% 2%, 98% 50%, 100% 96%, 4% 100%, 0 94%, 2% 50%); }
.sc-magnets .txt.tiles .lw { background: #fbfaf5; background-image: ${PG}; box-shadow: none; filter: none; clip-path: ${CUT}; }
.sc-magnets .txt.poetry .lw { background: #181818; background-image: ${PG}; box-shadow: none; filter: drop-shadow(0 .05em .07em rgba(0,0,0,.4)); }
.sc-magnets .txt.dymo .lw { background: var(--tape, #c4161c); background-image: ${PG}; border-radius: 0; box-shadow: none; filter: drop-shadow(0 .05em .07em rgba(0,0,0,.35)); clip-path: polygon(0 0, 100% 0, 97% 50%, 100% 100%, 0 100%, 3% 50%); }
.sc-magnets .txt.toy .lw b { text-shadow: 0 .05em .05em rgba(0,0,0,.35); }
.sc-magnets .recipe { position: absolute; left: 7%; top: 78%; width: 24%; height: 15%; transform: translateZ(1.5px); rotate: -6deg; background: #f1ead6; background-image: ${PG};
  padding: 4% 3%; display: flex; flex-direction: column; gap: 8%; filter: drop-shadow(0 .3vmin .4vmin rgba(15,8,4,.3)); }
.sc-magnets .recipe b { font: 400 calc(var(--fw) * .028)/1 'Special Elite', monospace; color: #2a2620; letter-spacing: .05em; }
.sc-magnets .recipe i { height: 3px; background: rgba(40,36,30,.35); width: calc(60% + var(--w, 30%)); }
.sc-magnets .recipe i:nth-child(odd) { width: 80%; }
.sc-magnets .recipe i:nth-child(3n) { width: 55%; }
.sc-magnets .recipe::after { content: ''; position: absolute; left: 30%; top: -5%; width: 40%; height: 12%; background: rgba(238,228,196,.85); background-image: ${PG}; rotate: 4deg; }
.sc-magnets .menu .mtape { position: absolute; right: -10%; top: -4%; width: 44%; height: 12%; rotate: 32deg; background: rgba(238,228,196,.85); background-image: ${PG};
  clip-path: polygon(0 10%, 4% 0, 100% 0, 97% 50%, 100% 100%, 6% 96%, 0 100%, 3% 50%); }
.sc-magnets .menu .ph { position: relative; }
.sc-magnets .menu .ph::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(0,0,0,.6) 0 30%, transparent 34%) 0 0 / 4px 4px; mix-blend-mode: multiply; opacity: .35; pointer-events: none; }
/* words cut from the post, or written on a whiteboard magnet sheet */
.sc-magnets .txt.sheet-marker { background: #fbfaf5; background-image: ${PG}; padding: 3%; box-shadow: 0 .3vmin .6vmin rgba(0,0,0,.25); }
.sc-magnets .txt.sheet-marker .lw { color: var(--pt-ink); }
.sc-magnets .txt.sheet-stamp { background: #efe6cf; background-image: ${PG}; padding: 3%; }
.sc-magnets .txt.pt .lw { filter: none; }
`);

// a kid's crayon picture: a sun, a house, a rainbow or people, a flower


// a paper treatment adds borders, padding and scraps the first fit didn't
// measure: shrink again until the dressed words sit inside their box
function refit(box) {
  box.classList.add('kk-fitting');
  let s = parseFloat(getComputedStyle(box).fontSize) || 16;
  for (let i = 0; i < 18 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && s > 9; i++) { s *= 0.92; box.style.fontSize = s + 'px'; }
  box.classList.remove('kk-fitting');
}

css('magnets-tidy', `
.sc-magnets .crisper { display: none; }
.sc-magnets .stock { position: absolute; inset: 0; pointer-events: none; }
.sc-magnets .stock i { position: absolute; box-shadow: 0 8px 12px -5px rgba(20,40,55,.45); filter: saturate(.85); }
.sc-magnets .stock .carton { clip-path: polygon(0 16%, 50% 0, 100% 16%, 100% 100%, 0 100%); background: linear-gradient(90deg, rgba(0,0,0,.18), rgba(255,255,255,.25) 30%, rgba(255,255,255,0) 52%, rgba(0,0,0,.06) 53%, rgba(0,0,0,.22)), linear-gradient(transparent 46%, var(--band, #2f6fb8) 46% 72%, transparent 72%), linear-gradient(transparent 76%, rgba(0,0,0,.12) 76% 77%, transparent 77%), linear-gradient(#f4f6f6, #e3e7e9); }
.sc-magnets .stock .carton::after { content: ''; position: absolute; left: 14%; right: 14%; top: 51%; height: 4%; background: rgba(255,255,255,.75); border-radius: 2px; box-shadow: 0 .5em 0 -.1em rgba(255,255,255,.45); }
.sc-magnets .stock .carton.oat { --band: #b8925a; }
.sc-magnets .stock .carton.oj { --band: #e07e18; }
.sc-magnets .stock .bottle { border-radius: 40% 40% 10% 10% / 22% 22% 4% 4%; background: linear-gradient(90deg, rgba(60,120,80,.7), rgba(170,220,180,.55) 40%, rgba(50,110,70,.75)); }
.sc-magnets .stock .bottle.amber { background: linear-gradient(90deg, rgba(150,80,20,.75), rgba(240,180,100,.6) 40%, rgba(140,70,15,.8)); }
.sc-magnets .stock .jar { border-radius: 10% 10% 14% 14%; background: linear-gradient(90deg, rgba(255,255,255,.35), rgba(255,255,255,.1) 50%, rgba(255,255,255,.3)), var(--in, #b8282e); }
.sc-magnets .stock .jar::before { content: ''; position: absolute; left: -4%; right: -4%; top: -12%; height: 16%; border-radius: 3px; background: linear-gradient(#e7e9ea, #9aa1a5); }
.sc-magnets .stock .jar.pickle { --in: #6f8f2a; }
.sc-magnets .stock .box { border-radius: 4px 4px 8px 8px; background: linear-gradient(90deg, rgba(0,0,0,.1), rgba(255,255,255,.4) 25%, rgba(255,255,255,0) 60%, rgba(0,0,0,.12)), linear-gradient(rgba(255,255,255,.8), rgba(205,220,228,.75)); }
.sc-magnets .stock .box::before { content: ''; position: absolute; left: -2%; right: -2%; top: -6%; height: 14%; border-radius: 4px; background: linear-gradient(rgba(255,255,255,.38), transparent 55%, rgba(0,0,0,.2)), var(--lid, #c9d3d8); box-shadow: 0 2px 2px rgba(0,0,0,.15); } /* the lid: its own piece, not a border */
.sc-magnets .stock .box.blue { --lid: #3d6fa8; }
.sc-magnets .stock .box.green { --lid: #4a7d55; }
.sc-magnets .eggbox { position: absolute; bottom: 38.4%; transform-style: preserve-3d; perspective: 700px; }
.sc-magnets .eggbox .cups { position: absolute; left: 0; right: 0; bottom: 0; height: 32%; z-index: 3; border-radius: 3px 3px 7px 7px;
  /* moulded pulp: fibrous grey-beige, a scalloped lip that dips round the front of every egg, light from above */
  background: radial-gradient(ellipse 46% 70% at 50% 0, rgba(70,60,45,.28), transparent 72%) var(--x0, 0) 0 / var(--cell, 60px) 100%,
    linear-gradient(rgba(255,255,255,.28), transparent 35%, rgba(60,50,35,.18)), ${PULP}, #cbc2af;
  -webkit-mask: radial-gradient(ellipse 40% 34% at 50% 0, transparent 97%, #000 100%) var(--x0, 0) 0 / var(--cell, 60px) 100%;
  mask: radial-gradient(ellipse 40% 34% at 50% 0, transparent 97%, #000 100%) var(--x0, 0) 0 / var(--cell, 60px) 100%;
  filter: drop-shadow(0 6px 8px rgba(40,40,30,.35)); }
.sc-magnets .egg { position: absolute; perspective: 500px; }
.sc-magnets .egg .eg { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .6s cubic-bezier(.3,1.25,.5,1); }
.sc-magnets .egg:not(.wait) .eg { transform: rotateY(180deg); }
.sc-magnets .egg .f, .sc-magnets .egg .b { position: absolute; inset: 0; border-radius: 50% 50% 47% 47% / 58% 58% 42% 42%; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  background: radial-gradient(ellipse 40% 30% at 36% 26%, rgba(255,255,255,.8), transparent 70%), ${SPECK}, radial-gradient(ellipse at 46% 52%, #f7eddd, #e6d2b4 62%, #c9ae86); box-shadow: inset -5px -8px 14px rgba(110,75,40,.3), inset 3px 3px 6px rgba(255,255,255,.35); }
.sc-magnets .egg .b { transform: rotateY(180deg); display: grid; place-items: center; }
.sc-magnets .egg .b .lw { font-family: 'Permanent Marker', cursive; color: #1f2430; line-height: 1; white-space: nowrap; }
.sc-magnets .egg .b .lw.kw { color: #b3121a; }
.sc-magnets .drawer { position: absolute; left: 7.2%; width: 85.6%; top: 85.3%; height: 10.2%; z-index: 0; transform-origin: 50% 100%; transition: transform .7s cubic-bezier(.3,1.08,.4,1); }
.sc-magnets .drawer.open { transform: translateY(42%) scale(1.22); z-index: 6; }
.sc-magnets .drawer .dfront { position: absolute; inset: 0; border-radius: 4px; background: linear-gradient(rgba(225,242,250,.7), rgba(185,215,228,.85)); box-shadow: inset 0 2px 0 rgba(255,255,255,.9), 0 6px 14px rgba(30,50,60,.25); }
.sc-magnets .drawer .dfront::after { content: ''; position: absolute; left: 36%; right: 36%; top: 12%; height: 12%; border-radius: 99px; background: rgba(255,255,255,.8); }
.sc-magnets .drawer .dtray { position: absolute; left: 2%; right: 2%; bottom: 60%; height: 300%; overflow: hidden; border-radius: 6px 6px 0 0; background: linear-gradient(#e3ece8, #f3f7f5 40%, #dfe8e4); box-shadow: inset 0 0 0 2px rgba(255,255,255,.7), inset 0 -18px 30px rgba(60,80,70,.12); transform: scaleY(0); transform-origin: 50% 100%; transition: transform .7s cubic-bezier(.3,1.08,.4,1); }
.sc-magnets .drawer.open .dtray { transform: none; } /* scaled, not resized: the note is laid out full size from the start, so its words fit */
/* frosted crisper: ribbed floor, light coming through the plastic from above */
.sc-magnets .drawer .dtray::before { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(rgba(255,255,255,.55), transparent 22%), repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 2px, transparent 2px 14px), linear-gradient(transparent 70%, rgba(40,60,50,.12)); }
.sc-magnets .dnote { position: absolute; left: 14%; right: 14%; top: 10%; bottom: 12%; transform: perspective(500px) rotateX(24deg) rotate(-6deg); background: linear-gradient(170deg, #fffdf6, #f3eee0); box-shadow: 0 1px 1px rgba(0,0,0,.12), 0 10px 18px rgba(30,40,30,.22); padding: 5% 6%; color: #1d2433; --hero: #b3121a; }
.sc-magnets .dnote .t { position: relative; width: 100%; height: 100%; }
@media (prefers-reduced-motion: reduce) { .sc-magnets .drawer, .sc-magnets .drawer .dtray, .sc-magnets .egg .eg { transition: none; } }
.sc-magnets .txt.jumble .lw.wait { opacity: .85; transform: translate(var(--jx, 0), var(--jy, 0)) rotate(var(--jr, 0deg)); }
.sc-magnets .txt.jumble .lw { transition: opacity .2s, transform .55s cubic-bezier(.3,1.3,.5,1) !important; }
@media (prefers-reduced-motion: reduce) { .sc-magnets .txt.jumble .lw.wait { transform: rotate(var(--r, 0deg)); opacity: .4; } }
`);

export default function magnets(root, ctx) {
  root.classList.add('sc-magnets');
  useFonts('Gochi+Hand', 'Reenie+Beanie', 'Patrick+Hand', 'Schoolbell', 'Gloria+Hallelujah', 'Alfa+Slab+One', 'Oswald:wght@500;700', 'Pacifico', 'Fredoka:wght@500;700')
    // fetch the faces now, not on first use: a line drawn in a stand-in font and swapped later jumps and can spill
    .then(() => ['400 20px Pacifico', '700 20px Fredoka', '400 20px "Gloria Hallelujah"', '400 20px "Permanent Marker"'].forEach((f) => document.fonts.load(f).catch(() => {})));
  const cam = el('div', 'cam', root);
  const clock = el('div', 'clock', cam);
  const hourH = el('i', null, clock), minH = el('i', null, clock);
  const counter = el('div', 'counter', cam);
  const kettle = el('div', 'kettle', counter); kettle.style.left = '14%';
  const mug = el('div', 'mug', counter); mug.style.left = '60%';
  el('div', 'floor', cam);
  const spill = el('div', 'spill', cam);
  const fridge = el('div', 'fridge', cam);
  el('div', 'shadow', fridge);
  el('div', 'body', fridge);
  const inside = el('div', 'inside', fridge);
  const lamp = el('div', 'lamp', inside);
  [0.33, 0.62].forEach((y) => { el('div', 'shelf', inside).style.top = y * 100 + '%'; });
  el('div', 'crisper', inside);
  const float = el('div', 'float', inside);
  // a tidy fridge: things in rows on the shelves, the line only ever on the drawer's note or the eggs
  const stock = el('div', 'stock', inside);
  const put = (cls, l, w, h, b) => { const e = el('i', cls, stock); Object.assign(e.style, { left: l + '%', width: w + '%', height: h + '%', bottom: b + '%' }); return e; };
  put('carton milk', 8, 12, 21, 67.4); put('carton milk oat', 22, 12, 21, 67.4); put('carton oj', 36, 12, 21, 67.4);
  put('bottle', 54, 8, 24, 67.4); put('bottle amber', 64, 8, 24, 67.4); put('bottle', 74, 8, 24, 67.4); put('bottle amber', 84, 8, 24, 67.4);
  const jars = [put('jar jam', 66, 12, 13, 38.4), put('jar pickle', 81, 12, 15, 38.4)];
  put('box blue', 7, 25, 12, 18.6); put('box', 37, 25, 12, 18.6); put('box green', 67, 25, 12, 18.6);
  const carton = el('div', 'eggbox', inside);
  // the drawer sits in the fridge (not clipped by the shelves) so it can slide out toward you
  const drawer = el('div', 'drawer', fridge);
  const tray = el('div', 'dtray', drawer);
  const note = el('div', 'dnote', tray);
  const noteT = el('div', 't', note);
  el('div', 'dfront', drawer);
  let eggs = [], drawerOpen = false, cStep = 0;
  function setDrawer(open) {
    if (open === drawerOpen) return;
    drawerOpen = open;
    drawer.classList.toggle('open', open);
    if (!open && !still.matches) later(0.5, () => !drawerOpen && anim(fridge, [{ transform: 'none' }, { transform: 'translateY(0.25%)' }, { transform: 'none' }], { duration: 180, fill: 'none' }));
  }
  // eggs in the carton, one word each, written on the back: each turns round as its word is sung
  function setEggs(l) {
    carton.replaceChildren(); eggs = [];
    const words = l ? l.words : ['', '', '', '', '', ''];
    const n = words.length, rows = n > 6 ? 2 : 1, per = Math.ceil(n / rows);
    const IW = inside.clientWidth, IH = inside.clientHeight;
    const longest = Math.max(3, ...words.map((w) => w.length));
    // as wide as the shelf allows for long words; the jars step aside when the carton needs the room
    let ew = Math.min((IW * 0.86) / per, (IH * 0.25) / (1.3 * (rows === 2 ? 1.8 : 1)));
    const cw = Math.min(IW * 0.9, ew * per * 1.06 + ew * 0.2);
    jars.forEach((j) => { j.style.visibility = cw > IW * 0.56 ? 'hidden' : ''; });
    Object.assign(carton.style, { width: cw + 'px', left: (cw > IW * 0.56 ? (IW - cw) / 2 : IW * 0.06) + 'px', height: ew * 1.3 * (rows === 2 ? 1.8 : 1) + ew * 0.35 + 'px' });
    carton.classList.toggle('two', rows === 2);
    const fs = Math.min(ew * 0.34, (ew * 1.55) / longest);
    words.forEach((w, k) => {
      const r = rows === 2 ? (k < per ? 0 : 1) : 0, c = rows === 2 ? (k < per ? k : k - per) : k;
      const inRow = rows === 2 ? (r === 0 ? per : n - per) : n;
      const e = el('div', 'egg wait', carton);
      const x0 = (cw - inRow * ew * 1.06) / 2;
      Object.assign(e.style, { width: ew + 'px', height: ew * 1.3 + 'px', left: x0 + c * ew * 1.06 + 'px', bottom: ew * 0.18 + (rows === 2 && r === 0 ? ew * 1.05 : 0) + 'px', zIndex: r === 0 ? 1 : 2 });
      const eg = el('div', 'eg', e);
      el('div', 'f', eg);
      const b = el('div', 'b', eg);
      const kw = l?.kw?.[k];
      const sp = el('span', 'lw' + (kw ? ` kw kw-${kw}` : ''), b, w);
      sp.style.fontSize = fs + 'px';
      eggs.push({ e, sp });
    });
    carton.classList.toggle('kk-lyric', !!l);
    const front = rows === 2 ? n - per : n, cups = el('div', 'cups', carton);
    cups.style.height = ew * 0.5 + 'px'; // the cups hold the eggs' bottoms, never their words
    cups.style.setProperty('--cell', ew * 1.06 + 'px'); cups.style.setProperty('--x0', (cw - front * ew * 1.06) / 2 + 'px');
  }
  function eggLight(index) { eggs.forEach((g, k) => { if (k <= index && g.e.classList.contains('wait')) { g.e.classList.remove('wait'); g.sp.classList.remove('wait'); } }); }
  const fin = el('div', 'fin', fridge);
  el('div', 'tray', fin); el('div', 'peas', fin);
  const freezer = el('div', 'freezer', fridge);
  const fface = el('div', 'face', freezer);
  el('div', 'handle', fface);
  const door = el('div', 'door', fridge);
  const face = el('div', 'face', door);
  // the doors are cut from coloured card: a scissor-cut edge with the white core showing
  tear(fface, 'trbl', 0.5); tear(face, 'trbl', 0.5);
  const back = el('div', 'back', door);
  el('div', 'handle', face);
  [0.08, 0.38, 0.68].forEach((y, r) => {
    const rack = el('div', 'rack', back);
    rack.style.top = y * 100 + '%';
    for (let i = 0; i < 6; i++) {
      const b = el('i', null, rack);
      b.style.left = 4 + i * 15.5 + '%';
      b.style.height = rand(55, 95) + '%';
      b.style.background = pick(['linear-gradient(90deg,#a3342a,#e0604c,#9c2e25)', 'linear-gradient(90deg,#e8e2c9,#fffbea,#ddd5b8)', 'linear-gradient(90deg,#2d6b38,#58a862,#2a6233)', 'linear-gradient(90deg,#c48a1a,#f0c04a,#b97e14)']);
      if (r === 2) b.style.borderRadius = '6px';
    }
  });
  // on the freezer: the cover pinned like a photo, and the shopping list pad
  const menu = el('div', 'menu', fface);
  const art = el('img', null, el('div', 'ph', menu));
  art.alt = '';
  el('i', 'pin', menu);
  el('i', 'mtape', menu);
  const pad = el('div', 'pad', fface);
  el('i', 'pin red', pad);
  el('h6', null, pad, pick(['to get:', 'shopping', 'don’t forget', 'list!!']));
  const hand = el('div', 'hand', cam);
  hand.innerHTML = HAND;

  // song-clock timers: they stand still while the song is paused
  let now = 0, timers = [];
  const later = (s, fn) => timers.push({ at: now + s, fn });
  const wait = (s) => new Promise((ok) => later(s, ok));
  // a font that is slow to arrive must not hold the line back: after 1.2s it goes up in the fallback face
  const fontIn = (f, w) => Promise.race([fontReady(f, w), new Promise((ok) => setTimeout(ok, 1200))]);

  const pics = artCycler(ctx, (url, look, info) => {
    const swap = () => { art.src = url; applyLook(art, look); };
    if (info.first) return swap();
    menu.animate([{ transform: 'translateZ(2px)' }, { transform: 'translateZ(2px) translateY(-8%) rotate(4deg)', opacity: 0.4 }, { transform: 'translateZ(2px)' }], { duration: 700, easing: 'ease-in-out' });
    later(0.35, () => { swap(); menu.style.rotate = rand(-7, 4).toFixed(1) + 'deg'; });
  }, { tilt: 3, every: 4 });

  let txt = null, lyr = null, items = [], drawing = null, take = null, tub = null, leftover = null, listItems = [];
  const seq = sequencer();
  let said = -1, t = 0, W = 1, H = 1, fw = 1, fh = 1, fx = 0, fy = 0, lastStyle = '', lastMode = '', chorusMode = '', lastIdx = -9;
  // the doors and the camera spring toward where they're wanted, on the song clock
  const doorS = { a: 0, v: 0, to: 0 }, frzS = { a: 0, v: 0, to: 0 };
  const camS = { s: 1, x: 0, y: 0, ts: 1, tx: 0, ty: 0 };
  let handJob = null, wasClosing = false;

  let sized = '';
  function size() {
    // the observer also fires once just after it starts watching: same size, nothing to redo
    // (resetting then would throw away the close-up the first line just asked for)
    const key = root.clientWidth + 'x' + root.clientHeight;
    if (key === sized) return;
    sized = key;
    W = root.clientWidth; H = root.clientHeight;
    const tall = W < H;
    fw = tall ? W * 0.9 : Math.min(W * 0.62, H * 1.15);
    fh = H * 1.06;
    fx = (W - fw) / 2; fy = -H * 0.04;
    cam.style.setProperty('--tile', Math.round(Math.max(18, W * 0.035)) + 'px');
    fridge.style.setProperty('--fw', fw + 'px');
    Object.assign(fridge.style, { width: fw + 'px', height: fh + 'px', left: fx + 'px', top: fy + 'px' });
    pad.style.setProperty('--rule', Math.max(10, fh * 0.27 * 0.82 * 0.12) + 'px');
    const side = fx;
    clock.style.display = counter.style.display = side > W * 0.12 ? '' : 'none';
    clock.style.left = side * 0.3 + 'px'; clock.style.top = H * 0.16 + 'px'; clock.style.width = side * 0.42 + 'px';
    Object.assign(counter.style, { left: fx + fw + side * 0.04 + 'px', width: side * 1.2 + 'px' });
    hand.style.width = fw * 0.2 + 'px'; hand.style.height = fw * 0.2 * 1.9 + 'px';
    camS.ts = 1; camS.tx = 0; camS.ty = 0; // first time, or a real resize: start wide, the next line frames itself
  }
  size();
  const ro = new ResizeObserver(() => size());
  ro.observe(root);

  const cover = () => { menu.style.display = ctx.track?.artUrl ? '' : 'none'; pics.track(); };
  cover();

  /* ---------- camera ---------- */
  // where an element sits in the camera's own space (layout boxes ignore transforms)
  function rectOf(e) {
    let x = 0, y = 0, n = e;
    while (n && n !== cam) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    // a box centred with translate: -50% sits half its width left of where its layout says
    if (getComputedStyle(e).translate.startsWith('-50%')) x -= e.offsetWidth / 2;
    return { x, y, w: e.offsetWidth, h: e.offsetHeight };
  }
  function look(r, pad = 0.2, max = 2.4) {
    if (!r) { camS.ts = 1; camS.tx = 0; camS.ty = 0; return; }
    // the thing carrying the line is the hero of the shot: close in on it as far as the shot allows
    const s = clamp(Math.min(W / (r.w * (1 + pad * 2)), H / (r.h * (1 + pad * 2))), 1, max);
    camS.ts = s;
    // a little room past the edges, so a thing at the top of the fridge can still sit mid-shot
    const mx = W * 0.12, my = H * (H > W * 1.2 ? 0.4 : 0.22); // a tall phone screen centres the freezer rather than leave half a white door below it
    // ...and the subject always wins: the edges may give way further rather than crop the thing carrying the line
    const g = 10;
    camS.tx = clamp(W / 2 - s * (r.x + r.w / 2), Math.min(W - s * W - mx, W - g - s * (r.x + r.w)), Math.max(mx, g - s * r.x));
    camS.ty = clamp(H / 2 - s * (r.y + r.h / 2), Math.min(H - s * H - my, H - g - s * (r.y + r.h)), Math.max(my, g - s * r.y));
  }

  /* ---------- the hand ---------- */
  // reach in from the bottom edge to a point, hold, and go; `drag` comes away with it
  function reach(r, { hold = 0.25, drag = null, onGrab } = {}) {
    if (still.matches) { onGrab?.(); if (drag) drag.remove(); return wait(0); }
    const hw = fw * 0.2;
    // a new reach takes over the hand: the one it replaces is finished off, so nobody waits on it forever
    if (handJob) { const j = handJob; handJob = null; if (!j.grabbed) j.onGrab?.(); j.drag?.remove(); j.done(); }
    return new Promise((done) => {
      handJob = { t: 0, x: r.x + r.w * 0.5 - hw * 0.45, y: r.y + r.h * 0.4, from: H + hw * 0.4, hold, drag, onGrab, grabbed: false, done, rot: rand(-16, 10) };
    });
  }
  function moveHand(dt) {
    if (!handJob) { hand.style.opacity = 0; return; }
    const j = handJob, IN = 0.38, OUT = 0.42;
    j.t += dt;
    let y, a = 1;
    // coordinates are in camera space; screen bottom in camera space:
    const bottom = (H - camS.y) / camS.s + fw * 0.1;
    if (j.t < IN) { const k = 1 - Math.pow(1 - j.t / IN, 3); y = bottom + (j.y - bottom) * k; }
    else if (j.t < IN + j.hold) { y = j.y; if (!j.grabbed) { j.grabbed = true; j.onGrab?.(); } }
    else {
      const k = Math.min(1, (j.t - IN - j.hold) / OUT), e = k * k;
      y = j.y + (bottom + fh * 0.1 - j.y) * e;
      if (j.drag) j.drag.style.translate = `0 ${(y - j.y).toFixed(1)}px`;
      if (k >= 1) { a = 0; j.drag?.remove(); handJob = null; j.done(); }
    }
    hand.style.opacity = a;
    hand.style.transform = `translate(${j.x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${j.rot.toFixed(1)}deg)`;
  }

  /* ---------- the doors ---------- */
  function spring(st, dt, k = 38, c = 9.5) {
    if (still.matches) { st.a = st.to; st.v = 0; return; }
    const steps = Math.ceil(dt / 0.016);
    const h = dt / steps;
    for (let i = 0; i < steps; i++) { st.v += ((st.to - st.a) * k - st.v * c) * h; st.a += st.v * h; }
  }
  function puff(box, n = 6) {
    if (still.matches) return;
    for (let i = 0; i < n; i++) {
      const m = el('div', 'mist', box);
      m.style.left = rand(-10, 70) + '%'; m.style.top = rand(10, 80) + '%';
      anim(m, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0.45, offset: 0.3 }, { opacity: 0, transform: `translate(${rand(-30, 10)}%, ${rand(30, 80)}%) scale(1.6)` }], { duration: rand(2200, 3600), delay: i * 120, easing: 'ease-out' })
        .finished.then(() => m.remove(), () => m.remove());
    }
  }
  const isOpen = () => doorS.to < -1;
  function setOpen(open) {
    if (open === isOpen()) return;
    doorS.to = open ? -100 : 0;
    if (open) puff(inside);
    else { items.forEach((it) => drop(it)); items = []; wasClosing = true; }
  }
  function setFreezer(open) {
    const was = frzS.to < -1;
    if (open === was) return;
    frzS.to = open ? -104 : 0;
    if (open) puff(fin, 4);
    else wasClosing = true;
  }

  /* ---------- verses: magnets on the door ---------- */
  async function magnetsFor(l) {
    // the fridge's own magnets, or words cut out of the post: ransom scraps, magazine words, stamps, marker on a whiteboard sheet
    const styles = ['tiles', 'tiles', 'poetry', 'dymo', 'toy', 'ransom', 'cutout', 'stamp', 'marker'].filter((s) => s !== lastStyle);
    const style = l.words.join(' ').length > 46 ? pick(['tiles', 'poetry', 'cutout'].filter((s) => s !== lastStyle)) : pick(styles);
    lastStyle = style;
    const fam = { tiles: SERIF, poetry: SANS, dymo: DYMO, toy: TOY }[style] || treatOpts(style).family;
    await fontIn(fam.split(',')[0].replace(/'/g, ''), { tiles: 700, poetry: 700, dymo: 700, toy: 700 }[style] || treatOpts(style).weight);
    return { style, fam };
  }
  function clearTxt() {
    if (!txt) return;
    const o = txt; txt = null;
    anim(o, [{ opacity: 1 }, { opacity: 0, transform: 'translateZ(3px) translateY(4%)' }], 260).finished.then(() => o.remove(), () => o.remove());
  }

  async function onDoor(l, alive) {
    const { style, fam } = await magnetsFor(l);
    if (!alive()) return;
    clearTxt();
    // a menu or drawing still up would sit under the magnets, words over words: the hand takes it down
    const stale = take || drawing;
    if (stale) { if (stale === take) take = null; else drawing = null; reach(rectOf(stale), { drag: stale }); }
    (take || drawing)?.remove(); take = drawing = null;
    txt = el('div', 'txt ' + style, face);
    // on a tall phone a narrow, tall patch: the line stacks into rows and the camera can come in close (a wide strip stays tiny)
    const tallView = H > W * 1.2;
    const wPct = tallView ? rand(48, 58) : rand(66, 86), hPct = tallView ? rand(50, 62) : rand(34, 50);
    txt.style.left = rand(6, 94 - wPct - 6) + '%';
    txt.style.width = wPct + '%';
    txt.style.top = rand(8, 92 - hPct - 6) + '%';
    txt.style.height = hPct + '%';
    txt.style.rotate = rand(-3, 3).toFixed(1) + 'deg';
    if (style === 'dymo') txt.style.setProperty('--tape', pick(['#c4161c', '#1b1b1b', '#1d4fa8', '#1e7a3c']));
    txt.style.setProperty('--hero', pick(['#c4161c', '#1d4fa8', '#121212']));
    const pt = !['tiles', 'poetry', 'dymo', 'toy'].includes(style);
    if (pt) txt.classList.add('sheet-' + style);
    lyr = lyric(txt, l, pt ? { ...treatOpts(style, { maxSize: 140 }), entrance: false } : { entrance: false, family: fam, weight: 700, lineHeight: 1.35, maxSize: 140, gap: style === 'toy' ? 0.5 : 0.34, fill: 0.9, upper: style === 'dymo' });
    if (pt) { dress(txt, style); refit(txt); }
    if (style === 'tiles') lyr.spans.forEach((s) => { s.style.clipPath = cutPath(2.5); });
    if (!pt) lyr.spans.forEach((s) => {
      s.style.setProperty('--r', rand(-5, 5).toFixed(1) + 'deg');
      if (style === 'toy') {
        const word = s.textContent;
        s.textContent = '';
        [...word].forEach((ch) => { const b = el('b', null, s, ch); b.style.setProperty('--c', pick(TOYS)); b.style.setProperty('--lr', rand(-9, 9).toFixed(1) + 'deg'); });
      }
    });
    // where the words end up, measured before they're jumbled: the camera frames the finished line, not the scatter
    const finalRs = lyr.spans.map((sp) => rectOf(sp));
    const jumbleRs = []; // ...and where the unsung ones wait, so the shot holds them too (a magnet half off the bottom of the frame looks like a mistake)
    if (!pt && lyr.spans.length > 1) {
      // the letters start as a jumble on the door and slide into the line word by word, like someone rearranging them
      txt.classList.add('jumble');
      const tw = txt.clientWidth, th = txt.clientHeight;
      // each word picks a jumbled spot clear of the others (and of where the others end up), so magnets never pile on each other
      const boxes = lyr.spans.map((sp) => ({ x: sp.offsetLeft, y: sp.offsetTop, w: sp.offsetWidth, h: sp.offsetHeight }));
      const taken = boxes.map((b) => ({ ...b }));
      const hit = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + 6) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + 4);
      lyr.spans.forEach((sp, k) => {
        const b = boxes[k];
        let best = null, bestHit = Infinity;
        for (let t = 0; t < 40 && bestHit > 0; t++) {
          const dx = rand(-0.32, 0.32) * tw, dy = rand(-0.55, 0.55) * th;
          const c = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h };
          if (c.x < -tw * 0.05 || c.x + c.w > tw * 1.05) continue;
          const sum = taken.reduce((a, o, q) => a + (q === k ? 0 : hit(c, o)), 0);
          if (sum < bestHit) { bestHit = sum; best = { dx, dy, c }; }
        }
        if (!best) best = { dx: 0, dy: 0, c: b };
        taken.push(best.c);
        jumbleRs.push({ ...finalRs[k], x: finalRs[k].x + best.dx, y: finalRs[k].y + best.dy });
        sp.style.setProperty('--jx', best.dx.toFixed(0) + 'px'); sp.style.setProperty('--jy', best.dy.toFixed(0) + 'px'); sp.style.setProperty('--jr', rand(-16, 16).toFixed(0) + 'deg');
      });
    }
    if (said >= 0) lyr.light(said);
    // right up on the words themselves (their own box, not the space set aside for them)
    {
      const rs = [...finalRs, ...jumbleRs];
      const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
      const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
      look(rs.length ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : rectOf(txt), 0.16, H > W * 1.2 ? 3.6 : 2.8);
    }
  }

  /* ---------- the shopping list ---------- */
  async function onList(l, alive) {
    const fam = pick(HANDS);
    await fontIn(fam.split(',')[0].replace(/'/g, ''), 400);
    if (!alive()) return;
    // earlier items get ticked and crossed off; only the last few stay
    listItems.forEach((it) => { it.classList.add('done'); it.style.height = '15%'; });
    while (listItems.length > 2) listItems.shift().remove();
    const it = el('div', 'item-l', pad);
    el('i', 'bx', it);
    const tx = el('div', 'tx', it);
    el('i', 'strike', it);
    it.style.height = (listItems.length ? 56 : 72) + '%';
    listItems.push(it);
    it.style.color = pick(['#23306a', '#1a1a1a', '#6a1d6e', '#1d5a2e']);
    lyr = lyric(tx, l, { entrance: 'blur', family: fam, weight: 400, lineHeight: 1.15, maxSize: 90, gap: 0.24, fill: 0.96, hero: false });
    if (said >= 0) lyr.light(said);
    look(rectOf(pad), 0.08, 3.4);
  }

  function drop(it) {
    const e = it.e;
    anim(e, [{ opacity: 1 }, { opacity: 0, transform: `${e.style.transform} translateY(40%) scale(.8)` }], { duration: 150, easing: 'ease-in' }).finished.then(() => e.remove(), () => e.remove());
  }

  function light(index) {
    const it = items.find((x) => x.i === index);
    if (!it || it.lit) return;
    it.lit = true;
    it.spin = 1;
    it.e.classList.remove('wait');
    it.e.classList.add('lit');
    it.e.querySelector('.lw')?.classList.remove('wait');
  }

  let mashFirst = !!ctx.mashup; // in a mashup the first line goes big on the door
  function pickMode(l) {
    if (mashFirst) { mashFirst = false; return 'door'; }
    const long = l.text.length > 46;
    if (lastMode === 'list' && !long && chance(0.35)) return 'list';
    return !long && lastMode !== 'list' && chance(0.3) ? 'list' : 'door';
  }

  /* ---------- chorus: open up ---------- */
  async function onDrawer(l, alive) {
    await fontIn('Permanent Marker', 400);
    if (!alive()) return;
    clearTxt();
    if (!isOpen()) setOpen(true);
    setEggs(null);
    setDrawer(true);
    lyr = lyric(noteT, l, { entrance: false, family: "'Permanent Marker', cursive", weight: 400, lineHeight: 1.18, maxSize: 90, gap: 0.24, fill: 0.92, upper: chance(0.4) });
    if (said >= 0) lyr.light(said);
    // in on the drawer as it comes out: frame where it ends up, not where it starts
    const r = rectOf(drawer), grow = 1.22;
    look({ x: r.x - r.w * 0.11, y: r.y - r.h * 2.6, w: r.w * grow, h: r.h * 3.6 }, 0.06, 2.6);
  }
  async function onEggs(l, alive) {
    await fontIn('Permanent Marker', 400);
    if (!alive()) return;
    clearTxt();
    if (!isOpen()) setOpen(true);
    setDrawer(false);
    setEggs(l);
    lyr = null;
    eggLight(Math.max(0, said)); // the first egg is already turned when the carton comes into view
    if (!l.wordTimes?.length) eggLight(99);
    look(rectOf(carton), 0.1, 3.2);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) {
      setDrawer(false); setOpen(false); setFreezer(false);
      look(null);
      return;
    }
    lyr = null;
    // a new chorus: the last line here wasn't a chorus, or lines were skipped (At Home sends only choruses here)
    const freshChorus = l.isChorus && (!String(lastMode).startsWith('c') || l.index !== lastIdx + 1);
    lastIdx = l.index;
    if (l.isChorus) {
      cStep = freshChorus ? 0 : cStep + 1;
      // magnets on the door first, then the door opens: the drawer slides out, shuts, the eggs turn round
      const step = cStep === 0 ? 'door' : cStep % 2 === 1 || l.words.length > 12 ? 'drawer' : 'eggs';
      lastMode = 'c-' + step;
      if (step === 'door') { setDrawer(false); setOpen(false); await onDoor(l, alive); }
      else if (step === 'drawer') await onDrawer(l, alive);
      else await onEggs(l, alive);
      return;
    }
    const mode = pickMode(l);
    lastMode = mode;
    setDrawer(false); setOpen(false); setFreezer(false);
    if (mode !== 'door') clearTxt();
    if (mode === 'door') await onDoor(l, alive);
    else await onList(l, alive);
  }

  function tickClock() {
    const d = new Date();
    hourH.style.cssText = `height:26%;rotate:${(d.getHours() % 12) * 30 + d.getMinutes() * 0.5}deg`;
    minH.style.cssText = `height:38%;rotate:${d.getMinutes() * 6}deg`;
  }
  tickClock();

  return {
    meta: 'dark',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); if (eggs.length && String(lastMode) === 'c-eggs') eggLight(index); },
    onBeat(b) {
      if (!isOpen() || still.matches) return;
      items.forEach((it) => { if (it.lit) it.kick = b.bar === 0 ? 1 : 0.5; });
    },
    onTick({ dt }) {
      if (!dt) return;
      t += dt; now += dt;
      if (timers.length) { const due = timers.filter((x) => x.at <= now); timers = timers.filter((x) => x.at > now); due.forEach((x) => x.fn()); }
      // doors
      spring(doorS, dt); spring(frzS, dt);
      door.style.transform = `rotateY(${doorS.a.toFixed(2)}deg)`;
      freezer.style.transform = `rotateY(${frzS.a.toFixed(2)}deg)`;
      const lit = clamp(-doorS.a / 40, 0, 1);
      lamp.style.opacity = lit.toFixed(2);
      spill.style.opacity = (lit * 0.9).toFixed(2);
      fin.style.visibility = frzS.a < -0.5 ? 'visible' : 'hidden';
      // the thunk: the whole fridge jolts when a door hits home
      if (wasClosing && doorS.to === 0 && frzS.to === 0 && doorS.a > -1.5 && frzS.a > -1.5) {
        wasClosing = false;
        if (!still.matches) anim(fridge, [{ transform: 'none' }, { transform: 'translateX(-0.4%) rotate(-0.2deg)' }, { transform: 'translateX(0.3%)' }, { transform: 'none' }], { duration: 260, fill: 'none' });
      }
      // camera
      const k = still.matches ? 1 : 1 - Math.exp(-dt * 2.4);
      camS.s += (camS.ts - camS.s) * k; camS.x += (camS.tx - camS.x) * k; camS.y += (camS.ty - camS.y) * k;
      // settle exactly once close, so a resting camera stops forcing a redraw of the whole kitchen
      if (Math.abs(camS.ts - camS.s) < 0.003 && Math.abs(camS.tx - camS.x) < 0.6 && Math.abs(camS.ty - camS.y) < 0.6) { camS.s = camS.ts; camS.x = camS.tx; camS.y = camS.ty; }
      cam.style.transform = `translate(${camS.x.toFixed(1)}px, ${camS.y.toFixed(1)}px) scale(${camS.s.toFixed(4)})`;
      moveHand(dt);
      if (Math.floor(t) !== Math.floor(t - dt) && Math.floor(t) % 30 === 0) tickClock();
      for (const it of items) {
        it.lift = Math.min(1, it.lift + dt * 1.4);
        it.spin = Math.max(0, it.spin - dt * 2.2);
        it.kick = Math.max(0, (it.kick || 0) - dt * 4);
        const ease = 1 - Math.pow(1 - it.lift, 3);
        const bob = Math.sin(t * 1.6 + it.phase) * 6 * ease;
        // a lit word wobbles and pops toward you; it never turns far enough to read backwards
        const yaw = Math.sin(t * 0.9 + it.phase) * 10 + Math.sin(it.spin * Math.PI * 3) * it.spin * 22;
        const roll = Math.sin(t * 0.7 + it.phase * 2) * 5 * ease;
        const z = it.lit ? 16 + (it.kick || 0) * 14 : 0;
        const sc = 1 + (it.spin > 0 ? Math.sin(it.spin * Math.PI) * 0.08 : 0);
        it.e.style.transform = `translate3d(0, ${(-ease * 14 + bob).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${yaw.toFixed(1)}deg) rotateZ(${roll.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        const sh = it.e.firstChild;
        if (sh) sh.style.opacity = (0.9 - ease * 0.5).toFixed(2);
      }
    },
    onTrack: cover,
    onReset() {
      txt?.remove(); txt = null; lyr = null;
      items.forEach((it) => it.e.remove()); items = [];
      drawing?.remove(); take?.remove(); tub?.remove(); leftover?.remove(); drawing = take = tub = leftover = null;
      listItems.forEach((x) => x.remove()); listItems = [];
      timers = []; handJob = null;
      setDrawer(false); setEggs(null); setOpen(false); setFreezer(false); look(null);
    },
    destroy() { seq.cancel(); ro.disconnect(); timers = []; handJob?.done(); handJob = null; },
  };
}
