// Pager: a beeper on the bedside table. Each line comes in with a buzz
// that rattles it across the wood, and shows on the green backlit screen
// two rows at a time, paging through long lines. Chorus = urgent ***
// message and the backlight flares; gaps = the time and NO NEW MSG.
import { el, css, anim, rand, sequencer, clamp } from './lib.js';

css('pager', `
.sc-pager { background: repeating-linear-gradient(92deg, #4a2c1a 0 9px, #53321e 9px 16px, #432717 16px 30px); overflow: hidden; display: grid; place-items: center; }
.sc-pager::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 40% 30%, rgba(255,200,140,.18), rgba(0,0,0,.55) 75%); }
.sc-pager .lamp { position: absolute; left: -10vmin; top: -10vmin; width: 60vmin; height: 60vmin; border-radius: 50%; background: radial-gradient(circle, rgba(255,210,140,.25), transparent 65%); }
.sc-pager .dev { position: relative; width: min(92vw, 150vh); aspect-ratio: 2.3; border-radius: 4vmin; z-index: 2;
  background: linear-gradient(#2c2f33, #15171a); box-shadow: 0 2.4vmin 4vmin rgba(0,0,0,.6), inset 0 .5vmin 0 rgba(255,255,255,.12); }
.sc-pager .clip { position: absolute; left: 30%; right: 30%; top: -3%; height: 8%; border-radius: 1vmin 1vmin 0 0; background: #0f1012; }
.sc-pager .win { position: absolute; left: 6%; right: 6%; top: 12%; height: 56%; border-radius: 1.6vmin; background: #0d0f0d; padding: 2.2% 3%; box-shadow: inset 0 0 0 .5vmin #050505; }
.sc-pager .lcd { position: relative; width: 100%; height: 100%; border-radius: .8vmin; overflow: hidden; background: #7fae5a; color: #142410;
  box-shadow: inset 0 0 3vmin rgba(20,40,10,.55); transition: background .25s, box-shadow .25s; font: 400 var(--fs, 50px)/1 'VT323', monospace; }
.sc-pager .lcd.lit { background: #b6f27a; box-shadow: inset 0 0 3vmin rgba(20,40,10,.3), 0 0 4vmin rgba(160,255,100,.6); }
.sc-pager .lcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(20,40,10,.14) 56%) 0 0 / 4px 4px; pointer-events: none; }
.sc-pager .rows { position: absolute; inset: 6% 3%; display: flex; flex-direction: column; justify-content: center; gap: .08em; white-space: pre; letter-spacing: .04em; }
.sc-pager .top { position: absolute; left: 3%; right: 3%; top: 4%; display: flex; justify-content: space-between; font-size: .42em; opacity: .85; }
.sc-pager .btn { position: absolute; bottom: 10%; width: 11%; height: 12%; border-radius: 2vmin; background: linear-gradient(#5b6168, #2c3035); box-shadow: 0 .4vmin 0 #0c0d0f; }
.sc-pager .led { position: absolute; right: 7%; bottom: 13%; width: 1.6vmin; height: 1.6vmin; border-radius: 50%; background: #3a0b08; }
.sc-pager .led.on { background: #ff3a24; box-shadow: 0 0 2vmin #ff3a24; }
.sc-pager .brand { position: absolute; left: 7%; bottom: 13%; color: #6b7178; font: 700 clamp(10px, 1.8vmin, 16px) 'Schibsted Grotesk', sans-serif; letter-spacing: .3em; }
@media (max-aspect-ratio: 1/1) {
  .sc-pager .dev { width: 92vw; aspect-ratio: 1.15; border-radius: 6vw; }
  .sc-pager .win { top: 10%; height: 62%; }
  .sc-pager .btn { width: 12%; height: 10%; bottom: 8%; }
}
`);

export default function pager(root, ctx) {
  root.classList.add('sc-pager');
  el('div', 'lamp', root);
  const dev = el('div', 'dev', root);
  el('div', 'clip', dev);
  const win = el('div', 'win', dev);
  const lcd = el('div', 'lcd', win);
  const top = el('div', 'top', lcd);
  const tl = el('span', '', top, ''), tr = el('span', '', top, '');
  const rowsEl = el('div', 'rows', lcd);
  [38, 52].forEach((x) => (el('div', 'btn', dev).style.left = x + '%'));
  el('div', 'brand', dev, 'BEEP·2');
  const led = el('div', 'led', dev);
  const seq = sequencer();
  let cols = 16, timers = [], count = 0;

  function sizes() {
    const w = lcd.clientWidth, h = lcd.clientHeight;
    const tall = root.clientWidth < root.clientHeight;
    const fs = tall ? Math.min(h * 0.19, (w * 0.94) / (11 * 0.55)) : Math.min(h * 0.34, (w * 0.94) / (16 * 0.55));
    lcd.style.setProperty('--fs', fs + 'px');
    cols = Math.max(10, Math.floor((w * 0.94) / (fs * 0.52)));
  }
  new ResizeObserver(sizes).observe(lcd);

  function wrapCols(text) {
    const out = [''];
    for (const w of text.toUpperCase().split(/\s+/).filter(Boolean)) {
      const cur = out[out.length - 1];
      if (!cur) out[out.length - 1] = w.slice(0, cols);
      else if (cur.length + 1 + w.length <= cols) out[out.length - 1] = cur + ' ' + w;
      else out.push(w.slice(0, cols));
    }
    return out;
  }

  function show(rows) { rowsEl.textContent = ''; rows.forEach((r) => el('div', '', rowsEl, r || ' ')); }

  function buzz(strong) {
    const dx = rand(-1, 1) * (strong ? 2.5 : 1.2);
    anim(dev, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ transform: `translate(${i === 8 ? dx : (i % 2 ? 1 : -1) * (strong ? 6 : 3)}px, ${(i % 3) - 1}px) rotate(${(i % 2 ? 0.6 : -0.6) * (strong ? 1.5 : 1)}deg)` })), { duration: strong ? 520 : 320 });
    led.classList.add('on');
    setTimeout(() => led.classList.remove('on'), strong ? 900 : 400);
  }

  function onLine(l) {
    const alive = seq.next();
    timers.forEach(clearTimeout); timers = [];
    const d = new Date();
    tl.textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    if (l.isGap) { tr.textContent = ''; lcd.classList.remove('lit'); show(['NO NEW MSG', '']); return; }
    count++;
    tr.textContent = `MSG ${String(count).padStart(2, '0')}`;
    const rows = wrapCols(l.isChorus ? '*** ' + l.text + ' ***' : l.text);
    const pages = [];
    const per1 = root.clientWidth < root.clientHeight ? 4 : 2;
    for (let i = 0; i < rows.length; i += per1) pages.push(rows.slice(i, i + per1));
    buzz(l.isChorus);
    lcd.classList.add('lit');
    timers.push(setTimeout(() => alive() && lcd.classList.toggle('lit', !!l.isChorus), l.isChorus ? 2200 : 1200));
    const per = Math.max(700, (l.duration * 0.92) / pages.length);
    pages.forEach((p, i) => timers.push(setTimeout(() => {
      if (!alive()) return;
      // characters print in quickly, like a slow LCD
      const full = p.join('\n');
      let k = 0;
      const step = () => { if (!alive()) return; k = Math.min(full.length, k + 3); show(full.slice(0, k).split('\n')); if (k < full.length) timers.push(setTimeout(step, 16)); };
      step();
    }, i * per)));
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { if (b.bar === 0 && b.level > 0.8) led.classList.add('on'), setTimeout(() => led.classList.remove('on'), 80); },
    onTrack() { count = 0; show(['', '']); },
    destroy() { seq.cancel(); timers.forEach(clearTimeout); },
  };
}
