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

const GARBLE = '░▒▓?…';

export default function voicemail(root, ctx) {
  root.classList.add('sc-voicemail');
  el('div', 'table', root);
  const m = el('div', 'machine', root);
  const lcd = el('div', 'lcd', m);
  const hdr = el('div', 'hdr', lcd);
  const hdrL = el('span', null, hdr, 'NO MESSAGES');
  const hdrR = el('span', null, hdr, '');
  const txt = el('div', 'txt', lcd);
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
      return;
    }
    seg.classList.remove('off');
    count = (count % 99) + 1;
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
    spans = line.words.map((word) => {
      const w = el('span', 'w guess', txt, chance(0.3) ? word.replace(/[aeiou]/gi, () => pick([...GARBLE])) : word.toLowerCase());
      w.style.visibility = 'hidden';
      w._word = word;
      return w;
    });
    // the guesses and word spacing can wrap wider than the measure: shrink to what's really there
    for (let i = 0; i < 12 && txt.scrollHeight > txt.clientHeight + 1 && size > 14; i++) { size *= 0.92; txt.style.setProperty('--fs', size + 'px'); }
    shown = -1;
    flush();
  }

  // Words appear exactly when they're sung (engine word timing).
  let spans = [], shown = -1, want = -1;
  function flush() {
    while (shown < want && shown + 1 < spans.length) {
      const w = spans[++shown];
      w.style.visibility = 'visible';
      pulse();
      const per = Math.max(120, (ctx.beat?.period || 500) * 0.5);
      setTimeout(() => { w.textContent = w._word; w.classList.remove('guess'); }, per * rand(0.6, 1.3));
    }
  }

  return {
    meta: 'light',
    onTrack() { count = 0; seg.textContent = '00'; txt.innerHTML = ''; hdrL.textContent = 'NEW MESSAGES'; },
    onLine(l) { spans = []; shown = -1; want = -1; return onLine(l); },
    onWord({ index }) { want = index; flush(); },
    onBeat(b) { if (b.bar === 0) { led.classList.add('on'); setTimeout(() => led.classList.remove('on'), 90); } },
    onReset() { txt.innerHTML = ''; },
    onPause(p) {
      playing = !p;
      if (p) { hdrR.textContent = 'PAUSED'; }
    },
    onTick({ dt }) {
      if (playing) angle += dt * 300 * reelSpeed;
      reels[0].style.transform = `translate(-50%,-50%) rotate(${angle}deg)`;
      reels[1].style.transform = `translate(-50%,-50%) rotate(${angle * 0.8}deg)`;
    },
    destroy() { seq.cancel(); clearInterval(blink); },
  };
}
