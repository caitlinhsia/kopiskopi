// Label Maker: the old embossing kind. Each line gets clicked out letter
// by letter onto plastic tape that feeds out of the gun, then it's snipped
// and stuck up on the fridge with the others. Chorus = red tape; gaps =
// the dial spins and nothing comes out.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp, trim } from './lib.js';

css('labelmaker', `
.sc-labelmaker { background: linear-gradient(90deg, #e9ecef, #f8f9fa 40%, #dfe3e7); overflow: hidden; }
.sc-labelmaker .door { position: absolute; inset: 0 0 0 0; border-left: 1.2vmin solid #cfd4d9; }
.sc-labelmaker .door::before { content: ''; position: absolute; left: 3vmin; top: 22%; width: 1.8vmin; height: 30%; border-radius: 1vmin; background: linear-gradient(90deg, #aab1b8, #eef1f4, #9aa1a8); }
.sc-labelmaker .board { position: absolute; left: 10%; right: 4%; top: 4%; height: 44%; }
.sc-labelmaker .tape { position: absolute; display: inline-block; white-space: nowrap; padding: .18em .55em .14em; border-radius: .08em; background: var(--tape, #1d1d22);
  color: rgba(255,255,255,.94); font: 400 var(--fs, 48px)/1 'Archivo Black', sans-serif; letter-spacing: .1em; text-transform: uppercase;
  text-shadow: 0 -1px 0 rgba(0,0,0,.6), 0 1px 0 rgba(255,255,255,.25); box-shadow: 0 .3vmin .6vmin rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.15); }
.sc-labelmaker .tape .ch { display: inline-block; }
.sc-labelmaker .board .tape { font-size: var(--bs, 18px); transform-origin: 0 50%; }
.sc-labelmaker .gun { position: absolute; left: 4%; top: 62%; width: clamp(110px, 22vmin, 220px); aspect-ratio: 1.3; translate: 0 -50%; z-index: 3; }
.sc-labelmaker .gun .bodyg { position: absolute; inset: 0 18% 22% 0; border-radius: 1.4vmin 3vmin 3vmin 1.4vmin; background: linear-gradient(#ff8a2b, #e0610c); box-shadow: inset 0 -1vmin 1.4vmin rgba(0,0,0,.2), 0 1vmin 2vmin rgba(0,0,0,.25); }
.sc-labelmaker .gun .grip { position: absolute; left: 22%; bottom: 0; width: 34%; height: 46%; border-radius: 0 0 2vmin 2vmin; background: linear-gradient(90deg, #333, #555 50%, #2a2a2a); }
.sc-labelmaker .gun .dial { position: absolute; left: 14%; top: 10%; width: 46%; aspect-ratio: 1; border-radius: 50%; background: repeating-conic-gradient(#f4f4f4 0 6deg, #cfcfcf 6deg 12deg); box-shadow: 0 0 0 .6vmin #222; }
.sc-labelmaker .gun .dial::after { content: ''; position: absolute; inset: 32%; border-radius: 50%; background: #222; }
.sc-labelmaker .gun .slot { position: absolute; right: 18%; top: 34%; width: 6%; height: 18%; background: #222; }
.sc-labelmaker .feed { position: absolute; top: 62%; translate: 0 -50%; z-index: 2; }
.sc-labelmaker .feed .tape { position: relative; }
`);

const TAPES = ['#1d1d22', '#1f4fb4', '#1c7a3e', '#111111'];

export default function labelmaker(root, ctx) {
  root.classList.add('sc-labelmaker');
  el('div', 'door', root);
  const board = el('div', 'board', root);
  const feed = el('div', 'feed', root);
  const gun = el('div', 'gun', root);
  el('div', 'bodyg', gun); el('div', 'grip', gun);
  const dial = el('div', 'dial', gun);
  el('div', 'slot', gun);
  const seq = sequencer();
  let tapes = [], dialRot = 0;

  function place() {
    const gr = gun.getBoundingClientRect(), rr = root.getBoundingClientRect();
    feed.style.left = gr.right - rr.left - gr.width * 0.2 + 'px';
  }

  function stick(t) {
    const r = t.getBoundingClientRect(), br = board.getBoundingClientRect();
    const bs = clamp(root.clientHeight * 0.035, 12, 26);
    const fs = parseFloat(t.style.getPropertyValue('--fs')) || 40;
    board.appendChild(t);
    t.style.translate = '';
    t.style.setProperty('--bs', bs + 'px');
    const left = rand(0, Math.max(0, br.width - (r.width * bs) / fs - 10)), top = rand(0, br.height - bs * 1.6);
    Object.assign(t.style, { left: left + 'px', top: top + 'px', rotate: rand(-6, 6) + 'deg' });
    anim(t, [{ transform: `translate(${r.left - br.left - left}px, ${r.top - br.top - top}px) scale(${fs / bs})` }, { transform: 'translate(0,0) scale(1.08)', offset: 0.8 }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.4,0,.2,1)' });
    trim(board, 9, '.tape');
  }

  async function onLine(l) {
    const alive = seq.next();
    tapes.forEach(stick);
    tapes = [];
    if (l.isGap) { anim(dial, [{ rotate: '0deg' }, { rotate: '720deg' }], { duration: 1600, easing: 'ease-in-out' }); return; }
    await fontReady("'Archivo Black'");
    if (!alive()) return;
    place();
    const gr = gun.getBoundingClientRect();
    const W = root.clientWidth - (gr.right - root.getBoundingClientRect().left) - root.clientWidth * 0.05;
    const text = l.text.toUpperCase();
    const { size, rows } = fitRows(text, { family: "'Archivo Black'", weight: 400, maxWidth: W / 1.25, maxHeight: root.clientHeight * 0.26, maxSize: root.clientHeight * 0.09, lineHeight: 1.6 });
    const colour = l.isChorus ? '#c4161c' : pick(TAPES);
    const chars = [];
    rows.forEach((r, i) => {
      const t = el('div', 'tape', feed);
      t.style.setProperty('--fs', size + 'px');
      t.style.setProperty('--tape', colour);
      t.style.top = (i - (rows.length - 1) / 2) * size * 1.6 + 'px';
      t.style.position = 'absolute';
      t.style.translate = '0 -50%';
      for (const c of r) { const s = el('span', 'ch', t, c === ' ' ? ' ' : c); s.style.display = 'none'; chars.push(s); }
      tapes.push(t);
      t.style.display = 'none';
    });
    const span = clamp(l.duration * 0.55, 400, 2600);
    chars.forEach((c, i) => setTimeout(() => {
      if (!alive()) return;
      const t = c.parentElement;
      t.style.display = '';
      c.style.display = '';
      dialRot += 360 / 40 * rand(2, 6);
      dial.style.rotate = dialRot + 'deg';
      anim(gun, [{ rotate: '-3deg' }, { rotate: '0deg' }], 90);
      anim(c, [{ transform: 'scaleY(.6)', filter: 'brightness(2)' }, { transform: 'none', filter: 'none' }], 120);
    }, (i / chars.length) * span));
  }

  return {
    meta: 'light',
    onLine,
    onTrack() { tapes.forEach((t) => t.remove()); tapes = []; board.textContent = ''; },
    destroy() { seq.cancel(); },
  };
}
