// Silent Film: an old picture house. Velvet curtains, the projector's beam
// cutting through the dust over rows of seats, and on the screen each line
// is an intertitle card in an art deco frame, the words fading up as
// they're sung. The picture flickers, weaves in the gate and gets the odd
// scratch. Chorus = the card irises in; gaps = a countdown leader.
import { el, css, anim, rand, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Playfair Display', Georgia, serif";

css('filmcards', `
.sc-filmcards .curtain { position: absolute; top: 0; bottom: 18%; width: 16%; background: repeating-linear-gradient(90deg, #5e0d14 0 2vmin, #8e1a24 2vmin 3.4vmin, #4a0a10 3.4vmin 4.6vmin); box-shadow: inset 0 0 4vmin rgba(0,0,0,.6); z-index: 2; }
.sc-filmcards .curtain.l { left: 0; border-radius: 0 0 40% 0; }
.sc-filmcards .curtain.r { right: 0; border-radius: 0 0 0 40%; }
.sc-filmcards .valance { position: absolute; left: 0; right: 0; top: 0; height: 9%; z-index: 3; background: repeating-linear-gradient(90deg, #6e1019 0 3vmin, #9a2230 3vmin 5vmin); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.6);
  -webkit-mask: radial-gradient(60% 100% at 50% 0, #000 98%, transparent) 0 0 / 6vmin 100%; mask: radial-gradient(60% 100% at 50% 0, #000 98%, transparent) 0 0 / 6vmin 100%; }
.sc-filmcards .screen { position: absolute; left: 50%; top: 42%; width: var(--sw); aspect-ratio: 1.37; translate: -50% -50%; background: #0c0b09; overflow: hidden;
  box-shadow: 0 0 0 calc(var(--sw) * .012) #111, 0 0 calc(var(--sw) * .25) rgba(255,240,200,.18); }
.sc-filmcards .pic { position: absolute; inset: 0; display: grid; place-items: center; animation: kk-weave .18s steps(2) infinite; }
@keyframes kk-weave { 0% { transform: translate(0, 0); } 50% { transform: translate(.15%, -.2%); } }
.sc-filmcards .card { position: relative; width: 88%; height: 80%; padding: 7% 9%; display: flex; color: #f3ecd9; text-align: center; }
.sc-filmcards .card::before { content: ''; position: absolute; inset: 0; border: calc(var(--sw) * .005) solid rgba(243,236,217,.85); outline: calc(var(--sw) * .002) solid rgba(243,236,217,.6); outline-offset: calc(var(--sw) * -.016); }
.sc-filmcards .card::after { content: ''; position: absolute; left: 50%; bottom: 4%; width: 22%; height: calc(var(--sw) * .02); translate: -50% 0;
  background: radial-gradient(circle, rgba(243,236,217,.85) 30%, transparent 34%) center / calc(var(--sw) * .02) 100% no-repeat, linear-gradient(transparent 46%, rgba(243,236,217,.7) 46%, rgba(243,236,217,.7) 54%, transparent 54%); }
.sc-filmcards .corner { position: absolute; width: 7%; aspect-ratio: 1; border: calc(var(--sw) * .004) solid rgba(243,236,217,.85); rotate: 45deg; }
.sc-filmcards .card .txt { flex: 1; --ghost: 0; }
.sc-filmcards .card .txt .lw { transition: opacity .35s ease-out, filter .35s; }
.sc-filmcards .flick { position: absolute; inset: 0; background: #fff; mix-blend-mode: overlay; opacity: 0; pointer-events: none; }
.sc-filmcards .grainy { position: absolute; inset: 0; pointer-events: none; opacity: .35; mix-blend-mode: screen;
  background: radial-gradient(circle, rgba(255,255,255,.5) .5px, transparent 1px) 0 0 / 3px 4px; animation: kk-grain .12s steps(3) infinite; }
@keyframes kk-grain { 33% { background-position: 1px 2px; } 66% { background-position: -2px 1px; } }
.sc-filmcards .scratch { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(255,255,255,.6); }
.sc-filmcards .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.7)); pointer-events: none; }
.sc-filmcards .leader { position: absolute; inset: 0; display: grid; place-items: center; color: #e9e1cc; font: 900 calc(var(--sw) * .3) / 1 ${FAM}; background: radial-gradient(circle, #3a352c, #14120e 70%); }
.sc-filmcards .leader::before { content: ''; position: absolute; width: 60%; aspect-ratio: 1; border-radius: 50%; border: calc(var(--sw) * .006) solid rgba(233,225,204,.6); }
.sc-filmcards .beam { position: absolute; left: 50%; bottom: 8%; width: var(--sw); height: 60%; translate: -50% 0; pointer-events: none; z-index: 1;
  background: linear-gradient(0deg, rgba(255,240,200,.12), rgba(255,240,200,0) 70%); clip-path: polygon(48% 100%, 52% 100%, 100% 0, 0 0); mix-blend-mode: screen; }
.sc-filmcards .seats { position: absolute; left: -2%; right: -2%; bottom: -2%; height: 20%; z-index: 4;
  background: radial-gradient(ellipse 4.5vmin 6vmin at 50% 100%, #050404 96%, transparent) 0 100% / 8vmin 60% repeat-x, radial-gradient(ellipse 4.5vmin 6vmin at 50% 100%, #0b0908 96%, transparent) 4vmin 30% / 8vmin 60% repeat-x; }
`);

export default function filmcards(root, ctx) {
  root.classList.add('sc-filmcards');
  const { stage } = room(root, { wall: '#120d0b', floor: false, light: ['50%', '40%'], lightColor: 'rgba(255, 235, 190, .12)', vignette: 0.75 });
  const screen = el('div', 'screen', stage);
  const pic = el('div', 'pic', screen);
  const flick = el('div', 'flick', screen);
  el('div', 'grainy', screen);
  el('div', 'vig', screen);
  el('div', 'curtain l', stage);
  el('div', 'curtain r', stage);
  el('div', 'valance', stage);
  el('div', 'beam', stage);
  el('div', 'seats', stage);
  const seq = sequencer();
  let lyr = null, said = -1, scratch = [];

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--sw', Math.round(Math.min(W * (W < H ? 0.96 : 0.64), H * 0.64 * 1.37)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    pic.textContent = '';
    if (l.isGap) {
      const ld = el('div', 'leader', pic, '3');
      let n = 3;
      const iv = setInterval(() => { n--; if (n <= 0 || !ld.isConnected) { clearInterval(iv); return; } ld.textContent = String(n); }, Math.max(400, l.duration / 3.2));
      return;
    }
    const card = el('div', 'card', pic);
    [[3, 3], [90, 3], [3, 86], [90, 86]].forEach(([x, y]) => { const c = el('div', 'corner', card); c.style.left = x + '%'; c.style.top = y + '%'; });
    const txt = el('div', 'txt', card);
    if (l.isChorus) anim(card, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)' }], { duration: 700, easing: 'ease-out' });
    else anim(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'steps(2)' });
    await fontReady(FAM, 700);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 700, lineHeight: 1.12, maxSize: 130, gap: 0.26 });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onTick({ dt }) {
      if (Math.random() < dt * 8) anim(flick, [{ opacity: rand(0.05, 0.2) }, { opacity: 0 }], 80);
      if (Math.random() < dt * 1.5) {
        const s = el('div', 'scratch', screen);
        s.style.left = rand(5, 95) + '%';
        setTimeout(() => s.remove(), rand(80, 300));
      }
    },
    onReset() { pic.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
