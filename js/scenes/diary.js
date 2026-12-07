// Diary: an open diary lying on a bedspread, fairy lights above. Each line
// is written big in purple gel pen on the right-hand page as it's sung;
// the lines before it gather on the left page, smaller, like the rest of
// today's entry. Chorus lines get a highlighter swipe and a heart in the
// margin; gaps = a little flower doodled in the corner.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Caveat', cursive";
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

css('diary', `
.sc-diary .bed { position: absolute; inset: 0; background:
  radial-gradient(circle at 25% 25%, rgba(255,255,255,.35) 2px, transparent 3px) 0 0 / 3.2vmin 3.2vmin,
  radial-gradient(circle at 75% 75%, rgba(255,255,255,.25) 2px, transparent 3px) 0 0 / 3.2vmin 3.2vmin, linear-gradient(150deg, #e7a9b8, #c97a92 60%, #a65a73); }
.sc-diary .book { position: absolute; left: 50%; top: 50%; width: var(--bw); height: var(--bh); translate: -50% -50%; rotate: -1deg; display: grid; grid-template-columns: 1fr 1fr;
  padding: calc(var(--bw) * .012); border-radius: calc(var(--bw) * .015); background: linear-gradient(#7b2f6e, #561f4d); box-shadow: 0 calc(var(--bw) * .02) calc(var(--bw) * .05) rgba(60,10,40,.5); }
.sc-diary .pg { position: relative; padding: 7% 7% 6% 9%; display: flex; flex-direction: column; color: #5b2a9e; overflow: hidden;
  background: linear-gradient(transparent calc(var(--bh) * .072 - 1px), rgba(110,150,220,.35) calc(var(--bh) * .072 - 1px), rgba(110,150,220,.35) calc(var(--bh) * .072), transparent calc(var(--bh) * .072)) 0 calc(var(--bh) * .1) / 100% calc(var(--bh) * .072), #fffdf6; }
.sc-diary .pg.l { border-radius: 4px 0 0 4px; box-shadow: inset -24px 0 30px -18px rgba(0,0,0,.35); }
.sc-diary .pg.r { border-radius: 0 4px 4px 0; box-shadow: inset 24px 0 30px -18px rgba(0,0,0,.35); }
.sc-diary .pg.l::before { content: ''; position: absolute; left: 6%; top: 0; bottom: 0; width: 1.5px; background: rgba(230,90,110,.5); }
.sc-diary .date { font: 700 calc(var(--bh) * .055) / 1 ${FAM}; color: #c2347c; margin-bottom: 4%; }
.sc-diary .past { font: 700 calc(var(--bh) * .05) / 1.44 ${FAM}; opacity: .8; display: flex; flex-direction: column; justify-content: flex-end; flex: 1; min-height: 0; overflow: hidden; }
.sc-diary .past p { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-diary .txt { flex: 1; min-height: 0; --ljust: flex-start; --lalign: left; --ghost: 0; position: relative; }
.sc-diary .txt .lw:not(.wait) { animation: kk-dy .3s ease-out; }
@keyframes kk-dy { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -4% -10% 0); } }
.sc-diary .txt.chorus .lw:not(.wait) { background: linear-gradient(transparent 38%, rgba(255,236,80,.75) 38%, rgba(255,236,80,.75) 86%, transparent 86%); }
.sc-diary .heart { position: absolute; left: 2%; top: 10%; width: 7%; color: #e2367a; }
.sc-diary .flower { position: absolute; right: 7%; bottom: 6%; width: 18%; }
.sc-diary .flower path { fill: none; stroke: #c2347c; stroke-width: 3; stroke-linecap: round; stroke-dasharray: 400; stroke-dashoffset: 400; animation: kk-fl 1.8s ease-out forwards; }
@keyframes kk-fl { to { stroke-dashoffset: 0; } }
.sc-diary.tall .book { grid-template-columns: 1fr; }
.sc-diary.tall .pg.l { display: none; }
.sc-diary.tall .pg.r { border-radius: 4px; }
.sc-diary .lights { position: absolute; left: -2%; right: -2%; top: 0; height: 12%; pointer-events: none; }
.sc-diary .lights i { position: absolute; width: 1.4vmin; height: 2vmin; border-radius: 50%; background: #ffe7a0; box-shadow: 0 0 12px 4px rgba(255,220,130,.7); }
`);

export default function diary(root, ctx) {
  root.classList.add('sc-diary');
  const { stage } = room(root, { floor: false, light: ['50%', '-20%'], lightColor: 'rgba(255, 220, 160, .4)', grain: 0.1, vignette: 0.5 });
  el('div', 'bed', stage);
  const book = el('div', 'book', stage);
  const L = el('div', 'pg l', book);
  const R = el('div', 'pg r', book);
  const d = new Date();
  el('div', 'date', L, `Dear diary, ${MONTHS[d.getMonth()]} ${d.getDate()}`);
  const past = el('div', 'past', L);
  const txt = el('div', 'txt', R);
  const lights = el('div', 'lights', stage);
  const bulbs = Array.from({ length: 11 }, (_, i) => { const b = el('i', null, lights); b.style.left = (i * 10 + 2) + '%'; b.style.top = (30 + Math.sin(i * 1.3) * 20) + '%'; return b; });
  const seq = sequencer();
  let lyr = null, said = -1, prev = '', marks = [];

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    root.classList.toggle('tall', tall);
    const w = Math.min(W * (tall ? 0.98 : 0.9), H * 1.55);
    root.style.setProperty('--bw', Math.round(w) + 'px');
    root.style.setProperty('--bh', Math.round(Math.min(H * 0.8, w * (tall ? 1.1 : 0.66))) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    marks.forEach((m) => m.remove()); marks = [];
    if (l.isGap) {
      const f = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      f.setAttribute('class', 'flower'); f.setAttribute('viewBox', '0 0 100 100');
      f.innerHTML = '<path d="M50 50c-8-14 8-26 0-40M50 50c14-8 26 8 40 0M50 50c8 14-8 26 0 40M50 50c-14 8-26-8-40 0"/><path d="M50 52c0 20 4 30 2 46"/>';
      R.appendChild(f); marks.push(f);
      return;
    }
    if (prev) { const p = el('p', null, past, prev); anim(p, [{ opacity: 0 }, { opacity: 1 }], 400); while (past.children.length > 12) past.firstChild.remove(); }
    prev = l.text;
    if (l.isChorus) { const h = el('div', 'heart', R); h.innerHTML = '<svg viewBox="0 0 32 30"><path d="M16 28C6 21 1 15 2 9 3 3 10 1 16 7c6-6 13-4 14 2 1 6-4 12-14 19z" fill="currentColor"/></svg>'; marks.push(h); }
    await fontReady(FAM, 700);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 700, lineHeight: 1.08, maxSize: 150, gap: 0.24 });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) { const bl = pick(bulbs); anim(bl, [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], 300); },
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
