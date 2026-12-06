// Tattoo Parlour: a forearm under the work lamp. The machine buzzes each
// line into the skin inside a banner scroll, old-school flash style; the
// skin goes a bit pink round fresh ink. Next line, the arm slides along to
// clean skin and the last piece heals into the background. Chorus = a
// heart with the banner across it; gaps = the machine idles, a wipe.
import { el, css, anim, rand, pick, sequencer, write, fitRows, fontReady, clamp, svg } from './lib.js';

css('tattoo', `
.sc-tattoo { background: #1b1210; overflow: hidden; }
.sc-tattoo .lamp { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 40%, rgba(255,230,200,.25), transparent 60%); pointer-events: none; z-index: 4; }
.sc-tattoo .arm { position: absolute; left: -10%; right: -10%; top: 14%; bottom: 10%; border-radius: 40% / 50%;
  background: radial-gradient(ellipse at 50% 30%, #f1c7a5, #d9a27c 60%, #b97d58); box-shadow: inset 0 -3vmin 5vmin rgba(120,60,30,.35), 0 3vmin 5vmin rgba(0,0,0,.5); }
.sc-tattoo .arm::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(rgba(120,70,40,.12) 1px, transparent 1.5px) 0 0 / 5px 5px; }
.sc-tattoo .piece { position: absolute; left: 50%; top: 48%; translate: -50% -50%; width: max-content; display: grid; place-items: center; z-index: 2; }
.sc-tattoo .piece.healed { filter: saturate(.5) blur(.6px); opacity: .55; }
.sc-tattoo .piece svg.art { position: absolute; overflow: visible; }
.sc-tattoo .ribbon { position: relative; padding: .25em 1.4em .35em; z-index: 2;
  background: linear-gradient(#fdf3e3, #f0dcc0); border: .09em solid #141010; box-shadow: inset 0 -.12em 0 rgba(0,0,0,.08); }
.sc-tattoo .ribbon::before, .sc-tattoo .ribbon::after { content: ''; position: absolute; top: .35em; width: 1.2em; height: 100%; background: #e6cfae; border: .09em solid #141010; z-index: -1; }
.sc-tattoo .ribbon::before { left: -.9em; clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 35% 50%); }
.sc-tattoo .ribbon::after { right: -.9em; clip-path: polygon(0 0, 100% 0, 65% 50%, 100% 100%, 0 100%); }
.sc-tattoo .ribbon .write-row { white-space: nowrap; }
.sc-tattoo .ribbon .write { font: 400 var(--fs, 40px)/1.15 'Pacifico', cursive; color: #141010; text-align: center; }
.sc-tattoo .ribbon.red .write { color: #a3141c; }
.sc-tattoo .redness { position: absolute; inset: -18%; border-radius: 50%; background: radial-gradient(ellipse, rgba(230,90,80,.35), transparent 65%); z-index: 0; }
.sc-tattoo .gun { position: absolute; left: 0; top: 0; z-index: 3; width: 0; height: 0; transition: opacity .3s; }
.sc-tattoo .gun::before { content: ''; position: absolute; left: -1vmin; bottom: 0; width: 6vmin; height: 16vmin; border-radius: 1vmin 1vmin .4vmin .4vmin; transform: rotate(28deg); transform-origin: 1vmin 100%;
  background: linear-gradient(90deg, #2b2b2e, #6a6a70 40%, #2b2b2e), #333; clip-path: polygon(14% 100%, 20% 70%, 0 60%, 0 0, 100% 0, 100% 60%, 30% 70%, 18% 100%); box-shadow: 1vmin 1.4vmin 1.4vmin rgba(0,0,0,.4); }
`);

const HEART = 'M50 92 C 12 66 2 40 14 22 C 26 6 46 12 50 30 C 54 12 74 6 86 22 C 98 40 88 66 50 92 Z';
const SWALLOW = 'M10 50 C 30 40 40 30 50 32 C 60 30 64 22 78 14 C 72 28 70 34 76 40 C 86 44 94 50 98 58 C 84 54 74 54 66 56 C 58 64 46 70 30 70 C 40 62 42 58 38 54 C 28 56 18 54 10 50 Z';
const STAR = 'M50 4 L62 38 L98 38 L68 60 L80 96 L50 74 L20 96 L32 60 L2 38 L38 38 Z';

export default function tattoo(root, ctx) {
  root.classList.add('sc-tattoo');
  const arm = el('div', 'arm', root);
  el('div', 'lamp', root);
  const seq = sequencer();
  let piece = null, gun = null;

  function art(p, d, size, fill, x, y) {
    const s = svg('svg', { class: 'art', viewBox: '0 0 100 100', width: size, height: size }, p);
    Object.assign(s.style, { left: x, top: y });
    svg('path', { d, fill, stroke: '#141010', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, s);
    return s;
  }

  async function onLine(l) {
    const alive = seq.next();
    if (piece) {
      const old = piece; piece = null;
      old.classList.add('healed');
      old.querySelector('.redness')?.remove();
      anim(old, [{ transform: 'translateX(0)' }, { transform: 'translateX(-110vw)' }], { duration: 700, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(() => old.remove());
      anim(arm, [{ backgroundPosition: '0 0' }, { backgroundPosition: '-40px 0' }], 700);
    }
    gun?.remove(); gun = null;
    if (l.isGap) return;
    await fontReady("'Pacifico'");
    if (!alive()) return;
    let W = root.clientWidth * 0.66;
    const H = root.clientHeight * 0.3;
    let { size } = fitRows(l.text, { family: "'Pacifico'", weight: 400, maxWidth: W, maxHeight: H, maxSize: H * 0.5, lineHeight: 1.15 });
    // the banner's padding and tails scale with the type: leave room for them
    if (W + size * 3.2 > root.clientWidth * 0.94) {
      W = root.clientWidth * 0.94 - size * 3.2;
      ({ size } = fitRows(l.text, { family: "'Pacifico'", weight: 400, maxWidth: Math.max(80, W), maxHeight: H, maxSize: H * 0.5, lineHeight: 1.15 }));
      W = root.clientWidth * 0.94 - size * 3.2;
    }
    const p = el('div', 'piece', root);
    p.style.setProperty('--fs', size + 'px');
    el('div', 'redness', p);
    const D = Math.min(root.clientWidth * 0.5, root.clientHeight * 0.62);
    if (l.isChorus) art(p, HEART, D, '#c8202a', `calc(50% - ${D / 2}px)`, `calc(50% - ${D * 0.55}px)`);
    else {
      const which = pick([SWALLOW, STAR, null]);
      if (which) art(p, which, D * 0.42, which === STAR ? '#e8b81f' : '#1d5fa8', `calc(50% - ${D * 0.21}px)`, `-${D * 0.36}px`);
    }
    const rib = el('div', 'ribbon' + (l.isChorus ? ' red' : ''), p);
    rib.style.fontSize = size + 'px';
    rib.style.setProperty('--fs', size + 'px');
    rib.style.rotate = rand(-3, 3) + 'deg';
    anim(p, [{ transform: 'translateX(60vw)' }, { transform: 'translateX(0)' }], { duration: piece ? 0 : 600, easing: 'cubic-bezier(.2,.8,.3,1)' });
    p.querySelectorAll('svg.art, .ribbon').forEach((n) => anim(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 350 }));
    piece = p;
    gun = el('div', 'gun', p);
    gun.style.opacity = 1;
    const buzz = gun.animate([{ translate: '0 0' }, { translate: '1px -1px' }, { translate: '-1px 1px' }], { duration: 40, iterations: Infinity });
    await new Promise((r) => setTimeout(r, 400));
    if (!alive()) { buzz.cancel(); return; }
    const w = write(rib, l.text, { duration: clamp(l.duration * 0.55 - 400, 400, 2800), maxWidth: W, alive, pen: gun });
    w.done.then(() => { buzz.cancel(); if (alive() && gun) gun.style.opacity = 0; });
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { if (b.bar === 0 && piece) anim(piece.querySelector('.redness') || piece, [{ opacity: 1 }, { opacity: 0.7 }, { opacity: 1 }], 400); },
    onTrack() { piece?.remove(); piece = null; },
    destroy() { seq.cancel(); },
  };
}
