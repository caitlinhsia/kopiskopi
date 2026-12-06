// Order Up: a kitchen pass. Each line is an order ticket that slides onto
// the rail, scribbled in a hurry; older tickets get shoved along and the
// oldest drops off. Chorus = RUSH stamp and the bell; gaps = the bell
// rings with nothing on the pass.
import { el, css, anim, rand, randi, pick, sequencer, write, fitRows, fontReady, clamp } from './lib.js';

css('tickets', `
.sc-tickets { background: linear-gradient(#3a3f45, #23272b); overflow: hidden; }
.sc-tickets .tiles { position: absolute; inset: 0; background: linear-gradient(rgba(255,255,255,.05) 2px, transparent 2px) 0 0 / 100% 7vmin, linear-gradient(90deg, rgba(255,255,255,.05) 2px, transparent 2px) 0 0 / 14vmin 100%; }
.sc-tickets .heat { position: absolute; left: 0; right: 0; top: 0; height: 9%; background: linear-gradient(#ff6a2a, #c63a10); box-shadow: 0 0 6vmin rgba(255,110,40,.5); }
.sc-tickets .rail { position: absolute; left: 0; right: 0; top: 11%; height: 3.4vmin; background: linear-gradient(#f2f4f6, #9aa1a8 60%, #6f767d); box-shadow: 0 .8vmin 1.2vmin rgba(0,0,0,.5); z-index: 3; }
.sc-tickets .pass { position: absolute; left: 0; right: 0; bottom: 0; height: 12%; background: linear-gradient(#cfd5da, #8e959c); box-shadow: 0 -.6vmin 1vmin rgba(0,0,0,.3); }
.sc-tickets .ticket { position: absolute; top: calc(11% + .4vmin); width: var(--tw, 30vw); padding: 2.6vmin 1.4em 1.4em; z-index: 2; transform-origin: 50% 0;
  background: #fbfaf5; color: #1d1d1d; box-shadow: 0 1.4vmin 2vmin rgba(0,0,0,.4);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), 95% 100%, 90% calc(100% - 8px), 85% 100%, 80% calc(100% - 8px), 75% 100%, 70% calc(100% - 8px), 65% 100%, 60% calc(100% - 8px), 55% 100%, 50% calc(100% - 8px), 45% 100%, 40% calc(100% - 8px), 35% 100%, 30% calc(100% - 8px), 25% 100%, 20% calc(100% - 8px), 15% 100%, 10% calc(100% - 8px), 5% 100%, 0 calc(100% - 8px)); }
.sc-tickets .ticket .hd { display: flex; justify-content: space-between; font: 700 clamp(11px, 1.8vmin, 17px) 'Courier Prime', monospace; border-bottom: 2px dashed #bbb; padding-bottom: .5em; margin-bottom: .5em; }
.sc-tickets .ticket .write { font: 700 var(--fs, 40px)/1.08 'Caveat', cursive; color: #1b2f8a; }
.sc-tickets .ticket .ft { margin-top: .6em; font: 400 clamp(10px, 1.5vmin, 14px) 'Courier Prime', monospace; color: #666; }
.sc-tickets .rush { position: absolute; right: 8%; top: 22%; padding: .1em .4em; border: .18em solid #d11f1f; color: #d11f1f; font: 400 calc(var(--fs) * .6) 'Archivo Black', sans-serif; letter-spacing: .08em; rotate: -14deg; opacity: .85; }
.sc-tickets .bell { position: absolute; right: 6%; bottom: 12%; width: 12vmin; height: 8vmin; z-index: 4; transform-origin: 50% 100%; }
.sc-tickets .bell::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1.4vmin; border-radius: .7vmin; background: #3a3a3a; }
.sc-tickets .bell::after { content: ''; position: absolute; left: 12%; right: 12%; bottom: 1.2vmin; height: 5.6vmin; border-radius: 6vmin 6vmin 0 0; background: radial-gradient(circle at 35% 30%, #fff6c8, #d9a91c 55%, #9a7310); }
.sc-tickets .ding { position: absolute; right: 4%; bottom: 24%; z-index: 4; color: #ffd84a; font: 400 clamp(22px, 5vmin, 52px) 'Bangers', cursive; letter-spacing: .05em; text-shadow: 0 .1em 0 #7a4a00; }
`);

export default function tickets(root, ctx) {
  root.classList.add('sc-tickets');
  el('div', 'tiles', root);
  el('div', 'heat', root);
  el('div', 'rail', root);
  el('div', 'pass', root);
  const bell = el('div', 'bell', root);
  const seq = sequencer();
  let rail = [], order = randi(10, 60);

  function ding(text = 'ORDER UP!') {
    anim(bell, [{ rotate: '0deg' }, { rotate: '-8deg' }, { rotate: '6deg' }, { rotate: '0deg' }], 300);
    const d = el('div', 'ding', root, text);
    anim(d, [{ transform: 'translateY(20px) scale(.6)', opacity: 0 }, { transform: 'translateY(0) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translateY(-30px) scale(1)', opacity: 0 }], { duration: 1200, easing: 'ease-out' }).finished.then(() => d.remove());
  }

  function layout() {
    const W = root.clientWidth;
    const tw = parseFloat(getComputedStyle(root).getPropertyValue('--tw')) || W * 0.4;
    // newest on the right, older ones shoved left and smaller
    rail.forEach((t, i) => {
      const k = rail.length - 1 - i;
      const x = W * 0.94 - tw - k * tw * 0.62;
      const s = k ? 0.78 : 1;
      t.style.zIndex = 10 - k;
      anim(t, [{}, { transform: `translateX(${x}px) scale(${s}) rotate(${t._rot}deg)`, filter: k ? 'brightness(.82)' : 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' });
      if (x + tw < 0) { anim(t, [{ opacity: 1 }, { opacity: 0, transform: `translateX(${x}px) translateY(60vh) rotate(-30deg)` }], { duration: 600, easing: 'ease-in' }).finished.then(() => t.remove()); }
    });
    rail = rail.filter((t, i) => W * 0.94 - tw - (rail.length - 1 - i) * tw * 0.62 + tw >= 0);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) { ding(pick(['ORDER UP!', 'SERVICE!', 'PICK UP!'])); return; }
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const tw = clamp(root.clientWidth * 0.44, 240, 620);
    root.style.setProperty('--tw', tw + 'px');
    const inner = tw - 50;
    const { size } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: inner, maxHeight: root.clientHeight * 0.4, maxSize: root.clientHeight * 0.11, lineHeight: 1.08 });
    const t = el('div', 'ticket', root);
    t.style.setProperty('--fs', size + 'px');
    t._rot = rand(-2.5, 2.5);
    const hd = el('div', 'hd', t);
    el('span', '', hd, `TBL ${randi(1, 24)}`);
    el('span', '', hd, `#${String(++order).padStart(4, '0')}`);
    el('span', '', hd, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    write(t, l.text, { duration: clamp(l.duration * 0.5, 400, 2400), maxWidth: inner, alive });
    el('div', 'ft', t, l.isLast ? '** LAST ORDER **' : pick(['no ice', 'less sweet', 'extra kaya', 'takeaway', 'kopi peng', 'siew dai']));
    if (l.isChorus) { el('div', 'rush', t, l.repeat ? `RUSH x${l.repeat + 1}` : 'RUSH'); ding(); }
    t.style.transform = `translateX(${root.clientWidth + 20}px) rotate(${t._rot}deg)`;
    rail.push(t);
    layout();
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { if (b.bar === 0 && rail.length) anim(rail[rail.length - 1], [{ rotate: '0deg' }, { rotate: `${b.level * 1.2}deg` }, { rotate: '0deg' }], 400); },
    onTrack() { rail.forEach((t) => t.remove()); rail = []; },
    destroy() { seq.cancel(); },
  };
}
