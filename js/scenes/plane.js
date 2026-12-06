// Paper Planes: rooftops at golden hour. Each line arrives as a paper
// plane that glides in and unfolds into a sheet of notebook paper; when
// the next one lands, the old sheet folds back up and is thrown off into
// the distance. Chorus = a whole flock; gaps = planes looping overhead.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp } from './lib.js';

css('plane', `
.sc-plane { background: linear-gradient(#f7b267 0%, #f79d65 30%, #f4845f 55%, #c8607a 100%); overflow: hidden; perspective: 1400px; }
.sc-plane .sun { position: absolute; left: 18%; top: 58%; width: 26vmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #fff3c4, #ffd27f 55%, transparent 70%); }
.sc-plane .roofs { position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: #3d2240;
  clip-path: polygon(0 40%, 8% 40%, 8% 20%, 16% 20%, 16% 45%, 26% 45%, 30% 10%, 34% 45%, 44% 45%, 44% 30%, 52% 30%, 52% 50%, 62% 50%, 62% 18%, 66% 18%, 66% 50%, 76% 50%, 80% 28%, 84% 50%, 92% 50%, 92% 35%, 100% 35%, 100% 100%, 0 100%); }
.sc-plane .roofs2 { position: absolute; left: 0; right: 0; bottom: 0; height: 16%; background: #2a1530;
  clip-path: polygon(0 30%, 12% 30%, 18% 0, 24% 30%, 40% 30%, 40% 10%, 50% 10%, 50% 40%, 70% 40%, 74% 15%, 78% 40%, 100% 40%, 100% 100%, 0 100%); }
.sc-plane .sheet { position: absolute; left: 50%; top: 42%; min-width: var(--sw, 60vw); white-space: nowrap; padding: 1.2em 1.4em 1.2em 3em; translate: -50% -50%; z-index: 3; transform-style: preserve-3d;
  background: linear-gradient(90deg, transparent 2.2em, #e8a0a0 2.2em 2.3em, transparent 2.3em), repeating-linear-gradient(#fdfcf6 0 calc(1.1em * var(--k, 1) - 1px), #a9c8e8 calc(1.1em * var(--k, 1) - 1px) calc(1.1em * var(--k, 1))), #fdfcf6;
  box-shadow: 0 1.6vmin 3vmin rgba(80,20,40,.35); color: #24306e; font: 700 var(--fs, 44px)/1.1 'Caveat', cursive; text-align: left; }
.sc-plane .sheet::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.05) 0 1px, transparent 1px 25%, rgba(0,0,0,.05) 25% calc(25% + 1px), transparent 0 50%, rgba(0,0,0,.05) 50% calc(50% + 1px), transparent 0 75%, rgba(0,0,0,.05) 75% calc(75% + 1px), transparent 0); pointer-events: none; }
.sc-plane .sheet .w { opacity: 0; transition: opacity .15s; } .sc-plane .sheet .w.on { opacity: 1; }
.sc-plane .pl { position: absolute; left: 0; top: 0; width: clamp(50px, 10vmin, 110px); z-index: 4; }
.sc-plane .pl svg { width: 100%; overflow: visible; filter: drop-shadow(0 1vmin .8vmin rgba(60,10,30,.3)); }
`);

const PLANE = '<svg viewBox="0 0 100 50"><path d="M0 24 L100 4 L40 30 Z" fill="#fdfcf6"/><path d="M40 30 L100 4 L48 44 Z" fill="#dcd7c8"/><path d="M0 24 L40 30 L30 34 Z" fill="#c9c3b2"/></svg>';

export default function plane(root, ctx) {
  root.classList.add('sc-plane');
  el('div', 'sun', root);
  el('div', 'roofs', root);
  el('div', 'roofs2', root);
  const seq = sequencer();
  let sheet = null, words = [], said = -1;

  function fly(from, to, { dur = 900, size = 1, delay = 0, loop = false } = {}) {
    const p = el('div', 'pl', root);
    p.innerHTML = PLANE;
    const W = root.clientWidth, H = root.clientHeight;
    const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - H * rand(0.1, 0.25) };
    const kf = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * mid.x + t * t * to.x;
      const y = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * mid.y + t * t * to.y;
      const dx = 2 * (1 - t) * (mid.x - from.x) + 2 * t * (to.x - mid.x), dy = 2 * (1 - t) * (mid.y - from.y) + 2 * t * (to.y - mid.y);
      const s = size * (loop ? 1 : 1 - t * (to.shrink || 0));
      kf.push({ transform: `translate(${x * W}px, ${y * H}px) rotate(${Math.atan2(dy * H, dx * W) * 57.3}deg) scale(${s})` });
    }
    return anim(p, kf, { duration: dur, delay, easing: 'cubic-bezier(.3,.1,.4,1)' }).finished.then(() => p.remove());
  }

  async function onLine(l) {
    const alive = seq.next();
    words = []; said = -1;
    if (sheet) {
      const s = sheet; sheet = null;
      anim(s, [{ transform: 'rotateY(0) scale(1)', opacity: 1 }, { transform: 'rotateY(80deg) scale(.4)', opacity: 0 }], { duration: 260, easing: 'ease-in' }).finished.then(() => s.remove());
      setTimeout(() => fly({ x: 0.48, y: 0.4 }, { x: rand(0.75, 1.05), y: rand(0.05, 0.25), shrink: 0.85 }, { dur: 1300 }), 200);
    }
    if (l.isGap) {
      for (let i = 0; i < 3; i++) fly({ x: -0.1, y: rand(0.2, 0.5) }, { x: 1.1, y: rand(0.1, 0.4) }, { dur: 2200, delay: i * 400, size: rand(0.6, 1), loop: true });
      return;
    }
    if (l.isChorus) for (let i = 0; i < 5; i++) fly({ x: -0.1, y: rand(0.3, 0.7) }, { x: 1.1, y: rand(0.05, 0.4), shrink: 0.5 }, { dur: 1600 + i * 150, delay: i * 120, size: rand(0.5, 0.9) });
    // the plane that carries this line in
    fly({ x: -0.1, y: 0.75 }, { x: 0.45, y: 0.4 }, { dur: 420, size: 1.2 });
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const sw = clamp(root.clientWidth * 0.72, 260, 980);
    const { size, rows } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: sw - size0(sw), maxHeight: root.clientHeight * 0.42, maxSize: root.clientHeight * 0.12, lineHeight: 1.1 });
    await new Promise((r) => setTimeout(r, 360));
    if (!alive()) return;
    const s = el('div', 'sheet', root);
    s.style.setProperty('--sw', sw + 'px');
    s.style.setProperty('--fs', size + 'px');
    let wi = 0;
    rows.forEach((r, i) => { if (i) el('br', '', s); r.split(' ').forEach((w, j) => { words[wi++] = el('span', 'w', s, (j ? ' ' : '') + w); }); });
    s.style.rotate = rand(-3, 3) + 'deg';
    anim(s, [{ transform: 'rotateY(-80deg) scale(.3)', opacity: 0 }, { transform: 'rotateY(0) scale(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    sheet = s;
    if (l.wordTimes?.length) words.forEach((w, i) => i <= Math.max(0, said) && w.classList.add('on'));
    else words.forEach((w) => w.classList.add('on'));
  }
  const size0 = (sw) => Math.min(120, sw * 0.16);

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) words[i]?.classList.add('on'); },
    onBeat(b) { if (b.bar === 0 && sheet) anim(sheet, [{ transform: 'translateY(0)' }, { transform: `translateY(-${(4 * b.level).toFixed(1)}px)` }, { transform: 'translateY(0)' }], 500); },
    onTrack() { sheet?.remove(); sheet = null; },
    destroy() { seq.cancel(); },
  };
}
