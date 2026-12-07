// Karaoke Bar: a private karaoke room, neon on the walls, a big TV on a
// stand and the mic waiting in the foreground. The TV plays the cheesy
// backdrop (the cover, slowly panning, with a lens flare) and the lyrics in
// classic outlined karaoke type: each word turns from white to yellow as
// it's sung, the next line waiting underneath. Gaps count you in with dots;
// the chorus gets a score pop.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric } from './lib.js';
import { artCycler, artFrame } from './art.js';

const FAM = "'Inter Tight', system-ui, sans-serif";

css('karaokebar', `
.sc-karaokebar .walls { position: absolute; inset: 0; background: linear-gradient(90deg, #1a0d2a, #2a1240 50%, #1a0d2a); }
.sc-karaokebar .neon { position: absolute; border-radius: 99px; border: .5vmin solid #ff4fd8; box-shadow: 0 0 1vmin #ff4fd8, 0 0 4vmin #ff4fd8, inset 0 0 1vmin #ff4fd8; opacity: .85; }
.sc-karaokebar .neon.b { border-color: #3ef2ff; box-shadow: 0 0 1vmin #3ef2ff, 0 0 4vmin #3ef2ff, inset 0 0 1vmin #3ef2ff; }
.sc-karaokebar .tv { position: relative; width: var(--tw); aspect-ratio: 16 / 9.6; padding: 1.6%; border-radius: calc(var(--tw) * .018); transform: rotateX(4deg);
  background: linear-gradient(#2a2a2e, #0d0d10); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 calc(var(--tw) * .05) calc(var(--tw) * .09) rgba(0,0,0,.7), 0 0 calc(var(--tw) * .12) rgba(120,60,255,.35); }
.sc-karaokebar .screen { position: relative; height: 100%; border-radius: calc(var(--tw) * .008); overflow: hidden; background: #000; display: grid; grid-template-rows: 14% 1fr auto 6%; padding: 0 5%; }
.sc-karaokebar .bg { position: absolute; inset: -10%; background: center / cover no-repeat; filter: saturate(1.4) brightness(.55) blur(2px); animation: kk-pan 24s ease-in-out infinite alternate; }
@keyframes kk-pan { from { transform: scale(1.1) translateX(-3%); } to { transform: scale(1.25) translateX(3%); } }
.sc-karaokebar .bg2 { position: absolute; inset: 0; background: radial-gradient(circle at 78% 22%, rgba(255,255,230,.7), rgba(255,200,120,.2) 8%, transparent 20%), linear-gradient(transparent 50%, rgba(0,0,40,.75)); }
.sc-karaokebar .hdr { position: relative; display: flex; align-items: center; justify-content: space-between; font: 700 calc(var(--tw) * .022) / 1 ${FAM}; color: #fff; text-shadow: 0 2px 0 #000; }
.sc-karaokebar .hdr b { padding: .3em .6em; border-radius: 4px; background: #e8124f; }
.sc-karaokebar .txt { position: relative; color: #fff; font-style: italic; letter-spacing: -.01em; --ghost: 1; padding-top: 2%;
  -webkit-text-stroke: .045em #1f2bd6; paint-order: stroke fill; text-shadow: 0 .06em 0 #000; }
.sc-karaokebar .txt .lw { transition: color .12s; }
.sc-karaokebar .txt .lw:not(.wait) { color: #ffe23a; -webkit-text-stroke-color: #d6125a; }
.sc-karaokebar .nxt { position: relative; color: #fff; font: italic 800 calc(var(--tw) * .034) / 1.2 ${FAM}; -webkit-text-stroke: .045em #1f2bd6; paint-order: stroke fill; opacity: .9; padding: 2% 0 1%; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-karaokebar .dots { position: absolute; left: 50%; top: 50%; translate: -50% -50%; display: flex; gap: calc(var(--tw) * .03); }
.sc-karaokebar .dots i { width: calc(var(--tw) * .04); aspect-ratio: 1; border-radius: 50%; background: #ffe23a; box-shadow: 0 0 0 .5vmin #d6125a; }
.sc-karaokebar .score { position: absolute; right: 5%; top: 18%; font: italic 900 calc(var(--tw) * .07) / 1 ${FAM}; color: #ffe23a; -webkit-text-stroke: .05em #d6125a; paint-order: stroke fill; }
.sc-karaokebar .stand { position: absolute; left: 50%; bottom: 0; width: 18%; height: 14%; translate: -50% 0; background: linear-gradient(90deg, #111, #333 50%, #111); clip-path: polygon(35% 0, 65% 0, 100% 100%, 0 100%); }
.sc-karaokebar .mic { position: absolute; right: 7%; bottom: -4%; width: 9vmin; height: 34vmin; rotate: -14deg; pointer-events: none; }
.sc-karaokebar .mic i { position: absolute; left: 0; right: 0; top: 0; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, rgba(0,0,0,.45) 1px, transparent 1.6px) 0 0 / 5px 5px, radial-gradient(circle at 35% 30%, #eee, #888 40%, #333 75%); box-shadow: 0 0 2vmin rgba(255,79,216,.5); }
.sc-karaokebar .mic b { position: absolute; left: 22%; right: 22%; top: 40%; bottom: 0; border-radius: 0 0 40% 40% / 0 0 10% 10%; background: linear-gradient(90deg, #111, #444 45%, #111); }
`);

export default function karaokebar(root, ctx) {
  root.classList.add('sc-karaokebar');
  const { stage } = room(root, { wall: 'linear-gradient(90deg, #1a0d2a, #2a1240 50%, #1a0d2a)', light: ['50%', '40%'], lightColor: 'rgba(160, 90, 255, .25)', floor: 'linear-gradient(#2a1238, #0d0614)', floorHeight: '30%', vignette: 0.7 });
  [[6, 14, 14, 30, ''], [82, 10, 12, 40, 'b'], [10, 62, 22, 6, 'b'], [76, 70, 18, 5, '']].forEach(([x, y, w, h, c]) => { const n = el('div', 'neon ' + c); stage.parentNode.insertBefore(n, stage); n.style.cssText = `left:${x}%; top:${y}%; width:${w}vmin; height:${h}vmin;`; });
  const tv = el('div', 'tv kk-obj', stage);
  const screen = el('div', 'screen', tv);
  const bg = el('div', 'bg', screen);
  el('div', 'bg2', screen);
  const hdr = el('div', 'hdr', screen);
  const title = el('span', null, hdr);
  el('b', null, hdr, 'KARAOKE');
  const txt = el('div', 'txt', screen);
  const nxt = el('div', 'nxt', screen);
  el('div', null, screen);
  const mic = el('div', 'mic', root);
  el('b', null, mic); el('i', null, mic);
  const seq = sequencer();
  let lyr = null, said = -1, dots = null;

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--tw', Math.round(Math.min(W * (W < H ? 0.98 : 0.84), H * 0.82 * 16 / 9.6)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  bg.style.overflow = 'hidden';
  const pics = artCycler(ctx, artFrame(bg, { ms: 1400 }), { tilt: 6, every: 3 });
  const cover = () => { bg.style.backgroundImage = ctx.track?.artUrl ? 'none' : 'linear-gradient(#ff7a59, #6b2fd6)'; pics.track(); title.textContent = ctx.track ? `♪ ${ctx.track.name}` : ''; };
  cover();

  async function onLine(l) {
    const alive = seq.next();
    dots?.remove(); dots = null;
    nxt.textContent = l.nextLine && !l.nextLine.isGap ? l.nextLine.text : '';
    if (l.isGap) {
      txt.textContent = ''; lyr = null;
      dots = el('div', 'dots', screen);
      const ds = [0, 1, 2, 3].map(() => el('i', null, dots));
      ds.forEach((d, i) => anim(d, [{ opacity: 1 }, { opacity: 0.15 }], { duration: 300, delay: (l.duration / 4) * i, fill: 'forwards' }));
      return;
    }
    if (l.isChorus && !l.repeat) {
      const s = el('div', 'score', screen, String(80 + Math.floor(rand(0, 20))));
      anim(s, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1800 }).finished.then(() => s.remove());
    }
    await fontReady(FAM, 800);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 800, lineHeight: 1.08, maxSize: 130, gap: 0.24 });
    txt.style.fontStyle = 'italic';
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) { if (b.bar === 0) anim(mic, [{ translate: '0 0' }, { translate: '0 -1%' }, { translate: '0 0' }], 260); },
    onTrack: cover,
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
