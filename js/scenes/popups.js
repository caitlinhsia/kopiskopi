// System Error: an old beige monitor on a desk at night. Each line pops up
// as an error dialog on its teal desktop, the words appearing in the box as
// they're sung; older dialogs cascade behind it and go inactive grey.
// Chorus = the dialog shakes and the icon turns to a stop sign; gaps =
// everything freezes with "not responding" and an hourglass.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Inter Tight', system-ui, sans-serif";
const MONO = "'DM Mono', ui-monospace, monospace";
const TITLES = ['kopiskopi.exe', 'Lyrics Error', 'Feelings.dll', 'Message from your heart', 'Windows', 'Untitled - Notepad', 'Warning'];
const ICON_WARN = `<svg viewBox="0 0 32 32"><path d="M16 3 31 29H1z" fill="#ffd400" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="14.6" y="11" width="2.8" height="10" fill="#000"/><rect x="14.6" y="23" width="2.8" height="2.8" fill="#000"/></svg>`;
const ICON_STOP = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#e01b1b" stroke="#000" stroke-width="1.5"/><path d="M10 10l12 12M22 10 10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="square"/></svg>`;

css('popups', `
.sc-popups .mon { position: relative; width: var(--mw); aspect-ratio: 1.3; padding: 4% 4.5% 7%; border-radius: calc(var(--mw) * .035) calc(var(--mw) * .035) calc(var(--mw) * .05) calc(var(--mw) * .05);
  background: linear-gradient(#e7e1d2, #cfc7b4); box-shadow: inset 0 2px 0 #fffaf0, inset 0 -4px 0 rgba(0,0,0,.12), 0 calc(var(--mw) * .015) 0 #a69e8b, 0 calc(var(--mw) * .06) calc(var(--mw) * .08) rgba(0,0,0,.6); transform: rotateX(4deg); }
.sc-popups .glass { position: relative; height: 100%; border-radius: calc(var(--mw) * .025) / calc(var(--mw) * .035); padding: 1.6%; background: #1d1b17; box-shadow: inset 0 0 0 2px #7d7564, inset 0 4px 10px #000; }
.sc-popups .desk { position: relative; height: 100%; border-radius: calc(var(--mw) * .018) / calc(var(--mw) * .026); overflow: hidden; background: #0f7f7f; }
.sc-popups .desk::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.14), transparent 45%), repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 1px, transparent 1px 3px); box-shadow: inset 0 0 calc(var(--mw) * .05) rgba(0,0,0,.6); z-index: 9; }
.sc-popups .icons { position: absolute; left: 2.5%; top: 3%; display: grid; gap: calc(var(--mw) * .02); font: 500 calc(var(--mw) * .013) / 1.1 ${MONO}; color: #fff; text-align: center; }
.sc-popups .icons i { display: block; width: calc(var(--mw) * .04); aspect-ratio: 1; margin: 0 auto 3px; background: linear-gradient(#ffe48a, #e3b33a); border-radius: 2px; box-shadow: 1px 1px 0 #000; }
.sc-popups .bar { position: absolute; left: 0; right: 0; bottom: 0; height: 7%; background: #c3c3c3; box-shadow: inset 0 2px 0 #fff; display: flex; align-items: center; padding: 0 1%; gap: 1%; z-index: 5; font: 700 calc(var(--mw) * .015) / 1 ${FAM}; }
.sc-popups .bar .start { padding: .4% 1.2%; height: 72%; display: flex; align-items: center; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .bar .clock { margin-left: auto; padding: 0 1.2%; height: 72%; display: flex; align-items: center; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; font-weight: 500; }
.sc-popups .dlg { position: absolute; left: 50%; top: 47%; width: 86%; height: 74%; translate: -50% -50%; display: grid; grid-template-rows: auto 1fr auto; padding: 3px; background: #c3c3c3;
  box-shadow: inset -1px -1px #000, inset 1px 1px #dfdfdf, inset -2px -2px #808080, inset 2px 2px #fff; }
.sc-popups .ttl { display: flex; align-items: center; justify-content: space-between; padding: .6% 1%; background: linear-gradient(90deg, #000080, #1084d0); color: #fff; font: 700 calc(var(--mw) * .018) / 1.2 ${FAM}; }
.sc-popups .ttl s { text-decoration: none; display: grid; place-items: center; width: 1.3em; height: 1.1em; background: #c3c3c3; color: #000; font-size: .9em; box-shadow: inset -1px -1px #000, inset 1px 1px #fff; }
.sc-popups .dlg.off .ttl { background: linear-gradient(90deg, #808080, #b5b5b5); color: #d4d0c8; }
.sc-popups .body { display: grid; grid-template-columns: auto 1fr; gap: 3%; align-items: center; padding: 3% 4% 1%; min-height: 0; }
.sc-popups .body .ic { width: calc(var(--mw) * .07); aspect-ratio: 1; align-self: start; margin-top: 2%; }
.sc-popups .body .txt { height: 100%; color: #000; --ljust: flex-start; --lalign: left; --ghost: 0; }
.sc-popups .btns { display: flex; justify-content: center; gap: 3%; padding: 0 0 3%; }
.sc-popups .btns b { min-width: 18%; padding: 1.2% 2%; text-align: center; font: 500 calc(var(--mw) * .017) / 1 ${FAM}; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .btns b:first-child { outline: 1px dotted #000; outline-offset: -5px; }
.sc-popups .hang { cursor: wait; filter: saturate(.6) brightness(.92); }
`);

export default function popups(root, ctx) {
  root.classList.add('sc-popups');
  const { stage } = room(root, { wall: '#141922', light: ['50%', '-25%'], lightColor: 'rgba(150, 190, 230, .2)', floor: 'linear-gradient(#5a4632, #2c2016)', floorHeight: '34%', vignette: 0.65 });
  const mon = el('div', 'mon kk-obj', stage);
  const glass = el('div', 'glass', mon);
  const desk = el('div', 'desk', glass);
  const icons = el('div', 'icons', desk);
  ['My Songs', 'Recycle Bin', 'lyrics.txt'].forEach((t) => { const d = el('div', null, icons); el('i', null, d); d.append(t); });
  const bar = el('div', 'bar', desk);
  el('span', 'start', bar, 'Start');
  const clock = el('span', 'clock', bar);
  const seq = sequencer();
  let dlgs = [], lyr = null, said = -1, line = null;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--mw', Math.round(Math.min(W * (W < H ? 0.98 : 0.9), H * 0.9 * 1.3)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function dialog(l) {
    dlgs.forEach((d) => d.classList.add('off'));
    // the older ones step up and to the left, like a cascade
    dlgs.forEach((d, i) => { const k = dlgs.length - i; d.style.transform = `translate(${-k * 3.2}%, ${-k * 4.5}%)`; });
    while (dlgs.length > 3) dlgs.shift().remove();
    const d = el('div', 'dlg', desk);
    const ttl = el('div', 'ttl', d);
    el('span', null, ttl, pick(TITLES));
    el('s', null, ttl, '×');
    const body = el('div', 'body', d);
    const ic = el('div', 'ic', body);
    ic.innerHTML = l.isChorus ? ICON_STOP : ICON_WARN;
    const txt = el('div', 'txt', body);
    const btns = el('div', 'btns', d);
    (l.isChorus ? ['Retry', 'Ignore', 'Cancel'] : ['OK', 'Cancel']).forEach((t) => el('b', null, btns, t));
    anim(d, [{ opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1 }], { duration: 120, easing: 'steps(3)', fill: 'none' });
    dlgs.push(d);
    return txt;
  }

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (l.isGap) {
      desk.classList.add('hang');
      const top = dlgs[dlgs.length - 1];
      if (top) top.querySelector('.ttl span').textContent += ' (Not Responding)';
      return;
    }
    desk.classList.remove('hang');
    const txt = dialog(l);
    await fontReady(FAM, 600);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 600, lineHeight: 1.08, maxSize: 110, gap: 0.26, fill: 0.96 });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      if (line?.isChorus && b.bar === 0) {
        const d = dlgs[dlgs.length - 1];
        if (d) anim(d, [{ translate: '-50% -50%' }, { translate: 'calc(-50% - 6px) -50%' }, { translate: 'calc(-50% + 6px) -50%' }, { translate: '-50% -50%' }], 160);
      }
    },
    onReset() { dlgs.forEach((d) => d.remove()); dlgs = []; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
