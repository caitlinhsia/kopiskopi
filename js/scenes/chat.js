// Group Chat: lyrics arrive as texts. Typing dots, sent/received sides,
// typos that get fixed in the compose box, reactions on the chorus,
// voice notes during instrumental gaps, and "Read" receipts.
import { el, css, anim, sleep, rand, pick, chance, sequencer } from './lib.js';

css('chat', `
.sc-chat { background: radial-gradient(ellipse 60% 50% at 50% 8%, rgba(255,220,170,.22), transparent 70%), radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--accent) 35%, #0c0a0a), #050404 70%);
  display: grid; place-items: center; font-family: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
.sc-chat .phone { position: relative; width: min(92vw, 60vh); height: 94vh; border-radius: 6vh; background: #000;
  padding: 12px; box-shadow: 0 0 0 2px #2b2b2e, 0 0 0 7px #121214, 0 40px 120px rgba(0,0,0,.8), 0 0 calc(80px + var(--pulse, 0) * 160px) color-mix(in srgb, var(--accent) calc(20% + var(--pulse, 0) * 40%), transparent);
  animation: chat-float 7s ease-in-out infinite; }
@keyframes chat-float { 50% { transform: translateY(-6px) rotate(-0.4deg); } }
.sc-chat .screen { position: relative; height: 100%; border-radius: 4.8vh; overflow: hidden; background: #0b0b0d; display: flex; flex-direction: column; }
.sc-chat .notch { position: absolute; top: 1.2vh; left: 50%; width: 13vh; height: 3.6vh; background: #000; border-radius: 2vh; transform: translateX(-50%); z-index: 3; }
.sc-chat .head { padding: 5.5vh 16px 1.2vh; display: flex; flex-direction: column; align-items: center; gap: 4px;
  background: rgba(28,28,30,.92); border-bottom: 1px solid #222; z-index: 2; }
.sc-chat .avatar { width: 5.6vh; height: 5.6vh; border-radius: 50%; background: var(--accent) center/cover; }
.sc-chat .who { color: #fff; font-size: max(12px, 1.9vh); font-weight: 600; }
.sc-chat .sub { color: #8e8e93; font-size: max(11px, 1.5vh); height: 1.9vh; transition: color .3s; }
.sc-chat .sub.typing { color: #34c759; }
.sc-chat .list { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; gap: .7vh; padding: 1.4vh 1.6vh; overflow: hidden; }
.sc-chat .msg { max-width: 84%; padding: .5em .75em; border-radius: 1.1em; font-size: clamp(17px, 4vh, 40px); line-height: 1.22; letter-spacing: -.01em; position: relative;
  transform-origin: bottom left; word-wrap: break-word; }
.sc-chat .msg.in { align-self: flex-start; background: #26252a; color: #fff; border-bottom-left-radius: 6px; }
.sc-chat .msg.me { align-self: flex-end; background: var(--accent); color: #fff; border-bottom-right-radius: 6px; transform-origin: bottom right;
  text-shadow: 0 1px 2px rgba(0,0,0,.25); }
.sc-chat .msg.big { font-size: clamp(30px, 7.5vh, 72px); background: none !important; padding: 2px 4px; }
.sc-chat .msg.shout { font-weight: 700; letter-spacing: .01em; }
.sc-chat .dots { align-self: flex-start; background: #26252a; border-radius: 1.1em; padding: .75em .9em; display: flex; gap: .3em; font-size: clamp(17px, 4vh, 40px); }
.sc-chat .dots i { width: .45em; height: .45em; border-radius: 50%; background: #8e8e93; animation: chat-dot 1.1s infinite; }
.sc-chat .dots i:nth-child(2) { animation-delay: .15s; } .sc-chat .dots i:nth-child(3) { animation-delay: .3s; }
@keyframes chat-dot { 0%, 60%, 100% { transform: translateY(0); opacity: .5; } 30% { transform: translateY(-5px); opacity: 1; } }
.sc-chat .stamp { align-self: center; color: #8e8e93; font-size: max(11px, 1.5vh); margin: 8px 0 4px; }
.sc-chat .read { align-self: flex-end; color: #8e8e93; font-size: max(11px, 1.5vh); margin-top: -2px; }
.sc-chat .react { position: absolute; top: -.8em; right: -.5em; background: #3a3a3c; border: 2px solid #0b0b0d; border-radius: 1em;
  padding: .1em .35em; font-size: .7em; }
.sc-chat .msg.me .react { right: auto; left: -10px; }
.sc-chat .voice { display: flex; align-items: center; gap: 8px; min-width: 170px; }
.sc-chat .voice b { width: 0; height: 0; border-left: 10px solid #fff; border-top: 7px solid transparent; border-bottom: 7px solid transparent; }
.sc-chat .voice .bars { display: flex; align-items: center; gap: 2px; height: 22px; flex: 1; }
.sc-chat .voice .bars i { width: 3px; border-radius: 2px; background: rgba(255,255,255,.4); transition: transform .1s; }
.sc-chat .voice .bars i.on { background: #fff; }
.sc-chat .compose { display: flex; align-items: center; gap: 1vh; padding: 1vh 1.6vh 3vh; background: rgba(28,28,30,.92); }
.sc-chat .field { flex: 1; min-height: 4.4vh; border: 1px solid #3a3a3c; border-radius: 2.4vh; padding: .8vh 1.6vh; color: #fff; font-size: clamp(15px, 2.6vh, 26px); }
.sc-chat .field:empty::before { content: 'Message'; color: #636366; }
.sc-chat .field .caret { display: inline-block; width: 2px; height: 18px; background: var(--accent); vertical-align: -3px; animation: chat-caret 1s steps(1) infinite; }
@keyframes chat-caret { 50% { opacity: 0; } }
.sc-chat .send { width: 4.2vh; height: 4.2vh; border-radius: 50%; background: #3a3a3c; display: grid; place-items: center; color: #fff; font-size: 17px; font-weight: 700; transition: background .2s; }
.sc-chat .send.ready { background: var(--accent); }
.sc-chat .glow-line { position: absolute; inset: 0; pointer-events: none; border-radius: 4.8vh; box-shadow: inset 0 0 0 0 var(--accent); }
`);

const REACTIONS = ['❤️', '🔥', '😭', '‼️', '😂', '🥹', '💀', '🙌'];
const TYPOS = { a: 's', e: 'r', i: 'o', o: 'p', s: 'a', t: 'y', n: 'm', r: 't', l: 'k', u: 'i' };

function typo(word) {
  const i = Math.floor(rand(1, word.length));
  const c = word[i]?.toLowerCase();
  return TYPOS[c] ? word.slice(0, i) + TYPOS[c] + word.slice(i + 1) : word + word.slice(-1);
}

export default function chat(root, ctx) {
  root.classList.add('sc-chat');
  const phone = el('div', 'phone', root);
  const screen = el('div', 'screen', phone);
  el('div', 'notch', screen);
  const head = el('div', 'head', screen);
  const avatar = el('div', 'avatar', head);
  const who = el('div', 'who', head);
  const sub = el('div', 'sub', head, 'online');
  const list = el('div', 'list', screen);
  const compose = el('div', 'compose', screen);
  const field = el('div', 'field', compose);
  const send = el('div', 'send', compose, '↑');
  const glow = el('div', 'glow-line', screen);
  const seq = sequencer();
  let readEl = null, lastMine = false, voice = null;
  const sent = new Map(); // text -> bubble, for chorus reactions

  const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  function push(node) {
    // FLIP: slide the list up by the new node's height.
    list.appendChild(node);
    const h = node.offsetHeight + 4;
    anim(list, [{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'none' });
    while (list.children.length > 30) list.firstChild.remove();
  }

  function bubble(text, mine, { big, shout } = {}) {
    const b = el('div', `msg ${mine ? 'me' : 'in'}${big ? ' big' : ''}${shout ? ' shout' : ''}`, null, text);
    push(b);
    anim(b, [
      { transform: 'scale(.4) translateY(14px)', opacity: 0 },
      { transform: 'scale(1.05)', opacity: 1, offset: 0.7 },
      { transform: 'scale(1)', opacity: 1 },
    ], { duration: 340, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    return b;
  }

  function react(b) {
    if (!b || b.querySelector('.react')) return;
    const r = el('span', 'react', b, pick(REACTIONS));
    anim(r, [{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.4) rotate(10deg)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 420 });
  }

  async function typeInCompose(text, alive, budget) {
    field.textContent = '';
    const span = el('span', null, field);
    el('span', 'caret', field);
    const cps = Math.max(14, Math.min(60, text.length / (budget / 1000)));
    const words = text.split(' ');
    const doTypo = text.length > 10 && chance(0.4);
    const typoAt = doTypo ? Math.floor(rand(0, words.length)) : -1;
    let typed = '';
    for (let w = 0; w < words.length; w++) {
      const word = (w ? ' ' : '') + words[w];
      if (w === typoAt && words[w].length > 2) {
        const bad = typed + (w ? ' ' : '') + typo(words[w]);
        for (let k = typed.length; k < bad.length; k++) {
          if (!alive()) return false;
          span.textContent = bad.slice(0, k + 1);
          send.classList.add('ready');
          await sleep((1000 / cps) * rand(0.5, 1.5));
        }
        await sleep(300); // whoops
        while (span.textContent.length > typed.length) {
          if (!alive()) return false;
          span.textContent = span.textContent.slice(0, -1);
          await sleep(45);
        }
      }
      const startLen = span.textContent.length;
      const target = typed + word;
      for (let k = startLen; k < target.length; k++) {
        if (!alive()) return false;
        span.textContent = target.slice(0, k + 1);
        send.classList.add('ready');
        await sleep((1000 / cps) * rand(0.5, 1.5));
      }
      typed = target;
    }
    return alive();
  }

  async function onLine(line) {
    const alive = seq.next();
    if (voice) { voice.stop(); voice = null; }
    if (line.isFirst && !list.querySelector('.stamp')) push(el('div', 'stamp', null, `Today ${now()}`));
    readEl?.remove();
    readEl = null;

    if (line.isGap) {
      // Instrumental: a voice note that plays along.
      const b = bubble('', lastMine);
      b.classList.add('voice');
      el('b', null, b);
      const bars = el('div', 'bars', b);
      const n = 28;
      const barEls = Array.from({ length: n }, () => { const i = el('i', null, bars); i.style.height = `${rand(4, 22)}px`; return i; });
      el('span', null, b, `0:${String(Math.round(line.duration / 1000)).padStart(2, '0')}`).style.fontSize = '12px';
      voice = { stop() { this.dead = true; }, bars: barEls, start: performance.now(), dur: line.duration };
      return;
    }

    const mine = line.isChorus ? chance(0.8) : (line.index % 3 === 2) !== chance(0.15);
    const big = line.text.length <= 3 || /^[\p{Emoji}\s]+$/u.test(line.text);
    const shout = /!$/.test(line.text) || (line.text === line.text.toUpperCase() && /[A-Z]/.test(line.text));

    // Chorus repeat: react to the earlier bubble instead of a plain resend sometimes.
    if (line.repeat > 0 && sent.has(line.text) && chance(0.5)) react(sent.get(line.text));

    if (mine) {
      const budget = Math.min(line.duration * 0.45, 1800);
      if (!(await typeInCompose(line.text, alive, budget))) return;
      field.textContent = '';
      send.classList.remove('ready');
      const b = bubble(line.text, true, { big, shout });
      sent.set(line.text, b);
      anim(send, [{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 200);
    } else {
      sub.textContent = 'typing…';
      sub.classList.add('typing');
      const dots = el('div', 'dots');
      el('i', null, dots); el('i', null, dots); el('i', null, dots);
      push(dots);
      await sleep(Math.min(line.duration * 0.3, 900));
      dots.remove();
      sub.textContent = 'online';
      sub.classList.remove('typing');
      if (!alive()) return;
      const b = bubble(line.text, false, { big, shout });
      sent.set(line.text, b);
      if (shout) anim(b, [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 250, delay: 340, iterations: 2 });
      if (line.isChorus && chance(0.35)) setTimeout(() => react(b), rand(400, 1200));
    }
    lastMine = mine;
    if (line.isChorus) anim(glow, [{ boxShadow: 'inset 0 0 0 0 transparent' }, { boxShadow: 'inset 0 0 40px 2px var(--accent)' }, { boxShadow: 'inset 0 0 0 0 transparent' }], 900);
    if (line.isLast || !line.next) { await sleep(800); if (alive()) { readEl = el('div', 'read', null, `Read ${now()}`); push(readEl); } }
  }

  return {
    meta: 'none',
    onTick({ p, beat }) {
      phone.style.setProperty('--pulse', (beat.energy * 0.6).toFixed(3));
      if (voice && !voice.dead) {
        const on = Math.floor(p * voice.bars.length);
        voice.bars.forEach((b, i) => { b.classList.toggle('on', i < on); if (i === on) b.style.transform = `scaleY(${1 + beat.kick * 0.8})`; });
      }
    },
    onTrack(track) {
      who.textContent = track.artists || 'Unknown';
      avatar.style.backgroundImage = track.artUrl ? `url("${track.artUrl}")` : '';
      list.innerHTML = '';
      sent.clear();
    },
    onLine,
    onReset() { list.innerHTML = ''; },
    onPause(paused) { sub.textContent = paused ? 'last seen just now' : 'online'; },
    destroy() { seq.cancel(); },
  };
}
