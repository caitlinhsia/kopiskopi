/* Paper type: ways a lyric can be made out of paper and ink, for the collage
   scenes. A scene asks nextTreat() for a treatment (never the one it used last),
   passes treatOpts() into lyric(), then calls dress() on the box so each word
   gets its scrap, stamp, label strip or stencil plate.

   Also: tear(), which gives a piece of coloured paper a torn edge with the
   white core of the paper showing along the tear. */
import { css, rand, pick, useFonts, tornPath } from './lib.js';

useFonts('Anton', 'Special+Elite', 'Alfa+Slab+One', 'Abril+Fatface', 'Bebas+Neue', 'Big+Shoulders+Stencil+Display:wght@800',
  'Permanent+Marker', 'Courier+Prime:wght@700', 'Black+Ops+One', 'Playfair+Display:ital,wght@0,900;1,900', 'Bodoni+Moda:ital,wght@0,800;1,800', 'Oswald:wght@600', 'Libre+Caslon+Text:ital,wght@0,700;1,400');

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .45 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
// ink that didn't take everywhere: a speckled mask for stamps and stencils
const SPECK = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><filter id="s"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="7"/><feComponentTransfer><feFuncA type="discrete" tableValues="1 1 1 1 0 1 1 0"/></feComponentTransfer></filter><rect width="100%" height="100%" fill="#000" filter="url(#s)"/></svg>')}")`;

// ransom scraps: [family, weight, paper, ink]
const SCRAPS = [
  // words cut from real print: magazine headlines, newsprint, a glossy ad, a cereal box, on the papers they come on
  ["'Anton', sans-serif", 400, '#121212', '#f4f1ea'], ["'Abril Fatface', serif", 400, '#f3ecdd', '#151515'],
  ["'Bodoni Moda', serif", 800, '#fbfaf6', '#111'], ["'Special Elite', monospace", 400, '#ece6d6', '#222'],
  ["'Playfair Display', serif", 900, '#8e1b1b', '#f6efe4'], ["'Oswald', sans-serif", 600, '#d9d2c2', '#1b1b1b'],
  ["'Bebas Neue', sans-serif", 400, '#e7dcc4', '#9e1418'], ["'Libre Caslon Text', serif", 700, '#f7f2e6', '#2a2a2a'],
  ["'Courier Prime', monospace", 700, '#fdfaf0', '#9e1418'], ["'Alfa Slab One', serif", 400, '#1f3550', '#efe9dc'],
];
const INKS = ['#c4161c', '#1d3f8f', '#14705a', '#5b2a86', '#111'];
const TAPES = ['#c4161c', '#1d3f8f', '#111', '#14705a', '#8a5a00', '#c2125f']; // dark enough for white letters to read

/** Every treatment and how lyric() should set its type. */
const TREATS = {
  ransom: { family: "'Anton', sans-serif", weight: 400, lineHeight: 1.35, gap: 0.22, fill: 0.8 },
  stamp: { family: "'Courier Prime', monospace", weight: 700, lineHeight: 1.12, upper: true, fill: 0.78 },
  label: { family: "'Courier Prime', monospace", weight: 700, lineHeight: 1.6, upper: true, gap: 0.12, fill: 0.82 },
  stencil: { family: "'Big Shoulders Stencil Display', 'Black Ops One', sans-serif", weight: 800, lineHeight: 0.98, upper: true, fill: 0.9 },
  marker: { family: "'Permanent Marker', cursive", weight: 400, lineHeight: 1.12, fill: 0.9 },
  cutout: { family: "'Abril Fatface', serif", weight: 400, lineHeight: 1.3, gap: 0.2, fill: 0.84 },
  caption: { family: "'Special Elite', monospace", weight: 400, lineHeight: 1.25, fill: 0.62 },
  poster: { family: "'Anton', sans-serif", weight: 400, lineHeight: 0.95, upper: true, fill: 0.94 },
};
export const TREAT_NAMES = Object.keys(TREATS);

/** A treatment from `allowed` that isn't `prev`. */
export function nextTreat(prev, allowed = TREAT_NAMES) {
  const pool = allowed.filter((t) => t !== prev);
  return pick(pool.length ? pool : allowed);
}

/** lyric() options for a treatment, merged over the scene's own. */
export function treatOpts(kind, base = {}) {
  const t = TREATS[kind] || {};
  return { ...base, ...t, maxSize: (base.maxSize || 150) * (kind === 'caption' ? 0.45 : 1) };
}

/** Dress the words of a lyric box in the treatment. Call after lyric(). */
export function dress(box, kind) {
  TREAT_NAMES.forEach((t) => box.classList.remove('pt-' + t));
  box.classList.add('pt', 'pt-' + kind);
  const spans = [...box.querySelectorAll('.lw')];
  box.style.setProperty('--pt-ink', pick(INKS));
  box.style.setProperty('--pt-tape', pick(TAPES));
  box.style.setProperty('--pt-rot', rand(-7, 7).toFixed(1) + 'deg');
  if (kind === 'ransom') {
    let last = -1;
    spans.forEach((s) => {
      let i; do { i = Math.floor(rand(0, SCRAPS.length)); } while (i === last); last = i;
      const [fam, w, bg, fg] = SCRAPS[i];
      s.style.fontFamily = fam; s.style.fontWeight = w;
      s.style.setProperty('--bg', bg); s.style.setProperty('--fg', fg);
      s.style.setProperty('--r', rand(-6, 6).toFixed(1) + 'deg');
      s.style.fontSize = rand(0.86, 1.08).toFixed(2) + 'em';
      s.style.clipPath = tornPath('trbl', 6, 9);
    });
  } else if (kind === 'cutout') {
    spans.forEach((s) => { s.style.setProperty('--r', rand(-3, 3).toFixed(1) + 'deg'); s.style.clipPath = tornPath(pick(['tb', 'trbl', 'lr']), 5, 8); });
  } else if (kind === 'label') {
    spans.forEach((s) => s.style.setProperty('--r', rand(-2.5, 2.5).toFixed(1) + 'deg'));
  } else if (kind === 'stamp' || kind === 'stencil') {
    spans.forEach((s) => s.style.setProperty('--r', rand(-2, 2).toFixed(1) + 'deg'));
  }
}

/** Give a piece of coloured paper a torn edge with its white core showing.
 *  Its parent should carry the shadow (a clip-path clips its own filter). */
export function tear(node, sides = 'trbl', rough = 2.2) {
  node.classList.add('pt-torn');
  node.style.clipPath = tornPath(sides, rough, 3.2);
}

css('papertext', `
.pt-torn { box-shadow: inset 0 0 0 var(--core, .6vmin) #fbf8ef, inset 0 0 0 calc(var(--core, .6vmin) + 1px) rgba(0,0,0,.08) !important; }
.pt .lw { rotate: var(--r, 0deg); }
/* ransom: each word cut from a different page */
.pt-ransom .lw { background: var(--bg) ${GRAIN}; color: var(--fg) !important; padding: .08em .2em .02em; margin-bottom: .14em; line-height: 1.05; }
.pt-ransom .lw.wait { opacity: 0; transform: translateY(-.6em) rotate(-14deg) scale(1.3); }
.pt-ransom .lw:not(.wait) { transition: opacity .1s, transform .32s cubic-bezier(.2,1.6,.4,1); }
.pt-ransom .lw.hero:not(.wait) { rotate: -3deg; } /* tilted, not enlarged: enlarged words overlap their neighbours */
/* cut-out words: big serif words snipped out of a magazine on white paper */
.pt-cutout .lw { background: #fbf8ef ${GRAIN}; color: #111 !important; padding: .02em .16em; margin-bottom: .12em; }
.pt-cutout .lw.hero { background-color: #111; color: #fbf8ef !important; }
.pt-cutout .lw.wait { opacity: 0; transform: translateX(-.4em) rotate(8deg); }
/* stamped ink: thuds down hard, ink patchy */
.pt-stamp { rotate: var(--pt-rot); }
.pt-stamp .lw { color: var(--pt-ink) !important; border: .09em solid currentColor; padding: .06em .18em 0; margin-bottom: .1em; letter-spacing: .06em;
  -webkit-mask: ${SPECK} 0 0 / 7em 7em; mask: ${SPECK} 0 0 / 7em 7em; opacity: .9; }
.pt-stamp .lw.wait { opacity: 0; transform: scale(1.9); }
.pt-stamp .lw:not(.wait) { transition: opacity .06s, transform .14s cubic-bezier(.5,0,.8,.4), filter .1s; }
/* label maker: white letters pressed into coloured tape */
.pt-label .lw { background: var(--pt-tape) ${GRAIN}; color: #fff !important; padding: .1em .38em .04em; letter-spacing: .1em; font-size: .9em;
  clip-path: polygon(0 0, 100% 0, 97% 50%, 100% 100%, 0 100%, 3% 50%); text-shadow: 0 -.04em 0 rgba(0,0,0,.35); }
.pt-label .lw.wait { opacity: 0; transform: translateX(-1.2em); clip-path: inset(0 100% 0 0); }
.pt-label .lw:not(.wait) { transition: opacity .1s, transform .3s steps(6), clip-path .3s steps(6); }
/* stencil: sprayed through a cut plate, soft overspray */
.pt-stencil .lw { color: var(--pt-ink) !important; text-shadow: 0 0 .06em var(--pt-ink); -webkit-mask: ${SPECK} 0 0 / 5em 5em; mask: ${SPECK} 0 0 / 5em 5em; }
.pt-stencil .lw.wait { opacity: 0; transform: scale(1.06); }
.pt-stencil .lw:not(.wait) { transition: opacity .25s, transform .35s; }
/* marker: scrawled quickly, a highlighter swipe on the loud word */
.pt-marker .lw { color: var(--pt-ink); }
.pt-marker .lw.hero:not(.wait) { background: linear-gradient(transparent 52%, rgba(255,226,60,.85) 52% 90%, transparent 90%); }
.pt-marker .lw.wait { opacity: 0; clip-path: inset(0 100% 0 0); }
.pt-marker .lw:not(.wait) { clip-path: inset(0 0 0 0); transition: clip-path .28s linear, opacity .05s; }
/* tiny typed caption: small and quiet, one word shouted */
.pt-caption { align-content: flex-end !important; }
.pt-caption .lw { color: #2a2620; letter-spacing: .04em; }
.pt-caption .lw.hero:not(.wait) { color: #c4161c; }
.pt-caption .lw.wait { opacity: 0; }
/* poster: tall condensed capitals, alternating ink */
.pt-poster .lw:nth-child(3n+1) { color: var(--pt-ink) !important; }
.pt-poster .lw.wait { opacity: 0; transform: scaleY(.2); transform-origin: 50% 100%; }
.pt-poster .lw:not(.wait) { transition: opacity .08s, transform .26s cubic-bezier(.2,1.5,.4,1); }
@media (prefers-reduced-motion: reduce) { .pt .lw.wait { transform: none; filter: none; } }
`);
