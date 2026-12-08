// Chalkboard: a classroom board in the afternoon light from the window. Each
// line is chalked up somewhere new on the board, word by word as it's sung,
// in one of several handwritings (neat, scrawly, block capitals), with dust
// falling off the stick. Loaded words get circled, underlined, starred or
// pointed at. When the board fills up the eraser swipes the oldest line into
// a cloudy smear that stays. The chorus is written big in coloured chalk
// across the middle, boxed in; instrumentals get a doodled music staff.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, fitRows, fontReady, useFonts, clamp, svg } from './lib.js';

const HANDS = [
  { fam: "'Caveat'", w: 700, lh: 1.05 },
  { fam: "'Kalam'", w: 400, lh: 1.15 },
  { fam: "'Gochi Hand'", w: 400, lh: 1.1 },
  { fam: "'Schoolbell'", w: 400, lh: 1.15 },
  { fam: "'Rock Salt'", w: 400, lh: 1.45, scale: 0.72 },
];
const BIG = { fam: "'Cabin Sketch'", w: 700, lh: 1.05 };
const COLORS = ['#ffb3c7', '#fff3a0', '#a6ecff', '#c9f5a2', '#ffc98f'];
const WHITE = '#f1f1e8';
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('chalkboard', `
.sc-chalkboard { background: #8d9a7e; overflow: hidden; }
.sc-chalkboard .wall { position: absolute; inset: 0;
  background: linear-gradient(115deg, rgba(255,236,190,.35), transparent 45%), linear-gradient(#a4ad92, #7c876d 70%, #5f6852); }
.sc-chalkboard .wall::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 12%; background: linear-gradient(#6d5238, #4b3826); box-shadow: 0 -3px 0 #3a2a1c; }
.sc-chalkboard .clock { position: absolute; width: 7vmin; aspect-ratio: 1; border-radius: 50%; background: #f7f3ea; box-shadow: 0 0 0 .6vmin #2b2b2b, 0 1vmin 1.6vmin rgba(0,0,0,.35); }
.sc-chalkboard .clock i { position: absolute; left: 50%; bottom: 50%; width: .35vmin; background: #222; transform-origin: 50% 100%; border-radius: 2px; }
.sc-chalkboard .persp { position: absolute; inset: 0; perspective: 1800px; }
.sc-chalkboard .frame { position: absolute; transform-style: preserve-3d; transform: rotateY(var(--ry, -3deg)) rotateX(1deg); border-radius: 6px;
  background: linear-gradient(90deg, #5a3b22, #7a5434 20%, #6a4529 80%, #4e321c); padding: 1.6vmin;
  box-shadow: 0 2.2vmin 3vmin rgba(0,0,0,.45), 0 .5vmin 0 #3a2615 inset; }
.sc-chalkboard .board { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 2px;
  background: radial-gradient(ellipse at 30% 30%, rgba(255,255,255,.05), transparent 60%), radial-gradient(ellipse at 80% 75%, rgba(255,255,255,.035), transparent 50%), #22332b;
  box-shadow: inset 0 0 50px rgba(0,0,0,.6), inset 0 0 0 1px rgba(0,0,0,.5); }
.sc-chalkboard .board::before { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .55;
  background: radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.5px) 0 0 / 3px 3px; }
.sc-chalkboard .sun { position: absolute; inset: -20%; pointer-events: none; z-index: 6; mix-blend-mode: screen;
  background: linear-gradient(105deg, transparent 30%, rgba(255,230,170,.08) 38%, rgba(255,230,170,.14) 44%, transparent 52%, transparent 60%, rgba(255,230,170,.08) 64%, transparent 70%); }
.sc-chalkboard .tray { position: absolute; left: 1%; right: 1%; bottom: -1.2vmin; height: 2vmin; background: linear-gradient(#8a6440, #4e321c); border-radius: 2px; transform: translateZ(10px); box-shadow: 0 1vmin 1.2vmin rgba(0,0,0,.4); }
.sc-chalkboard .stick { position: absolute; bottom: .7vmin; height: 1.1vmin; border-radius: .55vmin; box-shadow: 0 2px 2px rgba(0,0,0,.3); }
.sc-chalkboard .eraser { position: absolute; width: 13vmin; height: 5vmin; z-index: 7; border-radius: 6px; pointer-events: none; left: 72%; bottom: 1vmin;
  background: linear-gradient(#9a6a3a 0 48%, #ece5d8 48% 80%, #cfc6b6); box-shadow: 0 6px 12px rgba(0,0,0,.45); transform: rotate(-4deg); }
.sc-chalkboard .ln { position: absolute; --ghost: 1; z-index: 2; }
.sc-chalkboard .ln .lw { color: var(--c, ${WHITE}); text-shadow: 0 0 1.5px var(--c, ${WHITE}), 0 0 6px color-mix(in srgb, var(--c, ${WHITE}) 30%, transparent); filter: url(#chalk-rough); }
.sc-chalkboard .ln .lw.wait { clip-path: inset(-20% 100% -20% 0); opacity: 1; transform: none; }
.sc-chalkboard .ln .lw.on { clip-path: inset(-20% 0 -20% 0); transition: clip-path var(--wd, .35s) linear; }
.sc-chalkboard .ln.gone .lw, .sc-chalkboard .ln.gone svg { opacity: .07; filter: blur(5px); transition: opacity .5s, filter .5s; }
.sc-chalkboard .smear { position: absolute; z-index: 1; pointer-events: none; border-radius: 50%; filter: blur(14px); background: rgba(235,240,232,.08); }
.sc-chalkboard .chalk { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 8; opacity: 0; transition: opacity .2s, left .18s cubic-bezier(.4,0,.2,1), top .18s cubic-bezier(.4,0,.2,1); }
.sc-chalkboard .chalk::before { content: ''; position: absolute; left: -1vmin; bottom: 0; width: 1.8vmin; height: 7vmin; border-radius: 3px;
  background: linear-gradient(90deg, #cfcfcf, #fff, #bdbdbd); box-shadow: 4px 6px 8px rgba(0,0,0,.45); transform: rotate(28deg); transform-origin: 50% 100%; }
.sc-chalkboard .dust { position: absolute; width: 3px; height: 3px; background: rgba(255,255,255,.75); border-radius: 50%; pointer-events: none; z-index: 3; }
.sc-chalkboard .puff { position: absolute; border-radius: 50%; background: radial-gradient(rgba(240,240,232,.4), transparent 70%); pointer-events: none; z-index: 7; }
.sc-chalkboard svg.doodle { position: absolute; overflow: visible; pointer-events: none; z-index: 2; }
.sc-chalkboard svg.doodle path { fill: none; stroke: var(--c, ${WHITE}); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; filter: url(#chalk-rough); }
`);

export default function chalkboard(root, ctx) {
  root.classList.add('sc-chalkboard');
  useFonts('Kalam:wght@400;700', 'Gochi+Hand', 'Schoolbell', 'Cabin+Sketch:wght@700');
  const defs = svg('svg', { width: 0, height: 0, style: 'position:absolute' }, root);
  defs.innerHTML = '<filter id="chalk-rough"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/><feComposite in2="SourceGraphic" operator="in"/></filter>';
  el('div', 'wall', root);
  const clock = el('div', 'clock', root);
  const hands = [el('i', null, clock), el('i', null, clock)];
  hands[0].style.height = '28%'; hands[1].style.height = '40%';
  const persp = el('div', 'persp', root);
  const frame = el('div', 'frame', persp);
  const board = el('div', 'board', frame);
  const sun = el('div', 'sun', board);
  const tray = el('div', 'tray', frame);
  [['8%', '7vmin', WHITE], ['17%', '4vmin', '#ffb3c7'], ['22%', '5vmin', '#fff3a0'], ['28%', '3vmin', '#a6ecff']].forEach(([l, w, c]) => Object.assign(el('div', 'stick', tray).style, { left: l, width: w, background: c }));
  const eraser = el('div', 'eraser', frame);
  const chalk = el('div', 'chalk', board);
  const seq = sequencer();
  let lines = [], cur = null, said = -1, t = 0, handIdx = 0, sunX = 0;

  function size() {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    const fw = tall ? W * 0.94 : W * 0.86, fh = tall ? H * 0.74 : H * 0.78;
    Object.assign(frame.style, { left: (W - fw) / 2 + 'px', top: (tall ? H * 0.1 : H * 0.07) + 'px', width: fw + 'px', height: fh + 'px' });
    frame.style.setProperty('--ry', tall ? '0deg' : '-3deg');
    Object.assign(clock.style, tall ? { left: '50%', top: '1.5vmin', translate: '-50% 0', width: '6vmin' } : { left: 'auto', right: '2vmin', top: '1vmin', translate: 'none' });
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  /* ---------- drawing ---------- */
  function drawPath(d, box, c, dur, parent = board) {
    const s = svg('svg', { class: 'doodle', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, parent);
    Object.assign(s.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
    s.style.setProperty('--c', c);
    const p = svg('path', { d, 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, s);
    anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, easing: 'ease-in-out' });
    return s;
  }
  const rel = (e) => { const r = e.getBoundingClientRect(), b = board.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }; };

  // a mark for a loaded word: what kind of word it is picks the doodle
  function markWord(span, kind, c, holder) {
    const r = rel(span);
    const pad = r.h * 0.15;
    const shapes = {
      circle: () => drawPath('M50 4 C 85 2 99 30 97 52 C 95 82 70 98 45 96 C 18 94 2 74 4 48 C 6 22 26 6 58 8', { x: r.x - pad * 2, y: r.y - pad, w: r.w + pad * 4, h: r.h + pad * 2 }, c, 600),
      under: () => drawPath('M0 40 Q 30 10 55 45 T 100 30', { x: r.x, y: r.y + r.h * 0.92, w: r.w, h: r.h * 0.22 }, c, 400),
      double: () => drawPath('M0 20 L100 25 M4 75 L96 80', { x: r.x, y: r.y + r.h * 0.9, w: r.w, h: r.h * 0.25 }, c, 450),
      star: () => drawPath('M50 0 L61 36 L100 38 L69 60 L80 100 L50 76 L20 100 L31 60 L0 38 L39 36 Z', { x: r.x + r.w + pad, y: r.y - r.h * 0.35, w: r.h * 0.55, h: r.h * 0.55 }, c, 500),
      heart: () => drawPath('M50 92 C 10 64 0 40 12 22 C 24 6 44 10 50 28 C 56 10 76 6 88 22 C 100 40 90 64 50 92 Z', { x: r.x + r.w * 0.5 - r.h * 0.3, y: r.y - r.h * 0.75, w: r.h * 0.6, h: r.h * 0.6 }, c, 600),
      arrow: () => drawPath('M0 90 Q 40 95 88 30 M70 30 L90 26 L88 48', { x: r.x - r.h * 1.6, y: r.y + r.h * 0.4, w: r.h * 1.5, h: r.h * 0.9 }, c, 500),
      bolt: () => drawPath('M60 0 L30 50 L55 50 L35 100', { x: r.x + r.w + pad, y: r.y - r.h * 0.2, w: r.h * 0.4, h: r.h * 0.9 }, c, 400),
      drops: () => drawPath('M20 10 Q 10 40 20 45 Q 30 40 20 10 M60 40 Q 50 70 60 75 Q 70 70 60 40', { x: r.x + r.w * 0.3, y: r.y + r.h, w: r.h * 0.6, h: r.h * 0.6 }, c, 500),
      sun: () => drawPath('M50 30 A 20 20 0 1 1 49.9 30 M50 0 L50 15 M50 85 L50 100 M0 50 L15 50 M85 50 L100 50 M15 15 L25 25 M75 75 L85 85 M85 15 L75 25 M25 75 L15 85', { x: r.x + r.w + pad, y: r.y - r.h * 0.5, w: r.h * 0.7, h: r.h * 0.7 }, c, 700),
    };
    const byKind = { love: 'heart', light: 'sun', shake: 'bolt', break: 'bolt', cry: 'drops', rain: 'drops', money: 'star', fire: 'star' };
    const name = byKind[kind] && chance(0.7) ? byKind[kind] : pick(['circle', 'under', 'double', 'circle', 'arrow', 'star']);
    holder.appendChild(shapes[name]());
  }

  function dust(x, y, n = 4) {
    if (still.matches) return;
    for (let i = 0; i < n; i++) {
      const d = el('div', 'dust', board);
      Object.assign(d.style, { left: x + rand(-4, 4) + 'px', top: y + 'px' });
      out(d, [{ transform: 'translate(0,0)', opacity: 0.85 }, { transform: `translate(${rand(-12, 12)}px, ${rand(50, 140)}px)`, opacity: 0 }], { duration: rand(700, 1500), easing: 'ease-in' });
    }
  }

  /* ---------- erasing ---------- */
  async function erase(targets) {
    targets = targets.filter((x) => x.isConnected && !x.classList.contains('gone'));
    if (!targets.length) return;
    const fr = frame.getBoundingClientRect(), br = board.getBoundingClientRect();
    const boxes = targets.map((x) => x.getBoundingClientRect());
    const top = Math.min(...boxes.map((b) => b.top)) - fr.top, bottom = Math.max(...boxes.map((b) => b.bottom)) - fr.top;
    const left = Math.min(...boxes.map((b) => b.left)) - fr.left, right = Math.max(...boxes.map((b) => b.right)) - fr.left;
    const passes = clamp(Math.round((bottom - top) / 45), 2, 7);
    const kf = [];
    for (let i = 0; i <= passes; i++) {
      const y = top + ((bottom - top) * i) / passes - eraser.offsetHeight / 2;
      kf.push({ left: (i % 2 ? right - eraser.offsetWidth * 0.6 : left - eraser.offsetWidth * 0.3) + 'px', top: y + 'px', bottom: 'auto', transform: `rotate(${rand(-12, 12)}deg)` });
    }
    const start = { left: eraser.offsetLeft + 'px', top: eraser.offsetTop + 'px', bottom: 'auto', transform: 'rotate(-4deg)' };
    const dur = still.matches ? 1 : 150 * passes + 250;
    const a = anim(eraser, [start, ...kf, start], { duration: dur + 500, easing: 'ease-in-out', fill: 'none' });
    setTimeout(() => {
      targets.forEach((x) => x.classList.add('gone'));
      // the wipe leaves a cloudy smear behind, and a puff of dust
      const sm = el('div', 'smear', board);
      Object.assign(sm.style, { left: left - (br.left - fr.left) + 'px', top: top - (br.top - fr.top) + 'px', width: right - left + 'px', height: bottom - top + 'px', rotate: rand(-4, 4) + 'deg' });
      for (let i = 0; i < 3 && !still.matches; i++) {
        const p = el('div', 'puff', board);
        const s = rand(40, 90);
        Object.assign(p.style, { width: s + 'px', height: s + 'px', left: rand(left, right) - (br.left - fr.left) + 'px', top: rand(top, bottom) - (br.top - fr.top) + 'px' });
        out(p, [{ opacity: 0.9, transform: 'scale(.5)' }, { opacity: 0, transform: `translateY(${rand(20, 60)}px) scale(1.8)` }], { duration: 1400 });
      }
      const smears = board.querySelectorAll('.smear');
      for (let i = 0; i < smears.length - 6; i++) smears[i].remove();
    }, dur * 0.45);
    await a.finished.catch(() => {});
    const gone = board.querySelectorAll('.ln.gone');
    for (let i = 0; i < gone.length - 5; i++) gone[i].remove();
  }

  /* ---------- placement: somewhere free on the board ---------- */
  function spot(BW, BH, w, h) {
    const taken = lines.filter((x) => x.isConnected && !x.classList.contains('gone')).map(rel);
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < 24; i++) {
      const x = rand(BW * 0.04, Math.max(BW * 0.04, BW * 0.96 - w));
      const y = rand(BH * 0.05, Math.max(BH * 0.05, BH * 0.9 - h));
      const overlap = taken.reduce((a, r) => a + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
      const score = -overlap + rand(0, 10);
      if (score > bestScore) { bestScore = score; best = { x, y, overlap }; }
    }
    return best;
  }

  async function write(line, alive) {
    const BW = board.clientWidth, BH = board.clientHeight;
    const big = !!line.isChorus;
    let live = lines.filter((x) => x.isConnected && !x.classList.contains('gone') && x.tagName === 'DIV');
    if (big && live.length) { erase(live); live = []; await sleep(still.matches ? 0 : 450); }
    else if (live.length >= 3) { erase([live[0]]); live = live.slice(1); await sleep(still.matches ? 0 : 300); }
    if (!alive()) return;
    const hand = big ? BIG : HANDS[handIdx = (handIdx + 1 + Math.floor(rand(0, HANDS.length - 1))) % HANDS.length];
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const c = big ? pick(COLORS) : chance(0.18) ? pick(COLORS) : WHITE;
    const wFrac = big ? 0.88 : rand(0.5, 0.7), hFrac = big ? 0.62 : rand(0.26, 0.38);
    const maxW = BW * wFrac, maxH = BH * hFrac;
    const words = line.words;
    const { size, rows } = fitRows(words.join(' '), { family: hand.fam, weight: hand.w, maxWidth: maxW, maxHeight: maxH, maxSize: BH * (big ? 0.27 : 0.16) * (hand.scale || 1), lineHeight: hand.lh });
    const hgt = rows.length * size * hand.lh;
    let pos;
    if (big) pos = { x: (BW - maxW) / 2, y: (BH - hgt) / 2 };
    else {
      pos = spot(BW, BH, maxW, hgt);
      // nowhere clear? wipe the oldest line and take its place
      if (pos.overlap > 0 && live.length) { const old = live[0]; const r = rel(old); erase([old]); pos = { x: clamp(r.x, BW * 0.03, BW * 0.97 - maxW), y: clamp(r.y, BH * 0.04, BH * 0.92 - hgt) }; await sleep(still.matches ? 0 : 350); if (!alive()) return; }
    }
    const holder = el('div', 'ln', board);
    Object.assign(holder.style, { left: pos.x + 'px', top: pos.y + 'px', width: maxW + 'px', height: hgt * 1.12 + 'px' });
    holder.style.setProperty('--c', c);
    holder.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'flex-start', 'center']));
    holder.style.setProperty('--lalign', 'left');
    holder.style.rotate = (big ? rand(-1.5, 1.5) : rand(-4, 3)).toFixed(1) + 'deg';
    holder.classList.add('kk-lyric');
    holder.style.font = `${hand.w} ${size}px / ${hand.lh} ${hand.fam}`;
    const spans = words.map((w, i) => {
      const kw = line.kw?.[i];
      const s = el('span', 'lw wait' + (kw ? ` kw kw-${kw}` : ''), holder, w);
      if (i < words.length - 1) s.style.marginRight = '0.3em';
      return s;
    });
    // real glyphs and gaps wrap a little wider than the measure: shrink to fit
    holder.style.overflow = 'visible';
    holder.style.alignContent = 'flex-start';
    let fsz = size;
    for (let i = 0; i < 14 && (holder.scrollHeight > holder.clientHeight + 2 || holder.scrollWidth > holder.clientWidth + 2); i++) { fsz *= 0.93; holder.style.fontSize = fsz + 'px'; }
    lines.push(holder);
    cur = { line, holder, spans, c, big, lit: -1, marked: 0 };
    chalk.style.opacity = 1;
    if (!line.wordTimes?.length) {
      // no word timing: write it out across most of the line
      const per = clamp((line.duration * 0.6) / Math.max(1, words.length), 90, 500);
      for (let i = 0; i < words.length; i++) { if (!alive()) return; reveal(i, per); await sleep(per); }
    } else if (said >= 0) for (let i = 0; i <= said; i++) reveal(i, 120);
  }

  function reveal(i, ms = 300) {
    if (!cur || i <= cur.lit) return;
    for (let k = cur.lit + 1; k <= i; k++) {
      const s = cur.spans[k];
      if (!s) continue;
      s.style.setProperty('--wd', clamp(ms, 80, 600) + 'ms');
      s.classList.remove('wait');
      s.classList.add('on');
      const r = rel(s);
      chalk.style.left = r.x + r.w + 'px';
      chalk.style.top = r.y + r.h * 0.85 + 'px';
      dust(r.x + r.w * 0.6, r.y + r.h * 0.9, 3);
      const kind = cur.line.kw?.[k];
      if (kind && cur.marked < 2) { cur.marked++; const hold = cur; setTimeout(() => hold.holder.isConnected && markWord(s, kind, hold.c, hold.holder), ms); }
    }
    cur.lit = i;
    if (i >= cur.spans.length - 1) {
      const hold = cur;
      setTimeout(() => {
        if (cur === hold) chalk.style.opacity = 0;
        if (!hold.holder.isConnected) return;
        const r = rel(hold.holder);
        if (hold.big) {
          const pad = r.h * 0.12;
          // the box is drawn on the board, so it sits outside the rotated line
          lines.push(drawPath('M2 6 Q 50 0 98 4 Q 101 50 97 96 Q 50 101 3 95 Q -1 50 4 3', { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 }, hold.c, 700));
        } else if (!hold.marked && chance(0.35)) {
          hold.holder.appendChild(drawPath('M0 50 Q 25 10 50 50 T 100 50', { x: 0, y: r.h * 0.96, w: r.w * 0.7, h: r.h * 0.08 }, hold.c, 500, hold.holder));
        }
      }, ms + 200);
    }
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    if (line.isGap) {
      cur = null;
      chalk.style.opacity = 0;
      const live = lines.filter((x) => x.isConnected && !x.classList.contains('gone'));
      if (live.length > 1) erase(live.slice(0, -1));
      const BW = board.clientWidth, BH = board.clientHeight;
      const d = 'M0 10 L100 10 M0 30 L100 30 M0 50 L100 50 M0 70 L100 70 M0 90 L100 90 M20 80 Q 16 95 24 92 M24 92 L24 40 M60 60 Q 56 75 64 72 M64 72 L64 20 L80 26';
      const w = BW * 0.4;
      const p = spot(BW, BH, w, BH * 0.2);
      const s = drawPath(d, { x: p.x, y: p.y, w, h: BH * 0.18 }, WHITE, 1600);
      s.classList.add('ln');
      lines.push(s);
      return;
    }
    await write(line, alive);
  }

  return {
    meta: 'none',
    onTrack() { board.querySelectorAll('.ln, .doodle, .smear').forEach((g) => g.remove()); lines = []; cur = null; },
    onLine,
    onWord({ index, line }) {
      said = index;
      const next = line?.wordTimes?.[index + 1], now = line?.wordTimes?.[index];
      reveal(index, next && now ? (next - now) * 0.8 : 300);
    },
    onTick({ dt }) {
      t += dt;
      // the clock ticks on, the window light drifts across the board
      hands[0].style.transform = `translateX(-50%) rotate(${(t * 0.5) % 360}deg)`;
      hands[1].style.transform = `translateX(-50%) rotate(${(t * 6) % 360}deg)`;
      sunX = Math.sin(t * 0.05) * 6;
      sun.style.transform = `translateX(${sunX.toFixed(2)}%)`;
    },
    onReset() { board.querySelectorAll('.ln, .doodle').forEach((g) => g.remove()); lines = []; cur = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
