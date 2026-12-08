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
/* bouncing ball, stage beams, the crowd */
.sc-karaokebar .ball { position: absolute; left: 0; top: 0; width: calc(var(--tw) * .028); aspect-ratio: 1; border-radius: 50%; z-index: 3; pointer-events: none; opacity: 0;
  background: radial-gradient(circle at 35% 30%, #fff, var(--bc, #ffe23a) 45%, color-mix(in srgb, var(--bc, #ffe23a) 60%, #000)); box-shadow: 0 0 calc(var(--tw) * .02) var(--bc, #ffe23a); transition: opacity .2s; }
.sc-karaokebar .beam { position: absolute; top: -10%; width: 34vmax; height: 120%; transform-origin: 50% 0; pointer-events: none; mix-blend-mode: screen; opacity: .5;
  background: linear-gradient(var(--beam, rgba(255,79,216,.55)), transparent 85%); clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); filter: blur(6px); transition: background .6s; }
.sc-karaokebar .crowd { position: absolute; left: -4%; right: -4%; bottom: -2%; height: var(--ch, 22%); pointer-events: none; z-index: 2; }
.sc-karaokebar .crowd .p { position: absolute; bottom: 0; background: #07030c; border-radius: 50% 50% 0 0 / 30% 30% 0 0; }
.sc-karaokebar .crowd .p::before { content: ''; position: absolute; left: 50%; bottom: 92%; width: 46%; aspect-ratio: .85; translate: -50% 0; border-radius: 50%; background: #07030c; }
.sc-karaokebar .crowd .p.arm::after { content: ''; position: absolute; left: 70%; bottom: 80%; width: 12%; height: 120%; background: #07030c; border-radius: 40px; transform-origin: 50% 100%; rotate: 18deg; }
.sc-karaokebar .crowd .lite { position: absolute; width: .8vmin; height: 1.3vmin; border-radius: 2px; background: #fff; box-shadow: 0 0 1vmin #fff, 0 0 3vmin rgba(255,255,255,.6); }
.sc-karaokebar .crowd .rim { position: absolute; inset: 0; background: linear-gradient(transparent, rgba(7,3,12,.6)); }
/* lyric styles, one per section */
.sc-karaokebar .screen[data-k="pop"] .txt { -webkit-text-stroke-color: #ff2f92; font-style: normal; }
.sc-karaokebar .screen[data-k="pop"] .txt .lw:not(.wait) { color: #4ff3ff; -webkit-text-stroke-color: #1f2bd6; }
.sc-karaokebar .screen[data-k="retro"] .txt { -webkit-text-stroke-color: #12b8d6; font-style: normal; letter-spacing: .02em; }
.sc-karaokebar .screen[data-k="retro"] .txt .lw:not(.wait) { color: #ff4fd8; -webkit-text-stroke-color: #fff; }
.sc-karaokebar .screen[data-k="script"] .txt { -webkit-text-stroke: .03em #5a2400; font-style: normal; }
.sc-karaokebar .screen[data-k="script"] .txt .lw:not(.wait) { color: #ffcc4a; -webkit-text-stroke-color: #b0122f; }
`);

const STYLES = {
  classic: { family: FAM, weight: 800, italic: true, ball: '#ffe23a', beam: 'rgba(255,79,216,.55)' },
  pop: { family: "'Fredoka', sans-serif", weight: 700, italic: false, ball: '#4ff3ff', beam: 'rgba(62,242,255,.5)' },
  retro: { family: "'Bebas Neue', sans-serif", weight: 400, italic: false, ball: '#ff4fd8', beam: 'rgba(255,120,40,.5)', upper: true },
  script: { family: "'Pacifico', cursive", weight: 400, italic: false, ball: '#ffcc4a', beam: 'rgba(255,200,90,.45)' },
};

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
  const ball = el('div', 'ball', screen);
  // two beams sweeping from the ceiling
  const beams = [[-8, 1], [70, -1]].map(([x, d]) => { const b = el('div', 'beam'); stage.parentNode.insertBefore(b, stage); b.style.left = x + '%'; b._d = d; return b; });
  // the crowd in front of the screen: heads, shoulders, a few phone lights
  const crowd = el('div', 'crowd', root);
  const people = [];
  for (let i = 0; i < 16; i++) {
    const p = el('div', 'p' + (i % 5 === 2 ? ' arm' : ''), crowd);
    const w = rand(7, 11), h = rand(42, 78);
    p.style.cssText = `left:${i * 6.6 + rand(-2, 2)}%; width:${w}%; height:${h}%; opacity:${(0.85 + rand(0, 0.15)).toFixed(2)};`;
    p._ph = rand(0, 6);
    people.push(p);
    if (i % 4 === 1) { const l = el('div', 'lite', crowd); l.style.left = `${i * 6.6 + 4}%`; l.style.bottom = `${h + rand(6, 16)}%`; l._ph = rand(0, 6); people.push(l); }
  }
  el('div', 'rim', crowd);
  const mic = el('div', 'mic', root);
  el('b', null, mic); el('i', null, mic);
  const seq = sequencer();
  let lyr = null, said = -1, dots = null, kstyle = 'classic', since = 0, lastChorus = null, t = 0, beat = 0;
  const ballAt = { x: 0, y: 0, on: false };
  function nextStyle(l) {
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus;
    if (!l.isGap) lastChorus = chorus;
    if (chorus) kstyle = 'classic';
    else if (turn || since >= 4) { since = 0; kstyle = pick(['pop', 'retro', 'script', 'classic'].filter((k) => k !== kstyle)); }
    const st = STYLES[kstyle];
    screen.dataset.k = kstyle;
    root.style.setProperty('--bc', st.ball);
    beams.forEach((b) => { b.style.setProperty('--beam', l.isChorus ? 'rgba(255,255,255,.55)' : st.beam); });
  }
  /** Hops the ball onto word i, in an arc. */
  function hop(i) {
    const sp = lyr?.spans?.[i];
    if (!sp) return;
    // layout coordinates (the TV is tilted, so screen rects would skew)
    const bw = ball.offsetWidth;
    const fs = parseFloat(getComputedStyle(txt).fontSize) || 40;
    const x = txt.offsetLeft + sp.offsetLeft + sp.offsetWidth / 2 - bw / 2;
    const y = txt.offsetTop + sp.offsetTop - fs * 0.02 - bw * 1.1;
    const from = ballAt.on ? ballAt : { x, y: y - bw * 3 };
    const peak = Math.min(from.y, y) - Math.max(bw * 1.6, Math.abs(x - from.x) * 0.25);
    ball.style.opacity = 1;
    const per = Math.min(420, Math.max(160, (ctx.beat?.period || 500) * 0.6));
    anim(ball, [{ transform: `translate(${from.x}px, ${from.y}px) scale(1, 1)` }, { transform: `translate(${(from.x + x) / 2}px, ${peak}px) scale(.95, 1.05)`, offset: 0.5 }, { transform: `translate(${x}px, ${y}px) scale(1.25, .75)`, offset: 0.92 }, { transform: `translate(${x}px, ${y}px) scale(1, 1)` }], { duration: per, easing: 'linear', fill: 'forwards' });
    Object.assign(ballAt, { x, y, on: true });
  }

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--tw', Math.round(Math.min(W * (W < H ? 0.98 : 0.84), H * 0.78 * 16 / 9.6)) + 'px');
    root.style.setProperty('--ch', W < H ? '24%' : '20%');
  };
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
    nextStyle(l);
    nxt.textContent = l.nextLine && !l.nextLine.isGap ? l.nextLine.text : '';
    if (l.isGap) {
      txt.textContent = ''; lyr = null;
      ball.style.opacity = 0; ballAt.on = false;
      dots = el('div', 'dots', screen);
      const ds = [0, 1, 2, 3].map(() => el('i', null, dots));
      ds.forEach((d, i) => anim(d, [{ opacity: 1 }, { opacity: 0.15 }], { duration: 300, delay: (l.duration / 4) * i, fill: 'forwards' }));
      return;
    }
    if (l.isChorus && !l.repeat) {
      const s = el('div', 'score', screen, String(80 + Math.floor(rand(0, 20))));
      anim(s, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1800 }).finished.then(() => s.remove());
    }
    const st = STYLES[kstyle];
    await fontReady(st.family, st.weight);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: st.family, weight: st.weight, lineHeight: kstyle === 'script' ? 1.3 : 1.08, maxSize: 130, gap: 0.24, upper: st.upper });
    txt.style.fontStyle = st.italic ? 'italic' : 'normal';
    anim(txt, [{ opacity: 0, transform: 'translateY(8%)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' });
    // the ball waits over the first word
    ballAt.on = false;
    requestAnimationFrame(() => { if (alive() && lyr) hop(Math.max(0, said)); });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); const nxtI = Math.min(index + 1, (lyr?.spans?.length || 1) - 1); hop(index < (lyr?.spans?.length || 0) - 1 ? nxtI : index); },
    onBeat(b) { beat = 1; if (b.bar === 0) anim(mic, [{ translate: '0 0' }, { translate: '0 -1%' }, { translate: '0 0' }], 260); },
    onTick({ dt, playing }) {
      if (!dt) return;
      t += dt; beat = Math.max(0, beat - dt * 3);
      beams.forEach((b, i) => { b.style.rotate = `${(Math.sin(t * 0.5 + i * 2) * 22 * b._d).toFixed(2)}deg`; });
      // the crowd bobs on the beat; phone lights sway
      people.forEach((p, i) => {
        if (p.classList.contains('lite')) p.style.transform = `translateX(${(Math.sin(t * 1.4 + p._ph) * 10).toFixed(1)}px)`;
        else p.style.transform = `translateY(${(-beat * (i % 3 === 0 ? 6 : 3) + Math.sin(t * 2 + p._ph) * 1.5).toFixed(1)}px)`;
      });
      void playing;
    },
    onTrack: cover,
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
