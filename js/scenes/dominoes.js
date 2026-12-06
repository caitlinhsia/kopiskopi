// Dominoes: each line's words stand up as dominoes. A marble rolls in and
// tips the first one; they topple in a chain, each domino falling on the
// beat its word is sung. Then the fallen row is swept away and the next one rises. Chorus
// dominoes are black and the last one pops confetti.
import { el, css, anim, out, rand, pick, clamp, fitRows } from './lib.js';

css('dominoes', `
.sc-dominoes { background: linear-gradient(#1b2a3a 0 55%, #3d2817 55%); perspective: 1000px; }
.sc-dominoes .table { position: absolute; left: 0; right: 0; top: 55%; bottom: 0;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.12) 0 2px, transparent 2px 70px), linear-gradient(#5c3b22, #2e1c0e); }
.sc-dominoes .lamp { position: absolute; left: 50%; top: -20%; width: 120%; height: 120%; transform: translateX(-50%);
  background: radial-gradient(ellipse at 50% 60%, rgba(255,220,160,.28), transparent 55%); pointer-events: none; }
.sc-dominoes .set { position: absolute; left: 0; right: 0; bottom: 45%; height: 0; }
.sc-dominoes .d { position: absolute; bottom: 0; width: var(--dw); height: var(--dh); border-radius: calc(var(--dw) * .12);
  background: linear-gradient(90deg, #fffdf6, #f1ead8 70%, #d9d0bb); box-shadow: inset -4px 0 0 rgba(0,0,0,.08), 0 2px 0 #b8ae97;
  transform-origin: 100% 100%; transition: transform var(--ft, .28s) cubic-bezier(.55,0,.9,.6); display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 10% 6%; }
.sc-dominoes .d::before { content: ''; position: absolute; left: 12%; right: 12%; top: 50%; height: 2px; background: rgba(0,0,0,.25); }
.sc-dominoes .d .pips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12%; width: 60%; aspect-ratio: 1; }
.sc-dominoes .d .pips i { aspect-ratio: 1; border-radius: 50%; background: #222; }
.sc-dominoes .d .pips i.no { background: none; }
.sc-dominoes .d .word { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-90deg); white-space: nowrap;
  font: 400 var(--wf, 30px)/1 'Bebas Neue', sans-serif; color: #1a1a1a; background: #f6f0e1; padding: .05em .25em; letter-spacing: .03em; }
.sc-dominoes .d.now { box-shadow: 0 0 0 3px var(--accent), 0 0 30px var(--accent); }
.sc-dominoes .d.black { background: linear-gradient(90deg, #2a2a2e, #141416 70%, #000); }
.sc-dominoes .d.black .pips i { background: #fff; }
.sc-dominoes .d.black .word { background: #141416; color: #fff; }
.sc-dominoes .shadow { position: absolute; bottom: -10px; height: 14px; border-radius: 50%; background: rgba(0,0,0,.35); filter: blur(4px); }
.sc-dominoes .marble { position: absolute; bottom: 0; width: 30px; height: 30px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, var(--accent) 45%, #000); }
.sc-dominoes .conf { position: absolute; width: 8px; height: 12px; }
`);

const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

export default function dominoes(root, ctx) {
  root.classList.add('sc-dominoes');
  el('div', 'table', root);
  el('div', 'lamp', root);
  let set = null, dom = [], fallen = 0, line = null;

  function pips(parent) {
    const g = el('div', 'pips', parent);
    const on = pick(PIPS);
    for (let i = 0; i < 9; i++) el('i', on.includes(i) ? '' : 'no', g);
  }

  function build(l) {
    if (set) {
      const old = set;
      out(old, [{ transform: 'translateX(0)' }, { transform: 'translateX(-110vw)' }], { duration: 650, easing: 'ease-in' });
    }
    set = el('div', 'set', root);
    dom = [];
    fallen = 0;
    line = l;
    const words = l.isGap ? ['♪'] : l.words;
    const W = root.clientWidth, H = root.clientHeight;
    let dh = clamp(H * 0.36, 120, 340);
    let dw = dh * 0.48;
    let gap = dh * 0.55;
    const need = words.length * (dw + gap) + dh; // room for the last one to lie down
    if (need > W * 0.92) { const k = (W * 0.92) / need; dh *= k; dw *= k; gap *= k; }
    root.style.setProperty('--dh', dh + 'px');
    root.style.setProperty('--dw', dw + 'px');
    const x0 = (W - words.length * (dw + gap) + gap - dh * 0.8) / 2;
    const leanDeg = (Math.asin(clamp(gap / dh, 0, 0.95)) * 180) / Math.PI + 4;
    words.forEach((w, i) => {
      const d = el('div', 'd' + (l.isChorus ? ' black' : ''), set);
      d.style.left = x0 + i * (dw + gap) + 'px';
      pips(d); pips(d);
      const word = el('div', 'word', d, w);
      const { size } = fitRows(w, { family: "'Bebas Neue'", maxWidth: dh * 0.82, maxHeight: dw * 0.7, maxSize: dw * 0.62 });
      word.style.setProperty('--wf', size + 'px');
      d._lean = i === words.length - 1 ? 88 : leanDeg;
      d.animate([{ transform: 'translateY(30%) scaleY(0)' }, { transform: 'scaleY(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 450, delay: 120 * i, easing: 'ease-out', fill: 'backwards' });
      dom.push(d);
    });
    if (l.isGap) {
      dom[0].animate([{ transform: 'rotate(0)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(0)' }], { duration: 1400, iterations: 3, delay: 500 });
      return;
    }
    // marble rolls in to start the chain
    const m = el('div', 'marble', set);
    m.style.width = m.style.height = dw * 0.35 + 'px';
    anim(m, [{ left: '-60px', transform: 'rotate(0)' }, { left: x0 - dw * 0.35 + 'px', transform: 'rotate(540deg)' }], { duration: 500, easing: 'ease-out' });
  }

  function topple(i) {
    const d = dom[i];
    if (!d || d._down) return;
    d._down = true;
    d.classList.remove('now');
    d.style.transform = `rotate(${d._lean}deg)`;
    if (i === dom.length - 1 && line?.isChorus) setTimeout(() => confetti(d), 250);
  }

  function confetti(d) {
    const r = d.getBoundingClientRect(), rr = root.getBoundingClientRect();
    for (let i = 0; i < 40; i++) {
      const c = el('div', 'conf', root);
      c.style.background = pick(['#ff3d7f', '#ffe14a', '#2ee6d6', '#8cff3d', '#fff']);
      Object.assign(c.style, { left: r.right - rr.left + 'px', top: r.bottom - rr.top + 'px' });
      out(c, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${rand(-200, 200)}px, ${rand(-320, -120)}px) rotate(${rand(360, 900)}deg)`, offset: 0.4 }, { transform: `translate(${rand(-260, 260)}px, ${rand(0, 120)}px) rotate(${rand(900, 1400)}deg)`, opacity: 0 }],
        { duration: rand(1400, 2200), easing: 'cubic-bezier(.2,.7,.4,1)' });
    }
  }

  return {
    meta: 'light',
    onLine(l) { build(l); },
    onWord({ index }) {
      if (!line || line.isGap || !dom.length) return;
      while (fallen <= index && fallen < dom.length) topple(fallen++);
      dom.forEach((d, i) => d.classList.toggle('now', i === fallen && !d._down));
    },
    onBeat(b) {
      // standing dominoes shiver on the downbeat
      if (b.bar === 0) dom.forEach((d) => !d._down && d.animate([{ translate: '0 0' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 160 }));
    },
    onTrack() { set?.remove(); set = null; dom = []; },
  };
}
