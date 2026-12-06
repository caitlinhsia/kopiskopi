// Love Letter: cream stationery under a desk lamp. A fountain pen writes
// each line in ink; when the sheet is full (or the chorus first hits),
// it folds in three, slips into an envelope, gets a wax seal stamped on,
// and a fresh sheet slides in. Chorus lines are written in red.
import { el, css, anim, rand, sequencer, write, fitRows, fontReady, clamp } from './lib.js';

css('loveletter', `
.sc-loveletter { background: radial-gradient(ellipse at 60% 20%, #6e4a2e, #2e1c10 70%); overflow: hidden; perspective: 1400px; }
.sc-loveletter::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 3px, transparent 3px 22px); }
.sc-loveletter .sheet { position: absolute; left: 50%; top: 49%; width: min(80vw, 110vh); height: 86%; translate: -50% -50%; padding: 5% 7%; transform-origin: 50% 0;
  background: radial-gradient(ellipse at 30% 20%, #fffaf0, #f5ead2 80%); box-shadow: 0 1.6vmin 3vmin rgba(0,0,0,.45); }
.sc-loveletter .sheet::after { content: ''; position: absolute; inset: 3%; border: 1px solid rgba(150,110,60,.35); pointer-events: none; }
.sc-loveletter .greet { font: italic 400 calc(var(--fs) * .8)/1.4 'Playfair Display', serif; color: #3b2a1a; margin-bottom: .2em; }
.sc-loveletter .ink { font: italic 400 var(--fs, 36px)/1.25 'Playfair Display', serif; color: #1f2a5a; margin-bottom: .35em; }
.sc-loveletter .ink.red { color: #8f1d24; }
.sc-loveletter .ink.old { color: #45507e; }
.sc-loveletter .pen { position: absolute; left: 0; top: 0; z-index: 4; width: 0; height: 0; transition: opacity .3s; }
.sc-loveletter .pen::before { content: ''; position: absolute; left: -.5vmin; bottom: 0; width: 1.6vmin; height: 26vmin; border-radius: .8vmin .8vmin 40% 40%; transform: rotate(32deg); transform-origin: 50% 100%;
  background: linear-gradient(90deg, #111, #3b3b3b 40%, #111), linear-gradient(#c9a227, #c9a227); box-shadow: 1.4vmin 1.6vmin 1.4vmin rgba(0,0,0,.35);
  clip-path: polygon(50% 100%, 20% 88%, 0 70%, 0 0, 100% 0, 100% 70%, 80% 88%); }
.sc-loveletter .env { position: absolute; left: 50%; top: 55%; width: min(60vw, 80vh); aspect-ratio: 1.6; translate: -50% -50%; z-index: 5; background: #e9d8b8; box-shadow: 0 1.4vmin 2.4vmin rgba(0,0,0,.45); }
.sc-loveletter .env::before { content: ''; position: absolute; inset: 0; background: linear-gradient(to top right, transparent 49.6%, #dcc7a0 50%) left / 50% 100% no-repeat, linear-gradient(to top left, transparent 49.6%, #dcc7a0 50%) right / 50% 100% no-repeat; }
.sc-loveletter .env::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 58%; background: #e2cea8; clip-path: polygon(0 0, 100% 0, 50% 100%); }
.sc-loveletter .seal { position: absolute; left: 50%; top: 55%; width: 13%; aspect-ratio: 1; translate: -50% -50%; z-index: 2; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 40% 35%, #d8404a, #8b141c 70%); box-shadow: 0 .4vmin .6vmin rgba(0,0,0,.4); display: grid; place-items: center; color: rgba(255,200,200,.6); font: 700 2.4vmin 'Playfair Display', serif; }
`);

export default function loveletter(root, ctx) {
  root.classList.add('sc-loveletter');
  const seq = sequencer();
  let sheet = null, pen = null, used = 0, sealedOnce = false;

  function newSheet(animIn) {
    sheet = el('div', 'sheet', root);
    el('div', 'greet', sheet, 'My dearest,');
    pen = el('div', 'pen', sheet);
    pen.style.opacity = 0;
    used = 0;
    if (animIn) anim(sheet, [{ transform: 'translateY(110%) rotate(4deg)' }, { transform: 'translateY(0) rotate(0)' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }

  function sealAway() {
    const s = sheet;
    s.querySelector('.pen')?.remove();
    // fold in thirds, then into the envelope
    anim(s, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.34)', offset: 0.5 }, { transform: 'scaleY(.34) scale(.6) translateY(30%)', opacity: 0 }], { duration: 600, easing: 'ease-in-out' }).finished.then(() => s.remove());
    const env = el('div', 'env', root);
    anim(env, [{ transform: 'translateY(60vh)' }, { transform: 'translateY(0)' }], { duration: 320, delay: 200, easing: 'ease-out' });
    setTimeout(() => {
      const seal = el('div', 'seal', env, 'K');
      anim(seal, [{ transform: 'scale(2.4)', opacity: 0 }, { transform: 'scale(.9)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
    }, 650);
    setTimeout(() => anim(env, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(70vw, -20vh) rotate(18deg)' }], { duration: 500, easing: 'ease-in' }).finished.then(() => env.remove()), 1150);
  }

  async function onLine(l) {
    const alive = seq.next();
    const W = sheet.clientWidth * 0.84;
    if (l.isGap) return;
    await fontReady("'Playfair Display'", 400);
    if (!alive()) return;
    const size = clamp(sheet.clientHeight * 0.075, 16, 46);
    const { rows } = fitRows(l.text, { family: "'Playfair Display'", weight: 400, maxWidth: W, maxHeight: size * 4, maxSize: size, minSize: size, lineHeight: 1.25 });
    const need = rows.length * size * 1.25 + size * 0.35;
    const room = sheet.clientHeight * 0.86 - size * 1.4;
    if ((l.isChorus && !l.repeat && !sealedOnce && used > 0) || used + need > room) {
      sealedOnce = sealedOnce || l.isChorus;
      sealAway();
      newSheet(true);
      await new Promise((r) => setTimeout(r, 300));
      if (!alive()) return;
    }
    sheet.querySelectorAll('.ink').forEach((e) => e.classList.add('old'));
    sheet.style.setProperty('--fs', size + 'px');
    pen.style.opacity = 1;
    const w = write(sheet, l.text, { cls: 'ink' + (l.isChorus ? ' red' : ''), duration: clamp(l.duration * 0.6, 500, 3000), maxWidth: W, alive, pen });
    used += need;
    w.done.then(() => { if (alive()) pen.style.opacity = 0; });
  }

  newSheet(false);

  return {
    meta: 'light',
    onLine,
    onTrack() { sheet?.remove(); newSheet(false); sealedOnce = false; },
    destroy() { seq.cancel(); },
  };
}
