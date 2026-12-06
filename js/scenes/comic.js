// Comic Book: a page of panels. Each line lands in the next panel as a
// speech bubble, the panel slamming in with halftone and speed lines; a
// full page flips over to a fresh one. Chorus = a jagged shout bubble and
// a big sound effect; gaps = a MEANWHILE... caption over the city.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp } from './lib.js';

css('comic', `
.sc-comic { background: #f5ecd6; overflow: hidden; perspective: 1600px; }
.sc-comic .page { position: absolute; inset: 2.4vmin; display: grid; gap: 1.6vmin; grid-template-columns: 1.3fr 1fr; grid-template-rows: 1fr 1fr; transform-origin: 0 50%; }
.sc-comic .page.p2 { grid-template-columns: 1fr 1.4fr; }
.sc-comic .pan { position: relative; overflow: hidden; border: .5vmin solid #111; background: var(--pb, #ffd84a); }
.sc-comic .pan::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, var(--dot, rgba(200,60,40,.35)) 28%, transparent 30%) 0 0 / 1.4vmin 1.4vmin; }
.sc-comic .pan.speed::after { content: ''; position: absolute; inset: -50%; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,.65) 0 2deg, transparent 2deg 9deg); }
.sc-comic .pan.city { background: #2b3f74; } .sc-comic .pan.city::before { background: radial-gradient(circle, rgba(255,230,120,.35) 28%, transparent 30%) 0 0 / 1.2vmin 1.2vmin; }
.sc-comic .skyline { position: absolute; left: 0; right: 0; bottom: 0; height: 45%; background: #111;
  clip-path: polygon(0 50%, 10% 50%, 10% 20%, 20% 20%, 20% 60%, 30% 60%, 30% 0, 38% 0, 38% 40%, 50% 40%, 50% 25%, 60% 25%, 60% 55%, 72% 55%, 72% 10%, 80% 10%, 80% 45%, 90% 45%, 90% 30%, 100% 30%, 100% 100%, 0 100%); }
.sc-comic .bub { position: absolute; left: 50%; top: 46%; translate: -50% -50%; max-width: 90%; padding: .5em .8em; z-index: 2; background: #fff; border: .12em solid #111; border-radius: 50% / 46%;
  font: 500 var(--fs, 30px)/1.08 'Fredoka', sans-serif; text-transform: uppercase; color: #111; text-align: center; white-space: nowrap; }
.sc-comic .bub::after { content: ''; position: absolute; left: 28%; bottom: -.9em; width: 1.2em; height: 1.1em; background: #fff; border-right: .12em solid #111; border-bottom: .12em solid #111; clip-path: polygon(0 0, 100% 0, 100% 100%); transform: skewX(20deg); }
.sc-comic .bub.shout { border-radius: 0; background: #fff; border: none; padding: 1em 1.2em; font-weight: 700;
  clip-path: polygon(0% 18%, 12% 12%, 8% 0%, 25% 8%, 35% 0%, 45% 9%, 58% 0%, 65% 10%, 80% 2%, 84% 14%, 100% 12%, 92% 30%, 100% 45%, 92% 58%, 100% 75%, 86% 80%, 90% 100%, 72% 90%, 60% 100%, 50% 88%, 36% 100%, 30% 88%, 14% 96%, 14% 82%, 0% 80%, 8% 64%, 0% 50%, 8% 34%); filter: drop-shadow(0 0 0 #111); }
.sc-comic .bub.shout::after { display: none; }
.sc-comic .cap { position: absolute; left: 4%; top: 6%; padding: .3em .7em; z-index: 2; background: #ffe98a; border: .12em solid #111; font: 700 var(--fs, 24px) 'Fredoka', sans-serif; text-transform: uppercase; }
.sc-comic .sfx { position: absolute; z-index: 3; font: 400 var(--sfs, 90px)/1 'Bangers', cursive; color: #ffd84a; letter-spacing: .04em; -webkit-text-stroke: .04em #111; text-shadow: .06em .06em 0 #d6202a; pointer-events: none; }
`);

const BGS = [['#ffd84a', 'rgba(220,80,30,.35)'], ['#7fd3ff', 'rgba(30,80,200,.3)'], ['#ff9fb6', 'rgba(200,30,80,.3)'], ['#a8f08a', 'rgba(30,140,60,.3)'], ['#ffb15e', 'rgba(180,60,20,.3)']];
const SFX = ['POW!', 'KOPI!', 'BAM!', 'WHOA!', 'ZAP!', 'YEAH!'];

export default function comic(root, ctx) {
  root.classList.add('sc-comic');
  const seq = sequencer();
  let page = null, slot = 0, flip = 0;

  function newPage() {
    const old = page;
    page = el('div', 'page' + (flip++ % 2 ? ' p2' : ''), root);
    for (let i = 0; i < 4; i++) {
      const p = el('div', 'pan', page);
      p.style.visibility = 'hidden';
      if (flip % 2 === 1 && i === 0) p.style.gridRow = 'span 2';
    }
    // first layout uses a tall panel on the left: only 3 panels
    if (flip % 2 === 1) page.lastChild.remove();
    if (old) { root.appendChild(old); anim(old, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-95deg)', opacity: 0.5 }], { duration: 600, easing: 'cubic-bezier(.5,0,.7,1)' }).finished.then(() => old.remove()); }
    slot = 0;
  }
  newPage();

  async function onLine(l) {
    const alive = seq.next();
    const pans = page.querySelectorAll('.pan');
    if (slot >= pans.length) newPage();
    const pan = page.querySelectorAll('.pan')[slot++];
    pan.style.visibility = '';
    pan.textContent = '';
    const [bg, dot] = pick(BGS);
    pan.style.setProperty('--pb', bg);
    pan.style.setProperty('--dot', dot);
    pan.classList.toggle('speed', !!l.isChorus);
    pan.classList.toggle('city', !!l.isGap);
    anim(pan, [{ transform: 'scale(1.15) rotate(-1deg)', opacity: 0 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
    if (l.isGap) {
      el('div', 'skyline', pan);
      const c = el('div', 'cap', pan, pick(['Meanwhile…', 'Later that night…', 'Across town…']));
      c.style.setProperty('--fs', clamp(pan.clientHeight * 0.09, 14, 32) + 'px');
      return;
    }
    await fontReady("'Fredoka'", l.isChorus ? 700 : 500);
    if (!alive()) return;
    const text = l.text.toUpperCase();
    const W = pan.clientWidth * (l.isChorus ? 0.62 : 0.72), H = pan.clientHeight * 0.55;
    const { size, rows } = fitRows(text, { family: "'Fredoka'", weight: l.isChorus ? 700 : 500, maxWidth: W, maxHeight: H, maxSize: H * 0.4, lineHeight: 1.08 });
    const b = el('div', 'bub' + (l.isChorus ? ' shout' : ''), pan);
    b.style.setProperty('--fs', size + 'px');
    rows.forEach((r, i) => { if (i) el('br', '', b); b.append(r); });
    b.style.left = 50 + rand(-6, 6) + '%';
    anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 260, delay: 80, easing: 'ease-out' });
    if (l.isChorus) {
      const s = el('div', 'sfx', pan, pick(SFX));
      s.style.setProperty('--sfs', clamp(pan.clientHeight * 0.26, 30, 140) + 'px');
      Object.assign(s.style, { right: '4%', top: '4%', rotate: rand(-14, -4) + 'deg' });
      anim(s, [{ transform: 'scale(3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 240, delay: 300, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    }
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { if (b.bar === 0) { const s = page.querySelector('.sfx'); if (s) anim(s, [{ scale: 1 }, { scale: 1.08 }, { scale: 1 }], 200); } },
    onTrack() { newPage(); },
    destroy() { seq.cancel(); },
  };
}
