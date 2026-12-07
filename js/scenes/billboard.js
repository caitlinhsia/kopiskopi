// City Billboards: a big billboard on a rooftop at night, on its steel
// scaffold, lit from below by lamps on arms, the city glowing behind. The
// album cover is the ad's picture and each line goes up beside it in huge
// poster type, panel by panel, as it's sung. Chorus = chase lights run
// round the frame; gaps = the lamps flicker and the sign shows the song.
import { el, css, anim, rand, sequencer, fontReady, room, lyric, palette } from './lib.js';
import { artCycler, artFrame } from './art.js';

const FAM = "'Bebas Neue', 'Inter Tight', sans-serif";

css('billboard', `
.sc-billboard .city { position: absolute; left: 0; right: 0; bottom: 0; height: 40%;
  background: radial-gradient(circle, rgba(255,214,140,.9) .8px, transparent 1.4px) 0 0 / 11px 9px, linear-gradient(transparent, rgba(255,150,80,.18));
  -webkit-mask: linear-gradient(90deg, #000 0 8%, transparent 8% 10%, #000 10% 22%, transparent 22% 25%, #000 25% 41%, transparent 41% 44%, #000 44% 60%, transparent 60% 63%, #000 63% 80%, transparent 80% 83%, #000 83%);
  mask: linear-gradient(90deg, #000 0 8%, transparent 8% 10%, #000 10% 22%, transparent 22% 25%, #000 25% 41%, transparent 41% 44%, #000 44% 60%, transparent 60% 63%, #000 63% 80%, transparent 80% 83%, #000 83%); opacity: .6; }
.sc-billboard .roof { position: absolute; left: 0; right: 0; bottom: 0; height: 12%; background: linear-gradient(#1b1d24, #0b0c10); box-shadow: 0 -2px 0 #2a2d36; }
.sc-billboard .rig { position: absolute; left: 50%; top: 44%; width: var(--bw); translate: -50% -50%; }
.sc-billboard .board { position: relative; width: 100%; aspect-ratio: 2.6; display: grid; grid-template-columns: 34% 1fr; background: var(--acc);
  box-shadow: 0 0 0 calc(var(--bw) * .012) #23252c, 0 0 0 calc(var(--bw) * .016) #3a3d46, 0 calc(var(--bw) * .03) calc(var(--bw) * .06) rgba(0,0,0,.6); overflow: hidden; }
.sc-billboard .board::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, transparent calc(25% - 1px), rgba(0,0,0,.12) 25%, transparent calc(25% + 1px), transparent calc(50% - 1px), rgba(0,0,0,.12) 50%, transparent calc(50% + 1px), transparent calc(75% - 1px), rgba(0,0,0,.12) 75%, transparent calc(75% + 1px)),
    linear-gradient(rgba(255,240,200,.32), transparent 35%, transparent 60%, rgba(0,0,0,.35)); }
.sc-billboard .art { position: relative; background: #222; overflow: hidden; }
.sc-billboard .art::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(90deg, transparent 70%, var(--acc)); }
.sc-billboard .copy { position: relative; padding: 5% 5% 5% 3%; display: flex; flex-direction: column; }
.sc-billboard .copy .txt { flex: 1; color: var(--ink); --ljust: flex-start; --lalign: left; --ghost: 0; letter-spacing: .01em; }
.sc-billboard .copy .txt .lw:not(.wait) { animation: kk-bb .3s cubic-bezier(.2,.8,.2,1); }
@keyframes kk-bb { from { clip-path: inset(0 0 100% 0); transform: translateY(-.1em); } to { clip-path: inset(0 0 0 0); } }
.sc-billboard .tag { font: 600 calc(var(--bw) * .016) / 1 'Inter Tight', sans-serif; letter-spacing: .14em; color: var(--ink); opacity: .7; text-transform: uppercase; }
.sc-billboard .legs { position: relative; height: calc(var(--bw) * .2); display: flex; justify-content: space-around; }
.sc-billboard .legs i { width: calc(var(--bw) * .018); background: linear-gradient(90deg, #1a1c22, #3d404a, #1a1c22); }
.sc-billboard .legs::before { content: ''; position: absolute; left: 4%; right: 4%; top: 0; height: calc(var(--bw) * .014); background: #2b2e36; }
.sc-billboard .lamp { position: absolute; bottom: calc(100% - var(--bw) * .02); width: calc(var(--bw) * .05); height: calc(var(--bw) * .02); background: #2b2e36; border-radius: 3px; }
.sc-billboard .lamp::after { content: ''; position: absolute; left: 50%; bottom: 100%; width: calc(var(--bw) * .22); height: calc(var(--bw) * .38); translate: -50% 0;
  background: linear-gradient(0deg, rgba(255,236,190,.22), transparent 80%); clip-path: polygon(45% 100%, 55% 100%, 100% 0, 0 0); mix-blend-mode: screen; pointer-events: none; }
.sc-billboard.tall .board { aspect-ratio: .82; grid-template-columns: 1fr; grid-template-rows: 46% 1fr; }
.sc-billboard.tall .art::after { background: linear-gradient(transparent 70%, var(--acc)); }
.sc-billboard.tall .bulbs { aspect-ratio: .86; }
.sc-billboard.tall .tag { font-size: calc(var(--bw) * .03); }
.sc-billboard .bulbs { position: absolute; left: calc(var(--bw) * -.02); right: calc(var(--bw) * -.02); top: calc(var(--bw) * -.02); aspect-ratio: 2.45; pointer-events: none; border: calc(var(--bw) * .011) dotted #ffe9a8; opacity: 0; transition: opacity .3s; }
.sc-billboard .bulbs.on { opacity: 1; animation: kk-chase .35s steps(1) infinite; filter: drop-shadow(0 0 5px #ffcf60); }
@keyframes kk-chase { 50% { border-color: #ff9f3a; } }
`);

export default function billboard(root, ctx) {
  root.classList.add('sc-billboard');
  const { stage } = room(root, { wall: 'linear-gradient(#070a18, #18183a 60%, #3b2440)', floor: false, light: ['50%', '80%'], lightColor: 'rgba(255, 170, 110, .18)', vignette: 0.6 });
  el('div', 'city', stage);
  el('div', 'roof', stage);
  const rig = el('div', 'rig', stage);
  const board = el('div', 'board', rig);
  const bulbs = el('div', 'bulbs', rig);
  const art = el('div', 'art', board);
  const copy = el('div', 'copy', board);
  const tag = el('div', 'tag', copy);
  const txt = el('div', 'txt', copy);
  const legs = el('div', 'legs', rig);
  [0, 1, 2, 3].forEach(() => el('i', null, legs));
  const lamps = [12, 38, 62, 88].map((x) => { const l = el('div', 'lamp', legs); l.style.left = `calc(${x}% - var(--bw) * .025)`; l.style.top = '0'; return l; });
  const seq = sequencer();
  let lyr = null, said = -1;

  const paint = () => { const p = palette(ctx); root.style.setProperty('--acc', p.accent); root.style.setProperty('--ink', p.ink); };
  const pics = artCycler(ctx, artFrame(art), { tilt: 5 });
  const cover = () => { pics.track(); tag.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'now playing'; };
  paint(); cover();
  const size = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--bw', Math.round(tall ? Math.min(W * 0.86, H * 0.62 * 0.82) : Math.min(W * 0.94, H * 0.62 * 2.6)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    bulbs.classList.toggle('on', !!l.isChorus);
    if (l.isGap) {
      lamps.forEach((lp, i) => anim(lp, [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 500, delay: i * 90 }));
      await fontReady(FAM);
      if (!alive()) return;
      lyr = lyric(txt, { text: ctx.track?.name || '♪', words: [] }, { family: FAM, lineHeight: 0.92, maxSize: 400, gap: 0.22, timed: false });
      return;
    }
    await fontReady(FAM);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, lineHeight: 0.92, maxSize: 400, gap: 0.22, upper: true });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onColors: paint,
    onTrack() { cover(); paint(); },
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
