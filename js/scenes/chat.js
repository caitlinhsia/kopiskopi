// Group Chat: the lyrics as a real message thread. Bubbles group with a tail
// on the last of a run, the keyboard comes up while you type (keys lighting,
// a typo backspaced), sent shows Delivered then Read, the other side types
// with the dots, tapbacks land on the big lines, the odd photo of the cover
// gets sent, a voice note plays through the instrumental, and now and then
// the other person just reacts. Sung words brighten inside the bubbles.
import { el, css, anim, sleep, rand, pick, chance, sequencer, svg } from './lib.js';
import { coversFor } from './art.js';

css('chat', `
.sc-chat { overflow: hidden; display: grid; place-items: center; font-family: -apple-system, 'SF Pro Text', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif;
  background: radial-gradient(ellipse 70% 55% at 50% 0%, rgba(255,222,180,.2), transparent 70%), radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--accent) 30%, #0d0b0c), #040304 72%); }
.sc-chat .desk { position: absolute; left: -10%; right: -10%; bottom: -30%; height: 60%; background: radial-gradient(ellipse at 50% 0%, rgba(255,255,255,.06), transparent 60%); transform: perspective(800px) rotateX(60deg); }
.sc-chat .phone { position: relative; width: var(--w); height: var(--h); border-radius: calc(var(--w) * .14); padding: calc(var(--w) * .028);
  background: linear-gradient(145deg, #3a3a3e, #121214 40%, #2a2a2e);
  box-shadow: 0 0 0 1px #4a4a50, inset 0 0 0 2px #0a0a0b, 0 calc(var(--w) * .1) calc(var(--w) * .25) rgba(0,0,0,.75), 0 calc(var(--w) * .02) calc(var(--w) * .04) rgba(0,0,0,.5),
    0 0 calc(60px + var(--pulse, 0) * 140px) color-mix(in srgb, var(--accent) calc(12% + var(--pulse, 0) * 30%), transparent); }
.sc-chat .sbtn { position: absolute; width: 3px; background: #2a2a2e; border-radius: 2px; }
.sc-chat .screen { position: relative; height: 100%; border-radius: calc(var(--w) * .115); overflow: hidden; background: #000; display: flex; flex-direction: column; --fs: calc(var(--w) * .066); font-size: var(--fs); }
.sc-chat .shine { position: absolute; inset: 0; pointer-events: none; z-index: 9; background: linear-gradient(125deg, rgba(255,255,255,.07), transparent 30%, transparent 70%, rgba(255,255,255,.03)); }
.sc-chat .island { position: absolute; top: calc(var(--w) * .03); left: 50%; width: 32%; height: calc(var(--w) * .085); background: #000; border-radius: 99px; translate: -50% 0; z-index: 8; }
.sc-chat .sbar { display: flex; justify-content: space-between; align-items: center; padding: calc(var(--w) * .035) calc(var(--w) * .09) 0; height: calc(var(--w) * .14); align-items: flex-start; color: #fff; font-weight: 600; font-size: calc(var(--w) * .04); position: relative; z-index: 7; }
.sc-chat .sbar svg { height: calc(var(--w) * .033); fill: #fff; }
.sc-chat .sbar .r { display: flex; gap: calc(var(--w) * .014); align-items: center; }
.sc-chat .head { position: relative; z-index: 6; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: calc(var(--w) * .01) calc(var(--w) * .035) calc(var(--w) * .025);
  background: rgba(22,22,24,.94); border-bottom: 1px solid rgba(255,255,255,.08); }
.sc-chat .back { display: flex; align-items: center; gap: 4px; color: #0a84ff; font-size: calc(var(--w) * .042); }
.sc-chat .back svg { height: calc(var(--w) * .05); stroke: #0a84ff; fill: none; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.sc-chat .back b { background: #0a84ff; color: #fff; border-radius: 99px; padding: 0 .45em; font-size: .8em; font-weight: 600; line-height: 1.5; }
.sc-chat .mid { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.sc-chat .avatar { width: calc(var(--w) * .13); aspect-ratio: 1; border-radius: 50%; background: #555 center / cover; box-shadow: 0 0 0 1px rgba(255,255,255,.08); }
.sc-chat .who { color: #fff; font-size: calc(var(--w) * .032); display: flex; align-items: center; gap: 2px; white-space: nowrap; max-width: 40vw; overflow: hidden; text-overflow: ellipsis; }
.sc-chat .who svg { height: .8em; stroke: #8e8e93; fill: none; stroke-width: 3; }
.sc-chat .cam { justify-self: end; height: calc(var(--w) * .055); stroke: #0a84ff; fill: none; stroke-width: 1.8; stroke-linejoin: round; }
.sc-chat .list { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 calc(var(--w) * .04) calc(var(--w) * .02); overflow: hidden; }
.sc-chat .row { display: flex; flex-direction: column; margin-top: calc(var(--w) * .012); }
.sc-chat .row.new { margin-top: calc(var(--w) * .035); }
.sc-chat .row.me { align-items: flex-end; } .sc-chat .row.in { align-items: flex-start; }
.sc-chat .msg { position: relative; max-width: 76%; padding: .38em .7em .42em; border-radius: 1.05em; line-height: 1.26; letter-spacing: -.012em; word-wrap: break-word; }
.sc-chat .in .msg { background: #262629; color: #fff; }
.sc-chat .me .msg { background: linear-gradient(#1a8cff, #0a7aff); background-attachment: fixed; color: #fff; }
.sc-chat .msg.tail::before, .sc-chat .msg.tail::after { content: ''; position: absolute; bottom: 0; height: 1.05em; }
.sc-chat .me .msg.tail::before { right: -.42em; width: 1em; background: #0a7aff; border-bottom-left-radius: .9em .7em; }
.sc-chat .me .msg.tail::after { right: -.68em; width: .68em; background: #000; border-bottom-left-radius: .55em; }
.sc-chat .in .msg.tail::before { left: -.42em; width: 1em; background: #262629; border-bottom-right-radius: .9em .7em; }
.sc-chat .in .msg.tail::after { left: -.68em; width: .68em; background: #000; border-bottom-right-radius: .55em; }
.sc-chat .msg.kk-lyric { display: block; overflow: visible; text-align: left; }
.sc-chat .msg .lw { display: inline; white-space: normal; transition: opacity .2s; }
.sc-chat .msg .lw.wait { opacity: .62; }
.sc-chat .msg.big { background: none !important; font-size: 2.4em; padding: 0; line-height: 1.1; }
.sc-chat .msg.big::before, .sc-chat .msg.big::after { display: none; }
.sc-chat .msg.pic { padding: 0; overflow: hidden; width: 58%; aspect-ratio: 1; background-color: #222 !important; background-size: cover; background-position: center; border-radius: 1em; }
.sc-chat .stamp { align-self: center; color: #8e8e93; font-size: .62em; margin: 1.1em 0 .3em; } .sc-chat .stamp b { font-weight: 600; }
.sc-chat .rcpt { color: #8e8e93; font-size: .58em; margin: .25em .2em 0; }
.sc-chat .tap { position: absolute; top: -1.05em; display: grid; place-items: center; width: 1.7em; height: 1.45em; border-radius: 99px; background: #3a3a3c; border: 2.5px solid #000; color: #fff; font-weight: 800; font-size: .72em; }
.sc-chat .in .tap { right: -1.1em; } .sc-chat .me .tap { left: -1.1em; background: #0a7aff; }
.sc-chat .tap svg { width: 62%; height: 62%; fill: currentColor; }
.sc-chat .tap.heart { color: #ff375f; } .sc-chat .me .tap.heart { color: #fff; }
.sc-chat .dots { display: flex; gap: .26em; padding: .62em .8em; }
.sc-chat .dots i { width: .42em; height: .42em; border-radius: 50%; background: #8e8e93; animation: chat-dot 1.2s infinite; }
.sc-chat .dots i:nth-child(2) { animation-delay: .16s; } .sc-chat .dots i:nth-child(3) { animation-delay: .32s; }
@keyframes chat-dot { 0%, 60%, 100% { opacity: .35; transform: none; } 30% { opacity: 1; transform: translateY(-.12em); } }
.sc-chat .voice { display: flex; align-items: center; gap: .45em; padding: .5em .75em; min-width: 9em; }
.sc-chat .voice svg.pl { width: .9em; height: .9em; fill: #fff; flex: none; }
.sc-chat .voice .bars { display: flex; align-items: center; gap: .1em; height: 1.3em; flex: 1; }
.sc-chat .voice .bars i { width: .14em; border-radius: 1em; background: rgba(255,255,255,.38); }
.sc-chat .voice .bars i.on { background: #fff; }
.sc-chat .voice span { font-size: .6em; font-variant-numeric: tabular-nums; opacity: .8; }
.sc-chat .compose { position: relative; z-index: 6; display: flex; align-items: center; gap: calc(var(--w) * .022); padding: calc(var(--w) * .02) calc(var(--w) * .035) calc(var(--w) * .03); background: rgba(22,22,24,.96); }
.sc-chat .plus { width: calc(var(--w) * .075); aspect-ratio: 1; border-radius: 50%; background: #2c2c2e; display: grid; place-items: center; flex: none; }
.sc-chat .plus svg { width: 50%; stroke: #a1a1a6; stroke-width: 2.4; stroke-linecap: round; }
.sc-chat .fld { flex: 1; display: flex; align-items: center; min-height: calc(var(--w) * .085); border: 1px solid #3a3a3c; border-radius: 99px; padding: calc(var(--w) * .012) calc(var(--w) * .012) calc(var(--w) * .012) calc(var(--w) * .035); color: #fff; font-size: .8em; gap: 6px; }
.sc-chat .fld .t { flex: 1; min-width: 0; line-height: 1.25; }
.sc-chat .fld .t:empty::before { content: 'Message'; color: #6b6b70; }
.sc-chat .fld .caret { display: inline-block; width: 2px; height: 1.05em; background: #0a84ff; vertical-align: -.15em; margin-left: 1px; animation: chat-caret 1s steps(1) infinite; }
@keyframes chat-caret { 50% { opacity: 0; } }
.sc-chat .send { width: calc(var(--w) * .066); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; flex: none; transition: background .15s, transform .15s; }
.sc-chat .send svg { width: 56%; stroke: #8e8e93; fill: none; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.sc-chat .send.ready { background: #0a84ff; } .sc-chat .send.ready svg { stroke: #fff; }
.sc-chat .kb { position: relative; z-index: 6; height: 0; overflow: hidden; background: #2b2b2d; transition: height .32s cubic-bezier(.2,.8,.2,1); }
.sc-chat.typing .kb { height: var(--kbh); }
.sc-chat .kb .rows { padding: calc(var(--w) * .025) calc(var(--w) * .01); display: flex; flex-direction: column; gap: calc(var(--w) * .025); }
.sc-chat .kb .r { display: flex; justify-content: center; gap: calc(var(--w) * .013); }
.sc-chat .kb i { font-style: normal; width: calc(var(--w) * .081); height: calc(var(--w) * .105); border-radius: 5px; background: #6b6b6f; color: #fff; display: grid; place-items: center; font-size: calc(var(--w) * .045); box-shadow: 0 1px 0 #111; transition: background .08s, transform .08s; }
.sc-chat .kb i.w { width: auto; flex: 1; max-width: 50%; font-size: calc(var(--w) * .036); }
.sc-chat .kb i.f { background: #4a4a4d; width: calc(var(--w) * .12); }
.sc-chat .kb i.hit { background: #a5a5aa; transform: translateY(-14%) scale(1.15); }
.sc-chat .home { height: 4px; width: 34%; margin: calc(var(--w) * .02) auto calc(var(--w) * .02); border-radius: 9px; background: #fff; opacity: .85; }
.sc-chat .phone { transition: translate 1.6s cubic-bezier(.22,1,.36,1), rotate 1.6s cubic-bezier(.22,1,.36,1), scale 1.6s cubic-bezier(.22,1,.36,1); }
.sc-chat .me .msg.sms { background: linear-gradient(#36c95a, #2bb24c); } .sc-chat .me .msg.sms.tail::before { background: #2bb24c; }
.sc-chat .msg .lw.hero:not(.wait) { font-weight: 700; }
.sc-chat .msg.f-round { font-family: 'Fredoka', sans-serif; font-weight: 500; letter-spacing: 0; }
.sc-chat .msg.f-serif { font-family: 'Playfair Display', serif; font-style: italic; letter-spacing: 0; }
.sc-chat .msg.ink .lw.wait { filter: blur(.28em); opacity: .9; }
.sc-chat .msg.ink .lw { transition: filter .5s, opacity .2s; }
.sc-chat .fx { align-self: center; font-size: .5em; color: #8e8e93; margin-top: .3em; }
@media (prefers-reduced-motion: reduce) { .sc-chat .kb { transition: none; } .sc-chat .dots i { animation: none; opacity: .7; } }
`);

const TAPS = {
  heart: 'M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.5 5c2.1 0 3.5 1.2 5.5 3.2C14 6.2 15.4 5 17.5 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z',
  thumb: 'M2 10h4v11H2zM8 21h9.5c1 0 1.8-.7 2-1.6l1.4-7A2 2 0 0 0 19 10h-5.2l.8-4c.2-1.1-.6-2-1.6-2L8 10z',
};
const TAP_TEXT = ['!!', 'HA', '?'];
const ASIDES = ['wait this part', 'omg', 'stoppp', 'literally me', 'no bc why is this so real', 'again', 'replaying this', 'ok this hits', 'lmaooo', 'the way i screamed', 'who hurt u', 'crying', 'this one >>>'];
const TYPOS = { a: 's', e: 'r', i: 'o', o: 'p', s: 'a', t: 'y', n: 'm', r: 't', l: 'k', u: 'i' };
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const typo = (w) => { const i = Math.floor(rand(1, w.length)); const c = w[i]?.toLowerCase(); return TYPOS[c] ? w.slice(0, i) + TYPOS[c] + w.slice(i + 1) : w + w.slice(-1); };
const icon = (parent, cls, d, view = '0 0 24 24') => { const s = svg('svg', { class: cls, viewBox: view }, parent); svg('path', { d }, s); return s; };

export default function chat(root, ctx) {
  root.classList.add('sc-chat');
  el('div', 'desk', root);
  const phone = el('div', 'phone', root);
  [[18, 7], [27, 11], [40, 11]].forEach(([t, h], i) => Object.assign(el('div', 'sbtn', phone).style, { left: '-3px', top: t + '%', height: h + '%', ...(i === 0 ? { height: '5%' } : {}) }));
  Object.assign(el('div', 'sbtn', phone).style, { right: '-3px', top: '30%', height: '15%' });
  const screen = el('div', 'screen', phone);
  el('div', 'island', screen);
  el('div', 'shine', screen);
  const status = el('div', 'sbar', screen);
  const clock = el('span', null, status);
  const sr = el('span', 'r', status);
  sr.innerHTML = '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>'
    + '<svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.4 6.8a6.6 6.6 0 0 1 9.2 0l-1.4 1.4a4.6 4.6 0 0 0-6.4 0zM1 4.4a10 10 0 0 1 14 0l-1.4 1.4a8 8 0 0 0-11.2 0z"/></svg>'
    + '<svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3" fill="none" stroke="#fff" stroke-opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.6"/><rect x="24.5" y="4" width="1.6" height="4" rx=".8" fill-opacity=".45"/></svg>';
  const head = el('div', 'head', screen);
  const back = el('div', 'back', head);
  icon(back, '', 'M15 5l-7 7 7 7');
  const unread = el('b', null, back, String(Math.floor(rand(3, 40))));
  const mid = el('div', 'mid', head);
  const avatar = el('div', 'avatar', mid);
  const who = el('div', 'who', mid);
  const whoName = el('span', null, who);
  icon(who, '', 'M9 5l7 7-7 7');
  icon(head, 'cam', 'M2.5 7.5h12a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 1 15V9a1.5 1.5 0 0 1 1.5-1.5zM16 11l6-3.5v9L16 13z');
  const list = el('div', 'list', screen);
  const compose = el('div', 'compose', screen);
  icon(el('div', 'plus', compose), '', 'M12 5v14M5 12h14');
  const field = el('div', 'fld', compose);
  const ftext = el('span', 't', field);
  const send = el('div', 'send', field);
  icon(send, '', 'M12 19V5M6 11l6-6 6 6');
  const kb = el('div', 'kb', screen);
  const rows = el('div', 'rows', kb);
  const keyEl = {};
  KEYS.forEach((r, i) => {
    const row = el('div', 'r', rows);
    if (i === 2) el('i', 'f', row, '⇧');
    for (const c of r) keyEl[c] = el('i', null, row, c);
    if (i === 2) el('i', 'f', row, '⌫');
  });
  const r4 = el('div', 'r', rows);
  el('i', 'f', r4, '123');
  keyEl[' '] = el('i', 'w', r4, 'space');
  el('i', 'f', r4, 'return');
  el('div', 'home', screen);

  const seq = sequencer();
  let lastSide = null, lastRow = null, lastBubble = null, rcpt = null, voice = null, covers = [], current = null, lastStampAt = -1e9;
  const sent = new Map();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeNow = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, ''); };
  tick();

  function size() {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    const h = tall ? Math.min(H * 0.97, W * 2.1) : H * 0.97;
    const w = tall ? Math.min(W * 0.96, h * 0.48) : Math.min(h * 0.5, W * 0.6);
    phone.style.setProperty('--w', w + 'px');
    phone.style.setProperty('--h', h + 'px');
    root.style.setProperty('--kbh', Math.round(w * 0.56) + 'px');
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function push(node) {
    const before = list.scrollHeight;
    list.appendChild(node);
    const h = list.scrollHeight - before;
    if (!reduce) anim(list, [{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
    while (list.children.length > 26) list.firstChild.remove();
  }

  function row(side) {
    // a run of messages from one side: tight, tail only on the last one
    if (lastSide === side && lastRow?.isConnected) { lastBubble?.classList.remove('tail'); return lastRow; }
    const r = el('div', `row ${side} new`);
    push(r);
    lastSide = side; lastRow = r;
    return r;
  }

  function bubble(side, text, { big = false, line = null, effect = null } = {}) {
    const r = row(side);
    const face = !line || big ? '' : pick(['', '', '', ' f-round', ' f-serif']);
    const sms = side === 'me' && chance(0.12) ? ' sms' : '';
    const b = el('div', `msg tail kk-lyric${big ? ' big' : ''}${face}${sms}${effect === 'ink' ? ' ink' : ''}`);
    const spans = [];
    if (line) {
      line.words.forEach((w, i) => {
        if (i) b.appendChild(document.createTextNode(' '));
        const kw = line.kw?.[i];
        spans.push(el('span', 'lw' + (line.wordTimes?.length || effect === 'ink' ? ' wait' : '') + (kw ? ` kw kw-${kw}` : ''), b, w));
      });
      // the line's hero word: its loaded word, else its longest
      let h = line.keywords?.[0]?.index ?? -1;
      if (h < 0 && line.words.length >= 3) line.words.forEach((w, i) => { if (w.length >= 5 && (h < 0 || w.length > line.words[h].length)) h = i; });
      spans[h]?.classList.add('hero');
    } else b.textContent = text;
    const before = list.scrollHeight;
    r.appendChild(b);
    const h = list.scrollHeight - before;
    if (!reduce) {
      anim(list, [{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
      b.style.transformOrigin = side === 'me' ? '100% 100%' : '0 100%';
      // the send effects: slam, loud, gentle, or the plain pop
      const E = {
        slam: [[{ transform: 'scale(2.4) translateY(-40%)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.03)', offset: 0.75 }, { transform: 'none', opacity: 1 }], 520],
        loud: [[{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.6)', opacity: 1, offset: 0.35 }, { transform: 'scale(1.6) rotate(-3deg)', offset: 0.45 }, { transform: 'scale(1.6) rotate(3deg)', offset: 0.55 }, { transform: 'scale(1.6) rotate(-2deg)', offset: 0.65 }, { transform: 'none', opacity: 1 }], 1100],
        gentle: [[{ transform: 'scale(.35)', opacity: 0, filter: 'blur(4px)' }, { transform: 'scale(.55)', opacity: 1, filter: 'blur(0)', offset: 0.4 }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], 1600],
        pop: [[{ transform: 'scale(.6) translateY(30%)', opacity: 0 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }], 340],
      };
      const [frames, ms] = E[effect] || E.pop;
      anim(b, frames, { duration: ms, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' });
    }
    if (effect && effect !== 'pop') el('div', 'fx', r, `Sent with ${effect === 'ink' ? 'Invisible Ink' : effect[0].toUpperCase() + effect.slice(1)}`);
    lastBubble = b;
    return { b, spans };
  }

  function stamp(label) {
    const s = el('div', 'stamp');
    s.innerHTML = `<b>${label}</b> ${timeNow()}`;
    push(s);
    lastSide = null;
  }

  function tapback(b, side) {
    if (!b || b.querySelector('.tap')) return;
    const kind = pick(['heart', 'heart', 'thumb', 'text']);
    const t = el('span', 'tap' + (kind === 'heart' ? ' heart' : ''), b);
    if (kind === 'text') t.textContent = pick(TAP_TEXT);
    else icon(t, '', TAPS[kind]);
    if (side === 'me') t.style.background = '#3a3a3c';
    if (!reduce) anim(t, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }

  function receipt(text) {
    rcpt?.remove();
    rcpt = el('div', 'rcpt', null, text);
    lastRow?.appendChild(rcpt);
  }

  function press(c) {
    const k = keyEl[c.toLowerCase()];
    if (!k) return;
    k.classList.add('hit');
    setTimeout(() => k.classList.remove('hit'), 90);
  }

  async function typeIn(text, alive, budget) {
    root.classList.add('typing');
    ftext.textContent = '';
    const caret = el('span', 'caret', field);
    field.insertBefore(caret, send);
    const cps = Math.max(14, Math.min(55, text.length / (budget / 1000)));
    const words = text.split(' ');
    const typoAt = text.length > 10 && chance(0.4) ? Math.floor(rand(0, words.length)) : -1;
    let typed = '';
    const key = async (s) => { ftext.textContent = s; press(s.slice(-1)); send.classList.add('ready'); await sleep((1000 / cps) * rand(0.5, 1.5)); };
    for (let w = 0; w < words.length; w++) {
      const word = (w ? ' ' : '') + words[w];
      if (w === typoAt && words[w].length > 2) {
        const bad = typed + (w ? ' ' : '') + typo(words[w]);
        for (let k = typed.length; k < bad.length; k++) { if (!alive()) return false; await key(bad.slice(0, k + 1)); }
        await sleep(280);
        while (ftext.textContent.length > typed.length) { if (!alive()) return false; ftext.textContent = ftext.textContent.slice(0, -1); await sleep(40); }
      }
      const target = typed + word;
      for (let k = ftext.textContent.length; k < target.length; k++) { if (!alive()) return false; await key(target.slice(0, k + 1)); }
      typed = target;
    }
    caret.remove();
    return alive();
  }

  async function theyType(alive, ms) {
    const r = row('in');
    const d = el('div', 'msg tail dots', r);
    el('i', null, d); el('i', null, d); el('i', null, d);
    await sleep(ms);
    d.remove();
    if (!r.children.length) { r.remove(); lastSide = null; lastRow = null; }
    else { lastBubble = r.lastElementChild; lastBubble?.classList.add('tail'); }
    return alive();
  }

  // which send effect a line gets: loud for shouts and loaded words, slam on the chorus coming in, gentle and ink for quiet ones
  function fx(line) {
    if (line.isChorus && !line.prevLine?.isChorus) return 'slam';
    if (line.keywords?.some((k) => k.kind === 'shake' || k.kind === 'fire' || k.kind === 'break') || /!$/.test(line.text)) return 'loud';
    if (line.keywords?.some((k) => k.kind === 'cry' || k.kind === 'dream' || k.kind === 'dark')) return pick(['gentle', 'ink']);
    return chance(0.12) ? pick(['gentle', 'ink', 'slam']) : 'pop';
  }
  // the camera eases to a new framing of the phone each line
  function frame() {
    const tall = root.clientWidth < root.clientHeight;
    phone.style.rotate = (tall ? rand(-1.5, 1.5) : rand(-4, 3)).toFixed(1) + 'deg';
    phone.style.translate = tall ? `${rand(-1, 1).toFixed(1)}% ${rand(-1, 1).toFixed(1)}%` : `${rand(-18, 18).toFixed(1)}% ${rand(-1.5, 1.5).toFixed(1)}%`;
    phone.style.scale = (tall ? 1 : rand(0.97, 1.04)).toFixed(3);
  }

  async function onLine(line) {
    const alive = seq.next();
    if (!reduce) frame();
    if (voice) voice.dead = true;
    voice = null;
    current = null;
    // a line cut short leaves nothing half-typed behind
    ftext.textContent = '';
    field.querySelectorAll('.caret').forEach((c) => c.remove());
    send.classList.remove('ready');
    root.classList.remove('typing');
    if (!list.children.length || line.time - lastStampAt > 60000) { stamp(list.children.length ? 'Today' : 'Today'); lastStampAt = line.time; }

    if (line.isGap) {
      // the instrumental arrives as a voice note and plays along
      const side = lastSide === 'me' ? 'me' : 'in';
      const r = row(side);
      const b = el('div', 'msg tail voice', r);
      icon(b, 'pl', 'M7 4.5v15l12.5-7.5z');
      const bars = el('div', 'bars', b);
      const barEls = Array.from({ length: 26 }, (_, i) => { const x = el('i', null, bars); x.style.height = `${Math.round(20 + 80 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))}%`; return x; });
      const secs = Math.max(1, Math.round(line.duration / 1000));
      el('span', null, b, `0:${String(Math.min(59, secs)).padStart(2, '0')}`);
      lastBubble = b;
      push(document.createComment('v'));
      voice = { bars: barEls, dead: false };
      return;
    }

    const big = line.text.length <= 4 || /^[\p{Extended_Pictographic}\s]+$/u.test(line.text);
    const mine = line.isChorus ? chance(0.75) : (line.index % 3 === 2) !== chance(0.15);
    if (line.repeat > 0 && sent.has(line.text) && chance(0.5)) tapback(sent.get(line.text), 'x');

    // the chorus arriving sometimes comes with a photo of the cover
    if (line.isChorus && !line.prevLine?.isChorus && (covers.length || ctx.track?.artUrl) && chance(0.55)) {
      const side = mine ? 'me' : 'in';
      const r = row(side);
      const p = el('div', 'msg pic', r);
      p.style.backgroundImage = `url("${pick(covers.length ? covers : [ctx.track.artUrl])}")`;
      lastBubble = null;
      push(document.createComment('p'));
      if (!reduce) anim(p, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)' });
      await sleep(Math.min(700, line.duration * 0.2));
      if (!alive()) return;
    }

    if (mine) {
      const budget = Math.min(line.duration * 0.45, 1900);
      if (!(await typeIn(line.text, alive, budget))) return;
      root.classList.remove('typing');
      ftext.textContent = '';
      send.classList.remove('ready');
      const m = bubble('me', line.text, { big, line, effect: fx(line) });
      current = m;
      sent.set(line.text, m.b);
      receipt('Delivered');
      setTimeout(() => { if (alive() && rcpt?.isConnected) rcpt.textContent = `Read ${timeNow()}`; }, Math.min(1600, line.duration * 0.6));
      // and sometimes they answer it
      if (line.duration > 3800 && !line.nextLine?.isChorus && chance(0.22)) {
        setTimeout(async () => {
          if (!alive()) return;
          if (!(await theyType(alive, 700))) return;
          const a = bubble('in', pick(ASIDES));
          if (chance(0.4)) setTimeout(() => tapback(a.b, 'in'), 500);
        }, line.duration * 0.45);
      }
    } else {
      root.classList.remove('typing');
      if (!(await theyType(alive, Math.min(line.duration * 0.28, 950)))) return;
      rcpt?.remove(); rcpt = null;
      const m = bubble('in', line.text, { big, line, effect: fx(line) });
      current = m;
      sent.set(line.text, m.b);
      if (line.isChorus && chance(0.35)) setTimeout(() => tapback(m.b, 'in'), rand(500, 1300));
    }
    if (line.keywords?.length && chance(0.3)) setTimeout(() => tapback(current?.b, mine ? 'me' : 'in'), 900);
    if (!line.wordTimes?.length) current?.spans.forEach((s) => s.classList.remove('wait'));
  }

  return {
    meta: 'none',
    onTick({ beat, p }) {
      phone.style.setProperty('--pulse', (beat.energy * 0.6).toFixed(3));
      if (voice && !voice.dead) {
        const on = Math.floor(p * voice.bars.length);
        voice.bars.forEach((b, i) => b.classList.toggle('on', i < on));
      }
    },
    onWord({ index }) { current?.spans.forEach((s, i) => i <= index && s.classList.remove('wait')); },
    onTrack(track) {
      whoName.textContent = (track.artists || 'Unknown').split(',')[0];
      avatar.style.backgroundImage = track.artUrl ? `url("${track.artUrl}")` : '';
      list.textContent = '';
      lastSide = null; lastRow = null; lastBubble = null; rcpt = null;
      sent.clear();
      covers = [];
      coversFor(track).then((c) => { covers = c; });
      unread.textContent = String(Math.floor(rand(3, 40)));
      tick();
    },
    onLine,
    onReset() { list.textContent = ''; lastSide = null; lastRow = null; root.classList.remove('typing'); },
    onPause(paused) { if (paused) root.classList.remove('typing'); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
