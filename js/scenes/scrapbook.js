// Mixtape Scrapbook: a kraft-paper page under a desk lamp. Each line is a
// big scrap of something taped down: a torn notebook strip in biro, a
// typed label, a magazine cut-out, a ticket stub. Each has its own face,
// and the words show up on it as they're sung. The last scrap gets pushed
// aside and out of focus. Chorus scraps are hot pink with a star sticker.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const KINDS = [
  { cls: 'note', family: "'Caveat', cursive", weight: 700, lh: 1.05 },
  { cls: 'label', family: "'Special Elite', 'Courier Prime', monospace", weight: 400, lh: 1.15, upper: true },
  { cls: 'mag', family: "'Playfair Display', Georgia, serif", weight: 900, lh: 1.02 },
  { cls: 'stub', family: "'Bebas Neue', 'Inter Tight', sans-serif", weight: 400, lh: .98, upper: true },
];

css('scrapbook', `
.sc-scrapbook .kraft { position: absolute; inset: 0; background:
  radial-gradient(circle at 20% 30%, rgba(80,50,20,.18) .8px, transparent 1.6px) 0 0 / 6px 7px,
  radial-gradient(circle at 70% 60%, rgba(255,240,210,.15) .8px, transparent 1.6px) 0 0 / 9px 6px, linear-gradient(160deg, #c9a273, #b08656 60%, #9a7246); }
.sc-scrapbook .rings { position: absolute; left: 2%; top: 0; bottom: 0; width: 3vmin; background: radial-gradient(circle at 50% 50%, #3a2a18 38%, transparent 42%) 0 0 / 100% 6vmin; opacity: .7; }
.sc-scrapbook .scrap { position: absolute; left: 50%; top: 48%; width: var(--sw); height: var(--sh); translate: -50% -50%; display: flex; padding: 4% 5%;
  box-shadow: 0 2px 2px rgba(0,0,0,.15), 0 calc(var(--sw) * .025) calc(var(--sw) * .05) rgba(60,30,10,.4); transition: transform .7s cubic-bezier(.3,.8,.2,1), filter .7s; }
.sc-scrapbook .scrap .txt { flex: 1; --ghost: 0; }
.sc-scrapbook .scrap .txt .lw:not(.wait) { animation: kk-sb .24s ease-out; }
@keyframes kk-sb { from { opacity: 0; transform: translateY(.08em); } }
.sc-scrapbook .scrap.old { filter: blur(3px) brightness(.8); }
.sc-scrapbook .note { background: linear-gradient(transparent calc(var(--sh) * .2 - 1px), rgba(90,130,210,.4) calc(var(--sh) * .2 - 1px), rgba(90,130,210,.4) calc(var(--sh) * .2), transparent calc(var(--sh) * .2)) 0 4% / 100% calc(var(--sh) * .2), #fdfbf2;
  color: #1f3a8c; clip-path: polygon(0 3%, 6% 0, 14% 4%, 22% 1%, 31% 4%, 40% 0, 50% 3%, 61% 1%, 70% 4%, 80% 0, 90% 3%, 100% 1%, 100% 97%, 92% 100%, 82% 96%, 71% 99%, 60% 96%, 49% 100%, 38% 96%, 27% 99%, 15% 96%, 6% 100%, 0 97%); }
.sc-scrapbook .label { background: #1b1b1b; color: #f4f1e8; padding: 3% 4%; }
.sc-scrapbook .label::before { content: ''; position: absolute; inset: 6% 2.5%; border: 2px dashed rgba(244,241,232,.25); pointer-events: none; }
.sc-scrapbook .mag { background: linear-gradient(135deg, #f7f3e8, #ece4d0); color: #121212; clip-path: polygon(2% 0, 100% 3%, 98% 100%, 0 96%); }
.sc-scrapbook .mag .txt .lw:nth-child(4n+2) { background: #e6342c; color: #fff; padding: 0 .1em; }
.sc-scrapbook .mag .txt .lw:nth-child(5n+4) { font-style: italic; }
.sc-scrapbook .stub { background: linear-gradient(90deg, #f2c84b 0 76%, #e0b232 76%); color: #2a1a06; padding-right: 22%;
  -webkit-mask: radial-gradient(circle at 76% 0, transparent 4%, #000 4.2%) top / 100% 51% no-repeat, radial-gradient(circle at 76% 100%, transparent 4%, #000 4.2%) bottom / 100% 51% no-repeat;
  mask: radial-gradient(circle at 76% 0, transparent 4%, #000 4.2%) top / 100% 51% no-repeat, radial-gradient(circle at 76% 100%, transparent 4%, #000 4.2%) bottom / 100% 51% no-repeat; }
.sc-scrapbook .stub::after { content: 'ADMIT ONE'; position: absolute; right: 2%; top: 50%; translate: 0 -50%; rotate: 90deg; font: 400 calc(var(--sh) * .1) / 1 'Bebas Neue', sans-serif; letter-spacing: .1em; opacity: .7; }
.sc-scrapbook .scrap.hot { background: #ff5fa8; color: #2a0418; }
.sc-scrapbook .tape { position: absolute; width: 22%; height: 13%; background: rgba(255,250,230,.55); box-shadow: 0 1px 2px rgba(0,0,0,.15); backdrop-filter: blur(1px); z-index: 2; }
.sc-scrapbook .star { position: absolute; right: -4%; top: -10%; width: calc(var(--sw) * .14); z-index: 3; filter: drop-shadow(0 3px 3px rgba(0,0,0,.3)); }
`);

export default function scrapbook(root, ctx) {
  root.classList.add('sc-scrapbook');
  const { stage } = room(root, { floor: false, light: ['30%', '-15%'], lightColor: 'rgba(255, 232, 190, .4)', grain: 0.12, vignette: 0.55 });
  el('div', 'kraft', stage);
  el('div', 'rings', stage);
  const page = el('div', null, stage);
  const seq = sequencer();
  let scraps = [], lyr = null, said = -1, k = 0;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--sw', Math.round(W * (W < H ? 0.88 : 0.7)) + 'px');
    root.style.setProperty('--sh', Math.round(H * (W < H ? 0.42 : 0.5)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) return;
    scraps.forEach((s) => { s.classList.add('old'); s.style.transform = `translate(${rand(-30, 30)}%, ${rand(-34, 34)}%) rotate(${rand(-12, 12)}deg) scale(.7)`; });
    while (scraps.length > 2) scraps.shift().remove();
    const kind = KINDS[k++ % KINDS.length];
    const s = el('div', 'scrap ' + kind.cls + (l.isChorus ? ' hot' : ''), page);
    const r = rand(-3, 3);
    s.style.transform = `rotate(${r}deg)`;
    const txt = el('div', 'txt', s);
    [[-6, -6, -20], [84, 88, 15]].forEach(([x, y, a]) => { const t = el('div', 'tape', s); t.style.left = x + '%'; t.style.top = y + '%'; t.style.rotate = a + rand(-8, 8) + 'deg'; });
    if (l.isChorus) { const st = el('div', 'star', s); st.innerHTML = '<svg viewBox="0 0 40 40"><path d="M20 2l5.3 11.6 12.7 1.4-9.4 8.6 2.6 12.4L20 29.6 8.8 36l2.6-12.4L2 15l12.7-1.4z" fill="#ffd400" stroke="#c99a00" stroke-width="1.5"/></svg>'; }
    anim(s, [{ transform: `translateY(-20%) rotate(${r - 8}deg) scale(1.1)`, opacity: 0 }, { transform: `rotate(${r}deg)`, opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'none' });
    scraps.push(s);
    await fontReady(kind.family, kind.weight);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: kind.family, weight: kind.weight, lineHeight: kind.lh, maxSize: 170, gap: 0.26, upper: kind.upper });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onReset() { scraps.forEach((s) => s.remove()); scraps = []; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
