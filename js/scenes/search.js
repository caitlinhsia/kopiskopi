// Search Bar: a plain search page. Each line gets typed into the box with
// a blinking caret while suggestions drop down underneath (the next line
// among them, if you're quick). Chorus = it's "Trending"; gaps = the box
// clears and the suggestions go wandering.
import { el, css, anim, pick, sequencer, fitRows, fontReady, clamp, room } from './lib.js';

css('search', `
.sc-search .lap { position: relative; width: var(--lw); }
.sc-search .lid { position: relative; aspect-ratio: 1.6; padding: 2.2%; border-radius: calc(var(--lw) * .025) calc(var(--lw) * .025) 0 0; background: linear-gradient(#2b2c30, #17181b);
  box-shadow: inset 0 0 0 1px #45464c, 0 calc(var(--lw) * .02) calc(var(--lw) * .06) rgba(0,0,0,.5); }
.sc-search .lid::before { content: ''; position: absolute; left: 50%; top: .8%; width: .7%; aspect-ratio: 1; border-radius: 50%; background: #0a0a0c; box-shadow: inset 0 0 0 1px #333; }
.sc-search .scr { position: relative; height: 100%; container-type: size; overflow: hidden; background: #fbfaf7; color: #1f1f1f; border-radius: 3px; }
.sc-search .scr::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(125deg, rgba(255,255,255,.18), transparent 32%); z-index: 9; }
.sc-search .base { position: relative; left: -7%; width: 114%; height: calc(var(--lw) * .028); border-radius: 0 0 calc(var(--lw) * .03) calc(var(--lw) * .03) / 0 0 calc(var(--lw) * .02) calc(var(--lw) * .02);
  background: linear-gradient(#d6d8dc, #8e9196); box-shadow: 0 calc(var(--lw) * .02) calc(var(--lw) * .03) rgba(0,0,0,.45); }
.sc-search .base::before { content: ''; position: absolute; left: 42%; right: 42%; top: 0; height: 40%; border-radius: 0 0 8px 8px; background: #a9acb1; }
.sc-search .mug { position: absolute; right: -14%; bottom: 0; width: calc(var(--lw) * .1); aspect-ratio: .9; border-radius: 0 0 22% 22%; background: linear-gradient(90deg, #b8462e, #e26a4b 40%, #a63b24); }
.sc-search .mug::after { content: ''; position: absolute; right: -30%; top: 20%; width: 34%; height: 45%; border: calc(var(--lw) * .012) solid #c4513a; border-left: 0; border-radius: 0 50% 50% 0; }
.sc-search .logo { position: absolute; left: 50%; top: 9%; translate: -50% 0; font: 400 clamp(34px, 9cqmin, 96px)/1 'Fredoka', sans-serif; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
.sc-search .logo span:nth-child(1) { color: #8a4b23; } .sc-search .logo span:nth-child(2) { color: #d9822b; } .sc-search .logo span:nth-child(3) { color: #3d7a4a; }
.sc-search .logo span:nth-child(4) { color: #c23b3b; } .sc-search .logo span:nth-child(5) { color: #2d5aa8; }
.sc-search .box { position: absolute; left: 50%; top: 30%; translate: -50% 0; width: min(90cqw, 1000px); border-radius: calc(var(--fs) * .9); background: #fff; z-index: 2;
  box-shadow: 0 .3cqmin 1.2cqmin rgba(60,40,20,.18), 0 0 0 1px #e6e1d8; padding: .45em .9em .45em 2.2em; font: 400 var(--fs, 34px)/1.25 'Schibsted Grotesk', sans-serif; }
.sc-search .box.open { border-radius: calc(var(--fs) * .9) calc(var(--fs) * .9) 0 0; }
.sc-search .box::before { content: ''; position: absolute; left: .75em; top: .62em; width: .55em; height: .55em; border: .1em solid #8a8178; border-radius: 50%; }
.sc-search .box::after { content: ''; position: absolute; left: 1.24em; top: 1.15em; width: .1em; height: .35em; background: #8a8178; rotate: -45deg; }
.sc-search .q { white-space: pre-wrap; word-break: break-word; }
.sc-search .caret { display: inline-block; width: .06em; height: 1.05em; margin-left: .03em; vertical-align: -.15em; background: #2d5aa8; animation: s-blink 1s steps(1) infinite; }
@keyframes s-blink { 50% { opacity: 0; } }
.sc-search .sugg { position: absolute; left: 0; right: 0; top: 100%; background: #fff; border-radius: 0 0 calc(var(--fs) * .9) calc(var(--fs) * .9); box-shadow: 0 1cqmin 1.6cqmin rgba(60,40,20,.18), 0 0 0 1px #e6e1d8; padding: .3em 0 .6em; font-size: .62em; overflow: hidden; }
.sc-search .sugg div { padding: .35em 1.2em .35em 3.4em; color: #3b3a38; position: relative; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-search .sugg div::before { content: '\\2315'; position: absolute; left: 1.4em; color: #a59c92; }
.sc-search .sugg div b { font-weight: 700; color: #1f1f1f; }
.sc-search .sugg div.hot::before { content: '\\2197'; color: #c23b3b; }
.sc-search .sugg div.sel { background: #f3efe8; }
.sc-search .tag { display: inline-block; margin-left: .6em; padding: .05em .5em; border-radius: 1em; background: #fde7e3; color: #c23b3b; font-size: .8em; font-weight: 700; }
.sc-search .foot { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.4cqmin 3cqmin; background: #f1eee8; color: #7a736b; display: flex; gap: 3cqmin; font: 400 clamp(10px, 1.7cqmin, 15px) 'Schibsted Grotesk', sans-serif; }
`);

const TAILS = [' lyrics', ' meaning', ' chords', ' song', ' live', ' acoustic', ' karaoke', ' who sings'];

export default function search(root, ctx) {
  root.classList.add('sc-search');
  const { stage } = room(root, { wall: '#1a1d26', light: ['30%', '-10%'], lightColor: 'rgba(255, 220, 170, .25)', floor: 'linear-gradient(#5b4330, #2e2117)', floorHeight: '36%', vignette: 0.6 });
  const lap = el('div', 'lap kk-obj', stage);
  const lid = el('div', 'lid', lap);
  const scr = el('div', 'scr', lid);
  el('div', 'base', lap);
  el('div', 'mug', lap);
  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--lw', Math.round(Math.min(W * (W < H ? 0.96 : 0.78), H * 0.78 * 1.6)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const logo = el('div', 'logo', scr);
  ['k', 'o', 'p', 'i', 's'].forEach((c) => el('span', '', logo, c));
  logo.append('earch');
  const box = el('div', 'box', scr);
  const q = el('span', 'q', box);
  const caret = el('span', 'caret', box);
  let sugg = null;
  const foot = el('div', 'foot', scr);
  ['About', 'Privacy', 'Terms', 'Settings'].forEach((t) => el('span', '', foot, t));
  const seq = sequencer();
  let timers = [];

  function suggestions(text, l) {
    sugg?.remove();
    sugg = el('div', 'sugg', box);
    box.classList.add('open');
    const typedText = text.trim();
    const base = l.text.trim();
    const rows = [];
    if (l.isChorus) rows.push({ t: base, hot: true, tag: 'Trending' });
    TAILS.slice().sort(() => Math.random() - 0.5).slice(0, 3).forEach((tl) => rows.push({ t: base + tl }));
    if (l.nextLine && !l.nextLine.isGap) rows.push({ t: l.nextLine.text, hot: false });
    rows.slice(0, 4).forEach((r, i) => {
      const d = el('div', r.hot ? 'hot' : '', sugg);
      const typed = r.t.toLowerCase().startsWith(typedText.toLowerCase()) ? typedText.length : 0;
      if (typed) { d.append(r.t.slice(0, typed)); el('b', '', d, r.t.slice(typed)); } else d.append(r.t);
      if (r.tag) el('span', 'tag', d, r.tag);
      if (i === 0 && l.isChorus) d.classList.add('sel');
    });
    anim(sugg, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 160, easing: 'ease-out' });
  }

  async function onLine(l) {
    const alive = seq.next();
    timers.forEach(clearTimeout); timers = [];
    await fontReady("'Schibsted Grotesk'");
    if (!alive()) return;
    q.textContent = '';
    sugg?.remove(); sugg = null; box.classList.remove('open');
    if (l.isGap) return;
    const W = scr.clientWidth * 0.9 * 0.84;
    const { size } = fitRows(l.text, { family: "'Schibsted Grotesk'", weight: 400, maxWidth: W, maxHeight: scr.clientHeight * 0.24, maxSize: clamp(scr.clientHeight * 0.1, 14, 64), lineHeight: 1.25 });
    box.style.setProperty('--fs', size + 'px');
    const chars = [...l.text];
    const span = clamp(l.duration * 0.55, 400, 2800);
    chars.forEach((ch, i) => timers.push(setTimeout(() => {
      if (!alive()) return;
      q.textContent += ch;
      if (i === Math.floor(chars.length * 0.4) || i === chars.length - 1) suggestions(q.textContent, l);
    }, (i / chars.length) * span + Math.random() * 30)));
  }

  return {
    meta: 'light',
    onLine,
    onTrack() { q.textContent = ''; sugg?.remove(); sugg = null; },
    destroy() { seq.cancel(); timers.forEach(clearTimeout); ro.disconnect(); },
  };
}
