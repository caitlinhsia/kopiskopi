// Search Bar: a plain search page. Each line gets typed into the box with
// a blinking caret while suggestions drop down underneath (the next line
// among them, if you're quick). Chorus = it's "Trending"; gaps = the box
// clears and the suggestions go wandering.
import { el, css, anim, pick, sequencer, fitRows, fontReady, clamp } from './lib.js';

css('search', `
.sc-search { background: #fbfaf7; overflow: hidden; color: #1f1f1f; }
.sc-search .logo { position: absolute; left: 50%; top: 9%; translate: -50% 0; font: 400 clamp(34px, 9vmin, 96px)/1 'Fredoka', sans-serif; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
.sc-search .logo span:nth-child(1) { color: #8a4b23; } .sc-search .logo span:nth-child(2) { color: #d9822b; } .sc-search .logo span:nth-child(3) { color: #3d7a4a; }
.sc-search .logo span:nth-child(4) { color: #c23b3b; } .sc-search .logo span:nth-child(5) { color: #2d5aa8; }
.sc-search .box { position: absolute; left: 50%; top: 30%; translate: -50% 0; width: min(90vw, 1000px); border-radius: calc(var(--fs) * .9); background: #fff; z-index: 2;
  box-shadow: 0 .3vmin 1.2vmin rgba(60,40,20,.18), 0 0 0 1px #e6e1d8; padding: .45em .9em .45em 2.2em; font: 400 var(--fs, 34px)/1.25 'Schibsted Grotesk', sans-serif; }
.sc-search .box.open { border-radius: calc(var(--fs) * .9) calc(var(--fs) * .9) 0 0; }
.sc-search .box::before { content: ''; position: absolute; left: .75em; top: .62em; width: .55em; height: .55em; border: .1em solid #8a8178; border-radius: 50%; }
.sc-search .box::after { content: ''; position: absolute; left: 1.24em; top: 1.15em; width: .1em; height: .35em; background: #8a8178; rotate: -45deg; }
.sc-search .q { white-space: pre-wrap; word-break: break-word; }
.sc-search .caret { display: inline-block; width: .06em; height: 1.05em; margin-left: .03em; vertical-align: -.15em; background: #2d5aa8; animation: s-blink 1s steps(1) infinite; }
@keyframes s-blink { 50% { opacity: 0; } }
.sc-search .sugg { position: absolute; left: 0; right: 0; top: 100%; background: #fff; border-radius: 0 0 calc(var(--fs) * .9) calc(var(--fs) * .9); box-shadow: 0 1vmin 1.6vmin rgba(60,40,20,.18), 0 0 0 1px #e6e1d8; padding: .3em 0 .6em; font-size: .62em; overflow: hidden; }
.sc-search .sugg div { padding: .35em 1.2em .35em 3.4em; color: #3b3a38; position: relative; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-search .sugg div::before { content: '\\2315'; position: absolute; left: 1.4em; color: #a59c92; }
.sc-search .sugg div b { font-weight: 700; color: #1f1f1f; }
.sc-search .sugg div.hot::before { content: '\\2197'; color: #c23b3b; }
.sc-search .sugg div.sel { background: #f3efe8; }
.sc-search .tag { display: inline-block; margin-left: .6em; padding: .05em .5em; border-radius: 1em; background: #fde7e3; color: #c23b3b; font-size: .8em; font-weight: 700; }
.sc-search .foot { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.4vmin 3vmin; background: #f1eee8; color: #7a736b; display: flex; gap: 3vmin; font: 400 clamp(10px, 1.7vmin, 15px) 'Schibsted Grotesk', sans-serif; }
`);

const TAILS = [' lyrics', ' meaning', ' chords', ' song', ' live', ' acoustic', ' karaoke', ' who sings'];

export default function search(root, ctx) {
  root.classList.add('sc-search');
  const logo = el('div', 'logo', root);
  ['k', 'o', 'p', 'i', 's'].forEach((c) => el('span', '', logo, c));
  logo.append('earch');
  const box = el('div', 'box', root);
  const q = el('span', 'q', box);
  const caret = el('span', 'caret', box);
  let sugg = null;
  const foot = el('div', 'foot', root);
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
    const W = Math.min(root.clientWidth * 0.9, 1000) * 0.84;
    const { size } = fitRows(l.text, { family: "'Schibsted Grotesk'", weight: 400, maxWidth: W, maxHeight: root.clientHeight * 0.2, maxSize: clamp(root.clientHeight * 0.075, 18, 52), lineHeight: 1.25 });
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
    destroy() { seq.cancel(); timers.forEach(clearTimeout); },
  };
}
