// Answering Machine: every line is a new message. The counter flips, the
// light blinks, BEEP, and the LCD transcribes the words as they're "heard",
// guessing first and then correcting. The speaker pulses and the tape turns.
import { el, css, anim, sleep, rand, pick, chance, sequencer, fitRows, fontReady, clamp } from './lib.js';

css('voicemail', `
.sc-voicemail { display: grid; place-items: center; perspective: 1400px;
  background: radial-gradient(ellipse at 70% 0%, rgba(255,210,150,.35), transparent 50%), linear-gradient(#1d1814, #0d0a08); }
.sc-voicemail .table { position: absolute; left: -10%; right: -10%; bottom: -10%; height: 45%; background: linear-gradient(#3b2a1e, #22170f); transform: perspective(600px) rotateX(40deg); transform-origin: bottom; }
.sc-voicemail .machine { position: relative; width: min(92vw, 150vh); aspect-ratio: 1.75; transform: rotateX(16deg); transform-style: preserve-3d;
  border-radius: 3% / 5%; background: linear-gradient(#e8e1d3, #cfc6b4); box-shadow: 0 6px 0 #a59c8a, 0 40px 60px rgba(0,0,0,.6), inset 0 2px 0 #fff; padding: 3%;
  display: grid; grid-template-columns: 1fr 34%; grid-template-rows: 58% 1fr; gap: 4%; }
.sc-voicemail .lcd { grid-column: 1 / 3; position: relative; border-radius: 1.2%; padding: 2% 3%; overflow: hidden;
  background: #9fb26a; box-shadow: inset 0 0 0 6px #2c2c2a, inset 0 0 0 9px #555, inset 0 0 40px rgba(0,0,0,.35);
  color: #1d2a12; font-family: 'VT323', monospace; display: flex; flex-direction: column; }
.sc-voicemail .lcd::after { content: ''; position: absolute; inset: 9px; pointer-events: none;
  background: repeating-linear-gradient(0deg, rgba(0,0,0,.06) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 1px, transparent 1px 3px); }
.sc-voicemail .lcd.flash { background: #d8ef8a; }
.sc-voicemail .hdr { display: flex; justify-content: space-between; font-size: min(3vw, 5vh); opacity: .85; border-bottom: 2px dashed rgba(29,42,18,.4); padding-bottom: 1%; }
.sc-voicemail .txt { flex: 1; min-height: 0; overflow: hidden; display: flex; flex-wrap: wrap; align-items: center; align-content: center; font-size: var(--fs, 40px); line-height: 1.05; text-shadow: 2px 2px 0 rgba(0,0,0,.12); }
.sc-voicemail .txt .w { margin-right: .3em; transition: color .2s, opacity .2s; }
.sc-voicemail .txt .w.guess { opacity: .45; font-style: italic; }
.sc-voicemail .txt.chorus { text-decoration: underline 3px; text-underline-offset: 6px; }
.sc-voicemail .left { display: grid; grid-template-columns: auto 1fr; gap: 6%; align-items: center; }
.sc-voicemail .seg { background: #1a0b08; padding: 6% 10%; border-radius: 6px; font: 400 min(9vw, 15vh)/1 'VT323', monospace; color: #ff2a1a;
  text-shadow: 0 0 8px #ff2a1a, 0 0 22px #ff2a1a; box-shadow: inset 0 2px 8px #000; min-width: 2.2ch; text-align: center; }
.sc-voicemail .seg.off { color: #3a0e08; text-shadow: none; }
.sc-voicemail .btns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8%; }
.sc-voicemail .btn { aspect-ratio: 1.6; border-radius: 10%; background: linear-gradient(#5d5a55, #3b3935); box-shadow: 0 4px 0 #222; color: #ddd;
  font: 500 min(1.2vw, 2vh) 'DM Mono', monospace; display: grid; place-items: center; letter-spacing: .05em; }
.sc-voicemail .btn.play { background: linear-gradient(#e44b2f, #a8301b); box-shadow: 0 4px 0 #6b1d10; }
.sc-voicemail .btn.down { transform: translateY(3px); box-shadow: 0 1px 0 #222; }
.sc-voicemail .led { width: 18%; aspect-ratio: 1; border-radius: 50%; background: #4a1008; margin-left: 4%; box-shadow: inset 0 1px 3px #000; }
.sc-voicemail .led.on { background: #ff3b1f; box-shadow: 0 0 10px #ff3b1f, 0 0 30px #ff3b1f; }
.sc-voicemail .right { display: grid; grid-template-columns: 1fr 1fr; gap: 6%; align-items: center; }
.sc-voicemail .grille { position: relative; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, #333 1.5px, transparent 2px) 0 0 / 9px 9px, #bdb4a2; box-shadow: inset 0 2px 6px rgba(0,0,0,.4); }
.sc-voicemail .ring { position: absolute; inset: 0; border-radius: 50%; border: 3px solid rgba(255,255,255,.6); pointer-events: none; }
.sc-voicemail .cwin { aspect-ratio: 1.5; border-radius: 8px; background: #241a12; box-shadow: inset 0 0 0 4px #111; position: relative; overflow: hidden; }
.sc-voicemail .mreel { position: absolute; top: 50%; width: 32%; aspect-ratio: 1; border-radius: 50%; transform: translate(-50%,-50%);
  background: conic-gradient(#eee 0 15%, #999 15% 33%, #eee 33% 48%, #999 48% 66%, #eee 66% 81%, #999 81%); box-shadow: 0 0 0 6px #4a2a14; }
`);

/* the room around it: wallpaper, the corded phone it's wired to, the cord */
css('voicemail-room', `
.sc-voicemail .paper { position: absolute; inset: 0 0 40% 0; pointer-events: none; opacity: .5;
  background: radial-gradient(circle at 50% 50%, rgba(255,220,170,.06) 0 18%, transparent 19%) 0 0 / 46px 46px, repeating-linear-gradient(90deg, rgba(255,220,170,.035) 0 2px, transparent 2px 46px); }
.sc-voicemail .phone { position: absolute; width: var(--pw); aspect-ratio: 1.15; z-index: 0; }
.sc-voicemail .phone .base { position: absolute; inset: 22% 4% 0 4%; border-radius: 18% 18% 10% 10% / 26% 26% 10% 10%; background: linear-gradient(#e2dac9, #bfb49f);
  box-shadow: 0 5px 0 #9b917e, 0 28px 40px rgba(0,0,0,.55), inset 0 2px 0 rgba(255,255,255,.7); }
.sc-voicemail .phone .keys { position: absolute; left: 32%; right: 32%; top: 50%; bottom: 12%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 7%; }
.sc-voicemail .phone .keys i { border-radius: 22%; background: linear-gradient(#faf6ee, #d8cfbf); box-shadow: 0 2px 0 #9b917e; }
.sc-voicemail .phone .hand { position: absolute; left: 0; right: 0; top: 4%; height: 30%; transform-origin: 50% 100%; }
.sc-voicemail .phone .hand::before { content: ''; position: absolute; left: 14%; right: 14%; top: 34%; height: 36%; border-radius: 40px; background: linear-gradient(#ece4d4, #c6bba6); box-shadow: 0 6px 10px rgba(0,0,0,.35); }
.sc-voicemail .phone .hand b, .sc-voicemail .phone .hand u { position: absolute; top: 10%; width: 28%; height: 86%; border-radius: 30% 30% 40% 40%; background: linear-gradient(#efe8d9, #bdb29d); box-shadow: 0 8px 12px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.7); }
.sc-voicemail .phone .hand b { left: 0; } .sc-voicemail .phone .hand u { right: 0; }
.sc-voicemail .phone .lamp { position: absolute; right: 8%; top: 28%; width: 7%; aspect-ratio: 1; border-radius: 50%; background: #5a1a10; }
.sc-voicemail .phone .lamp.on { background: #ff4a2a; box-shadow: 0 0 10px #ff4a2a; }
.sc-voicemail .cord { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; overflow: visible; }
.sc-voicemail .cord path { fill: none; stroke: #cfc5b1; filter: drop-shadow(0 3px 3px rgba(0,0,0,.5)); stroke-linecap: round; }
.sc-voicemail .rings { position: absolute; font: 400 var(--rs, 22px)/1 'VT323', monospace; color: #ffd9a0; letter-spacing: .1em; pointer-events: none; text-shadow: 0 0 12px rgba(255,190,110,.6); }
.sc-voicemail .machine { z-index: 1; }
.sc-voicemail .tc { position: absolute; right: 4%; bottom: -1%; translate: 0 100%; display: flex; gap: 2px; padding: 2px 3px; border-radius: 3px; background: #111; }
.sc-voicemail .tc i { font: 400 min(2.2vw, 3.6vh)/1 'VT323', monospace; font-style: normal; color: #f2f2f2; background: linear-gradient(#333, #1a1a1a 50%, #2a2a2a 50%, #111); padding: 1px 3px; border-radius: 2px; }
.sc-voicemail .cwin { overflow: visible; }
.sc-voicemail .meter { display: flex; gap: 1.2%; height: 7%; margin-top: 1%; align-items: flex-end; }
.sc-voicemail .meter i { flex: 1; height: 100%; background: rgba(29,42,18,.14); }
.sc-voicemail .meter i.on { background: rgba(29,42,18,.8); }
.sc-voicemail .hdr .new { animation: vm-new 1s steps(1) infinite; margin-left: .8em; }
@keyframes vm-new { 50% { opacity: 0; } }
.sc-voicemail .txt.big { justify-content: center; flex-direction: column; flex-wrap: nowrap; }
.sc-voicemail .txt.big .now { font-size: var(--bs, 120px); line-height: .95; text-transform: uppercase; letter-spacing: .02em; }
.sc-voicemail .txt.big .under { font-size: calc(var(--fs) * .55); opacity: .55; margin-top: .3em; text-align: center; }
.sc-voicemail .txt.caps { justify-content: flex-start; text-transform: uppercase; }
.sc-voicemail .txt.caps::before { content: '>'; margin-right: .4em; opacity: .7; }
.sc-voicemail .txt .cur { display: inline-block; width: .42em; height: .9em; background: currentColor; animation: vm-new .8s steps(1) infinite; vertical-align: -.1em; }
`);

const GARBLE = '░▒▓?…';

export default function voicemail(root, ctx) {
  root.classList.add('sc-voicemail');
  el('div', 'paper', root);
  el('div', 'table', root);
  const cord = el('div', 'cord', root);
  const phone = el('div', 'phone', root);
  const hand = el('div', 'hand', phone);
  el('b', null, hand); el('u', null, hand);
  el('div', 'base', phone);
  const keys = el('div', 'keys', phone);
  for (let i = 0; i < 12; i++) el('i', null, keys);
  const plamp = el('div', 'lamp', phone);
  const m = el('div', 'machine', root);
  const lcd = el('div', 'lcd', m);
  const hdr = el('div', 'hdr', lcd);
  const hdrL = el('span', null, hdr, 'NO MESSAGES');
  const hdrR = el('span', null, hdr, '');
  const txt = el('div', 'txt', lcd);
  const meter = el('div', 'meter', lcd);
  const bars = Array.from({ length: 28 }, () => el('i', null, meter));
  const left = el('div', 'left', m);
  const seg = el('div', 'seg', left, '00');
  const btnsWrap = el('div', null, left);
  const led = el('div', 'led', btnsWrap);
  const btns = el('div', 'btns', btnsWrap);
  btns.style.marginTop = '8%';
  const bPlay = el('div', 'btn play', btns, 'PLAY');
  el('div', 'btn', btns, 'SAVE');
  el('div', 'btn', btns, 'ERASE');
  const right = el('div', 'right', m);
  const grille = el('div', 'grille', right);
  const cwin = el('div', 'cwin', right);
  const reels = [30, 70].map((x) => { const r = el('div', 'mreel', cwin); r.style.left = x + '%'; return r; });
  const tc = el('div', 'tc', cwin);
  const tcd = [0, 1, 2, 3].map(() => el('i', null, tc, '0'));
  let tape = 0;

  // place the phone beside the machine and run its cords
  function place() {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    const small = W < 520;
    m.style.width = tall ? 'min(92vw, 150vh)' : 'min(70vw, 112vh)';
    m.style.translate = tall ? '0 -12%' : '-12% -4%';
    const pw = tall ? W * 0.4 : Math.min(W * 0.2, H * 0.34);
    phone.style.setProperty('--pw', pw + 'px');
    if (tall) { phone.style.left = ''; phone.style.right = W * 0.08 + 'px'; phone.style.top = H * 0.6 + 'px'; }
    else { phone.style.left = ''; phone.style.right = W * 0.015 + 'px'; phone.style.top = H * 0.56 + 'px'; }
    phone.style.display = small && !tall ? 'none' : '';
    requestAnimationFrame(drawCord);
  }
  function coil(x0, y0, x1, y1, loops, r) {
    // a coiled cord: little loops along a sagging curve
    const pts = [];
    const n = loops * 10;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const sag = Math.sin(t * Math.PI) * Math.abs(x1 - x0) * 0.35 + 30 * Math.sin(t * Math.PI);
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + sag;
      const a = t * loops * Math.PI * 2;
      pts.push(`${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r * 0.6).toFixed(1)}`);
    }
    return 'M' + pts.join(' L');
  }
  function drawCord() {
    const R = root.getBoundingClientRect(), P = phone.getBoundingClientRect(), M = m.getBoundingClientRect();
    if (!P.width || phone.style.display === 'none') { cord.innerHTML = ''; return; }
    const hx = P.left - R.left + P.width * 0.08, hy = P.top - R.top + P.height * 0.3;
    const bx = P.left - R.left + P.width * 0.1, by = P.top - R.top + P.height * 0.85;
    const tall = R.width < R.height;
    const mx = tall ? M.left - R.left + M.width * 0.5 : M.right - R.left - 4, my = tall ? M.bottom - R.top - 6 : M.bottom - R.top - M.height * 0.2;
    const r = Math.max(3, P.width * 0.022);
    cord.innerHTML = `<svg class="cord" viewBox="0 0 ${R.width} ${R.height}"><path d="${coil(hx, hy, bx - P.width * 0.05, by, 9, r)}" stroke-width="${Math.max(1.5, r * 0.55)}"/><path d="M${mx},${my} C${mx + (tall ? 0 : 40)},${my + 60} ${bx - 80},${by + 30} ${bx},${by}" stroke-width="${Math.max(1.5, r * 0.4)}" opacity=".9"/></svg>`;
  }
  place();
  const ro = new ResizeObserver(place);
  ro.observe(root);

  // between verses the phone rings and nobody picks up
  let ringing = null;
  function ring() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || phone.style.display === 'none') return;
    stopRing();
    ringing = anim(hand, [{ transform: 'rotate(0)' }, { transform: 'translateY(-4%) rotate(-3deg)' }, { transform: 'translateY(-4%) rotate(3deg)' }, { transform: 'rotate(0)' }], { duration: 110, iterations: 12 });
    plamp.classList.add('on');
    const t = el('div', 'rings', root, 'RING  RING');
    const P = phone.getBoundingClientRect(), R = root.getBoundingClientRect();
    t.style.left = P.left - R.left + 'px'; t.style.top = P.top - R.top - 24 + 'px';
    t.style.setProperty('--rs', Math.max(14, P.width * 0.12) + 'px');
    anim(t, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 1800 }).finished.then(() => t.remove(), () => t.remove());
  }
  function stopRing() { ringing?.cancel(); ringing = null; plamp.classList.remove('on'); }

  const seq = sequencer();
  let count = 0, angle = 0, reelSpeed = 0, playing = false, blink = null;

  const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(' ', '').toUpperCase();
  const pulse = () => {
    const r = el('div', 'ring', grille);
    anim(r, [{ transform: 'scale(.4)', opacity: 0.9 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).finished.then(() => r.remove());
  };

  async function onLine(line) {
    const alive = seq.next();
    clearInterval(blink);
    led.classList.remove('on');
    if (line.isGap) {
      hdrL.textContent = 'END OF MESSAGE';
      hdrR.textContent = '';
      txt.innerHTML = '';
      el('span', null, txt, '— — — beeeeeep — — —');
      reelSpeed = 5;
      blink = setInterval(() => seg.classList.toggle('off'), 300);
      ring();
      return;
    }
    seg.classList.remove('off');
    stopRing();
    count = (count % 99) + 1;
    // each message gets its own screen: the chorus one word at a time, big;
    // now and then a typed log with a cursor; otherwise the transcript
    mode = line.isChorus ? 'big' : chance(0.3) ? 'caps' : 'std';
    // counter flips
    anim(seg, [{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], 260);
    setTimeout(() => (seg.textContent = String(count).padStart(2, '0')), 130);
    bPlay.classList.add('down');
    setTimeout(() => bPlay.classList.remove('down'), 160);
    // blink light + BEEP
    for (let i = 0; i < 2; i++) { led.classList.add('on'); await sleep(60); led.classList.remove('on'); await sleep(50); }
    if (!alive()) return;
    lcd.classList.add('flash');
    hdrL.textContent = line.repeat > 0 ? `MSG ${String(count).padStart(2, '0')} (REPEAT)` : `MESSAGE ${String(count).padStart(2, '0')}`;
    hdrR.textContent = line.isChorus ? '★ SAVED' : clock();
    if (line.repeat <= 0 && !line.isChorus) el('span', 'new', hdrL, 'NEW');
    txt.innerHTML = '';
    txt.className = 'txt' + (line.isChorus ? ' chorus' : '');
    el('span', null, txt, '** BEEP **');
    await sleep(160);
    lcd.classList.remove('flash');
    if (!alive()) return;
    led.classList.add('on');
    reelSpeed = 1;

    await fontReady("'VT323'");
    let { size } = fitRows(line.text, { family: "'VT323'", maxWidth: txt.clientWidth * 0.85, maxHeight: txt.clientHeight * 0.95, maxSize: txt.clientHeight * 0.45, lineHeight: 1.1 });
    txt.style.setProperty('--fs', size + 'px');
    txt.innerHTML = '';
    txt.className = 'txt' + (line.isChorus ? ' chorus' : '') + (mode !== 'std' ? ' ' + mode : '');
    if (mode === 'big') {
      // one huge word on the screen, the whole line small underneath
      const longest = line.words.reduce((a, w) => Math.max(a, w.length), 1);
      const bs = Math.min(txt.clientHeight * 0.62, (txt.clientWidth * 0.92) / (longest * 0.52));
      txt.style.setProperty('--bs', bs + 'px');
      bigNow = el('span', 'now', txt, '');
      const under = el('div', 'under', txt);
      spans = line.words.map((word) => { const w = el('span', 'w', under, word.toLowerCase()); w.style.visibility = 'hidden'; w._word = word; w._big = true; return w; });
      shown = -1;
      flush();
      return;
    }
    spans = line.words.map((word) => {
      const w = el('span', 'w guess', txt, chance(0.3) ? word.replace(/[aeiou]/gi, () => pick([...GARBLE])) : word.toLowerCase());
      w.style.visibility = 'hidden';
      w._word = word;
      return w;
    });
    // the guesses and word spacing can wrap wider than the measure: shrink to what's really there
    if (mode === 'caps') el('span', 'cur', txt);
    for (let i = 0; i < 12 && txt.scrollHeight > txt.clientHeight + 1 && size > 14; i++) { size *= 0.92; txt.style.setProperty('--fs', size + 'px'); }
    shown = -1;
    flush();
  }

  // Words appear exactly when they're sung (engine word timing).
  let spans = [], shown = -1, want = -1, mode = 'std', bigNow = null, level = 0;
  function flush() {
    while (shown < want && shown + 1 < spans.length) {
      const w = spans[++shown];
      w.style.visibility = 'visible';
      pulse();
      level = 1;
      if (w._big) { bigNow.textContent = w._word; anim(bigNow, [{ transform: 'scale(1.18)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 160, easing: 'steps(3)' }); continue; }
      const per = Math.max(120, (ctx.beat?.period || 500) * 0.5);
      setTimeout(() => { w.textContent = w._word; w.classList.remove('guess'); }, per * rand(0.6, 1.3));
    }
  }

  return {
    meta: 'light',
    onTrack() { count = 0; tape = 0; seg.textContent = '00'; txt.innerHTML = ''; hdrL.textContent = 'NEW MESSAGES'; },
    onLine(l) { spans = []; shown = -1; want = -1; return onLine(l); },
    onWord({ index }) { want = index; flush(); },
    onBeat(b) { if (b.bar === 0) { led.classList.add('on'); setTimeout(() => led.classList.remove('on'), 90); } },
    onReset() { txt.innerHTML = ''; },
    onPause(p) {
      playing = !p;
      if (p) { hdrR.textContent = 'PAUSED'; }
    },
    onTick({ dt, beat }) {
      if (playing) { angle += dt * 300 * reelSpeed; tape += dt * 3.1 * reelSpeed; }
      const t = String(Math.floor(tape) % 10000).padStart(4, '0');
      tcd.forEach((d, i) => { if (d.textContent !== t[i]) d.textContent = t[i]; });
      // the level meter dances with the voice and the beat
      level = Math.max(0, level - dt * 2.4);
      const lv = playing ? Math.min(1, 0.25 + level * 0.55 + (beat?.energy || 0) * 0.35) : 0;
      const on = Math.round(lv * bars.length * (0.85 + Math.random() * 0.15));
      if (dt > 0) bars.forEach((b, i) => b.classList.toggle('on', i < on));
      reels[0].style.transform = `translate(-50%,-50%) rotate(${angle}deg)`;
      reels[1].style.transform = `translate(-50%,-50%) rotate(${angle * 0.8}deg)`;
    },
    destroy() { seq.cancel(); clearInterval(blink); ro.disconnect(); stopRing(); },
  };
}
