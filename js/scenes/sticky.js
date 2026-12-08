// Sticky Notes: a detective's corkboard, bigger than the screen. Each line is
// pinned somewhere new (a Post-it, an index card, a torn notebook page, a
// strip of masking tape) in its own handwriting, and a red string runs from
// the last clue to the new one. Every few lines a photo goes up too (the
// song's cover or another of the artist's, printed and pinned). The camera
// glides from clue to clue, pulls back at the gaps to show the whole web,
// and leans in for the chorus, whose hot-pink notes get strung to each other.
import { el, css, anim, rand, pick, chance, clamp, sequencer, fontReady, lyric, useFonts, noise } from './lib.js';
import { coversFor, look, applyLook } from './art.js';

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
.sc-sticky .item .shade { position: absolute; inset: 0; border-radius: 2px; background: rgba(0,0,0,.42); filter: blur(calc(var(--lift, 1) * 10px)); translate: calc(var(--lift, 1) * 6px) calc(var(--lift, 1) * 16px); z-index: -1; transition: filter .5s, translate .5s; }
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
.sc-sticky .note .txt { position: relative; flex: 1; --ghost: .1; --gblur: 1.2px; }
.sc-sticky .note .txt .lw:not(.wait) { animation: kk-ink .3s ease-out; }
@keyframes kk-ink { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 -10% 0 0); } }
.sc-sticky .pin { position: absolute; left: 50%; top: 22px; width: 34px; height: 34px; translate: -50% -50%; border-radius: 50%; z-index: 3;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--pc) 40%, #fff), var(--pc) 45%, color-mix(in srgb, var(--pc) 55%, #000)); box-shadow: 4px 10px 8px rgba(0,0,0,.45); }
.sc-sticky .pin::after { content: ''; position: absolute; left: 30%; top: 22%; width: 22%; height: 18%; border-radius: 50%; background: rgba(255,255,255,.75); filter: blur(1px); }
.sc-sticky .washi { position: absolute; top: -18px; left: 50%; width: 46%; height: 40px; translate: -50% 0; rotate: var(--wr, -3deg); z-index: 3;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.35) 0 10px, transparent 10px 20px), var(--wc, rgba(120,190,200,.75)); clip-path: polygon(0 8%, 4% 0, 8% 10%, 12% 0, 16% 8%, 100% 0, 96% 92%, 100% 100%, 0 100%, 4% 90%); }
.sc-sticky .photo { background: #f4f1ea; padding: 18px 18px 56px; }
.sc-sticky .photo .img { width: 100%; height: 100%; overflow: hidden; background: #222; }
.sc-sticky .photo img { display: block; width: 100%; height: 100%; object-fit: cover; }
.sc-sticky .photo .cap { position: absolute; left: 18px; right: 18px; bottom: 12px; font: 400 30px/1 'Permanent Marker', cursive; color: #2b2340; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-sticky .file { background: #f3e2b5; padding: 26px 30px; font: 400 28px/1.45 'Courier Prime', monospace; color: #3a2e1e; }
.sc-sticky .file b { display: block; font: 700 18px/1 'Courier Prime', monospace; letter-spacing: .2em; color: #b3201c; border: 3px solid #b3201c; padding: 6px 10px; width: max-content; rotate: -4deg; margin-bottom: 14px; opacity: .85; }
.sc-sticky .strings { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; pointer-events: none; z-index: 1000; }
.sc-sticky .item.top { z-index: 1001 !important; }
.sc-sticky .item { transition: filter .8s, opacity .8s; }
.sc-sticky .item.far { filter: blur(2px) brightness(.82); }
.sc-sticky .item.farther { filter: blur(3.5px) brightness(.7); }
.sc-sticky .note .txt { --hero: #c4161c; }
.sc-sticky .strings path { fill: none; stroke-linecap: round; }
.sc-sticky .strings .s { stroke: #c4161c; stroke-width: 4; }
.sc-sticky .strings .sh { stroke: rgba(0,0,0,.35); stroke-width: 5; filter: blur(3px); }
.sc-sticky .under { position: absolute; left: 6%; right: 10%; height: 24px; bottom: 9%; pointer-events: none; overflow: visible; }
.sc-sticky .under path { fill: none; stroke: #1d1b2b; stroke-width: 6; stroke-linecap: round; stroke-dasharray: 600; stroke-dashoffset: 600; }
.sc-sticky .under.go path { transition: stroke-dashoffset .5s ease-out; stroke-dashoffset: 0; }
`);

export default function sticky(root, ctx) {
  root.classList.add('sc-sticky');
  const board = el('div', 'board', root);
  el('div', 'cork', board);
  const strings = document.createElementNS(SVGNS, 'svg');
  strings.setAttribute('class', 'strings');
  board.appendChild(strings);
  const light = el('div', 'light', root);
  useFonts('Shadows+Into+Light', 'Kalam:wght@700', 'Gochi+Hand', 'Reenie+Beanie');

  const seq = sequencer();
  let items = [], cur = null, n = 0, z = 1, last = null, lastChorusItem = null, sinceCover = 0, covers = [], t = 0;
  let cam = { x: 0, y: 0, s: 1, r: 0 }, want = { x: 0, y: 0, zoom: 1, r: 0 }, said = -1, wide = 0;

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
      for (const it of items.slice(-6)) near = Math.min(near, Math.hypot(it.x - x, (it.y - y) * 1.2) - (it.w + w) * 0.45);
      const score = Math.min(near, 200) - Math.hypot(x, y) * 0.08 + rand(0, 40);
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
    return best;
  }

  function pinEl(item, colour) {
    const p = el('div', 'pin', item);
    p.style.setProperty('--pc', colour || pick(PINS));
    return p;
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
      anim(node, [{ transform: 'translateY(-40px) scale(1.12) rotate(-8deg)', opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }],
        { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' });
      setTimeout(() => node.style.setProperty('--lift', '1'), 60);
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
    if (chance(0.5)) el('div', 'cap', node, pick(['who?', 'last seen', '?!', 'again', 'here', 'why', ctx.track?.artists || '']).slice(0, 18));
    const pos = near || spot(w, h);
    const it = mount(node, w, h, { ...pos, rot: rand(-8, 8) });
    if (chance(0.5)) pinEl(node); else { const wt = el('div', 'washi', node); wt.style.setProperty('--wr', rand(-6, 6) + 'deg'); it.pin.y = it.y - h / 2; }
    return it;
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
    cam = null;
  }

  function note(line) {
    const chorus = !!line.isChorus;
    const kind = chorus ? 'square' : pick(['square', 'square', 'square', 'card', 'torn', 'tape']);
    const node = el('div', `item note ${kind}`, board);
    el('div', 'face', node);
    const txt = el('div', 'txt', node);
    let w = N, h = N;
    if (kind === 'card') { w = N * 1.45; h = N * 0.9; txt.style.padding = '74px 34px 22px'; }
    else if (kind === 'torn') { w = N * 1.05; h = N * 1.3; txt.style.padding = '60px 30px 30px 70px'; }
    else if (kind === 'tape') { w = N * 1.7; h = N * 0.5; txt.style.padding = '18px 34px'; }
    else { txt.style.padding = `${N * 0.12}px ${N * 0.09}px ${N * 0.13}px`; }
    if (chorus) { w = h = N * 1.15; }
    node.style.setProperty('--c', chorus ? CHORUS : COLORS[n++ % COLORS.length]);
    const it = mount(node, w, h, { ...spot(w, h), rot: kind === 'tape' ? rand(-9, 9) : rand(-6, 6) });
    if (kind === 'tape') it.pin.y = it.y;
    else if (kind === 'card' && chance(0.5)) { const wt = el('div', 'washi', node); wt.style.setProperty('--wc', 'rgba(240,170,190,.8)'); it.pin.y = it.y - h / 2; }
    else pinEl(node, chorus ? '#fff' : undefined);
    it.txt = txt;
    it.hand = chorus ? HANDS[0] : pick(HANDS);
    return it;
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    if (line.isGap) { cur = null; wide = 1; return; }
    wide = 0;
    if (!items.length) newCase();
    const it = note(line);
    string(line.isChorus && lastChorusItem ? lastChorusItem : last, it);
    if (line.isChorus && lastChorusItem && last !== lastChorusItem) string(last, it);
    items.forEach((x, i) => { const age = items.length - i; x.el.classList.toggle('far', age > 3 && age <= 6); x.el.classList.toggle('farther', age > 6); });
    if (cur) cur.el.classList.remove('top');
    it.el.classList.add('top');
    last = it; cur = it;
    if (line.isChorus) lastChorusItem = it;
    // every few lines a photo goes up next to the note, strung to it
    if (!line.isChorus && ++sinceCover >= 3 && covers.length) {
      sinceCover = 0;
      const p = photo(pick(covers));
      string(it, p);
    }
    await Promise.race([fontReady(it.hand.fam.split(',')[0], it.hand.w), new Promise((r) => setTimeout(r, 1200))]);
    if (!alive()) return;
    it.lyr = lyric(it.txt, line, { family: it.hand.fam, weight: it.hand.w, lineHeight: it.hand.lh, maxSize: 150, fill: 0.92 });
    if (line.isChorus) {
      const u = document.createElementNS(SVGNS, 'svg');
      u.setAttribute('class', 'under');
      u.setAttribute('viewBox', '0 0 300 20');
      u.setAttribute('preserveAspectRatio', 'none');
      u.innerHTML = '<path d="M4 12 C 60 4, 120 18, 180 9 S 270 6, 296 11" />';
      it.el.appendChild(u);
      it.under = u;
    }
    if (said >= 0) it.lyr.light(said);
  }

  function frame(dt) {
    const { W, H } = view();
    const focus = cur || last;
    if (focus) {
      want.x = focus.x; want.y = focus.y + (focus.h || N) * 0.04;
      want.r = -(parseFloat(focus.el.style.rotate) || 0) * 0.35;
    }
    const chorus = cur?.under ? 1 : 0;
    want.zoom = wide ? 0.42 : chorus ? 1.06 : 1;
    const s = baseScale() * want.zoom;
    const wob = still.matches ? 0 : 1;
    const target = { x: want.x + noise(t * 0.15, 2) * 18 * wob, y: want.y + noise(t * 0.13, 5) * 14 * wob, s, r: want.r * wob };
    if (!cam || dt == null) cam = target;
    else {
      const k = 1 - Math.exp(-dt * 2.2);
      for (const key of ['x', 'y', 's', 'r']) cam[key] += (target[key] - cam[key]) * k;
    }
    board.style.transform = `translate(${W / 2}px, ${H / 2}px) rotate(${cam.r.toFixed(2)}deg) scale(${cam.s.toFixed(4)}) translate(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px)`;
    // the lamp stays put while the board slides under it
    light.style.setProperty('--lx', (40 - (cam.x / 3000) * 20).toFixed(1) + '%');
    light.style.setProperty('--ly', (25 - (cam.y / 3000) * 20).toFixed(1) + '%');
  }
  const ro = new ResizeObserver(() => frame(null));
  ro.observe(root);
  newCase();
  frame(null);

  return {
    meta: 'light',
    onLine,
    onTrack() { newCase(); frame(null); },
    onWord({ index, line }) {
      said = index;
      cur?.lyr?.light(index);
      if (cur?.under && index === line.words.length - 1) cur.under.classList.add('go');
    },
    onBeat(b) {
      const p = cur?.el.querySelector('.pin');
      if (b.bar === 0 && p) anim(p, [{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 220);
    },
    onTick({ dt }) { if (!dt) return; t += dt; frame(dt); },
    onReset() { cur = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
