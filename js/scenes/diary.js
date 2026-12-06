// Diary: an open diary on a bedspread. Each line is written in purple gel
// pen under today's date, the older lines staying on the page above; when
// it fills up, the page turns. Chorus lines get a highlighter swipe and a
// heart in the margin; gaps = a little flower doodled in the corner.
import { el, css, anim, rand, pick, sequencer, write, fitRows, fontReady, clamp, svg } from './lib.js';

css('diary', `
.sc-diary { background: radial-gradient(circle at 20% 20%, #f7c6d6 0 6%, transparent 6.5%) 0 0 / 14vmin 14vmin, #e9a9bf; overflow: hidden; perspective: 1800px; }
.sc-diary .book { position: absolute; left: 50%; top: 50%; width: min(94vw, 150vh); height: 90%; translate: -50% -50%; display: grid; grid-template-columns: 1fr 1fr;
  filter: drop-shadow(0 2vmin 2.4vmin rgba(90,20,50,.35)); }
.sc-diary .cover { position: absolute; inset: -1.4vmin; border-radius: 1.4vmin; background: #6b2c5a; z-index: -1; }
.sc-diary .pg { position: relative; background: repeating-linear-gradient(#fffaf2 0 calc(var(--lh) - 1px), #b9d3ec calc(var(--lh) - 1px) var(--lh)) 0 var(--top) / 100% 100% no-repeat, #fffaf2;
  padding: var(--top) 6% 4% 12%; overflow: hidden; }
.sc-diary .pg.l { border-radius: 1vmin 0 0 1vmin; box-shadow: inset -3vmin 0 3vmin -2vmin rgba(90,40,60,.25); }
.sc-diary .pg.r { border-radius: 0 1vmin 1vmin 0; box-shadow: inset 3vmin 0 3vmin -2vmin rgba(90,40,60,.25); transform-origin: 0 50%; }
.sc-diary .pg::before { content: ''; position: absolute; left: 9%; top: 0; bottom: 0; width: 2px; background: #f0a3a3; }
.sc-diary .date { position: absolute; left: 12%; top: calc(var(--top) * .35); font: 400 calc(var(--lh) * .5) 'Homemade Apple', cursive; color: #7a3a8a; }
.sc-diary .entry { position: relative; isolation: isolate; color: #6a2c9a; font: 700 var(--fs, 30px)/var(--lh) 'Caveat', cursive; margin-bottom: 0; }
.sc-diary .entry .write-row { white-space: nowrap; }
.sc-diary .entry.old { color: #8e66b0; }
.sc-diary .entry.hl::before { content: ''; position: absolute; left: -.2em; right: -.2em; top: 25%; bottom: 15%; background: rgba(255,240,80,.6); transform-origin: 0 50%; animation: d-hl .5s ease-out both; z-index: -1; }
@keyframes d-hl { from { transform: scaleX(0); } }
.sc-diary svg.dood { position: absolute; overflow: visible; }
.sc-diary svg.dood path { fill: none; stroke: #c2367a; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; }
.sc-diary .left-doodles { position: absolute; inset: 0; }
@media (max-width: 640px) { .sc-diary .book { grid-template-columns: 1fr; } .sc-diary .pg.l { display: none; } .sc-diary .pg.r { border-radius: 1vmin; } }
`);

export default function diary(root, ctx) {
  root.classList.add('sc-diary');
  const book = el('div', 'book', root);
  el('div', 'cover', book);
  const left = el('div', 'pg l', book);
  let right = el('div', 'pg r', book);
  const seq = sequencer();
  let lines = 0, maxLines = 6, lh = 40;

  function sizes() {
    const h = book.clientHeight;
    lh = Math.round(Math.min(h / 9.5, right.clientWidth / 7));
    book.style.setProperty('--lh', lh + 'px');
    book.style.setProperty('--top', lh * 1.4 + 'px');
    maxLines = 7;
  }
  sizes();

  function stampDate(pg) {
    const d = new Date();
    el('div', 'date', pg, `Dear diary, ${d.toLocaleDateString([], { day: 'numeric', month: 'short' })}`);
  }
  stampDate(left);
  stampDate(right);
  // a few old entries on the left page so the diary feels lived in
  ['woke up late again', 'kopi with mum at the market', 'this song is stuck in my head'].forEach((t) => { const e = el('div', 'entry old', left, t); e.style.setProperty('--fs', lh * 0.62 + 'px'); });

  function doodle(pg, d, x, y, s) {
    const g = svg('svg', { class: 'dood', viewBox: '0 0 40 40', width: s, height: s }, pg);
    Object.assign(g.style, { left: x + 'px', top: y + 'px' });
    const p = svg('path', { d }, g);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 700, easing: 'ease-out' });
  }

  function turn() {
    const old = right;
    right = el('div', 'pg r', book);
    book.appendChild(old);
    stampDate(right);
    anim(old, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-180deg)' }], { duration: 700, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.then(() => {
      left.querySelectorAll('.entry, svg').forEach((n) => n.remove());
      old.querySelectorAll('.entry').forEach((e) => { e.classList.add('old'); left.appendChild(e); });
      old.remove();
    });
    lines = 0;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) {
      doodle(right, 'M20 38 L20 22 M20 22 C 14 18 14 10 20 8 C 26 10 26 18 20 22 M20 22 C 12 24 6 18 8 12 M20 22 C 28 24 34 18 32 12 M20 30 C 14 30 12 26 12 24', right.clientWidth * rand(0.6, 0.8), right.clientHeight * rand(0.55, 0.75), lh * 1.4);
      return;
    }
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const W = right.clientWidth * 0.8;
    const { size, rows } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: W, maxHeight: lh * 2, maxSize: lh * 0.78, minSize: lh * 0.5, lineHeight: lh / (lh * 0.78) });
    if (lines + rows.length > maxLines) turn();
    right.querySelectorAll('.entry').forEach((e) => e.classList.add('old'));
    right.style.setProperty('--fs', size + 'px');
    const w = write(right, l.text, { cls: 'entry' + (l.isChorus ? ' hl' : ''), duration: clamp(l.duration * 0.6, 500, 2800), maxWidth: W, alive });
    w.el.style.setProperty('--fs', size + 'px');
    lines += Math.max(1, w.rows.length);
    if (l.isChorus) w.done.then(() => {
      if (!alive()) return;
      const r = w.el.getBoundingClientRect(), pr = right.getBoundingClientRect();
      doodle(right, 'M20 35 C 6 25 2 15 8 9 C 13 4 19 8 20 13 C 21 8 27 4 32 9 C 38 15 34 25 20 35 Z', pr.width * 0.01, r.top - pr.top, lh * 0.8);
    });
  }

  return {
    meta: 'light',
    onLine,
    onTrack() { right.querySelectorAll('.entry, svg').forEach((n) => n.remove()); lines = 0; },
    destroy() { seq.cancel(); },
  };
}
