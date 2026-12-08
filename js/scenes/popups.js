// System Error: an old beige monitor on a desk at night. Each line pops up
// on the teal desktop in a different kind of window (an error box, a
// Notepad page typing itself, a "copying" progress box, an are-you-sure, an
// input prompt), wherever it lands, and gets a button on the taskbar. The
// mouse pointer wanders over to click the old ones shut or drag them aside,
// sometimes leaving the classic smeared trail of a hung window. The speaker
// in the tray jumps on every pop. The chorus crashes into a blue screen,
// then the desktop comes back; gaps hang with "Not Responding".
import { el, css, anim, rand, pick, chance, sequencer, fontReady, room, lyric, useFonts } from './lib.js';

const FAM = "'Inter Tight', system-ui, sans-serif";
const UI = "'Pixelify Sans', 'Inter Tight', sans-serif";
const MONO = "'VT323', ui-monospace, monospace";
const TITLES = ['kopiskopi.exe', 'Lyrics Error', 'feelings.dll', 'Message from your heart', 'System', 'Warning', 'heart.sys', 'Explorer'];
const ICON_WARN = `<svg viewBox="0 0 32 32"><path d="M16 3 31 29H1z" fill="#ffd400" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="14.6" y="11" width="2.8" height="10" fill="#000"/><rect x="14.6" y="23" width="2.8" height="2.8" fill="#000"/></svg>`;
const ICON_STOP = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#e01b1b" stroke="#000" stroke-width="1.5"/><path d="M10 10l12 12M22 10 10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="square"/></svg>`;
const ICON_INFO = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/><circle cx="16" cy="16" r="11.5" fill="#1d5fd0"/><rect x="14.4" y="13.5" width="3.2" height="10" fill="#fff"/><rect x="14.4" y="8.4" width="3.2" height="3.2" fill="#fff"/></svg>`;
const ICON_Q = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/><circle cx="16" cy="16" r="11.5" fill="#1d5fd0"/><path d="M12 12.5a4 4 0 1 1 5.6 3.7c-1 .5-1.6 1.2-1.6 2.3v1" fill="none" stroke="#fff" stroke-width="3"/><rect x="14.4" y="21.5" width="3.2" height="3.2" fill="#fff"/></svg>`;
const ICON_PAGE = `<svg viewBox="0 0 16 16"><path d="M3 1h7l3 3v11H3z" fill="#fff" stroke="#000"/><path d="M5 6h6M5 8h6M5 10h6M5 12h4" stroke="#000080"/></svg>`;
const CURSOR = `<svg viewBox="0 0 16 24"><path d="M1 1v18l4.5-4.2 3 7 3-1.3-3-6.8H15z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const SPEAKER = `<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10L5 10H2z" fill="#000"/><path class="w" d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8" fill="none" stroke="#000" stroke-width="1.2"/></svg>`;
const CUP = `<svg viewBox="0 0 16 16"><path d="M2 5h9v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#7a3b16" stroke="#000" stroke-width=".8"/><path d="M11 6h1.5a1.8 1.8 0 0 1 0 3.6H11" fill="none" stroke="#000" stroke-width=".9"/><path d="M5 1.5c-.7.8.7 1.4 0 2.4M8 1.5c-.7.8.7 1.4 0 2.4" stroke="#555" stroke-width=".8" fill="none"/></svg>`;

css('popups', `
.sc-popups .mon { position: relative; width: var(--mw); aspect-ratio: var(--ma, 1.3); padding: 4% 4.5% 7%; border-radius: calc(var(--mw) * .035) calc(var(--mw) * .035) calc(var(--mw) * .05) calc(var(--mw) * .05);
  background: linear-gradient(#e7e1d2, #cfc7b4); box-shadow: inset 0 2px 0 #fffaf0, inset 0 -4px 0 rgba(0,0,0,.12), 0 calc(var(--mw) * .015) 0 #a69e8b, 0 calc(var(--mw) * .06) calc(var(--mw) * .08) rgba(0,0,0,.6); transform: rotateX(4deg); }
.sc-popups .mon::after { content: ''; position: absolute; left: 50%; bottom: 2.4%; width: 8%; height: 1.6%; translate: -50% 0; border-radius: 99px; background: linear-gradient(#bdb5a2, #e4ddcd); box-shadow: inset 0 1px 1px rgba(0,0,0,.25); }
.sc-popups .pled { position: absolute; right: 8%; bottom: 3%; width: 1.2%; aspect-ratio: 1; border-radius: 50%; background: #39ff5a; box-shadow: 0 0 6px #39ff5a; }
.sc-popups .crt { position: relative; height: 100%; border-radius: calc(var(--mw) * .025) / calc(var(--mw) * .035); padding: 1.6%; background: #1d1b17; box-shadow: inset 0 0 0 2px #7d7564, inset 0 4px 10px #000; }
.sc-popups .desk { position: relative; height: 100%; border-radius: calc(var(--mw) * .018) / calc(var(--mw) * .026); overflow: hidden; background: #0f7f7f; font-family: ${UI}; --u: calc(var(--mw) * .0155); }
.sc-popups .desk::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.14), transparent 45%), repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 1px, transparent 1px 3px); box-shadow: inset 0 0 calc(var(--mw) * .05) rgba(0,0,0,.6); z-index: 40; }
.sc-popups .icons { position: absolute; left: 2.5%; top: 3%; display: grid; gap: calc(var(--mw) * .022); font: 400 var(--u) / 1.1 ${UI}; color: #fff; text-align: center; }
.sc-popups .icons div { width: calc(var(--mw) * .075); }
.sc-popups .icons svg { display: block; width: calc(var(--mw) * .042); margin: 0 auto 4px; filter: drop-shadow(1px 1px 0 rgba(0,0,0,.6)); }
.sc-popups .tb { position: absolute; left: 0; right: 0; bottom: 0; height: 7.5%; background: #c3c3c3; box-shadow: inset 0 1px 0 #dfdfdf, inset 0 2px 0 #fff; display: flex; align-items: center; padding: 0 .8%; gap: .8%; z-index: 30; font: 600 var(--u) / 1 ${UI}; }
.sc-popups .tb .start { padding: 0 1%; height: 74%; display: flex; align-items: center; gap: .3em; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; font-weight: 700; }
.sc-popups .tb .start svg { height: 1.2em; }
.sc-popups .tb .tasks { flex: 1; display: flex; gap: .6%; min-width: 0; height: 74%; }
.sc-popups .tb .task { flex: 0 1 22%; min-width: 0; display: flex; align-items: center; gap: .3em; padding: 0 .6em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 400; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .tb .task.on { box-shadow: inset 1px 1px #000, inset -1px -1px #fff, inset 2px 2px #808080; background: repeating-conic-gradient(#c3c3c3 0 25%, #fff 0 50%) 0 0 / 2px 2px; font-weight: 700; }
.sc-popups .tb .task svg { height: 1.1em; flex: none; }
.sc-popups .tb .tray { display: flex; align-items: center; gap: .6em; padding: 0 .8em; height: 74%; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; font-weight: 400; }
.sc-popups .tb .tray svg { height: 1.2em; } .sc-popups .tb .tray .w { opacity: 0; }
.sc-popups .tb .tray.ding .w { animation: pp-ding .5s steps(2) 2; }
@keyframes pp-ding { 50% { opacity: 1; } }
.sc-popups .win { position: absolute; display: grid; grid-template-rows: auto 1fr auto; padding: 3px; background: #c3c3c3; z-index: 10;
  box-shadow: inset -1px -1px #000, inset 1px 1px #dfdfdf, inset -2px -2px #808080, inset 2px 2px #fff, 4px 6px 10px rgba(0,0,0,.25); }
.sc-popups .ttl { display: flex; align-items: center; gap: .4em; padding: .25em .4em; background: linear-gradient(90deg, #000080, #1084d0); color: #fff; font: 700 calc(var(--u) * 1.1) / 1.2 ${UI}; }
.sc-popups .ttl span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .ttl svg { height: 1.1em; }
.sc-popups .ttl s { text-decoration: none; display: grid; place-items: center; width: 1.35em; height: 1.15em; background: #c3c3c3; color: #000; font-size: .9em; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .win.off .ttl { background: linear-gradient(90deg, #808080, #b5b5b5); color: #d4d0c8; }
.sc-popups .body { display: grid; grid-template-columns: auto 1fr; gap: 3%; align-items: center; padding: 3% 4% 1%; min-height: 0; overflow: hidden; }
.sc-popups .body .ic { width: calc(var(--mw) * .065); aspect-ratio: 1; align-self: start; margin-top: 2%; }
.sc-popups .body .txt { height: 100%; color: #000; --ljust: flex-start; --lalign: left; --ghost: .25; }
.sc-popups .btns { display: flex; justify-content: center; gap: 3%; padding: 0 0 3%; }
.sc-popups .btns b { min-width: 20%; padding: .45em .8em; text-align: center; font: 400 var(--u) / 1 ${UI}; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .btns b:first-child { outline: 1px dotted #000; outline-offset: -5px; }
.sc-popups .btns b.down { box-shadow: inset 1px 1px #000, inset -1px -1px #fff, inset 2px 2px #808080; translate: 1px 1px; }
/* notepad */
.sc-popups .win.pad { grid-template-rows: auto auto 1fr; }
.sc-popups .menu { display: flex; gap: 1.1em; padding: .2em .5em; font: 400 var(--u) / 1.2 ${UI}; }
.sc-popups .menu u { text-decoration: none; } .sc-popups .menu u::first-letter { text-decoration: underline; }
.sc-popups .page { margin: 0 2px 2px; background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; padding: 3% 4%; min-height: 0; overflow: hidden; }
.sc-popups .page .txt { height: 100%; color: #000; --ljust: flex-start; --lalign: left; --ghost: 0; align-content: flex-start; }
/* progress */
.sc-popups .fly { position: relative; height: calc(var(--mw) * .05); margin: 3% 5% 0; }
.sc-popups .fly i { position: absolute; top: 20%; width: calc(var(--mw) * .03); height: calc(var(--mw) * .036); background: #fff; border: 1px solid #000; }
.sc-popups .fly .a, .sc-popups .fly .b { position: absolute; top: 0; width: calc(var(--mw) * .05); height: 100%; background: linear-gradient(#ffe48a, #d9a42c); border: 1px solid #000; }
.sc-popups .fly .a { left: 0; } .sc-popups .fly .b { right: 0; }
.sc-popups .meter { margin: 2% 5% 4%; height: calc(var(--u) * 1.4); padding: 2px; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; }
.sc-popups .meter i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #000080 0 calc(var(--u) * .8), transparent calc(var(--u) * .8) calc(var(--u) * 1)); }
.sc-popups .input { margin: 0 4% 3%; padding: .3em .4em; background: #fff; font: 400 var(--u) / 1.2 ${UI}; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .ghost { position: absolute; z-index: 9; pointer-events: none; }
.sc-popups .cursor { position: absolute; z-index: 35; width: calc(var(--mw) * .022); pointer-events: none; filter: drop-shadow(1px 1px 0 rgba(0,0,0,.35)); }
.sc-popups .cursor.wait svg { display: none; }
.sc-popups .cursor.wait::after { content: ''; display: block; width: 100%; aspect-ratio: .7; background: conic-gradient(from 0deg, #fff 0 25%, #000 0 50%, #fff 0 75%, #000 0); clip-path: polygon(0 0, 100% 0, 55% 50%, 100% 100%, 0 100%, 45% 50%); animation: pp-hour 1s steps(4) infinite; }
@keyframes pp-hour { to { rotate: 180deg; } }
.sc-popups .bsod { position: absolute; inset: 0; z-index: 38; background: #0000aa; color: #fff; display: flex; flex-direction: column; justify-content: center; padding: 6% 8%; gap: .8em; font: 400 calc(var(--mw) * .026) / 1.2 ${MONO}; }
.sc-popups .bsod .hd { align-self: center; background: #aaa; color: #0000aa; padding: 0 .5em; }
.sc-popups .bsod .big { font-size: 1.9em; line-height: 1.05; }
.sc-popups .bsod .cur { display: inline-block; width: .55em; height: 1em; background: #fff; vertical-align: -.1em; animation: pp-blink 1s steps(1) infinite; }
@keyframes pp-blink { 50% { opacity: 0; } }
.sc-popups .txt .lw.hero { margin-left: .1em; padding-right: .1em; }
.sc-popups .hang .win, .sc-popups .hang .icons { filter: saturate(.6) brightness(.93); }
`);

export default function popups(root, ctx) {
  root.classList.add('sc-popups');
  useFonts('Pixelify+Sans:wght@400..700');
  const { stage } = room(root, { wall: '#141922', light: ['50%', '-25%'], lightColor: 'rgba(150, 190, 230, .2)', floor: 'linear-gradient(#5a4632, #2c2016)', floorHeight: '34%', vignette: 0.65 });
  const mon = el('div', 'mon kk-obj', stage);
  el('div', 'pled', mon);
  const crt = el('div', 'crt', mon);
  const desk = el('div', 'desk', crt);
  const icons = el('div', 'icons', desk);
  [['My Songs', '<svg viewBox="0 0 16 16"><path d="M1 3h5l1 1.5h8V14H1z" fill="#ffd75a" stroke="#000" stroke-width=".8"/></svg>'],
    ['Recycle Bin', '<svg viewBox="0 0 16 16"><path d="M3 4h10l-1 11H4z" fill="#dfe6ea" stroke="#000" stroke-width=".8"/><path d="M2 4h12M6 2h4" stroke="#000"/></svg>'],
    ['lyrics.txt', ICON_PAGE]].forEach(([t, ic]) => { const d = el('div', null, icons); d.innerHTML = ic; d.append(t); });
  const tb = el('div', 'tb', desk);
  const start = el('span', 'start', tb);
  start.innerHTML = CUP + 'Start';
  const tasks = el('div', 'tasks', tb);
  const tray = el('span', 'tray', tb);
  tray.innerHTML = SPEAKER;
  const clock = el('span', null, tray);
  const cursor = el('div', 'cursor', desk);
  cursor.innerHTML = CURSOR;
  cursor.style.left = '60%'; cursor.style.top = '70%';
  const seq = sequencer();
  let wins = [], lyr = null, said = -1, line = null, bsod = null, lastChorus = false, playing = true;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    // on a phone the monitor is turned up on its end, so the windows are big
    root.style.setProperty('--ma', tall ? '0.86' : '1.3');
    const mw = Math.round(tall ? Math.min(W * 0.98, H * 0.72 * 0.86) : Math.min(W * 0.9, H * 0.9 * 1.3));
    root.style.setProperty('--mw', mw + 'px');
    desk.style.setProperty('--u', Math.max(8, mw * (tall ? 0.026 : 0.0155)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  // the pointer glides somewhere (as % of the desktop)
  function moveTo(x, y, ms = 500) {
    const from = { left: cursor.style.left, top: cursor.style.top };
    cursor.style.left = x + '%'; cursor.style.top = y + '%';
    if (!reduce) anim(cursor, [from, { left: x + '%', top: y + '%' }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)' });
    return new Promise((r) => setTimeout(r, ms));
  }
  const rectOf = (w) => ({ x: parseFloat(w.style.left), y: parseFloat(w.style.top), w: parseFloat(w.style.width), h: parseFloat(w.style.height) });

  function taskFor(w, title) {
    const t = el('div', 'task', tasks);
    t.innerHTML = ICON_PAGE;
    el('span', null, t, title);
    w._task = t;
    tasks.querySelectorAll('.task').forEach((x) => x.classList.toggle('on', x === t));
  }
  function closeWin(w) {
    w._task?.remove();
    w.remove();
    wins = wins.filter((x) => x !== w);
  }

  // drag a window aside; a hung one smears copies of itself behind
  async function drag(w, alive, smear) {
    const r = rectOf(w);
    await moveTo(r.x + r.w * 0.4, r.y + 2, 380);
    if (!alive()) return;
    const dx = rand(-22, 22), dy = rand(-14, 10), steps = smear ? 9 : 1;
    for (let i = 1; i <= steps; i++) {
      if (!alive()) return;
      if (smear) { const g = w.cloneNode(true); g.classList.add('ghost'); g.classList.remove('win'); g.className += ' win off'; g.style.zIndex = 9; desk.insertBefore(g, w); }
      const nx = r.x + (dx * i) / steps, ny = r.y + (dy * i) / steps;
      w.style.left = nx + '%'; w.style.top = ny + '%';
      cursor.style.left = nx + r.w * 0.4 + '%'; cursor.style.top = ny + 2 + '%';
      await new Promise((res) => setTimeout(res, smear ? 45 : 0));
    }
    if (smear) setTimeout(() => desk.querySelectorAll('.ghost').forEach((g) => g.remove()), 2600);
  }

  async function clickClose(w, alive) {
    const b = w.querySelector('.btns b');
    const r = rectOf(w);
    await moveTo(r.x + r.w * 0.42, r.y + r.h * 0.86, 420);
    if (!alive() || !w.isConnected) return;
    b?.classList.add('down');
    await new Promise((res) => setTimeout(res, 140));
    closeWin(w);
  }

  function makeWin(l) {
    wins.forEach((w) => w.classList.add('off'));
    while (wins.length > 3) closeWin(wins[0]);
    const tall = root.clientWidth < root.clientHeight;
    const kind = l.isChorus ? 'error' : pick(['error', 'error', 'pad', 'copy', 'ask', 'input']);
    const title = kind === 'pad' ? 'lyrics.txt - Notepad' : kind === 'copy' ? 'Copying…' : pick(TITLES);
    const wpct = tall ? rand(86, 92) : kind === 'pad' ? rand(70, 80) : rand(66, 80);
    const hpct = tall ? rand(40, 48) : kind === 'pad' ? rand(58, 66) : rand(54, 62);
    const w = el('div', 'win ' + kind, desk);
    Object.assign(w.style, { width: wpct + '%', height: hpct + '%', left: rand(2, 98 - wpct) + '%', top: rand(2, 92 - 7.5 - hpct) + '%', zIndex: 10 + (wins.length + 1) });
    const ttl = el('div', 'ttl', w);
    if (kind === 'pad') ttl.insertAdjacentHTML('beforeend', ICON_PAGE);
    el('span', null, ttl, title);
    if (kind === 'pad') { el('s', null, ttl, '_'); el('s', null, ttl, '□'); }
    el('s', null, ttl, '×');
    let txt;
    if (kind === 'pad') {
      const m = el('div', 'menu', w);
      ['File', 'Edit', 'Search', 'Help'].forEach((t) => el('u', null, m, t));
      txt = el('div', 'txt', el('div', 'page', w));
    } else {
      const body = el('div', 'body', w);
      const ic = el('div', 'ic', body);
      ic.innerHTML = l.isChorus ? ICON_STOP : kind === 'ask' ? ICON_Q : kind === 'copy' ? ICON_INFO : ICON_WARN;
      txt = el('div', 'txt', body);
      if (kind === 'copy') {
        w.style.gridTemplateRows = 'auto 1fr auto auto auto';
        const fly = el('div', 'fly', w);
        el('div', 'a', fly); el('div', 'b', fly);
        const pg = el('i', null, fly);
        anim(pg, [{ left: '8%', top: '30%' }, { left: '45%', top: '-20%' }, { left: '82%', top: '30%' }], { duration: 900, iterations: Infinity });
        const bar = el('i', null, el('div', 'meter', w));
        anim(bar, [{ width: '0%' }, { width: '100%' }], { duration: Math.max(1500, l.duration), easing: 'steps(14)', fill: 'forwards' });
      }
      if (kind === 'input') el('div', 'input', w, pick(['why?', 'how long', 'again', 'yes']));
      const btns = el('div', 'btns', w);
      (l.isChorus ? ['Retry', 'Ignore', 'Abort'] : kind === 'ask' ? ['Yes', 'No'] : kind === 'copy' ? ['Cancel'] : ['OK', 'Cancel']).forEach((t) => el('b', null, btns, t));
    }
    if (!reduce) anim(w, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { duration: 120, easing: 'steps(3)' });
    taskFor(w, title);
    wins.push(w);
    tray.classList.remove('ding'); void tray.offsetWidth; tray.classList.add('ding');
    return { txt, pad: kind === 'pad' };
  }

  function crash(l) {
    bsod?.remove();
    bsod = el('div', 'bsod', desk);
    el('div', 'hd', bsod, ' kopiskopi ');
    el('div', null, bsod, `A fatal exception 0E has occurred at 0028:C0011E36 in VXD HEART(01). The current song will be terminated.`);
    const big = el('div', 'big', bsod);
    el('div', null, bsod, '*  Press any key to continue');
    const p = el('div', null, bsod, '');
    el('span', 'cur', p);
    return big;
  }

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    cursor.classList.remove('wait');
    if (l.isGap) {
      desk.classList.add('hang');
      cursor.classList.add('wait');
      const top = wins[wins.length - 1];
      const sp = top?.querySelector('.ttl span');
      if (sp && !/Responding/.test(sp.textContent)) sp.textContent += ' (Not Responding)';
      bsod?.remove(); bsod = null;
      return;
    }
    desk.classList.remove('hang');
    const chorusIn = l.isChorus && !lastChorus;
    lastChorus = !!l.isChorus;
    if (bsod && !l.isChorus) { bsod.remove(); bsod = null; }
    await fontReady(UI, 400);
    if (!alive()) return;

    if (chorusIn && chance(0.75)) {
      // the chorus crashes the whole machine
      const big = crash(l);
      big.style.height = '38%';
      lyr = lyric(big, l, { family: MONO, weight: 400, lineHeight: 1, maxSize: 90, gap: 0.3, fill: 0.98 });
      if (said >= 0) lyr.light(said);
      return;
    }
    if (bsod) { bsod.remove(); bsod = null; }

    // deal with the old ones first: click one shut, or drag it out of the way
    const prev = wins[wins.length - 1];
    if (prev && !reduce) {
      const r = Math.random();
      if (r < 0.35) await clickClose(prev, alive);
      else if (r < 0.6) await drag(prev, alive, l.keywords?.some((k) => k.kind === 'shake' || k.kind === 'break') || chance(0.2));
      if (!alive()) return;
    }
    const { txt, pad } = makeWin(l);
    await fontReady(FAM, 600);
    if (!alive()) return;
    // a different face and ink for each box
    const faces = [[FAM, 600, 1.08], [UI, 600, 1.1], ["'Archivo Black', sans-serif", 400, 1.05], ["'Playfair Display', serif", 700, 1.1]];
    const [fam, wt, lh] = pad ? ["'Courier Prime', monospace", 400, 1.15] : l.isChorus ? faces[2] : pick(faces);
    await fontReady(fam, wt);
    if (!alive()) return;
    txt.style.color = pad ? '#000' : l.isChorus ? '#7a0c0c' : pick(['#000', '#000', '#000080', '#1d3b1d', '#3b1d3b']);
    txt.style.setProperty('--hero', l.isChorus ? '#d01414' : '#0a3fd0');
    lyr = lyric(txt, l, { family: fam, weight: wt, lineHeight: lh, maxSize: pad ? 70 : 100, gap: pad ? 0.5 : 0.3, fill: pad ? 0.95 : 0.86 });
    // the camera leans in a little differently each time
    if (!reduce) { mon.style.transition = 'rotate 1.4s cubic-bezier(.22,1,.36,1), scale 1.4s cubic-bezier(.22,1,.36,1), translate 1.4s cubic-bezier(.22,1,.36,1)'; mon.style.rotate = rand(-2.5, 2.5).toFixed(1) + 'deg'; const tl = root.clientWidth < root.clientHeight; mon.style.scale = (tl ? rand(0.95, 1) : l.isChorus ? rand(1.02, 1.05) : rand(0.96, 1.01)).toFixed(3); mon.style.translate = `${rand(-1.5, 1.5).toFixed(1)}% ${rand(-1, 1).toFixed(1)}%`; }
    if (said >= 0) lyr.light(said);
    const w = wins[wins.length - 1];
    if (w) { const r = rectOf(w); moveTo(r.x + r.w * rand(0.3, 0.7), r.y + r.h * rand(0.75, 0.95), 700); }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      if (line?.isChorus && b.bar === 0 && !bsod) {
        const d = wins[wins.length - 1];
        if (d) anim(d, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], 160);
      }
    },
    onPause(p) { playing = !p; },
    onReset() { wins.forEach((d) => { d._task?.remove(); d.remove(); }); wins = []; lyr = null; bsod?.remove(); bsod = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
