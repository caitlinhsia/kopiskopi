// Fridge Magnets: a fridge in the kitchen at night, and everything stuck to
// it. The camera moves round the fridge from line to line:
//   the door: each word a magnet snapping on (word tiles, plastic alphabet,
//     label-maker tape, black poetry tiles), a different patch every line
//   the shopping list on the freezer: the line added as an item, older
//     items ticked and crossed off
//   a kid's crayon drawing held on with a magnet, the line written across it
//   the takeaway menu: the line as tonight's order, circled in pen
//   the freezer: it swings open on frost, the line on the ice-cream tub
//   the leftovers: the fridge opens and a hand pulls out the tub with the
//     line on its masking tape
// A hand reaches in to pull old drawings and menus off and to open the
// doors. When the chorus lands the main door swings open: the light flicks
// on, cold air spills out and the food floats up off the shelves, each thing
// with a word of the line on its label, spinning as its word is sung. When
// the chorus is over the door thunks shut. Door moves, the camera and the
// hand all run on the song clock, so pausing freezes them.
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
const FOOD = {
  milk:   { fam: "'Bebas Neue', sans-serif", w: 1.25, h: 2.2, min: 3, max: 5 },
  juice:  { fam: "'Bebas Neue', sans-serif", w: 1.25, h: 2.1, min: 3, max: 5 },
  jar:    { fam: "'Caveat', cursive", w: 1.15, h: 1.5, min: 2 },
  can:    { fam: "'Archivo Black', 'Inter Tight', sans-serif", w: 1.0, h: 1.75, min: 1, max: 4 },
  bottle: { fam: "'Playfair Display', serif", w: 0.95, h: 2.4, min: 2, max: 4 },
  // new things on the shelves, so every chorus doesn't pull out the same cans
  egg:     { fam: "'Gochi Hand', cursive", w: 1.25, h: 1.75, max: 5, s: 1.1 },
  yogurt:  { fam: "'Fredoka', sans-serif", w: 1.3, h: 1.35, max: 6 },
  takeout: { fam: "'Alfa Slab One', serif", w: 1.35, h: 1.6, min: 3, s: 0.86 },
  orange:  { fam: "'Oswald', sans-serif", w: 1.55, h: 1.55, max: 5, s: 1 },
  butter:  { fam: "'Playfair Display', serif", w: 1.6, h: 0.95, min: 3 },
};
// each chorus takes one shelf's worth of things, never the same set twice running
const SHELF_SETS = [['milk', 'juice', 'can', 'jar', 'bottle'], ['egg', 'orange', 'egg'], ['yogurt', 'butter', 'jar'], ['takeout', 'bottle', 'can'], ['egg', 'yogurt', 'orange', 'butter'], ['takeout', 'milk', 'orange']];
const SHOPS = [['GOLDEN WOK', '6123 8888'], ['LUCKY STAR', '6789 2020'], ['NONNA’S PIZZA', '6222 1010'], ['MR. KATSU', '6550 7171']];
const DISHES = ['Hor Fun', 'Char Siew Rice', 'Mee Goreng', 'Spring Rolls (4)', 'Laksa', 'Sweet & Sour Pork', 'Fried Rice', 'Wonton Soup', 'Kung Pao Chicken', 'Chilli Crab', 'Egg Tart (2)'];
const TUBS = [['#ffd6e0', '#c2185b', 'STRAWBERRY'], ['#d9f2e6', '#1b7a4c', 'MINT CHOC CHIP'], ['#fff1c9', '#7a5200', 'VANILLA BEAN'], ['#e3dcff', '#5b3fc4', 'UBE SWIRL'], ['#f6e0cf', '#7a3b12', 'COOKIE DOUGH']];

const HAND = `<svg viewBox="0 0 100 190" aria-hidden="true">
  <g fill="#c58c6a"><rect x="14" y="4" width="15" height="62" rx="7.5"/><rect x="31" y="0" width="15" height="66" rx="7.5"/><rect x="48" y="2" width="15" height="64" rx="7.5"/><rect x="65" y="10" width="14" height="56" rx="7"/>
  <path d="M80 70 Q98 52 96 42 Q90 36 82 44 L72 60 Z"/><rect x="12" y="44" width="70" height="78" rx="24"/></g>
  <g fill="#a8724f" opacity=".55"><rect x="14" y="40" width="65" height="6" rx="3"/></g>
  <rect x="8" y="112" width="80" height="78" rx="8" fill="#2f4a6b"/><path d="M8 122 H88 M8 132 H88" stroke="#3c5c84" stroke-width="4"/></svg>`;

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
  background: radial-gradient(ellipse 70% 40% at 50% 0%, #ffffff, #e6f1f7 50%, #c5d8e2), #dfe9ee;
  box-shadow: inset 0 0 0 calc(var(--fw) * .012) #e9eef0, inset 0 20px 50px rgba(60,90,110,.35), inset 0 -30px 40px rgba(40,60,80,.25); }
.sc-magnets .inside::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 8%; background: linear-gradient(#fff, rgba(255,255,255,0)); }
.sc-magnets .lamp { position: absolute; left: 50%; top: 2%; width: 22%; height: 3%; translate: -50% 0; border-radius: 99px; background: #fffbe8; box-shadow: 0 0 30px 10px rgba(255,250,220,.7); opacity: 0; }
.sc-magnets .shelf { position: absolute; left: 0; right: 0; height: 1.6%; background: linear-gradient(rgba(255,255,255,.8), rgba(170,205,220,.6)); box-shadow: 0 10px 18px -6px rgba(40,70,90,.45); }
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
.sc-magnets .left::before { content: ''; position: absolute; left: -3%; right: -3%; top: -10%; height: 16%; border-radius: 6px; background: var(--lid, #e84a4a); }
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
.sc-magnets .txt.poetry .lw.hero:not(.wait), .sc-magnets .txt.dymo .lw.hero:not(.wait) { color: #fff; }
.sc-magnets .txt.poetry .lw { padding: .12em .34em .16em; margin-bottom: .3em; color: #f4f1ea; background: linear-gradient(#262626, #111); box-shadow: 0 .05em 0 #000, 0 .14em .22em rgba(0,0,0,.35); }
.sc-magnets .txt.dymo .lw { padding: .16em .4em; margin-bottom: .34em; color: #fff; letter-spacing: .08em; background: var(--tape, #c4161c); border-radius: .08em;
  text-shadow: 0 -1px 0 rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.35); box-shadow: 0 .06em .14em rgba(0,0,0,.35), inset 0 .05em 0 rgba(255,255,255,.25); }
.sc-magnets .txt.toy .lw { padding: 0 .05em; letter-spacing: .02em; }
.sc-magnets .txt.toy .lw b { display: inline-block; font-weight: 700; color: var(--c); rotate: var(--lr, 0deg);
  text-shadow: 0 .045em 0 color-mix(in srgb, var(--c) 55%, #000), 0 .12em .14em rgba(0,0,0,.3); }
.sc-magnets .crayon { --ghost: .42; }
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
.sc-magnets .take .lw.hero:not(.wait) { scale: 1; color: #c4161c; }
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
function crayonArt() {
  const c = () => pick(['#e63a2e', '#f5b400', '#1f7ae0', '#22a356', '#9b3fd1', '#ff7a1a', '#ff5fa2']);
  const sw = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const bits = [`<path d="M0 92 Q25 86 50 91 T100 89" stroke="#22a356" stroke-width="3.5" ${sw}/>`];
  const sx = rand(10, 22), sy = rand(62, 70);
  bits.push(`<circle cx="${sx}" cy="${sy}" r="7" stroke="#f5b400" stroke-width="2.5" ${sw}/>` + Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.28; return `<path d="M${sx + Math.cos(a) * 10} ${sy + Math.sin(a) * 10} L${sx + Math.cos(a) * 14} ${sy + Math.sin(a) * 14}" stroke="#f5b400" stroke-width="2" ${sw}/>`; }).join(''));
  const kind = pick(['house', 'rainbow', 'people', 'cat']);
  if (kind === 'house') bits.push(`<path d="M52 90 V72 H76 V90 M49 74 L64 60 L79 74" stroke="${c()}" stroke-width="2.6" ${sw}/><path d="M60 90 V81 H66 V90" stroke="${c()}" stroke-width="2.2" ${sw}/>`);
  if (kind === 'rainbow') ['#e63a2e', '#f5b400', '#22a356', '#1f7ae0'].forEach((col, i) => bits.push(`<path d="M${44 + i * 3} 90 A${22 - i * 3} ${20 - i * 3} 0 0 1 ${88 - i * 3} 90" stroke="${col}" stroke-width="2.4" ${sw}/>`));
  if (kind === 'people') [52, 66, 80].forEach((x, i) => bits.push(`<circle cx="${x}" cy="${70 + (i === 1 ? 3 : 0)}" r="3.5" stroke="${c()}" stroke-width="2" ${sw}/><path d="M${x} ${74 + (i === 1 ? 3 : 0)} V84 M${x - 4} 78 H${x + 4} M${x} 84 L${x - 3} 90 M${x} 84 L${x + 3} 90" stroke="${c()}" stroke-width="2" ${sw}/>`));
  if (kind === 'cat') bits.push(`<path d="M56 90 Q54 76 64 74 Q74 76 72 90 Z M58 76 L57 68 L62 73 M70 76 L71 68 L66 73 M72 86 Q84 84 80 74" stroke="${c()}" stroke-width="2.4" ${sw}/>`);
  bits.push(`<path d="M86 90 V80 M86 78 m-3 0 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0" stroke="${c()}" stroke-width="2" ${sw}/>`);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${bits.join('')}</svg>`;
}


// a paper treatment adds borders, padding and scraps the first fit didn't
// measure: shrink again until the dressed words sit inside their box
function refit(box) {
  box.classList.add('kk-fitting');
  let s = parseFloat(getComputedStyle(box).fontSize) || 16;
  for (let i = 0; i < 18 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && s > 9; i++) { s *= 0.92; box.style.fontSize = s + 'px'; }
  box.classList.remove('kk-fitting');
}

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
  const fin = el('div', 'fin', fridge);
  el('div', 'tray', fin); el('div', 'peas', fin);
  const freezer = el('div', 'freezer', fridge);
  const fface = el('div', 'face', freezer);
  el('div', 'handle', fface);
  const door = el('div', 'door', fridge);
  const face = el('div', 'face', door);
  // the doors are cut from coloured card: a scissor-cut edge with the white core showing
  tear(fface, 'trbl', 0.5); tear(face, 'trbl', 0.5);
  // tape and a torn photocopy of a recipe holding up the cover and the list
  const recipe = el('div', 'recipe', face);
  tear(recipe, 'trbl', 2);
  el('b', null, recipe, pick(['NAN’S CURRY', 'KAYA TOAST', 'LAKSA', 'PANCAKES']));
  for (let i = 0; i < 3; i++) el('i', null, recipe);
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
  let untilPeek = randi(6, 9);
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
    const wPct = rand(66, 86), hPct = rand(34, 50);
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
    if (said >= 0) lyr.light(said);
    // right up on the words themselves (their own box, not the space set aside for them)
    {
      const rs = lyr.spans.map((sp) => rectOf(sp));
      const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
      const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
      look(rs.length ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : rectOf(txt), 0.16, 2.8);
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

  /* ---------- a kid's drawing ---------- */
  async function onDrawing(l, alive) {
    const fam = pick(CRAYON);
    await fontIn(fam.split(',')[0].replace(/'/g, ''), 400);
    if (!alive()) return;
    // the old drawing gets pulled off while the new one goes up, so the door is never empty
    if (drawing) { const old = drawing; drawing = null; reach(rectOf(old), { drag: old }); }
    const p = el('div', 'paper drawing', face);
    const w = rand(54, 66), h = rand(36, 44);
    Object.assign(p.style, { width: w + '%', height: h + '%', left: rand(6, 94 - w - 8) + '%', top: rand(12, 92 - h - 4) + '%', rotate: rand(-6, 6).toFixed(1) + 'deg' });
    p.innerHTML = crayonArt();
    el('i', 'pin ' + pick(['', 'red', 'blue']), p);
    const lbl = el('div', 'lbl crayon', p);
    el('div', 'sig', p, pick(['by Mia, 6', 'Ethan', 'love Zoe xx', 'by Lila', 'Jun Jie']));
    drawing = p;
    lyr = lyric(lbl, l, { entrance: 'pop', family: fam, weight: 400, lineHeight: 1.1, maxSize: 110, gap: 0.28, fill: 0.94 });
    lyr.spans.forEach((s) => s.style.setProperty('--c', pick(['#d42a1f', '#1f5fc4', '#178244', '#7f2fb3', '#c4410a'])));
    if (said >= 0) lyr.light(said);
    if (!still.matches) anim(p, [{ transform: 'translateZ(40px) scale(1.12)', opacity: 0 }, { transform: 'translateZ(2px) scale(1)', opacity: 1, offset: 0.6 }, { transform: 'translateZ(2px) scale(1.02)' }, { transform: 'translateZ(2px) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'none' });
    look(rectOf(p), 0.16, 2.2);
  }

  /* ---------- the takeaway menu ---------- */
  async function onTake(l, alive) {
    await Promise.all([fontIn('Alfa Slab One', 400), fontIn('Oswald', 500)]);
    if (!alive()) return;
    if (take) { const old = take; take = null; reach(rectOf(old), { drag: old }); }
    const p = el('div', 'paper take', face);
    const w = rand(62, 74), h = rand(48, 56);
    Object.assign(p.style, { width: w + '%', height: h + '%', left: rand(5, 95 - w - 6) + '%', top: rand(8, 92 - h - 4) + '%', rotate: rand(-4, 4).toFixed(1) + 'deg' });
    const [shop, tel] = pick(SHOPS);
    const hd = el('header', null, p, shop);
    el('small', null, hd, `FREE DELIVERY · ${tel}`);
    const rows = el('div', 'rows', p);
    [...DISHES].sort(() => Math.random() - 0.5).slice(0, 3).forEach((d, i) => { const r = el('div', null, rows, `${randi(10, 40)}. ${d}`); el('b', null, r, '$' + (rand(4.5, 14).toFixed(2))); r.style.order = i; });
    const order = el('div', 'order', p);
    el('em', null, order, `NO. ${randi(41, 88)} · TONIGHT`);
    const ring = el('div', null, order);
    ring.innerHTML = '<svg class="ring" viewBox="0 0 100 40" preserveAspectRatio="none"><path pathLength="400" d="M8 20 C6 6 40 2 60 4 C86 6 98 12 96 22 C94 34 60 39 36 37 C14 35 4 28 10 14"/></svg>';
    const box = el('div', null, order);
    Object.assign(box.style, { position: 'absolute', inset: '0 3%', display: 'flex', flexWrap: 'wrap', alignContent: 'center' });
    take = p;
    lyr = lyric(box, l, { entrance: 'slide', family: pick(["'Alfa Slab One', serif", "'Oswald', sans-serif"]), weight: 500, lineHeight: 1.15, maxSize: 90, gap: 0.34, fill: 0.86, upper: chance(0.4) });
    if (said >= 0) lyr.light(said);
    const path = ring.querySelector('path');
    if (still.matches) path.style.strokeDashoffset = 0;
    else anim(path, [{ strokeDashoffset: 400 }, { strokeDashoffset: 0 }], { duration: 900, delay: 500, easing: 'ease-in-out' });
    look(rectOf(p), 0.12, 2.2);
  }

  /* ---------- the freezer ---------- */
  async function onFreezer(l, alive) {
    const fam = pick(["'Pacifico', cursive", "'Fredoka', sans-serif", "'Gloria Hallelujah', cursive"]);
    await fontIn(fam.split(',')[0].replace(/'/g, ''), fam.includes('Fredoka') ? 700 : 400);
    if (!alive()) return;
    look(rectOf(freezer), 0.06, 2.2);
    // the door swings open at once: the line can't wait for a hand to find the handle
    setFreezer(true);
    tub?.remove();
    const [bg, ink, flavour] = pick(TUBS);
    tub = el('div', 'tub', fin);
    tub.style.setProperty('--tub', bg); tub.style.setProperty('--tubink', ink);
    el('small', null, tub, flavour);
    const lbl = el('div', 'lbl', tub);
    lyr = lyric(lbl, l, { entrance: 'rise', family: fam, weight: fam.includes('Fredoka') ? 700 : 400, lineHeight: 1.18, maxSize: 70, gap: 0.24, fill: 0.95, hero: false });
    if (said >= 0) lyr.light(said);
    // then close in on the tub itself: the freezer alone is too wide to read the label from
    look(rectOf(tub), 0.14, 2.8);
  }

  /* ---------- the leftovers ---------- */
  async function onLeftovers(l, alive) {
    await fontIn('Permanent Marker', 400);
    if (!alive()) return;
    look(rectOf(inside), 0.04, 1.6);
    if (!isOpen()) setOpen(true);
    leftover?.remove();
    const tb = el('div', 'left', inside);
    tb.style.top = pick([12, 41]) + '%';
    tb.style.setProperty('--lid', pick(['#e84a4a', '#3a7bd5', '#2f9a4a', '#f5b400']));
    tb.style.setProperty('--food', pick(['#d88a3a', '#c4422a', '#e8c25a', '#7aa84a']));
    const tape = el('div', 'tape', tb);
    leftover = tb;
    lyr = lyric(tape, l, { entrance: false, family: "'Permanent Marker', cursive", weight: 400, lineHeight: 1.22, maxSize: 70, gap: 0.24, fill: 0.92, upper: chance(0.5), hero: false });
    if (said >= 0) lyr.light(said);
    // then in close on the tub with the line on its tape, not the whole empty shelf
    look(rectOf(tb), 0.16, 2.6);
    if (!still.matches) {
      // the hand pulls the tub forward off the shelf
      later(0.5, () => leftover === tb && alive() && reach(rectOf(tb), { hold: 0.2, onGrab: () => anim(tb, [{ scale: '1' }, { scale: '1.22' }], { duration: 500, easing: 'cubic-bezier(.3,1.3,.5,1)' }) }));
    }
  }

  /* ---------- chorus: things floating in the fridge ---------- */
  let shelfSet = SHELF_SETS[0], setIdx = -1;
  function kindFor(word) {
    const n = word.length;
    const fits = (k) => { const f = FOOD[k]; return (f.min ? n >= f.min : true) && (f.max ? n <= f.max : true); };
    const ok = shelfSet.filter(fits);
    return pick(ok.length ? ok : Object.keys(FOOD).filter(fits));
  }
  function drop(it) {
    const e = it.e;
    anim(e, [{ opacity: 1 }, { opacity: 0, transform: `${e.style.transform} translateY(40%) scale(.8)` }], { duration: 150, easing: 'ease-in' }).finished.then(() => e.remove(), () => e.remove());
  }

  async function chorus(l, alive) {
    const words = l.words;
    const fams = [...new Set(Object.values(FOOD).map((f) => f.fam))];
    await Promise.all(fams.map((f) => fontIn(f, 700)));
    if (!alive()) return;
    leftover?.remove(); leftover = null;
    items.forEach((it) => drop(it));
    items = [];
    const IW = inside.clientWidth, IH = inside.clientHeight;
    const kinds = words.map(kindFor);
    const tallIn = IH > IW * 1.2;
    const shelves = tallIn ? [0.27, 0.5, 0.73, 0.96] : [0.33, 0.62, 0.95];
    const maxRows = shelves.length;
    const dims = (i, fs) => {
      const f = FOOD[kinds[i]];
      // some things carry small writing (an egg, an orange's sticker): the thing keeps its shape round the word
      const k = f.s || 1, lw = measure(words[i], `700 ${fs * k}px ${f.fam}`) + fs * k * 0.9;
      const iw = Math.max(lw * (f.s ? 1.25 : 1), fs * 1.7 * f.w);
      return { iw, ih: f.s ? iw * (f.h / f.w) : fs * f.h * 1.05 }; // an egg stays taller than wide, an orange round
    };
    let fs = IH * 0.13, rows;
    // a wide screen frames two shelves best, a tall one all of them
    const perRow = Math.max(2, Math.ceil(words.length / (W > H * 1.15 ? 2 : maxRows)));
    for (let tries = 0; tries < 40; tries++) {
      rows = [[]]; let x = 0;
      const pd = fs * 0.62; // room for each item to bob and pop without touching its neighbour
      words.forEach((w, i) => {
        const { iw } = dims(i, fs);
        // spread over the shelves rather than one long row of tiny jars the camera can't get close to
        const cur = rows[rows.length - 1];
        if ((x + iw > IW * 0.94 || cur.length >= perRow) && cur.length) { rows.push([]); x = 0; }
        rows[rows.length - 1].push({ i, iw });
        x += iw + pd;
      });
      const tallest = Math.max(...words.map((w, i) => dims(i, fs).ih));
      if (rows.length <= maxRows && tallest < IH * (tallIn ? 0.19 : 0.24)) break; // room above each item for its lid and its bob
      fs *= 0.94;
    }
    const pd = fs * 0.62; // room for each item to bob and pop without touching its neighbour
    rows.forEach((row, r) => {
      const total = row.reduce((a, b) => a + b.iw, 0) + pd * (row.length - 1);
      let x = (IW - total) / 2;
      const base = shelves[r];
      row.forEach(({ i, iw }) => {
        const k = kinds[i], f = FOOD[k];
        const { ih } = dims(i, fs);
        const e = el('div', 'item wait ' + k, float);
        e.style.width = iw + 'px';
        e.style.height = ih + 'px';
        e.style.left = x + 'px';
        e.style.top = base * IH - ih - IH * 0.012 + 'px';
        el('div', 'sh', e);
        const bd = el('div', 'bd', e);
        const kw = l.kw?.[i];
        const lab = el('span', 'lw' + (kw ? ` kw kw-${kw}` : ''), bd, words[i]);
        lab.style.font = `700 ${fs * (f.s || 1)}px/1 ${f.fam}`;
        items.push({ e, i, x, phase: rand(0, 6.28), spin: 0, lift: 0, lit: false, born: t });
        x += iw + pd;
      });
    });
    float.classList.add('kk-lyric');
    // frame the words themselves, not the whole fridge: an empty shelf is no use on screen
    if (items.length) {
      const rs = items.map((it) => rectOf(it.e));
      const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
      const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
      look({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, 0.1, 2.4);
    }
    if (said >= 0) for (let k = 0; k <= said; k++) light(k);
    if (!l.wordTimes?.length) words.forEach((_, k) => light(k));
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
    if (untilPeek <= 0) { untilPeek = randi(6, 9); return 'leftovers'; }
    const long = l.text.length > 46;
    if (lastMode === 'list' && !long && chance(0.4)) return 'list';
    const w = long ? { door: 3, take: 1.5, drawing: 1.2 } : { door: 3, list: 2, drawing: 2, take: 1.4, freezer: 1.3 };
    delete w[lastMode];
    const total = Object.values(w).reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (const [k, v] of Object.entries(w)) { r -= v; if (r <= 0) return k; }
    return 'door';
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) {
      setOpen(false); setFreezer(false);
      look(null);
      if (!still.matches) anim(fridge, [{ transform: 'none' }, { transform: 'translateX(-.3%)' }, { transform: 'translateX(.3%)' }, { transform: 'none' }], { duration: 240, iterations: 2, fill: 'none' });
      return;
    }
    untilPeek -= 1;
    lyr = null;
    // a new chorus picks how it plays: the food floating off the shelves (a different shelf each time),
    // big magnets across the door, the freezer's frost, or the leftovers tub
    // a new chorus: the last line here wasn't a chorus, or lines were skipped (At Home sends only choruses here)
    const freshChorus = l.isChorus && (!String(lastMode).startsWith('c') || l.index !== lastIdx + 1);
    lastIdx = l.index;
    if (freshChorus) {
      const opts = ['float', 'float', 'door', 'freezer', 'leftovers'].filter((m) => m !== chorusMode);
      chorusMode = pick(opts);
      if (chorusMode === 'float') { let k; do k = randi(0, SHELF_SETS.length - 1); while (k === setIdx && SHELF_SETS.length > 1); setIdx = k; shelfSet = SHELF_SETS[k]; }
    }
    if (l.isChorus && chorusMode !== 'float') {
      if (items.length) { items.forEach((it) => drop(it)); items = []; }
      lastMode = 'c-' + chorusMode;
      if (chorusMode !== 'leftovers') setOpen(false);
      if (chorusMode !== 'freezer') setFreezer(false);
      if (chorusMode !== 'door') clearTxt();
      if (chorusMode === 'door') await onDoor(l, alive);
      else if (chorusMode === 'freezer') await onFreezer(l, alive);
      else await onLeftovers(l, alive);
      return;
    }
    if (l.isChorus) {
      setFreezer(false);
      clearTxt();
      // close in on the shelves so the floating words read big
      look(rectOf(inside), 0.03, 2.2);
      if (!isOpen()) { setOpen(true); lamp.style.opacity = 1; }
      lastMode = 'chorus';
      await chorus(l, alive);
      return;
    }
    const mode = pickMode(l);
    lastMode = mode;
    if (mode !== 'leftovers') setOpen(false);
    // the chorus's floating food goes back on the shelf: nothing from the last line is left under this one
    if (items.length) { items.forEach((it) => drop(it)); items = []; }
    if (mode !== 'freezer') setFreezer(false);
    if (mode !== 'door') clearTxt();
    if (mode === 'door') await onDoor(l, alive);
    else if (mode === 'list') await onList(l, alive);
    else if (mode === 'drawing') await onDrawing(l, alive);
    else if (mode === 'take') await onTake(l, alive);
    else if (mode === 'freezer') await onFreezer(l, alive);
    else await onLeftovers(l, alive);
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
    onWord({ index }) { said = index; lyr?.light(index); if (isOpen()) for (let k = 0; k <= index; k++) light(k); },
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
      setOpen(false); setFreezer(false); look(null);
    },
    destroy() { seq.cancel(); ro.disconnect(); timers = []; handJob?.done(); handJob = null; },
  };
}
