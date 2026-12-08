// Brick Phone: a chunky old keypad phone, close up. Each line gets thumbed
// out as a text: keys glow as they're pressed (letters cycle through the
// multi-tap before they land), the backlight wakes while you type and
// fades when you stop, and old messages scroll up the green screen. When
// the chorus comes in a text arrives first: the phone buzzes across the
// desk and the envelope blinks. Every sent line goes with a little progress
// bar. In the instrumental gaps you play snake.
import { el, css, anim, rand, pick, chance, sequencer, clamp, svg, useFonts } from './lib.js';

css('t9', `
.sc-t9 { overflow: hidden; background: radial-gradient(ellipse at 40% 20%, #4d6e7c, #18262e 70%, #0c1418); }
.sc-t9 .grain { position: absolute; inset: 0; opacity: .35; background: repeating-linear-gradient(115deg, rgba(255,255,255,.03) 0 2px, transparent 2px 6px); }
.sc-t9 .rig { position: absolute; left: 50%; top: var(--top, 3%); width: var(--pw); translate: -50% 0; rotate: var(--rz, -4deg); }
.sc-t9 .phone { position: relative; width: 100%; aspect-ratio: 1 / 2.15; border-radius: 22% 22% 17% 17% / 10% 10% 8% 8%;
  background: linear-gradient(90deg, #1d2226, #4a535b 14%, #3b434a 55%, #262c31 85%, #15191c);
  box-shadow: calc(var(--pw) * -.04) calc(var(--pw) * .1) calc(var(--pw) * .14) rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.18), inset 0 -3px 0 rgba(0,0,0,.4); }
.sc-t9 .phone::before { content: ''; position: absolute; left: 6%; top: 2%; width: 20%; height: 60%; border-radius: 50%; background: linear-gradient(90deg, rgba(255,255,255,.1), transparent); filter: blur(4px); pointer-events: none; }
.sc-t9 .ant { position: absolute; right: 12%; bottom: 99%; width: 11%; height: calc(var(--pw) * .2); border-radius: 40% 40% 10% 10% / 20% 20% 5% 5%; background: linear-gradient(90deg, #15181b, #3a4147, #15181b); box-shadow: inset 0 3px 0 rgba(255,255,255,.12); }
.sc-t9 .ear { position: absolute; left: 50%; top: 3.2%; width: 26%; height: 1.4%; translate: -50% 0; border-radius: 99px; background: repeating-linear-gradient(90deg, #0b0d0f 0 3px, #22272b 3px 5px); box-shadow: inset 0 1px 2px #000; }
.sc-t9 .brand { position: absolute; left: 0; right: 0; top: 5.2%; text-align: center; font: 700 calc(var(--pw) * .032) / 1 'Inter Tight', sans-serif; letter-spacing: .35em; color: #8c97a0; }
.sc-t9 .bezel { position: absolute; left: 9%; right: 9%; top: 8%; height: 33%; border-radius: 9%; background: linear-gradient(#0f1214, #1c2125); padding: 5.5%; box-shadow: inset 0 2px 6px #000, 0 1px 0 rgba(255,255,255,.12); }
.sc-t9 .lcd { position: relative; width: 100%; height: 100%; border-radius: 3%; overflow: hidden; color: #17220f; font: 400 var(--fs, 28px)/1.02 'VT323', monospace;
  background: #87a067; box-shadow: inset 0 0 calc(var(--pw) * .05) rgba(30,45,15,.7); transition: background .5s, box-shadow .5s; }
.sc-t9 .lcd.lit { background: #b6dc7a; box-shadow: inset 0 0 calc(var(--pw) * .04) rgba(40,70,10,.45), 0 0 calc(var(--pw) * .06) rgba(170,255,90,.35); }
.sc-t9 .lcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(30,45,15,.14) 56%) 0 0 / 3px 3px, linear-gradient(160deg, rgba(255,255,255,.18), transparent 40%); pointer-events: none; z-index: 5; }
.sc-t9 .bar { display: flex; justify-content: space-between; align-items: center; padding: .08em .3em 0; height: 1.05em; font-size: .7em; }
.sc-t9 .sig, .sc-t9 .bat { display: flex; gap: 2px; align-items: flex-end; height: .75em; }
.sc-t9 .sig i { width: .2em; background: #17220f; transition: opacity .3s; }
.sc-t9 .bat { align-items: stretch; width: 1.5em; padding: 2px; border: 2px solid #17220f; border-radius: 2px; position: relative; gap: 1px; }
.sc-t9 .bat::after { content: ''; position: absolute; right: -5px; top: 25%; height: 50%; width: 3px; background: #17220f; }
.sc-t9 .bat i { flex: 1; background: #17220f; }
.sc-t9 .ttl { font-family: 'VT323', monospace; letter-spacing: .02em; }
.sc-t9 .msgs { position: absolute; left: .32em; right: .32em; top: 1.25em; bottom: 1.15em; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
.sc-t9 .msg { margin-top: .25em; word-wrap: break-word; }
.sc-t9 .msg.old { opacity: .4; font-size: .8em; }
.sc-t9 .msg.in { padding: .05em .25em; background: #17220f; color: #b6dc7a; border-radius: 2px; }
.sc-t9 .msg.old.in { background: none; color: inherit; border-left: 3px solid #17220f; }
.sc-t9 .msg.f-px { font-family: 'Silkscreen', monospace; font-size: .78em; line-height: 1.2; letter-spacing: .02em; }
.sc-t9 .msg.f-8b { font-family: 'Press Start 2P', monospace; font-size: .5em; line-height: 1.5; }
.sc-t9 .msg.f-big { font-size: 1.35em; line-height: .95; }
.sc-t9 .msg.c-r { text-align: right; } .sc-t9 .msg.c-c { text-align: center; }
.sc-t9 .msg.old[class] { font-size: .7em; line-height: 1.05; }
.sc-t9 .rig { transition: rotate 1.4s cubic-bezier(.22,1,.36,1), translate 1.4s cubic-bezier(.22,1,.36,1), scale 1.4s cubic-bezier(.22,1,.36,1); }
.sc-t9 .cur { display: inline-block; width: .45em; height: .95em; vertical-align: -.1em; background: #17220f; animation: t9-blink 1s steps(1) infinite; }
@keyframes t9-blink { 50% { opacity: 0; } }
.sc-t9 .soft { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; padding: 0 .32em; height: 1.05em; align-items: center; border-top: 2px solid #17220f; font-size: .7em; background: inherit; z-index: 2; }
.sc-t9 .card { position: absolute; inset: 1.15em 0 1.05em; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .15em; background: inherit; z-index: 3; text-align: center; }
.sc-t9 .card .big { font-size: 2.3em; line-height: .9; }
.sc-t9 .card svg { width: 2.6em; fill: none; stroke: #17220f; stroke-width: 2.2; }
.sc-t9 .prog { width: 70%; height: .45em; border: 2px solid #17220f; padding: 1px; }
.sc-t9 .prog i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #17220f 0 .3em, transparent .3em .4em); }
.sc-t9 canvas.snake { position: absolute; left: 0; top: 1.15em; width: 100%; height: calc(100% - 2.2em); z-index: 3; image-rendering: pixelated; }
.sc-t9 .nav { position: absolute; left: 50%; top: 44.5%; width: 46%; height: 7%; translate: -50% 0; border-radius: 50% / 60%;
  background: radial-gradient(ellipse at 50% 30%, #6c7680, #2b3136 70%); box-shadow: 0 3px 5px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.2); }
.sc-t9 .nav::after { content: ''; position: absolute; left: 30%; right: 30%; top: 30%; bottom: 30%; border-radius: 50%; background: linear-gradient(#4b545c, #2a3035); }
.sc-t9 .sk { position: absolute; top: 45%; width: 14%; height: 4.5%; border-radius: 40%; background: linear-gradient(#5b646c, #30363b); box-shadow: 0 3px 4px rgba(0,0,0,.45); }
.sc-t9 .keys { position: absolute; left: 11%; right: 11%; top: 55%; bottom: 5%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4.5% 7%; }
.sc-t9 .key { border-radius: 42% 42% 50% 50% / 55% 55% 45% 45%; color: #24292d; display: flex; flex-direction: column; align-items: center; justify-content: center;
  font: 700 calc(var(--kw) * .3)/1 'Schibsted Grotesk', sans-serif; background: linear-gradient(#eef0f1, #b4babf);
  box-shadow: 0 calc(var(--kw) * .05) 0 #646b70, 0 calc(var(--kw) * .09) calc(var(--kw) * .1) rgba(0,0,0,.45), inset 0 2px 0 #fff; transition: background .12s, transform .07s, box-shadow .07s, color .3s; }
.sc-t9 .key small { font-size: .42em; letter-spacing: .12em; color: #59616a; margin-top: .1em; }
.sc-t9 .phone.lit .key { color: #2c5e10; box-shadow: 0 calc(var(--kw) * .05) 0 #646b70, 0 calc(var(--kw) * .09) calc(var(--kw) * .1) rgba(0,0,0,.45), inset 0 2px 0 #fff, 0 0 calc(var(--kw) * .12) rgba(150,255,80,.35); }
.sc-t9 .key.on { background: linear-gradient(#e2ffb4, #9fdc5e); transform: translateY(calc(var(--kw) * .045)); box-shadow: 0 calc(var(--kw) * .008) 0 #646b70, 0 0 calc(var(--kw) * .25) #b7ff6a; }
.sc-t9 .ring { position: absolute; right: 2%; top: 4%; width: 34%; aspect-ratio: 1; pointer-events: none; overflow: visible; }
.sc-t9 .ring path { fill: none; stroke: rgba(210,255,170,.85); stroke-width: 5; stroke-linecap: round; opacity: 0; }
@media (prefers-reduced-motion: reduce) { .sc-t9 .cur { animation: none; } }
`);

const KEYS = [['1', '.,!?\'1'], ['2', 'abc2'], ['3', 'def3'], ['4', 'ghi4'], ['5', 'jkl5'], ['6', 'mno6'], ['7', 'pqrs7'], ['8', 'tuv8'], ['9', 'wxyz9'], ['*', '+*'], ['0', ' 0'], ['#', '#']];
const ENV = 'M4 8h40v26H4zM4 8l20 15 20-15';

export default function t9(root, ctx) {
  root.classList.add('sc-t9');
  useFonts('Silkscreen');
  el('div', 'grain', root);
  const rig = el('div', 'rig', root);
  const phone = el('div', 'phone', rig);
  el('div', 'ant', phone);
  el('div', 'ear', phone);
  el('div', 'brand', phone, 'KOPITEL');
  const bezel = el('div', 'bezel', phone);
  const lcd = el('div', 'lcd', bezel);
  const bar = el('div', 'bar', lcd);
  const sig = el('span', 'sig', bar);
  const sigBars = [3, 5, 7, 9].map((h) => { const i = el('i', '', sig); i.style.height = h * 10 + '%'; return i; });
  const title = el('span', 'ttl', bar, 'KOPI TEL');
  const bat = el('span', 'bat', bar);
  const batBars = [0, 1, 2, 3].map(() => el('i', '', bat));
  const msgs = el('div', 'msgs', lcd);
  const soft = el('div', 'soft', lcd);
  const softL = el('span', '', soft, 'Options'), softR = el('span', '', soft, 'Back');
  el('div', 'nav', phone);
  el('div', 'sk', phone).style.left = '12%';
  el('div', 'sk', phone).style.right = '12%';
  const keys = el('div', 'keys', phone);
  const keyEls = {};
  KEYS.forEach(([n, l]) => { const k = el('div', 'key', keys); k.append(n); el('small', '', k, l.replace(/\d|[*#]/g, '').trim().toUpperCase().slice(0, 4) || (n === '0' ? '␣' : ' ')); keyEls[n] = k; for (const c of l) keyEls[c] = keyEls[c] || k; });
  const ring = svg('svg', { class: 'ring', viewBox: '0 0 100 100' }, rig);
  const arcs = [20, 34, 48].map((r) => svg('path', { d: `M${50 - r * 0.2} ${50 - r} A ${r} ${r} 0 0 1 ${50 + r} ${50 + r * 0.2}` }, ring));

  const seq = sequencer();
  let card = null, timers = [], last = null, litT = 0, snake = null, playing = true, tall = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function size() {
    const W = root.clientWidth, H = root.clientHeight;
    tall = W < H;
    // a close-up: the keypad runs off the bottom so the screen is big
    const pw = tall ? Math.min(W * 1.08, H * 0.52) : Math.min(W * 0.5, H * 0.8);
    root.style.setProperty('--pw', pw + 'px');
    root.style.setProperty('--top', tall ? '7%' : '6%');
    root.style.setProperty('--rz', tall ? '-2deg' : '-5deg');
    requestAnimationFrame(() => {
      lcd.style.setProperty('--fs', clamp(lcd.clientWidth / 9.5, 16, 64) + 'px');
      keys.style.setProperty('--kw', keys.clientWidth / 3 + 'px');
    });
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function wake() { litT = 2.2; lcd.classList.add('lit'); phone.classList.add('lit'); }
  function press(ch) {
    wake();
    const k = keyEls[ch.toLowerCase()] || keyEls['1'];
    k.classList.add('on');
    later(() => k.classList.remove('on'), 95);
  }
  // timers that run on the song's clock, so pausing freezes typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const runDue = (dt) => { tq.t += dt; let guard = 0; while (guard++ < 64) { let i = -1; for (let k = 0; k < tq.q.length; k++) if (tq.q[k].at <= tq.t && (i < 0 || tq.q[k].at < tq.q[i].at)) i = k; if (i < 0) break; const [j] = tq.q.splice(i, 1); try { j.fn(); } catch (e) { console.error(e); } } };
  function clearTimers() { tq.q.length = 0; }
  function showCard(build, ms) {
    card?.remove();
    card = el('div', 'card', lcd);
    build(card);
    if (ms) { const c = card; later(() => { if (card === c) { c.remove(); card = null; } }, ms); }
    return card;
  }

  // the phone buzzes across the desk and the screen says a text came in
  function buzz() {
    wake();
    title.textContent = '1 Message';
    showCard((c) => { const s = svg('svg', { viewBox: '0 0 48 42' }, c); svg('path', { d: ENV }, s); el('div', '', c, 'Message received'); }, 900);
    if (reduce) return;
    const jit = [...Array(14)].map((_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * rand(0.4, 1.2)}%, ${rand(-0.3, 0.3)}%) rotate(${(i % 2 ? 1 : -1) * 0.8}deg)` }));
    anim(phone, [...jit, { transform: 'none' }], { duration: 700, easing: 'linear' });
    arcs.forEach((a, i) => anim(a, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 500, delay: i * 90, iterations: 2 }));
  }

  // snake, for the instrumental: a little grid game on the LCD
  function startSnake() {
    const cv = el('canvas', 'snake', lcd);
    const cols = 22, rows = 11;
    cv.width = cols; cv.height = rows;
    const g = cv.getContext('2d');
    const body = [[5, 5], [4, 5], [3, 5], [2, 5]];
    let dir = [1, 0], food = [14, 4], acc = 0, score = 0;
    const draw = () => {
      g.clearRect(0, 0, cols, rows);
      g.fillStyle = '#17220f';
      body.forEach(([x, y]) => g.fillRect(x, y, 1, 1));
      if ((performance.now() / 250 | 0) % 2) g.fillRect(food[0], food[1], 1, 1);
    };
    snake = {
      cv,
      step(dt) {
        acc += dt;
        if (acc < 0.12) return draw();
        acc = 0;
        const [hx, hy] = body[0];
        // steer toward the food, the way you would with 2 4 6 8
        const want = Math.abs(food[0] - hx) > Math.abs(food[1] - hy) ? [Math.sign(food[0] - hx), 0] : [0, Math.sign(food[1] - hy)];
        if (want[0] !== -dir[0] || want[1] !== -dir[1]) { if (want[0] !== dir[0] || want[1] !== dir[1]) press(want[0] > 0 ? '6' : want[0] < 0 ? '4' : want[1] > 0 ? '8' : '2'); dir = want; }
        const nh = [(hx + dir[0] + cols) % cols, (hy + dir[1] + rows) % rows];
        body.unshift(nh);
        if (nh[0] === food[0] && nh[1] === food[1]) { score += 9; title.textContent = `Score ${score}`; food = [Math.floor(rand(1, cols - 1)), Math.floor(rand(1, rows - 1))]; }
        else body.pop();
        draw();
      },
    };
    title.textContent = 'Score 0';
    softL.textContent = 'Pause'; softR.textContent = 'Exit';
    draw();
  }
  function stopSnake() { snake?.cv.remove(); snake = null; softL.textContent = 'Options'; softR.textContent = 'Back'; }

  function onLine(l) {
    const alive = seq.next();
    clearTimers();
    stopSnake();
    if (last) { last.el.textContent = last.text; last = null; }
    card?.remove(); card = null;
    msgs.querySelectorAll('.cur').forEach((c) => c.remove());
    msgs.querySelectorAll('.msg').forEach((m) => m.classList.add('old'));
    while (msgs.children.length > 3) msgs.firstChild.remove();
    title.textContent = 'KOPI TEL';
    if (l.isGap) {
      if (l.duration > 3500) startSnake();
      else showCard((c) => { const d = new Date(); el('div', 'big', c, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`); }, 0);
      return;
    }
    const incoming = l.isChorus && !l.prevLine?.isChorus;
    let delay = 0;
    if (incoming) { buzz(); delay = 950; }
    const fromThem = incoming || (l.isChorus && l.index % 2);
    later(() => {
      if (!alive()) return;
      // each message its own look: font, size, alignment; the phone at a new angle
      const face = l.isChorus && l.text.length < 26 ? ' f-big' : l.text.length < 22 ? pick(['', ' f-big', ' f-px']) : l.text.length < 40 ? pick(['', '', ' f-px', ' f-8b']) : '';
      const align = fromThem ? '' : pick(['', '', ' c-c', ' c-r']);
      const m = el('div', 'msg' + (fromThem ? ' in' : '') + face + align, msgs);
      if (!reduce) {
        rig.style.rotate = (tall ? rand(-4, 1) : rand(-9, -1)).toFixed(1) + 'deg';
        rig.style.translate = `calc(-50% + ${rand(-4, 4).toFixed(1)}%) ${rand(-2, 2).toFixed(1)}%`;
        rig.style.scale = (l.isChorus ? rand(1.03, 1.08) : rand(0.97, 1.02)).toFixed(3);
        anim(m, [{ opacity: 0, filter: 'blur(3px)', transform: 'translateY(40%)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: fromThem ? 380 : 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      const txt = el('span', '', m);
      last = { el: txt, text: l.text };
      if (fromThem) {
        // a received text appears whole, the screen lit
        txt.textContent = l.text;
        wake();
        title.textContent = 'Inbox';
        return;
      }
      el('span', 'cur', m);
      const chars = [...l.text];
      const span = clamp(l.duration * 0.55 - delay, 400, 3000);
      const per = span / Math.max(1, chars.length);
      title.textContent = '160';
      chars.forEach((ch, i) => later(() => {
        if (!alive()) return;
        press(ch);
        // multi-tap: the earlier letters on the same key flash up first
        const k = KEYS.find(([, ls]) => ls.includes(ch.toLowerCase()));
        const pos = k ? k[1].indexOf(ch.toLowerCase()) : 0;
        if (pos > 0 && per > 60) {
          const prev = k[1][pos - 1];
          txt.textContent += ch === ch.toUpperCase() ? prev.toUpperCase() : prev;
          later(() => { if (alive()) { txt.textContent = txt.textContent.slice(0, -1) + ch; press(ch); } }, per * 0.45);
        } else txt.textContent += ch;
        title.textContent = String(160 - txt.textContent.length);
      }, i * per));
      // then it sends
      if (l.duration - delay > span + 1100) later(() => {
        if (!alive()) return;
        m.querySelector('.cur')?.remove();
        const c = showCard((c) => { el('div', '', c, 'Sending'); el('i', '', el('div', 'prog', c)); }, 0);
        const bar = c.querySelector('.prog i');
        anim(bar, [{ width: '0%' }, { width: '100%' }], { duration: 650, easing: 'steps(8)', fill: 'forwards' }).finished.then(() => {
          if (!alive() || card !== c) return;
          c.textContent = '';
          const s = svg('svg', { viewBox: '0 0 48 42' }, c); svg('path', { d: ENV }, s);
          el('div', '', c, 'Message sent');
          later(() => { if (card === c) { c.remove(); card = null; } }, 600);
        }, () => {});
      }, span + 250);
    }, delay);
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { if (b.bar === 0 && !snake) sigBars.forEach((s, i) => (s.style.opacity = i < 2 + Math.floor(rand(0, 3)) ? 1 : 0.2)); },
    onTick({ dt }) {
      runDue(dt);
      if (litT > 0) { litT -= dt; if (litT <= 0) { lcd.classList.remove('lit'); phone.classList.remove('lit'); } }
      snake?.step(dt);
    },
    onPause(paused) { playing = !paused; },
    onTrack() { clearTimers(); stopSnake(); msgs.textContent = ''; card?.remove(); card = null; batBars.forEach((b, i) => (b.style.opacity = i < pick([3, 4, 4]) ? 1 : 0.15)); },
    onReset() { clearTimers(); stopSnake(); msgs.textContent = ''; },
    destroy() { seq.cancel(); clearTimers(); ro.disconnect(); },
  };
}
