// Ransom Note: every letter is clipped from a different magazine (font,
// paper, colour, size, angle) and glued down one at a time. Lines stack on
// the sheet; old ones get swept off. Chorus letters come from the red
// headlines. Instrumentals: the scissors come out.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, clamp } from './lib.js';

css('ransom', `
.sc-ransom { background: linear-gradient(160deg, #3b2f28, #1c1612); display: grid; place-items: center; }
.sc-ransom .sheet { position: relative; width: min(92vw, 150vh); height: min(78vh, 130vw); margin-bottom: 6vh; background: #f4f1ea; box-shadow: 0 30px 60px rgba(0,0,0,.6);
  transform: rotate(-1deg); padding: 4%; display: flex; flex-direction: column; justify-content: center; gap: 3%; overflow: hidden;
  background-image: radial-gradient(rgba(0,0,0,.04) 1px, transparent 1px); background-size: 4px 4px; }
.sc-ransom .row { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: .15em .5em; font-size: var(--fs, 48px); }
.sc-ransom .word { display: inline-flex; align-items: center; gap: .04em; }
.sc-ransom .cut { display: inline-block; padding: .04em .1em; line-height: 1; box-shadow: 1px 2px 3px rgba(0,0,0,.35); }
.sc-ransom .scissors { position: absolute; font-size: 60px; z-index: 3; pointer-events: none; }
.sc-ransom .dash { position: absolute; left: 0; right: 0; top: 50%; border-top: 3px dashed rgba(0,0,0,.35); }
`);

const FONTS = ["'Bebas Neue'", "'Playfair Display'", "'Archivo Black'", "'Bangers'", "'Special Elite'", "'Press Start 2P'", "'Pacifico'", "'Courier Prime'", "'Monoton'", "'Fredoka'", "Georgia", "Impact"];
const PAPERS = [
  ['#fff', '#111'], ['#111', '#fff'], ['#ffe14a', '#111'], ['#e8dcc0', '#2a2a2a'], ['#d9ecff', '#0a2a6b'], ['#ffd1dc', '#7a0030'],
  ['#c4262b', '#fff'], ['#f4f1ea', '#c4262b'], ['#2a5d34', '#f4f1ea'], ['#fbf6e8', '#111'], ['#000', '#ffe14a'], ['#7a5cff', '#fff'],
];

export default function ransom(root, ctx) {
  root.classList.add('sc-ransom');
  const sheet = el('div', 'sheet', root);
  const seq = sequencer();

  function cut(ch, chorus) {
    const c = el('span', 'cut', null, ch);
    const [bg, fg] = chorus ? pick([['#c4262b', '#fff'], ['#fff', '#c4262b'], ['#111', '#ff3b30']]) : pick(PAPERS);
    const font = pick(FONTS);
    Object.assign(c.style, {
      background: bg, color: fg, fontFamily: font,
      fontSize: `${rand(0.75, 1.25) * (font.includes('Press') ? 0.6 : 1)}em`,
      fontWeight: chance(0.5) ? 700 : 400, fontStyle: chance(0.2) ? 'italic' : 'normal',
      transform: `rotate(${rand(-9, 9)}deg) translateY(${rand(-0.08, 0.08)}em)`,
      textTransform: chance(0.5) ? 'uppercase' : 'none',
      clipPath: `polygon(${rand(0, 6)}% ${rand(0, 8)}%, ${rand(94, 100)}% ${rand(0, 6)}%, ${rand(93, 100)}% ${rand(92, 100)}%, ${rand(0, 7)}% ${rand(94, 100)}%)`,
    });
    if (chance(0.15)) c.style.backgroundImage = 'repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 1px, transparent 1px 3px)';
    return c;
  }

  async function onLine(line) {
    const alive = seq.next();
    const rows = sheet.querySelectorAll('.row');
    if (rows.length >= 2) {
      const old = rows[0];
      out(old, [{ transform: 'translateX(0) rotate(0)', opacity: 1 }, { transform: `translateX(${pick([-1, 1]) * 120}%) rotate(${rand(-20, 20)}deg)`, opacity: 0 }], { duration: 600, easing: 'ease-in' });
      setTimeout(() => old.remove(), 600);
    }
    sheet.querySelectorAll('.row').forEach((r) => anim(r, [{ opacity: 1 }, { opacity: 0.45 }], 400));
    if (line.isGap) {
      const dash = el('div', 'dash', sheet);
      const sc = el('div', 'scissors', sheet, '✂');
      anim(sc, [{ left: '-10%', top: '42%', transform: 'rotate(0)' }, { left: '105%', top: '42%', transform: 'rotate(0)' }], { duration: 1600, easing: 'linear' });
      anim(dash, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 1600, easing: 'linear' }).finished.then(() => { sc.remove(); out(dash, [{ opacity: 1 }, { opacity: 0 }], 500); });
      return;
    }
    const row = el('div', 'row', sheet);
    const len = line.text.length;
    const W = sheet.clientWidth * 0.9;
    const fs = clamp(Math.sqrt((W * sheet.clientHeight * 0.3) / Math.max(8, len)) * 0.95, 20, sheet.clientHeight * 0.18);
    row.style.fontSize = (line.isChorus ? fs * 1.15 : fs) + 'px';
    wordCuts = line.words.map((word) => {
      const w = el('span', 'word', row);
      return [...word].map((ch) => { const c = cut(ch, line.isChorus); c.style.opacity = 0; w.appendChild(c); return c; });
    });
    chorusLine = line.isChorus;
    glueTo(wantWord);
  }

  // Each word's letters are glued down, one by one, starting on its beat.
  let wordCuts = [], wantWord = -1, glued = -1, chorusLine = false;
  async function glueTo(index) {
    while (glued < index && glued + 1 < wordCuts.length) {
      const cuts = wordCuts[++glued];
      const per = Math.min(45, ((ctx.beat?.period || 500) * 0.4) / cuts.length);
      cuts.forEach((c, i) => setTimeout(() => {
        c.style.opacity = 1;
        const t = c.style.transform;
        anim(c, [{ transform: `${t} scale(2.2) rotate(${rand(-30, 30)}deg)`, opacity: 0 }, { transform: `${t} scale(.95)`, opacity: 1, offset: 0.7 }, { transform: t, opacity: 1 }], { duration: 200, easing: 'ease-out', fill: 'none' });
      }, i * per));
      if (chorusLine && glued === wordCuts.length - 1) setTimeout(() => anim(sheet, [{ transform: 'rotate(-1deg)' }, { transform: 'rotate(-1.6deg) scale(1.01)' }, { transform: 'rotate(-1deg)' }], 250), cuts.length * per);
    }
  }

  return {
    meta: 'light',
    onTrack() { sheet.innerHTML = ''; },
    onLine(l) { wordCuts = []; wantWord = -1; glued = -1; return onLine(l); },
    onWord({ index }) { wantWord = index; glueTo(index); },
    destroy() { seq.cancel(); },
  };
}
