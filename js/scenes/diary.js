// Diary: an open diary lying on a bedspread under fairy lights. Each line is
// written somewhere new on the spread (top, bottom, slanted down the side)
// in a different gel pen and a different hand, and the pages fill up the way
// a real diary does. Loaded words earn a puffy sticker (a heart for love, a
// flame for fire, a moon for dreams...), chorus lines get a highlighter swipe
// and a big sticker, keywords get circled, and doodles creep into the
// margins. When the spread is full, the page turns and a new day starts.
import { el, css, anim, rand, pick, chance, sequencer, fontReady, lyric, useFonts } from './lib.js';
import { coversFor } from './art.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const HANDS = [
  { fam: "'Caveat', cursive", w: 700, lh: 1.02 },
  { fam: "'Indie Flower', cursive", w: 400, lh: 1.15 },
  { fam: "'Patrick Hand', cursive", w: 400, lh: 1.1 },
  { fam: "'Gloria Hallelujah', cursive", w: 400, lh: 1.25 },
  { fam: "'Nanum Pen Script', cursive", w: 400, lh: 0.9 },
  { fam: "'Sue Ellen Francisco', cursive", w: 400, lh: 1.0 },
  { fam: "'Shadows Into Light', cursive", w: 400, lh: 1.1 },
];
const PENS = ['#5b2a9e', '#c2347c', '#1f6f8b', '#2b2b6b', '#b8326a', '#3a7d44', '#7a3fd1', '#d0463a'];
// stickers: simple die-cut shapes, filled flat, with a white border and a soft shadow
const STICKERS = {
  heart: { d: 'M50 88C20 68 5 50 8 30 11 12 32 6 50 24 68 6 89 12 92 30 95 50 80 68 50 88z', c: ['#ff4f8b', '#ff7aa8', '#e8335f'] },
  star: { d: 'M50 6l12 30 32 2-25 20 9 32-28-18-28 18 9-32L6 38l32-2z', c: ['#ffd23f', '#ffb627', '#9fd8ff'] },
  moon: { d: 'M62 8a42 42 0 1 0 30 70A36 36 0 1 1 62 8z', c: ['#ffe48a', '#c9b6ff'] },
  flame: { d: 'M50 94c-22 0-36-16-34-36 2-18 16-24 18-44 10 10 14 20 12 30 6-4 10-10 10-18 14 12 24 28 22 42-2 16-12 26-28 26z', c: ['#ff7a2f', '#ff4d3d'] },
  bolt: { d: 'M58 4L18 56h26l-8 40 46-56H54z', c: ['#ffe14d', '#7bdff2'] },
  drop: { d: 'M50 6C36 30 20 48 20 64a30 30 0 0 0 60 0C80 48 64 30 50 6z', c: ['#7cc6ff', '#a3e4ff'] },
  flower: { d: 'M50 36a14 14 0 1 1 14-14 14 14 0 1 1 14 14 14 14 0 1 1-14 14 14 14 0 1 1-14 14 14 14 0 1 1-14-14 14 14 0 1 1-14-14 14 14 0 1 1 14-14 14 14 0 1 1 14 14z', c: ['#ff9ec7', '#c5a3ff', '#ffd166'] },
  cloud: { d: 'M28 78a20 20 0 0 1-2-40 26 26 0 0 1 50-6 22 22 0 0 1 2 46z', c: ['#ffffff', '#dff1ff'] },
  coin: { d: 'M50 8a42 42 0 1 1 0 84 42 42 0 1 1 0-84z', c: ['#ffcf3f'] },
  smile: { d: 'M50 8a42 42 0 1 1 0 84 42 42 0 1 1 0-84z', c: ['#ffe14d'] },
  sparkle: { d: 'M50 4c4 26 12 38 46 46-34 8-42 20-46 46-4-26-12-38-46-46 34-8 42-20 46-46z', c: ['#fff1a8', '#ffc2e2', '#bdf0ff'] },
};
const KIND_STICKER = { love: 'heart', fire: 'flame', light: 'star', dream: 'moon', cry: 'drop', rain: 'cloud', money: 'coin', shake: 'bolt', fast: 'bolt', up: 'cloud', dance: 'sparkle', cold: 'sparkle', dark: 'moon', break: 'bolt', down: 'drop' };
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('diary', `
.sc-diary { overflow: hidden; background:
  radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255,214,160,.35), transparent 70%),
  radial-gradient(circle at 25% 25%, rgba(255,255,255,.28) 2px, transparent 3px) 0 0 / 26px 26px,
  radial-gradient(circle at 75% 75%, rgba(255,255,255,.2) 2px, transparent 3px) 0 0 / 26px 26px,
  repeating-linear-gradient(45deg, rgba(0,0,0,.035) 0 6px, transparent 6px 12px),
  linear-gradient(150deg, #e7a9b8, #c97a92 60%, #9e566e); }
.sc-diary::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(60,10,30,.5)); }
.sc-diary .persp { position: absolute; inset: 0; perspective: 1400px; perspective-origin: 50% 20%; }
.sc-diary .book { position: absolute; left: 50%; top: 52%; width: var(--bw); height: var(--bh); translate: -50% -50%; transform: rotateX(14deg) rotateZ(-1.5deg); transform-style: preserve-3d;
  border-radius: 10px; background: linear-gradient(#7b2f6e, #561f4d); padding: 10px; box-shadow: 0 30px 60px -10px rgba(60,10,40,.6), 0 8px 16px rgba(60,10,40,.4); transition: transform 1.2s cubic-bezier(.3,.7,.2,1); }
.sc-diary .spread { position: absolute; inset: 10px; display: grid; grid-template-columns: 1fr 1fr; transform-style: preserve-3d; }
.sc-diary .pg { position: relative; overflow: hidden; background:
  linear-gradient(transparent calc(var(--rule) - 1.5px), rgba(110,150,220,.32) calc(var(--rule) - 1.5px), rgba(110,150,220,.32) var(--rule)) 0 calc(var(--rule) * 1.6) / 100% var(--rule), #fffdf6; }
.sc-diary .pg.l { border-radius: 4px 0 0 4px; box-shadow: inset -30px 0 30px -22px rgba(0,0,0,.4); }
.sc-diary .pg.r { border-radius: 0 4px 4px 0; box-shadow: inset 30px 0 30px -22px rgba(0,0,0,.4); }
.sc-diary .pg.l::before { content: ''; position: absolute; left: 8%; top: 0; bottom: 0; width: 1.5px; background: rgba(230,90,110,.45); }
.sc-diary .ribbon { position: absolute; left: 51%; top: -14px; width: 16px; height: 110%; background: linear-gradient(90deg, #a0215a, #d6407e, #a0215a); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 96%, 0 100%); z-index: 4; opacity: .9; transform: translateZ(2px); }
.sc-diary .date { position: absolute; left: 12%; top: 3%; font: 700 calc(var(--rule) * 1.1) / 1 'Caveat', cursive; color: #c2347c; white-space: nowrap; }
.sc-diary .entry { position: absolute; display: flex; transform-origin: 0 50%; }
.sc-diary .entry .txt { flex: 1; min-height: 0; position: relative; --ljust: flex-start; --lalign: left; --ghost: .1; --gblur: 1px; color: var(--pen); }
.sc-diary .entry .txt .lw:not(.wait) { animation: kk-dy .32s ease-out; }
@keyframes kk-dy { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -6% -20% 0); } }
.sc-diary .entry.chorus .txt .lw:not(.wait) { background: linear-gradient(transparent 40%, var(--hl) 40%, var(--hl) 86%, transparent 86%); }
.sc-diary .ring { position: absolute; pointer-events: none; overflow: visible; }
.sc-diary .ring path, .sc-diary .doodle path { fill: none; stroke: var(--pen); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.sc-diary .draw path { stroke-dasharray: 1000; stroke-dashoffset: 1000; animation: kk-draw 1.1s ease-out forwards; }
@keyframes kk-draw { to { stroke-dashoffset: 0; } }
.sc-diary .doodle { position: absolute; pointer-events: none; overflow: visible; opacity: .85; }
.sc-diary .stk { position: absolute; z-index: 3; filter: drop-shadow(2px 5px 4px rgba(60,10,40,.35)); pointer-events: none; }
.sc-diary .stk path { stroke: #fff; stroke-width: 9; stroke-linejoin: round; paint-order: stroke; }
.sc-diary .stk .face { fill: none; stroke: #5a3a00; stroke-width: 4; stroke-linecap: round; paint-order: normal; }
.sc-diary .stk .shine { fill: rgba(255,255,255,.55); stroke: none; }
.sc-diary .washi { position: absolute; height: calc(var(--rule) * .9); z-index: 3; opacity: .85; background: repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 8px, transparent 8px 16px), var(--wc);
  clip-path: polygon(0 10%, 3% 0, 6% 12%, 100% 0, 97% 90%, 100% 100%, 0 100%, 3% 88%); }
.sc-diary .snap { position: absolute; background: #fff; padding: 6px 6px 18px; box-shadow: 2px 6px 10px rgba(0,0,0,.25); z-index: 2; }
.sc-diary .snap img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }
.sc-diary .leaf { position: absolute; top: 0; bottom: 0; transform-style: preserve-3d; transform-origin: 0 50%; z-index: 5; }
.sc-diary .leaf > div { position: absolute; inset: 0; backface-visibility: hidden; }
.sc-diary .leaf .back { transform: rotateY(180deg); }
.sc-diary .lights { position: absolute; left: -2%; right: -2%; top: 0; height: 14%; pointer-events: none; }
.sc-diary .lights svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sc-diary .lights i { position: absolute; width: 12px; height: 17px; border-radius: 50%; translate: -50% 0; background: radial-gradient(circle at 50% 40%, #fffbe6, #ffd27a 60%); box-shadow: 0 0 14px 6px rgba(255,214,120,.55); }
.sc-diary.tall .spread { grid-template-columns: 1fr; }
.sc-diary.tall .pg.l { display: none; }
.sc-diary.tall .pg.r { border-radius: 4px; }
.sc-diary.tall .ribbon { left: auto; right: 3%; }
`);

export default function diary(root, ctx) {
  root.classList.add('sc-diary');
  useFonts('Indie+Flower', 'Patrick+Hand', 'Gloria+Hallelujah', 'Nanum+Pen+Script', 'Sue+Ellen+Francisco', 'Shadows+Into+Light');
  const lights = el('div', 'lights', root);
  const persp = el('div', 'persp', root);
  const book = el('div', 'book', persp);
  const spread = el('div', 'spread', book);
  const L = el('div', 'pg l', spread);
  const R = el('div', 'pg r', spread);
  el('div', 'ribbon', book);
  const seq = sequencer();
  let cur = null, said = -1, slots = [], day = new Date(), covers = [], tall = false, turning = null;

  // fairy lights on a sagging wire
  const wire = document.createElementNS(SVGNS, 'svg');
  wire.setAttribute('viewBox', '0 0 100 20'); wire.setAttribute('preserveAspectRatio', 'none');
  wire.innerHTML = '<path d="M0 4 Q 12 16 25 8 T 50 8 T 75 8 T 100 6" fill="none" stroke="#3a2a20" stroke-width=".35"/>';
  lights.appendChild(wire);
  const bulbs = Array.from({ length: 12 }, (_, i) => {
    const b = el('i', null, lights);
    const x = i * 8.6 + 3;
    b.style.left = x + '%';
    b.style.top = (22 + Math.abs(Math.sin((x / 25) * Math.PI)) * 32) + '%';
    return b;
  });

  const size = () => {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    tall = W < H;
    root.classList.toggle('tall', tall);
    const w = tall ? W * 0.94 : Math.min(W * 0.92, H * 1.48);
    const h = tall ? Math.min(H * 0.74, w * 1.45) : Math.min(H * 0.8, w * 0.64);
    root.style.setProperty('--bw', Math.round(w) + 'px');
    root.style.setProperty('--bh', Math.round(h) + 'px');
    root.style.setProperty('--rule', Math.round(h * 0.062) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  const pages = () => (tall ? [R] : [L, R]);

  /** Fresh spread: a date, a few places to write, maybe a photo taped in. */
  function freshSpread() {
    [L, R].forEach((p) => { p.textContent = ''; });
    const first = pages()[0];
    el('div', 'date', first, `${pick(['Dear diary,', 'dear diary', 'ok so', 'Diary -', 'today:'])} ${MONTHS[day.getMonth()]} ${day.getDate()}`);
    day = new Date(day.getTime() + 86400000);
    // slots: [page, x%, y%, w%, h%]
    slots = [];
    for (const p of pages()) {
      const top = p === first ? 13 : 6;
      if (tall) { slots.push([p, 9, top, 82, 26], [p, 12, top + 30, 80, 26], [p, 8, top + 60, 84, 26]); }
      else { slots.push([p, 10, top, 82, 40 - (top - 6)], [p, 9, 52, 84, 40]); }
    }
    slots.forEach((s) => { s[1] += rand(-3, 3); s[2] += rand(-2, 2); });
    if (covers.length && chance(0.6)) {
      const p = pick(pages());
      const snap = el('div', 'snap', p);
      const img = el('img', null, snap); img.alt = ''; img.src = pick(covers);
      const w = tall ? 28 : 30;
      Object.assign(snap.style, { width: w + '%', right: rand(4, 10) + '%', [chance(0.5) ? 'top' : 'bottom']: rand(4, 9) + '%', rotate: rand(-9, 9) + 'deg' });
      washi(snap, -8, 30);
      // the slot under the photo gets narrower
      for (const s of slots) if (s[0] === p) s[3] -= w * 0.9;
    }
  }

  function washi(parent, top, left) {
    const t = el('div', 'washi', parent);
    t.style.setProperty('--wc', pick(['rgba(255,158,199,.8)', 'rgba(158,216,255,.8)', 'rgba(255,214,102,.8)', 'rgba(180,230,160,.8)']));
    Object.assign(t.style, { width: '60%', top: top + 'px', left: left + '%', translate: '-50% 0', rotate: rand(-10, 10) + 'deg' });
  }

  function sticker(page, name, { x, y, size }) {
    const def = STICKERS[name] || STICKERS.star;
    const s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('class', 'stk');
    s.setAttribute('viewBox', '-8 -8 116 116');
    s.innerHTML = `<path d="${def.d}" fill="${pick(def.c)}"/>` +
      (name === 'smile' ? '<circle class="face" cx="36" cy="40" r="2"/><circle class="face" cx="64" cy="40" r="2"/><path class="face" d="M30 58q20 22 40 0"/>' : '') +
      (name === 'coin' ? '<path class="face" d="M50 26v48M60 36c-4-6-20-6-20 4s20 6 20 16-16 10-20 4"/>' : '') +
      '<ellipse class="shine" cx="34" cy="30" rx="10" ry="6" transform="rotate(-30 34 30)"/>';
    Object.assign(s.style, { left: x + '%', top: y + '%', width: size, height: size, rotate: rand(-20, 20) + 'deg' });
    page.appendChild(s);
    if (!still.matches) anim(s, [{ transform: 'scale(1.6) translateY(-20px)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    return s;
  }

  function doodle(entry) {
    const d = document.createElementNS(SVGNS, 'svg');
    d.setAttribute('class', 'doodle draw');
    const kind = pick(['under', 'stars', 'arrow', 'spiral', 'under']);
    const paths = {
      under: ['0 0 300 30', 'M6 18 C 60 8, 110 26, 170 14 S 260 8, 294 16'],
      stars: ['0 0 100 60', 'M20 10l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1zM70 30l2 5 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1z'],
      arrow: ['0 0 120 60', 'M8 50 C 30 20, 70 10, 108 18 M96 8 L110 18 L98 30'],
      spiral: ['0 0 60 60', 'M30 30 m0 -3 a3 3 0 1 1 -3 3 a6 6 0 1 1 6 6 a10 10 0 1 1 -10 -10 a14 14 0 1 1 14 14'],
    }[kind];
    d.setAttribute('viewBox', paths[0]);
    d.innerHTML = `<path d="${paths[1]}"/>`;
    if (kind === 'under') Object.assign(d.style, { left: '0', bottom: '-12%', width: '70%', height: '18%' });
    else if (kind === 'arrow') Object.assign(d.style, { left: '-16%', top: '-6%', width: '18%', height: '30%' });
    else Object.assign(d.style, { right: '-10%', top: '-14%', width: '14%', height: '30%' });
    d.setAttribute('preserveAspectRatio', 'none');
    entry.appendChild(d);
  }

  /** Circles a loaded word once it's been written. */
  function ring(entry, span) {
    const box = entry.querySelector('.txt');
    const r = document.createElementNS(SVGNS, 'svg');
    r.setAttribute('class', 'ring draw');
    r.setAttribute('viewBox', '0 0 100 50');
    r.setAttribute('preserveAspectRatio', 'none');
    r.innerHTML = '<path d="M60 4 C 90 2, 99 20, 94 32 C 88 46, 30 50, 10 40 C -4 32, 4 10, 30 6 C 44 4, 56 6, 66 10"/>';
    const pad = span.offsetHeight * 0.25;
    Object.assign(r.style, { left: span.offsetLeft - pad + 'px', top: span.offsetTop - pad * 0.6 + 'px', width: span.offsetWidth + pad * 2 + 'px', height: span.offsetHeight + pad * 1.2 + 'px' });
    box.appendChild(r);
  }

  function turnPage() {
    // the right page lifts and turns over onto the left, carrying its writing away
    const src = tall ? R : R;
    const leaf = el('div', 'leaf', spread);
    const rect = { left: src.offsetLeft, width: src.offsetWidth };
    Object.assign(leaf.style, { left: rect.left + 'px', width: rect.width + 'px' });
    const front = el('div', 'pg r', leaf);
    while (src.firstChild) front.appendChild(src.firstChild);
    el('div', 'pg l back', leaf);
    const a = anim(leaf, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-90deg) translateZ(10px)', offset: 0.5 }, { transform: 'rotateY(-180deg)' }], { duration: still.matches ? 0 : 1000, easing: 'cubic-bezier(.45,.05,.3,1)' });
    turning = a.finished.then(() => { leaf.remove(); turning = null; }, () => { leaf.remove(); turning = null; });
    setTimeout(() => freshSpread(), tall ? 450 : 520);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) {
      // a doodle in a corner while nothing's sung
      const p = pick(pages());
      sticker(p, pick(['flower', 'sparkle', 'smile', 'star']), { x: rand(10, 75), y: rand(55, 80), size: 'calc(var(--rule) * 2.4)' });
      return;
    }
    if (!slots.length) { turnPage(); await new Promise((r) => setTimeout(r, 620)); if (!alive()) return; }
    // a chorus line takes the biggest free slot; otherwise the next one
    let si = 0;
    if (l.isChorus) slots.forEach((s, i) => { if (s[3] * s[4] > slots[si][3] * slots[si][4]) si = i; });
    const [page, x, y, w, h] = slots.splice(si, 1)[0];
    const entry = el('div', 'entry' + (l.isChorus ? ' chorus' : ''), page);
    const hand = l.isChorus ? pick([HANDS[0], HANDS[3], HANDS[1]]) : pick(HANDS);
    const pen = pick(PENS);
    entry.style.setProperty('--pen', pen);
    entry.style.setProperty('--hero', pick(PENS.filter((p) => p !== pen)));
    entry.style.setProperty('--hl', pick(['rgba(255,236,80,.7)', 'rgba(140,255,170,.6)', 'rgba(255,170,220,.65)', 'rgba(140,220,255,.6)']));
    Object.assign(entry.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%', rotate: rand(-4, 3) + 'deg' });
    const txt = el('div', 'txt', entry);
    cur = { entry, page, lyr: null, line: l, ringed: new Set() };
    if (chance(0.45)) doodle(entry);
    await Promise.race([fontReady(hand.fam.split(',')[0], hand.w), new Promise((r) => setTimeout(r, 1200))]);
    if (!alive()) return;
    cur.lyr = lyric(txt, l, { family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: 110, gap: 0.24, fill: 0.96 });
    if (said >= 0) cur.lyr.light(said);
    if (l.isChorus) {
      const kw = l.keywords?.[0]?.kind;
      sticker(page, KIND_STICKER[kw] || pick(['heart', 'star', 'sparkle']), { x: x + w - 10 + rand(-4, 2), y: Math.max(1, y - 6), size: 'calc(var(--rule) * 2.6)' });
    }
  }

  function onWord({ index, line }) {
    said = index;
    if (!cur?.lyr) return;
    cur.lyr.light(index);
    const kind = line.kw?.[index];
    if (kind && !cur.ringed.has(index)) {
      cur.ringed.add(index);
      const span = cur.lyr.spans[index];
      if (span) {
        if (chance(0.6)) ring(cur.entry, span);
        // and a sticker that matches the word, stuck near it
        const pr = cur.page.getBoundingClientRect(), sr = span.getBoundingClientRect();
        if (pr.width) sticker(cur.page, KIND_STICKER[kind] || 'star', {
          x: Math.min(86, ((sr.right - pr.left) / pr.width) * 100 + rand(-2, 3)),
          y: Math.max(0, ((sr.top - pr.top) / pr.height) * 100 - rand(6, 10)),
          size: 'calc(var(--rule) * 1.7)',
        });
      }
    }
  }

  function newTrack() {
    const tr = ctx.track;
    covers = tr?.artUrl ? [tr.artUrl] : [];
    if (tr) coversFor(tr).then((list) => { if (ctx.track === tr && list.length) covers = list; });
    freshSpread();
  }
  newTrack();

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord,
    onBeat() { const bl = pick(bulbs); anim(bl, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], 320); },
    onTrack() { newTrack(); },
    onReset() { cur = null; },
    destroy() { seq.cancel(); ro.disconnect(); void turning; },
  };
}
