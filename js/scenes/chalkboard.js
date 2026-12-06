// Chalkboard: an invisible hand writes each line in chalk (dust falls off
// the chalk as it goes). The eraser swipes old lines into ghostly smudges
// that build up over the song. Chorus lines get coloured chalk and a
// hand-drawn box; instrumentals get a doodled music staff.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, write, fitRows, fontReady, clamp, svg } from './lib.js';

css('chalkboard', `
.sc-chalkboard { background: #3a2a1c; padding: 3.5vmin; }
.sc-chalkboard .board { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 4px;
  background: radial-gradient(ellipse at 30% 30%, rgba(255,255,255,.06), transparent 60%), radial-gradient(ellipse at 80% 70%, rgba(255,255,255,.04), transparent 50%), #23332b;
  box-shadow: inset 0 0 0 1.2vmin #6b4a2f, inset 0 0 0 1.6vmin #4a301c, inset 0 0 60px rgba(0,0,0,.6); }
.sc-chalkboard .board::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background: radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.5px) 0 0 / 3px 3px; }
.sc-chalkboard .tray { position: absolute; left: 3.5vmin; right: 3.5vmin; bottom: 1.4vmin; height: 2.2vmin; background: linear-gradient(#7a5536, #4a301c); border-radius: 2px; z-index: 3; }
.sc-chalkboard .stick { position: absolute; bottom: 2.4vmin; height: 1.2vmin; border-radius: .6vmin; z-index: 4; }
.sc-chalkboard .eraser { position: absolute; width: 14vmin; height: 5.5vmin; z-index: 5; border-radius: 6px; pointer-events: none;
  background: linear-gradient(#a0703f 0 45%, #e8e2d6 45%); box-shadow: 0 6px 12px rgba(0,0,0,.4); left: 75%; bottom: 3vmin; transform: rotate(-4deg); }
.sc-chalkboard .ink { position: absolute; font: 700 var(--fs, 50px)/1.08 'Caveat', cursive; color: var(--c, #f2f2ea); text-align: var(--al, center);
  text-shadow: 0 0 2px var(--c, #f2f2ea); filter: url(#chalk-rough); }
.sc-chalkboard .ghost { opacity: .1; filter: blur(4px); transition: opacity .4s, filter .4s; }
.sc-chalkboard .chalk { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 4; opacity: 0; transition: opacity .2s; }
.sc-chalkboard .chalk::before { content: ''; position: absolute; left: -1vmin; bottom: 0; width: 2vmin; height: 8vmin; border-radius: 3px;
  background: linear-gradient(90deg, #cfcfcf, #fff, #bdbdbd); box-shadow: 3px 4px 6px rgba(0,0,0,.4); transform: rotate(25deg); transform-origin: 50% 100%; }
.sc-chalkboard .dust { position: absolute; width: 3px; height: 3px; background: rgba(255,255,255,.7); border-radius: 50%; pointer-events: none; }
.sc-chalkboard svg.doodle { position: absolute; overflow: visible; pointer-events: none; }
.sc-chalkboard svg.doodle path { fill: none; stroke: var(--c, #f2f2ea); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; filter: url(#chalk-rough); }
`);

const COLORS = ['#ffb3c7', '#fff59d', '#9fe8ff', '#c5f59a'];

export default function chalkboard(root, ctx) {
  root.classList.add('sc-chalkboard');
  const defs = svg('svg', { width: 0, height: 0, style: 'position:absolute' }, root);
  defs.innerHTML = '<filter id="chalk-rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.5"/><feComposite in2="SourceGraphic" operator="in"/></filter>';
  const board = el('div', 'board', root);
  el('div', 'tray', root);
  [['22%', '7vmin', '#f2f2ea'], ['31%', '4vmin', '#ffb3c7'], ['36%', '5vmin', '#fff59d']].forEach(([l, w, c]) => Object.assign(el('div', 'stick', root).style, { left: l, width: w, background: c }));
  const eraser = el('div', 'eraser', root);
  const chalk = el('div', 'chalk', board);
  const seq = sequencer();
  let lines = [], dustTimer = null;

  async function erase(targets, all) {
    if (!targets.length) return;
    const br = board.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const boxes = targets.map((t) => t.getBoundingClientRect());
    const top = Math.min(...boxes.map((b) => b.top)) - rr.top, bottom = Math.max(...boxes.map((b) => b.bottom)) - rr.top;
    const left = Math.min(...boxes.map((b) => b.left)) - rr.left, right = Math.max(...boxes.map((b) => b.right)) - rr.left;
    const passes = Math.max(2, Math.round((bottom - top) / 40));
    const frames = [{ left: '75%', top: 'auto', bottom: '3vmin' }];
    const kf = [];
    for (let i = 0; i <= passes; i++) {
      const y = top + ((bottom - top) * i) / passes - 20;
      kf.push({ left: (i % 2 ? right : left - 40) + 'px', top: y + 'px', bottom: 'auto', transform: `rotate(${rand(-10, 10)}deg)` });
    }
    eraser.style.bottom = 'auto';
    const a = anim(eraser, [{ left: eraser.offsetLeft + 'px', top: eraser.offsetTop + 'px', transform: 'rotate(-4deg)' }, ...kf], { duration: 160 * passes + 200, easing: 'ease-in-out' });
    setTimeout(() => targets.forEach((t) => t.classList.add('ghost')), 160 * passes * 0.5);
    await a.finished.catch(() => {});
    anim(eraser, [{ left: eraser.style.left || eraser.offsetLeft + 'px', top: eraser.offsetTop + 'px' }, { left: '75%', top: br.height - rr.height * 0.12 + 'px', transform: 'rotate(-4deg)' }], { duration: 400, easing: 'ease-out' });
    // keep a few ghosts around
    const ghosts = board.querySelectorAll('.ghost');
    for (let i = 0; i < ghosts.length - 8; i++) ghosts[i].remove();
  }

  function drawPath(d, box, c, dur) {
    const s = svg('svg', { class: 'doodle', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, board);
    Object.assign(s.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
    s.style.setProperty('--c', c);
    const p = svg('path', { d, 'vector-effect': 'non-scaling-stroke', pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, s);
    anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: dur, easing: 'ease-in-out' });
    return s;
  }

  async function onLine(line) {
    const alive = seq.next();
    const BW = board.clientWidth, BH = board.clientHeight;
    // every other line (or when crowded), wipe what's there
    const live = lines.filter((l) => l.isConnected && !l.classList.contains('ghost'));
    const layout = line.isChorus ? 'center' : pick(['center', 'left', 'left', 'right', 'big']);
    const crowded = live.length >= 2 || live.some((l) => l.dataset.layout === 'big' || l.dataset.layout === 'center');
    if (live.length && (crowded || layout === 'big' || line.isGap || chance(0.4))) { erase(live); lines = []; await sleep(250); }
    if (!alive()) return;

    if (line.isGap) {
      const y = rand(0.25, 0.55) * BH;
      const d = 'M0 10 L100 10 M0 30 L100 30 M0 50 L100 50 M0 70 L100 70 M0 90 L100 90 M20 80 Q 16 95 24 92 M24 92 L24 40 M60 60 Q 56 75 64 72 M64 72 L64 20 L80 26';
      lines.push(drawPath(d, { x: BW * 0.2, y, w: BW * 0.6, h: BH * 0.2 }, '#f2f2ea', 1500));
      return;
    }
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const c = line.isChorus ? pick(COLORS) : chance(0.12) ? pick(COLORS) : '#f2f2ea';
    const maxW = BW * (layout === 'big' ? 0.86 : layout === 'center' ? 0.78 : 0.62);
    const slotY = lines.length ? 0.55 : layout === 'center' ? 0.3 : 0.12;
    const maxH = BH * (layout === 'big' ? 0.6 : 0.34);
    const { size, rows } = fitRows(line.text, { family: "'Caveat'", weight: 700, maxWidth: maxW, maxHeight: maxH, maxSize: BH * (layout === 'big' ? 0.24 : 0.15), lineHeight: 1.08 });
    const hgt = rows.length * size * 1.08;
    const x = layout === 'left' ? BW * 0.07 : layout === 'right' ? BW * 0.93 - maxW : (BW - maxW) / 2;
    const y = layout === 'big' ? (BH - hgt) / 2 : BH * slotY + rand(0, BH * 0.06);
    const holder = el('div', null, board);
    holder.dataset.layout = layout;
    Object.assign(holder.style, { position: 'absolute', left: x + 'px', top: y + 'px', width: maxW + 'px' });
    holder.style.setProperty('--fs', size + 'px');
    holder.style.setProperty('--c', c);
    holder.style.setProperty('--al', layout === 'left' ? 'left' : layout === 'right' ? 'right' : 'center');
    holder.style.transform = `rotate(${rand(-2.5, 1.5)}deg)`;
    const dur = clamp(line.duration * 0.55, 500, 2600);
    chalk.style.opacity = 1;
    const w = write(holder, line.text, { cls: 'ink', duration: dur, maxWidth: maxW, alive, pen: chalk });
    w.el.style.position = 'relative';
    lines.push(holder);
    clearInterval(dustTimer);
    dustTimer = setInterval(() => {
      const cr = chalk.getBoundingClientRect(), br = board.getBoundingClientRect();
      const d = el('div', 'dust', board);
      Object.assign(d.style, { left: cr.left - br.left + rand(-3, 3) + 'px', top: cr.bottom - br.top + 'px' });
      out(d, [{ transform: 'translate(0,0)', opacity: 0.8 }, { transform: `translate(${rand(-10, 10)}px, ${rand(40, 120)}px)`, opacity: 0 }], { duration: rand(600, 1400), easing: 'ease-in' });
    }, 45);
    await w.done;
    clearInterval(dustTimer);
    chalk.style.opacity = 0;
    if (!alive()) return;
    if (line.isChorus) {
      const pad = size * 0.3;
      lines.push(drawPath('M2 6 Q 50 0 98 4 Q 101 50 97 96 Q 50 101 3 95 Q -1 50 4 3', { x: x - pad, y: y - pad, w: maxW + pad * 2, h: hgt + pad * 2 }, c, 700));
    } else if (chance(0.3)) {
      lines.push(drawPath('M0 50 Q 25 10 50 50 T 100 50', { x: x + maxW * 0.1, y: y + hgt + 4, w: maxW * 0.8, h: size * 0.25 }, c, 500));
    }
  }

  return {
    meta: 'none',
    onTrack(track) { board.querySelectorAll('.ghost, .doodle').forEach((g) => g.remove()); lines.forEach((l) => l.remove()); lines = []; },
    onLine,
    destroy() { seq.cancel(); clearInterval(dustTimer); },
  };
}
