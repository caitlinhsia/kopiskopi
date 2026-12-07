// Departure Board: each line clatters onto a station board, every flap
// spinning through the alphabet before it lands. The chorus flips a
// "NOW BOARDING" row amber; instrumental gaps show "DELAYED".
import { el, css, anim, rand, pick, sequencer, clamp } from './lib.js';

css('splitflap', `
.sc-splitflap { background: radial-gradient(ellipse at 50% 20%, #2b2f36, #121418 70%); display: grid; place-items: center; }
.sc-splitflap .board { position: relative; padding: 2.2vmin 2.4vmin 2.6vmin; background: #17191d; border-radius: 1.2vmin;
  box-shadow: 0 0 0 .6vmin #2c3036, 0 3vmin 6vmin -2vmin rgba(0,0,0,.8); }
.sc-splitflap .head { display: flex; justify-content: space-between; align-items: center; margin: 0 .4vmin 1.6vmin; color: #f4c542;
  font: 700 calc(var(--cell) * .42) 'Archivo Black', sans-serif; letter-spacing: .12em; }
.sc-splitflap .head .clock { font-family: 'DM Mono', monospace; font-weight: 500; color: #f2f2f0; letter-spacing: .05em; }
.sc-splitflap .grid { display: grid; grid-template-columns: repeat(var(--cols), var(--cell)); gap: calc(var(--cell) * .08); }
.sc-splitflap .cell { position: relative; height: calc(var(--cell) * 1.36); background: #222429; border-radius: calc(var(--cell) * .08); overflow: hidden;
  color: #f2f2f0; font: 500 calc(var(--cell) * .95)/calc(var(--cell) * 1.36) 'DM Mono', monospace; text-align: center; perspective: 300px; }
.sc-splitflap .cell::after { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #0e0f11; }
.sc-splitflap .cell .flap { position: absolute; left: 0; right: 0; top: 0; height: 50%; background: #2a2c32; transform-origin: 50% 100%; backface-visibility: hidden; border-radius: inherit; }
.sc-splitflap .row.amber .cell { color: #ffb21e; }
.sc-splitflap .state { display: flex; gap: calc(var(--cell) * .4); align-items: center; margin: 1.6vmin .4vmin 0; color: #8b9099;
  font: 500 calc(var(--cell) * .36) 'DM Mono', monospace; letter-spacing: .14em; text-transform: uppercase; }
.sc-splitflap .lamp { width: calc(var(--cell) * .3); height: calc(var(--cell) * .3); border-radius: 50%; background: #3a2c10; }
.sc-splitflap .lamp.on { background: #ffb21e; box-shadow: 0 0 calc(var(--cell) * .3) #ffb21e; }
`);

const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?\'-&';

export default function splitflap(root, ctx) {
  root.classList.add('sc-splitflap');
  const board = el('div', 'board', root);
  const head = el('div', 'head', board);
  el('span', '', head, 'DEPARTURES');
  const clock = el('span', 'clock', head, '00:00');
  const grid = el('div', 'grid', board);
  const status = el('div', 'state', board);
  const lamp = el('div', 'lamp', status);
  const statusTxt = el('span', '', status, 'On time');
  const seq = sequencer();
  let cols = 16, rows = 4, cells = [];

  function build() {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    cols = tall ? 10 : W < 1000 ? 16 : 20;
    rows = tall ? 7 : 4;
    const cell = Math.floor(Math.min((W * 0.88) / (cols * 1.08), (H * 0.62) / (rows * 1.44)));
    board.style.setProperty('--cell', cell + 'px');
    board.style.setProperty('--cols', cols);
    grid.textContent = '';
    cells = [];
    for (let r = 0; r < rows; r++) {
      const row = el('div', 'row', grid);
      row.style.display = 'contents';
      for (let c = 0; c < cols; c++) {
        const e = el('div', 'cell', row, ' ');
        cells.push({ e, row, ch: ' ', timer: null });
      }
    }
  }
  build();

  function layout(text) {
    const words = text.toUpperCase().replace(/[^A-Z0-9.,!?'&\- ]/g, '').split(/\s+/).filter(Boolean);
    const lines = [''];
    for (const w of words) {
      const cur = lines[lines.length - 1];
      if (!cur.length) lines[lines.length - 1] = w.slice(0, cols);
      else if (cur.length + 1 + w.length <= cols) lines[lines.length - 1] = cur + ' ' + w;
      else if (lines.length < rows) lines.push(w.slice(0, cols));
      else break;
    }
    // centre the block vertically and each row horizontally
    const top = Math.floor((rows - lines.length) / 2);
    const out = Array(rows * cols).fill(' ');
    lines.forEach((l, i) => {
      const left = Math.floor((cols - l.length) / 2);
      [...l].forEach((ch, j) => (out[(top + i) * cols + left + j] = ch));
    });
    return out;
  }

  function flipTo(cell, target, delay, alive) {
    clearTimeout(cell.timer);
    if (cell.ch === target) return;
    let i = CHARS.indexOf(cell.ch);
    const goal = CHARS.indexOf(target);
    const step = () => {
      if (!alive()) return;
      i = (i + 1) % CHARS.length;
      if (Math.abs(i - goal) > 12 && Math.random() < 0.5) i = (i + 3) % CHARS.length; // spin a bit faster on long trips
      cell.ch = CHARS[i] || ' ';
      cell.e.firstChild ? (cell.e.firstChild.nodeValue = cell.ch) : (cell.e.textContent = cell.ch);
      const f = el('div', 'flap', cell.e);
      f.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }], { duration: 55, easing: 'ease-in' }).finished.then(() => f.remove());
      if (CHARS[i] !== target) cell.timer = setTimeout(step, 38 + rand(0, 14));
    };
    cell.timer = setTimeout(step, delay);
  }

  function show(text, amber, alive, spread = 600) {
    const target = layout(text);
    cells.forEach((c, k) => {
      const col = k % cols;
      flipTo(c, target[k], (col / cols) * spread + rand(0, 120), alive);
    });
    grid.querySelectorAll('.row').forEach((r) => r.classList.toggle('amber', amber));
  }

  return {
    meta: 'light',
    onLine(line) {
      const alive = seq.next();
      if (line.isGap) {
        show(pick(['DELAYED', 'PLEASE STAND BY', 'NEXT TRAIN SOON', '* * *']), true, alive, 300);
        statusTxt.textContent = 'Delayed';
        return;
      }
      show(line.text, line.isChorus, alive, clamp(line.duration * 0.25, 300, 900));
      statusTxt.textContent = line.isChorus ? (line.repeat ? `Now boarding again (${line.repeat + 1})` : 'Now boarding') : line.isLast ? 'Final call' : 'On time';
    },
    onBeat(b) {
      lamp.classList.toggle('on', b.bar === 0 || b.level > 0.85);
      if (b.bar === 0) anim(lamp, [{ scale: 1.4 }, { scale: 1 }], 220);
    },
    onTick({ pos }) {
      const s = Math.max(0, Math.floor(pos / 1000));
      clock.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    },
    onTrack() { const alive = seq.next(); show(ctx.track?.name || '', false, alive, 400); },
    destroy() { seq.cancel(); cells.forEach((c) => clearTimeout(c.timer)); },
  };
}
