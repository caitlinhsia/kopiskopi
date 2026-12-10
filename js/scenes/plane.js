// Far Away: messages travelling. We fly with the paper planes over a town at
// golden hour, farmland in the morning, a beach, the open sea at dusk or by
// moonlight, and the city at night, punching through a cloud bank at each
// new section. How a line arrives depends on where we are:
//   land   a plane swoops in and unfolds into a sheet with the line on it
//   sea    a plane dives into the water, a bottle bobs up, the cork pops
//          and the rolled note inside opens out
//   beach  a bottle washes in on the surf, or the line is written in the
//          wet sand until a wave takes it
//   chorus a flock overtakes us and writes the line across the sky, a
//          plane zipping along under each word as it's sung
// At night, paper lanterns drift up; over water, gulls and a lighthouse.
import { el, css, anim, rand, pick, clamp, chance, sequencer, fontReady, useFonts, lyric } from './lib.js';

const PLANE = `<svg viewBox="0 0 100 50"><path d="M2 26 98 4 40 30z" fill="#fbfaf4"/><path d="M40 30 98 4 52 46z" fill="#d8d3c5"/><path d="M40 30 52 46 46 33z" fill="#aea898"/></svg>`;
const GULL = `<svg viewBox="0 0 20 8"><path d="M0 6 Q5 0 10 6 Q15 0 20 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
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
];
const PAPERS = [
  { cls: 'lined', ink: '#1d3a8f' },
  { cls: 'graph', ink: '#222' },
  { cls: 'kraft', ink: '#2a1a0e' },
  { cls: 'air', ink: '#a3162a' },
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
  { id: 'fields', sky: ['#6aa6d8', '#9fc8e6', '#d7ecf2', '#f3f1dc'], sun: '#fff6d0', sunY: 26, far: '#8fb3a0', near: '#5d8a4e', speed: 1 },
  { id: 'coast', water: true, sky: ['#2f74b5', '#5aa0d6', '#a8d4ee', '#e9f4f4'], sun: '#ffffff', sunY: 22, far: '#4f8db0', near: '#3a7fa2', speed: 0.22, gull: '#2a3440' },
  { id: 'ocean', water: true, sky: ['#1b2350', '#5b3c70', '#d0705f', '#f6ad62'], sun: '#ffc478', sunY: 50, far: '#4a3550', near: '#1c1a34', speed: 0.45, gull: '#1a1426', glint: '255,200,140' },
  { id: 'city', night: true, sky: ['#0b0f2a', '#1f1f4f', '#4a2f6b', '#a2557a'], sun: '#f4e9ff', sunY: 20, far: '#2a2950', near: '#121230', lit: '#ffd98a', speed: 1 },
];
const MOONLIT = { sky: ['#03050f', '#0a1230', '#18234a', '#2a3560'], sun: '#e1e8ff', sunY: 22, far: '#16224a', near: '#070d22', gull: '#0a0d1a', glint: '200,215,255', night: true };

css('plane', `
.sc-plane { overflow: hidden; }
.sc-plane .sky { position: absolute; inset: 0; transition: background .5s ease; }
.sc-plane .sun { transition: opacity .8s; position: absolute; left: 66%; width: 20vmin; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; filter: blur(1px); }
.sc-plane .stars { position: absolute; inset: 0 0 40% 0; opacity: 0; transition: opacity .5s;
  background: radial-gradient(circle, #fff 1px, transparent 1.5px) 0 0 / 53px 47px, radial-gradient(circle, rgba(255,255,255,.6) 1px, transparent 1.5px) 21px 13px / 31px 37px; }
.sc-plane .glint { position: absolute; left: 66%; top: 57%; width: 26vmin; height: 43%; translate: -50% 0; opacity: 0; pointer-events: none; mix-blend-mode: screen;
  background: repeating-linear-gradient(transparent 0 7px, rgba(var(--gl), .5) 7px 9px);
  -webkit-mask: radial-gradient(50% 100% at 50% 0, #000, transparent); mask: radial-gradient(50% 100% at 50% 0, #000, transparent); }
.sc-plane .land { position: absolute; left: 0; display: flex; will-change: transform; }
.sc-plane .land svg { height: 100%; flex: none; display: block; }
.sc-plane .land svg + svg { margin-left: -2px; }
.sc-plane .cloud { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,.9), rgba(255,255,255,0)); pointer-events: none; }
.sc-plane .tiny { position: absolute; left: 0; top: 0; width: 4vmin; pointer-events: none; opacity: .9; }
.sc-plane .tiny svg, .sc-plane .lead svg { width: 100%; display: block; filter: drop-shadow(0 .6vmin .6vmin rgba(0,0,0,.25)); }
.sc-plane .lead { position: absolute; left: 0; top: 0; width: 12vmin; z-index: 5; pointer-events: none; }
.sc-plane .gull { position: absolute; left: 0; top: 0; width: 3vmin; z-index: 1; pointer-events: none; }
.sc-plane .gull svg { width: 100%; display: block; overflow: visible; }
.sc-plane .lantern { position: absolute; left: 0; top: 0; width: 1.5vmin; height: 2vmin; border-radius: 40% 40% 28% 28%; z-index: 2; pointer-events: none;
  background: radial-gradient(circle at 50% 72%, #fff3c4, #ffb347 45%, #d4561d); box-shadow: 0 0 2.2vmin .9vmin rgba(255,165,70,.45); }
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
.sc-plane .txt { flex: 1; --ghost: .1; --ljust: flex-start; --lalign: left; }
.sc-plane .sheet.air .txt { --ljust: center; --lalign: center; }
.sc-plane .sheet .txt .lw:not(.wait), .sc-plane .sand .lw:not(.wait) { animation: pl-ink .3s ease-out; }
@keyframes pl-ink { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -6% -20% 0); } }
.sc-plane .stamp { position: absolute; right: 4%; top: 5%; width: 13%; aspect-ratio: .82; background: radial-gradient(circle at 50% 40%, #f7d27a, #e08a3c 60%, #b8502a); border: .5vmin dotted #fff; rotate: 6deg; }

/* sea: bottles and their notes */
.sc-plane .float { position: absolute; left: 0; top: 0; width: var(--bs); height: calc(var(--bs) * 2.6); transform-origin: 50% 70%; z-index: 3; will-change: transform; }
.sc-plane .float svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 .4vmin .3vmin rgba(0,0,0,.35)); }
.sc-plane .cork { transform-box: fill-box; transform-origin: 50% 100%; }
.sc-plane .note { position: absolute; z-index: 4; display: grid; grid-template-rows: auto 1fr auto; filter: drop-shadow(0 1.4vmin 1.6vmin rgba(0,0,0,.45)); }
.sc-plane .note .roll { height: calc(var(--nh) * .07); border-radius: 50% / 50%; margin: 0 -2%; position: relative; z-index: 1; }
.sc-plane .note .pg { position: relative; padding: 5% 8%; display: flex; }
.sc-plane .note .txt { --ghost: .14; --ljust: center; --lalign: center; }
.sc-plane .note .txt .lw:not(.wait) { animation: pl-wet .5s ease-out; }
@keyframes pl-wet { from { filter: blur(2px); opacity: .2; } to { filter: none; opacity: 1; } }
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
.sc-plane .sand { position: absolute; z-index: 3; display: flex; transform-origin: 50% 100%; color: #5b4127; --ghost: 0; --ljust: center; --lalign: center;
  text-shadow: 0 .06em 0 rgba(255,238,205,.55), 0 -.04em .04em rgba(40,24,8,.55); }
.sc-plane .wave { position: absolute; left: -10%; right: -10%; z-index: 3; pointer-events: none;
  background: linear-gradient(rgba(70,140,175,.0), rgba(120,180,205,.75) 30%, rgba(235,248,252,.95) 88%, rgba(255,255,255,0));
  border-radius: 0 0 50% 50% / 0 0 18% 18%; }

/* chorus: the flock writes it across the sky */
.sc-plane .skyline { position: absolute; z-index: 4; display: flex; color: #fff; --ghost: 0; --ljust: center; --lalign: center;
  text-shadow: 0 0 .18em rgba(255,255,255,.9), 0 0 .5em rgba(255,255,255,.5), 0 .04em .06em rgba(20,30,70,.45); }
.sc-plane .skyline .lw:not(.wait) { animation: pl-smoke .6s ease-out; }
@keyframes pl-smoke { from { clip-path: inset(-30% 100% -30% 0); filter: blur(3px); } to { clip-path: inset(-30% -10% -30% 0); filter: none; } }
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
  for (let x = 0; x <= 1600; x += 80) d += ` L${x} ${150 + r() * 120}`;
  return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="${d} L1600 400Z" fill="${p.far}"/></svg>`;
}

export default function plane(root, ctx) {
  root.classList.add('sc-plane');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Kalam:wght@400;700', 'Patrick+Hand', 'Reenie+Beanie', 'La+Belle+Aurore');
  const sky = el('div', 'sky', root);
  const stars = el('div', 'stars', root);
  const sun = el('div', 'sun', root);
  const world = el('div', null, root);
  Object.assign(world.style, { position: 'absolute', inset: '-4%' });
  const glint = el('div', 'glint', root);
  const fx = el('div', null, root); // bottles, sand, lanterns, gulls
  Object.assign(fx.style, { position: 'absolute', inset: 0 });
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const near = i >= 4;
    const c = el('div', 'cloud', near ? root : world);
    const w = near ? rand(50, 80) : rand(18, 34);
    Object.assign(c.style, { width: w + 'vmax', height: w * 0.32 + 'vmax', top: (near ? rand(78, 92) : rand(5, 40)) + '%', filter: `blur(${near ? 14 : 4}px)`, opacity: near ? 0.3 : 0.8, zIndex: near ? 6 : 0 });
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

  const seq = sequencer();
  let W = 800, H = 600, t = 0, speed = 1, lands = [], P = PLACES[0];
  let placeI = Math.floor(rand(0, PLACES.length)), cur = null, said = -1, zipped = -1, hand = Math.floor(rand(0, HANDS.length)), paper = 0, lastSpot = -1, since = 0, lastChorus = null, beachSand = chance(0.5);
  let floats = [], gulls = [], lanterns = [], timers = [];
  const later = (s, fn) => timers.push({ at: t + (still ? 0 : s), fn });

  // ---- where we are ----
  function setPlace(i) {
    const base = PLACES[((i % PLACES.length) + PLACES.length) % PLACES.length];
    P = base.id === 'ocean' && chance(0.45) ? { ...base, ...MOONLIT } : base;
    sky.style.background = `linear-gradient(${P.sky[0]} 0%, ${P.sky[1]} 35%, ${P.sky[2]} 62%, ${P.sky[3]} 80%)`;
    sun.style.background = `radial-gradient(circle, #fff, ${P.sun} 50%, transparent 72%)`;
    sun.style.top = P.sunY + '%';
    stars.style.opacity = P.night ? 1 : 0;
    glint.style.opacity = P.glint ? 0.8 : 0;
    if (P.glint) glint.style.setProperty('--gl', P.glint);
    tinies.forEach((p) => (p.el.style.display = P.water ? 'none' : ''));
    const seed = Math.floor(rand(1, 99999));
    lands.forEach((o) => { o.far.remove(); o.near.remove(); });
    const far = el('div', 'land', world), near = el('div', 'land', world);
    far.innerHTML = farSVG(P, seed) + farSVG(P, seed);
    near.innerHTML = placeSVG(P, seed) + placeSVG(P, seed);
    lands = [{ far, near, x: rand(0, 5) }];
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
      L.far.querySelectorAll('svg').forEach((s) => (s.style.width = tw + 'px'));
      L.near.querySelectorAll('svg').forEach((s) => (s.style.width = tw + 'px'));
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
    anim(fog, [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'scale(1)', offset: 0.42 }, { opacity: 1, offset: 0.55 }, { opacity: 0, transform: 'scale(.8)' }], { duration: 1500, easing: 'ease-in-out' });
    anim(world, [{ scale: 1 }, { scale: 1.12, offset: 0.45 }, { scale: 0.96, offset: 0.55 }, { scale: 1 }], { duration: 1500, easing: 'ease-in-out', composite: 'add' });
    const next = placeI;
    later(0.68, () => setPlace(next));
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
      const atSea = P.id === 'ocean';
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
      const top = nearTop() + nearH() * (tall ? 0.33 : 0.24), bot = Math.min(H * (tall ? 0.87 : 0.93), nearTop() + nearH() * 0.86);
      const box = el('div', 'sand', fx);
      const bw = W * (tall ? 0.9 : 0.78);
      Object.assign(box.style, { left: W * (tall ? 0.07 : 0.16) + 'px', top: top + 'px', width: bw + 'px', height: bot - top + 'px', transform: `perspective(${tall ? 700 : 1100}px) rotateX(${tall ? 32 : 24}deg)` });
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
          anim(box, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 1, offset: 0.35 }, { opacity: 0, filter: 'blur(3px)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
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
      if (Pp.cls === 'air') el('div', 'stamp', sh);
      const txt = el('div', 'txt', sh);
      const b = { x: parseFloat(sh.style.left) + sw / 2, y: parseFloat(sh.style.top) + shh / 2 };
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
      const lyr = lyric(txt, l, { family: Hd.family, weight: Hd.weight, lineHeight: Hd.lh, maxSize: shh * 0.24, gap: 0.26 });
      return { lyr, el: sh, rot: chorus ? rand(-2, 2) : rand(-7, 7), ph: rand(0, 6), sheet: true, retire() { flyAway(sh); } };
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
      Object.assign(box.style, tall ? { left: '5%', width: '90%', top: '8%', height: '40%' } : { left: '6%', width: '88%', top: '7%', height: '42%' });
      const txt = el('div', 'txt', box);
      const lyr = lyric(txt, l, { family: F.family, weight: F.weight, lineHeight: 1.05, maxSize: H * 0.2, gap: 0.3, fill: 0.92, entrance: false });
      return {
        lyr, el: box, sky: true,
        retire() {
          anim(box, [{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(10px)', transform: 'translate(-4%, -6%) scale(1.06)' }], { duration: still ? 10 : 1200, easing: 'ease-out', fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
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

  async function onLine(l) {
    const alive = seq.next();
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !l.isGap;
    if (!l.isGap) lastChorus = chorus;
    const moving = turn || since > 5;
    if (moving) { since = 0; travel(); }
    if (chorus && turn) flock(10); else if (chorus && chance(0.5)) flock(4);
    if (cur) { cur.retire(); cur = null; }
    zipped = -1;
    // the next place's kind decides how the line arrives (we may still be in the cloud)
    const nextP = moving ? PLACES[((placeI % PLACES.length) + PLACES.length) % PLACES.length] : P;
    if (l.isGap) {
      if (nextP.water) { const f = makeFloat(-60, nearTop() + nearH() * rand(0.15, 0.4), pick(['#3f8a58', '#4e7e9a'])); f.leaving = true; f.vx = rand(40, 70); }
      if (P.night) for (let i = 0; i < 6; i++) lantern();
      flock(3);
      return;
    }
    const kind = chorus && (turn || chance(0.5)) ? 'sky'
      : nextP.id === 'ocean' ? 'bottle'
      : nextP.id === 'coast' ? ((beachSand = !beachSand) ? 'sand' : 'bottle')
      : 'sheet';
    if (moving && !still) await new Promise((ok) => later(0.7, ok)); // come out of the cloud first
    if (!alive()) return;
    const make = kind === 'sky' ? skyLine(l) : kind === 'bottle' ? bottleLine(l, chorus) : kind === 'sand' ? sandLine(l) : sheetLine(l, chorus);
    const c = await make;
    if (!alive()) { c.retire(); return; }
    cur = c;
    sun.style.opacity = c.sky ? 0.3 : 1;
    if (P.night && chorus) for (let i = 0; i < 4; i++) lantern();
    if (said >= 0) c.lyr.light(said);
    if (!l.wordTimes?.length) c.lyr.light(c.lyr.spans.length - 1);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) {
      said = index;
      if (!cur) return;
      cur.lyr.light(index);
      if (cur.sky && index > zipped) { zip(cur.lyr.spans[index]); zipped = index; }
    },
    onPause(p) { root.getAnimations({ subtree: true }).forEach((a) => (p ? a.pause() : a.play())); },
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
        if (P.water) { const lamp = L.far.querySelectorAll('.lamp'); const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2)); lamp.forEach((e) => (e.style.opacity = a.toFixed(2))); }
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
        else if (cur.sand && !cur.gone) { cur.x -= ride * dt * 0.35; cur.el.style.translate = `${cur.x.toFixed(1)}px 0`; }
        else if (cur.el.classList.contains('note')) cur.el.style.translate = `${(Math.sin(t * 0.5 + cur.ph) * 4).toFixed(1)}px ${(Math.sin(t * 0.8 + cur.ph) * 5).toFixed(1)}px`;
      }
      if (!still) world.style.transform = `rotate(${(Math.sin(t * 0.25) * 1.4 * speed).toFixed(2)}deg) translateY(${(Math.sin(t * 0.4) * 1).toFixed(2)}%)`;
    },
    onTrack() { cur?.el.remove(); cur = null; },
    onReset() { cur?.el.remove(); cur = null; timers = []; },
    destroy() { seq.cancel(); ro.disconnect(); timers = []; root.getAnimations({ subtree: true }).forEach((a) => a.cancel()); },
  };
}
