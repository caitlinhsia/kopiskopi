// System Error: an old grey desktop. Each line pops up as an error box,
// stacking up in a cascade; the newest is in front and the old ones go
// inactive grey. Chorus = the box drags and leaves a smeared trail of
// copies; gaps = everything freezes with "not responding".
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp, trim } from './lib.js';

css('popups', `
.sc-popups { background: #2a7f7f; overflow: hidden; font-family: 'DM Mono', monospace; }
.sc-popups .icons { position: absolute; left: 2vmin; top: 2vmin; display: grid; gap: 3vmin; }
.sc-popups .ic { width: 11vmin; text-align: center; color: #fff; font: 400 clamp(10px, 1.7vmin, 15px) 'DM Mono', monospace; }
.sc-popups .ic i { display: block; width: 6vmin; height: 5vmin; margin: 0 auto .6vmin; background: #f2d36b; box-shadow: inset 0 1vmin 0 #d9b545; border-radius: 2px; }
.sc-popups .ic:nth-child(2) i { background: #dfe3e6; box-shadow: inset 0 -1vmin 0 #9aa1a8; }
.sc-popups .ic:nth-child(3) i { background: #cfd3d6; border-radius: 50% 50% 4px 4px; }
.sc-popups .task { position: absolute; left: 0; right: 0; bottom: 0; height: 5.4vmin; background: #c3c3c3; box-shadow: inset 0 2px 0 #fff; display: flex; align-items: center; gap: 1vmin; padding: 0 .8vmin; z-index: 50; }
.sc-popups .start { padding: .3vmin 1.2vmin; font: 700 clamp(11px, 2vmin, 17px) 'Schibsted Grotesk', sans-serif; box-shadow: inset -2px -2px 0 #555, inset 2px 2px 0 #fff; }
.sc-popups .clock { margin-left: auto; padding: .3vmin 1.2vmin; font: 400 clamp(11px, 1.8vmin, 16px) 'DM Mono', monospace; box-shadow: inset 2px 2px 0 #777, inset -2px -2px 0 #fff; }
.sc-popups .win { position: absolute; min-width: 34vmin; max-width: 88vw; background: #c3c3c3; box-shadow: inset -2px -2px 0 #3a3a3a, inset 2px 2px 0 #fff, inset -4px -4px 0 #808080, 4px 4px 0 rgba(0,0,0,.25); padding: 3px; }
.sc-popups .tb { display: flex; justify-content: space-between; align-items: center; padding: .3em .5em; background: linear-gradient(90deg, #0b2a8f, #3c78d6); color: #fff; font: 700 clamp(11px, 1.9vmin, 17px) 'Schibsted Grotesk', sans-serif; }
.sc-popups .win.idle .tb { background: linear-gradient(90deg, #7b7b7b, #b0b0b0); color: #ddd; }
.sc-popups .x { width: 1.3em; height: 1.1em; display: grid; place-items: center; background: #c3c3c3; color: #000; font-size: .8em; box-shadow: inset -1px -1px 0 #3a3a3a, inset 1px 1px 0 #fff; }
.sc-popups .bd { display: flex; gap: 1em; align-items: center; padding: 1em 1.2em .6em; }
.sc-popups .warn { flex: none; width: 1.6em; height: 1.4em; font-size: clamp(18px, 5vmin, 44px); background: #f2c21b; clip-path: polygon(50% 0, 100% 100%, 0 100%); display: grid; place-items: end center; color: #000; font-weight: 700; }
.sc-popups .warn::after { content: '!'; font: 700 .9em/1.1 'Schibsted Grotesk', sans-serif; }
.sc-popups .warn.stop { background: #d22; clip-path: circle(50%); place-items: center; color: #fff; } .sc-popups .warn.stop::after { content: '\\00d7'; line-height: 1; }
.sc-popups .txt { font: 400 var(--fs, 26px)/1.2 'Schibsted Grotesk', sans-serif; color: #000; white-space: nowrap; }
.sc-popups .btns { display: flex; justify-content: center; gap: 1.2em; padding: .4em 0 .8em; }
.sc-popups .btn { min-width: 6.5em; padding: .35em .8em; text-align: center; font: 400 clamp(11px, 1.9vmin, 17px) 'Schibsted Grotesk', sans-serif; box-shadow: inset -2px -2px 0 #3a3a3a, inset 2px 2px 0 #fff, inset -3px -3px 0 #808080; }
.sc-popups .btn.def { outline: 1px dotted #000; outline-offset: -5px; }
.sc-popups .hour { position: absolute; z-index: 60; font-size: 6vmin; }
`);

const TITLES = ['Error', 'Warning', 'kopi.exe', 'Lyrics', 'System', 'Notice', 'Fatal error', 'Alert'];
const BTNS = [['OK', 'Cancel'], ['Retry', 'Ignore'], ['Sing along', 'Skip'], ['Yes', 'No'], ['OK']];

export default function popups(root, ctx) {
  root.classList.add('sc-popups');
  const icons = el('div', 'icons', root);
  [['My Songs'], ['Recycle'], ['Kopi']].forEach(([n]) => { const i = el('div', 'ic', icons); el('i', '', i); i.append(n); });
  const task = el('div', 'task', root);
  el('div', 'start', task, '☕ Start');
  const clock = el('div', 'clock', task, '');
  const desk = el('div', '', root);
  const seq = sequencer();
  let z = 1, n = 0, frozen = null;

  function makeWin(text, size, x, y, chorus) {
    const w = el('div', 'win', desk);
    w.style.setProperty('--fs', size + 'px');
    const tb = el('div', 'tb', w);
    el('span', '', tb, chorus ? 'Critical error' : pick(TITLES));
    el('span', 'x', tb, '×');
    const bd = el('div', 'bd', w);
    el('div', 'warn' + (chorus ? ' stop' : ''), bd);
    const t = el('div', 'txt', bd);
    text.forEach((r, i) => { if (i) el('br', '', t); t.append(r); });
    const btns = el('div', 'btns', w);
    pick(BTNS).forEach((b, i) => el('div', 'btn' + (i ? '' : ' def'), btns, b));
    Object.assign(w.style, { left: x + 'px', top: y + 'px', zIndex: ++z });
    return w;
  }

  async function onLine(l) {
    const alive = seq.next();
    frozen?.remove(); frozen = null;
    desk.querySelectorAll('.win').forEach((w) => w.classList.add('idle'));
    if (l.isGap) {
      desk.querySelectorAll('.tb span:first-child').forEach((s) => { if (!s.textContent.includes('Not')) s.textContent += ' (Not responding)'; });
      frozen = el('div', 'hour', root, '⌛');
      Object.assign(frozen.style, { left: '50%', top: '45%' });
      anim(frozen, [{ rotate: '0deg' }, { rotate: '180deg' }], { duration: 1200, iterations: Infinity, easing: 'steps(4)' });
      return;
    }
    await fontReady("'Schibsted Grotesk'");
    if (!alive()) return;
    const W = root.clientWidth, H = root.clientHeight;
    const { size, rows } = fitRows(l.text, { family: "'Schibsted Grotesk'", weight: 400, maxWidth: Math.min(W * 0.62, W * 0.88 - 130), maxHeight: H * 0.3, maxSize: clamp(H * 0.075, 16, 54), lineHeight: 1.2 });
    n++;
    // cascade down-right, wrap back to the top-left
    const k = n % 6;
    const w0 = makeWin(rows, size, 0, 0, l.isChorus);
    const ww = w0.offsetWidth, wh = w0.offsetHeight;
    const x = clamp(W * 0.12 + k * W * 0.035 + rand(-10, 10), 4, W - ww - 4), y = clamp(H * 0.08 + k * H * 0.05, 4, H - wh - H * 0.08);
    Object.assign(w0.style, { left: x + 'px', top: y + 'px' });
    anim(w0, [{ transform: 'scale(.85)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 120, easing: 'steps(3)' });
    if (l.isChorus) {
      // dragged: a trail of stuck copies
      for (let i = 1; i <= 7; i++) {
        setTimeout(() => {
          if (!alive()) return;
          const c = w0.cloneNode(true);
          c.style.left = x - i * (W * 0.025) + 'px';
          c.style.top = y + i * (H * 0.03) + 'px';
          c.style.zIndex = z - 8 + i;
          desk.insertBefore(c, w0);
        }, i * 50);
      }
    }
    trim(desk, l.isChorus ? 18 : 10, '.win');
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { if (b.bar === 0) { const d = new Date(); clock.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } },
    onTrack() { desk.textContent = ''; },
    destroy() { seq.cancel(); },
  };
}
