// Paper Planes: rooftops at golden hour. Each line glides in as a paper
// plane and unfolds into a big sheet of notebook paper, the words written
// on it in pen as they're sung. When the next one lands, the old sheet
// folds back up and is thrown off into the sunset. Chorus = a flock passes
// behind; gaps = a plane loops overhead.
import { el, css, anim, rand, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Caveat', cursive";
const PLANE = `<svg viewBox="0 0 100 50"><path d="M2 26 98 4 40 30z" fill="#fbfaf4"/><path d="M40 30 98 4 52 46z" fill="#dcd8cc"/><path d="M40 30 52 46 46 33z" fill="#b9b4a6"/></svg>`;

css('plane', `
.sc-plane .sky { position: absolute; inset: 0; background: linear-gradient(#3d4f86 0%, #b5627a 38%, #f19a5a 62%, #ffd38a 76%); }
.sc-plane .sun { position: absolute; left: 62%; top: 58%; width: 22vmin; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; background: radial-gradient(circle, #fff4c8, #ffc56b 55%, transparent 72%); filter: blur(1px); }
.sc-plane .roofs { position: absolute; left: 0; right: 0; bottom: 0; height: 30%; }
.sc-plane .roofs svg { position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; }
.sc-plane .sheet { position: absolute; left: 50%; top: 45%; width: var(--pw); height: calc(var(--pw) * .62); translate: -50% -50%; transform-origin: 50% 50%;
  padding: calc(var(--pw) * .05) calc(var(--pw) * .06) calc(var(--pw) * .04) calc(var(--pw) * .13); display: flex;
  background: linear-gradient(transparent calc(var(--pw) * .085 - 1px), rgba(80,120,200,.32) calc(var(--pw) * .085 - 1px), rgba(80,120,200,.32) calc(var(--pw) * .085), transparent calc(var(--pw) * .085)) 0 calc(var(--pw) * .02) / 100% calc(var(--pw) * .085),
    linear-gradient(170deg, #fffef8, #f4efe2);
  box-shadow: 0 calc(var(--pw) * .02) calc(var(--pw) * .02) rgba(60,20,20,.2), 0 calc(var(--pw) * .06) calc(var(--pw) * .1) rgba(60,20,30,.35); }
.sc-plane .sheet::before { content: ''; position: absolute; left: 9%; top: 0; bottom: 0; width: 2px; background: rgba(220,70,70,.55); }
.sc-plane .sheet::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, transparent 33%, rgba(0,0,0,.05) 33.3%, transparent 34%, transparent 66%, rgba(0,0,0,.05) 66.3%, transparent 67%), linear-gradient(transparent 49.6%, rgba(0,0,0,.06) 50%, transparent 50.6%); }
.sc-plane .sheet .txt { flex: 1; color: #1b2a5c; --ljust: flex-start; --lalign: left; --ghost: 0; }
.sc-plane .sheet .txt .lw:not(.wait) { animation: kk-pl .28s ease-out; }
@keyframes kk-pl { from { clip-path: inset(-10% 100% -10% 0); } to { clip-path: inset(-10% -4% -10% 0); } }
.sc-plane .sheet .txt.chorus { color: #b3243a; }
.sc-plane .pl { position: absolute; left: 0; top: 0; width: calc(var(--pw) * .16); pointer-events: none; filter: drop-shadow(0 6px 6px rgba(60,20,30,.3)); }
.sc-plane .pl svg { display: block; width: 100%; }
`);

export default function plane(root, ctx) {
  root.classList.add('sc-plane');
  const { stage } = room(root, { floor: false, light: ['62%', '58%'], lightColor: 'rgba(255, 220, 150, .3)', grain: 0.12, vignette: 0.45 });
  el('div', 'sky', stage);
  el('div', 'sun', stage);
  const roofs = el('div', 'roofs', stage);
  roofs.innerHTML = `<svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path fill="#4a2a3e" d="M0 170 L60 170 L60 120 L110 90 L160 120 L160 160 L230 160 L230 70 L260 70 L260 50 L280 50 L280 70 L320 70 L320 150 L390 150 L430 110 L470 150 L520 150 L520 90 L600 90 L600 140 L660 140 L700 100 L740 140 L800 140 L800 60 L820 40 L840 60 L840 150 L900 150 L940 120 L1000 150 L1000 300 L0 300Z" opacity=".75"/><path fill="#2a1626" d="M0 220 L80 220 L120 180 L160 220 L240 220 L240 170 L330 170 L330 210 L420 210 L470 160 L520 210 L600 210 L600 180 L700 180 L700 220 L780 220 L830 175 L880 220 L1000 220 L1000 300 L0 300Z"/></svg>`;
  const air = el('div', null, stage);
  const seq = sequencer();
  let sheet = null, lyr = null, said = -1;

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--pw', Math.round(Math.min(W * (W < H ? 0.92 : 0.72), H * 0.66 / 0.62)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function fly(from, to, dur, delay = 0, scale = 1) {
    const p = el('div', 'pl', air);
    p.innerHTML = PLANE;
    const a = anim(p, [{ transform: `translate(${from[0]}px, ${from[1]}px) rotate(${from[2] || 0}deg) scale(${scale})` }, { transform: `translate(${to[0]}px, ${to[1]}px) rotate(${to[2] || 0}deg) scale(${scale * (to[3] || 1)})` }], { duration: dur, delay, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
    a.finished.then(() => p.remove(), () => p.remove());
    return a;
  }

  async function onLine(l) {
    const alive = seq.next();
    const W = root.clientWidth, H = root.clientHeight;
    if (l.isGap) { fly([-W * 0.2, H * 0.3, 10], [W * 1.1, H * 0.15, -15], 2600); return; }
    // the old sheet folds up and is thrown into the sunset
    if (sheet) {
      const old = sheet;
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.3, .06) rotate(-8deg)', opacity: 1, offset: 0.35 }, { transform: 'translate(40%, 10%) scale(.04)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => old.remove());
    }
    if (l.isChorus) for (let i = 0; i < 5; i++) fly([-W * 0.2, H * rand(0.1, 0.4), 6], [W * 1.1, H * rand(0, 0.3), -6], rand(2200, 3200), i * 160, 0.6);
    // the new one glides in, then opens into the sheet
    const a = fly([-W * 0.25, H * 0.1, 8], [W * 0.44, H * 0.4, 0, 1.4], 520);
    const s = el('div', 'sheet', stage);
    sheet = s;
    const txt = el('div', 'txt', s);
    anim(s, [{ transform: 'scale(.12, .05) rotate(4deg)', opacity: 0 }, { transform: 'scale(.12, .05) rotate(4deg)', opacity: 1, offset: 0.01 }, { transform: 'scale(1.02) rotate(-.6deg)', opacity: 1, offset: 0.8 }, { transform: 'rotate(-.6deg)', opacity: 1 }], { duration: 520, delay: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
    await fontReady(FAM, 700);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 700, lineHeight: 1.05, maxSize: 140, gap: 0.22 });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onReset() { sheet?.remove(); sheet = null; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
