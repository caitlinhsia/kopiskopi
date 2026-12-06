// Rubber Stamps: a stamp thumps each word onto an official-looking page,
// with uneven ink. The page fills up row by row and then gets whisked
// away for a fresh one. Chorus: the whole line slammed down at once in a
// big red box. Instrumentals: a round date stamp.
import { el, css, anim, sleep, rand, pick, chance, sequencer, clamp } from './lib.js';

css('stamps', `
.sc-stamps { background: radial-gradient(ellipse at 50% 40%, #2f4a3a, #142019 80%); display: grid; place-items: center; overflow: hidden; }
.sc-stamps .page { position: relative; width: min(90vw, 140vh); height: min(84vh, 64vw); padding: 5% 6%; display: flex; flex-direction: column; gap: 4%;
  box-shadow: 0 30px 60px rgba(0,0,0,.55); transform: rotate(.6deg); overflow: hidden; }
.sc-stamps .page.passport { background: repeating-radial-gradient(circle at 30% 120%, rgba(80,120,200,.08) 0 2px, transparent 2px 9px), linear-gradient(#f3eefc, #e7f1fb); }
.sc-stamps .page.manila { background: linear-gradient(#e6cf9a, #d9bd80); }
.sc-stamps .page.letter { background: #f6f1e6; }
.sc-stamps .page .hdr { font: 500 min(1.6vw, 2.4vh) 'DM Mono', monospace; letter-spacing: .25em; text-transform: uppercase; color: rgba(0,0,0,.45); border-bottom: 1px solid rgba(0,0,0,.2); padding-bottom: 1.5%; display: flex; justify-content: space-between; }
.sc-stamps .row { display: flex; flex-wrap: wrap; gap: .3em .55em; align-items: center; font-size: var(--fs, 40px); }
.sc-stamps .w { display: inline-block; font: 400 1em/1 'Special Elite', monospace; text-transform: uppercase; color: var(--ink); padding: .12em .25em; opacity: 0;
  -webkit-mask-image: radial-gradient(circle, transparent .6px, #000 1.4px), radial-gradient(circle, transparent .8px, #000 1.6px);
  -webkit-mask-size: 6px 7px, 11px 9px; -webkit-mask-position: 0 0, 3px 4px; -webkit-mask-composite: source-in; mask-composite: intersect; }
.sc-stamps .w.box { border: .1em solid var(--ink); outline: .05em solid var(--ink); outline-offset: .08em; }
.sc-stamps .w.heavy { font-family: 'Archivo Black', sans-serif; letter-spacing: .04em; }
.sc-stamps .big { align-self: center; font: 400 calc(var(--fs) * 1.6)/1 'Archivo Black', sans-serif; text-transform: uppercase; color: #c4262b; text-align: center;
  border: .12em solid #c4262b; outline: .05em solid #c4262b; outline-offset: .1em; padding: .2em .4em; opacity: 0; max-width: 92%; }
.sc-stamps .round { position: absolute; width: 22%; aspect-ratio: 1; border-radius: 50%; border: 4px double #3b3bb3; color: #3b3bb3; display: grid; place-items: center; text-align: center;
  font: 400 min(1.6vw, 2.4vh)/1.3 'Special Elite'; opacity: 0; }
.sc-stamps .stamp { position: absolute; left: 0; top: 0; z-index: 5; pointer-events: none; width: 120px; transform-origin: 50% 100%; }
.sc-stamps .stamp .knob { width: min(46%, 64px); aspect-ratio: 1; margin: 0 auto; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #d49a5a, #7a4a1c); box-shadow: 0 4px 6px rgba(0,0,0,.4); }
.sc-stamps .stamp .neck { width: 18%; height: 40px; margin: -6px auto 0; background: linear-gradient(90deg, #6b3f17, #b67a3c, #6b3f17); }
.sc-stamps .stamp .base { height: 30px; border-radius: 4px; background: linear-gradient(#b67a3c, #7a4a1c 70%, #222 70%); box-shadow: 0 12px 16px rgba(0,0,0,.45); }
`);

const INKS = ['#c4262b', '#1f3fa8', '#5b2a86', '#1b1b1b', '#0f6b3a'];

export default function stamps(root, ctx) {
  root.classList.add('sc-stamps');
  let page = null;
  const stamp = el('div', 'stamp', root);
  el('div', 'knob', stamp); el('div', 'neck', stamp); el('div', 'base', stamp);
  stamp.style.opacity = 0;
  const seq = sequencer();
  let ink = pick(INKS);

  function newPage(animate) {
    const old = page;
    page = el('div', 'page ' + pick(['passport', 'manila', 'letter']), root);
    const h = el('div', 'hdr', page);
    el('span', null, h, pick(['Department of Lyrics', 'Official Record', 'Form 33⅓-B', 'Customs Declaration', 'Visa · Entry']));
    el('span', null, h, `No. ${Math.floor(rand(10000, 99999))}`);
    page.style.setProperty('--fs', clamp(Math.min(root.clientWidth / 26, root.clientHeight / 14), 18, 52) + 'px');
    if (old) anim(old, [{ transform: 'rotate(.6deg)' }, { transform: `translateX(${pick([-1, 1]) * 120}vw) rotate(${rand(-20, 20)}deg)` }], { duration: 600, easing: 'ease-in' }).finished.then(() => old.remove());
    if (animate) anim(page, [{ transform: 'translateY(110vh) rotate(-8deg)' }, { transform: 'rotate(.6deg)' }], { duration: 600, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
  }

  async function thump(target, ms = 160) {
    const r = target.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const sw = clamp(r.width * 1.05, 70, 260);
    stamp.style.width = sw + 'px';
    const x = r.left - rr.left + r.width / 2 - sw / 2, y = r.top - rr.top + r.height - stamp.offsetHeight + 8;
    stamp.style.opacity = 1;
    await anim(stamp, [{ transform: stamp.style.transform || `translate(${x}px, ${y - 140}px)` }, { transform: `translate(${x}px, ${y - 90}px)` }], { duration: ms, easing: 'ease-out' }).finished.catch(() => {});
    await anim(stamp, [{ transform: `translate(${x}px, ${y - 90}px)` }, { transform: `translate(${x}px, ${y}px) scale(1.04, .94)` }], { duration: 70, easing: 'ease-in' }).finished.catch(() => {});
    target.style.opacity = target.dataset.op || rand(0.75, 0.95);
    anim(page, [{ translate: '0 0' }, { translate: '0 2px' }, { translate: '0 0' }], { duration: 120, fill: 'none' });
    anim(stamp, [{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x}px, ${y - 120}px)` }], { duration: 140, easing: 'ease-out' });
    stamp.style.transform = `translate(${x}px, ${y - 120}px)`;
    await sleep(90);
  }

  async function onLine(line) {
    const alive = seq.next();
    const last = page && [...page.querySelectorAll('.row, .big')].pop();
    const full = last && last.offsetTop + last.offsetHeight > page.clientHeight * (line.isChorus ? 0.5 : 0.66);
    if (!page || full) { const had = !!page; newPage(had); await sleep(had ? 300 : 0); }
    if (!alive()) return;
    if (line.isGap) {
      const r = el('div', 'round', page, `★ INTERMISSION ★\n${new Date().toLocaleDateString()}`);
      r.style.whiteSpace = 'pre';
      Object.assign(r.style, { right: rand(5, 30) + '%', bottom: rand(5, 30) + '%', transform: `rotate(${rand(-30, 30)}deg)` });
      await thump(r, 250);
      setTimeout(() => (stamp.style.opacity = 0), 250);
      return;
    }
    if (line.isChorus) {
      const b = el('div', 'big', page, line.text);
      b.style.transform = `rotate(${rand(-7, 7)}deg)`;
      b.dataset.op = 0.88;
      await thump(b, 220);
      setTimeout(() => (stamp.style.opacity = 0), 250);
      anim(page, [{ transform: 'rotate(.6deg) scale(1)' }, { transform: 'rotate(.6deg) scale(1.015)' }, { transform: 'rotate(.6deg) scale(1)' }], 250);
      return;
    }
    if (chance(0.3)) ink = pick(INKS);
    const row = el('div', 'row', page);
    const words = line.words.map((t) => {
      const w = el('span', 'w' + (chance(0.15) ? ' box' : '') + (chance(0.25) ? ' heavy' : ''), row, t);
      w.style.setProperty('--ink', ink);
      w.style.transform = `rotate(${rand(-4, 4)}deg) translateY(${rand(-3, 3)}px)`;
      return w;
    });
    rowWords = words;
    stampQueue();
  }

  // Each word gets stamped when it's sung. If words come faster than the
  // stamp can move, the extra ones are pressed by hand (no travel).
  let rowWords = [], wantWord = -1, doneWord = -1, busy = false;
  async function stampQueue() {
    if (busy) return;
    busy = true;
    while (doneWord < wantWord && doneWord + 1 < rowWords.length) {
      const backlog = wantWord - doneWord;
      const w = rowWords[++doneWord];
      if (backlog > 1) { w.style.opacity = rand(0.75, 0.95); anim(w, [{ transform: w.style.transform + ' scale(1.3)' }, { transform: w.style.transform }], { duration: 120, fill: 'none' }); continue; }
      await thump(w, Math.min(150, (ctx.beat?.period || 500) * 0.3));
    }
    busy = false;
  }

  return {
    meta: 'light',
    onTrack() { newPage(false); },
    onLine(l) { rowWords = []; wantWord = -1; doneWord = -1; return onLine(l); },
    onWord({ index }) { wantWord = index; stampQueue(); },
    destroy() { seq.cancel(); },
  };
}
