// Shared helpers for scenes: DOM, randomness, text splitting, reveals,
// canvas setup and text-to-particle sampling.

export const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const randi = (a, b) => Math.floor(rand(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const chance = (p) => Math.random() < p;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const ease = {
  out: (t) => 1 - Math.pow(1 - t, 3),
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2),
};

/** Creates an element. `attrs` may be a class string or an object. */
export function el(tag, attrs, parent, text) {
  const e = document.createElement(tag);
  if (typeof attrs === 'string') e.className = attrs;
  else if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k === 'class') e.className = v;
      else e.setAttribute(k, v);
    }
  }
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

export function svg(tag, attrs = {}, parent) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

/** Injects a stylesheet once. */
export function css(id, text) {
  if (document.getElementById('css-' + id)) return;
  const s = document.createElement('style');
  s.id = 'css-' + id;
  s.textContent = text;
  document.head.appendChild(s);
}

/** Web Animations shorthand. */
export const anim = (e, frames, opts) =>
  e.animate(frames, typeof opts === 'number' ? { duration: opts, fill: 'forwards', easing: 'ease' } : { fill: 'forwards', easing: 'ease', ...opts });

/** Animates an element out and removes it. */
export function out(e, frames, opts) {
  if (!e || e._leaving) return;
  e._leaving = true;
  anim(e, frames, opts).finished.then(() => e.remove(), () => e.remove());
}

/** Keeps at most `max` children in a container, removing the oldest. */
export function trim(container, max, selector) {
  const kids = selector ? container.querySelectorAll(selector) : container.children;
  for (let i = 0; i < kids.length - max; i++) kids[i].remove();
}

/**
 * Returns a function that makes "alive" checkers: calling next() cancels
 * anything started by the previous call. Used for async line animations.
 */
export function sequencer() {
  let id = 0;
  return { next() { const mine = ++id; return () => mine === id; }, cancel() { id++; } };
}

/** Splits text into word spans holding char spans (keeps wrapping sane). */
export function split(parent, text, { wordCls = 'w', charCls = 'c' } = {}) {
  const words = [], chars = [];
  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(' ')); return; }
    const w = el('span', wordCls, parent);
    w.style.display = 'inline-block';
    w.style.whiteSpace = 'nowrap';
    words.push(w);
    if (charCls) {
      for (const ch of part) { const c = el('span', charCls, w, ch); c.style.display = 'inline-block'; chars.push(c); }
    } else w.textContent = part;
  });
  return { words, chars };
}

/** Types text into an element one character at a time. */
export async function type(e, text, { cps = 22, jitter = 0.6, alive = () => true, onChar } = {}) {
  for (let i = 0; i < text.length; i++) {
    if (!alive()) return false;
    e.textContent = text.slice(0, i + 1);
    onChar?.(text[i], i);
    const ch = text[i];
    await sleep((1000 / cps) * (1 + rand(-jitter, jitter)) * (ch === ' ' ? 1.4 : /[,.!?]/.test(ch) ? 3 : 1));
  }
  return true;
}

/** Shrinks an element's font until its content fits its box. */
export function fit(e, max, min = 12) {
  let size = max;
  e.style.fontSize = size + 'px';
  while (size > min && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) {
    size *= 0.92;
    e.style.fontSize = size + 'px';
  }
  return size;
}

const measureCtx = document.createElement('canvas').getContext('2d');

/** Word-wraps text for a canvas font into rows no wider than maxWidth. */
export function wrap(text, font, maxWidth) {
  measureCtx.font = font;
  const rows = [];
  let row = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = row ? row + ' ' + word : word;
    if (measureCtx.measureText(test).width > maxWidth && row) { rows.push(row); row = word; } else row = test;
  }
  if (row) rows.push(row);
  return rows;
}

export const measure = (text, font) => { measureCtx.font = font; return measureCtx.measureText(text).width; };

/** Finds the largest font size where the wrapped text fits a box. */
export function fitRows(text, { family, weight = 400, maxWidth, maxHeight, maxSize = 160, minSize = 14, lineHeight = 1.15 }) {
  let size = maxSize, rows;
  for (; size > minSize; size *= 0.93) {
    rows = wrap(text, `${weight} ${size}px ${family}`, maxWidth);
    const widest = Math.max(...rows.map((r) => measure(r, `${weight} ${size}px ${family}`)));
    if (rows.length * size * lineHeight <= maxHeight && widest <= maxWidth) break;
  }
  return { size, rows: rows || [text], font: `${weight} ${size}px ${family}` };
}

/**
 * Loads extra Google Fonts for one scene, beyond the shared set, e.g.
 * useFonts('Shadows+Into+Light', 'Kalam:wght@400;700'). Resolves when the
 * stylesheet is in (or after 3s). Each family is fetched once per page.
 */
const fontLinks = new Map();
export function useFonts(...specs) {
  return Promise.all(specs.map((spec) => {
    if (!fontLinks.has(spec)) fontLinks.set(spec, new Promise((ok) => {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
      l.onload = l.onerror = ok;
      document.head.appendChild(l);
      setTimeout(ok, 3000);
    }));
    return fontLinks.get(spec);
  }));
}

// wait at most 0.4s: on a slow connection the line shows in a stand-in font and lyric() resizes it when the real one lands
export const fontReady = (family, weight = 400) =>
  Promise.race([document.fonts.load(`${weight} 40px ${family}`).catch(() => {}), new Promise((ok) => setTimeout(ok, 400))]);

/**
 * "Writes" text on row by row with a left→right wipe (looks like handwriting
 * for script fonts). The element's CSS decides the font. Returns { el, done }.
 */
export function write(parent, text, { cls = '', duration = 1500, maxWidth, alive = () => true, pen } = {}) {
  const box = el('div', 'write ' + cls, parent);
  const cs = getComputedStyle(box);
  const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const width = maxWidth || box.clientWidth || parent.clientWidth;
  const rows = wrap(text, font, width);
  const total = rows.reduce((s, r) => s + r.length, 0) || 1;
  let t = 0;
  const rowEls = rows.map((r) => {
    const re = el('div', 'write-row', box, r);
    re.style.clipPath = 'inset(-20% 100% -20% 0)';
    const d = (duration * r.length) / total;
    const a = re.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% -5% -20% 0)' }], {
      duration: d, delay: t, fill: 'forwards', easing: 'linear',
    });
    if (pen) {
      // move a pen element along this row
      const startDelay = t;
      setTimeout(() => {
        if (!alive() || !re.isConnected) return;
        const rb = re.getBoundingClientRect(), pb = pen.offsetParent?.getBoundingClientRect() || { left: 0, top: 0 };
        const w = measure(r, font);
        const align = cs.textAlign;
        const x0 = rb.left - pb.left + (align === 'center' ? (rb.width - w) / 2 : align === 'right' ? rb.width - w : 0);
        const y = rb.top - pb.top + rb.height * 0.6;
        pen.animate([{ transform: `translate(${x0}px, ${y}px)` }, { transform: `translate(${x0 + w}px, ${y}px)` }],
          { duration: d, fill: 'forwards', easing: 'linear' });
      }, startDelay);
    }
    t += d;
    return { el: re, anim: a };
  });
  return { el: box, rows: rowEls, done: sleep(t) };
}

/** A full-size canvas that tracks its container's size (DPR aware). */
export function canvas(parent, cls = '') {
  const cv = el('canvas', 'scene-canvas ' + cls, parent);
  const g = cv.getContext('2d');
  const s = { cv, g, w: 0, h: 0, dpr: 1, onResize: null };
  const resize = () => {
    // full-screen canvases are redrawn every frame: past 1.5x the extra pixels cost far more than they show
    s.dpr = Math.min(1.5, window.devicePixelRatio || 1);
    s.w = parent.clientWidth;
    s.h = parent.clientHeight;
    cv.width = s.w * s.dpr;
    cv.height = s.h * s.dpr;
    g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    s.onResize?.();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(parent);
  resize();
  s.destroy = () => ro.disconnect();
  return s;
}

/**
 * Samples points covering the given text. Coordinates are centred on (0,0).
 * Returns { points, size, rows, width, height }.
 */
export async function textPoints(text, { family = 'sans-serif', weight = 700, maxWidth = 800, maxHeight = 300, step = 6, maxSize = 160, lineHeight = 1.1 } = {}) {
  await fontReady(family, weight);
  const { size, rows, font } = fitRows(text, { family, weight, maxWidth, maxHeight, maxSize, lineHeight });
  const c = document.createElement('canvas');
  const W = Math.ceil(maxWidth), H = Math.ceil(rows.length * size * lineHeight + size * 0.3);
  c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  rows.forEach((r, i) => g.fillText(r, W / 2, size * lineHeight * (i + 0.5) + size * 0.15));
  const data = g.getImageData(0, 0, W, H).data;
  const points = [];
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] > 128) points.push({ x: x - W / 2 + rand(-0.5, 0.5), y: y - H / 2 + rand(-0.5, 0.5) });
    }
  }
  return { points, size, rows, width: W, height: H };
}

/** Shuffles an array in place. */
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Simple value noise for wobble/wind. */
export function noise(t, seed = 0) {
  return Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 2.7 + seed * 1.7) * 0.3 + Math.sin(t * 5.1 + seed * 3.1) * 0.2;
}

export const rgba = (rgb, a) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;

/**
 * A small graphic palette from the cover's colour: a vivid accent, and an
 * ink and a paper tinted toward it.
 * Greyscale covers get a warm orange so there's always one colour.
 */
export function palette(ctx) {
  let [r, g, b] = (ctx.accent || [200, 90, 40]).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const s0 = d ? d / (1 - Math.abs(mx + mn - 1)) : 0;
  if (s0 < 0.12) h = 22; // a grey cover: borrow a warm orange
  const s = Math.max(0.62, Math.min(0.9, s0 * 1.2)), l = 0.54;
  const accent = `hsl(${h.toFixed(0)} ${(s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}%)`;
  return {
    h, accent,
    soft: `hsl(${h.toFixed(0)} ${(s * 80).toFixed(0)}% 74%)`,
    ink: `hsl(${h.toFixed(0)} 12% 6%)`,
    paper: `hsl(${h.toFixed(0)} 22% 93%)`,
    grey: `hsl(${h.toFixed(0)} 6% 46%)`,
  };
}

/* ---------- staging: a lit room and a lyric set inside an object ----------
 * The best scenes are one real object, grounded in a room with a key light,
 * the words set big in the object's own display. These two helpers give
 * every scene that base. */

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

css('kk-room', `
.kk-room { position: absolute; inset: 0; overflow: hidden; background: var(--wall, #15110e); }
.kk-room > .kk-light { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 70% 60% at var(--lx, 50%) var(--ly, -10%), var(--lc, rgba(255, 214, 160, .32)), transparent 70%); }
.kk-room > .kk-floor { position: absolute; left: -20%; right: -20%; bottom: -12%; height: var(--fh, 46%); background: var(--floor, linear-gradient(#3a2a1e, #1c130c));
  transform: perspective(700px) rotateX(42deg); transform-origin: bottom; box-shadow: inset 0 30px 60px rgba(0,0,0,.35); }
.kk-room > .kk-stage { position: absolute; inset: 0; display: grid; place-items: center; perspective: 1600px; }
/* grain and vignette share one overlay, so the screen is blended over once a frame, not twice */
.kk-room > .kk-vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,var(--vig, .55))); }
.kk-room > .kk-vig::before { content: ''; position: absolute; inset: 0; background: ${GRAIN}; opacity: calc(var(--grain, .14) * .55); }
.kk-obj { position: relative; transform-style: preserve-3d; transition: transform .6s cubic-bezier(.2,.8,.2,1); }
.kk-lyric .kk-keep { display: inline-flex; flex-wrap: nowrap; align-items: baseline; }
.kk-lyric { overflow: hidden; overflow: clip; overflow-clip-margin: .32em; padding-block: .06em .18em; /* the bottoms of g, y and p, and a word rising into place, never get cut at the box's edge */ min-height: 0; display: flex; flex-wrap: wrap; align-content: center; justify-content: var(--ljust, center); text-align: var(--lalign, center); }
.kk-lyric .lw { display: inline-block; white-space: pre; flex-shrink: 0; /* a word never squeezes narrower than its letters (it would clip them) */ transition: opacity .16s ease-out, filter .24s ease-out, transform .24s cubic-bezier(.2,.8,.2,1), color .2s; }
.kk-lyric .lw.wait { opacity: var(--ghost, 0); filter: blur(var(--gblur, 0px)); transform: translateY(var(--gy, 0)); }
.kk-lyric.chorus .lw:not(.wait) { color: var(--chorus, inherit); }
/* each line comes in its own way: the words wait differently, then settle */
.kk-lyric[data-in='rise'] .lw.wait { transform: translateY(.18em); }
.kk-lyric[data-in='blur'] .lw.wait { filter: blur(2px); }
.kk-lyric[data-in='pop'] .lw.wait { transform: scale(.55); }
.kk-lyric[data-in='slide'] .lw.wait { transform: translateX(.3em); }
.kk-lyric[data-in='drop'] .lw.wait { transform: translateY(-.18em) rotate(-3deg); }
.kk-lyric[data-in='stretch'] .lw.wait { transform: scaleY(.7); transform-origin: 50% 100%; }
.kk-lyric[data-in='tilt'] .lw.wait { transform: rotate(4deg) translateY(.1em); transform-origin: 0 100%; }
/* one word per line carries the line: a touch bigger, brighter and heavier */
/* a held word: it fills from dim to full across the length of the note (no bar, no reflow) */
.kk-lyric .lw.held { -webkit-mask-image: linear-gradient(90deg, #000 45%, rgba(0,0,0,.38) 55%); mask-image: linear-gradient(90deg, #000 45%, rgba(0,0,0,.38) 55%);
  -webkit-mask-size: 220% 100%; mask-size: 220% 100%; animation: kk-hold var(--hold) cubic-bezier(.4,0,.6,1) both; }
@keyframes kk-hold { from { -webkit-mask-position: 100% 0; mask-position: 100% 0; } to { -webkit-mask-position: 0 0; mask-position: 0 0; } }
@media (prefers-reduced-motion: reduce) { .kk-lyric .lw.held { animation: none; -webkit-mask-image: none; mask-image: none; } }
.kk-lyric .lw.hero { transform-origin: 50% 80%; transition: opacity .16s ease-out, filter .24s ease-out, transform .24s cubic-bezier(.2,.8,.2,1), color .2s, scale .5s cubic-bezier(.2,1.4,.4,1); }
.kk-lyric .lw.hero:not(.wait):not(:has(> .core)), .kk-lyric .lw.hero:not(.wait) > .core { color: var(--hero, inherit); } /* emphasis by colour only: a scaled or re-weighted word would push into its neighbours after the line was laid out */
@media (prefers-reduced-motion: reduce) { .kk-lyric[data-in] .lw.wait { transform: none; filter: none; } }
.kk-lyric.kk-fitting .lw { transform: none !important; translate: none !important; rotate: none !important; scale: none !important; animation: none !important; transition: none !important; }
`);

/**
 * A room for an object: wall colour, one key light, optionally a floor or
 * tabletop in perspective, film grain and a vignette. Returns the stage to
 * put the object in (a centred grid with perspective).
 *   opts: { wall, light: [x%, y%], lightColor, floor (css background | false), floorHeight, grain, vignette }
 */
/* ---------- things come out of each other ---------- */
/** The box holding the line inside `scope` (the card, page or screen the words sit on), in client px: what the
 *  next view can grow out of. Falls back to a box in the middle. */
const lastEntrance = new Map(); // line text -> how it came in last time
const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// lyric boxes on screen, each with how to fit itself again when a late font lands
const liveBoxes = new Map();
let fontsWatched = false;
function watchFonts() {
  if (fontsWatched || !document.fonts) return;
  fontsWatched = true;
  const refitAll = () => {
    for (const [box, refit] of liveBoxes) {
      if (!box.isConnected) { liveBoxes.delete(box); continue; }
      if (box.clientWidth) refit();
    }
  };
  document.fonts.addEventListener('loadingdone', refitAll);
  // a window resized or a phone turned mid-line: the line on screen fits itself again rather than clipping
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(refitAll, 160); });
}

// words never picked to carry a line
const HERO_SKIP = new Set(('about above after again against always another anything around because before being below between both cause could couldn didn does doesn doing down during each else even ever every from further gonna gotta have haven having here hers herself himself into itself just know least like maybe might mine more most much must myself never nothing once only other ours ourselves over really same should shouldn since some something still such than that thats their theirs them themselves then there theres these they theyre thing things this those though through till together under until upon very want wanna were weren what whatever when where whether which while whom whose will with within without would wouldn yeah your yours yourself yourselves youre ooh oooh baby').split(' '));

export function heroRect(scope) {
  const S = scope.getBoundingClientRect(), area = S.width * S.height || 1;
  const ls = [...scope.querySelectorAll('.kk-lyric')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.right > S.left && r.left < S.right && r.bottom > S.top && r.top < S.bottom; });
  let e = ls[ls.length - 1];
  while (e && e !== scope) {
    const r = e.getBoundingClientRect();
    if (r.width * r.height >= area * 0.05) return r.width * r.height > area * 0.85 ? null : r;
    e = e.parentElement;
  }
  return e ? null : { left: S.left + S.width * 0.35, top: S.top + S.height * 0.35, width: S.width * 0.3, height: S.height * 0.3 };
}
/** Grows `elm` out of `rect` (client px): it starts clipped to that box and opens to fill itself. */
export function emerge(elm, rect, { ms = 800, radius = 14, easing = 'cubic-bezier(.65,0,.25,1)' } = {}) {
  const B = elm.getBoundingClientRect();
  const R = rect || { left: B.left + B.width * 0.4, top: B.top + B.height * 0.4, width: B.width * 0.2, height: B.height * 0.2 };
  const t = Math.max(0, R.top - B.top), l = Math.max(0, R.left - B.left);
  const r = Math.max(0, B.right - (R.left + R.width)), b = Math.max(0, B.bottom - (R.top + R.height));
  return elm.animate([{ clipPath: `inset(${t}px ${r}px ${b}px ${l}px round ${radius}px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: ms, easing });
}

/* ---------- names from the song ---------- */
/** Place names made from the song's own words ("Heartbreak", "Internet Square", the title), with the scene's
 *  stock names as filler. `kind` picks the suffixes: 'stop' (stations), 'street', 'station' (radio), or none. */
export function songPlaces(ctx, fallback = [], kind = '') {
  const words = ctx?.song?.words || [];
  const SUF = { stop: ['', '', ' Square', ' Junction', ' Park', ' Road', ' Central', ' Gate'], street: [' St', ' Road', ' Lane', ' Ave', ''], station: [' FM', ' Radio', ' 101', ' AM'] }[kind] || [''];
  let h = 0;
  const out = words.slice(0, 10).map((w) => (kind === 'station' ? w.toUpperCase() : w) + SUF[(h = (h * 31 + w.length * 7 + w.charCodeAt(0)) % SUF.length)]);
  const title = (ctx?.track?.name || '').replace(/\s*[([].*$/, '').trim();
  if (title && title.length <= 20) out.splice(Math.min(2, out.length), 0, kind === 'station' ? title.toUpperCase() + ' FM' : title); // the title as the artist wrote it ("oh yeah?" stays lower case)
  const seen = new Set(out.map((x) => x.toLowerCase()));
  for (const f of fallback) { if (out.length >= 4) break; if (!seen.has(f.toLowerCase())) out.push(f); } // stock names only when the song gives almost nothing
  return out.length ? out : fallback.slice();
}

/** Everything a scene may write besides the lyric itself, taken from the song: its title, artist,
 *  album, strong words and short phrases. pick(list, salt) is stable per song, so a name doesn't
 *  change every time a line comes in. No made-up filler anywhere. */
const RUDE = /[*_]|\b(f[u*]ck\w*|sh[i*]t\w*|b[i*]tch\w*|c[u*]nt\w*|dick\w*|puss\w*|ass\w*|dam(n|mit)\w*|nigg\w*|wh[o*]re\w*|sl[u*]t\w*|hoes?|fag\w*|cock\w*|tits?|twats?|pricks?|bastards?|balls?|butt\w*|naked|sex\w*|tryna)\b/i;
const ADLIB = /^(?:(?:o+h*|a+h*|u+h*|la|na|da|mm+|yeah|hey|whoa)+)$/i;
export function songBits(ctx) {
  const t = ctx?.track || {};
  const title = (t.name || '').replace(/\s*[([].*$/, '').replace(/\s+-\s+.*$/, '').trim() || 'this song';
  // "Tyler, The Creator" is one artist; "A, B & C" is three
  const artist = String(t.artists || '').replace(/,\s*(the\b)/i, '\u0001$1').split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\bwith\b|\bx\b)\s*/i)[0].replace('\u0001', ', ').trim() || 'unknown';
  const album = (t.album || '').replace(/\s*[([].*$/, '').replace(/\s+-\s+(single|ep)$/i, '').trim() || title;
  // nothing rude, starred or blanked becomes a name or a headline, and no ad-libs ("ohohoh", "lalala")
  const ok = (x) => !RUDE.test(x) && !ADLIB.test(x.replace(/[^a-z]/gi, ''));
  const words = (ctx?.song?.own || ctx?.song?.words || []).filter(ok).slice(0, 14);
  const phrases = (ctx?.song?.phrases || []).filter((p) => ok(p) && p.split(/\s+/).some((w) => w.length > 3 && !ADLIB.test(w)));
  if (!phrases.length) phrases.push(title);
  const first = artist.split(/\s+/)[0].replace(/[,;:]+$/, '') || artist;
  let h = 7; for (const c of title + artist) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pick = (list, salt = 0) => list.length ? list[(h + salt * 2654435761) % list.length >>> 0] : '';
  return { title, artist, first, album, words, phrases, pick, hash: h };
}

/* ---------- the cover-lit stage ----------
 * The song's own cover, blurred and darkened, as the room behind everything,
 * with a soft pool of light in the middle. Each song gets its own colour
 * without a single extra object. coverAmbient(parent) puts it at the back of
 * parent and returns set(url), which crossfades to a new cover. */
css('kk-amb', `
.kk-amb { position: absolute; inset: -12%; pointer-events: none; z-index: 0; background: radial-gradient(ellipse 55% 50% at 50% 30%, #2a2420, transparent 75%), radial-gradient(ellipse 120% 100% at 50% 60%, #171513, #0a0a0b 80%); }
.kk-amb i { display: none !important; } /* a dim room under one lamp, not a blurred smear of the cover */
.kk-amb i { position: absolute; left: 0; top: 0; width: 10%; height: 10%; transform: scale(10); transform-origin: 0 0; background: center / cover no-repeat; filter: blur(7px) saturate(1.25) brightness(var(--amb-b, .42)); opacity: 0; transition: opacity 1.6s ease; }
/* the glow is blurred at a tenth of the size and scaled up: it looks the same and costs about a hundredth of a full-screen blur */
.kk-amb i:not(.on) { visibility: hidden; transition: opacity 1.6s ease, visibility 0s 1.6s; }
.kk-amb i.on { opacity: 1; }
.kk-amb b { position: absolute; inset: 0; background: radial-gradient(ellipse 50% 45% at 50% 46%, rgba(255,255,255,.05), transparent 60%), radial-gradient(ellipse 75% 70% at 50% 50%, transparent 40%, rgba(0,0,0,.62) 100%); }
`);
export function coverAmbient(parent) {
  const amb = document.createElement('div');
  amb.className = 'kk-amb';
  parent.prepend(amb);
  const layers = [el('i', null, amb), el('i', null, amb)];
  el('b', null, amb);
  let top = 0, want = '';
  return (url) => {
    if (!url || url === want) { if (!url) layers.forEach((l) => l.classList.remove('on')); return; }
    want = url;
    const im = new Image();
    im.onload = () => {
      if (want !== url) return;
      const next = layers[1 - top];
      next.style.backgroundImage = `url("${url}")`;
      next.classList.add('on'); layers[top].classList.remove('on'); top = 1 - top;
    };
    im.src = url;
  };
}

export function room(root, opts = {}) {
  const r = el('div', 'kk-room', root);
  const set = (k, v) => v != null && r.style.setProperty(k, v);
  set('--wall', opts.wall);
  if (opts.light) { set('--lx', opts.light[0]); set('--ly', opts.light[1]); }
  set('--lc', opts.lightColor);
  set('--grain', opts.grain);
  set('--vig', opts.vignette);
  el('div', 'kk-light', r);
  if (opts.floor !== false) { const f = el('div', 'kk-floor', r); if (opts.floor) f.style.setProperty('--floor', opts.floor); if (opts.floorHeight) f.style.setProperty('--fh', opts.floorHeight); }
  const stage = el('div', 'kk-stage', r);
  el('div', 'kk-vig', r);
  return { room: r, stage };
}

/**
 * Sets a line inside a box (the object's screen, page or panel): as big as
 * the box allows in the given face, words waiting faint until they're sung.
 *   opts: { family, weight, lineHeight, maxSize, minSize, upper, gap (em between words), fill (0-1 of box), timed }
 * Returns { spans, light(i), size }. Call light(i) from onWord.
 */
const LYRIC_CAP = 0.075; // of the screen's short side: about 45px on a laptop window, 29px on a phone
// the line's loaded word set in a second face against the first: a serif line gets a poster or marker word, a script line a fat display word
const MIX = {
  serif: [["'Playfair Display', serif", 900, 'italic', '-.01em']],
  hand: [],
  sans: [["'Playfair Display', serif", 900, 'italic', '-.01em']],
};
let mixFonts = null;
function mixFace(family) {
  const f = family.toLowerCase();
  if (/mono|press start|courier|vt323|silkscreen|pixel|dot/.test(f)) return null; // device type (LCDs, flap boards, typewriters) stays one face
  mixFonts ??= useFonts('Playfair+Display:ital,wght@1,900');
  const set = /cursive|hand|marker|caveat|kalam|script|chalk/.test(f) ? MIX.hand : /serif/.test(f) && !/sans-serif/.test(f) ? MIX.serif : MIX.sans;
  return set.length ? set[0] : null;
}

export function lyric(box, line, opts = {}) {
  const { family = 'sans-serif', weight = 400, lineHeight = 1.08, maxSize = 220, minSize = 12, upper = false, gap = 0.28, fill = 0.94 } = opts;
  box.classList.add('kk-lyric');
  // a different entrance each line, unless the scene pins one (entrance: 'rise' | false)
  const ins = ['rise', 'blur', 'pop', 'slide', 'drop', 'stretch', 'tilt'];
  if (opts.entrance === false) delete box.dataset.in;
  else {
    // a repeated line never comes in the way it did last time
    let pickIn = ins[Math.floor(Math.random() * ins.length)];
    if (line?.repeat && box.parentElement) { const prev = lastEntrance.get(norm(line.text)); if (prev === pickIn) pickIn = ins[(ins.indexOf(pickIn) + 1) % ins.length]; }
    box.dataset.in = opts.entrance || pickIn;
    if (line?.text) lastEntrance.set(norm(line.text), box.dataset.in);
  }
  box.classList.toggle('chorus', !!line?.isChorus);
  box.textContent = '';
  const text = line?.text || '';
  const words = (upper ? text.toUpperCase() : text).split(/\s+/).filter(Boolean);
  const timed = opts.timed ?? !!line?.wordTimes?.length;
  const W = box.clientWidth * fill, H = box.clientHeight * fill;
  // the scene leads, the line sits in it: never larger than a set share of the screen, however big its box
  const cap = opts.cap ?? Math.min(window.innerWidth, window.innerHeight) * LYRIC_CAP;
  const top = Math.min(maxSize, Math.max(minSize, cap));
  let { size } = fitRows(words.join(' ') || ' ', { family, weight, maxWidth: W, maxHeight: H, maxSize: top, minSize, lineHeight });
  box.style.font = `${weight} ${size}px / ${lineHeight} ${family}`;
  // the line's hero: its loaded word if it has one, else its longest word (not on short lines)
  let hero = -1;
  if (opts.hero !== false && words.length >= 3) {
    const kwi = Object.keys(line?.kw || {}).map(Number)[0];
    if (kwi != null && kwi < words.length) hero = kwi;
    else {
      // the word that carries the line: long, and not a filler (about, would, there, because...)
      const cands = [];
      words.forEach((w, i) => {
        const k = w.toLowerCase().replace(/[^a-z']/g, '');
        const bare = k.replace(/'.*$/, '');
        if (bare.length < 4 || HERO_SKIP.has(k) || HERO_SKIP.has(bare)) return;
        cands.push([bare.length + (/(ing|ed)$/.test(bare) ? 0.5 : 0) + i * 0.05, i]); // later words land harder
      });
      cands.sort((a, b) => b[0] - a[0]);
      // a line heard again leans on a different word each time, so a repeat never looks the same
      if (cands.length) hero = cands[(line?.repeat || 0) % cands.length][1];
    }
  }
  const spans = words.map((w, i) => {
    const kw = line?.kw?.[i];
    const s = el('span', 'lw' + (timed && i > 0 ? ' wait' : '') + (kw ? ` kw kw-${kw}` : '') + (i === hero ? ' hero' : ''), box, w); // the first word is up when the line arrives, so a prop never lands empty
    // the hero's colour is for the word, not its quote marks or commas: "heaven" with only the closing quote lit looks like a mistake
    const pm = (i === hero || kw) && /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(w);
    if (pm && (pm[1] || pm[3]) && pm[2]) { s.textContent = ''; if (pm[1]) s.append(pm[1]); el('span', 'core', s, pm[2]); if (pm[3]) s.append(pm[3]); }
    if (i < words.length - 1) s.style.marginRight = gap + 'em';
    return s;
  });
  // the hero and any loaded word in a contrasting face (set before the fit, so the shrink below counts it)
  // one quiet contrast, and only in the chorus: a face that changes every line reads as a mistake
  const mix = opts.mix === false || !(opts.mix || line?.isChorus) ? null : mixFace(family);
  if (mix) spans.forEach((s, i) => {
    if (i !== hero && !line?.kw?.[i]) return;
    s.classList.add('mix');
    Object.assign(s.style, { fontFamily: mix[0], fontWeight: mix[1], fontStyle: mix[2], letterSpacing: mix[3] });
  });
  // a word in another face is often taller than its neighbours: give the rows room so they never touch
  if (box.querySelector('.mix')) box.style.lineHeight = String(Math.max(lineHeight + 0.1, 1.14));
  else if (lineHeight < 1.04 && words.length > 3) box.style.lineHeight = '1.04';
  // word gaps and real glyphs can wrap wider than the measure: shrink to fit
  // (with the words held still, so an entrance offset doesn't count as overflow)
  const shrink = () => {
    box.classList.add('kk-fitting');
    for (let i = 0; i < 16 && (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) && size > minSize; i++) {
      size *= 0.93;
      box.style.fontSize = size + 'px';
    }
    box.classList.remove('kk-fitting');
  };
  shrink();
  // no word left alone on the last row: the last two words go down together
  const noWidow = () => {
    if (spans.length < 4 || box.querySelector(':scope > .kk-keep')) return;
    const tops = spans.map((x) => x.offsetTop);
    const last = tops[tops.length - 1];
    if (tops[tops.length - 2] === last || new Set(tops).size < 2) return;
    const keep = el('span', 'kk-keep');
    box.insertBefore(keep, spans[spans.length - 2]);
    keep.append(spans[spans.length - 2], spans[spans.length - 1]);
    shrink();
  };
  noWidow();
  // no word stranded alone on a row of a block (I WAIT BY THE / PHONE LIKE A / HIGH / SCHOOL MOVIE):
  // narrow the measure a step at a time until every row has company, as long as the line still fits
  const balance = () => {
    if (spans.length < 4) return;
    const rows = () => { const m = new Map(); for (const x of spans) { const t = x.offsetTop; m.set(t, (m.get(t) || 0) + 1); } return [...m.values()]; };
    const lonely = (r) => r.length >= 2 && r.some((n, i) => n === 1 && (i < r.length - 1 || r.length > 2) && spans.length >= r.length * 2);
    if (!lonely(rows())) return;
    const fits = () => box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1;
    box.classList.add('kk-fitting');
    let done = false;
    for (let pad = 3; pad <= 24 && !done; pad += 3) {
      box.style.paddingInline = pad + '%';
      done = fits() && !lonely(rows());
    }
    if (!done) box.style.paddingInline = '';
    box.classList.remove('kk-fitting');
  };
  balance();
  // shown in a stand-in font while the real one loads: size it again once it arrives
  const face = `${weight} 40px ${family}`;
  if (document.fonts && !document.fonts.check(face)) {
    document.fonts.load(face).then(() => {
      if (!box.isConnected) return;
      size = fitRows(words.join(' ') || ' ', { family, weight, maxWidth: W, maxHeight: H, maxSize: top, minSize, lineHeight }).size;
      box.style.fontSize = size + 'px';
      shrink();
    }, () => {});
  }
  // the contrasting face's stylesheet may still be on its way (until then the browser thinks there's nothing to load):
  // wait for the sheet, then the font, then fit again, so a wider word never runs off the edge
  if (mix && document.fonts) {
    const spec = `${mix[2]} ${mix[1]} 40px ${mix[0]}`;
    Promise.resolve(mixFonts).then(() => document.fonts.load(spec)).then(() => { if (box.isConnected) shrink(); }, () => {});
  }
  // any font arriving later (a stylesheet still on its way when this was set) fits the line again
  // (only ever smaller, and only if it now spills: scenes that size their own words keep them)
  liveBoxes.set(box, () => {
    if (box.scrollHeight > box.clientHeight + 1 || box.scrollWidth > box.clientWidth + 1) { size = parseFloat(box.style.fontSize) || size; shrink(); }
  });
  watchFonts();
  let lit = -1;
  return {
    spans, size,
    light(i) {
      for (let k = lit + 1; k <= i && k < spans.length; k++) {
        spans[k].classList.remove('wait');
        // a word the singer holds shows it: a bar sweeps under it for as long as it's held, and it swells a touch
        const wt = line?.wordTimes;
        if (k === i && wt?.length === spans.length && opts.hold !== false) {
          const end = wt[k + 1] ?? line.time + line.duration * 0.98;
          const d = end - wt[k];
          if (d > 650) { spans[k].style.setProperty('--hold', Math.round(Math.min(d, 6000)) + 'ms'); spans[k].classList.add('held'); }
        }
      }
      lit = Math.max(lit, i);
    },
    get lit() { return lit; },
  };
}

/* ---------- libraries, loaded only by the scenes that use them ---------- */

const VENDOR = new URL('../../vendor/', import.meta.url);
const once = (f) => { let p; return () => (p ??= f()); };

/** GSAP with MotionPath, SplitText and CustomEase registered. */
export const gsapLib = once(() => import(new URL('gsap.js', VENDOR).href).then((m) => m.gsap));
/** The whole three.js module namespace. */
export const threeLib = once(() => import(new URL('three.js', VENDOR).href));
/** lottie-web (SVG player): lottieLib().then((l) => l.loadAnimation({ container, path, loop, autoplay })). */
export const lottieLib = once(() => import(new URL('lottie.js', VENDOR).href).then((m) => m.default));
/** Rive (canvas runtime): riveLib().then((r) => new r.Rive({ src, canvas, autoplay: true })). */
export const riveLib = once(() => new Promise((ok, fail) => {
  if (window.rive) return ok(window.rive);
  const s = document.createElement('script');
  s.src = new URL('rive/rive.js', VENDOR).href;
  s.onload = () => { window.rive.RuntimeLoader.setWasmUrl(new URL('rive/rive.wasm', VENDOR).href); ok(window.rive); };
  s.onerror = fail;
  document.head.append(s);
}));

/* ---------- material kit: real things, lit like a photograph ----------
   Paper is real paper (fibre, a faint grain, clean machine-cut edges), photos
   are full-colour prints, shadows are two-layer contact + ambient shadows from
   one soft key light. No torn clip-art edges, no flat cartoon fills. */

const PGRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .25  0 0 0 .55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
const PAPER_FIBRE = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><filter id="f"><feTurbulence type="turbulence" baseFrequency=".012 .9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .18 0"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg>')}")`;
const PAPER_DOTS = 'radial-gradient(circle at 50% 50%, rgba(0,0,0,.55) 0 32%, transparent 36%) 0 0 / 5px 5px';

css('kk-collage', `
.kk-paper { background-color: var(--c, #f3efe6); background-image: ${PGRAIN}, ${PAPER_FIBRE}; background-blend-mode: multiply, screen; }
.kk-cut { filter: drop-shadow(0 .12vmin .2vmin rgba(10,8,6,.35)) drop-shadow(0 .6vmin 1.4vmin rgba(10,8,6,.22)); }
.kk-lift { filter: drop-shadow(0 .2vmin .35vmin rgba(10,8,6,.3)) drop-shadow(0 1.4vmin 2.6vmin rgba(10,8,6,.28)); }
.kk-halftone { position: relative; }
.kk-halftone::after { content: ''; position: absolute; inset: 0; background: ${PAPER_DOTS}; mix-blend-mode: multiply; opacity: calc(var(--dots, .35) * .25); pointer-events: none; }
.kk-photo { filter: saturate(.9) contrast(1.04); } /* a real print, in colour */
.kk-tape { position: absolute; width: var(--w, 9vmin); height: calc(var(--w, 9vmin) * .3); background: rgba(236, 226, 196, .72); background-image: ${PGRAIN};
  clip-path: polygon(0 8%, 4% 0, 9% 10%, 14% 2%, 100% 0, 97% 30%, 100% 55%, 96% 80%, 100% 100%, 6% 96%, 0 100%, 3% 70%, 0 45%, 4% 25%);
  box-shadow: 0 .15vmin .4vmin rgba(0,0,0,.12); transform: translate(-50%, -50%) rotate(var(--r, -8deg)); pointer-events: none; z-index: 5; }
.kk-scrawl { font-family: 'Permanent Marker', 'Caveat', cursive; }
`);
useFonts('Permanent+Marker', 'Caveat:wght@500;700');

/** A jagged polygon for clip-path: torn paper on the given sides
 *  ('trbl' = top, right, bottom, left), scissor-straight on the rest. */
export function tornPath(sides = 'trbl', rough = 1.6, step = 4) {
  rough *= 0.12; // a real edge: torn paper reads as a fine fibrous line, not a zigzag
  const j = (on) => (on ? rand(0, rough) : 0);
  const pts = [];
  for (let x = 0; x <= 100; x += rand(step * 0.5, step * 1.4)) pts.push(`${Math.min(x, 100)}% ${j(sides.includes('t'))}%`);
  for (let y = 0; y <= 100; y += rand(step * 0.5, step * 1.4)) pts.push(`${100 - j(sides.includes('r'))}% ${Math.min(y, 100)}%`);
  for (let x = 100; x >= 0; x -= rand(step * 0.5, step * 1.4)) pts.push(`${Math.max(x, 0)}% ${100 - j(sides.includes('b'))}%`);
  for (let y = 100; y >= 0; y -= rand(step * 0.5, step * 1.4)) pts.push(`${j(sides.includes('l'))}% ${Math.max(y, 0)}%`);
  return `polygon(${pts.join(',')})`;
}
/** A hand-cut polygon: a scissor cut with slightly uneven corners and edges. */
export function cutPath(wobble = 1.2) {
  wobble *= 0.1; // machine-cut: straight, square corners
  const w = () => rand(-wobble, wobble);
  return `polygon(${w()}% ${w()}%, ${50 + w()}% ${w() * 0.5}%, ${100 + w()}% ${w()}%, ${100 + w() * 0.5}% ${50 + w()}%, ${100 + w()}% ${100 + w()}%, ${50 + w()}% ${100 + w() * 0.5}%, ${w()}% ${100 + w()}%, ${w() * 0.5}% ${50 + w()}%)`;
}
/** A piece of paper: grain, an optional torn or cut edge, a soft cut-paper shadow.
 *  The shadow sits on a wrapper so the clip-path doesn't clip it. */
export function paper(parent, { cls = '', color = '#f3efe6', torn = '', cut = true, lift = false, dots = 0 } = {}) {
  const wrap = el('div', `kk-paperwrap ${lift ? 'kk-lift' : 'kk-cut'} ${cls}`, parent);
  const sheet = el('div', `kk-paper${dots ? ' kk-halftone' : ''}`, wrap);
  sheet.style.cssText = `position:absolute;inset:0;--c:${color};${dots ? `--dots:${dots};` : ''}clip-path:${torn ? tornPath(torn) : cut ? cutPath() : 'none'}`;
  wrap.sheet = sheet;
  return wrap;
}
/** A strip of masking tape centred at (x, y) in the parent's percentages. */
export function tape(parent, { x = 50, y = 0, rot = rand(-14, 14), w = '9vmin' } = {}) {
  const t = el('div', 'kk-tape', parent);
  t.style.cssText = `left:${x}%;top:${y}%;--r:${rot}deg;--w:${w}`;
  return t;
}
