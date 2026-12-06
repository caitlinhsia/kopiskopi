// Brick Phone: a chunky old keypad phone, close up. Each line gets thumbed
// out as a text message: keys light up as they're pressed (letters cycle
// before they land) and old messages scroll up the little green screen.
// Chorus = it sends, envelope and all; gaps = the clock and a blinking
// battery while you wait.
import { el, css, anim, rand, sequencer, clamp } from './lib.js';

css('t9', `
.sc-t9 { background: radial-gradient(ellipse at 50% 30%, #3b5a6b, #16242c 75%); overflow: hidden; }
.sc-t9 .phone { position: absolute; left: 50%; top: 3%; width: min(84vw, 80vh); aspect-ratio: 1 / 2.15; translate: -50% 0; border-radius: 9vmin 9vmin 7vmin 7vmin;
  background: linear-gradient(90deg, #22272c, #4a525a 18%, #3a4148 60%, #1c2024); box-shadow: 0 3vmin 6vmin rgba(0,0,0,.6), inset 0 .5vmin 0 rgba(255,255,255,.12); }
.sc-t9 .ear { position: absolute; left: 50%; top: 3.5%; width: 22%; height: 1.2%; translate: -50% 0; border-radius: 1vmin; background: #111; }
.sc-t9 .bezel { position: absolute; left: 9%; right: 9%; top: 7%; height: 34%; border-radius: 3vmin; background: #15191c; padding: 5%; }
.sc-t9 .lcd { position: relative; width: 100%; height: 100%; border-radius: 1vmin; overflow: hidden; background: #9bb27a; color: #1d2a14;
  box-shadow: inset 0 0 2vmin rgba(40,60,20,.6); font: 400 var(--fs, 28px)/1.05 'VT323', monospace; }
.sc-t9 .lcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 60%, rgba(40,60,20,.12) 61%) 0 0 / 3px 3px; pointer-events: none; }
.sc-t9 .bar { display: flex; justify-content: space-between; align-items: center; padding: .1em .35em; border-bottom: 2px solid #1d2a14; font-size: .75em; }
.sc-t9 .sig { display: flex; gap: 2px; align-items: flex-end; height: .8em; } .sc-t9 .sig i { width: .22em; background: #1d2a14; }
.sc-t9 .msgs { position: absolute; left: .35em; right: .35em; top: 1.4em; bottom: 1.25em; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
.sc-t9 .msg { margin-top: .3em; word-wrap: break-word; }
.sc-t9 .msg.old { opacity: .45; }
.sc-t9 .cur { display: inline-block; width: .5em; height: 1em; vertical-align: -.12em; background: #1d2a14; animation: t9-blink 1s steps(1) infinite; }
@keyframes t9-blink { 50% { opacity: 0; } }
.sc-t9 .soft { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; padding: .05em .35em; border-top: 2px solid #1d2a14; font-size: .75em; }
.sc-t9 .big { position: absolute; inset: 1.4em 0 1.25em; display: grid; place-items: center; font-size: 2.2em; }
.sc-t9 .env { position: absolute; left: 50%; top: 45%; width: 3em; height: 2em; translate: -50% -50%; border: 3px solid #1d2a14; background: #9bb27a; }
.sc-t9 .env::before { content: ''; position: absolute; inset: 0; background: linear-gradient(to bottom right, transparent 49%, #1d2a14 50%, transparent 53%), linear-gradient(to bottom left, transparent 49%, #1d2a14 50%, transparent 53%); background-size: 50% 100%; background-repeat: no-repeat; background-position: left, right; }
.sc-t9 .nav { position: absolute; left: 50%; top: 45%; width: 32%; height: 6%; translate: -50% 0; border-radius: 3vmin; background: linear-gradient(#5d666f, #2e3439); box-shadow: 0 .4vmin .6vmin rgba(0,0,0,.5); }
.sc-t9 .keys { position: absolute; left: 12%; right: 12%; top: 54%; bottom: 6%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4% 8%; }
.sc-t9 .key { border-radius: 40% 40% 50% 50% / 50%; background: linear-gradient(#e6e8ea, #b9bec3); color: #222; display: flex; flex-direction: column; align-items: center; justify-content: center;
  font: 700 calc(var(--kw) * .3)/1 'Schibsted Grotesk', sans-serif; box-shadow: 0 .5vmin 0 #6c7378, 0 .8vmin 1vmin rgba(0,0,0,.4); transition: background .12s, transform .08s; }
.sc-t9 .key small { font-size: .45em; letter-spacing: .1em; color: #555; }
.sc-t9 .key.on { background: linear-gradient(#d6f5a6, #9fd36a); transform: translateY(.4vmin); box-shadow: 0 .1vmin 0 #6c7378, 0 0 2vmin #b7ff6a; }
`);

const KEYS = [['1', '.,!?'], ['2', 'abc'], ['3', 'def'], ['4', 'ghi'], ['5', 'jkl'], ['6', 'mno'], ['7', 'pqrs'], ['8', 'tuv'], ['9', 'wxyz'], ['*', '+'], ['0', ' '], ['#', '']];

export default function t9(root, ctx) {
  root.classList.add('sc-t9');
  const phone = el('div', 'phone', root);
  el('div', 'ear', phone);
  const bezel = el('div', 'bezel', phone);
  const lcd = el('div', 'lcd', bezel);
  const bar = el('div', 'bar', lcd);
  const sig = el('span', 'sig', bar); [3, 5, 7, 9].forEach((h) => (el('i', '', sig).style.height = h * 10 + '%'));
  const title = el('span', '', bar, 'Message');
  const batt = el('span', '', bar, '▮▮▮');
  const msgs = el('div', 'msgs', lcd);
  const soft = el('div', 'soft', lcd);
  el('span', '', soft, 'Options'); el('span', '', soft, 'Back');
  el('div', 'nav', phone);
  const keys = el('div', 'keys', phone);
  const keyEls = {};
  KEYS.forEach(([n, l]) => { const k = el('div', 'key', keys); k.append(n); el('small', '', k, l.toUpperCase() || ' '); keyEls[n] = k; for (const c of l) keyEls[c] = k; });
  const seq = sequencer();
  let big = null, timers = [], last = null;

  function sizes() {
    const w = lcd.clientWidth;
    lcd.style.setProperty('--fs', clamp(w / 10, 16, 52) + 'px');
    keys.style.setProperty('--kw', keys.clientWidth / 3 + 'px');
  }
  new ResizeObserver(sizes).observe(phone);

  function press(ch) {
    const k = keyEls[ch.toLowerCase()] || keyEls['1'];
    k.classList.add('on');
    setTimeout(() => k.classList.remove('on'), 90);
  }

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function onLine(l) {
    const alive = seq.next();
    clearTimers();
    if (last) { last.el.textContent = last.text; last = null; }
    big?.remove(); big = null;
    msgs.querySelectorAll('.cur').forEach((c) => c.remove());
    msgs.querySelectorAll('.msg').forEach((m) => m.classList.add('old'));
    while (msgs.children.length > 4) msgs.firstChild.remove();
    title.textContent = 'Message';
    if (l.isGap) {
      const d = new Date();
      big = el('div', 'big', lcd, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
      msgs.textContent = '';
      return;
    }
    const m = el('div', 'msg', msgs);
    const txt = el('span', '', m);
    const cur = el('span', 'cur', m);
    last = { el: txt, text: l.text };
    const chars = [...l.text];
    const span = clamp(l.duration * 0.6, 400, 3200);
    const per = span / Math.max(1, chars.length);
    chars.forEach((ch, i) => {
      timers.push(setTimeout(() => {
        if (!alive()) return;
        press(ch);
        // multi-tap: flash the earlier letters on the same key first
        const k = KEYS.find(([, ls]) => ls.includes(ch.toLowerCase()));
        const pos = k ? k[1].indexOf(ch.toLowerCase()) : 0;
        if (pos > 0 && per > 60) {
          const prev = k[1][Math.max(0, pos - 1)];
          txt.textContent += ch === ch.toUpperCase() ? prev.toUpperCase() : prev;
          timers.push(setTimeout(() => { if (alive()) { txt.textContent = txt.textContent.slice(0, -1) + ch; press(ch); } }, per * 0.45));
        } else txt.textContent += ch;
      }, i * per));
    });
    title.textContent = `${chars.length}/160`;
    if (l.isChorus) timers.push(setTimeout(() => {
      if (!alive()) return;
      cur.remove();
      title.textContent = 'Sending…';
      const e = el('div', 'env', lcd);
      anim(e, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(0,0) scale(1.1)', offset: 0.3 }, { transform: 'translate(160%, -160%) scale(.4)', opacity: 0 }], { duration: 900, easing: 'ease-in' }).finished.then(() => { e.remove(); if (alive()) title.textContent = 'Sent ✓'; });
    }, span + 150));
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { if (b.bar === 0) batt.style.opacity = big ? (batt.style.opacity === '0' ? 1 : 0) : 1; },
    onTrack() { clearTimers(); msgs.textContent = ''; big?.remove(); big = null; },
    destroy() { seq.cancel(); clearTimers(); },
  };
}
