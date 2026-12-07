// Polaroids: flash, and a fresh instant photo lands on the table. The
// picture develops out of the milky grey into the album cover (cropped and
// toned differently each time) while the line is written on the bottom
// strip in marker as it's sung. Earlier shots lie scattered underneath,
// out of focus.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Caveat', cursive";
const TONES = ['none', 'sepia(.35) saturate(1.2)', 'saturate(1.4) contrast(1.05)', 'grayscale(1) contrast(1.15)', 'hue-rotate(-12deg) saturate(1.3)', 'contrast(1.1) brightness(1.05) saturate(.85)'];

css('polaroid', `
.sc-polaroid .table { position: absolute; inset: 0; background:
  repeating-linear-gradient(92deg, rgba(0,0,0,.06) 0 2px, transparent 2px 9px, rgba(255,255,255,.03) 9px 11px, transparent 11px 31px),
  linear-gradient(160deg, #6d4426, #4a2b16 60%, #33200f); }
.sc-polaroid .pile, .sc-polaroid .hand { position: absolute; inset: 0; }
.sc-polaroid .pol { position: absolute; left: 50%; top: 48%; width: var(--pw); translate: -50% -50%; padding: calc(var(--pw) * .055) calc(var(--pw) * .055) 0;
  background: linear-gradient(175deg, #fffef9, #f1eee4); box-shadow: 0 1px 1px rgba(0,0,0,.15), 0 calc(var(--pw) * .04) calc(var(--pw) * .07) rgba(0,0,0,.45), 0 calc(var(--pw) * .12) calc(var(--pw) * .2) rgba(0,0,0,.3); }
.sc-polaroid .pic { position: relative; width: 100%; aspect-ratio: 1; overflow: hidden; background: #1c1712; box-shadow: inset 0 0 0 1px rgba(0,0,0,.25); }
.sc-polaroid .pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sc-polaroid .pic .milk { position: absolute; inset: 0; background: linear-gradient(160deg, #6f675b, #4e4a42); mix-blend-mode: normal; }
.sc-polaroid .pic .gloss { position: absolute; inset: 0; background: linear-gradient(125deg, rgba(255,255,255,.22), transparent 35%, transparent 70%, rgba(255,255,255,.06)); pointer-events: none; }
.sc-polaroid .cap { height: calc(var(--pw) * .36); padding: calc(var(--pw) * .025) calc(var(--pw) * .02) calc(var(--pw) * .03); display: flex; }
.sc-polaroid .cap .txt { flex: 1; color: #1b2340; --ghost: 0; }
.sc-polaroid .cap .txt .lw:not(.wait) { animation: kk-pol-ink .3s ease-out; }
@keyframes kk-pol-ink { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.sc-polaroid .cap .txt.chorus { color: #b3122e; }
.sc-polaroid .pile .pol { filter: blur(3px) brightness(.72); }
.sc-polaroid .flash { position: absolute; inset: 0; background: #fff; pointer-events: none; opacity: 0; }
`);

export default function polaroid(root, ctx) {
  root.classList.add('sc-polaroid');
  const { stage } = room(root, { floor: false, light: ['30%', '-15%'], lightColor: 'rgba(255, 228, 180, .34)', vignette: 0.62 });
  el('div', 'table', stage);
  const pile = el('div', 'pile', stage);
  const hand = el('div', 'hand', stage);
  const flash = el('div', 'flash', root);
  const seq = sequencer();
  let cur = null, said = -1;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    // the photo is square plus the caption strip: about 1.36x as tall as wide
    root.style.setProperty('--pw', Math.round(Math.min(W * (W < H ? 0.84 : 0.5), (H * 0.84) / 1.42)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function make(line) {
    const p = el('div', 'pol', hand);
    const pic = el('div', 'pic', p);
    const art = ctx.track?.artUrl;
    if (art) {
      const img = el('img', null, pic);
      img.alt = '';
      img.src = art;
      img.style.filter = pick(TONES);
      // a different crop each time
      const z = rand(1, 1.5);
      img.style.transform = `scale(${z}) translate(${rand(-12, 12) / z}%, ${rand(-12, 12) / z}%)`;
    }
    const milk = el('div', 'milk', pic);
    el('div', 'gloss', pic);
    const cap = el('div', 'cap', p);
    const txt = el('div', 'txt', cap);
    const ang = rand(-4, 4);
    p.style.transform = `rotate(${ang}deg)`;
    return { p, milk, txt, ang, lyr: null, line };
  }

  async function onLine(line) {
    const alive = seq.next();
    if (line.isGap) return;
    // the last photo drops onto the pile
    if (cur) {
      const old = cur.p;
      pile.appendChild(old);
      const dx = rand(-34, 34), dy = rand(-26, 26), a = rand(-24, 24);
      anim(old, [{ transform: `rotate(${cur.ang}deg)` }, { transform: `translate(${dx}%, ${dy}%) rotate(${a}deg) scale(.82)` }], { duration: 700, easing: 'cubic-bezier(.3,.7,.2,1)' });
      while (pile.children.length > 4) pile.firstChild.remove();
    }
    anim(flash, [{ opacity: 0.85 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    const c = make(line);
    cur = c;
    anim(c.p, [
      { transform: `translateY(-30%) rotate(${c.ang - 9}deg) scale(1.08)`, opacity: 0 },
      { transform: `rotate(${c.ang}deg) scale(1)`, opacity: 1 },
    ], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'none' });
    // develop: the milk clears over most of the line
    anim(c.milk, [{ opacity: 1 }, { opacity: 0.55, offset: 0.3 }, { opacity: 0 }], { duration: Math.max(1600, line.duration * 0.8), easing: 'ease-out' });
    await fontReady(FAM, 700);
    if (!alive()) return;
    c.lyr = lyric(c.txt, line, { family: FAM, weight: 700, lineHeight: 1, maxSize: 120, gap: 0.24 });
    if (said >= 0) c.lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; cur?.lyr?.light(index); },
    onReset() { pile.textContent = ''; hand.textContent = ''; cur = null; },
    onTrack() { pile.textContent = ''; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
