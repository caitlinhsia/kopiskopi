// Corkboard: a detective's board, bigger than the screen. Each line is pinned
// somewhere new (a Post-it, an index card, a torn notebook page, a strip of
// masking tape, or written under a fresh instant photo that develops out of
// the milky grey as it's sung) in its own handwriting, and a red string runs
// from the last clue to the new one. Every few lines a photo goes up too (the
// song's cover or another of the artist's). The camera glides from clue to
// clue and pulls back at the gaps to show the whole web. When a chorus starts
// the flash goes off: the line lands on a big polaroid and a burst of shots is
// pinned round it at once, all strung to it; the rest of the chorus goes on
// hot-pink notes strung to each other.
// Around that: newspaper clippings with the line as the headline, evidence
// bags, typed index cards, a street map with pins, a magnifying glass that
// follows the words, the shadow of a hand pinning each clue up, a rubber
// stamp slammed on the last clue when the chorus hits, an overhead lamp
// that clicks on and off on its pull cord, and in the gaps the desk drawer
// slides open on the case files, one tab for every line so far.
import { el, css, anim, rand, pick, chance, clamp, sequencer, fontReady, lyric, useFonts, noise, songBits, songPlaces } from './lib.js';
import { coversFor, look, applyLook } from './art.js';
import { nextTreat, treatOpts, dress, tear } from './papertext.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const HANDS = [
  { fam: "'Permanent Marker', cursive", w: 400, lh: 1.05 },
  { fam: "'Caveat', cursive", w: 700, lh: 0.95 },
  { fam: "'Shadows Into Light', cursive", w: 400, lh: 1.05 },
  { fam: "'Kalam', cursive", w: 700, lh: 1.05 },
  { fam: "'Gochi Hand', cursive", w: 400, lh: 1.0 },
  { fam: "'Reenie Beanie', cursive", w: 400, lh: 0.85 },
  { fam: "'Rock Salt', cursive", w: 400, lh: 1.25 },
];
const COLORS = ['#ffe867', '#ffd36b', '#b8f0a0', '#9fdcff', '#ffb38a', '#e0c3ff'];
const PINS = ['#e2321f', '#1f6fe2', '#f2c21b', '#2aa65a', '#f4f4f4', '#222'];
const CHORUS = '#ff6fae';
const N = 360; // a Post-it, in board units
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('sticky', `
.sc-sticky { overflow: hidden; background: #2a1a0e; }
.sc-sticky .board { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; will-change: transform; }
.sc-sticky .cork { position: absolute; left: -3000px; top: -3000px; width: 6000px; height: 6000px; background:
  radial-gradient(circle at 20% 30%, rgba(0,0,0,.18) 1.2px, transparent 2.4px) 0 0 / 7px 9px,
  radial-gradient(circle at 70% 60%, rgba(255,240,210,.16) 1.2px, transparent 2.4px) 0 0 / 11px 8px,
  radial-gradient(circle at 40% 80%, rgba(70,35,10,.32) 2px, transparent 3px) 0 0 / 14px 16px,
  radial-gradient(ellipse 380px 260px at 30% 40%, rgba(60,30,8,.25), transparent),
  linear-gradient(135deg, #bd8d58, #9a6a38 60%, #8a5c2f); }
.sc-sticky .light { position: absolute; inset: -20%; pointer-events: none; background: radial-gradient(ellipse 50% 45% at var(--lx, 40%) var(--ly, 25%), rgba(255,230,180,.32), transparent 70%), radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,.62)); }
.sc-sticky .item { position: absolute; left: 0; top: 0; translate: -50% -50%; transform-origin: 50% 0; }
.sc-sticky .item .shade { position: absolute; inset: 0; border-radius: 2px; background: rgba(0,0,0,.2); box-shadow: 0 0 calc(var(--lift, 1) * 12px) calc(var(--lift, 1) * 2px) rgba(0,0,0,.3); translate: calc(var(--lift, 1) * 6px) calc(var(--lift, 1) * 16px); z-index: -1; transition: translate .5s; z-index: -2; }
.sc-sticky .note { display: flex; color: #1d1b2b; }
.sc-sticky .note .face { position: absolute; inset: 0; }
.sc-sticky .square .face { background: linear-gradient(172deg, color-mix(in srgb, var(--c) 90%, #fff) 0%, var(--c) 28%, color-mix(in srgb, var(--c) 86%, #000) 100%); clip-path: polygon(0 0, 100% 0, 100% 100%, 9% 100%, 0 91%); }
.sc-sticky .square .face::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 15%; background: linear-gradient(rgba(0,0,0,.08), transparent); }
.sc-sticky .square .face::after { content: ''; position: absolute; left: 0; bottom: 0; width: 9%; height: 9%; background: linear-gradient(45deg, transparent 50%, color-mix(in srgb, var(--c) 66%, #000) 50%, color-mix(in srgb, var(--c) 92%, #fff)); }
.sc-sticky .card .face { background: #fbfaf4 repeating-linear-gradient(transparent 0 34px, rgba(70,120,190,.35) 34px 36px) 0 64px / 100% calc(100% - 64px) no-repeat; }
.sc-sticky .card .face::before { content: ''; position: absolute; left: 0; right: 0; top: 58px; height: 2px; background: rgba(220,60,60,.55); }
.sc-sticky .torn .face { background: #f6f6f0 repeating-linear-gradient(transparent 0 38px, rgba(90,140,200,.3) 38px 40px) 0 30px / 100% 100% no-repeat;
  clip-path: polygon(0 3%, 4% 0, 8% 3%, 12% 0, 16% 2.5%, 20% 0, 24% 3%, 28% .5%, 32% 3%, 36% 0, 40% 2.5%, 44% 0, 48% 3%, 52% .5%, 56% 3%, 60% 0, 64% 2.5%, 68% 0, 72% 3%, 76% .5%, 80% 3%, 84% 0, 88% 2.5%, 92% 0, 96% 3%, 100% 0, 100% 100%, 0 100%); }
.sc-sticky .torn .face::after { content: ''; position: absolute; top: 0; bottom: 0; left: 13%; width: 2px; background: rgba(220,70,70,.45); }
.sc-sticky .tape .face { background: linear-gradient(90deg, rgba(0,0,0,.05), transparent 8%, transparent 92%, rgba(0,0,0,.05)), #e8dcb8;
  clip-path: polygon(1% 4%, 3% 0, 97% 2%, 100% 0, 99% 50%, 100% 96%, 97% 100%, 2% 98%, 0 100%, 1% 50%); opacity: .96; }
.sc-sticky .note .txt { position: relative; flex: 1; --ghost: 0; }
.sc-sticky .note .txt .lw:not(.wait) { animation: kk-ink .3s ease-out; }
@keyframes kk-ink { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 -10% 0 0); } }
.sc-sticky .pin { position: absolute; left: 50%; top: 22px; width: 34px; height: 34px; translate: -50% -50%; border-radius: 50%; z-index: 3;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--pc) 40%, #fff), var(--pc) 45%, color-mix(in srgb, var(--pc) 55%, #000)); box-shadow: 4px 10px 8px rgba(0,0,0,.45); }
.sc-sticky .pin::after { content: ''; position: absolute; left: 30%; top: 22%; width: 22%; height: 18%; border-radius: 50%; background: rgba(255,255,255,.75); filter: blur(1px); }
.sc-sticky .washi { position: absolute; top: -18px; left: 50%; width: 46%; height: 40px; translate: -50% 0; rotate: var(--wr, -3deg); z-index: 3;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.35) 0 10px, transparent 10px 20px), var(--wc, rgba(120,190,200,.75)); clip-path: polygon(0 8%, 4% 0, 8% 10%, 12% 0, 16% 8%, 100% 0, 96% 92%, 100% 100%, 0 100%, 4% 90%); }
.sc-sticky .photo { padding: 18px 18px 56px; }
.sc-sticky .photo::before { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(175deg, #fbf9f2, #ebe7da); }
.sc-sticky .photo .img { width: 100%; height: 100%; overflow: hidden; background: #222; }
.sc-sticky .photo img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; } /* faces sit high in a cover: crop from the top, not through the head */
.sc-sticky .photo .cap { position: absolute; left: 18px; right: 18px; bottom: 12px; font: 400 30px/1 'Permanent Marker', cursive; color: #2b2340; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-sticky .pol .face { background: linear-gradient(175deg, #fffef9, #ece8dc); box-shadow: inset 0 0 0 1px rgba(0,0,0,.08); }
.sc-sticky .pol.f-black .face { background: linear-gradient(175deg, #2a2a2a, #111); }
.sc-sticky .pol.f-cream .face { background: linear-gradient(175deg, #f7ecd2, #e6d4ab); }
.sc-sticky .pol .img { position: absolute; left: 6%; right: 6%; top: 5%; height: 60%; overflow: hidden; background: #1c1712; box-shadow: inset 0 0 0 1px rgba(0,0,0,.3); }
.sc-sticky .pol .img img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sc-sticky .milk { position: absolute; inset: 0; background: linear-gradient(160deg, #706858, #4e4a42); pointer-events: none; }
.sc-sticky .pol .gloss { position: absolute; inset: 0; background: linear-gradient(125deg, rgba(255,255,255,.22), transparent 35%, transparent 70%, rgba(255,255,255,.06)); pointer-events: none; }
.sc-sticky .note.pol .txt { position: absolute; left: 7%; right: 7%; top: 67%; bottom: 3%; flex: none; color: var(--ink, #1b2340); }
.sc-sticky .flash { position: absolute; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 5; }
.sc-sticky .file::before { content: ''; position: absolute; inset: 0; z-index: -1; background: #f3e2b5; }
.sc-sticky .file { padding: 26px 30px; font: 400 28px/1.45 'Courier Prime', monospace; color: #3a2e1e; }
.sc-sticky .file b { display: block; font: 700 18px/1 'Courier Prime', monospace; letter-spacing: .2em; color: #b3201c; border: 3px solid #b3201c; padding: 6px 10px; width: max-content; rotate: -4deg; margin-bottom: 14px; opacity: .85; }
.sc-sticky .strings { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; pointer-events: none; z-index: 0; } /* the string runs behind the cards: it never crosses the writing */
.sc-sticky .item.top { z-index: 1001 !important; --lift: 2.2; } /* the clue being sung stands off the cork: a longer, softer shadow */
.sc-sticky .item { transition: filter .8s, opacity .8s; }
.sc-sticky .item.far { filter: brightness(.82); }
.sc-sticky .item.farther { filter: brightness(.7); opacity: .9; }
.sc-sticky .item .kk-lyric { transition: opacity .7s; } .sc-sticky .item:not(.top) .kk-lyric { opacity: .26; } /* old cards stay pinned, but only the newest one's line reads */
.sc-sticky .note .txt { --hero: #a3121a; }
/* the highlighted word grows (bigger and bolder) after the fit: keep a clear space either side of it */
.sc-sticky .kk-lyric .lw.hero { padding: 0 .16em; }
.sc-sticky .strings path { fill: none; stroke-linecap: round; }
.sc-sticky .strings .s { stroke: #c4161c; stroke-width: 4; }
.sc-sticky .strings .sh { stroke: rgba(0,0,0,.18); stroke-width: 6; }
.sc-sticky .under { position: absolute; left: 7%; width: 80%; height: 5px; bottom: 9%; pointer-events: none; border-radius: 4px 6px 3px 5px; background: #1d1b2b; opacity: .88;
  transform-origin: 0 50%; transform: rotate(-1.6deg) scaleX(0); clip-path: polygon(0 20%, 100% 0, 100% 100%, 0 80%); }
.sc-sticky .under.go { transition: transform .5s ease-out; transform: rotate(-1.6deg) scaleX(1); }
.sc-sticky .clip .face { background: #ece6d4; clip-path: polygon(0 2%, 6% 0, 21% 1.5%, 38% 0, 55% 2%, 73% .5%, 100% 1.5%, 99% 30%, 100% 62%, 98.5% 100%, 70% 98.5%, 44% 100%, 18% 98%, 0 100%, 1.5% 66%, 0 33%);
  background-image: radial-gradient(rgba(0,0,0,.07) 1px, transparent 1.3px), linear-gradient(175deg, rgba(255,255,255,.35), transparent 40%, rgba(120,90,40,.12)); background-size: 4px 4px, 100% 100%; }
.sc-sticky .clip .mast { position: absolute; left: 6%; right: 6%; top: 5%; display: flex; justify-content: space-between; border-bottom: 3px double #2a2620; padding-bottom: 6px; font: 700 22px/1 'Old Standard TT', serif; letter-spacing: .12em; color: #2a2620; text-transform: uppercase; }
.sc-sticky .clip .cols { position: absolute; left: 6%; right: 6%; bottom: 6%; height: 24%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 5%;
  --bar: repeating-linear-gradient(transparent 0 7px, rgba(40,36,30,.42) 7px 10px, transparent 10px 15px); }
.sc-sticky .clip .cols p { margin: 0; overflow: hidden; font: 400 15px / 1.3 'Old Standard TT', Georgia, serif; color: #2a2620; text-align: justify; hyphens: auto; -webkit-mask: linear-gradient(#000 70%, transparent); mask: linear-gradient(#000 70%, transparent); }
.sc-sticky .clip .txt { position: absolute; left: 6%; right: 6%; top: 17%; bottom: 33%; flex: none; color: #16130f; --hero: #8e1111; }
.sc-sticky .gig .face { background: var(--gc, #e2372b); clip-path: polygon(0 1%, 100% 0, 99% 100%, 1% 99%); }
.sc-sticky .gig .art { position: absolute; left: 8%; right: 8%; top: 7%; height: 42%; background-size: cover; background-position: center; filter: grayscale(1) contrast(1.4); mix-blend-mode: multiply; opacity: .9; }
.sc-sticky .gig .art::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(0,0,0,.55) 30%, transparent 34%) 0 0 / 7px 7px; mix-blend-mode: multiply; }
.sc-sticky .gig .txt { position: absolute; left: 7%; right: 7%; top: 52%; bottom: 17%; flex: none; color: var(--gi, #fff4dc); --hero: #111; }
.sc-sticky .gig .foot { position: absolute; left: 7%; right: 7%; bottom: 5%; display: flex; justify-content: space-between; gap: 4%; border-top: 3px solid currentColor; padding-top: 8px; color: var(--gi, #fff4dc); font: 400 22px/1 'Bebas Neue', 'Oswald', sans-serif; letter-spacing: .06em; }
.sc-sticky .stub .face { background: #f3e9cf; border-radius: 6px; -webkit-mask: radial-gradient(circle at 72% 0, transparent 14px, #000 15px) 0 0 / 100% 51% no-repeat, radial-gradient(circle at 72% 100%, transparent 14px, #000 15px) 0 100% / 100% 51% no-repeat; mask: radial-gradient(circle at 72% 0, transparent 14px, #000 15px) 0 0 / 100% 51% no-repeat, radial-gradient(circle at 72% 100%, transparent 14px, #000 15px) 0 100% / 100% 51% no-repeat; }
.sc-sticky .stub .face::after { content: ''; position: absolute; left: 72%; top: 12%; bottom: 12%; border-left: 3px dashed rgba(60,40,20,.35); }
.sc-sticky .stub .band { position: absolute; left: 0; top: 0; bottom: 0; width: 5%; background: var(--gc, #2a64c8); border-radius: 6px 0 0 6px; }
.sc-sticky .stub .txt { position: absolute; left: 9%; right: 31%; top: 22%; bottom: 14%; flex: none; color: #1d1a14; --hero: var(--gc, #2a64c8); }
.sc-sticky .stub .kick { position: absolute; left: 9%; top: 7%; font: 400 20px/1 'Bebas Neue', 'Oswald', sans-serif; letter-spacing: .14em; color: var(--gc, #2a64c8); }
.sc-sticky .stub .side { position: absolute; right: 3%; top: 12%; bottom: 12%; width: 22%; display: flex; flex-direction: column; justify-content: space-between; align-items: center; font: 400 20px/1.1 'DM Mono', monospace; color: #3a2e1c; text-align: center; }
.sc-sticky .stub .side b { font: 400 54px/1 'Bebas Neue', 'Oswald', sans-serif; }
.sc-sticky .stub .side i { width: 80%; height: 34px; background: repeating-linear-gradient(90deg, #2a2216 0 2px, transparent 2px 4px, #2a2216 4px 7px, transparent 7px 9px); font-style: normal; }
.sc-sticky .bag .face { background: linear-gradient(115deg, rgba(255,255,255,.42), rgba(255,255,255,.08) 30%, rgba(255,255,255,.02) 60%, rgba(255,255,255,.3)), rgba(205,220,228,.32);
  border: 3px solid rgba(255,255,255,.45); border-radius: 6px; }
.sc-sticky .bag .pin { left: 12%; top: 34px; } /* the pin goes beside the EVIDENCE strip, not on it */
.sc-sticky .bag .zip { position: absolute; left: 0; right: 0; top: 0; height: 13%; background: repeating-linear-gradient(90deg, #c51d1d 0 46%, #f4efe6 46% 50%); border-bottom: 3px solid rgba(255,255,255,.6);
  display: grid; place-items: center; font: 400 26px/1 'Black Ops One', sans-serif; letter-spacing: .3em; color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.35); }
.sc-sticky .bag .label { position: absolute; left: 9%; right: 9%; top: 19%; bottom: 25%; background: #fbfaf6; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
.sc-sticky .bag .label b { position: absolute; left: 6%; right: 6%; top: 6%; display: flex; justify-content: space-between; font: 700 17px/1 'Special Elite', monospace; color: #7a1d1d; letter-spacing: .08em; border-bottom: 1.5px solid #c9c2b4; padding-bottom: 5px; }
.sc-sticky .bag .txt { position: absolute; left: 13%; right: 13%; top: 30%; bottom: 28%; flex: none; }
.sc-sticky .bag .tape2 { position: absolute; left: 22%; right: 22%; bottom: 6%; height: 14%; border-radius: 8px; background: linear-gradient(#2b2b2e, #141416); box-shadow: inset 0 0 0 3px #3a3a3f; }
.sc-sticky .bag .tape2::before, .sc-sticky .bag .tape2::after { content: ''; position: absolute; top: 25%; width: 16%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(#ddd 22%, #555 25%, #555 45%, #222 48%); }
.sc-sticky .bag .tape2::before { left: 24%; } .sc-sticky .bag .tape2::after { right: 24%; }
.sc-sticky .typed .face { background: #fbf7ea repeating-linear-gradient(transparent 0 34px, rgba(70,120,190,.28) 34px 36px) 0 64px / 100% calc(100% - 64px) no-repeat; }
.sc-sticky .typed .face::before { content: ''; position: absolute; left: 0; right: 0; top: 58px; height: 2px; background: rgba(220,60,60,.5); }
.sc-sticky .typed .no { position: absolute; right: 22px; top: 16px; font: 400 22px/1 'Special Elite', monospace; color: #8a2c22; }
.sc-sticky .map .face { background-color: #ebe5cf;
  background-image: linear-gradient(90deg, transparent 47%, #fffdf4 47% 53%, transparent 53%), linear-gradient(transparent 46%, #fffdf4 46% 54%, transparent 54%),
    repeating-linear-gradient(90deg, transparent 0 62px, rgba(255,253,244,.95) 62px 70px), repeating-linear-gradient(transparent 0 54px, rgba(255,253,244,.95) 54px 61px),
    repeating-linear-gradient(90deg, rgba(150,170,120,.25) 0 62px, transparent 62px 70px);
  box-shadow: inset 0 0 0 10px #f6f1df, inset 0 0 0 12px #6d6450; }
.sc-sticky .map svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sc-sticky .map .mt { position: absolute; left: 22px; bottom: 18px; padding: 6px 10px; background: #f6f1df; border: 2px solid #6d6450; font: 700 18px/1 'Special Elite', monospace; letter-spacing: .14em; color: #3a3326; }
.sc-sticky .map .mp { position: absolute; width: 18px; height: 18px; border-radius: 50%; translate: -50% -50%; background: radial-gradient(circle at 35% 30%, #fff8, var(--pc) 50%); box-shadow: 2px 5px 4px rgba(0,0,0,.4); }
.sc-sticky .stamp { position: absolute; right: 5%; top: 9%; padding: 6px 12px; border: 4px solid currentColor; border-radius: 6px; color: #b3201c; font: 400 34px/1 'Black Ops One', sans-serif; letter-spacing: .08em;
  mix-blend-mode: multiply; opacity: .82; rotate: var(--sr, -12deg); z-index: 4; pointer-events: none;
  -webkit-mask: radial-gradient(circle at 30% 40%, #000 60%, transparent 61%) 0 0 / 9px 9px, linear-gradient(#000, #000); -webkit-mask-composite: source-over; }
.sc-sticky .lens { position: absolute; left: 0; top: 0; width: 190px; height: 190px; translate: -50% -50%; border-radius: 50%; z-index: 1003; pointer-events: none; opacity: 0; transition: opacity .5s;
  box-shadow: 0 0 0 16px #1d1b1a, 0 0 0 19px #6b655c, 22px 46px 38px rgba(0,0,0,.45);  background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.4), rgba(255,255,255,0) 30%), radial-gradient(circle, transparent 62%, rgba(140,180,200,.22)); }
.sc-sticky .lens::after { content: ''; position: absolute; left: -2%; top: 92%; width: 46px; height: 170px; border-radius: 20px; background: linear-gradient(90deg, #2a1810, #6b3b22 45%, #2a1810); rotate: 40deg; transform-origin: 50% 0; box-shadow: 10px 30px 24px rgba(0,0,0,.4); }
.sc-sticky .lens.on { opacity: 1; }
.sc-sticky .hand { display: none !important; position: absolute; left: 0; top: 0; width: 330px; height: 420px; z-index: 1004; pointer-events: none; opacity: 0; filter: blur(14px); transform-origin: 30% 10%; }
.sc-sticky .hand path { fill: rgba(10,6,3,.42); }
.sc-sticky .dark { position: absolute; inset: 0; background: #07040a; opacity: 0; pointer-events: none; z-index: 4; }
.sc-sticky .cord { position: absolute; left: 95%; top: 0; width: 2px; height: 7%; /* at the edge, clear of faces and photos */ background: linear-gradient(#bbb, #777); z-index: 5; pointer-events: none; transform-origin: 50% 0; }
.sc-sticky .cord::after { content: ''; position: absolute; left: 50%; bottom: -14px; width: 12px; height: 18px; translate: -50% 0; border-radius: 40% 40% 50% 50%; background: radial-gradient(circle at 35% 30%, #f3e1a6, #a8812d); box-shadow: 2px 4px 5px rgba(0,0,0,.5); }
.sc-sticky .desk { position: absolute; left: 0; right: 0; bottom: 0; height: 40%; z-index: 6; pointer-events: none; translate: 0 115%; transition: translate .8s cubic-bezier(.3,.8,.2,1); }
.sc-sticky .desk.open { translate: 0 0; }
.sc-sticky .desk .top { position: absolute; left: -5%; right: -5%; top: 18%; height: 12%; background: linear-gradient(#5a3418, #3b200d); box-shadow: 0 -6px 18px rgba(0,0,0,.5); }
.sc-sticky .desk .front { position: absolute; left: -5%; right: -5%; top: 30%; bottom: 0; background: linear-gradient(90deg, rgba(0,0,0,.25), transparent 20%, transparent 80%, rgba(0,0,0,.25)), repeating-linear-gradient(90deg, #4a2a13 0 3px, #44260f 3px 9px); }
.sc-sticky .drawer { position: absolute; left: 50%; bottom: 4%; width: min(78%, 680px); height: 92%; translate: -50% 0; }
.sc-sticky .drawer .box { position: absolute; left: 4%; right: 4%; top: 0; bottom: 30%; background: linear-gradient(#1a0f07, #2a170a); box-shadow: inset 0 10px 18px rgba(0,0,0,.7); clip-path: inset(100% 0 0 0); transition: clip-path .7s .25s cubic-bezier(.3,.8,.2,1); }
.sc-sticky .desk.open .drawer .box { clip-path: inset(0 0 0 0); }
.sc-sticky .drawer .folder { position: absolute; left: 6%; right: 6%; height: 74%; bottom: 0; background: linear-gradient(#e9cf8f, #d6b56b); border-radius: 4px 4px 0 0; box-shadow: 0 -3px 8px rgba(0,0,0,.4); transition: translate .5s cubic-bezier(.3,.9,.3,1.2); }
.sc-sticky .drawer .folder i { position: absolute; top: -26px; height: 28px; padding: 0 12px; max-width: 46%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; background: inherit; border-radius: 6px 6px 0 0;
  font: 400 clamp(11px, 2vmin, 17px)/28px 'Special Elite', monospace; color: #3a2a12; font-style: normal; }
.sc-sticky .drawer .folder.up { translate: 0 -38%; }
.sc-sticky .drawer .face2 { position: absolute; left: 0; right: 0; bottom: 0; height: 32%; background: linear-gradient(#6b3d1d, #4b2a12); border-radius: 4px; box-shadow: 0 10px 24px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.12); }
.sc-sticky .drawer .face2::after { content: ''; position: absolute; left: 50%; top: 40%; width: 22%; height: 16%; translate: -50% 0; border-radius: 10px; background: linear-gradient(#f0d48a, #9c7424); box-shadow: 0 3px 4px rgba(0,0,0,.5); }
.sc-sticky .drawer .case { position: absolute; left: 50%; bottom: 8%; translate: -50% 0; font: 400 clamp(12px, 2.2vmin, 22px)/1 'Black Ops One', sans-serif; letter-spacing: .2em; color: rgba(255,240,210,.85); z-index: 2; white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .sc-sticky .desk, .sc-sticky .drawer .box, .sc-sticky .drawer .folder { transition: none; } }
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
const CUT = 'inset(0)'; // square-cut: real notes have straight edges
const TORN = 'polygon(0 2%, 6% 0, 13% 1.6%, 21% .2%, 30% 1.8%, 39% 0, 48% 1.4%, 57% .2%, 66% 1.8%, 75% 0, 84% 1.5%, 92% .3%, 100% 1.6%, 99% 100%, 1% 99%)';
const SH = 'drop-shadow(0 .5vmin .7vmin rgba(15,8,4,.32))';
css('sticky-paper', `
.sc-sticky .square .face { background: var(--c); background-image: ${PG}; clip-path: ${CUT}; }
.sc-sticky .square .face::before { background: rgba(0,0,0,.07); height: 13%; }
.sc-sticky .torn .face { clip-path: ${TORN}; }
.sc-sticky .card .face, .sc-sticky .typed .face { background-image: repeating-linear-gradient(transparent 0 34px, rgba(70,120,190,.3) 34px 36px), ${PG}; background-position: 0 64px, 0 0; background-size: 100% calc(100% - 64px), auto; background-repeat: no-repeat, repeat; }
.sc-sticky .tape .face { background: #e8dcb8; background-image: ${PG}; clip-path: polygon(0 6%, 3% 0, 100% 2%, 98% 50%, 100% 96%, 4% 100%, 0 94%, 2% 50%); }
.sc-sticky .photo::before { background: #f6f3ea; background-image: ${PG}; }
.sc-sticky .pol .face { background: #fbfaf4; background-image: ${PG}; }
.sc-sticky .pol.f-black .face { background: #1c1c1c; background-image: ${PG}; }
.sc-sticky .pol.f-cream .face { background: #efe2c2; background-image: ${PG}; }
.sc-sticky .bag .face { background: rgba(232,240,244,.55); background-image: ${PG}; }
.sc-sticky .bag .label { background-image: ${PG}; box-shadow: none; filter: ${SH}; clip-path: ${CUT}; }
.sc-sticky .bag .tape2 { background: #1d1d20; background-image: ${PG}; }
.sc-sticky .drawer .folder { background-color: #e0c27c; background-image: ${PG} !important; clip-path: polygon(0 4%, 30% 4%, 34% 0, 60% 0, 64% 4%, 100% 4%, 100% 100%, 0 100%); }
.sc-sticky .mtape { position: absolute; width: 34%; height: 13%; translate: -50% -50%; z-index: 4; background: rgba(238,228,196,.8); background-image: ${PG};
  clip-path: polygon(0 10%, 4% 0, 9% 12%, 14% 2%, 100% 0, 97% 30%, 100% 55%, 96% 80%, 100% 100%, 6% 96%, 0 100%, 3% 70%, 0 45%, 4% 25%); }
.sc-sticky .staple { position: absolute; z-index: 4; width: 9%; height: 1.1%; min-height: 3px; border-radius: 1px; background: #a8adb2; box-shadow: 0 1px 1px rgba(0,0,0,.45), inset 0 1px 0 #e4e7ea; }
.sc-sticky .note.square .face::after { display: none; }
.sc-sticky .note .txt.pt { --ghost: 0; } /* treated words wait scaled and offset for their entrance: shown faintly they'd overlap */
.sc-sticky .photo.duo .img img { filter: grayscale(1) contrast(1.5) brightness(1.08) !important; mix-blend-mode: multiply; }
.sc-sticky .photo.duo .img { background: var(--duo); }
.sc-sticky .photo.duo .img::after { content: ''; position: absolute; inset: 0; pointer-events: none; mix-blend-mode: multiply; opacity: .5;
  background: radial-gradient(circle, #000 0 30%, transparent 34%) 0 0 / 4px 4px; }
.sc-sticky .photo.duo .milk { display: none; }
`);


// a paper treatment adds borders, padding and scraps the first fit didn't
// measure: shrink again until the dressed words sit inside their box
function refit(box) {
  box.classList.add('kk-fitting');
  let s = parseFloat(getComputedStyle(box).fontSize) || 16;
  for (let i = 0; i < 18 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && s > 9; i++) { s *= 0.92; box.style.fontSize = s + 'px'; }
  box.classList.remove('kk-fitting');
}

export default function sticky(root, ctx) {
  root.classList.add('sc-sticky');
  const board = el('div', 'board', root);
  el('div', 'cork', board);
  const strings = document.createElementNS(SVGNS, 'svg');
  strings.setAttribute('class', 'strings');
  board.appendChild(strings);
  const light = el('div', 'light', root);
  const dark = el('div', 'dark', root);
  const cord = el('div', 'cord', root);
  const flash = el('div', 'flash', root);
  const desk = el('div', 'desk', root);
  el('div', 'top', desk); el('div', 'front', desk);
  const drawer = el('div', 'drawer', desk);
  const dbox = el('div', 'box', drawer);
  el('div', 'face2', drawer);
  const caseNo = el('div', 'case', drawer);
  useFonts('Shadows+Into+Light', 'Kalam:wght@700', 'Gochi+Hand', 'Reenie+Beanie', 'Homemade+Apple', 'Gloria+Hallelujah',
    'Special+Elite', 'Black+Ops+One', 'Playfair+Display:wght@900', 'Abril+Fatface', 'Oswald:wght@700', 'Old+Standard+TT:wght@400;700', 'Bebas+Neue', 'DM+Mono');
  // the magnifying glass and the shadow of the hand that pins things up
  const lens = el('div', 'lens', board);
  const hand = document.createElementNS(SVGNS, 'svg');
  hand.setAttribute('class', 'hand');
  hand.setAttribute('viewBox', '0 0 330 420');
  hand.innerHTML = '<path d="M96 40c10-16 30-14 34 6l14 112 8-128c2-22 34-22 36 0l6 128 18-112c4-20 34-16 32 6l-14 140 30-80c8-18 34-10 28 10l-36 150c-12 52-50 92-108 92-62 0-96-40-104-100L44 150c-4-22 24-30 34-10l22 58z"/>';
  board.appendChild(hand);
  const HEADS = [
    { fam: "'Playfair Display', serif", w: 900, lh: 1.0 },
    { fam: "'Abril Fatface', serif", w: 400, lh: 1.02 },
    { fam: "'Oswald', sans-serif", w: 700, lh: 1.0, upper: true },
  ];
  const TYPED = { fam: "'Special Elite', monospace", w: 400, lh: 1.15 };
  // mastheads, stamps and clipping copy come from the song, never stock newspaper filler
  const bits = () => songBits(ctx);
  const papers = () => { const b = bits(); return [`THE ${(b.words[0] || b.title).toUpperCase()} TIMES`, `${b.first.toUpperCase()} DAILY`, `THE ${b.album.toUpperCase().slice(0, 18)} POST`]; };
  const stamps = () => { const b = bits(); return ['CONFIRMED', 'SEEN', ...b.words.slice(0, 3).map((w) => w.toUpperCase() + '?')]; };

  const seq = sequencer();
  let items = [], cur = null, n = 0, z = 1, last = null, lastChorusItem = null, sinceCover = 0, covers = [], t = 0;
  let trip = null;
  let cam = { x: 0, y: 0, s: 1, r: 0 }, want = { x: 0, y: 0, zoom: 1, r: 0 }, said = -1, wide = 0, inChorus = false, burst = 0;
  let timers = [], map = null, lastKind = '', lastTreat = '', history = [], lensOn = false, lensAt = null, lensTo = null, kick = 0, cases = 0;
  // delays on the song's clock, so pausing holds them
  const later = (sec, fn) => timers.push({ at: t + (still.matches ? 0 : sec), fn });

  const view = () => ({ W: root.clientWidth || innerWidth, H: root.clientHeight || innerHeight });
  // how big a Post-it should look on this screen
  const baseScale = () => { const { W, H } = view(); return W < H ? (W * 0.66) / N : Math.min(W * 0.4, H * 0.52) / N; };

  /** Somewhere near the last clue, but clear of the recent ones. */
  function spot(w, h) {
    const from = last || { x: 0, y: 0 };
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < 18; i++) {
      const a = rand(0, Math.PI * 2), d = rand(0.75, 1.15) * Math.max(N, (w + h) / 2) * 1.05;
      const x = clamp(from.x + Math.cos(a) * d, -1700, 1700), y = clamp(from.y + Math.sin(a) * d * 0.8, -1500, 1500);
      let near = Infinity;
      for (const it of items.slice(-6)) near = Math.min(near, Math.hypot(it.x - x, (it.y - y) * 1.2) - (it.w + w) * 0.56);
      // overlapping a recent clue is heavily penalised: the new card has to sit clear
      const score = (near < 0 ? near * 4 : Math.min(near, 200)) - Math.hypot(x, y) * 0.08 + rand(0, 40);
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
    return best;
  }

  function pinEl(item, colour) {
    const p = el('div', 'pin', item);
    p.style.setProperty('--pc', colour || pick(PINS));
    return p;
  }

  /** A strip of masking tape across the top of an item. */
  function tape(node, x, y, rot) {
    const t = el('div', 'mtape', node);
    t.style.left = x + '%'; t.style.top = y + '%'; t.style.rotate = rot + 'deg';
    return t;
  }
  /** One or two staples through the corner. */
  function staple(node) {
    for (let i = 0, n = chance(0.5) ? 2 : 1; i < n; i++) {
      const s = el('div', 'staple', node);
      s.style.left = (pick([6, 82]) + i * 6) + '%'; s.style.top = rand(3, 7) + '%'; s.style.rotate = rand(-30, 30) + 'deg';
    }
  }

  /** Puts an element up on the board: it arrives lifted and is pressed flat. */
  function mount(node, w, h, { x, y, rot = rand(-6, 6), lift = true } = {}) {
    node.style.width = w + 'px'; node.style.height = h + 'px';
    node.style.left = x + 'px'; node.style.top = y + 'px';
    node.style.rotate = rot + 'deg';
    node.style.zIndex = String(++z);
    const shade = el('div', 'shade', node);
    node.prepend(shade);
    if (lift && !still.matches) {
      node.style.setProperty('--lift', '3');
      // slapped on, fluttered down from above, or slid in from the side and pressed
      const ins = [
        [{ transform: 'translateY(-40px) scale(1.12) rotate(-8deg)', opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }],
        [{ transform: 'translateY(-60vh) rotate(24deg)', opacity: 1 }, { transform: 'translate(3vw, -30vh) rotate(-14deg)', offset: 0.35 }, { transform: 'translate(-2vw, -8vh) rotate(9deg)', offset: 0.7 }, { transform: 'none' }],
        [{ transform: `translateX(${pick([-1, 1]) * 70}vw) rotate(${rand(-30, 30)}deg)` }, { transform: 'scale(1.05)', offset: 0.75 }, { transform: 'none' }],
        [{ transform: 'scale(2.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.02)', offset: 0.8 }, { transform: 'none' }],
      ];
      const k = Math.floor(rand(0, ins.length));
      anim(node, ins[k], { duration: [520, 1100, 640, 560][k], easing: k === 1 ? 'ease-in-out' : 'cubic-bezier(.3,.9,.3,1)' });
      later(0.06, () => node.style.setProperty('--lift', '1'));
      if (chance(0.6)) handPin(x, y - h / 2 + 22, rot);
    }
    const it = { el: node, x, y, w, h, pin: { x, y: y - h / 2 + 22 } };
    items.push(it);
    while (items.length > 16) { const o = items.shift(); o.el.remove(); o.strings?.forEach((s) => s.remove()); }
    return it;
  }

  /** A red string from one pin to another, sagging, drawn on. */
  function string(a, b) {
    if (!a || !b) return;
    const [x1, y1, x2, y2] = [a.pin.x, a.pin.y, b.pin.x, b.pin.y];
    const d = Math.hypot(x2 - x1, y2 - y1);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + d * 0.12;
    const dpath = `M${x1.toFixed(0)} ${y1.toFixed(0)} Q${mx.toFixed(0)} ${my.toFixed(0)} ${x2.toFixed(0)} ${y2.toFixed(0)}`;
    const made = ['sh', 's'].map((c) => {
      const p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('class', c);
      p.setAttribute('d', dpath);
      if (c === 'sh') p.setAttribute('transform', 'translate(8 18)');
      strings.appendChild(p);
      const L = p.getTotalLength();
      p.style.strokeDasharray = L;
      anim(p, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: still.matches ? 0 : 900, delay: 200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
      return p;
    });
    (b.strings ||= []).push(...made);
  }

  function photo(url, near) {
    const node = el('div', 'item photo', board);
    const w = N * 0.95, h = w + 38;
    const box = el('div', 'img', node);
    const img = el('img', null, box);
    img.alt = ''; img.src = url;
    applyLook(img, look({ mood: ctx.song?.mood, tilt: 2 }), { ms: 0 });
    develop(box, rand(1600, 3200));
    // some prints are photocopies: halftone, one ink on the paper
    if (chance(0.5)) { node.classList.add('duo'); box.style.setProperty('--duo', pick(['#ff2e88', '#14a3a0', '#1d3f8f', '#a3121a', '#e0a400'])); }
    if (chance(0.5)) el('div', 'cap', node, pick(['who?', '?!', ...bits().words.slice(0, 4).map((w) => w.toLowerCase() + '?'), bits().artist]).slice(0, 18));
    const pos = near || spot(w, h);
    const it = mount(node, w, h, { ...pos, rot: rand(-8, 8) });
    if (chance(0.5)) pinEl(node); else { const wt = el('div', 'washi', node); wt.style.setProperty('--wr', rand(-6, 6) + 'deg'); it.pin.y = it.y - h / 2; }
    return it;
  }

  /** The milky grey of a fresh instant photo, clearing. */
  function develop(box, ms) {
    const milk = el('div', 'milk', box);
    anim(milk, [{ opacity: 1 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }], { duration: still.matches ? 1 : ms, easing: 'ease-out', fill: 'forwards' });
  }

  function popFlash(k = 0.4) {
    if (still.matches) return;
    anim(flash, [{ opacity: k }, { opacity: 0 }], { duration: 300, easing: 'ease-out' });
  }

  /** A burst of shots pinned round a clue at once, each strung to it. */
  const prints = () => items.some((x) => x.el.classList.contains('photo')); // a cover print already on the board
  function photoBurst(around) {
    // one cover means one print: a burst of the same picture three times reads as a glitch, not a clue
    const n = covers.length < 2 ? (prints() ? 0 : 1) : Math.min(3, covers.length + 1);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.4, 0.4) - Math.PI / 2;
      const d = (around.w + N) * 0.62;
      const pos = { x: around.x + Math.cos(a) * d * 1.15, y: around.y + Math.sin(a) * d * 0.9 };
      later(0.14 * i, () => {
        if (!items.includes(around)) return;
        const p = photo(pick(covers), pos);
        p.el.classList.remove('top');
        string(around, p);
      });
    }
  }


  /** The shadow of a hand coming in to press a pin, then gone. */
  function handPin(x, y, rot) {
    const from = pick([[1, 1], [-1, 1], [1, -0.4]]);
    const fx = x + from[0] * 900, fy = y + from[1] * 900;
    const tx = x - 60 + 30, ty = y - 20;
    anim(hand, [
      { opacity: 0, transform: `translate(${fx}px, ${fy}px) rotate(${from[0] * 30}deg)` },
      { opacity: 1, transform: `translate(${tx}px, ${ty}px) rotate(${rot * 0.5}deg) scale(1.05)`, offset: 0.42 },
      { opacity: 1, transform: `translate(${tx + 6}px, ${ty + 10}px) rotate(${rot * 0.5}deg) scale(.98)`, offset: 0.56 },
      { opacity: 0, transform: `translate(${fx * 0.4 + x * 0.6}px, ${fy * 0.4 + y * 0.6}px) rotate(${from[0] * 18}deg)` },
    ], { duration: 1050, easing: 'cubic-bezier(.4,0,.2,1)' });
  }

  /** A street map pinned up with the case: a river, the streets, a few pins and a red ring. */
  function streetMap(at) {
    const node = el('div', 'item note map', board);
    el('div', 'face', node);
    const sv = document.createElementNS(SVGNS, 'svg');
    sv.setAttribute('viewBox', '0 0 100 70');
    sv.setAttribute('preserveAspectRatio', 'none');
    const ry = rand(20, 50);
    sv.innerHTML = `<path d="M-2 ${ry} C 20 ${ry - 14}, 40 ${ry + 18}, 60 ${ry + 2} S 90 ${ry - 10}, 102 ${ry + 6}" fill="none" stroke="#8fb6c9" stroke-width="5" />
      <path d="M8 62 L 92 8" fill="none" stroke="#f3c55a" stroke-width="2.2" />
      <ellipse cx="${rand(30, 70)}" cy="${rand(18, 50)}" rx="11" ry="8" fill="none" stroke="#c4161c" stroke-width="1.4" stroke-dasharray="3 1.4" />`;
    node.appendChild(sv);
    for (let i = 0; i < 4; i++) { const mp = el('div', 'mp', node); mp.style.setProperty('--pc', pick(PINS)); Object.assign(mp.style, { left: rand(12, 88) + '%', top: rand(14, 80) + '%' }); }
    el('div', 'mt', node, pick(songPlaces(ctx, [bits().title], 'street').slice(0, 6)).toUpperCase());
    const it = mount(node, N * 1.7, N * 1.15, { ...at, rot: rand(-3, 3), lift: false });
    pinEl(node, '#1f6fe2');
    return it;
  }

  /** The rubber stamp comes down hard on a clue. */
  function stamp(it) {
    if (!it || !it.el.isConnected || it.el.querySelector('.stamp')) return;
    const s = el('div', 'stamp', it.el, pick(stamps()));
    s.style.setProperty('--sr', rand(-20, -6) + 'deg');
    if (pick([0, 1])) s.style.color = '#1d3f8f';
    anim(s, [{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.94)', opacity: 0.9, offset: 0.7 }, { transform: 'scale(1)', opacity: 0.82 }], { duration: still.matches ? 1 : 260, easing: 'cubic-bezier(.5,0,.8,.6)' });
    kick = 0.25;
  }

  /** The overhead lamp's pull cord: a tug and a click. */
  function tug() { if (!still.matches) anim(cord, [{ transform: 'none' }, { transform: 'translateY(18px) rotate(2deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }
  function lampOn() {
    tug();
    if (still.matches) { dark.style.opacity = 0; return; }
    anim(dark, [{ opacity: 0.86 }, { opacity: 0.3, offset: 0.15 }, { opacity: 0.8, offset: 0.25 }, { opacity: 0.1, offset: 0.4 }, { opacity: 0.5, offset: 0.48 }, { opacity: 0 }], { duration: 900, delay: 180, easing: 'linear', fill: 'backwards' });
    dark.style.opacity = 0;
  }
  function lampLow() { tug(); dark.style.transition = 'opacity .25s'; dark.style.opacity = 0.42; }

  /** In the gaps: the desk drawer slides open on the case files, a tab for every line so far. */
  function openDrawer() {
    dbox.textContent = '';
    const tabs = history.slice(-6);
    if (!tabs.length) tabs.push(ctx.track?.name || 'case file');
    tabs.forEach((txt, i) => {
      const f = el('div', 'folder', dbox);
      f.style.bottom = -i * 2 + '%';
      f.style.zIndex = String(i);
      f.style.filter = `brightness(${0.78 + (i / tabs.length) * 0.24})`;
      f.style.background = pick(['linear-gradient(#e9cf8f, #d6b56b)', 'linear-gradient(#e9cf8f, #d6b56b)', 'linear-gradient(#c9a77a, #a9845a)', 'linear-gradient(#d98c7a, #b9634f)', 'linear-gradient(#8fb0c9, #6b8fab)']);
      f.style.height = 74 - i * 7 + '%';
      const tab = el('i', null, f, txt);
      tab.style.left = ((i * 17) % 54) + 2 + '%';
    });
    caseNo.textContent = `CASE NO. ${String(++cases).padStart(3, '0')}`;
    desk.classList.add('open');
    const folders = [...dbox.children];
    // a file is pulled up from among the others, so the ones in front still show their tabs
    const up = folders.length > 1 ? folders[Math.floor(rand(0, folders.length - 1))] : folders[0];
    later(1.1, () => { if (desk.classList.contains('open')) up?.classList.add('up'); });
  }
  function closeDrawer() { desk.classList.remove('open'); dbox.querySelectorAll('.up').forEach((f) => f.classList.remove('up')); }

  /** Where a word is, in board units (inverting the camera). */
  function boardPoint(r) {
    const rr = root.getBoundingClientRect(), { W, H } = view();
    const px = r.left - rr.left + r.width / 2 - W / 2, py = r.top - rr.top + r.height / 2 - H / 2;
    const a = (-cam.r * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    return { x: (px * c - py * sn) / cam.s + cam.x, y: (px * sn + py * c) / cam.s + cam.y };
  }

  function caseFile() {
    const tr = ctx.track;
    if (!tr) return null;
    const node = el('div', 'item file', board);
    node.innerHTML = '<b>EVIDENCE</b>';
    el('div', null, node, `WHO:  ${tr.artists}`.slice(0, 26));
    el('div', null, node, `WHAT: ${tr.name}`.slice(0, 26));
    el('div', null, node, `WHEN: ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`);
    const it = mount(node, N * 1.3, N * 0.72, { x: -N * 1.4, y: -N * 1.1, rot: rand(-4, 3), lift: false });
    pinEl(node, '#e2321f');
    return it;
  }

  function newCase() {
    items.forEach((it) => it.el.remove());
    strings.textContent = '';
    items = []; last = null; lastChorusItem = null; sinceCover = 0;
    const file = caseFile();
    const tr = ctx.track;
    covers = tr?.artUrl ? [tr.artUrl] : [];
    if (tr) coversFor(tr).then((list) => { if (ctx.track === tr && list.length) covers = list; });
    if (covers[0]) { const p = photo(covers[0], { x: N * 1.5, y: -N * 1.3 }); string(file, p); last = p; }
    else last = file;
    map = streetMap({ x: -N * 0.1, y: N * 1.4 });
    if (file) string(file, map);
    history = [];
    cam = null;
    lampOn();
  }

  function note(line, big) {
    const chorus = !!line.isChorus;
    // with one cover a second polaroid of it is a repeat: a song with one picture gets one polaroid on show at a time
    const polOk = covers.length > 1 || !items.some((x) => x.el.classList.contains('pol') || x.el.classList.contains('photo'));
    const pool = covers.length && polOk ? ['square', 'square', 'card', 'torn', 'tape', 'pol', 'pol', 'clip', 'clip', 'bag', 'typed', 'gig', 'stub'] : ['square', 'square', 'card', 'torn', 'tape', 'clip', 'clip', 'bag', 'typed', 'stub', ...(covers.length ? ['gig'] : [])];
    const kind = big && polOk ? 'pol' : big ? 'card' : chorus ? 'square' : pick(pool.filter((k) => k !== lastKind));
    lastKind = kind;
    if (kind === 'pol') return polNote(line, big);
    if (kind === 'clip') return clipNote(line);
    if (kind === 'bag') return bagNote(line);
    if (kind === 'gig') return gigNote(line);
    if (kind === 'stub') return stubNote(line);
    const node = el('div', `item note ${kind}`, board);
    const face = el('div', 'face', node);
    // coloured paper torn off a pad: the white core shows along the tear
    if (kind === 'square') tear(face, pick(['t', 'b', 'tb', 'trbl']), 1.6);
    else if (kind === 'torn') tear(face, 'tl', 2.6);
    else if (kind === 'card' && chance(0.5)) tear(face, pick(['r', 'b']), 1.4);
    const txt = el('div', 'txt', node);
    let w = N, h = N;
    if (kind === 'card' || kind === 'typed') { w = N * 1.45; h = N * 0.9; txt.style.padding = '74px 34px 22px'; }
    else if (kind === 'torn') { w = N * 1.05; h = N * 1.3; txt.style.padding = '60px 30px 30px 70px'; }
    else if (kind === 'tape') { w = N * 1.7; h = N * 0.5; txt.style.padding = '18px 34px'; }
    else { txt.style.padding = `${N * 0.12}px ${N * 0.09}px ${N * 0.13}px`; }
    if (chorus) { w = h = N * 1.15; }
    node.style.setProperty('--c', chorus ? CHORUS : COLORS[n++ % COLORS.length]);
    const it = mount(node, w, h, { ...spot(w, h), rot: kind === 'tape' ? rand(-9, 9) : rand(-6, 6) });
    if (kind === 'tape') it.pin.y = it.y;
    else if (kind === 'card' && chance(0.5)) { const wt = el('div', 'washi', node); wt.style.setProperty('--wc', 'rgba(240,170,190,.8)'); it.pin.y = it.y - h / 2; }
    else if (!chorus && chance(0.3)) { tape(node, 50, 0, rand(-12, 12)); it.pin.y = it.y - h / 2; }
    else pinEl(node, chorus ? '#fff' : undefined);
    if ((kind === 'card' || kind === 'typed') && chance(0.6)) staple(node);
    if (kind === 'typed') { node.classList.add('card'); el('div', 'no', node, `#${String(n * 7 + 13).padStart(3, '0')}`); }
    it.txt = txt;
    it.hand = chorus ? HANDS[0] : kind === 'typed' ? TYPED : pick(HANDS);
    return it;
  }

  /** A gig poster pasted up: the cover in halftone, the line as the bill. */
  function gigNote(line) {
    const node = el('div', 'item note gig', board);
    const [bg, ink] = pick([['#e2372b', '#fff4dc'], ['#14a3a0', '#10221f'], ['#f2c230', '#1a1408'], ['#1d1d22', '#ff5a8a'], ['#2a64c8', '#fff4dc']]);
    node.style.setProperty('--gc', bg); node.style.setProperty('--gi', ink);
    el('div', 'face', node);
    const art = el('div', 'art', node);
    if (covers.length) art.style.backgroundImage = `url("${pick(covers)}")`;
    const txt = el('div', 'txt', node);
    const foot = el('div', 'foot', node);
    el('span', null, foot, pick(['Live', 'One night only', 'Sold out', 'Tonight']));
    el('span', null, foot, new Date(Date.now() + rand(2, 40) * 864e5).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
    el('span', null, foot, pick(songPlaces(ctx, [bits().title], 'stop').slice(0, 5)));
    const w = N * 1.15, h = N * 1.6;
    const it = mount(node, w, h, { ...spot(w, h), rot: rand(-4, 4) });
    tape(node, 18, 0, rand(-20, -8)); tape(node, 82, 0, rand(8, 20)); it.pin.y = it.y - h / 2;
    it.txt = txt;
    it.hand = { fam: "'Bebas Neue', 'Oswald', sans-serif", w: 400, lh: 0.92, upper: true };
    return it;
  }

  /** A ticket stub: the line is the night it was for. */
  function stubNote(line) {
    const node = el('div', 'item note stub', board);
    node.style.setProperty('--gc', pick(['#2a64c8', '#c4161c', '#1f7a4a', '#8c3fb0']));
    el('div', 'face', node);
    el('div', 'band', node);
    el('div', 'kick', node, pick(['Admit one', 'General admission', 'Standing', 'Row K']));
    const txt = el('div', 'txt', node);
    const side = el('div', 'side', node);
    el('span', null, side, 'SEAT'); el('b', null, side, String(Math.floor(rand(1, 60)))); el('i', null, side);
    const w = N * 1.6, h = N * 0.72;
    const it = mount(node, w, h, { ...spot(w, h), rot: rand(-8, 8) });
    pinEl(node);
    it.txt = txt;
    it.hand = pick([{ fam: "'Bebas Neue', 'Oswald', sans-serif", w: 400, lh: 0.95, upper: true }, TYPED]);
    return it;
  }

  /** A newspaper clipping: the line is the headline. */
  function clipNote(line) {
    const node = el('div', 'item note clip', board);
    el('div', 'face', node);
    const mast = el('div', 'mast', node);
    el('span', null, mast, pick(papers()));
    el('span', null, mast, new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
    const txt = el('div', 'txt', node);
    const cols = el('div', 'cols', node);
    const b = bits(), ph = b.phrases.slice().sort(() => Math.random() - 0.5);
    const COPY = [`“${ph[0] || b.title},” ${b.artist} sang, to a full room.`, `Asked about ${b.title}, witnesses only repeated: “${ph[1] || b.title}.”`, `${b.album} is out now. “${ph[2] || ph[0] || b.title}.”`];
    for (let i = 0; i < 3; i++) el('p', null, cols, COPY[i]);
    const w = N * rand(1.45, 1.7), h = N * rand(1.0, 1.15);
    const it = mount(node, w, h, { ...spot(w, h), rot: rand(-5, 5) });
    if (chance(0.5)) pinEl(node); else { const wt = el('div', 'washi', node); wt.style.setProperty('--wr', rand(-6, 6) + 'deg'); wt.style.setProperty('--wc', 'rgba(230,200,120,.75)'); it.pin.y = it.y - h / 2; }
    it.txt = txt;
    it.hand = pick(HEADS);
    it.lensy = true;
    return it;
  }

  /** An evidence bag with a written label, a tape inside. */
  function bagNote(line) {
    const node = el('div', 'item note bag', board);
    el('div', 'face', node);
    el('div', 'zip', node, 'EVIDENCE');
    const label = el('div', 'label', node);
    const b = el('b', null, label);
    el('span', null, b, `ITEM ${String(n + 1).padStart(2, '0')}`);
    el('span', null, b, pick(['DO NOT OPEN', 'BAGGED', 'EXHIBIT', 'FOUND']));
    const txt = el('div', 'txt', node);
    el('div', 'tape2', node);
    n++;
    const w = N * 1.15, h = N * 1.35;
    const it = mount(node, w, h, { ...spot(w, h), rot: rand(-7, 7) });
    pinEl(node);
    it.txt = txt;
    it.hand = pick([HANDS[0], HANDS[1], HANDS[3]]);
    return it;
  }

  /** The line written under an instant photo that develops as it's sung. */
  function polNote(line, big) {
    const fr = big ? { cls: '', ink: '#b3122e' } : pick([{ cls: '', ink: '#1b2340' }, { cls: '', ink: '#7a1f2b' }, { cls: 'f-cream', ink: '#3a2a12' }, { cls: 'f-black', ink: '#f2efe6' }]);
    const node = el('div', `item note pol ${fr.cls}`, board);
    node.style.setProperty('--ink', fr.ink);
    node.style.setProperty('--hero', fr.cls === 'f-black' ? '#ffd166' : '#a3121a');
    el('div', 'face', node);
    const box = el('div', 'img', node);
    if (covers.length) {
      const img = el('img', null, box);
      img.alt = ''; img.src = pick(covers);
      applyLook(img, look({ mood: ctx.song?.mood, tilt: 3 }), { ms: 0 });
    }
    develop(box, Math.max(1800, (line.duration || 3000) * 0.8));
    el('div', 'gloss', box);
    const txt = el('div', 'txt', node);
    const w = N * (big ? 1.32 : 1.15), h = w * 1.22;
    const it = mount(node, w, h, { ...spot(w, h), rot: rand(-7, 7) });
    if (chance(0.55)) pinEl(node, big ? '#fff' : undefined);
    else { const wt = el('div', 'washi', node); wt.style.setProperty('--wr', rand(-6, 6) + 'deg'); it.pin.y = it.y - h / 2; }
    it.txt = txt;
    it.hand = big ? HANDS[0] : pick([...HANDS, { fam: "'Gloria Hallelujah', cursive", w: 400, lh: 1.2 }]);
    popFlash(big ? 0.5 : 0.32); // a flash, not a whiteout: the line stays readable through it
    return it;
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    if (line.isGap) { cur = null; wide = 1; inChorus = false; lensOn = false; lens.classList.remove('on'); lampLow(); openDrawer(); return; }
    if (desk.classList.contains('open')) { closeDrawer(); lampOn(); }
    wide = 0;
    if (!items.length) newCase();
    const starts = !!line.isChorus && !inChorus;
    inChorus = !!line.isChorus;
    if (starts && last && last.el.classList.contains('note') && !last.el.classList.contains('map')) stamp(last);
    const it = note(line, starts && covers.length > 0);
    history.push(line.text);
    if (map && items.includes(map) && !line.isChorus && chance(0.22)) string(map, it);
    if (it.el.classList.contains('pol') && starts) { burst = 1.8; photoBurst(it); }
    string(line.isChorus && lastChorusItem ? lastChorusItem : last, it);
    if (line.isChorus && lastChorusItem && last !== lastChorusItem) string(last, it);
    items.forEach((x, i) => { const age = items.length - i; x.el.classList.toggle('far', age > 3 && age <= 6); x.el.classList.toggle('farther', age > 6); });
    if (cur) cur.el.classList.remove('top');
    it.el.classList.add('top');
    // follow the string: start on the last clue, pull back along the red thread so the web shows, then push in on the new one
    if (last && last !== it && !still.matches && chance(0.6)) { trip = { from: last, until: t + clamp((line.duration || 2500) / 1000 * 0.3, 0.55, 1.1) }; }
    last = it; cur = it;
    if (line.isChorus) lastChorusItem = it;
    // every few lines a photo goes up next to the note, strung to it
    if (!line.isChorus && ++sinceCover >= 3 && covers.length && (covers.length > 1 || !prints())) {
      sinceCover = 0;
      const p = photo(pick(covers));
      string(it, p);
    }
    // plain notes are sometimes made of other things: cut-out letters, a stamp, label tape, a stencil
    const plain = it.el.classList.contains('note') && !/\b(pol|clip|bag|map|gig|stub)\b/.test(it.el.className);
    const tr = plain && chance(0.6) ? nextTreat(lastTreat, line.isChorus ? ['ransom', 'stamp', 'stencil', 'poster', 'cutout'] : ['ransom', 'stamp', 'label', 'stencil', 'marker', 'cutout', 'caption', 'poster']) : null;
    lastTreat = tr || 'hand';
    // the board is drawn scaled; the screen-size cap on lyrics is about what you see, so it's set in board units
    const { W: vw, H: vh } = view();
    const boardCap = (Math.min(vw, vh) * 0.075) / Math.max(0.2, baseScale());
    const base = { family: it.hand.fam, weight: it.hand.w, lineHeight: Math.max(it.hand.lh || 1, 1.14), upper: !!it.hand.upper, maxSize: it.lensy ? 120 : 150, fill: rand(0.84, 0.94), cap: boardCap };
    // the line goes on the card at once; when its font arrives the line is set again in it (never a blank card waiting for a font)
    const fam = tr ? treatOpts(tr).family : it.hand.fam, wgt = tr ? treatOpts(tr).weight : it.hand.w;
    const build = () => {
      it.txt.textContent = '';
      it.txt.style.fontSize = '';
      it.lyr = lyric(it.txt, line, tr ? { ...treatOpts(tr, base), entrance: false } : base);
      if (tr) dress(it.txt, tr);
      refit(it.txt);
      if (said >= 0) it.lyr.light(said);
    };
    const loaded = document.fonts.check(`${wgt} 20px ${fam}`);
    build();
    if (!loaded) fontReady(fam.split(',')[0], wgt).then(() => { if (alive() && cur === it) build(); }, () => {});
    if (line.isChorus && !it.el.classList.contains('pol')) {
      const u = el('div', 'under', null);
      it.el.appendChild(u);
      it.under = u;
    }
    if (said >= 0) it.lyr.light(said);
    // the magnifying glass comes over headlines, and some other clues
    lensOn = !still.matches && !!it.lensy; // only over newspaper headlines, whose body columns give it somewhere to rest
    lens.classList.toggle('on', lensOn);
    // the glass rests on the clue's corner, clear of the words it would otherwise hide
    lensTo = { x: it.x + it.w * 0.56, y: it.y + (it.h || it.w) * 0.52 };
    if (!lensAt) lensAt = { ...lensTo };
  }

  let lightAt = [];
  function frame(dt) {
    const { W, H } = view();
    const focus = cur || last;
    if (focus) {
      want.x = focus.x; want.y = focus.y + (focus.h || N) * 0.04;
      want.r = -(parseFloat(focus.el.style.rotate) || 0) * 0.35;
    }
    const chorus = cur?.under ? 1 : 0;
    want.zoom = wide ? 0.42 : burst > 0 ? (W < H ? 0.9 : 0.62) : chorus ? 1.06 : 1;
    const onTrip = trip && t < trip.until && focus && !wide && burst <= 0;
    if (onTrip) { // midway along the thread, stepped back far enough to see both ends
      want.x = (trip.from.x + focus.x) / 2; want.y = (trip.from.y + focus.y) / 2;
      const span = Math.max(Math.abs(trip.from.x - focus.x) + (focus.w || N), Math.abs(trip.from.y - focus.y) + (focus.h || N));
      want.zoom = clamp(Math.min(W, H) * 1.1 / (span * baseScale()), 0.38, 0.8); want.r = 0;
    } else if (trip) trip = null;
    let s = baseScale() * want.zoom;
    // a Polaroid's line is its caption: closer, on the lower part, with the photo running off the top
    const pol = focus && !wide && burst <= 0 && !onTrip && focus.el.classList.contains('pol');
    if (pol) { s *= 1.3; want.y = focus.y + (focus.h || N) * 0.3; }
    // the clue being sung always fits the screen, however wide it is (a poster on a phone)
    if (focus && !wide && burst <= 0 && !onTrip) s = Math.min(s, (W * 0.9) / (focus.w || N), (H * 0.78) / ((focus.h || N) * (pol ? 0.55 : 1)));
    const wob = still.matches ? 0 : 1;
    const target = { x: want.x + noise(t * 0.15, 2) * 18 * wob, y: want.y + noise(t * 0.13, 5) * 14 * wob, s, r: want.r * wob };
    if (kick > 0 && dt) { kick = Math.max(0, kick - dt); target.x += rand(-1, 1) * kick * 40; target.y += rand(-1, 1) * kick * 30; }
    if (!cam || dt == null) cam = target;
    else {
      // quick enough that a new clue is fully in frame within about half a second
      const k = 1 - Math.exp(-dt * 3.6);
      for (const key of ['x', 'y', 's', 'r']) cam[key] += (target[key] - cam[key]) * k;
    }
    if (lensAt && lensTo) {
      const k = dt == null ? 1 : 1 - Math.exp(-dt * 3);
      lensAt.x += (lensTo.x - lensAt.x) * k; lensAt.y += (lensTo.y - lensAt.y) * k;
      lens.style.transform = `translate(${lensAt.x.toFixed(1)}px, ${(lensAt.y + Math.sin(t * 1.3) * 10).toFixed(1)}px)`;
    }
    board.style.transform = `translate(${W / 2}px, ${H / 2}px) rotate(${cam.r.toFixed(2)}deg) scale(${cam.s.toFixed(4)}) translate(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px)`;
    // the lamp stays put while the board slides under it
    // (moved only in whole-percent steps: each move repaints the full-screen light)
    const lx = Math.round(40 - (cam.x / 3000) * 20), ly = Math.round(25 - (cam.y / 3000) * 20);
    if (lx !== lightAt[0] || ly !== lightAt[1]) { lightAt = [lx, ly]; light.style.setProperty('--lx', lx + '%'); light.style.setProperty('--ly', ly + '%'); }
  }
  const ro = new ResizeObserver(() => frame(null));
  ro.observe(root);
  newCase();
  frame(null);

  return {
    meta: 'light',
    onLine,
    onTrack() { inChorus = false; burst = 0; closeDrawer(); newCase(); frame(null); },
    onWord({ index, line }) {
      said = index;
      cur?.lyr?.light(index);
      if (cur?.under && index === line.words.length - 1) cur.under.classList.add('go');
    },
    onBeat(b) {
      const p = cur?.el.querySelector('.pin');
      if (b.bar === 0 && p) anim(p, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 220);
    },
    onTick({ dt }) {
      if (!dt) return;
      t += dt; burst = Math.max(0, burst - dt);
      if (timers.length) { const due = timers.filter((x) => x.at <= t); timers = timers.filter((x) => x.at > t); due.forEach((x) => x.fn()); }
      frame(dt);
    },
    onPause(p) { root.getAnimations({ subtree: true }).forEach((a) => (p ? a.playState === 'running' && a.pause() : a.playState === 'paused' && a.play())); },
    onReset() { cur = null; closeDrawer(); },
    destroy() { seq.cancel(); ro.disconnect(); timers = []; },
  };
}
