// Karaoke Bar: the cheesy karaoke screen. A looping backdrop (sunset,
// palm silhouettes, lens flares) behind two lines of lyrics: the current
// line fills with colour word by word as it's sung while a ball hops along
// it, the next line waits underneath. Gaps count you in; the chorus earns
// a score pop.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp, measure } from './lib.js';

css('karaokebar', `
.sc-karaokebar { background: #12051f; overflow: hidden; }
.sc-karaokebar .sky { position: absolute; inset: 0; background: linear-gradient(#2b0b4a, #a8326e 48%, #ff9a52 62%, #2b0b4a 63%, #12051f); }
.sc-karaokebar .sun { position: absolute; left: 50%; top: 62%; width: 38vmin; aspect-ratio: 1; translate: -50% -60%; border-radius: 50%;
  background: repeating-linear-gradient(#ffd36b 0 8%, #ff7a52 8% 10%); -webkit-mask: linear-gradient(#000 60%, transparent 60%); mask: linear-gradient(#000 60%, transparent 60%); }
.sc-karaokebar .sea { position: absolute; left: 0; right: 0; top: 63%; bottom: 0; background: repeating-linear-gradient(#1a0833 0 6px, #2a0f4a 6px 9px); opacity: .9; }
.sc-karaokebar .palm { position: absolute; bottom: 28%; width: 30vmin; aspect-ratio: 1; }
.sc-karaokebar .palm path { fill: #0b0314; }
.sc-karaokebar .flare { position: absolute; width: 18vmin; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.35), rgba(255,180,220,.1) 40%, transparent 70%); mix-blend-mode: screen; }
.sc-karaokebar .lyr { position: absolute; left: 4%; right: 4%; bottom: 10%; display: flex; flex-direction: column; gap: 1.6vmin; }
.sc-karaokebar .ln { position: relative; width: max-content; max-width: 100%; font: 400 var(--fs, 50px)/1.15 'Fredoka', sans-serif; font-weight: 700; white-space: nowrap; }
.sc-karaokebar .ln.l0 { align-self: flex-start; } .sc-karaokebar .ln.l1 { align-self: flex-end; }
.sc-karaokebar .ln .base { color: #fff; -webkit-text-stroke: calc(var(--fs) * .07) #1a0a4a; paint-order: stroke fill; }
.sc-karaokebar .ln .fill { position: absolute; left: 0; top: 0; color: #ffe14a; -webkit-text-stroke: calc(var(--fs) * .07) #c4161c; paint-order: stroke fill;
  clip-path: inset(-20% calc(100% - var(--fill, 0px)) -20% -5%); }
.sc-karaokebar .ln.chorus .fill { color: #6bf0ff; -webkit-text-stroke-color: #1a3ad4; }
.sc-karaokebar .ball { position: absolute; width: calc(var(--fs) * .32); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #ff5ec4 60%, #a0156a);
  box-shadow: 0 .4vmin .8vmin rgba(0,0,0,.4); top: calc(var(--fs) * -.5); left: 0; }
.sc-karaokebar .count { position: absolute; left: 50%; bottom: 30%; translate: -50% 0; display: flex; gap: 2.4vmin; }
.sc-karaokebar .count i { width: 4vmin; aspect-ratio: 1; border-radius: 50%; background: #ffe14a; box-shadow: 0 0 0 .5vmin #c4161c; }
.sc-karaokebar .inst { position: absolute; left: 50%; bottom: 14%; translate: -50% 0; color: #fff; font: 700 clamp(22px, 5vmin, 54px) 'Fredoka', sans-serif;
  -webkit-text-stroke: 4px #1a0a4a; paint-order: stroke fill; white-space: nowrap; }
.sc-karaokebar .score { position: absolute; right: 6%; top: 10%; padding: .4em .8em; border-radius: 1em; background: #ffe14a; color: #c4161c;
  font: 700 clamp(20px, 4.5vmin, 46px) 'Fredoka', sans-serif; box-shadow: 0 .6vmin 0 #c4161c; }
.sc-karaokebar .title { position: absolute; left: 4%; top: 7%; color: #fff; font: 700 clamp(16px, 3vmin, 30px) 'Fredoka', sans-serif; -webkit-text-stroke: 3px #1a0a4a; paint-order: stroke fill; }
.sc-karaokebar .title small { display: block; font-size: .65em; color: #ffe14a; }
`);

const PALM = '<svg viewBox="0 0 100 100"><path d="M48 100 C 50 70 52 50 56 34 L 60 35 C 56 52 55 72 54 100 Z"/><path d="M57 33 C 40 20 20 22 6 34 C 24 26 40 28 56 37 Z M58 33 C 70 14 88 12 98 22 C 84 18 70 24 59 37 Z M57 32 C 52 14 40 4 26 4 C 40 10 50 20 56 35 Z M58 33 C 72 28 90 36 96 50 C 84 40 72 36 59 37 Z M57 34 C 40 34 26 46 22 60 C 32 48 44 40 57 38 Z"/></svg>';

export default function karaokebar(root, ctx) {
  root.classList.add('sc-karaokebar');
  const sky = el('div', 'sky', root);
  const sun = el('div', 'sun', root);
  el('div', 'sea', root);
  [[4, 1], [74, -1]].forEach(([x, f]) => { const p = el('div', 'palm', root); p.innerHTML = PALM; p.style.left = x + '%'; p.style.transform = `scaleX(${f})`; });
  const flares = [0, 1, 2].map(() => el('div', 'flare', root));
  const title = el('div', 'title', root);
  const lyr = el('div', 'lyr', root);
  const seq = sequencer();
  let cur = null, next = null, ball = null, count = null, inst = null, kick = 0, t = 0;

  function setTitle() {
    title.textContent = ctx.track?.name || '';
    if (ctx.track) el('small', '', title, ctx.track.artists);
  }
  setTitle();

  function makeLine(line, slot, size) {
    const ln = el('div', `ln l${slot}` + (line.isChorus ? ' chorus' : ''), lyr);
    ln.style.setProperty('--fs', size + 'px');
    el('span', 'base', ln, line.text);
    el('span', 'fill', ln, line.text);
    ln._line = line;
    // word edges, for the fill and the ball
    const font = `700 ${size}px Fredoka`;
    let acc = 0;
    ln._edges = line.words.map((w, i) => { const x0 = acc; acc += measure(w + (i < line.words.length - 1 ? ' ' : ''), font); return [x0, x0 + measure(w, font)]; });
    return ln;
  }

  async function onLine(line) {
    const alive = seq.next();
    await fontReady("'Fredoka'", 700);
    if (!alive()) return;
    count?.remove(); count = null; inst?.remove(); inst = null;
    const W = root.clientWidth * 0.9;
    // one row each (the fill and the ball need it), so size to the width
    const sizeFor = (l) => clamp(Math.min(root.clientHeight * 0.1, (100 * W * 0.92) / Math.max(1, measure(l.text, "700 100px 'Fredoka'"))), 14, 200);
    if (cur) { const c = cur; anim(c, [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-40%)' }], 250).finished.then(() => c.remove()); }
    if (line.isGap) {
      cur = null;
      if (next) { next.remove(); next = null; }
      inst = el('div', 'inst', root, pick(['♪ ~ music ~ ♪', '♪ instrumental ♪', '♪ get ready ♪']));
      // count-in dots before the next line
      const nl = line.nextLine;
      if (nl && !nl.isGap) {
        next = makeLine(nl, 1, sizeFor(nl));
        anim(next, [{ opacity: 0 }, { opacity: 0.85 }], 400);
        count = el('div', 'count', root);
        const dots = [0, 1, 2, 3].map(() => el('i', '', count));
        const beat = Math.min(900, line.duration / 5);
        dots.forEach((d, i) => setTimeout(() => alive() && anim(d, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.3)' }], 200), line.duration - beat * (4 - i)));
      }
      return;
    }
    const size = sizeFor(line);
    // the waiting line moves up; otherwise make it
    if (next && next._line === line) { cur = next; cur.classList.replace('l1', 'l0'); }
    else { next?.remove(); cur = makeLine(line, 0, size); anim(cur, [{ opacity: 0 }, { opacity: 1 }], 200); }
    next = null;
    ball?.remove();
    ball = el('div', 'ball', cur);
    if (line.nextLine && !line.nextLine.isGap) {
      next = makeLine(line.nextLine, 1, sizeFor(line.nextLine));
      anim(next, [{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 0.85, transform: 'translateY(0)' }], 300);
    }
    if (line.isChorus && line.repeat) {
      const s = el('div', 'score', root, `♪ ${randScore()} pts`);
      anim(s, [{ transform: 'scale(0) rotate(-10deg)' }, { transform: 'scale(1.15) rotate(4deg)', offset: 0.6 }, { transform: 'scale(1) rotate(0)' }], 450);
      setTimeout(() => out(s), 1800);
    }
  }
  const randScore = () => Math.floor(rand(86, 100));
  const out = (e) => anim(e, [{ opacity: 1 }, { opacity: 0 }], 300).finished.then(() => e.remove());

  return {
    meta: 'none',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt: dtS, now, line, word, wordP, beat, playing }) {
      const dt = dtS * 1000; // engine gives seconds
      t += playing ? dt : 0;
      kick *= Math.pow(0.04, dt / 1000);
      sky.style.filter = `brightness(${(1 + kick * 0.12 * beat.level).toFixed(3)}) hue-rotate(${Math.sin(t / 9000) * 12}deg)`;
      sun.style.transform = `translateY(${Math.sin(t / 4000) * 1.5}%)`;
      flares.forEach((f, i) => { f.style.left = 50 + Math.sin(t / (3000 + i * 900) + i) * 40 + '%'; f.style.top = 20 + Math.cos(t / (4000 + i * 700) + i) * 15 + '%'; });
      if (!cur || cur._line !== line || !cur._edges.length) return;
      const edges = cur._edges;
      let fill = 0, bx = 0, by = 0;
      if (word < 0) { fill = 0; bx = edges[0][0]; }
      else {
        const [a, b] = edges[word];
        fill = a + (b - a) * Math.min(1, wordP * 1.6);
        // the ball hops from this word's middle to the next one's
        const from = (a + b) / 2, to = word + 1 < edges.length ? (edges[word + 1][0] + edges[word + 1][1]) / 2 : from;
        bx = from + (to - from) * wordP;
        by = -Math.sin(Math.PI * wordP) * parseFloat(cur.style.getPropertyValue('--fs')) * 0.6;
      }
      cur.style.setProperty('--fill', fill + 'px');
      if (ball) ball.style.transform = `translate(${bx - ball.offsetWidth / 2}px, ${by}px)`;
      void now;
    },
    onTrack() { setTitle(); lyr.textContent = ''; cur = next = null; },
    destroy() { seq.cancel(); },
  };
}
