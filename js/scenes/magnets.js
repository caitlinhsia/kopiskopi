// Fridge Magnets: close up on a fridge door in the kitchen light. Each word
// is its own magnet tile, and it snaps onto the door as it's sung, a little
// crooked like everyone's fridge. Chorus words come as chunky plastic
// alphabet letters in primary colours. The cover is stuck up in the corner
// like a takeout menu; the door rattles on instrumentals.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';
import { artCycler, applyLook } from './art.js';

const SERIF = "'Playfair Display', Georgia, serif";
const TOY = "'Fredoka', 'Inter Tight', sans-serif";
const TOYS = ['#e63a2e', '#f5b400', '#1f7ae0', '#22a356', '#9b3fd1', '#ff7a1a'];

css('magnets', `
.sc-magnets .door { position: absolute; inset: 0; background:
  linear-gradient(100deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.55) 45%, rgba(255,255,255,0) 60%),
  linear-gradient(180deg, #f3f6f6, #dfe5e6 60%, #ccd4d6); }
.sc-magnets .door::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(0,0,0,.012) 0 1px, transparent 1px 3px); }
.sc-magnets .seam { position: absolute; left: 0; right: 0; top: 74%; height: 1.4%; background: linear-gradient(#b9c3c6, #eef2f3 60%, #c9d1d3); box-shadow: 0 2px 4px rgba(0,0,0,.12); }
.sc-magnets .handle { position: absolute; right: 3.5%; top: 14%; width: 2.2%; min-width: 12px; height: 50%; border-radius: 99px;
  background: linear-gradient(90deg, #9eaab0, #f6f8f9 45%, #8996a0); box-shadow: -6px 10px 16px rgba(0,0,0,.22); }
.sc-magnets .menu { position: absolute; left: 4%; top: 6%; width: min(17vw, 24vh); padding: .5% .5% 2.5%; background: #fbfbf7; rotate: -4deg; box-shadow: 0 6px 14px rgba(0,0,0,.25); }
.sc-magnets .menu .ph { overflow: hidden; }
.sc-magnets .menu img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }
.sc-magnets .menu i { position: absolute; left: 50%; top: -6%; width: 18%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffd166, #e09a00 60%, #9a6500); box-shadow: 0 3px 5px rgba(0,0,0,.35); }
.sc-magnets .txt { position: absolute; left: 10%; right: 10%; top: 20%; bottom: 30%; --ghost: 0; }
.sc-magnets .txt .lw { padding: .1em .32em .14em; margin-bottom: .32em; color: #121212; background: linear-gradient(#fff, #f2f0ea);
  box-shadow: 0 .03em 0 rgba(0,0,0,.18), 0 .1em .16em rgba(0,0,0,.22); }
.sc-magnets .txt .lw.wait { opacity: 0; transform: translateY(-.5em) scale(1.12) rotate(var(--r, 0deg)); filter: none; }
.sc-magnets .txt .lw:not(.wait) { transform: rotate(var(--r, 0deg)); transition: opacity .1s, transform .26s cubic-bezier(.3,1.6,.5,1); }
.sc-magnets .txt.toy .lw { background: none; box-shadow: none; padding: 0 .05em; letter-spacing: .02em; }
.sc-magnets .txt.toy .lw b { display: inline-block; font-weight: 700; color: var(--c); text-shadow: 0 .04em 0 color-mix(in srgb, var(--c) 60%, #000), 0 .1em .12em rgba(0,0,0,.25); rotate: var(--lr, 0deg); }
`);

export default function magnets(root, ctx) {
  root.classList.add('sc-magnets');
  const { stage } = room(root, { floor: false, light: ['40%', '-20%'], lightColor: 'rgba(255, 246, 225, .5)', grain: 0.08, vignette: 0.35 });
  const door = el('div', 'door', stage);
  el('div', 'seam', door);
  el('div', 'handle', door);
  const menu = el('div', 'menu', door);
  const art = el('img', null, el('div', 'ph', menu));
  art.alt = '';
  // the magnet-pinned photo gets swapped every few lines, pinned at a new angle
  const pics = artCycler(ctx, (url, look, info) => {
    const swap = () => { art.src = url; applyLook(art, look); };
    if (info.first) return swap();
    menu.animate([{ transform: 'none' }, { transform: 'translateY(-6%) rotate(3deg)', opacity: 0.4 }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' });
    setTimeout(() => { swap(); menu.style.rotate = (Math.random() * 10 - 6).toFixed(1) + 'deg'; }, 350);
  }, { tilt: 3, every: 4 });
  el('i', null, menu);
  const txt = el('div', 'txt', door);
  const seq = sequencer();
  let lyr = null, said = -1;

  const cover = () => { const u = ctx.track?.artUrl; menu.style.display = u ? '' : 'none'; pics.track(); };
  cover();

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) {
      anim(door, [{ transform: 'translateX(0)' }, { transform: 'translateX(-.4%)' }, { transform: 'translateX(.4%)' }, { transform: 'translateX(0)' }], { duration: 260, iterations: 2 });
      return;
    }
    const toy = !!l.isChorus;
    const fam = toy ? TOY : SERIF;
    await fontReady(fam, 700);
    if (!alive()) return;
    txt.classList.toggle('toy', toy);
    lyr = lyric(txt, l, { family: fam, weight: 700, lineHeight: 1.35, maxSize: 120, gap: toy ? 0.5 : 0.34, fill: 0.9 });
    lyr.spans.forEach((s) => {
      s.style.setProperty('--r', rand(-4, 4).toFixed(1) + 'deg');
      if (toy) {
        const word = s.textContent;
        s.textContent = '';
        [...word].forEach((ch) => { const b = el('b', null, s, ch); b.style.setProperty('--c', pick(TOYS)); b.style.setProperty('--lr', rand(-8, 8).toFixed(1) + 'deg'); });
      }
    });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'dark',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onTrack: cover,
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); },
  };
}
