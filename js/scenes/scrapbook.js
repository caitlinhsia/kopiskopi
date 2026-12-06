// Mixtape Scrapbook: a kraft-paper page. Each line is a scrap of something
// (a torn notebook strip, a typed label, a magazine clipping, a ticket
// stub) slapped down and taped, words showing up as they're sung, with a
// doodle scribbled next to it. Three scraps fill a page, then the page
// turns. Chorus scraps are hot pink with a star sticker.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, svg, clamp } from './lib.js';

css('scrapbook', `
.sc-scrapbook { background: #3b2a20; perspective: 1600px; overflow: hidden; }
.sc-scrapbook .page { position: absolute; inset: 3vmin 4vmin; border-radius: .6vmin; transform-origin: 0 50%;
  background: radial-gradient(rgba(60,35,10,.12) 1px, transparent 1.5px) 0 0 / 7px 7px, radial-gradient(ellipse at 40% 30%, #d9b98a, #c49b66 80%);
  box-shadow: 0 1.6vmin 3vmin rgba(0,0,0,.5), inset 0 0 6vmin rgba(90,55,20,.35); }
.sc-scrapbook .page::before { content: ''; position: absolute; left: 1.2vmin; top: 0; bottom: 0; width: 3vmin;
  background: radial-gradient(circle, #3b2a20 32%, transparent 34%) 0 0 / 3vmin 6vmin repeat-y; }
.sc-scrapbook .scrap { position: absolute; left: 50%; translate: -50% -50%; max-width: 82%; padding: .35em .7em .45em; box-shadow: 0 .5vmin 1vmin rgba(40,20,0,.35);
  font-size: var(--fs, 40px); line-height: 1.12; text-align: center; }
.sc-scrapbook .scrap .w { opacity: 0; transition: opacity .12s; }
.sc-scrapbook .scrap .w.on { opacity: 1; }
.sc-scrapbook .note { background: repeating-linear-gradient(#fbfaf3 0 calc(1.12em - 1px), #9cc3e6 calc(1.12em - 1px) 1.12em); color: #2b3a8a; font-family: 'Caveat', cursive; font-weight: 700;
  clip-path: polygon(0 4%, 6% 0, 13% 5%, 21% 1%, 30% 4%, 41% 0, 52% 4%, 63% 1%, 74% 5%, 85% 0, 93% 4%, 100% 1%, 100% 100%, 0 100%); padding-top: .55em; }
.sc-scrapbook .label { background: #f4ecd2; color: #1f1a14; font-family: 'Special Elite', monospace; letter-spacing: .02em; }
.sc-scrapbook .clip { background: #fff; color: #111; font-family: 'Playfair Display', serif; font-weight: 900; font-style: italic;
  clip-path: polygon(1% 3%, 99% 0, 100% 96%, 0 100%); }
.sc-scrapbook .stub { background: #ffd8c7; color: #7a1f1f; font-family: 'DM Mono', monospace; font-weight: 500; text-transform: uppercase; letter-spacing: .04em;
  border-left: .3em dashed #c9a08d; border-right: .3em dashed #c9a08d; }
.sc-scrapbook .scrap.chorus { background: #ff4f8b; color: #fff; }
.sc-scrapbook .tape { position: absolute; width: 4.2em; height: 1.2em; font-size: calc(var(--fs) * .5); background: var(--tc, rgba(255,233,140,.7));
  background-image: repeating-linear-gradient(45deg, rgba(255,255,255,.35) 0 4px, transparent 4px 9px); box-shadow: 0 1px 2px rgba(0,0,0,.15); }
.sc-scrapbook .sticker { position: absolute; right: -1.1em; top: -1.1em; width: 2.2em; height: 2.2em; font-size: calc(var(--fs) * .6); background: #ffd23f;
  clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }
.sc-scrapbook svg.doodle { position: absolute; overflow: visible; pointer-events: none; }
.sc-scrapbook svg.doodle path { fill: none; stroke: var(--dc, #1b1b1b); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
`);

const KINDS = ['note', 'label', 'clip', 'stub'];
const FONTS = { note: ["'Caveat'", 700], label: ["'Special Elite'", 400], clip: ["'Playfair Display'", 900], stub: ["'DM Mono'", 500] };
const DOODLES = {
  star: 'M20 2 L25 15 L38 15 L27 24 L31 38 L20 29 L9 38 L13 24 L2 15 L15 15 Z',
  heart: 'M20 35 C 6 25 2 15 8 9 C 13 4 19 8 20 13 C 21 8 27 4 32 9 C 38 15 34 25 20 35 Z',
  arrow: 'M2 30 C 12 10 26 8 36 14 M28 8 L37 14 L30 22',
  squiggle: 'M2 20 C 8 8 12 32 18 20 S 28 8 34 20 S 40 30 44 20',
  note: 'M14 32 a5 4 0 1 1 -1 -3 L13 6 L32 2 L32 26 a5 4 0 1 1 -1 -3 L31 8 L14 12',
  swirl: 'M20 20 m0 0 a3 3 0 1 1 3 3 a7 7 0 1 1 -7 -7 a11 11 0 1 1 11 11',
};
const TAPES = ['rgba(255,233,140,.72)', 'rgba(150,220,210,.7)', 'rgba(255,170,190,.7)', 'rgba(190,170,255,.65)'];

export default function scrapbook(root, ctx) {
  root.classList.add('sc-scrapbook');
  const seq = sequencer();
  let page = el('div', 'page', root), slot = 0, words = [], lastKind = '', said = -1;
  const SLOTS = [0.24, 0.52, 0.8];

  function turnPage() {
    const old = page;
    page = el('div', 'page', root);
    root.appendChild(old);
    anim(old, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-100deg)', opacity: 0.6 }], { duration: 700, easing: 'cubic-bezier(.5,0,.7,1)' }).finished.then(() => old.remove());
    slot = 0;
  }

  function doodle(sc, chorus) {
    const name = chorus ? pick(['star', 'heart']) : pick(Object.keys(DOODLES));
    const s = svg('svg', { class: 'doodle', viewBox: '0 0 44 40' }, page);
    const size = clamp(sc.offsetHeight * 0.9, 34, 90);
    const left = chance50() ? sc.offsetLeft - sc.offsetWidth / 2 - size * 1.1 : sc.offsetLeft + sc.offsetWidth / 2 + size * 0.1;
    Object.assign(s.style, { width: size + 'px', height: size + 'px', left: clamp(left, 4, page.clientWidth - size - 4) + 'px', top: sc.offsetTop - size / 2 + 'px', rotate: rand(-20, 20) + 'deg' });
    s.style.setProperty('--dc', pick(['#1b1b1b', '#c0262d', '#1d4fb8']));
    const p = svg('path', { d: DOODLES[name] }, s);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 700, delay: 250, easing: 'ease-out' });
  }
  const chance50 = () => Math.random() < 0.5;

  async function onLine(l) {
    const alive = seq.next();
    words = []; said = -1;
    if (l.isGap) return;
    if (slot >= SLOTS.length || (l.isChorus && !l.repeat && slot > 0)) turnPage();
    let kind = l.isChorus ? pick(['label', 'clip']) : pick(KINDS.filter((k) => k !== lastKind));
    lastKind = kind;
    const [family, weight] = FONTS[kind];
    await fontReady(family, weight);
    if (!alive()) return;
    const W = page.clientWidth * 0.74, H = page.clientHeight * 0.16;
    const text = kind === 'stub' ? l.text.toUpperCase() : l.text;
    const { size, rows } = fitRows(text, { family, weight, maxWidth: W, maxHeight: H, maxSize: H * 0.55, lineHeight: 1.12 });
    const sc = el('div', `scrap ${kind}${l.isChorus ? ' chorus' : ''}`, page);
    sc.style.setProperty('--fs', size + 'px');
    sc.style.top = SLOTS[slot] * 100 + '%';
    sc.style.left = 50 + rand(-6, 6) + '%';
    let wi = 0;
    rows.forEach((r, ri) => {
      if (ri) el('br', '', sc);
      r.split(' ').forEach((w, j) => { words[wi++] = el('span', 'w', sc, (j ? ' ' : '') + w); });
    });
    const rot = rand(-4, 4);
    anim(sc, [{ transform: `rotate(${rot + rand(-10, 10)}deg) scale(1.25)`, opacity: 0 }, { transform: `rotate(${rot}deg) scale(1)`, opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    sc.style.transform = `rotate(${rot}deg)`;
    [[-1.6, -0.5, -30], [null, -0.5, 25]].forEach(([lx, ty, r], k) => {
      if (k && chance50()) return;
      const tp = el('div', 'tape', sc);
      tp.style.setProperty('--tc', pick(TAPES));
      Object.assign(tp.style, { top: ty + 'em', rotate: r + rand(-8, 8) + 'deg', ...(lx === null ? { right: '-1.6em' } : { left: lx + 'em' }) });
      anim(tp, [{ opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1 }], { duration: 180, delay: 180 + k * 90 });
    });
    if (l.isChorus) { const st = el('div', 'sticker', sc); anim(st, [{ scale: 0, rotate: '-90deg' }, { scale: 1, rotate: '0deg' }], { duration: 380, delay: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }
    doodle(sc, l.isChorus);
    slot++;
    if (l.wordTimes?.length) words.forEach((w, i) => i <= Math.max(0, said) && w.classList.add('on'));
    else words.forEach((w, i) => setTimeout(() => alive() && w.classList.add('on'), 120 + i * clamp(l.duration / words.length * 0.5, 60, 250)));
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) words[i]?.classList.add('on'); },
    onBeat(b) { if (b.bar === 0) anim(page, [{ transform: 'translateY(-2px)' }, { transform: 'translateY(0)' }], 200); },
    onTrack() { page.textContent = ''; slot = 0; },
    destroy() { seq.cancel(); },
  };
}
