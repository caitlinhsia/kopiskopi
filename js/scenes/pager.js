// Pager: a beeper on the bedside table at night. Each line comes in with a
// buzz that rattles it across the wood (it creeps a little further each
// time, then gets nudged back), the backlight throws green light on the
// table, and the message prints two rows at a time with the caller's number
// up top. The chorus comes in urgent: a code first (143, 911, 07734), then
// the words between stars. Gaps show the time and NO NEW MSG.
import { el, css, anim, rand, pick, sequencer, clamp, useFonts } from './lib.js';

css('pager', `
.sc-pager { background: repeating-linear-gradient(92deg, #4a2c1a 0 9px, #53321e 9px 16px, #432717 16px 30px); overflow: hidden; display: grid; place-items: center; }
.sc-pager::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 40% 30%, rgba(255,200,140,.18), rgba(0,0,0,.55) 75%); }
.sc-pager .pool { position: absolute; left: 50%; top: 50%; width: calc(var(--dw) * 1.5); height: calc(var(--dw) * .9); translate: -50% -42%; border-radius: 50%; z-index: 1; pointer-events: none;
  background: radial-gradient(ellipse, rgba(170,255,110,.38), transparent 65%); opacity: 0; transition: opacity .35s; mix-blend-mode: screen; }
.sc-pager.lit .pool { opacity: 1; }
.sc-pager .clock { position: absolute; z-index: 1; font: 400 var(--cs) / 1 'VT323', monospace; color: #ff3b2a; text-shadow: 0 0 .25em rgba(255,60,40,.7); padding: .12em .25em; background: #110807; border-radius: .12em; box-shadow: 0 1.5vmin 3vmin rgba(0,0,0,.6), inset 0 0 0 .05em #2a1210; letter-spacing: .04em; }
.sc-pager .glass2 { position: absolute; z-index: 1; width: var(--gs); aspect-ratio: 1; border-radius: 50%; border: calc(var(--gs) * .05) solid rgba(230,240,255,.2); background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.28) 0 6%, transparent 7%), radial-gradient(circle, rgba(170,205,230,.1), rgba(120,160,190,.18)); box-shadow: 0 2vmin 3vmin rgba(0,0,0,.35), inset 0 0 calc(var(--gs) * .1) rgba(255,255,255,.12); }
.sc-pager .lamp { position: absolute; left: -10vmin; top: -10vmin; width: 60vmin; height: 60vmin; border-radius: 50%; background: radial-gradient(circle, rgba(255,210,140,.25), transparent 65%); }
.sc-pager .dev { position: relative; width: var(--dw); aspect-ratio: 2.3; border-radius: 4vmin; z-index: 2;
  background: linear-gradient(170deg, #3a3e44, #1c1e22 45%, #121316); box-shadow: 0 3vmin 5vmin rgba(0,0,0,.65), 0 .6vmin 1vmin rgba(0,0,0,.5), inset 0 .5vmin 0 rgba(255,255,255,.14), inset 0 -.6vmin 0 rgba(0,0,0,.4);
  transition: translate 1.4s cubic-bezier(.2,.8,.2,1), rotate 1.4s cubic-bezier(.2,.8,.2,1); }
.sc-pager .dev::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(circle, rgba(255,255,255,.05) 1px, transparent 1.4px) 0 0 / 5px 5px; pointer-events: none; }
.sc-pager .clip { position: absolute; left: 26%; right: 26%; top: -5%; height: 11%; border-radius: 1.4vmin 1.4vmin .4vmin .4vmin; background: linear-gradient(#26282c, #0b0c0e); box-shadow: inset 0 .3vmin 0 rgba(255,255,255,.12); }
.sc-pager .clip::after { content: ''; position: absolute; left: 10%; right: 10%; top: 35%; height: 18%; border-radius: 99px; background: #050506; }
.sc-pager .win { position: absolute; left: 6%; right: 6%; top: 12%; height: 56%; border-radius: 1.6vmin; background: #0d0f0d; padding: 2.2% 3%; box-shadow: inset 0 0 0 .5vmin #050505; }
.sc-pager .lcd { position: relative; width: 100%; height: 100%; border-radius: .8vmin; overflow: hidden; background: #7fae5a; color: #142410;
  box-shadow: inset 0 0 3vmin rgba(20,40,10,.55); transition: background .25s, box-shadow .25s; font: 400 var(--fs, 50px)/1 'VT323', monospace; }
.sc-pager .lcd.urgent { animation: pg-flash .5s steps(1) 4; }
@keyframes pg-flash { 50% { background: #e2ffb8; } }
.sc-pager .lcd.amber { --lit: #ffc95a; --ink: #3a2004; } .sc-pager .lcd.ice { --lit: #9fe6ff; --ink: #062a3a; }
.sc-pager .lcd.amber, .sc-pager .lcd.ice { color: var(--ink); }
.sc-pager .lcd.amber.lit, .sc-pager .lcd.ice.lit { background: var(--lit); box-shadow: inset 0 0 3vmin rgba(0,0,0,.25), 0 0 4vmin var(--lit); }
.sc-pager.amber .pool { background: radial-gradient(ellipse, rgba(255,200,90,.38), transparent 65%); } .sc-pager.ice .pool { background: radial-gradient(ellipse, rgba(140,220,255,.38), transparent 65%); }
.sc-pager .rows.f-px { font-family: 'Silkscreen', monospace; font-size: .62em; letter-spacing: .02em; }
.sc-pager .rows.f-8b { font-family: 'Press Start 2P', monospace; font-size: .42em; line-height: 1.5; }
.sc-pager .rows.f-big { font-size: 1.25em; }
.sc-pager .rows.a-c { text-align: center; align-items: center; } .sc-pager .rows.a-r { align-items: flex-end; }
.sc-pager .lcd.lit { background: #b6f27a; box-shadow: inset 0 0 3vmin rgba(20,40,10,.3), 0 0 4vmin rgba(160,255,100,.6); }
.sc-pager .lcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(20,40,10,.14) 56%) 0 0 / 4px 4px; pointer-events: none; }
.sc-pager .rows { position: absolute; inset: 6% 3%; display: flex; flex-direction: column; justify-content: center; gap: .08em; white-space: pre; letter-spacing: .04em; }
.sc-pager .top { position: absolute; left: 3%; right: 3%; top: 4%; display: flex; justify-content: space-between; align-items: center; font-size: .42em; opacity: .9; gap: .6em; }
.sc-pager .top span { display: flex; align-items: center; gap: .35em; }
.sc-pager .top svg { height: .8em; fill: none; stroke: currentColor; stroke-width: 2.4; }
.sc-pager .rows .code { font-size: 1.5em; letter-spacing: .18em; }
.sc-pager .bot { position: absolute; left: 3%; right: 3%; bottom: 3%; display: flex; justify-content: space-between; font-size: .36em; opacity: .75; }
.sc-pager .pbtn { position: absolute; bottom: 10%; width: 11%; height: 12%; border-radius: 2vmin; background: linear-gradient(#5b6168, #2c3035); box-shadow: 0 .4vmin 0 #0c0d0f, inset 0 .2vmin 0 rgba(255,255,255,.2); transition: translate .08s, box-shadow .08s; }
.sc-pager .pbtn.down { translate: 0 .35vmin; box-shadow: 0 .05vmin 0 #0c0d0f; }
.sc-pager .led { position: absolute; right: 7%; bottom: 13%; width: 1.6vmin; height: 1.6vmin; border-radius: 50%; background: #3a0b08; }
.sc-pager .led.on { background: #ff3a24; box-shadow: 0 0 2vmin #ff3a24; }
.sc-pager .pbrand { position: absolute; left: 7%; bottom: 13%; color: #6b7178; font: 700 clamp(10px, 1.8vmin, 16px) 'Schibsted Grotesk', sans-serif; letter-spacing: .3em; }
@media (max-aspect-ratio: 1/1) {
  .sc-pager .dev { aspect-ratio: 1.15; border-radius: 6vw; }
  .sc-pager .win { top: 10%; height: 62%; }
  .sc-pager .pbtn { width: 12%; height: 10%; bottom: 8%; }
}
`);

export default function pager(root, ctx) {
  root.classList.add('sc-pager');
  useFonts('Silkscreen');
  el('div', 'lamp', root);
  el('div', 'pool', root);
  const clock = el('div', 'clock', root);
  const glass = el('div', 'glass2', root);
  const dev = el('div', 'dev', root);
  el('div', 'clip', dev);
  const win = el('div', 'win', dev);
  const lcd = el('div', 'lcd', win);
  const top = el('div', 'top', lcd);
  const tl = el('span', '', top, ''), tm = el('span', '', top, ''), tr = el('span', '', top, '');
  const rowsEl = el('div', 'rows', lcd);
  const bot = el('div', 'bot', lcd);
  const bl = el('span', '', bot, ''), br = el('span', '', bot, '');
  const btns = [38, 52].map((x) => { const b = el('div', 'pbtn', dev); b.style.left = x + '%'; return b; });
  el('div', 'pbrand', dev, 'BEEP·2');
  const BELL = '<svg viewBox="0 0 24 24"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5zM10 20h4"/></svg>';
  const ENV = '<svg viewBox="0 0 24 24"><path d="M3 6h18v12H3zM3 6l9 7 9-7"/></svg>';
  const CODES = ['143', '07734', '911', '1-4-3', '831', '187', '520'];
  let drift = 0;
  // timers that run on the song's clock, so pausing freezes typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const runDue = (dt) => { tq.t += dt; let guard = 0; while (guard++ < 64) { let i = -1; for (let k = 0; k < tq.q.length; k++) if (tq.q[k].at <= tq.t && (i < 0 || tq.q[k].at < tq.q[i].at)) i = k; if (i < 0) break; const [j] = tq.q.splice(i, 1); try { j.fn(); } catch (e) { console.error(e); } } };

  const led = el('div', 'led', dev);
  const seq = sequencer();
  let cols = 16, timers = [], count = 0;

  function sizes() {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    root.style.setProperty('--dw', (tall ? W * 0.9 : Math.min(W * 0.8, H * 1.9)) + 'px');
    root.style.setProperty('--cs', (tall ? W * 0.11 : Math.min(W, H) * 0.08) + 'px');
    root.style.setProperty('--gs', (tall ? W * 0.32 : Math.min(W, H) * 0.3) + 'px');
    Object.assign(clock.style, tall ? { left: '6%', top: '8%', right: 'auto', bottom: 'auto' } : { left: '4%', top: '6%', right: 'auto', bottom: 'auto' });
    Object.assign(glass.style, tall ? { right: '8%', bottom: '8%' } : { right: '5%', bottom: '6%' });
    const w = lcd.clientWidth, h = lcd.clientHeight;
    const fs = tall ? Math.min(h * 0.19, (w * 0.94) / (11 * 0.55)) : Math.min(h * 0.34, (w * 0.94) / (16 * 0.55));
    lcd.style.setProperty('--fs', fs + 'px');
    cols = Math.max(10, Math.floor((w * 0.94) / (fs * 0.52)));
  }
  const ro = new ResizeObserver(sizes);
  ro.observe(lcd); ro.observe(root);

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
    // each buzz walks it a little further across the table, until a hand nudges it back
    drift = drift > 3 ? 0 : drift + 1;
    dev.style.translate = `${drift * 1.4}% ${drift * 0.6}%`;
    dev.style.rotate = `${drift * (strong ? -1.4 : -0.9)}deg`;
  }
  function pressBtn(i) { btns[i].classList.add('down'); setTimeout(() => btns[i].classList.remove('down'), 140); }
  const hhmm = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const caller = () => `555-${String(Math.floor(rand(1000, 9999)))}`;

  function onLine(l) {
    const alive = seq.next();
    tq.q.length = 0;
    tl.textContent = hhmm();
    clock.textContent = hhmm();
    tm.innerHTML = '';
    if (l.isGap) { tr.textContent = ''; bl.textContent = ''; br.textContent = ''; lcd.classList.remove('lit'); root.classList.remove('lit'); show([hhmm(), 'NO NEW MSG']); return; }
    count++;
    tr.innerHTML = `${ENV}${String(count).padStart(2, '0')}`;
    tm.innerHTML = l.isChorus ? BELL : '';
    bl.textContent = l.isChorus ? 'URGENT' : caller();
    br.textContent = `${count}/${Math.max(count, 20)}`;
    if (count % 2) pressBtn(0); else pressBtn(1);
    const urgentStart = l.isChorus && !l.prevLine?.isChorus;
    // each page its own look: a face, a size, an alignment, and now and then another backlight
    const face = l.text.length < 18 ? pick(['', 'f-big', 'f-px']) : l.text.length < 34 ? pick(['', '', 'f-px', 'f-8b']) : '';
    rowsEl.className = 'rows ' + face + ' ' + pick(['', '', 'a-c', 'a-r']);
    const tint = l.isChorus ? '' : pick(['', '', '', 'amber', 'ice']);
    ['amber', 'ice'].forEach((t) => { lcd.classList.toggle(t, t === tint); root.classList.toggle(t, t === tint); });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) anim(rowsEl, [{ opacity: 0, filter: 'blur(4px)', transform: `translateX(${pick([-6, 6])}%)` }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 260, easing: 'steps(5)' });
    const saved = cols;
    cols = Math.max(8, Math.floor(saved * (face === 'f-big' ? 0.78 : face === 'f-8b' ? 1.1 : face === 'f-px' ? 0.8 : 1)));
    const rows = wrapCols(l.isChorus ? '*** ' + l.text + ' ***' : l.text);
    cols = saved;
    const pages = [];
    const per1 = root.clientWidth < root.clientHeight ? 4 : 2;
    for (let i = 0; i < rows.length; i += per1) pages.push(rows.slice(i, i + per1));
    buzz(l.isChorus);
    lcd.classList.add('lit');
    root.classList.add('lit');
    (later(() => { if (alive()) { lcd.classList.toggle('lit', !!l.isChorus); root.classList.toggle('lit', !!l.isChorus); } }, l.isChorus ? 2200 : 1400));
    let lead = 0;
    if (urgentStart) {
      // urgent: the numeric code comes first, flashing
      lcd.classList.remove('urgent'); void lcd.offsetWidth; lcd.classList.add('urgent');
      rowsEl.textContent = '';
      el('div', 'code', rowsEl, pick(CODES) + '  ' + pick(CODES));
      lead = Math.min(1100, l.duration * 0.3);
    }
    const per = Math.max(700, (l.duration * 0.92 - lead) / pages.length);
    pages.forEach((p, i) => (later(() => {
      if (!alive()) return;
      // characters print in quickly, like a slow LCD
      const full = p.join('\n');
      let k = 0;
      const step = () => { if (!alive()) return; k = Math.min(full.length, k + 3); show(full.slice(0, k).split('\n')); if (k < full.length) (later(step, 16)); };
      step();
    }, lead + i * per)));
  }

  return {
    meta: 'light',
    onLine,
    onTick({ dt }) { runDue(dt); },
    onBeat(b) { if (b.bar === 0 && b.level > 0.8) led.classList.add('on'), setTimeout(() => led.classList.remove('on'), 80); },
    onTrack() { count = 0; show(['', '']); clock.textContent = hhmm(); },
    destroy() { seq.cancel(); tq.q.length = 0; ro.disconnect(); },
  };
}
