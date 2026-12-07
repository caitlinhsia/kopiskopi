// Order Up: the kitchen pass under the heat lamps. Each line is an order
// ticket clipped onto the steel rail, scrawled in marker as it's sung;
// the last ticket slides along the rail and out of focus. Chorus = a red
// RUSH stamp and the bell gets hit; gaps = the bell rings over an empty
// pass.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Permanent Marker', cursive";
const MONO = "'DM Mono', ui-monospace, monospace";
const TABLES = ['T4', 'T12', 'BAR', 'T7', 'TAKEAWAY', 'T2', 'T9', 'PATIO'];

css('tickets', `
.sc-tickets .wall { position: absolute; inset: 0; background:
  linear-gradient(90deg, rgba(0,0,0,.18) 1px, transparent 1px) 0 0 / calc(var(--tw) * .18) calc(var(--tw) * .18),
  linear-gradient(rgba(0,0,0,.18) 1px, transparent 1px) 0 0 / calc(var(--tw) * .18) calc(var(--tw) * .18), linear-gradient(#e9e6df, #cfcac0); }
.sc-tickets .rail { position: absolute; left: -2%; right: -2%; top: 12%; height: calc(var(--tw) * .07); z-index: 3;
  background: linear-gradient(#f5f7f8, #a9b1b6 40%, #e2e6e8 55%, #7c858b); box-shadow: 0 calc(var(--tw) * .02) calc(var(--tw) * .03) rgba(0,0,0,.35); }
.sc-tickets .rail::after { content: ''; position: absolute; left: 0; right: 0; bottom: 20%; height: 12%; background: rgba(0,0,0,.25); }
.sc-tickets .lamp { position: absolute; left: 50%; top: -2%; width: calc(var(--tw) * .9); height: 6%; translate: -50% 0; z-index: 4; border-radius: 0 0 40% 40%;
  background: linear-gradient(#3b3b3b, #1b1b1b); box-shadow: 0 calc(var(--tw) * .05) calc(var(--tw) * .2) rgba(255,140,40,.45); }
.sc-tickets .pass { position: absolute; left: 0; right: 0; bottom: 0; height: 18%; background: linear-gradient(#e6eaec, #9aa3a8 30%, #c9d0d3); box-shadow: inset 0 3px 0 #fff; z-index: 3; }
.sc-tickets .tk { position: absolute; left: 50%; top: 12%; width: var(--tw); height: calc(var(--tw) * 1.12); translate: -50% 0; z-index: 2; transform-origin: 50% 0;
  padding: calc(var(--tw) * .1) calc(var(--tw) * .07) calc(var(--tw) * .05); display: grid; grid-template-rows: auto 1fr auto; color: #1a1a2a;
  background: linear-gradient(#fffef6, #f6f1e1); box-shadow: 0 calc(var(--tw) * .02) calc(var(--tw) * .04) rgba(0,0,0,.3);
  clip-path: polygon(0 0, 100% 0, 100% 97%, 95% 100%, 90% 97%, 85% 100%, 80% 97%, 75% 100%, 70% 97%, 65% 100%, 60% 97%, 55% 100%, 50% 97%, 45% 100%, 40% 97%, 35% 100%, 30% 97%, 25% 100%, 20% 97%, 15% 100%, 10% 97%, 5% 100%, 0 97%);
  transition: translate .6s cubic-bezier(.4,0,.2,1), filter .6s, opacity .6s; }
.sc-tickets .tk.gone { translate: calc(-50% - var(--tw) * 1.15) 0; filter: blur(3px) brightness(.85); }
.sc-tickets .tk.gone2 { translate: calc(-50% - var(--tw) * 2.3) 0; filter: blur(5px) brightness(.75); }
.sc-tickets .tk header { display: flex; justify-content: space-between; border-bottom: 2px dashed rgba(0,0,0,.25); padding-bottom: 3%; font: 500 calc(var(--tw) * .045) / 1 ${MONO}; letter-spacing: .02em; }
.sc-tickets .tk .txt { margin: 4% 0 2%; --ghost: 0; }
.sc-tickets .tk .txt .lw:not(.wait) { animation: kk-tk .22s ease-out; }
@keyframes kk-tk { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.sc-tickets .tk footer { font: 500 calc(var(--tw) * .04) / 1 ${MONO}; opacity: .6; display: flex; justify-content: space-between; }
.sc-tickets .stamp { position: absolute; right: 6%; bottom: 9%; padding: 1% 4%; border: calc(var(--tw) * .014) solid #d0182b; color: #d0182b; border-radius: 6px;
  font: 400 calc(var(--tw) * .12) / 1 'Bebas Neue', sans-serif; letter-spacing: .06em; rotate: -14deg; mix-blend-mode: multiply; opacity: .88; }
.sc-tickets .bell { position: absolute; right: 9%; bottom: 13%; width: calc(var(--tw) * .26); aspect-ratio: 1.5; z-index: 4; }
.sc-tickets .bell i { position: absolute; left: 0; right: 0; bottom: 0; height: 18%; border-radius: 4px; background: linear-gradient(#5a3a22, #2c1a0e); }
.sc-tickets .bell b { position: absolute; left: 12%; right: 12%; bottom: 14%; height: 74%; border-radius: 50% 50% 8% 8% / 90% 90% 8% 8%; background: radial-gradient(ellipse at 35% 30%, #fff6c9, #e1b23a 45%, #94690e); }
.sc-tickets .bell u { position: absolute; left: 46%; top: -6%; width: 8%; height: 14%; border-radius: 2px; background: #6b4c10; }
`);

export default function tickets(root, ctx) {
  root.classList.add('sc-tickets');
  const { stage } = room(root, { floor: false, light: ['50%', '0%'], lightColor: 'rgba(255, 160, 70, .32)', grain: 0.1, vignette: 0.55 });
  el('div', 'wall', stage);
  const board = el('div', null, stage);
  el('div', 'rail', stage);
  el('div', 'lamp', stage);
  el('div', 'pass', stage);
  const bell = el('div', 'bell', stage);
  el('i', null, bell); el('b', null, bell); el('u', null, bell);
  const seq = sequencer();
  let tks = [], lyr = null, said = -1, n = 40 + Math.floor(rand(0, 50));

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--tw', Math.round(Math.min(W * (W < H ? 0.84 : 0.46), H * 0.7 / 1.12)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const ding = () => anim(bell.querySelector('b'), [{ transform: 'translateY(0)' }, { transform: 'translateY(6%) scaleY(.94)' }, { transform: 'translateY(0)' }], 200);

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) { ding(); return; }
    tks.forEach((t) => { t.classList.toggle('gone2', t.classList.contains('gone')); t.classList.add('gone'); });
    while (tks.length > 2) tks.shift().remove();
    const t = el('div', 'tk', board);
    const h = el('header', null, t);
    el('span', null, h, `#${String(++n).padStart(4, '0')}`);
    el('span', null, h, pick(TABLES));
    const txt = el('div', 'txt', t);
    const f = el('footer', null, t);
    el('span', null, f, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    el('span', null, f, l.repeat ? `x${l.repeat + 1}` : '');
    if (l.isChorus) { const s = el('div', 'stamp', t, 'RUSH'); anim(s, [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.88 }], { duration: 240, delay: 300, easing: 'cubic-bezier(.4,1.6,.6,1)', fill: 'backwards' }); ding(); }
    anim(t, [{ transform: 'translateY(-110%) rotate(-3deg)' }, { transform: 'translateY(0) rotate(1deg)', offset: 0.75 }, { transform: 'rotate(0)' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'none' });
    tks.push(t);
    await fontReady(FAM);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, lineHeight: 1.08, maxSize: 120, gap: 0.26 });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'dark',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      const t = tks[tks.length - 1];
      if (t && b.bar === 0) anim(t, [{ rotate: '0deg' }, { rotate: '.8deg' }, { rotate: '0deg' }], 300);
    },
    onReset() { tks.forEach((t) => t.remove()); tks = []; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
