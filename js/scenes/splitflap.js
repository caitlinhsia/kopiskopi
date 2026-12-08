// Departure Board: a big old station concourse at night. Iron-and-glass
// roof, a station clock on its bracket, travellers crossing in the blur of
// the foreground, and hanging from the girders the departures board. Each
// line clatters onto the big flaps, every flap falling through the
// alphabet in two halves before it lands; words wait dim until they're
// sung. Earlier lines drop into the timetable rows below with a time, a
// platform and a remark that flips over (BOARDING, DEPARTED, DELAYED).
// The chorus turns the flaps amber and "NOW BOARDING" lamps flash; gaps
// show DELAYED.
import { el, css, anim, rand, pick, chance, sequencer, clamp, useFonts, canvas } from './lib.js';

const FLAP = "'Oswald', 'Archivo Black', sans-serif";
const MONO = "'DM Mono', ui-monospace, monospace";
const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?\'-&';
const REMARKS = ['ON TIME', 'BOARDING', 'DEPARTED', 'DELAYED', 'GATE CLOSED', 'LAST CALL'];

css('splitflap', `
.sc-splitflap { background: #0d0b0a; overflow: hidden; }
.sc-splitflap .hall { position: absolute; inset: -3%; transform-origin: 50% 40%; will-change: transform; }
.sc-splitflap .sky { position: absolute; inset: 0; background: radial-gradient(ellipse 70% 55% at 50% 0%, #2a2a3a, #141218 60%, #0a0908); }
.sc-splitflap svg.roof { position: absolute; left: -5%; top: -6%; width: 110%; height: 80%; }
.sc-splitflap svg.roof .rib { fill: none; stroke: #2c2a2c; stroke-width: 7; }
.sc-splitflap svg.roof .thin { fill: none; stroke: #232123; stroke-width: 2.5; }
.sc-splitflap svg.roof .pane { fill: rgba(140,160,210,.07); }
.sc-splitflap .rays { position: absolute; inset: 0; mix-blend-mode: screen; pointer-events: none;
  background: conic-gradient(from 160deg at 50% -10%, transparent 0deg, rgba(255,220,160,.06) 8deg, transparent 14deg, rgba(255,220,160,.05) 22deg, transparent 30deg, rgba(255,220,160,.07) 40deg, transparent 48deg); }
.sc-splitflap .floor { position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: linear-gradient(#2a2420, #15110e); }
.sc-splitflap .floor::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 1px, transparent 1px 9%); transform: perspective(300px) rotateX(55deg); transform-origin: top; }
.sc-splitflap .floor::after { content: ''; position: absolute; left: 20%; right: 20%; top: 0; height: 60%; background: radial-gradient(ellipse at 50% 0, rgba(255,200,120,.16), transparent 70%); }
.sc-splitflap .rig { position: absolute; left: 50%; top: 46%; translate: -50% -50%; }
.sc-splitflap .rod { position: absolute; bottom: 100%; width: calc(var(--cell) * .14); height: 60vh; background: linear-gradient(90deg, #1b1a1b, #3a383a, #1b1a1b); }
.sc-splitflap .board { position: relative; padding: calc(var(--cell) * .45) calc(var(--cell) * .5) calc(var(--cell) * .5); background: linear-gradient(#1d1f23, #131418); border-radius: calc(var(--cell) * .12);
  box-shadow: 0 0 0 calc(var(--cell) * .1) #2e3238, 0 0 0 calc(var(--cell) * .14) #0b0c0e, 0 calc(var(--cell) * .6) calc(var(--cell) * 1.4) rgba(0,0,0,.75), 0 calc(var(--cell) * -.2) calc(var(--cell) * 2) rgba(255,210,150,.06); }
.sc-splitflap .board::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(170deg, rgba(255,255,255,.05), transparent 35%); pointer-events: none; }
.sc-splitflap .head { display: grid; grid-template-columns: auto 1fr auto; gap: calc(var(--cell) * .4); align-items: center; margin: 0 .1em calc(var(--cell) * .3); color: #f4c542;
  font: 600 calc(var(--cell) * .42) ${FLAP}; letter-spacing: .14em; }
.sc-splitflap .head svg { width: calc(var(--cell) * .55); height: calc(var(--cell) * .55); fill: none; stroke: #f4c542; stroke-width: 2; }
.sc-splitflap .head .clock { font: 500 calc(var(--cell) * .42) ${MONO}; color: #f2f2f0; letter-spacing: .05em; }
.sc-splitflap .grid { display: grid; grid-template-columns: repeat(var(--cols), var(--cell)); gap: calc(var(--cell) * .08); }
.sc-splitflap .cell { position: relative; height: calc(var(--cell) * 1.36); border-radius: calc(var(--cell) * .08); overflow: hidden; perspective: calc(var(--cell) * 6);
  background: linear-gradient(#26282d 0 49%, #1f2125 51%); color: #6f737b; font: 500 calc(var(--cell) * 1.02)/calc(var(--cell) * 1.36) ${FLAP}; text-align: center; transition: color .2s;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 1px 1px rgba(0,0,0,.6); }
.sc-splitflap .cell.sung { color: #f6f5ef; }
.sc-splitflap .amber .cell.sung { color: #ffb21e; text-shadow: 0 0 .25em rgba(255,170,30,.35); }
.sc-splitflap .cell::after { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #0b0c0e; z-index: 3; }
.sc-splitflap .cell .half { position: absolute; left: 0; right: 0; height: 50%; overflow: hidden; backface-visibility: hidden; z-index: 2; color: inherit; }
.sc-splitflap .cell .half span { position: absolute; left: 0; right: 0; height: 200%; }
.sc-splitflap .cell .half.t { top: 0; background: #26282d; transform-origin: 50% 100%; }
.sc-splitflap .cell .half.t span { top: 0; }
.sc-splitflap .cell .half.b { bottom: 0; background: #1f2125; transform-origin: 50% 0; }
.sc-splitflap .cell .half.b span { bottom: 0; }
.sc-splitflap .times { margin-top: calc(var(--cell) * .35); border-top: 1px solid rgba(255,255,255,.08); }
.sc-splitflap .trow { display: grid; grid-template-columns: 4.5em 1fr 3em 7.5em; gap: .8em; align-items: center; padding: .38em .2em; border-bottom: 1px solid rgba(255,255,255,.05);
  font: 500 calc(var(--cell) * .36) ${MONO}; color: #c9ccd2; letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; }
.sc-splitflap .trow .dest { overflow: hidden; text-overflow: ellipsis; color: #f2f2f0; }
.sc-splitflap .trow .plat { text-align: center; background: #26282d; border-radius: .2em; color: #f4c542; }
.sc-splitflap .trow .rem { text-align: right; color: #8b9099; }
.sc-splitflap .trow .rem.hot { color: #ffb21e; }
.sc-splitflap .state { display: flex; gap: calc(var(--cell) * .4); align-items: center; margin-top: calc(var(--cell) * .35); color: #8b9099;
  font: 500 calc(var(--cell) * .34) ${MONO}; letter-spacing: .14em; text-transform: uppercase; }
.sc-splitflap .lamp { width: calc(var(--cell) * .3); height: calc(var(--cell) * .3); border-radius: 50%; background: #3a2c10; }
.sc-splitflap .lamp.on { background: #ffb21e; box-shadow: 0 0 calc(var(--cell) * .3) #ffb21e; }
.sc-splitflap .sclock { position: absolute; width: var(--ck); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #fbf6e8 0 62%, #e8dfc8 70%); box-shadow: 0 0 0 calc(var(--ck) * .06) #2b2a2b, 0 0 0 calc(var(--ck) * .08) #111, 0 calc(var(--ck) * .08) calc(var(--ck) * .2) rgba(0,0,0,.6), 0 0 calc(var(--ck) * .5) rgba(255,230,180,.25); }
.sc-splitflap .sclock::before { content: ''; position: absolute; left: 50%; bottom: 100%; width: calc(var(--ck) * .05); height: 40vh; translate: -50% 0; background: #222; }
.sc-splitflap .sclock i { position: absolute; left: 50%; top: 50%; transform-origin: 50% 100%; background: #1a1a1a; border-radius: 2px; }
.sc-splitflap .sclock i.h { width: 6%; height: 26%; margin: -26% 0 0 -3%; }
.sc-splitflap .sclock i.m { width: 4%; height: 38%; margin: -38% 0 0 -2%; }
.sc-splitflap .sclock i.s { width: 1.5%; height: 40%; margin: -40% 0 0 -.75%; background: #c1272d; }
.sc-splitflap .sclock b { position: absolute; left: 50%; top: 2%; width: 2.4%; height: 9%; margin-left: -1.2%; background: #222; transform-origin: 50% calc(var(--ck) * .48); }
.sc-splitflap canvas.crowd { position: absolute; inset: 0; pointer-events: none; }
`);

const TRAIN = '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r=".6"/><circle cx="15" cy="14" r=".6"/></svg>';

export default function splitflap(root, ctx) {
  root.classList.add('sc-splitflap');
  const hall = el('div', 'hall', root);
  el('div', 'sky', hall);
  const roof = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  roof.setAttribute('class', 'roof');
  roof.setAttribute('viewBox', '0 0 1000 600');
  roof.setAttribute('preserveAspectRatio', 'none');
  let ribs = '';
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); ribs += `<line class="thin" x1="500" y1="600" x2="${500 - Math.cos(a) * 560}" y2="${600 - Math.sin(a) * 600}"/>`; }
  roof.innerHTML = `<path class="pane" d="M-60 600 A 560 600 0 0 1 1060 600 Z"/>${ribs}
    <path class="rib" d="M-60 600 A 560 600 0 0 1 1060 600"/><path class="rib" d="M80 600 A 420 450 0 0 1 920 600"/><path class="thin" d="M220 600 A 280 300 0 0 1 780 600"/>`;
  hall.appendChild(roof);
  el('div', 'rays', hall);
  el('div', 'floor', hall);
  const sclock = el('div', 'sclock', hall);
  for (let i = 0; i < 12; i++) el('b', '', sclock).style.rotate = i * 30 + 'deg';
  const hh = el('i', 'h', sclock), mm = el('i', 'm', sclock), ss = el('i', 's', sclock);
  const rig = el('div', 'rig', hall);
  const rods = [el('div', 'rod', rig), el('div', 'rod', rig)];
  const board = el('div', 'board', rig);
  const head = el('div', 'head', board);
  head.innerHTML = TRAIN;
  el('span', '', head, 'DEPARTURES');
  const clock = el('span', 'clock', head, '00:00');
  const grid = el('div', 'grid', board);
  const times = el('div', 'times', board);
  const status = el('div', 'state', board);
  const lamp = el('div', 'lamp', status);
  const statusTxt = el('span', '', status, 'On time');
  const crowd = canvas(root, 'crowd');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cols = 16, rows = 3, nTimes = 3, cells = [], wordCells = [], camT = 0, push = 0, pushTo = 0, plat = Math.floor(rand(1, 9));
  const history = [];
  let flipClock = 0;
  const active = new Set();
  const people = Array.from({ length: 6 }, () => mkPerson(rand(-0.2, 1.2)));
  function mkPerson(x) { const dir = chance(0.5) ? 1 : -1; return { x, dir, v: rand(0.03, 0.07), s: rand(0.75, 1.3), ph: rand(6), bag: chance(0.4), shade: Math.floor(rand(4, 14)) }; }
  useFonts('Oswald:wght@500;600').then(() => build());

  function build() {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    cols = tall ? 10 : W < 1000 ? 15 : 18;
    rows = tall ? 5 : 3;
    nTimes = tall ? 2 : 3;
    const cell = Math.floor(Math.min((W * (tall ? 0.84 : 0.64)) / (cols * 1.08), (H * (tall ? 0.42 : 0.4)) / (rows * 1.44)));
    rig.style.setProperty('--cell', cell + 'px');
    rig.style.setProperty('--cols', cols);
    rig.style.top = tall ? '50%' : '50%';
    rods[0].style.left = '12%'; rods[1].style.right = '12%';
    const ck = Math.round(Math.min(W, H) * (tall ? 0.16 : 0.13));
    sclock.style.setProperty('--ck', ck + 'px');
    Object.assign(sclock.style, tall ? { left: '8%', top: '7%' } : { left: '5%', top: '9%' });
    grid.textContent = '';
    cells = [];
    active.clear();
    for (let i = 0; i < rows * cols; i++) cells.push({ e: el('div', 'cell', grid, ' '), ch: ' ' });
    renderTimes();
  }
  build();
  const ro = new ResizeObserver(() => build());
  ro.observe(root);

  function layout(words) {
    const lines = [[]];
    let len = 0;
    words.forEach((w, wi) => {
      w = w.toUpperCase().replace(/[^A-Z0-9.,!?'&\- ]/g, '').slice(0, cols);
      if (!w) return;
      if (len && len + 1 + w.length > cols) { if (lines.length >= rows) return; lines.push([]); len = 0; }
      lines[lines.length - 1].push({ w, wi, at: len ? len + 1 : 0 });
      len += (len ? 1 : 0) + w.length;
    });
    // a board sets destinations flush left, one cell in; short lines sit a row lower
    const top = Math.max(0, Math.floor((rows - lines.length) / 2));
    const out = Array(rows * cols).fill(' ');
    const owner = Array(rows * cols).fill(-1);
    lines.forEach((l, i) => l.forEach(({ w, wi, at }) => [...w].forEach((ch, j) => { const k = (top + i) * cols + Math.min(at + j, cols - 1); out[k] = ch; owner[k] = wi; })));
    return { out, owner };
  }

  function setChar(cell, ch) { cell.ch = ch; cell.e.firstChild ? (cell.e.firstChild.nodeValue = ch) : cell.e.prepend(document.createTextNode(ch)); }

  // Each cell has a little schedule (start, steps) and the engine clock
  // drives it, so a slow frame skips letters instead of landing late.
  function flipTo(cell, target, delay) {
    const goal = Math.max(0, CHARS.indexOf(target));
    if (cell.ch === target) { active.delete(cell); return; }
    // a real drum goes all the way round; ours starts a few letters short so it lands in time
    cell.goal = goal;
    cell.steps = Math.floor(rand(3, 8));
    cell.start = flipClock + delay / 1000;
    cell.k = -1;
    active.add(cell);
  }
  function stepFlaps(dt) {
    flipClock += dt;
    const anims = dt < 0.05 && !still;
    for (const cell of active) {
      const k = Math.floor((flipClock - cell.start) / 0.045);
      if (k < 0 || k === cell.k) continue;
      cell.k = k;
      const i = (cell.goal - cell.steps + Math.min(k, cell.steps) + CHARS.length) % CHARS.length;
      const from = cell.ch, to = CHARS[i] || ' ';
      setChar(cell, to);
      if (anims && from !== to) {
        // the old top half falls away; the new bottom half drops into place
        const t = el('div', 'half t', cell.e); el('span', '', t, from);
        const b = el('div', 'half b', cell.e); el('span', '', b, to);
        t.animate([{ transform: 'rotateX(0deg)', filter: 'brightness(1)' }, { transform: 'rotateX(-90deg)', filter: 'brightness(.5)' }], { duration: 40, easing: 'ease-in', fill: 'forwards' }).finished.then(() => t.remove(), () => t.remove());
        b.animate([{ transform: 'rotateX(90deg)', filter: 'brightness(1.6)' }, { transform: 'rotateX(90deg)', offset: 0.45 }, { transform: 'rotateX(0deg)', filter: 'brightness(1)' }], { duration: 75, easing: 'ease-out' }).finished.then(() => b.remove(), () => b.remove());
      }
      if (k >= cell.steps) active.delete(cell);
    }
  }

  function show(words, amber, alive, spread = 600, sungAll = false) {
    const { out, owner } = layout(words);
    wordCells = [];
    cells.forEach((c, k) => {
      const col = k % cols;
      c.e.classList.toggle('sung', sungAll || owner[k] < 0);
      if (owner[k] >= 0) (wordCells[owner[k]] ||= []).push(c);
      flipTo(c, out[k], (col / cols) * spread + rand(0, 80));
    });
    grid.classList.toggle('amber', amber);
  }

  function renderTimes() {
    times.textContent = '';
    history.slice(-nTimes).reverse().forEach((h, i) => {
      const r = el('div', 'trow', times);
      el('span', '', r, h.time);
      el('span', 'dest', r, h.text);
      el('span', 'plat', r, String(h.plat));
      el('span', 'rem' + (h.rem === 'BOARDING' || h.rem === 'LAST CALL' ? ' hot' : ''), r, h.rem);
      if (i === 0 && h.fresh) { anim(r, [{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-40%)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); h.fresh = false; }
    });
  }
  const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

  return {
    meta: 'light',
    onLine(line) {
      const alive = seq.next();
      const pl = line.prevLine;
      if (pl && !pl.isGap && pl.text) {
        const d = new Date(Date.now() + history.length * 4 * 60000);
        history.push({ time: hhmm(d), text: pl.text, plat: plat, rem: pl.isChorus ? 'BOARDING' : pick(REMARKS), fresh: true });
        plat = (plat % 12) + 1 + (chance(0.3) ? 1 : 0);
        // the remark on the row below flips over
        history.slice(-nTimes, -1).forEach((h) => { if (chance(0.5)) h.rem = h.rem === 'BOARDING' ? 'DEPARTED' : pick(REMARKS); });
        renderTimes();
      }
      if (line.isGap) {
        show([pick(['DELAYED', 'PLEASE STAND BY', 'NEXT TRAIN SOON', 'SEE STAFF'])], true, alive, 300, true);
        statusTxt.textContent = 'Delayed';
        pushTo = 0;
        return;
      }
      show(line.words, line.isChorus, alive, clamp(line.duration * 0.15, 200, 500), !line.wordTimes?.length);
      statusTxt.textContent = line.isChorus ? (line.repeat ? `Now boarding again (${line.repeat + 1})` : `Now boarding, platform ${plat}`) : line.isLast ? 'Final call' : 'On time';
      pushTo = line.isChorus ? 1 : 0;
    },
    onWord({ index }) { for (let i = 0; i <= index; i++) wordCells[i]?.forEach((c) => c.e.classList.add('sung')); },
    onBeat(b) {
      lamp.classList.toggle('on', b.bar === 0 || b.level > 0.85);
      if (b.bar === 0) anim(lamp, [{ scale: 1.4 }, { scale: 1 }], 220);
    },
    onTick({ pos, dt }) {
      if (dt) stepFlaps(dt);
      const s = Math.max(0, Math.floor(pos / 1000));
      clock.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
      const now = new Date();
      const sec = now.getSeconds() + now.getMilliseconds() / 1000;
      ss.style.rotate = sec * 6 + 'deg';
      mm.style.rotate = (now.getMinutes() + sec / 60) * 6 + 'deg';
      hh.style.rotate = ((now.getHours() % 12) + now.getMinutes() / 60) * 30 + 'deg';
      if (!dt) return;
      camT += dt;
      push += (pushTo - push) * Math.min(1, dt);
      if (!still) hall.style.transform = `translate(${(Math.sin(camT * 0.07) * 1.2).toFixed(2)}%, 0) scale(${(1 + push * 0.05).toFixed(4)})`;
      // travellers crossing the concourse, out of focus in front of us
      const { g, w, h } = crowd;
      g.clearRect(0, 0, w, h);
      if (still) return;
      g.filter = 'blur(5px)';
      g.globalAlpha = 0.72;
      for (const p of people) {
        p.x += p.dir * p.v * dt; p.ph += dt * 6 * p.v / 0.05;
        if (p.x > 1.25 || p.x < -0.25) Object.assign(p, mkPerson(p.dir > 0 ? -0.2 : 1.2), { dir: p.dir });
        const H = h * 0.3 * p.s, cx = p.x * w, base = h * (1.06 + (p.s - 1) * 0.1);
        g.fillStyle = `rgb(${p.shade},${p.shade - 1},${p.shade - 2})`;
        const sw = Math.sin(p.ph) * H * 0.12;
        g.fillRect(cx - H * 0.07 + sw * 0.5, base - H * 0.42, H * 0.06, H * 0.42);
        g.fillRect(cx + H * 0.01 - sw * 0.5, base - H * 0.42, H * 0.06, H * 0.42);
        g.beginPath(); g.ellipse(cx, base - H * 0.62, H * 0.13, H * 0.24, 0, 0, 7); g.fill();
        g.beginPath(); g.arc(cx, base - H * 0.92, H * 0.075, 0, 7); g.fill();
        if (p.bag) g.fillRect(cx - p.dir * H * 0.2, base - H * 0.5, H * 0.14, H * 0.18);
      }
      g.filter = 'none';
      g.globalAlpha = 1;
    },
    onTrack() { const alive = seq.next(); history.length = 0; renderTimes(); show((ctx.track?.name || '').split(/\s+/), false, alive, 400, true); },
    destroy() { seq.cancel(); ro.disconnect(); crowd.destroy(); active.clear(); },
  };
}
