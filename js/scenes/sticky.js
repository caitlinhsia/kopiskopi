// Sticky Notes: close up on a corkboard under a desk lamp. Each line gets a
// fresh Post-it slapped on top and written out in marker as it's sung. The
// notes before it stay pinned behind, a little out of focus. Chorus notes
// are hot pink and get underlined.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Permanent Marker', 'Caveat', cursive";
const COLORS = ['#ffe867', '#ffd36b', '#b8f0a0', '#9fdcff', '#ffb38a'];
const CHORUS = '#ff7eb6';

css('sticky', `
.sc-sticky .kk-room { --wall: #6b4a2c; }
.sc-sticky .cork { position: absolute; inset: -4%; background:
  radial-gradient(circle at 20% 30%, rgba(0,0,0,.16) 1px, transparent 2px) 0 0 / 6px 8px,
  radial-gradient(circle at 70% 60%, rgba(255,240,210,.16) 1px, transparent 2px) 0 0 / 10px 7px,
  radial-gradient(circle at 40% 80%, rgba(70,35,10,.3) 1.5px, transparent 2.5px) 0 0 / 12px 14px,
  linear-gradient(135deg, #b98a57, #9a6a38); }
.sc-sticky .frame { position: absolute; inset: 0; box-shadow: inset 0 0 0 clamp(10px, 2.2vmin, 22px) #4a2f19, inset 0 0 0 calc(clamp(10px, 2.2vmin, 22px) + 3px) #2c1b0e, inset 0 0 80px rgba(0,0,0,.5); pointer-events: none; }
.sc-sticky .board { position: absolute; inset: 0; }
.sc-sticky .note { position: absolute; left: 50%; top: 50%; width: var(--ns); aspect-ratio: 1; translate: -50% -50%; padding: calc(var(--ns) * .1) calc(var(--ns) * .09) calc(var(--ns) * .12);
  background: linear-gradient(170deg, color-mix(in srgb, var(--c) 92%, #fff) 0%, var(--c) 30%, color-mix(in srgb, var(--c) 88%, #000) 100%);
  box-shadow: 0 calc(var(--ns) * .02) calc(var(--ns) * .02) rgba(0,0,0,.18), 0 calc(var(--ns) * .06) calc(var(--ns) * .09) rgba(0,0,0,.35);
  clip-path: polygon(0 0, 100% 0, 100% 100%, 9% 100%, 0 91%); transition: filter .6s, opacity .6s; display: flex; color: #1d1b2b; }
.sc-sticky .note::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 16%; background: linear-gradient(rgba(0,0,0,.07), transparent); }
.sc-sticky .note::after { content: ''; position: absolute; left: 0; bottom: 0; width: 9%; height: 9%; background: linear-gradient(45deg, transparent 50%, color-mix(in srgb, var(--c) 70%, #000) 50%, color-mix(in srgb, var(--c) 92%, #fff)); }
.sc-sticky .note .txt { flex: 1; --ghost: .12; --gblur: 1px; }
.sc-sticky .note .txt .lw:not(.wait) { animation: kk-ink .28s ease-out; }
@keyframes kk-ink { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.sc-sticky .note.old { filter: blur(2.5px) brightness(.82); }
.sc-sticky .note.older { filter: blur(5px) brightness(.66); opacity: .9; }
.sc-sticky .pin { position: absolute; left: 50%; top: 4%; width: calc(var(--ns) * .085); aspect-ratio: 1; translate: -50% 0; border-radius: 50%; z-index: 2;
  background: radial-gradient(circle at 35% 30%, #ffb3a8, #e2321f 45%, #8e1608); box-shadow: 0 calc(var(--ns) * .02) calc(var(--ns) * .02) rgba(0,0,0,.45); }
.sc-sticky .under { position: absolute; left: 6%; right: 10%; height: calc(var(--ns) * .05); bottom: 13%; pointer-events: none; }
.sc-sticky .under path { fill: none; stroke: #1d1b2b; stroke-width: 5; stroke-linecap: round; stroke-dasharray: 600; stroke-dashoffset: 600; }
.sc-sticky .under.go path { transition: stroke-dashoffset .5s ease-out; stroke-dashoffset: 0; }
`);

export default function sticky(root, ctx) {
  root.classList.add('sc-sticky');
  const { stage } = room(root, { floor: false, light: ['38%', '-20%'], lightColor: 'rgba(255, 226, 170, .38)', vignette: 0.6 });
  el('div', 'cork', stage);
  const board = el('div', 'board', stage);
  el('div', 'frame', stage);
  const seq = sequencer();
  let notes = [], cur = null, n = 0;

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--ns', Math.round(Math.min(W * (W < H ? 0.86 : 0.62), H * 0.68)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function push(line) {
    // the last notes step back and blur
    notes.forEach((nt, i) => {
      const age = notes.length - i;
      nt.el.classList.toggle('old', age === 1);
      nt.el.classList.toggle('older', age >= 2);
    });
    while (notes.length > 3) notes.shift().el.remove();
    const c = line.isChorus ? CHORUS : COLORS[n++ % COLORS.length];
    const note = el('div', 'note', board);
    note.style.setProperty('--c', c);
    const ang = rand(-5, 5);
    // stagger the pile so the older notes peek out
    const dx = rand(-14, 14), dy = rand(-10, 10);
    note.style.transform = `translate(${dx}%, ${dy}%) rotate(${ang}deg)`;
    el('div', 'pin', note);
    const txt = el('div', 'txt', note);
    anim(note, [
      { transform: `translate(${dx}%, ${dy - 18}%) rotate(${ang - 10}deg) scale(1.18)`, opacity: 0 },
      { transform: `translate(${dx}%, ${dy}%) rotate(${ang}deg) scale(.98)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${dx}%, ${dy}%) rotate(${ang}deg) scale(1)`, opacity: 1 },
    ], { duration: 360, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'none' });
    const nt = { el: note, txt, lyr: null };
    notes.push(nt);
    return nt;
  }

  async function onLine(line) {
    const alive = seq.next();
    if (line.isGap) { cur = null; return; }
    const nt = push(line);
    cur = nt;
    await fontReady(FAM);
    if (!alive()) return;
    nt.lyr = lyric(nt.txt, line, { family: FAM, lineHeight: 1.05, maxSize: 160 });
    if (line.isChorus) {
      const u = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      u.setAttribute('class', 'under');
      u.setAttribute('viewBox', '0 0 300 20');
      u.setAttribute('preserveAspectRatio', 'none');
      u.innerHTML = `<path d="M4 12 C 60 4, 120 18, 180 9 S 270 6, 296 11" />`;
      nt.el.appendChild(u);
      nt.under = u;
    }
    if (said >= 0) nt.lyr.light(said);
  }

  let said = -1;
  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index, line }) {
      said = index;
      cur?.lyr?.light(index);
      if (cur?.under && index === line.words.length - 1) cur.under.classList.add('go');
    },
    onBeat(b) {
      if (b.bar === 0 && cur) anim(cur.el.querySelector('.pin'), [{ scale: 1 }, { scale: 1.08 }, { scale: 1 }], 220);
    },
    onReset() { notes.forEach((nt) => nt.el.remove()); notes = []; cur = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
