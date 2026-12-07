// Typewriter: the matching key goes down, a typebar flicks up to the paper,
// the carriage shifts left, ink lands unevenly. End of row: ding, carriage
// return, line feed. Chorus lines use the red half of the ribbon; the
// occasional typo gets struck out with x's.
import { el, css, anim, sleep, rand, chance, sequencer, clamp, fontReady, measure } from './lib.js';

css('typewriter', `
.sc-typewriter { background: radial-gradient(ellipse at 50% 30%, #3b3530, #15120f 75%); overflow: hidden; }
.sc-typewriter .carriage { position: absolute; left: 0; top: 0; height: 100%; will-change: transform; }
.sc-typewriter .paper { position: absolute; bottom: 41%; left: 0; background: #f7f3ea; padding: 6vh var(--pad) 1.5vh;
  box-shadow: 0 0 40px rgba(0,0,0,.4); background-image: linear-gradient(90deg, rgba(0,0,0,.03), transparent 10%, transparent 90%, rgba(0,0,0,.04)); }
.sc-typewriter .row { height: calc(var(--fs) * 1.45); white-space: pre; font: 700 var(--fs)/1.45 'Courier Prime', monospace; color: #1c1a1a; position: relative; }
.sc-typewriter .ch { display: inline-block; width: var(--cw); text-align: center; position: relative; }
.sc-typewriter .ch.red { color: #b3201c; }
.sc-typewriter .ch .x { position: absolute; left: 0; right: 0; top: 0; color: #1c1a1a; }
.sc-typewriter .hdr { font: 700 var(--fs)/1.45 'Courier Prime', monospace; text-decoration: underline; margin-bottom: calc(var(--fs) * 1.45); color: #6b6258; white-space: pre; }
.sc-typewriter .roller { position: absolute; bottom: calc(41% - 5.5vh); height: 6vh; left: -6vh; border-radius: 3vh;
  background: linear-gradient(#444, #0b0b0b 40%, #222 70%, #555); box-shadow: 0 8px 20px rgba(0,0,0,.6); }
.sc-typewriter .roller::before, .sc-typewriter .roller::after { content: ''; position: absolute; top: -1.5vh; width: 4vh; height: 9vh; border-radius: 1vh;
  background: linear-gradient(90deg, #222, #666, #222); }
.sc-typewriter .roller::before { left: -3vh; } .sc-typewriter .roller::after { right: -3vh; }
.sc-typewriter .body { position: absolute; left: 50%; bottom: -6vh; width: min(120vh, 110vw); height: 42vh; transform: translateX(-50%);
  background: linear-gradient(#2a2a2c, #111 60%); border-radius: 6vh 6vh 0 0; box-shadow: inset 0 3px 0 rgba(255,255,255,.12), 0 -10px 40px rgba(0,0,0,.6); }
.sc-typewriter .basket { position: absolute; left: 50%; top: -3vh; width: 40%; height: 8vh; transform: translateX(-50%); border-radius: 50% 50% 0 0 / 100% 100% 0 0;
  background: repeating-conic-gradient(from 270deg at 50% 100%, #777 0 1deg, #222 1deg 4deg); clip-path: ellipse(50% 100% at 50% 100%); opacity: .8; }
.sc-typewriter .keys { position: absolute; left: 7%; right: 7%; top: 9vh; display: flex; flex-direction: column; gap: 1.6vh; align-items: center; }
.sc-typewriter .krow { display: flex; gap: 1.2vh; }
.sc-typewriter .key { width: 5.4vh; height: 5.4vh; border-radius: 50%; background: radial-gradient(circle at 50% 35%, #fbf6ea, #cfc7b4 70%);
  box-shadow: 0 0 0 .5vh #444, 0 .9vh 0 #000; display: grid; place-items: center; font: 700 2.2vh 'Courier Prime', monospace; color: #1c1a1a;
  transition: transform .06s, box-shadow .06s; }
.sc-typewriter .key.down { transform: translateY(.7vh); box-shadow: 0 0 0 .5vh #444, 0 .2vh 0 #000; }
.sc-typewriter .space { width: 40vh; height: 3.6vh; border-radius: 2vh; background: linear-gradient(#e7e0d0, #b9b09c); box-shadow: 0 0 0 .5vh #444, 0 .9vh 0 #000; transition: transform .06s; }
.sc-typewriter .space.down { transform: translateY(.7vh); }
.sc-typewriter .bar { position: absolute; left: 50%; bottom: 41%; width: .6vh; height: 16vh; background: linear-gradient(#bbb, #555); transform-origin: 50% 100%;
  margin-left: -.3vh; margin-bottom: -16vh; opacity: 0; border-radius: .3vh; }
.sc-typewriter .ding { position: absolute; font: 400 4vh 'Caveat', cursive; color: #f7e28a; pointer-events: none; }
.sc-typewriter .strike { position: absolute; left: 50%; bottom: calc(41% - .6vh); width: 2px; height: 1vh; background: #e33; opacity: .5; }
`);

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM,.'];
const MAX_COLS = 22;

export default function typewriter(root, ctx) {
  root.classList.add('sc-typewriter');
  const carriage = el('div', 'carriage', root);
  const paper = el('div', 'paper', carriage);
  const roller = el('div', 'roller', carriage);
  const body = el('div', 'body', root);
  el('div', 'basket', body);
  const strikeEl = el('div', 'strike', root);
  const keysWrap = el('div', 'keys', body);
  const keyEls = {};
  ROWS.forEach((r) => { const row = el('div', 'krow', keysWrap); for (const c of r) keyEls[c] = el('div', 'key', row, c); });
  const space = el('div', 'space', keysWrap);
  const bar = el('div', 'bar', root);

  const seq = sequencer();
  let fs = 24, cw = 14, col = 0, rowEl = null;

  let px = 0;
  function layout() {
    const W = root.clientWidth || window.innerWidth, H = root.clientHeight || window.innerHeight;
    fs = clamp(Math.min((W * 0.9) / ((MAX_COLS + 6) * 0.6), H * 0.072), 14, 64);
    root.style.setProperty('--fs', fs + 'px');
    cw = measure('M', `700 ${fs}px 'Courier Prime'`);
    root.style.setProperty('--cw', cw + 'px');
    root.style.setProperty('--pad', cw * 3 + 'px');
    const w = MAX_COLS * cw + cw * 6;
    paper.style.width = w + 'px';
    roller.style.width = w + H * 0.12 + 'px';
    place(false);
  }
  // the carriage shifts left as it types, but never carries the page off
  // screen: once it hits the edge, the type head moves along instead
  function place(animate = true, dur = 70) {
    const W = root.clientWidth || window.innerWidth;
    const w = MAX_COLS * cw + cw * 6, m = Math.max(8, W * 0.03);
    const head = cw * 3 + col * cw + cw / 2;
    let x = W / 2 - head;
    x = clamp(x, Math.min(W - m - w, m), m);
    px = x + head;
    strikeEl.style.left = px + 'px';
    bar.style.left = px + 'px';
    if (animate) anim(carriage, [{ transform: carriage.style.transform || 'none' }, { transform: `translateX(${x}px)` }], { duration: dur, easing: 'ease-out' });
    carriage.style.transform = `translateX(${x}px)`;
  }
  function newRow() {
    rowEl = el('div', 'row', paper);
    anim(paper, [{ transform: `translateY(${fs * 1.45}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out', fill: 'none' });
    while (paper.querySelectorAll('.row').length > 14) paper.querySelector('.row').remove();
  }
  function press(ch) {
    const k = ch === ' ' ? space : keyEls[ch.toUpperCase()];
    if (!k) return;
    k.classList.add('down');
    setTimeout(() => k.classList.remove('down'), 70);
  }
  function strike(ch, red) {
    press(ch);
    const c = el('span', 'ch' + (red ? ' red' : ''), rowEl, ch === ' ' ? ' ' : ch);
    if (ch !== ' ') {
      c.style.opacity = rand(0.72, 1);
      c.style.transform = `translateY(${rand(-1, 1)}px) rotate(${rand(-2.5, 2.5)}deg)`;
      const idx = ch.toUpperCase().charCodeAt(0) % 26;
      anim(bar, [{ opacity: 1, transform: `rotate(${-70 + idx * 5.4}deg) scaleY(.6)` }, { opacity: 1, transform: 'rotate(0) scaleY(1)', offset: 0.5 }, { opacity: 0, transform: `rotate(${-70 + idx * 5.4}deg) scaleY(.6)` }], { duration: 110 });
      anim(paper, [{ transform: 'translateY(0)' }, { transform: 'translateY(1px)' }, { transform: 'translateY(0)' }], { duration: 60, fill: 'none' });
    }
    col++;
    place();
    return c;
  }
  async function carriageReturn() {
    const d = el('div', 'ding', root, 'ding!');
    Object.assign(d.style, { left: Math.min(px + cw * 2, (root.clientWidth || window.innerWidth) - cw * 4) + 'px', bottom: '62%' });
    anim(d, [{ transform: 'translateY(0) rotate(-8deg)', opacity: 1 }, { transform: 'translateY(-30px) rotate(6deg)', opacity: 0 }], 700).finished.then(() => d.remove());
    col = 0;
    place(true, 240);
    await sleep(120);
    newRow();
  }
  function wrapCols(text) {
    const rows = [];
    let row = '';
    for (const w of text.split(' ')) {
      if ((row + ' ' + w).trim().length > MAX_COLS && row) { rows.push(row); row = w; } else row = (row + ' ' + w).trim();
    }
    if (row) rows.push(row);
    return rows;
  }

  async function onLine(line) {
    const alive = seq.next();
    await fontReady("'Courier Prime'", 700);
    if (col > 0) await carriageReturn();
    if (!alive()) return;
    if (line.isGap) {
      for (const ch of '      ~  ~  ~') { if (!alive()) return; strike(ch, false); await sleep(90); }
      return;
    }
    const rows = wrapCols(line.text);
    const chars = rows.join('').length + rows.length;
    const delay = clamp((line.duration * 0.5) / chars, 18, 120);
    const typoRow = !line.isChorus && line.duration > 3000 && line.text.length > 12 && chance(0.18) ? Math.floor(rand(0, rows.length)) : -1;
    for (let r = 0; r < rows.length; r++) {
      if (r > 0) { await carriageReturn(); if (!alive()) return; }
      let text = rows[r];
      if (r === typoRow) {
        const words = text.split(' ');
        const wi = Math.floor(rand(0, words.length));
        const bad = words[wi].split('').reverse().join('');
        if (bad !== words[wi] && col + text.length + bad.length + 1 <= MAX_COLS) {
          // type the botched word, back up, x it out, then carry on
          const before = words.slice(0, wi).join(' ') + (wi ? ' ' : '');
          for (const ch of before) { if (!alive()) return; strike(ch, false); await sleep(delay * rand(0.6, 1.4)); }
          const cells = [];
          for (const ch of bad) { if (!alive()) return; cells.push(strike(ch, false)); await sleep(delay * rand(0.6, 1.4)); }
          await sleep(250);
          col -= bad.length; place(true, 150); await sleep(180);
          for (const c of cells) { if (!alive()) return; press('x'); el('span', 'x', c, 'x'); col++; place(); await sleep(delay * 0.8); }
          strike(' ', false);
          text = words.slice(wi).join(' ');
        }
      }
      for (const ch of text) {
        if (!alive()) return;
        strike(ch, line.isChorus);
        await sleep(delay * rand(0.55, 1.45) * (ch === ' ' ? 1.3 : 1));
      }
    }
  }

  const ro = new ResizeObserver(() => layout());
  ro.observe(root);
  fontReady("'Courier Prime'", 700).then(layout);
  layout();
  newRow();

  return {
    meta: 'light',
    onTrack(track) {
      paper.innerHTML = '';
      el('div', 'hdr', paper, `${track.name} / ${track.artists}`.slice(0, MAX_COLS + 4));
      col = 0;
      newRow();
      place(false);
    },
    onLine,
    onReset() { col = 0; place(false); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
