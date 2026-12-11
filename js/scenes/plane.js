// Far Away: messages travelling. We fly with the paper planes over a town at
// golden hour, a railway through the fields with a train going by, farmland,
// a desert road, a mountain lake, a beach, a harbour at dusk, the open sea,
// a snowy village and the city at night, punching through a cloud bank at
// each new section. How a line arrives depends on where we are:
//   land   a plane swoops in and unfolds into a sheet (lined, graph, kraft,
//          airmail, a postcard, a scrap of map); sometimes a hand reaches up
//          and catches it, sometimes a gust scatters the words and they
//          settle; in a town the old sheet is folded and posted
//   sky    over the desert and the lake a hot-air balloon rises with the line
//          on a banner; over the fields a kite flies in trailing it
//   sea    a plane dives into the water, a bottle bobs up, the cork pops
//          and the rolled note inside opens out
//   beach  a bottle washes in on the surf, or the line is written in the
//          wet sand until a wave takes it
//   chorus a flock overtakes us and writes the line across the sky, a
//          plane zipping along under each word as it's sung
// At night, paper lanterns drift up; over water, gulls and a lighthouse whose
// beam sweeps across the line; snow falls on the village.
import { el, css, anim, rand, pick, clamp, chance, sequencer, fontReady, useFonts, lyric, tornPath, cutPath } from './lib.js';

const PLANE = `<svg viewBox="0 0 100 50"><path d="M2 26 98 4 40 30z" fill="#fbfaf4"/><path d="M40 30 98 4 52 46z" fill="#d8d3c5"/><path d="M40 30 52 46 46 33z" fill="#aea898"/></svg>`;
const GULL = `<svg viewBox="0 0 20 8"><path d="M0 6 Q5 0 10 6 Q15 0 20 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const HAND = (skin, cuff) => `<svg viewBox="0 0 60 124"><path d="M13 124 L15 78 L45 78 L47 124Z" fill="${cuff}"/><path d="M13 80 h34 v7 h-34z" fill="rgba(0,0,0,.18)"/>
  <path d="M17 80 C 12 64 9 55 11 47 C 12 42 18 42 19 48 L21 58 L20 22 C 20 16 27 16 27 22 L28 48 L29 15 C 29 9 36 9 36 15 L36 48 L38 19 C 38 13 45 13 44 19 L43 52 L45 32 C 45 27 51 27 50 33 L47 62 C 46 72 45 77 44 80Z" fill="${skin}" stroke="rgba(80,40,20,.35)" stroke-width="1"/></svg>`;
const SKINS = ['#f1c6a3', '#e2ae88', '#c68a62', '#9c6643', '#6e4429'];
const POSTBOX = `<svg viewBox="0 0 60 132"><path d="M6 26 Q30 2 54 26Z" fill="#a8141f"/><rect x="6" y="22" width="48" height="104" rx="4" fill="#c8202b"/><rect x="2" y="21" width="56" height="7" rx="2" fill="#8f101a"/>
  <rect x="14" y="38" width="32" height="5" rx="2" fill="#2a0a0c"/><rect x="18" y="54" width="24" height="15" rx="1" fill="#f3e3c0"/><path d="M21 59 h18 M21 64 h12" stroke="#8a2a20" stroke-width="1.4"/>
  <path d="M10 30 v90" stroke="rgba(255,255,255,.18)" stroke-width="3"/><rect x="2" y="120" width="56" height="9" rx="2" fill="#8f101a"/><text x="30" y="98" text-anchor="middle" font-family="Georgia, serif" font-size="9" letter-spacing="1" fill="#f6d36b">POST</text></svg>`;
const lens = (a, b) => `M50 4 C ${50 + a} 22 ${50 + a * 1.3} 70 ${50 + a * 0.24} 106 L ${50 + b * 0.24} 106 C ${50 + b * 1.3} 70 ${50 + b} 22 50 4Z`;
let uid = 0;
const BALLOON = (a, b) => { const id = 'bl' + (uid++); return `<svg viewBox="0 0 100 150" preserveAspectRatio="xMidYMid meet"><defs><radialGradient id="${id}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>
  <path d="M50 2 C 80 2 98 26 96 52 C 94 76 70 92 62 108 L38 108 C 30 92 6 76 4 52 C 2 26 20 2 50 2Z" fill="${a}"/>
  <path d="${lens(-46, -28)}" fill="${b}"/><path d="${lens(-8, 8)}" fill="${b}"/><path d="${lens(28, 46)}" fill="${b}"/>
  <path d="M39 108 L41 122 M61 108 L59 122 M46 108 L46 122 M54 108 L54 122" stroke="#5a3a20" stroke-width="1.2"/>
  <path d="M46 112 q4 -9 8 0 q-4 5 -8 0z" fill="#ffb347"/><rect x="38" y="122" width="24" height="16" rx="2" fill="#9a6a3a"/><path d="M38 127 h24 M38 132 h24 M44 122 v16 M50 122 v16 M56 122 v16" stroke="#6e4826" stroke-width="1"/></svg>`; };
const BALLOON_COLS = [['#e8483f', '#f6d55c'], ['#3d6fb6', '#f4efe2'], ['#2e9a7a', '#f2b33d'], ['#8a4fb4', '#f39ab5'], ['#f08a3c', '#2b4d8c']];
const KITE = (a, b) => `<svg viewBox="0 0 100 140"><path d="M50 2 L92 48 L50 48Z" fill="${a}"/><path d="M50 2 L8 48 L50 48Z" fill="${b}"/><path d="M8 48 L50 138 L50 48Z" fill="${a}"/><path d="M92 48 L50 138 L50 48Z" fill="${b}"/>
  <path d="M50 2 L50 138 M8 48 L92 48" stroke="rgba(60,30,10,.55)" stroke-width="2"/><path d="M50 2 L92 48 L50 138 L8 48Z" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/></svg>`;
const TRAIN = (col) => `<svg viewBox="0 0 760 46" preserveAspectRatio="none">${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 122}" y="4" width="118" height="34" rx="5" fill="${col}"/><rect x="${i * 122 + 8}" y="10" width="102" height="10" rx="2" fill="#fbe7b0" opacity=".9"/><rect x="${i * 122}" y="27" width="118" height="4" fill="rgba(0,0,0,.25)"/><circle cx="${i * 122 + 22}" cy="40" r="5" fill="#222"/><circle cx="${i * 122 + 96}" cy="40" r="5" fill="#222"/>`).join('')}<path d="M732 4 h12 q16 0 16 20 v14 h-28z" fill="${col}"/><rect x="742" y="10" width="11" height="9" rx="2" fill="#bfe0ff"/></svg>`;
const BOTTLE = (glass) => `<svg viewBox="0 0 40 104">
  <path class="cork" d="M15.5 0 h9 a1 1 0 0 1 1 1 v6 h-11 v-6 a1 1 0 0 1 1-1z" fill="#b5834f"/>
  <path d="M14 7 h12 v18 c0 6 10 9 10 20 v52 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 v-52 c0 -11 10 -14 10 -20z" fill="${glass}" fill-opacity=".6" stroke="rgba(255,255,255,.4)" stroke-width="1"/>
  <rect x="12" y="44" width="16" height="44" rx="4" fill="#ecdcb4" opacity=".85"/>
  <path d="M13 50 h14 M13 58 h14 M13 66 h14 M13 74 h14" stroke="rgba(120,80,40,.4)" stroke-width="1"/>
  <path d="M9 46 c-1 14 -1 30 0 44" stroke="rgba(255,255,255,.6)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
</svg>`;

const HANDS = [
  { family: "'Caveat', cursive", weight: 700, lh: 1.0 },
  { family: "'Kalam', cursive", weight: 400, lh: 1.15 },
  { family: "'Permanent Marker', cursive", weight: 400, lh: 1.1 },
  { family: "'Homemade Apple', cursive", weight: 400, lh: 1.35 },
  { family: "'Patrick Hand', cursive", weight: 400, lh: 1.1 },
  { family: "'Special Elite', monospace", weight: 400, lh: 1.2 },
  { family: "'Reenie Beanie', cursive", weight: 400, lh: 1.05 },
  { family: "'Gochi Hand', cursive", weight: 400, lh: 1.1 },
  { family: "'Nanum Pen Script', cursive", weight: 400, lh: 0.95 },
  { family: "'Gaegu', cursive", weight: 700, lh: 1.05 },
  { family: "'Mynerve', cursive", weight: 400, lh: 1.15 },
];
const PAPERS = [
  { cls: 'lined', ink: '#1d3a8f' },
  { cls: 'graph', ink: '#222' },
  { cls: 'kraft', ink: '#2a1a0e' },
  { cls: 'air', ink: '#a3162a' },
  { cls: 'post', ink: '#23305e' },
  { cls: 'map', ink: '#3a2312' },
];
const NOTES = [
  { cls: 'parch', fam: "'Homemade Apple', cursive", w: 400, ink: '#3b2614', lh: 1.5 },
  { cls: 'lined', fam: "'Reenie Beanie', cursive", w: 400, ink: '#1e2c6b', lh: 1.1 },
  { cls: 'kraft', fam: "'Special Elite', monospace", w: 400, ink: '#2a1a0c', lh: 1.25 },
  { cls: 'air', fam: "'La Belle Aurore', cursive", w: 400, ink: '#18245a', lh: 1.35 },
  { cls: 'parch', fam: "'Caveat', cursive", w: 600, ink: '#40220f', lh: 1.1 },
];
const SKYFACES = [
  { family: "'Permanent Marker', cursive", weight: 400 },
  { family: "'Caveat', cursive", weight: 700 },
  { family: "'Kalam', cursive", weight: 700 },
];

// where we're flying over. water places slow the flight right down.
const PLACES = [
  { id: 'town', sky: ['#3d4f86', '#b5627a', '#f19a5a', '#ffd38a'], sun: '#ffd27a', sunY: 58, far: '#7a5a78', near: '#3b2a3c', lit: '#ffcf6e', speed: 1 },
  { id: 'rail', sky: ['#7ab0dc', '#b4d4ea', '#eef3e4', '#f6efd2'], sun: '#fff8d8', sunY: 28, far: '#9bb59a', near: '#6d9a55', speed: 1 },
  { id: 'fields', sky: ['#6aa6d8', '#9fc8e6', '#d7ecf2', '#f3f1dc'], sun: '#fff6d0', sunY: 26, far: '#8fb3a0', near: '#5d8a4e', speed: 1 },
  { id: 'desert', sky: ['#3b6fb0', '#7fb1de', '#f2d9a8', '#f7c27a'], sun: '#fff1c2', sunY: 30, far: '#c47e55', near: '#dcae70', speed: 1.1 },
  { id: 'lake', sky: ['#5d86c4', '#9cbde0', '#dbe9f0', '#f4efe0'], sun: '#fff8e0', sunY: 24, far: '#5d7092', near: '#33607e', speed: 0.4, glint: '255,255,255' },
  { id: 'coast', water: true, sky: ['#2f74b5', '#5aa0d6', '#a8d4ee', '#e9f4f4'], sun: '#ffffff', sunY: 22, far: '#4f8db0', near: '#3a7fa2', speed: 0.22, gull: '#2a3440' },
  { id: 'harbour', water: true, sky: ['#26335e', '#6b4e7e', '#e08a6a', '#f8c890'], sun: '#ffcf8a', sunY: 48, far: '#3a3050', near: '#1d2742', speed: 0.3, gull: '#1a1426', glint: '255,190,130', beam: true },
  { id: 'ocean', water: true, sky: ['#1b2350', '#5b3c70', '#d0705f', '#f6ad62'], sun: '#ffc478', sunY: 50, far: '#4a3550', near: '#1c1a34', speed: 0.45, gull: '#1a1426', glint: '255,200,140', beam: true },
  { id: 'snow', night: true, snow: true, sky: ['#141c3e', '#2e3d6e', '#6f82ae', '#b9c6de'], sun: '#f2f4ff', sunY: 18, far: '#a9b8d2', near: '#e9eff8', lit: '#ffd27a', speed: 0.8 },
  { id: 'city', night: true, sky: ['#0b0f2a', '#1f1f4f', '#4a2f6b', '#a2557a'], sun: '#f4e9ff', sunY: 20, far: '#2a2950', near: '#121230', lit: '#ffd98a', speed: 1 },
];
const MOONLIT = { sky: ['#03050f', '#0a1230', '#18234a', '#2a3560'], sun: '#e1e8ff', sunY: 22, far: '#16224a', near: '#070d22', gull: '#0a0d1a', glint: '200,215,255', night: true, beam: true };

// plain paper grain without the fibre streaks (they read as brushed metal on a big sky)
const PL_GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .25  0 0 0 .28 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
css('plane', `
.sc-plane .sky .kk-paper, .sc-plane .grainy { background-image: ${PL_GRAIN}; background-blend-mode: multiply; }
.sc-plane { overflow: hidden; }
.sc-plane .sky { position: absolute; inset: 0; transition: background .5s ease; }
.sc-plane .sky .band { position: absolute; left: -2%; right: -2%; top: 0; }
.sc-plane .sky .band .kk-paper { transition: --c .5s; }
.sc-plane .sun { transition: opacity .8s; position: absolute; left: 66%; width: 18vmin; aspect-ratio: 1; translate: -50% -50%; }
.sc-plane .sun .kk-paper { position: absolute; inset: 0; }
.sc-plane .sun .ring { position: absolute; inset: -22%; opacity: .3; }
.sc-plane .grainy { position: absolute; inset: 0; z-index: 7; pointer-events: none; mix-blend-mode: multiply; opacity: .4; --c: #fff; }
.sc-plane .stars { position: absolute; inset: 0 0 40% 0; opacity: 0; transition: opacity .5s;
  background: radial-gradient(circle, #fff 1px, transparent 1.5px) 0 0 / 53px 47px, radial-gradient(circle, rgba(255,255,255,.6) 1px, transparent 1.5px) 21px 13px / 31px 37px; }
.sc-plane .glint { position: absolute; left: 66%; top: 57%; width: 26vmin; height: 43%; translate: -50% 0; opacity: 0; pointer-events: none;
  background: repeating-linear-gradient(transparent 0 7px, rgba(var(--gl), .5) 7px 9px);
  -webkit-mask: radial-gradient(50% 100% at 50% 0, #000, transparent); mask: radial-gradient(50% 100% at 50% 0, #000, transparent); }
.sc-plane .land { position: absolute; left: 0; display: flex; will-change: transform; }
.sc-plane .land img { height: 100%; flex: none; display: block; }
.sc-plane .land img + img { margin-left: -2px; }
.sc-plane .lhlamp { position: absolute; left: -.6vmin; top: -.6vmin; width: 1.2vmin; height: 1.2vmin; border-radius: 50%; background: #ffe7a0; box-shadow: 0 0 1.4vmin .4vmin rgba(255,231,160,.6); pointer-events: none; display: none; }
.sc-plane .land svg + svg { margin-left: -2px; }
.sc-plane .cloud { position: absolute; pointer-events: none; background: rgba(255,253,246,.62); }
.sc-plane .cloud::after { content: ''; position: absolute; inset: 30% 10% 0 18%; background: rgba(255,255,255,.4); clip-path: inherit; }
.sc-plane .tiny { position: absolute; left: 0; top: 0; width: 4vmin; pointer-events: none; opacity: .9; }
.sc-plane .tiny svg, .sc-plane .lead svg { width: 100%; display: block; }
.sc-plane .lead { position: absolute; left: 0; top: 0; width: 12vmin; z-index: 5; pointer-events: none; }
.sc-plane .gull { position: absolute; left: 0; top: 0; width: 3vmin; z-index: 1; pointer-events: none; }
.sc-plane .gull svg { width: 100%; display: block; overflow: visible; }
.sc-plane .lantern { position: absolute; left: 0; top: 0; width: 1.5vmin; height: 2vmin; border-radius: 40% 40% 28% 28%; z-index: 2; pointer-events: none;
  border-radius: 0; clip-path: polygon(20% 0, 80% 0, 100% 30%, 92% 88%, 70% 100%, 30% 100%, 8% 88%, 0 30%);
  background: repeating-linear-gradient(transparent 0 22%, rgba(140,50,10,.45) 22% 27%), #ffa63d; }
.sc-plane .fog { position: absolute; inset: -10%; z-index: 8; pointer-events: none; opacity: 0;
  background: radial-gradient(30% 40% at 30% 40%, #fff, transparent), radial-gradient(35% 40% at 70% 60%, #f6f8fc, transparent),
    radial-gradient(ellipse at 50% 50%, rgba(255,255,255,.97), rgba(236,241,248,.92) 60%, rgba(222,230,242,.85)); }

/* land: the plane unfolds into a sheet */
.sc-plane .sheet { position: absolute; z-index: 4; transform-origin: 50% 50%; display: flex; color: var(--ink);
  padding: 6% 7% 5% 12%; box-shadow: 0 1.2vmin 1.2vmin rgba(20,10,20,.18), 0 4vmin 6vmin rgba(20,10,30,.3); }
.sc-plane .sheet::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(0,0,0,.05), transparent 49.7%, rgba(0,0,0,.09) 50%, rgba(255,255,255,.25) 50.3%, transparent 51%),
    linear-gradient(62deg, transparent 49.6%, rgba(0,0,0,.07) 50%, transparent 50.5%), linear-gradient(-62deg, transparent 49.6%, rgba(0,0,0,.07) 50%, transparent 50.5%),
    linear-gradient(160deg, rgba(255,255,255,.18), transparent 40%, rgba(0,0,0,.06)); }
.sc-plane .sheet.lined { background: linear-gradient(90deg, transparent 9%, rgba(220,60,70,.5) 9%, rgba(220,60,70,.5) 9.3%, transparent 9.3%),
  repeating-linear-gradient(transparent 0 calc(var(--lh) - 1px), rgba(70,110,200,.35) calc(var(--lh) - 1px) var(--lh)), linear-gradient(#fffef8, #f4efe2); }
.sc-plane .sheet.graph { padding-left: 7%; background: repeating-linear-gradient(90deg, transparent 0 calc(var(--lh) * .5 - 1px), rgba(60,140,140,.25) calc(var(--lh) * .5 - 1px) calc(var(--lh) * .5)),
  repeating-linear-gradient(transparent 0 calc(var(--lh) * .5 - 1px), rgba(60,140,140,.25) calc(var(--lh) * .5 - 1px) calc(var(--lh) * .5)), #fbfdf8; }
.sc-plane .sheet.kraft { padding-left: 7%; background: radial-gradient(rgba(60,30,10,.12) 1px, transparent 1.5px) 0 0 / 7px 9px, linear-gradient(170deg, #d2ad7c, #bf9663); }
.sc-plane .sheet.air { padding: 9% 9%; background: linear-gradient(#fbf8ef, #fbf8ef) padding-box,
  repeating-linear-gradient(-45deg, #c8283c 0 14px, #fbf8ef 14px 24px, #234a9a 24px 38px, #fbf8ef 38px 48px) border-box; border: 1.4vmin solid transparent; }
.sc-plane .txt { flex: 1; --ghost: .36; --ljust: flex-start; --lalign: left; }
.sc-plane .sheet.air .txt { --ljust: center; --lalign: center; }
.sc-plane .sheet .txt .lw:not(.wait), .sc-plane .sand .lw:not(.wait) { animation: pl-ink .3s ease-out; }
@keyframes pl-ink { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -6% -20% 0); } }
.sc-plane .stamp { position: absolute; right: 4%; top: 5%; width: 13%; aspect-ratio: .82; background: radial-gradient(circle at 50% 40%, #f7d27a, #e08a3c 60%, #b8502a); border: .5vmin dotted #fff; rotate: 6deg; }

/* sea: bottles and their notes */
.sc-plane .float { position: absolute; left: 0; top: 0; width: var(--bs); height: calc(var(--bs) * 2.6); transform-origin: 50% 70%; z-index: 3; will-change: transform; }
.sc-plane .float svg { width: 100%; height: 100%; overflow: visible; }
.sc-plane .cork { transform-box: fill-box; transform-origin: 50% 100%; }
.sc-plane .note { position: absolute; z-index: 4; display: grid; grid-template-rows: auto 1fr auto; }
.sc-plane .note .roll { height: calc(var(--nh) * .07); border-radius: 50% / 50%; margin: 0 -2%; position: relative; z-index: 1; }
.sc-plane .note .pg { position: relative; padding: 5% 8%; display: flex; box-shadow: 0 1.4vmin 1.6vmin rgba(0,0,0,.4); }
.sc-plane .note .txt { --ghost: .38; --ljust: center; --lalign: center; }
.sc-plane .note .txt .lw:not(.wait) { animation: pl-wet .5s ease-out; }
@keyframes pl-wet { from { opacity: .2; } to { opacity: 1; } }
.sc-plane .note.parch .pg { background: radial-gradient(ellipse at 50% 40%, #f1dfb4, #e2c38a 70%, #b98a4e); box-shadow: inset 0 0 3vmin rgba(110,60,20,.55); }
.sc-plane .note.parch .roll { background: linear-gradient(#a37843, #e6c993 40%, #b48650); }
.sc-plane .note.lined .pg { background: repeating-linear-gradient(transparent 0 calc(var(--lh) - 1px), rgba(70,110,200,.35) calc(var(--lh) - 1px) var(--lh)), #fbfaf4; }
.sc-plane .note.lined .roll { background: linear-gradient(#cfcdc4, #fffef8 40%, #d8d5cb); }
.sc-plane .note.kraft .pg { background: radial-gradient(circle at 20% 30%, rgba(0,0,0,.06) 1px, transparent 2px) 0 0 / 7px 9px, linear-gradient(160deg, #c9a173, #b28a5c); box-shadow: inset 0 0 2vmin rgba(60,30,10,.4); }
.sc-plane .note.kraft .roll { background: linear-gradient(#7e5b35, #c9a173 40%, #8d6740); }
.sc-plane .note.air .pg { background: #f7f5ef; border: 1.1vmin solid; border-image: repeating-linear-gradient(45deg, #c8323a 0 1.6vmin, #f7f5ef 1.6vmin 2.4vmin, #1f3f8f 2.4vmin 4vmin, #f7f5ef 4vmin 4.8vmin) 12; }
.sc-plane .note.air .roll { background: linear-gradient(#cfccc3, #fffdf6 40%, #d6d3ca); }
.sc-plane .splash { position: absolute; left: 0; top: 0; width: 3px; height: 3px; border-radius: 50%; background: rgba(255,255,255,.9); pointer-events: none; z-index: 3; }

/* beach: written in the wet sand */
.sc-plane .sand { position: absolute; z-index: 3; display: flex; transform-origin: 50% 100%; color: #3f2810; --ghost: .45; --ljust: center; --lalign: center;
  text-shadow: 0 .06em 0 rgba(255,238,205,.55), 0 -.04em .04em rgba(40,24,8,.55); }
.sc-plane .wave { position: absolute; left: -10%; right: -10%; z-index: 3; pointer-events: none;
  background: linear-gradient(rgba(70,140,175,.0), rgba(120,180,205,.75) 30%, rgba(235,248,252,.95) 88%, rgba(255,255,255,0));
  border-radius: 0 0 50% 50% / 0 0 18% 18%; }

/* chorus: the flock writes it across the sky */
.sc-plane .skyline { position: absolute; z-index: 7; display: flex; color: #fff; --ghost: 0; --ljust: center; --lalign: center;
  text-shadow: 0 0 .18em rgba(255,255,255,.9), 0 0 .5em rgba(255,255,255,.5), 0 .04em .06em rgba(20,30,70,.45); }
.sc-plane .skyline .lw:not(.wait) { animation: pl-smoke .6s ease-out; }
@keyframes pl-smoke { from { clip-path: inset(-30% 100% -30% -12%); } to { clip-path: inset(-30% -12% -30% -12%); } }

/* postcards and scraps of map */
.sc-plane .sheet.post { background: linear-gradient(90deg, transparent 53.2%, rgba(90,70,50,.4) 53.2%, rgba(90,70,50,.4) 53.5%, transparent 53.5%), linear-gradient(#fbf6e9, #f1e8d2); }
.sc-plane .sheet.post .stamp { top: 7%; right: 6%; width: 13%; }
.sc-plane .sheet.post .addr { position: absolute; left: 58%; right: 6%; top: 44%; display: grid; gap: .5em; color: var(--ink); opacity: .8; line-height: 1.1; }
.sc-plane .sheet.post .addr i { display: block; border-bottom: 1px solid rgba(90,70,50,.45); font-style: normal; white-space: nowrap; overflow: hidden; }
.sc-plane .pmark { position: absolute; right: 14%; top: 9%; width: 19%; aspect-ratio: 1; border-radius: 50%; border: .35vmin solid rgba(40,40,100,.5); rotate: -14deg;
  display: grid; place-items: center; font: 700 1.3vmin / 1 'Special Elite', monospace; color: rgba(40,40,100,.6); text-align: center; }
.sc-plane .sheet.map { padding-left: 8%; clip-path: polygon(0 3%, 6% 0, 14% 2%, 25% 0, 38% 3%, 52% 1%, 66% 3%, 80% 0, 92% 2%, 100% 0, 99% 22%, 100% 48%, 98% 70%, 100% 100%, 86% 98%, 70% 100%, 55% 97%, 40% 100%, 24% 98%, 10% 100%, 0 97%, 2% 74%, 0 50%, 1% 24%);
  background: repeating-radial-gradient(ellipse at 74% 26%, transparent 0 16px, rgba(150,110,60,.2) 16px 17px), linear-gradient(118deg, transparent 38%, rgba(80,140,200,.4) 38% 40.5%, transparent 40.5%),
    repeating-linear-gradient(90deg, transparent 0 59px, rgba(120,90,50,.16) 59px 60px), repeating-linear-gradient(0deg, transparent 0 59px, rgba(120,90,50,.16) 59px 60px), linear-gradient(#efe4c8, #e2d2ad); }
.sc-plane .sheet.map::before { content: '✕'; position: absolute; right: 12%; bottom: 14%; color: #b3262c; font: 700 3.4vmin / 1 sans-serif; opacity: .8; }

/* balloons and kites carry the line on a banner */
.sc-plane .flyer { position: absolute; z-index: 4; transform-origin: 50% 0; pointer-events: none; }
.sc-plane .flyer svg { display: block; width: 100%; height: 100%; overflow: visible; }
.sc-plane .flyer .ropes { position: absolute; inset: 0; filter: none; }
.sc-plane .banner { position: absolute; z-index: 4; display: flex; padding: 3% 6%; color: var(--ink); box-shadow: 0 1vmin 1.6vmin rgba(20,10,30,.28); transform-origin: 50% 0; }
.sc-plane .banner.cloth { background: repeating-linear-gradient(90deg, rgba(0,0,0,.035) 0 3px, transparent 3px 7px), linear-gradient(#fbf3df, #efe1c0); }
.sc-plane .banner.silk { background: linear-gradient(100deg, #ffe9ef, #fff8f1 45%, #f1e5ff); }
.sc-plane .banner.canvas { background: radial-gradient(rgba(60,40,20,.1) 1px, transparent 1.4px) 0 0 / 5px 5px, linear-gradient(#ece1c8, #dccdab); }
.sc-plane .banner.ribbon { border-radius: .6vmin; background: linear-gradient(#fffaf0, #f6ecd8); border-top: .9vmin solid var(--rb); border-bottom: .9vmin solid var(--rb); }
.sc-plane .banner .txt { --ljust: center; --lalign: center; --ghost: .36; }
.sc-plane .sand .txt { --ghost: .45; }
.sc-plane .kline { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; overflow: visible; }

/* the rest of the journey */
.sc-plane .streak { position: absolute; left: 0; top: 0; height: 2px; width: 22vmin; border-radius: 2px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent); z-index: 6; pointer-events: none; }
.sc-plane .hand { position: absolute; left: 0; top: 0; width: 15vmin; z-index: 5; pointer-events: none; }
.sc-plane .hand svg, .sc-plane .postbox svg { width: 100%; display: block; }
.sc-plane .postbox { position: absolute; bottom: 3%; width: 12vmin; z-index: 5; pointer-events: none; }
.sc-plane .beam { position: absolute; left: 0; top: 0; width: 170vmax; height: 20vmin; translate: 0 -50%; transform-origin: 0 50%; z-index: 5; pointer-events: none; opacity: 0;
  background: linear-gradient(90deg, rgba(255,244,200,.8), rgba(255,240,190,.3) 35%, transparent 80%); clip-path: polygon(0 48%, 100% 0, 100% 100%, 0 52%); }
.sc-plane .train { position: absolute; left: 0; top: 0; z-index: 2; pointer-events: none; display: none; }
.sc-plane .train svg { display: block; width: 100%; height: 100%; }
.sc-plane .snowfall { position: absolute; inset: 0; z-index: 6; pointer-events: none; opacity: 0; transition: opacity .8s;
  background: radial-gradient(circle, rgba(255,255,255,.95) 1.4px, transparent 2px) 0 0 / 61px 53px, radial-gradient(circle, rgba(255,255,255,.7) 1px, transparent 1.6px) 17px 29px / 37px 41px,
    radial-gradient(circle, rgba(255,255,255,.9) 2.4px, transparent 3.2px) 40px 10px / 113px 97px; }
`);

const rng = (seed) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

function placeSVG(p, seed) {
  const r = rng(seed);
  const W = 1600, H = 400;
  let o = '';
  if (p.id === 'town') {
    for (let x = 0; x < W;) {
      const w = 50 + r() * 70, h = 70 + r() * 90, base = H;
      if (r() < 0.07) {
        o += `<rect x="${x}" y="${base - h - 40}" width="${w * 0.6}" height="${h + 40}" fill="${p.near}"/><polygon points="${x - 4},${base - h - 40} ${x + w * 0.3},${base - h - 150} ${x + w * 0.6 + 4},${base - h - 40}" fill="${p.near}"/>`;
        x += w * 0.6 + 6; continue;
      }
      o += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${p.near}"/><polygon points="${x - 6},${base - h} ${x + w / 2},${base - h - w * 0.45} ${x + w + 6},${base - h}" fill="${p.near}"/>`;
      if (r() < 0.6) o += `<rect x="${x + w * 0.7}" y="${base - h - w * 0.4}" width="${w * 0.12}" height="${w * 0.3}" fill="${p.near}"/>`;
      for (let k = 0; k < 3; k++) if (r() < 0.55) o += `<rect x="${x + 8 + k * (w - 16) / 3}" y="${base - h + 18 + (k % 2) * 26}" width="9" height="12" fill="${p.lit}" opacity="${0.6 + r() * 0.4}"/>`;
      x += w + 4 + r() * 10;
    }
  } else if (p.id === 'fields') {
    o += `<path d="M0 ${H * 0.45} ${[...Array(9)].map((_, i) => `Q ${i * 200 + 100} ${H * (0.25 + r() * 0.25)} ${(i + 1) * 200} ${H * 0.45}`).join(' ')} V${H} H0Z" fill="${p.near}"/>`;
    for (let i = 0; i < 9; i++) o += `<path d="M${i * 180} ${H * 0.62} L${i * 180 + 180} ${H * 0.58} L${i * 180 + 220} ${H} L${i * 180 - 40} ${H}Z" fill="${['#76a35b', '#c9b45a', '#5f8f45', '#a9a04e'][i % 4]}" opacity=".85"/>`;
    for (let i = 0; i < 22; i++) { const x = r() * W, y = H * (0.45 + r() * 0.1); o += `<rect x="${x - 2}" y="${y}" width="4" height="22" fill="#3d2b1a"/><circle cx="${x}" cy="${y - 4}" r="${14 + r() * 10}" fill="#2f5d33"/>`; }
    const mx = W * 0.62;
    o += `<polygon points="${mx - 16},${H * 0.55} ${mx + 16},${H * 0.55} ${mx + 8},${H * 0.3} ${mx - 8},${H * 0.3}" fill="#efe7d6"/>`;
    for (let k = 0; k < 4; k++) o += `<rect x="${mx - 3}" y="${H * 0.3 - 70}" width="6" height="70" fill="#efe7d6" transform="rotate(${k * 90 + 20} ${mx} ${H * 0.3})"/>`;
  } else if (p.id === 'rail') {
    // poles and wires, the track, then fields running down to us
    o += `<rect width="${W}" height="${H}" fill="${p.near}"/>`;
    for (let i = 0; i < 9; i++) o += `<path d="M${i * 180} ${H * 0.3} L${i * 180 + 180} ${H * 0.3} L${i * 180 + 240} ${H} L${i * 180 - 30} ${H}Z" fill="${['#7fae5e', '#d2bd62', '#679a4b', '#b3aa55'][i % 4]}" opacity=".9"/>`;
    o += `<rect y="${H * 0.17}" width="${W}" height="${H * 0.1}" fill="#8b8072"/>`;
    for (let x = 0; x < W; x += 22) o += `<rect x="${x}" y="${H * 0.185}" width="10" height="${H * 0.07}" fill="#5a4636"/>`;
    o += `<rect y="${H * 0.195}" width="${W}" height="4" fill="#c9ccd2"/><rect y="${H * 0.24}" width="${W}" height="4" fill="#c9ccd2"/>`;
    let wire = `M0 ${H * 0.03}`;
    for (let x = 0; x <= W; x += 160) { o += `<rect x="${x}" y="0" width="5" height="${H * 0.17}" fill="#4a3a2a"/><rect x="${x - 10}" y="${H * 0.02}" width="25" height="4" fill="#4a3a2a"/>`; wire += ` Q ${x + 80} ${H * 0.08} ${x + 160} ${H * 0.03}`; }
    o += `<path d="${wire}" stroke="#2b2b2b" stroke-width="1.5" fill="none"/>`;
    for (let i = 0; i < 14; i++) { const x = r() * W, y = H * (0.45 + r() * 0.4); o += `<rect x="${x - 3}" y="${y}" width="6" height="26" fill="#3d2b1a"/><circle cx="${x}" cy="${y - 6}" r="${16 + r() * 12}" fill="#3a6a38"/>`; }
  } else if (p.id === 'desert') {
    // sand, a two-lane road, cacti and telegraph poles
    o += `<rect width="${W}" height="${H}" fill="${p.near}"/><rect y="${H * 0.32}" width="${W}" height="${H * 0.2}" fill="#45444a"/>`;
    o += `<rect y="${H * 0.33}" width="${W}" height="3" fill="#d9d2c0"/><rect y="${H * 0.505}" width="${W}" height="3" fill="#d9d2c0"/>`;
    for (let x = 0; x < W; x += 90) o += `<rect x="${x}" y="${H * 0.418}" width="46" height="5" fill="#f2c94c"/>`;
    for (let x = 30; x < W; x += 210) o += `<rect x="${x}" y="0" width="5" height="${H * 0.3}" fill="#5a4030"/><rect x="${x - 12}" y="${H * 0.02}" width="29" height="4" fill="#5a4030"/>`;
    for (let i = 0; i < 9; i++) {
      const x = r() * W, y = H * (r() < 0.4 ? 0.06 + r() * 0.12 : 0.62 + r() * 0.28), h = 50 + r() * 60, c = '#3f7a46';
      o += `<rect x="${x}" y="${y}" width="12" height="${h}" rx="6" fill="${c}"/><path d="M${x} ${y + h * 0.45} h-12 a6 6 0 0 1 -6 -6 v-${h * 0.25}" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M${x + 12} ${y + h * 0.3} h12 a6 6 0 0 0 6 -6 v-${h * 0.2}" stroke="${c}" stroke-width="10" stroke-linecap="round" fill="none"/>`;
    }
    for (let i = 0; i < 30; i++) o += `<ellipse cx="${r() * W}" cy="${H * (0.58 + r() * 0.4)}" rx="${4 + r() * 8}" ry="${2 + r() * 3}" fill="rgba(120,70,30,.25)"/>`;
  } else if (p.id === 'lake') {
    // a pine shore, then still water holding the mountains upside down
    o += `<defs><linearGradient id="lk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86aac6"/><stop offset="1" stop-color="${p.near}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#lk${seed})"/>`;
    for (let x = -60; x < W; x += 200 + r() * 100) { const w = 160 + r() * 140, h = H * (0.25 + r() * 0.2); o += `<polygon points="${x},${H * 0.1} ${x + w / 2},${H * 0.1 + h} ${x + w},${H * 0.1}" fill="rgba(60,80,110,.28)"/>`; }
    o += `<rect width="${W}" height="${H * 0.1}" fill="#2c4a37"/>`;
    for (let x = 0; x < W; x += 14 + r() * 16) { const h = 24 + r() * 26; o += `<polygon points="${x},${H * 0.1} ${x + 9},${H * 0.1 - h} ${x + 18},${H * 0.1}" fill="#1e3a2a"/><polygon points="${x},${H * 0.1} ${x + 9},${H * 0.1 + h * 0.8} ${x + 18},${H * 0.1}" fill="rgba(20,50,40,.3)"/>`; }
    for (let i = 0; i < 40; i++) o += `<path d="M${r() * W} ${H * (0.2 + r() * 0.78)} h${10 + r() * 30}" stroke="rgba(255,255,255,${0.15 + r() * 0.25})" stroke-width="2"/>`;
    const dx = 200 + r() * 1000;
    o += `<rect x="${dx}" y="${H * 0.1}" width="16" height="${H * 0.35}" fill="#6b4e33"/><rect x="${dx - 30}" y="${H * 0.42}" width="76" height="8" fill="#7a5a3c"/><path d="M${dx + 60} ${H * 0.62} q 40 14 80 0 l -8 10 h -64z" fill="#a0442e"/>`;
  } else if (p.id === 'harbour') {
    // moored boats on dusky water, a pier in front
    o += `<defs><linearGradient id="hb${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b4a6e"/><stop offset="1" stop-color="${p.near}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#hb${seed})"/>`;
    for (let i = 1; i < 18; i++) { const y = H * (i / 18); o += `<path d="M0 ${y} ${[...Array(27)].map((_, k) => `q 15 -3 30 0 t 30 0`).join(' ')}" stroke="rgba(255,200,150,${(0.04 + (i / 18) * 0.08).toFixed(3)})" stroke-width="1.5" fill="none"/>`; }
    for (let x = 40; x < W; x += 150 + r() * 90) {
      const w = 70 + r() * 60, y = H * (0.22 + r() * 0.12), col = pick(['#e8e1d2', '#b8382e', '#2d5a8a', '#f2c14e', '#2f6b4f']);
      o += `<path d="M${x} ${y} h${w} l-${w * 0.12} ${H * 0.07} h-${w * 0.76}z" fill="${col}"/><rect x="${x + w * 0.45}" y="${y - H * 0.28}" width="3" height="${H * 0.28}" fill="#e8e1d2"/><path d="M${x + w * 0.47} ${y - H * 0.26} L${x + w * 0.9} ${y - 4}" stroke="rgba(230,225,210,.6)" stroke-width="1.2"/>`;
      o += `<path d="M${x + w * 0.12} ${y + H * 0.08} h${w * 0.76} l${w * 0.08} ${H * 0.05} h-${w * 0.92}z" fill="${col}" opacity=".22"/><rect x="${x + w * 0.45}" y="${y + H * 0.08}" width="3" height="${H * 0.2}" fill="rgba(230,225,210,.15)"/>`;
      if (r() < 0.6) o += `<circle cx="${x + w * 0.47}" cy="${y - H * 0.28}" r="3" fill="#ffdc8a"/>`;
    }
    o += `<rect y="${H * 0.78}" width="${W}" height="${H * 0.22}" fill="#3a2a22"/>`;
    for (let x = 0; x < W; x += 26) o += `<rect x="${x}" y="${H * 0.78}" width="24" height="${H * 0.22}" fill="${r() < 0.5 ? '#46342a' : '#3f2e25'}"/>`;
    for (let x = 60; x < W; x += 240) o += `<rect x="${x}" y="${H * 0.72}" width="14" height="${H * 0.1}" rx="5" fill="#222"/>`;
  } else if (p.id === 'snow') {
    // a village under snow: lit windows, white roofs, pines with snow on
    o += `<rect width="${W}" height="${H}" fill="${p.near}"/><rect width="${W}" height="${H * 0.12}" fill="#d6e0ee"/>`;
    for (let x = 0; x < W;) {
      if (r() < 0.3) { const h = 50 + r() * 50; o += `<polygon points="${x},${H * 0.5} ${x + 18},${H * 0.5 - h} ${x + 36},${H * 0.5}" fill="#1f3a34"/><polygon points="${x + 8},${H * 0.5 - h * 0.6} ${x + 18},${H * 0.5 - h} ${x + 28},${H * 0.5 - h * 0.6}" fill="#f7fbff"/>`; x += 40; continue; }
      const w = 70 + r() * 60, h = 60 + r() * 50, base = H * 0.55, wall = pick(['#5a4048', '#6b4a3a', '#3f4a66', '#7a3e3a']);
      o += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${wall}"/><polygon points="${x - 8},${base - h + 2} ${x + w / 2},${base - h - w * 0.42} ${x + w + 8},${base - h + 2}" fill="#f7fbff"/>`;
      for (let k = 0; k < 2; k++) if (r() < 0.75) o += `<rect x="${x + 10 + k * (w - 34)}" y="${base - h + 16}" width="14" height="16" fill="${p.lit}" opacity="${0.7 + r() * 0.3}"/>`;
      o += `<rect x="${x + w * 0.42}" y="${base - 26}" width="${w * 0.16}" height="26" fill="#2a1e1e"/>`;
      x += w + 8 + r() * 14;
    }
    o += `<rect y="${H * 0.55}" width="${W}" height="${H * 0.45}" fill="#f2f6fc"/><path d="M0 ${H * 0.75} Q ${W * 0.25} ${H * 0.68} ${W * 0.5} ${H * 0.76} T ${W} ${H * 0.74}" stroke="rgba(140,160,200,.35)" stroke-width="10" fill="none"/>`;
    for (let x = 30; x < W; x += 180) o += `<rect x="${x}" y="${H * 0.5}" width="4" height="${H * 0.12}" fill="#222"/><circle cx="${x + 2}" cy="${H * 0.5}" r="7" fill="#ffe0a0" opacity=".9"/>`;
  } else if (p.id === 'coast') {
    // surf at the top, a band of wet sand, then dry sand
    o += `<defs><linearGradient id="cw${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.far}"/><stop offset="1" stop-color="#5fb3c9"/></linearGradient></defs>`;
    o += `<rect width="${W}" height="${H}" fill="#e6cf9f"/><rect width="${W}" height="${H * 0.66}" fill="#b99d70"/><rect width="${W}" height="${H * 0.3}" fill="url(#cw${seed})"/>`;
    let d = `M0 ${H * 0.3}`;
    for (let x = 0; x < W; x += 200) d += ` Q ${x + 100} ${H * (0.335 + r() * 0.05)} ${x + 200} ${H * 0.3}`;
    o += `<path d="${d} V${H * 0.26} H0Z" fill="rgba(255,255,255,.7)"/><path d="${d}" stroke="rgba(90,70,40,.18)" stroke-width="10" fill="none" transform="translate(0 ${H * 0.035})"/>`;
    for (let i = 0; i < 30; i++) o += `<path d="M${r() * W} ${H * (0.05 + r() * 0.2)} q 10 -4 20 0" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none"/>`;
    for (let i = 0; i < 40; i++) o += `<ellipse cx="${r() * W}" cy="${H * (0.72 + r() * 0.26)}" rx="${3 + r() * 4}" ry="${2 + r() * 2}" fill="${pick(['#f6efe4', '#e8b8a8', '#d9c7a8'])}"/>`;
    for (let i = 0; i < 3; i++) { const x = 260 + i * 520 + r() * 160, y = H * (0.9 + r() * 0.06); o += `<path d="M${x - 50} ${y} q 50 -14 100 -4" stroke="#8a6a48" stroke-width="9" stroke-linecap="round" fill="none"/>`; }
    for (let i = 0; i < 4; i++) { const x = r() * W, y = H * (0.8 + r() * 0.15); o += `<path d="M${x} ${y - 9} L${x + 3} ${y - 2} L${x + 10} ${y - 2} L${x + 4} ${y + 2} L${x + 6} ${y + 9} L${x} ${y + 5} L${x - 6} ${y + 9} L${x - 4} ${y + 2} L${x - 10} ${y - 2} L${x - 3} ${y - 2}Z" fill="#e8835a"/>`; }
  } else if (p.id === 'ocean') {
    o += `<defs><linearGradient id="ow${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.far}"/><stop offset="1" stop-color="${p.near}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#ow${seed})"/>`;
    for (let i = 1; i < 26; i++) {
      const q = i / 26, y = H * Math.pow(q, 1.4);
      let d = `M0 ${y}`;
      for (let x = 0; x <= W; x += 60) d += ` q 15 ${-3 - q * 8} 30 0 t 30 0`;
      o += `<path d="${d}" stroke="rgba(255,255,255,${(0.04 + q * 0.1).toFixed(3)})" stroke-width="${1 + q * 2.5}" fill="none"/>`;
    }
    const bx = 300 + r() * 900;
    o += `<path d="M${bx} ${H * 0.1} h70 l-12 14 h-46z" fill="#2a1d18"/><polygon points="${bx + 34},${H * 0.1 - 4} ${bx + 34},${H * 0.1 - 70} ${bx + 68},${H * 0.1 - 4}" fill="rgba(240,235,225,.85)"/>`;
  } else {
    for (let x = 0; x < W;) {
      const w = 40 + r() * 80, h = 90 + r() * 240;
      o += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="${p.near}"/>`;
      for (let yy = H - h + 14; yy < H - 10; yy += 18) for (let xx = x + 7; xx < x + w - 8; xx += 13) if (r() < 0.35) o += `<rect x="${xx}" y="${yy}" width="6" height="9" fill="${p.lit}" opacity="${0.4 + r() * 0.6}"/>`;
      if (r() < 0.2) o += `<rect x="${x + w / 2 - 2}" y="${H - h - 30}" width="4" height="30" fill="${p.near}"/><circle cx="${x + w / 2}" cy="${H - h - 32}" r="3" fill="#ff4a4a"/>`;
      x += w + 3;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${o}</svg>`;
}
function farSVG(p, seed) {
  const r = rng(seed);
  if (p.id === 'lake') {
    // snow-capped peaks behind the water
    let o = '';
    for (let x = -100; x < 1700; x += 150 + r() * 120) {
      const w = 140 + r() * 120, top = 40 + r() * 140, h = 400 - top;
      const rid = [[x - w, 400], [x - w * 0.62, top + h * (0.45 + r() * 0.1)], [x - w * 0.4, top + h * (0.32 + r() * 0.1)], [x - w * 0.18, top + h * (0.12 + r() * 0.08)], [x - w * 0.06, top + h * 0.06], [x, top], [x + w * 0.1, top + h * 0.1], [x + w * 0.22, top + h * (0.08 + r() * 0.1)], [x + w * 0.45, top + h * (0.35 + r() * 0.1)], [x + w * 0.7, top + h * (0.5 + r() * 0.1)], [x + w, 400]];
      o += `<polygon points="${rid.map((q) => q.map((v) => v.toFixed(0)).join(',')).join(' ')}" fill="${r() < 0.5 ? p.far : '#6b7fa0'}"/><polygon points="${x - w * 0.22},${top + h * 0.22} ${x},${top} ${x + w * 0.22},${top + h * 0.22} ${x + w * 0.08},${top + h * 0.17} ${x - w * 0.06},${top + h * 0.24}" fill="#f3f6fb"/>`;
    }
    return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${o}</svg>`;
  }
  if (p.id === 'desert') {
    // flat-topped mesas
    let o = '';
    for (let x = 0; x < 1600; x += 180 + r() * 220) { const w = 120 + r() * 220, top = 180 + r() * 120; o += `<path d="M${x} 400 L${x + 30} ${top} H${x + w - 30} L${x + w} 400Z" fill="${p.far}"/><path d="M${x + 30} ${top} H${x + w - 30} l -6 14 H${x + 36}Z" fill="rgba(255,220,180,.35)"/>`; }
    return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect y="370" width="1600" height="30" fill="${p.far}"/>${o}</svg>`;
  }
  if (p.id === 'snow') {
    let d = 'M0 400 L0 260';
    for (let x = 0; x <= 1600; x += 200) d += ` Q ${x + 100} ${170 + r() * 80} ${x + 200} ${240 + r() * 40}`;
    return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="${d} L1600 400Z" fill="${p.far}"/></svg>`;
  }
  if (p.water) {
    // flat sea to the horizon and a lighthouse on its rock
    const lx = 260 + r() * 400, hz = 100;
    const day = !p.night;
    return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><rect y="${hz}" width="1600" height="${400 - hz}" fill="${p.far}"/>
      <rect y="${hz}" width="1600" height="6" fill="rgba(255,255,255,.18)"/>
      <path d="M${lx - 90} ${hz + 2} Q ${lx - 40} ${hz - 22} ${lx} ${hz - 18} Q ${lx + 50} ${hz - 16} ${lx + 100} ${hz + 2}Z" fill="${day ? '#4b5a63' : '#120f1c'}"/>
      <rect x="${lx - 7}" y="${hz - 78}" width="14" height="62" fill="${day ? '#ece6da' : '#1a1624'}"/><rect x="${lx - 7}" y="${hz - 54}" width="14" height="10" fill="${day ? '#b8382e' : '#1a1624'}"/>
      <circle class="lamp" cx="${lx}" cy="${hz - 82}" r="6" fill="#ffe7a0"/></svg>`;
  }
  let d = 'M0 400 L0 200';
  let y0 = 210;
  for (let x = 0; x <= 1600; x += 40) { y0 = Math.max(120, Math.min(300, y0 + (r() - 0.5) * 50)); d += ` L${x} ${y0.toFixed(0)}`; }
  return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="${d} L1600 400Z" fill="${p.far}"/></svg>`;
}

// a tissue-paper cloud: a flat bottom and a run of torn bumps over the top
function cloudPath() {
  const pts = ['2% 100%'];
  const n = 4 + Math.floor(Math.random() * 3);
  for (let i = 0; i <= n * 12; i++) {
    const u = i / (n * 12), k = (u * n) % 1, bump = Math.sqrt(Math.sin(k * Math.PI));
    const env = Math.sin(u * Math.PI) ** 0.6;
    pts.push(`${(2 + u * 96).toFixed(1)}% ${(100 - (30 + bump * 45) * env - Math.random() * 3).toFixed(1)}%`);
  }
  pts.push('98% 100%');
  return `polygon(${pts.join(',')})`;
}

// each land layer becomes a still image with its torn edge and cut-paper shadow baked in,
// so moving it never re-runs the filter
const TORN_DEFS = `<defs><filter id="t" x="-2%" y="-8%" width="104%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/><feDropShadow in="d" dx="0" dy="-3" stdDeviation="3" flood-color="#140c08" flood-opacity=".3"/></filter></defs>`;
function asImg(svg) {
  const s = svg.replace('xmlns="http://www.w3.org/2000/svg">', `xmlns="http://www.w3.org/2000/svg">${TORN_DEFS}<g filter="url(#t)">`).replace(/<\/svg>$/, '</g></svg>');
  return `<img alt="" src="data:image/svg+xml,${encodeURIComponent(s)}">`;
}

export default function plane(root, ctx) {
  root.classList.add('sc-plane');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Kalam:wght@400;700', 'Patrick+Hand', 'Reenie+Beanie', 'La+Belle+Aurore', 'Gochi+Hand', 'Nanum+Pen+Script', 'Gaegu:wght@700', 'Mynerve');
  const sky = el('div', 'sky', root);
  // the sky is four sheets of coloured paper, each torn along its lower edge
  const bands = [100, 80, 62, 35].map((hgt) => {
    const b = el('div', 'band kk-cut', sky); b.style.height = hgt + '%';
    const sh = el('div', 'kk-paper', b); Object.assign(sh.style, { position: 'absolute', inset: 0, clipPath: hgt < 100 ? tornPath('b', 3.2, 3) : 'none' });
    return sh;
  });
  const stars = el('div', 'stars', root);
  const sun = el('div', 'sun', root);
  const sunRing = el('div', 'ring kk-paper', sun); sunRing.style.clipPath = 'polygon(50% 0, 69% 4%, 85% 15%, 96% 31%, 100% 50%, 96% 69%, 85% 85%, 69% 96%, 50% 100%, 31% 96%, 15% 85%, 4% 69%, 0 50%, 4% 31%, 15% 15%, 31% 4%)';
  const sunDisc = el('div', 'kk-paper kk-halftone', sun); sunDisc.style.setProperty('--dots', '.12');
  sunDisc.style.clipPath = `polygon(${Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283, rr = 49 + rand(-1.3, 1.3); return `${(50 + Math.cos(a) * rr).toFixed(1)}% ${(50 + Math.sin(a) * rr).toFixed(1)}%`; }).join(',')})`;
  const world = el('div', null, root);
  Object.assign(world.style, { position: 'absolute', inset: '-4%' });
  const glint = el('div', 'glint', root);
  const lhLamp = el('div', 'lhlamp', root);
  const fx = el('div', null, root); // bottles, sand, lanterns, gulls
  Object.assign(fx.style, { position: 'absolute', inset: 0 });
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const near = i >= 4;
    const c = el('div', 'cloud', near ? root : world);
    const w = near ? rand(50, 80) : rand(18, 34);
    Object.assign(c.style, { width: w + 'vmax', height: w * 0.32 + 'vmax', top: (near ? rand(78, 92) : rand(5, 40)) + '%', opacity: near ? 0.22 : 0.85, zIndex: near ? 6 : 0, clipPath: cloudPath() });
    return { el: c, x: rand(-0.3, 1.2), speed: near ? 0.16 : rand(0.012, 0.03), w };
  });
  const tinies = Array.from({ length: 3 }, () => {
    const t = el('div', 'tiny', world);
    t.innerHTML = PLANE;
    return { el: t, x: rand(0, 1), y: rand(0.12, 0.45), s: rand(0.5, 1), sp: rand(0.01, 0.03) };
  });
  const lead = el('div', 'lead', root);
  lead.innerHTML = PLANE;
  lead.style.opacity = 0;
  const fog = el('div', 'fog', root);
  const beam = el('div', 'beam', root);
  const snowfall = el('div', 'snowfall', root);
  const train = el('div', 'train', world);
  train.innerHTML = TRAIN(pick(['#c8323a', '#2d5a8a', '#2f6b4f']));
  let trainX = -1, snowY = 0;

  const seq = sequencer();
  let W = 800, H = 600, t = 0, speed = 1, lands = [], P = PLACES[0];
  let placeI = Math.floor(rand(0, PLACES.length)), cur = null, said = -1, zipped = -1, hand = Math.floor(rand(0, HANDS.length)), paper = 0, lastSpot = -1, since = 0, lastChorus = null, beachSand = chance(0.5);
  let floats = [], gulls = [], lanterns = [], timers = [];
  const later = (s, fn) => timers.push({ at: t + (still ? 0 : s), fn });

  // ---- where we are ----
  function setPlace(i) {
    const base = PLACES[((i % PLACES.length) + PLACES.length) % PLACES.length];
    P = base.id === 'ocean' && chance(0.45) ? { ...base, ...MOONLIT } : base;
    [P.sky[3], P.sky[2], P.sky[1], P.sky[0]].forEach((c, i) => bands[i].style.setProperty('--c', c));
    sunDisc.style.setProperty('--c', P.sun); sunRing.style.setProperty('--c', P.sun);
    sun.style.top = P.sunY + '%';
    stars.style.opacity = P.night ? 1 : 0;
    glint.style.opacity = P.glint ? 0.8 : 0;
    if (P.glint) glint.style.setProperty('--gl', P.glint);
    tinies.forEach((p) => (p.el.style.display = P.water ? 'none' : ''));
    const seed = Math.floor(rand(1, 99999));
    lands.forEach((o) => { o.far.remove(); o.near.remove(); });
    const far = el('div', 'land', world), near = el('div', 'land', world);
    const fs = asImg(farSVG(P, seed)), ns = asImg(placeSVG(P, seed));
    far.innerHTML = fs + fs;
    near.innerHTML = ns + ns;
    // the lighthouse sits where farSVG's first random number put it
    lands = [{ far, near, x: rand(0, 5), lx: P.water ? 260 + rng(seed)() * 400 : null }];
    world.appendChild(train); // the train runs in front of the land
    train.style.display = P.id === 'rail' ? 'block' : 'none';
    trainX = -1;
    snowfall.style.opacity = P.snow && !still ? 0.85 : 0;
    layoutLand();
    if (!P.water) { floats.forEach((f) => f.el.remove()); floats = []; gulls.forEach((g) => g.el.remove()); gulls = []; }
    if (!P.night) { lanterns.forEach((l) => l.el.remove()); lanterns = []; }
  }
  // how high the far hills and the near land sit, as fractions of the world (inset -4%)
  const fracs = () => {
    const wide = H < W;
    if (P.id === 'coast') return { far: 0.3, near: wide ? 0.5 : 0.56 }; // a deep beach, horizon up high
    return { far: 0.44, near: wide ? 0.62 : 0.66 };
  };
  function layoutLand() {
    const tw = Math.max(W, H * 1.8), f = fracs();
    for (const L of lands) {
      Object.assign(L.far.style, { top: f.far * 100 + '%', height: '48%', width: tw * 2 + 'px' });
      Object.assign(L.near.style, { top: f.near * 100 + '%', height: (1.04 - f.near) * 100 + '%', width: tw * 2 + 'px' });
      L.far.querySelectorAll('img').forEach((s) => (s.style.width = tw + 'px'));
      L.near.querySelectorAll('img').forEach((s) => (s.style.width = tw + 'px'));
      L.tw = tw;
    }
    glint.style.top = (-0.04 + 1.08 * (f.far + 0.12)) * 100 + '%';
  }
  // the near land's top edge and height, in root pixels
  const nearTop = () => -0.04 * H + 1.08 * H * fracs().near;
  const nearH = () => 1.08 * H * (1.04 - fracs().near);
  function size() { W = root.clientWidth; H = root.clientHeight; layoutLand(); }
  size();
  setPlace(placeI);
  const ro = new ResizeObserver(size);
  ro.observe(root);

  // punch through a cloud bank into the next place
  function travel() {
    placeI += 1;
    if (still) { setPlace(placeI); return; }
    // a quick pass, never a full white-out: the place change hides under 80% cloud
    anim(fog, [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 0.8, transform: 'scale(1)', offset: 0.45 }, { opacity: 0.8, offset: 0.55 }, { opacity: 0, transform: 'scale(.8)' }], { duration: 1200, easing: 'ease-in-out' });
    anim(world, [{ scale: 1 }, { scale: 1.12, offset: 0.45 }, { scale: 0.96, offset: 0.55 }, { scale: 1 }], { duration: 1200, easing: 'ease-in-out', composite: 'add' });
    const next = placeI;
    later(0.6, () => setPlace(next));
  }

  // ---- what each line arrives as ----
  const bs = () => Math.max(26, Math.min(W, H) * 0.065);

  function splash(x, y, n = 14) {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const d = el('div', 'splash', fx);
      const a = rand(-2.7, -0.45), v = rand(30, 80);
      anim(d, [{ transform: `translate(${x}px, ${y}px)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * v}px, ${y + Math.sin(a) * v}px)`, opacity: 0.9, offset: 0.5 }, { transform: `translate(${x + Math.cos(a) * v * 1.4}px, ${y + Math.sin(a) * v * 0.2 + 22}px)`, opacity: 0 }],
        { duration: rand(500, 850), easing: 'ease-out' }).finished.then(() => d.remove(), () => d.remove());
    }
  }

  function makeFloat(x, y, glass) {
    const f = el('div', 'float', fx);
    f.innerHTML = BOTTLE(glass);
    const o = { el: f, x, y, ph: rand(6), rot: rand(-25, 25), alpha: 1, leaving: false, vx: 0, ride: true };
    floats.push(o);
    return o;
  }

  function noteSlot() {
    const tall = W < H;
    const opts = tall ? [[0.07, 0.07, 0.86, 0.34], [0.07, 0.17, 0.86, 0.34], [0.1, 0.12, 0.8, 0.3]]
      : [[0.05, 0.06, 0.46, 0.44], [0.49, 0.06, 0.46, 0.44], [0.27, 0.1, 0.46, 0.42]];
    let i; do { i = Math.floor(rand(0, opts.length)); } while (i === lastSpot && opts.length > 1);
    lastSpot = i;
    return opts[i];
  }

  // a bottle and the note out of it: at sea a plane dives in and becomes the bottle;
  // on the beach the bottle rides in on the surf
  function bottleLine(l, chorus) {
    const N = chorus ? { ...NOTES[0] } : pick(NOTES);
    return fontReady(N.fam, N.w).then(() => {
      const [sx, sy, sw, sh] = noteSlot();
      const nw = W * sw, nh = H * sh;
      const note = el('div', 'note ' + N.cls, fx);
      Object.assign(note.style, { left: W * sx + 'px', top: H * sy + 'px', width: nw + 'px', height: nh + 'px', '--nh': nh + 'px', rotate: rand(-5, 5).toFixed(1) + 'deg' });
      el('div', 'roll', note);
      const pg = el('div', 'pg', note);
      el('div', 'roll', note);
      const txt = el('div', 'txt', pg);
      txt.style.color = N.ink;
      const lyr = lyric(txt, l, { family: N.fam, weight: N.w, lineHeight: N.lh, maxSize: Math.min(110, nh * 0.32), gap: 0.24, fill: 0.92 });
      if (N.cls === 'lined') pg.style.setProperty('--lh', lyr.size * N.lh + 'px');
      // where the bottle ends up: below the note, on the water
      const atSea = P.id !== 'coast';
      const bx = clamp(W * (sx + sw * rand(0.15, 0.85)) - bs() / 2, W * 0.04, W * 0.92);
      const by = atSea ? clamp(nearTop() + nearH() * rand(0.12, 0.35), H * 0.6, H * 0.84) : nearTop() + nearH() * 0.2;
      const f = makeFloat(bx, by - bs() * 2.1, pick(['#3f8a58', '#4e7e9a', '#7a5a2e', '#2f6d6a']));
      const open = atSea ? 0.5 : 0.75;
      if (!still) {
        if (atSea) {
          // the plane dives into the sea right where the bottle comes up
          f.el.style.opacity = 0;
          lead.style.opacity = 1;
          anim(lead, [
            { transform: `translate(${-W * 0.1}px, ${H * 0.15}px) rotate(5deg) scale(.7)` },
            { transform: `translate(${bx - W * 0.1}px, ${by - H * 0.2}px) rotate(25deg) scale(.8)`, offset: 0.6 },
            { transform: `translate(${bx}px, ${by}px) rotate(48deg) scale(.5)`, opacity: 1 },
          ], { duration: 520, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' }).finished.then(() => { lead.style.opacity = 0; }, () => {});
          later(0.5, () => { splash(bx + bs() / 2, by, 18); f.el.style.opacity = 1; anim(f.el, [{ translate: '0 26px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
        } else {
          // washed in on the surf
          f.ride = false;
          const from = bx < W / 2 ? -W * 0.15 : W * 1.1;
          f.x = from;
          f.slide = { from, to: bx, t0: t, d: 0.9 };
          later(0.85, () => splash(bx + bs() / 2, by, 10));
        }
        f.el.querySelectorAll('.cork').forEach((c) => later(open - 0.1, () => anim(c, [{ transform: 'none', opacity: 1 }, { transform: 'translate(14px, -36px) rotate(220deg)', opacity: 1, offset: 0.6 }, { transform: 'translate(22px, 26px) rotate(300deg)', opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' })));
        anim(note, [{ clipPath: 'inset(48% 0 48% 0)', transform: 'translateY(6%) scale(.94)', opacity: 0 }, { clipPath: 'inset(36% 0 36% 0)', opacity: 0.9, offset: 0.3 }, { clipPath: 'inset(0 0 0 0)', transform: 'none', opacity: 1 }], { duration: 620, delay: open * 1000, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      }
      return {
        lyr, el: note, ph: rand(6),
        retire() {
          anim(note, [{ clipPath: 'inset(0 0 0 0)', opacity: 1 }, { clipPath: 'inset(50% 0 50% 0)', opacity: 0.6 }], { duration: still ? 10 : 450, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).finished.then(() => note.remove(), () => note.remove());
          f.leaving = true; f.vx = atSea ? rand(-20, 20) : -rand(10, 30);
        },
      };
    });
  }

  // written with a stick in the wet sand; a wave takes it
  function sandLine(l) {
    const Hd = pick([HANDS[0], HANDS[1], HANDS[2], HANDS[4]]);
    return fontReady(Hd.family, Hd.weight).then(() => {
      const tall = W < H;
      const top = nearTop() + nearH() * (tall ? 0.22 : 0.24), bot = Math.min(H * (tall ? 0.9 : 0.93), nearTop() + nearH() * 0.88);
      const box = el('div', 'sand', fx);
      const bw = W * (tall ? 0.9 : 0.78);
      Object.assign(box.style, { left: W * (tall ? 0.07 : 0.11) + 'px', top: top + 'px', width: bw + 'px', height: bot - top + 'px', transform: `perspective(${tall ? 700 : 1100}px) rotateX(${tall ? 32 : 24}deg)` });
      const txt = el('div', 'txt', box);
      const lyr = lyric(txt, l, { family: Hd.family, weight: Hd.weight, lineHeight: 1.0, maxSize: (bot - top) * (tall ? 0.55 : 0.62), gap: 0.3, fill: 0.95, entrance: false, hero: false });
      const o = {
        lyr, el: box, x: 0, sand: true,
        retire() {
          o.gone = true;
          if (still) { box.remove(); return; }
          const wv = el('div', 'wave', fx);
          const wt = nearTop() + nearH() * 0.22, wh = bot - wt + H * 0.04;
          Object.assign(wv.style, { top: wt + 'px', height: wh + 'px' });
          anim(wv, [{ clipPath: 'inset(0 0 100% 0)', opacity: 0.9 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1, offset: 0.45 }, { clipPath: 'inset(0 0 70% 0)', opacity: 0 }], { duration: 1800, easing: 'ease-in-out' }).finished.then(() => wv.remove(), () => wv.remove());
          anim(box, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 1300, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
        },
      };
      return o;
    });
  }

  // the plane swoops in and unfolds into a sheet
  function sheetLine(l, chorus) {
    const Hd = HANDS[hand++ % HANDS.length];
    const Pp = PAPERS[paper++ % PAPERS.length];
    return fontReady(Hd.family, Hd.weight).then(() => {
      const tall = W < H;
      const spots = tall ? [[0.5, 0.28], [0.5, 0.4], [0.5, 0.34]] : [[0.3, 0.36], [0.7, 0.34], [0.5, 0.3], [0.36, 0.46], [0.64, 0.44]];
      let si; do { si = Math.floor(rand(0, spots.length)); } while (si === lastSpot && spots.length > 1);
      lastSpot = si;
      const [fxp, fyp] = chorus ? [0.5, 0.36] : spots[si];
      const sw = Math.min(tall ? W * rand(0.8, 0.9) : W * (chorus ? 0.6 : rand(0.36, 0.5)), H * 0.95), shh = sw * (tall ? 0.78 : 0.62);
      const sh = el('div', 'sheet ' + Pp.cls, root);
      const lhPx = Math.round(sw * (tall ? 0.12 : 0.1));
      Object.assign(sh.style, { width: sw + 'px', height: shh + 'px', left: clamp(fxp * W - sw / 2, W * 0.03, W * 0.97 - sw) + 'px', top: clamp(fyp * H - shh / 2, H * 0.04, H * 0.8 - shh) + 'px' });
      sh.style.setProperty('--lh', lhPx + 'px');
      sh.style.setProperty('--ink', Pp.ink);
      if (Pp.cls === 'air' || Pp.cls === 'post') el('div', 'stamp', sh);
      if (Pp.cls === 'post') {
        // padding in px: a % would be of the screen, not the card
        sh.style.padding = `${shh * 0.13}px ${sw * 0.47}px ${shh * 0.13}px ${sw * 0.06}px`;
        const pm = el('div', 'pmark', sh);
        pm.textContent = P.id.toUpperCase().slice(0, 6);
        const ad = el('div', 'addr', sh);
        ad.style.font = `${Hd.weight} ${Math.round(shh * 0.064)}px ${Hd.family}`;
        ad.style.color = Pp.ink;
        ['to you,', pick(['the blue house', 'flat 4b', 'wherever you are', 'top floor', 'the end of the road']), pick(['far away', 'over the sea', 'somewhere warm', 'not here'])].forEach((t) => { const i = el('i', null, ad); i.textContent = t; });
      }
      const txt = el('div', 'txt', sh);
      const b = { x: parseFloat(sh.style.left) + sw / 2, y: parseFloat(sh.style.top) + shh / 2 };
      if (!still && !chorus && !P.water && chance(0.3)) catcher(b.x - W * 0.06, b.y - H * 0.03);
      if (!still) {
        lead.style.opacity = 1;
        const fromRight = chance(0.35);
        anim(lead, [
          { transform: `translate(${fromRight ? W * 1.1 : -W * 0.15}px, ${b.y + H * 0.2}px) rotate(${fromRight ? 200 : -20}deg) scale(.6)` },
          { transform: `translate(${b.x * (fromRight ? 1.3 : 0.6)}px, ${b.y - H * 0.08}px) rotate(-6deg) scale(.9)`, offset: 0.6 },
          { transform: `translate(${b.x - W * 0.06}px, ${b.y - H * 0.03}px) rotate(4deg) scale(1)` },
        ], { duration: 650, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }).finished.then(() => { lead.style.opacity = 0; }, () => {});
      }
      anim(sh, [
        { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 0 },
        { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 1, offset: 0.45 },
        { clipPath: 'polygon(30% 20%, 80% 35%, 70% 85%, 15% 65%)', offset: 0.75 },
        { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 1 },
      ], { duration: still ? 10 : 1100, easing: 'cubic-bezier(.3,.7,.3,1)' });
      const lyr = lyric(txt, l, { family: Hd.family, weight: Hd.weight, lineHeight: Hd.lh, maxSize: shh * (Pp.cls === 'post' ? 0.2 : 0.24), gap: 0.26 });
      if (!chorus && chance(0.22)) gust(lyr);
      const postable = P.id === 'town' || P.id === 'snow';
      return { lyr, el: sh, rot: chorus ? rand(-2, 2) : rand(-7, 7), ph: rand(0, 6), sheet: true, retire() { if (postable && chance(0.45)) post(sh); else flyAway(sh); } };
    });
  }

  function flyAway(sh) {
    const b = sh.getBoundingClientRect(), rb = root.getBoundingClientRect();
    const cx = b.left - rb.left + b.width / 2, cy = b.top - rb.top + b.height / 2;
    anim(sh, [{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 1 }, { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 1, offset: 0.7 }, { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 0 }],
      { duration: still ? 200 : 520, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'forwards' }).finished.then(() => sh.remove(), () => sh.remove());
    if (still) return;
    const p = el('div', 'lead', root);
    p.innerHTML = PLANE;
    anim(p, [
      { transform: `translate(${cx - 40}px, ${cy - 20}px) rotate(-8deg) scale(.6)`, opacity: 0 },
      { transform: `translate(${cx - 30}px, ${cy - 30}px) rotate(-12deg) scale(.8)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${W * 0.75}px, ${H * 0.2}px) rotate(-18deg) scale(.4)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${W * 1.05}px, ${H * 0.12}px) rotate(-10deg) scale(.15)`, opacity: 0 },
    ], { duration: 2200, delay: 380, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' }).finished.then(() => p.remove(), () => p.remove());
  }

  // the chorus: a flock writes it across the sky, one plane per word
  function skyLine(l) {
    const F = pick(SKYFACES);
    return fontReady(F.family, F.weight).then(() => {
      const tall = W < H;
      const box = el('div', 'skyline', root);
      Object.assign(box.style, tall ? { left: '8%', width: '84%', top: '8%', height: '40%' } : { left: '7%', width: '86%', top: '7%', height: '42%' });
      const txt = el('div', 'txt', box);
      const lyr = lyric(txt, l, { family: F.family, weight: F.weight, lineHeight: 1.05, maxSize: H * 0.2, gap: 0.3, fill: 0.84, entrance: false }); // marker glyphs overhang their boxes: leave room
      return {
        lyr, el: box, sky: true,
        retire() {
          anim(box, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(-4%, -6%) scale(1.06)' }], { duration: still ? 10 : 420, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
        },
      };
    });
  }

  // a little plane runs along under a word as it's written in smoke
  function zip(span) {
    if (still || !span) return;
    const b = span.getBoundingClientRect(), rb = root.getBoundingClientRect();
    const x0 = b.left - rb.left, x1 = b.right - rb.left, y = b.top - rb.top + b.height * 0.55;
    const p = el('div', 'tiny', root);
    p.innerHTML = PLANE;
    p.style.zIndex = 5;
    anim(p, [{ transform: `translate(${x0 - 30}px, ${y}px) scale(1.2) rotate(-4deg)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${x1}px, ${y - 6}px) scale(1.2) rotate(-8deg)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${x1 + W * 0.15}px, ${y - H * 0.08}px) scale(.8) rotate(-14deg)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.3,0,.5,1)' }).finished.then(() => p.remove(), () => p.remove());
  }

  function flock(n = 8) {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const p = el('div', 'tiny', root);
      p.innerHTML = PLANE;
      p.style.zIndex = i % 3 ? 2 : 7;
      const y = rand(0.08, 0.6) * H, s = i % 3 ? rand(0.8, 1.6) : rand(2.4, 3.4);
      anim(p, [{ transform: `translate(${-W * 0.15}px, ${y}px) scale(${s}) rotate(-6deg)` }, { transform: `translate(${W * 1.15}px, ${y - rand(20, 110)}px) scale(${s}) rotate(-10deg)` }],
        { duration: rand(2200, 3600) / (s > 2 ? 1.6 : 1), delay: i * 140, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'backwards' }).finished.then(() => p.remove(), () => p.remove());
    }
  }

  function lantern(x, y) {
    const e = el('div', 'lantern', fx);
    const o = { el: e, x: x ?? rand(0.05, 0.95) * W, y: y ?? H * rand(0.8, 1.05), v: rand(14, 30), s: rand(0.6, 1.4), ph: rand(6) };
    lanterns.push(o);
  }

  // ---- extras along the way ----
  const hd = () => HANDS[hand++ % HANDS.length];

  // a gust scatters the words; they blow back in and settle
  function gust(lyr, d = chance(0.5) ? 1 : -1) {
    if (still) return;
    lyr.spans.forEach((sp, i) => {
      anim(sp, [{ translate: `${d * rand(0.25, 0.6) * W}px ${rand(-0.22, 0.22) * H}px`, rotate: `${rand(-90, 90).toFixed(0)}deg`, opacity: 0 }, { translate: '0px 0px', rotate: '0deg' }],
        { duration: rand(900, 1400), delay: 250 + i * 70, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
    });
    for (let i = 0; i < 8; i++) {
      const k = el('div', 'streak', root);
      const y = rand(0.1, 0.8) * H, from = d > 0 ? W * 1.1 : -W * 0.3, to = d > 0 ? -W * 0.3 : W * 1.1;
      anim(k, [{ transform: `translate(${from}px, ${y}px)`, opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { transform: `translate(${to}px, ${y + rand(-30, 30)}px)`, opacity: 0 }],
        { duration: rand(500, 900), delay: i * 70, easing: 'ease-in-out', fill: 'backwards' }).finished.then(() => k.remove(), () => k.remove());
    }
  }

  // a hand reaches up from below and catches the plane
  function catcher(x, y) {
    if (still) return;
    const h = el('div', 'hand', root);
    h.innerHTML = HAND(pick(SKINS), pick(['#3b4f7a', '#7a3b3b', '#3f5f45', '#d9cdb4', '#2b2b2b']));
    const hw = Math.min(W, H) * 0.15;
    const hx = x - hw * 0.45, hy = y - hw * 0.15;
    anim(h, [{ transform: `translate(${hx}px, ${H * 1.05}px) rotate(8deg)` }, { transform: `translate(${hx}px, ${hy}px) rotate(-4deg)`, offset: 0.35 }, { transform: `translate(${hx}px, ${hy + 6}px) rotate(0deg)`, offset: 0.55 }, { transform: `translate(${hx}px, ${H * 1.05}px) rotate(6deg)` }],
      { duration: 1800, easing: 'cubic-bezier(.3,.7,.3,1)' }).finished.then(() => h.remove(), () => h.remove());
  }

  // in a town or the village the old sheet is folded up and posted
  function post(sh) {
    const box = el('div', 'postbox', root);
    box.innerHTML = POSTBOX;
    const right = chance(0.5);
    box.style[right ? 'right' : 'left'] = W < H ? '10%' : '7%';
    const bw = Math.min(W, H) * 0.12, bh = bw * 132 / 60;
    const slotX = right ? W * (W < H ? 0.9 : 0.93) - bw / 2 : W * (W < H ? 0.1 : 0.07) + bw / 2;
    const slotY = H * 0.97 - bh + bh * 40 / 132;
    const b = sh.getBoundingClientRect(), rb = root.getBoundingClientRect();
    const cx = b.left - rb.left + b.width / 2, cy = b.top - rb.top + b.height / 2;
    if (still) { sh.remove(); box.remove(); return; }
    anim(box, [{ translate: '0 130%' }, { translate: '0 0', offset: 0.2 }, { translate: '0 0', offset: 0.8 }, { translate: '0 130%' }], { duration: 2600, easing: 'cubic-bezier(.3,.7,.3,1)' }).finished.then(() => box.remove(), () => box.remove());
    anim(sh, [
      { transform: sh.style.transform || 'none', clipPath: 'inset(0 0 0 0)', opacity: 1 },
      { transform: `translate(${(slotX - cx) * 0.4}px, ${(slotY - cy) * 0.3}px) scale(.45) rotate(0deg)`, clipPath: 'inset(22% 0 22% 0)', opacity: 1, offset: 0.4 },
      { transform: `translate(${slotX - cx}px, ${slotY - cy - bh * 0.04}px) scale(.12) rotate(0deg)`, clipPath: 'inset(30% 0 30% 0)', opacity: 1, offset: 0.85 },
      { transform: `translate(${slotX - cx}px, ${slotY - cy + bh * 0.04}px) scale(.1)`, clipPath: 'inset(30% 0 30% 0)', opacity: 0 },
    ], { duration: 1500, delay: 250, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'forwards' }).finished.then(() => sh.remove(), () => sh.remove());
  }

  // the lighthouse lamp's place on screen, if it's in view
  function lampAt() {
    const L = lands[0];
    if (!L || L.lx == null) return null;
    const f = fracs(), off = (L.x * W * 0.035) % L.tw;
    let x = -0.04 * W + (L.lx / 1600) * L.tw - off;
    if (x < -0.04 * W - 10) x += L.tw;
    const y = -0.04 * H + 1.08 * H * f.far + (18 / 400) * 0.48 * 1.08 * H;
    return x > 0 && x < W ? { x, y } : null;
  }
  function sweep() {
    if (still || !P.beam) return;
    const at = lampAt();
    if (!at) return;
    Object.assign(beam.style, { left: at.x + 'px', top: at.y + 'px' });
    const ltr = chance(0.5);
    anim(beam, [{ rotate: ltr ? '-176deg' : '-4deg', opacity: 0 }, { opacity: 0.95, offset: 0.15 }, { opacity: 0.95, offset: 0.85 }, { rotate: ltr ? '-4deg' : '-176deg', opacity: 0 }], { duration: 3000, easing: 'ease-in-out' });
  }

  // over the desert and the lake: a hot-air balloon rises with a banner
  function balloonLine(l) {
    const Hd = hd();
    return fontReady(Hd.family, Hd.weight).then(() => {
      const tall = W < H;
      const bw = tall ? W * 0.86 : Math.min(W * 0.5, H * 0.95), bnh = tall ? H * 0.2 : H * 0.25;
      const balH = tall ? H * 0.24 : H * 0.34, balW = balH * 0.67, gap = H * 0.035;
      const spots = [0.3, 0.7, 0.5];
      let si; do { si = Math.floor(rand(0, spots.length)); } while (si === lastSpot);
      lastSpot = si;
      const cx = tall ? W * 0.5 : spots[si] * W;
      const left = clamp(cx - bw / 2, W * 0.03, W * 0.97 - bw), top = H * (tall ? 0.04 : 0.03);
      const rig = el('div', 'flyer', root);
      Object.assign(rig.style, { left: left + 'px', top: top + 'px', width: bw + 'px', height: balH + gap + bnh + 'px' });
      const bal = el('div', null, rig);
      Object.assign(bal.style, { position: 'absolute', left: bw / 2 - balW / 2 + 'px', top: 0, width: balW + 'px', height: balH + 'px' });
      bal.innerHTML = BALLOON(...pick(BALLOON_COLS));
      // ropes from the basket down to the banner's corners
      const by = balH * 138 / 150, bx0 = bw / 2 - balW * 0.12, bx1 = bw / 2 + balW * 0.12;
      const ropes = el('div', 'ropes', rig);
      ropes.innerHTML = `<svg width="${bw}" height="${balH + gap}" viewBox="0 0 ${bw} ${balH + gap}"><path d="M${bx0} ${by} L${bw * 0.08} ${balH + gap} M${bx1} ${by} L${bw * 0.92} ${balH + gap}" stroke="#5a3a20" stroke-width="1.5" fill="none"/></svg>`;
      const ban = el('div', 'banner ' + pick(['cloth', 'silk', 'canvas']), rig);
      Object.assign(ban.style, { left: 0, top: balH + gap + 'px', width: bw + 'px', height: bnh + 'px' });
      ban.style.setProperty('--ink', pick(['#2a1a0e', '#1d3a8f', '#7a1f2b', '#23402c']));
      const txt = el('div', 'txt', ban);
      const lyr = lyric(txt, l, { family: Hd.family, weight: Hd.weight, lineHeight: Hd.lh, maxSize: bnh * 0.42, gap: 0.26 });
      if (!still) anim(rig, [{ transform: `translateY(${H * 0.45}px) scale(.85)`, opacity: 0.5 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.2,1)' });
      return {
        lyr, el: rig, ban, ph: rand(6), flyer: true,
        retire() {
          anim(rig, [{ transform: 'none', opacity: 1 }, { transform: `translate(${rand(-0.12, 0.12) * W}px, ${-H * 1.1}px) scale(.7)`, opacity: 0.5 }], { duration: still ? 10 : 2400, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' }).finished.then(() => rig.remove(), () => rig.remove());
        },
      };
    });
  }

  // over the fields: a kite flies in trailing the line on its ribbon
  function kiteLine(l) {
    const Hd = hd();
    return fontReady(Hd.family, Hd.weight).then(() => {
      const tall = W < H;
      const fromLeft = chance(0.5);
      const kw = tall ? W * 0.2 : H * 0.15, kh = kw * 1.4;
      const kx = tall ? W * 0.4 : fromLeft ? W * 0.07 : W * 0.93 - kw, ky = H * (tall ? 0.03 : 0.05);
      const rbw = tall ? W * 0.88 : W * 0.6, rbh = tall ? H * 0.2 : H * 0.26;
      const rbx = tall ? W * 0.06 : fromLeft ? W * 0.24 : W * 0.16, rby = tall ? ky + kh + H * 0.03 : H * 0.17;
      const kite = el('div', 'flyer', root);
      Object.assign(kite.style, { left: kx + 'px', top: ky + 'px', width: kw + 'px', height: kh + 'px', transformOrigin: '50% 40%' });
      kite.innerHTML = KITE(...pick([['#e8483f', '#f6d55c'], ['#2f74b5', '#f4efe2'], ['#f39ab5', '#8a4fb4'], ['#2e9a7a', '#f2b33d']]));
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      line.setAttribute('class', 'kline');
      line.innerHTML = '<path class="str" stroke="rgba(255,255,255,.85)" stroke-width="1.2" fill="none"/><path class="tail" stroke="#c8323a" stroke-width="2" fill="none"/><g class="bows" fill="#f6d55c"></g>';
      root.appendChild(line);
      const ban = el('div', 'banner ribbon', root);
      Object.assign(ban.style, { left: rbx + 'px', top: rby + 'px', width: rbw + 'px', height: rbh + 'px', transformOrigin: fromLeft || tall ? '0 50%' : '100% 50%' });
      ban.style.setProperty('--rb', pick(['#c8323a', '#2f74b5', '#2e9a7a', '#8a4fb4']));
      ban.style.setProperty('--ink', pick(['#2a1a0e', '#1d3a8f', '#7a1f2b']));
      const txt = el('div', 'txt', ban);
      const lyr = lyric(txt, l, { family: Hd.family, weight: Hd.weight, lineHeight: Hd.lh, maxSize: rbh * 0.42, gap: 0.26 });
      if (!still) {
        anim(kite, [{ translate: `${fromLeft ? -W * 0.3 : W * 0.3}px ${H * 0.3}px`, rotate: fromLeft ? '-30deg' : '30deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 1200, easing: 'cubic-bezier(.2,.7,.2,1)', composite: 'add' });
        anim(ban, [{ clipPath: fromLeft || tall ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, delay: 450, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
        anim(line, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 300, fill: 'backwards' });
      }
      const o = {
        lyr, el: ban, kite, line, ph: rand(6), kx, ky, kw, kh, rbx, rby, rbw, rbh, fromLeft: fromLeft || tall, isKite: true,
        retire() {
          const go = (e) => anim(e, [{ opacity: 1, translate: '0 0' }, { opacity: 0, offset: 0.45 }, { opacity: 0, translate: `0px ${-H * 0.5}px` }], { duration: still ? 10 : 1100, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove());
          [ban, kite, line].forEach(go);
        },
      };
      if (chance(0.45)) gust(lyr, fromLeft ? 1 : -1);
      return o;
    });
  }

  async function onLine(l) {
    const alive = seq.next();
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !l.isGap;
    if (!l.isGap) lastChorus = chorus;
    const moving = turn || since > 5;
    if (moving) { since = 0; travel(); }
    if (chorus && turn) flock(10); else if (chorus && chance(0.5)) flock(4);
    const wasSky = !!cur?.sky;
    // the old line stays up until the new one is ready (no empty sky between lines),
    // except going through a cloud, or when old smoke has to clear for new smoke
    const prev = cur; cur = null;
    let prevGone = false;
    const retirePrev = () => { if (prev && !prevGone) { prevGone = true; prev.retire(); } };
    if (moving || l.isGap) retirePrev();
    zipped = -1;
    // the next place's kind decides how the line arrives (we may still be in the cloud)
    const nextP = moving ? PLACES[((placeI % PLACES.length) + PLACES.length) % PLACES.length] : P;
    if (l.isGap) {
      if (nextP.water) { const f = makeFloat(-60, nearTop() + nearH() * rand(0.15, 0.4), pick(['#3f8a58', '#4e7e9a'])); f.leaving = true; f.vx = rand(40, 70); }
      if (P.night) for (let i = 0; i < 6; i++) lantern();
      if (P.water) sweep();
      flock(3);
      return;
    }
    const id = nextP.id;
    const kind = chorus && (turn || chance(0.5)) ? 'sky'
      : id === 'ocean' || id === 'harbour' ? 'bottle'
      : id === 'coast' ? ((beachSand = !beachSand) ? 'sand' : 'bottle')
      : (id === 'desert' || id === 'lake') && chance(0.6) ? 'balloon'
      : (id === 'fields' || id === 'rail') && chance(0.55) ? 'kite'
      : 'sheet';
    if (moving && !still) await new Promise((ok) => later(0.7, ok)); // come out of the cloud first
    else if (wasSky && !still) { retirePrev(); await new Promise((ok) => later(0.42, ok)); } // old smoke clears fully before anything new shows
    if (!alive()) { retirePrev(); return; }
    const make = kind === 'sky' ? skyLine(l) : kind === 'bottle' ? bottleLine(l, chorus) : kind === 'sand' ? sandLine(l)
      : kind === 'balloon' ? balloonLine(l) : kind === 'kite' ? kiteLine(l) : sheetLine(l, chorus);
    const c = await make;
    if (!alive()) { c.retire(); retirePrev(); return; }
    cur = c;
    // the old one goes as the new one opens (bottles and sheets open a beat after they land)
    if (prev && !prevGone) { if (still || kind === 'sky') retirePrev(); else later(kind === 'bottle' ? 0.45 : 0.15, retirePrev); }
    sun.style.opacity = c.sky ? 0.3 : 1;
    if (P.night && chorus) for (let i = 0; i < 4; i++) lantern();
    if (P.water) later(kind === 'bottle' ? 1.1 : 0.3, sweep);
    if (said >= 0) c.lyr.light(said);
    if (!l.wordTimes?.length) c.lyr.light(c.lyr.spans.length - 1);
  }

  function drop() { if (!cur) return; cur.el.remove(); cur.kite?.remove(); cur.line?.remove(); cur = null; }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) {
      said = index;
      if (!cur) return;
      cur.lyr.light(index);
      if (cur.sky && index > zipped) { zip(cur.lyr.spans[index]); zipped = index; }
    },
    onPause(p) { root.getAnimations({ subtree: true }).forEach((a) => { if (p && a.playState === 'running') a.pause(); else if (!p && a.playState === 'paused') a.play(); }); },
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      // timers run on the song clock, so pausing holds them
      if (timers.length) { const due = timers.filter((x) => x.at <= t); timers = timers.filter((x) => x.at > t); due.forEach((x) => x.fn()); }
      const v = still ? 0 : 1;
      speed += ((P.speed ?? 1) - speed) * Math.min(1, dt * 0.8);
      const sp = speed * v;
      for (const L of lands) {
        L.x += dt * sp;
        L.near.style.transform = `translateX(${-((L.x * W * 0.12) % L.tw).toFixed(1)}px)`;
        L.far.style.transform = `translateX(${-((L.x * W * 0.035) % L.tw).toFixed(1)}px)`;
        if (P.water) { const at = lampAt(); lhLamp.style.display = at ? '' : 'none'; if (at) lhLamp.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`; lhLamp.style.opacity = (0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2))).toFixed(2); } else lhLamp.style.display = 'none';
      }
      for (const c of clouds) {
        c.x -= c.speed * dt * v * (0.4 + speed * 0.6);
        if (c.x < -c.w / 100 - 0.2) c.x = 1.1;
        c.el.style.transform = `translateX(${(c.x * W).toFixed(1)}px)`;
      }
      for (const p of tinies) {
        p.x += p.sp * dt * v;
        if (p.x > 1.1) { p.x = -0.1; p.y = rand(0.12, 0.45); }
        p.el.style.transform = `translate(${(p.x * W).toFixed(1)}px, ${(p.y * H + Math.sin(t + p.y * 9) * 8).toFixed(1)}px) scale(${p.s}) rotate(${Math.sin(t * 0.8 + p.y * 5) * 6 - 6}deg)`;
      }
      if (P.glint) glint.style.backgroundPosition = `0 ${((t * 9) % 9).toFixed(1)}px`;
      // snow over the village
      if (P.snow && !still) {
        snowY += dt;
        const sx = Math.sin(t * 0.5) * 20;
        snowfall.style.backgroundPosition = `${(sx - snowY * 10).toFixed(1)}px ${(snowY * 38).toFixed(1)}px, ${(17 + sx * 0.6).toFixed(1)}px ${(29 + snowY * 24).toFixed(1)}px, ${(40 - sx - snowY * 16).toFixed(1)}px ${(10 + snowY * 60).toFixed(1)}px`;
      }
      // a train along the track now and then
      if (P.id === 'rail') {
        const th = nearH() * 0.11, tw = th * 760 / 46;
        if (trainX === -1) trainX = -tw * rand(0.2, 1);
        trainX += dt * W * (still ? 0 : 0.14);
        if (trainX > W * 1.1) trainX = -tw - rand(W * 0.3, W * 1.4);
        // world is inset -4%, so offset by that
        Object.assign(train.style, { width: tw + 'px', height: th + 'px', transform: `translate(${(trainX + 0.04 * W).toFixed(1)}px, ${(nearTop() + 0.04 * H + nearH() * 0.235 - th).toFixed(1)}px)` });
      }
      // the bottles bob on the water and drift with it
      const ride = W * 0.12 * sp;
      const b = bs();
      fx.style.setProperty('--bs', b + 'px');
      for (const f of floats) {
        if (f.slide) {
          const k = clamp((t - f.slide.t0) / f.slide.d, 0, 1), e = 1 - (1 - k) ** 3;
          f.x = f.slide.from + (f.slide.to - f.slide.from) * e;
          if (k >= 1) { f.slide = null; f.ride = true; }
        } else if (f.ride) f.x -= ride * dt * 0.6;
        if (f.leaving) { f.x += f.vx * dt; f.alpha -= dt * 0.25; }
        const depth = clamp((f.y - H * 0.55) / (H * 0.4), 0.2, 1);
        const bob = Math.sin(t * 1.6 + f.ph) * 4 * depth, roll = f.rot + Math.sin(t * 1.1 + f.ph) * 14;
        f.el.style.transform = `translate(${f.x.toFixed(1)}px, ${(f.y + bob).toFixed(1)}px) scale(${(0.55 + depth * 0.6).toFixed(3)}) rotate(${roll.toFixed(1)}deg)`;
        if (f.leaving) f.el.style.opacity = Math.max(0, f.alpha);
      }
      floats = floats.filter((f) => { const keep = f.alpha > 0 && f.x > -W * 0.3 && f.x < W * 1.3; if (!keep) f.el.remove(); return keep; });
      // gulls over the water
      if (P.water && !still && chance(dt * 0.25) && gulls.length < 5) {
        const g = el('div', 'gull', fx);
        g.innerHTML = GULL;
        g.style.color = P.gull;
        gulls.push({ el: g, x: -0.05, y: rand(0.08, 0.4), v: rand(0.04, 0.08), s: rand(0.7, 1.5), ph: rand(6) });
      }
      for (const g of gulls) {
        g.x += g.v * dt;
        g.el.style.transform = `translate(${(g.x * W).toFixed(1)}px, ${(g.y * H + Math.sin(t * 0.7 + g.ph) * 6).toFixed(1)}px) scale(${g.s}, ${(g.s * (0.4 + 0.6 * Math.abs(Math.sin(t * 6 + g.ph)))).toFixed(3)})`;
      }
      gulls = gulls.filter((g) => { const keep = g.x < 1.1; if (!keep) g.el.remove(); return keep; });
      // paper lanterns drifting up at night
      if (P.night && !still && chance(dt * 0.7) && lanterns.length < 16) lantern();
      for (const o of lanterns) {
        o.y -= o.v * dt; o.x += Math.sin(t * 0.6 + o.ph) * 6 * dt - sp * W * 0.01 * dt;
        o.el.style.transform = `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px) scale(${o.s})`;
        o.el.style.opacity = clamp(o.y / (H * 0.25), 0, 1).toFixed(2);
      }
      lanterns = lanterns.filter((o) => { const keep = o.y > -40; if (!keep) o.el.remove(); return keep; });
      // the current line rides along: sheets on the wind, sand drifting with the beach
      if (cur && !still) {
        if (cur.sheet) cur.el.style.transform = `translate(${(Math.sin(t * 0.7 + cur.ph) * 6).toFixed(1)}px, ${(Math.sin(t * 1.1 + cur.ph) * 9).toFixed(1)}px) rotate(${(cur.rot + Math.sin(t * 0.9 + cur.ph) * 1.6).toFixed(2)}deg)`;
        else if (cur.sand && !cur.gone) { cur.x = Math.max(-W * 0.04, cur.x - ride * dt * 0.35); cur.el.style.translate = `${cur.x.toFixed(1)}px 0`; }
        else if (cur.flyer) { cur.el.style.translate = `${(Math.sin(t * 0.4 + cur.ph) * 10).toFixed(1)}px ${(Math.sin(t * 0.7 + cur.ph) * 8).toFixed(1)}px`; cur.el.style.rotate = `${(Math.sin(t * 0.6 + cur.ph) * 1.6).toFixed(2)}deg`; cur.ban.style.transform = `skewY(${(Math.sin(t * 1.3 + cur.ph) * 1.2).toFixed(2)}deg)`; }
        else if (cur.isKite) {
          const c = cur, bx = Math.sin(t * 0.9 + c.ph) * 10, by = Math.sin(t * 1.4 + c.ph) * 8;
          c.kite.style.translate = `${bx.toFixed(1)}px ${by.toFixed(1)}px`;
          c.kite.style.rotate = `${(Math.sin(t * 1.1 + c.ph) * 7).toFixed(2)}deg`;
          c.el.style.transform = `skewY(${(Math.sin(t * 1.6 + c.ph) * 1.6).toFixed(2)}deg) translateY(${(Math.sin(t * 1.2 + c.ph) * 4).toFixed(1)}px)`;
          // the string runs to a flier below the screen, the tail to the ribbon's near end
          const ax = c.kx + c.kw / 2 + bx, ay = c.ky + c.kh * 0.98 + by;
          const gx = c.fromLeft ? W * 0.02 : W * 0.98;
          c.line.querySelector('.str').setAttribute('d', `M${ax} ${ay - c.kh * 0.4} Q ${(ax + gx) / 2} ${H * 0.7} ${gx} ${H * 1.05}`);
          const ex = c.fromLeft ? c.rbx : c.rbx + c.rbw, ey = c.rby + 4;
          const w1 = Math.sin(t * 3 + c.ph) * 16, w2 = Math.cos(t * 2.4 + c.ph) * 14;
          c.line.querySelector('.tail').setAttribute('d', `M${ax} ${ay} C ${ax + w1} ${ay + 40}, ${ex + w2} ${ey - 40}, ${ex} ${ey}`);
          const bow = (k) => { const q = 1 - k, px = q * q * q * ax + 3 * q * q * k * (ax + w1) + 3 * q * k * k * (ex + w2) + k * k * k * ex, py = q * q * q * ay + 3 * q * q * k * (ay + 40) + 3 * q * k * k * (ey - 40) + k * k * k * ey; return `<path d="M${px - 7} ${py - 5} L${px + 7} ${py + 5} L${px + 7} ${py - 5} L${px - 7} ${py + 5}Z"/>`; };
          c.line.querySelector('.bows').innerHTML = bow(0.3) + bow(0.6);
        }
        else if (cur.el.classList.contains('note')) cur.el.style.translate = `${(Math.sin(t * 0.5 + cur.ph) * 4).toFixed(1)}px ${(Math.sin(t * 0.8 + cur.ph) * 5).toFixed(1)}px`;
      }
      if (!still) world.style.transform = `rotate(${(Math.sin(t * 0.25) * 1.4 * speed).toFixed(2)}deg) translateY(${(Math.sin(t * 0.4) * 1).toFixed(2)}%)`;
    },
    onTrack() { drop(); },
    onReset() { drop(); timers = []; },
    destroy() { seq.cancel(); ro.disconnect(); timers = []; root.getAnimations({ subtree: true }).forEach((a) => a.cancel()); },
  };
}
