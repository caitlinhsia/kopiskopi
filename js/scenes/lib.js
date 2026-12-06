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

export const fontReady = (family, weight = 400) =>
  document.fonts.load(`${weight} 40px ${family}`).catch(() => {});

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
    s.dpr = Math.min(2, window.devicePixelRatio || 1);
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
