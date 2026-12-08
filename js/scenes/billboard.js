// City Billboards: a big billboard on a rooftop at night, on its steel
// scaffold, lit from below by lamps on arms, the city glowing behind. The
// album cover is the ad's picture and each line goes up beside it in huge
// poster type, panel by panel, as it's sung. Chorus = chase lights run
// round the frame; gaps = the lamps flicker and the sign shows the song.
import { el, css, anim, rand, pick, sequencer, fontReady, room, lyric, palette } from './lib.js';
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
/* board skins: printed vinyl, an LED screen, hand-painted, neon on black */
.sc-billboard .board.s-led { background: #050505; }
.sc-billboard .board.s-led .art { filter: contrast(1.3) saturate(1.4); }
.sc-billboard .board.s-led .art::after { background: radial-gradient(circle, transparent 45%, #050505 60%) 0 0 / 4px 4px; z-index: 3; }
.sc-billboard .board.s-led .copy::before { content: ''; position: absolute; inset: 0; z-index: 2; pointer-events: none; background: radial-gradient(circle, transparent 50%, rgba(5,5,5,.85) 62%) 0 0 / 4px 4px; }
.sc-billboard .board.s-led .copy .txt { color: #ffb43a; text-shadow: 0 0 .12em rgba(255,160,40,.8); }
.sc-billboard .board.s-led .tag { color: #ffb43a; }
.sc-billboard .board.s-paint { background: #efe6d2; }
.sc-billboard .board.s-paint .art { filter: saturate(.8) contrast(.95) sepia(.2); }
.sc-billboard .board.s-paint .art::after { background: linear-gradient(90deg, transparent 75%, #efe6d2); }
.sc-billboard .board.s-paint .copy .txt { color: #b3271e; }
.sc-billboard .board.s-paint .tag { color: #1d1a17; }
.sc-billboard .board.s-neon { background: #0c0716; }
.sc-billboard .board.s-neon .art { filter: saturate(1.3) brightness(.85); }
.sc-billboard .board.s-neon .art::after { background: linear-gradient(90deg, transparent 60%, #0c0716); }
.sc-billboard .board.s-neon .copy .txt { color: #fff6fd; text-shadow: 0 0 .05em #fff, 0 0 .18em #ff3fc8, 0 0 .45em #ff3fc8; }
.sc-billboard .board.s-neon .copy .txt .lw:not(.wait) { animation: kk-tube .5s steps(1) both; }
@keyframes kk-tube { 0% { opacity: .2; } 20% { opacity: 1; } 35% { opacity: .35; } 55%, 100% { opacity: 1; } }
.sc-billboard .board.s-neon .copy .txt .lw.wait { text-shadow: none; color: #4a2a52; opacity: 1; }
.sc-billboard .board.s-neon .tag { color: #6ff4ff; text-shadow: 0 0 6px #3ef2ff; }
.sc-billboard.tall .board.s-paint .art::after, .sc-billboard.tall .board.s-neon .art::after { background: linear-gradient(transparent 70%, var(--skin-bg)); }
/* the slats of a tri-vision board turning over to the next ad */
.sc-billboard .slats { position: absolute; inset: 0; display: flex; z-index: 4; pointer-events: none; }
.sc-billboard .slats i { flex: 1; background: linear-gradient(90deg, #2a2d36, #6b6f7a 45%, #2a2d36); transform: scaleX(0); }
/* the street: far boards, passing headlights */
.sc-billboard .far { position: absolute; width: calc(var(--bw) * .36); aspect-ratio: 2.4; display: grid; grid-template-columns: 38% 1fr; overflow: hidden; filter: blur(1.2px) brightness(.55) saturate(.8); background: #333; box-shadow: 0 0 0 3px #1b1d24; }
.sc-billboard .far .fa { background: center / cover no-repeat #222; }
.sc-billboard .far .ft { display: flex; align-items: center; padding: 6%; font: 400 calc(var(--bw) * .03) / .95 ${FAM}; text-transform: uppercase; color: #111; overflow: hidden; }
.sc-billboard .far::after { content: ''; position: absolute; left: 30%; right: 30%; top: 100%; height: 300%; background: linear-gradient(90deg, #15171d, #2a2d36, #15171d); }
.sc-billboard .street { position: absolute; left: 0; right: 0; bottom: 0; height: 9%; overflow: hidden; pointer-events: none; }
.sc-billboard .car { position: absolute; bottom: 20%; width: 18vmin; height: 1.2vmin; border-radius: 99px; filter: blur(2px); }
`);

const SKINS = ['vinyl', 'led', 'paint', 'neon'];
const SKIN_FONT = { vinyl: FAM, led: "'VT323', monospace", paint: "'Permanent Marker', cursive", neon: "'Pacifico', cursive" };

export default function billboard(root, ctx) {
  root.classList.add('sc-billboard');
  const { stage } = room(root, { wall: 'linear-gradient(#070a18, #18183a 60%, #3b2440)', floor: false, light: ['50%', '80%'], lightColor: 'rgba(255, 170, 110, .18)', vignette: 0.6 });
  el('div', 'city', stage);
  // two more boards further down the street, showing what went before
  const fars = [0, 1].map((i) => { const f = el('div', 'far', stage); el('div', 'fa', f); el('div', 'ft', f); f._i = i; return f; });
  const street = el('div', 'street', stage);
  el('div', 'roof', stage);
  const rig = el('div', 'rig', stage);
  const board = el('div', 'board', rig);
  const bulbs = el('div', 'bulbs', rig);
  const art = el('div', 'art', board);
  const copy = el('div', 'copy', board);
  const tag = el('div', 'tag', copy);
  const txt = el('div', 'txt', copy);
  const slats = el('div', 'slats', board);
  for (let i = 0; i < 14; i++) el('i', null, slats);
  let skin = 'vinyl', t = 0, prevText = '';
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
    root.style.setProperty('--bw', Math.round(tall ? Math.min(W * 0.86, H * 0.62 * 0.82) : Math.min(W * 0.8, H * 0.5 * 2.6)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  /** The slats turn over and the board comes back as a different ad. */
  function flip(next) {
    const swap = () => {
      board.classList.remove('s-' + skin);
      skin = next;
      if (skin !== 'vinyl') board.classList.add('s-' + skin);
      board.style.setProperty('--skin-bg', getComputedStyle(board).backgroundColor);
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    [...slats.children].forEach((sl, i) => anim(sl, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)', offset: 0.45 }, { transform: 'scaleX(1)', offset: 0.55 }, { transform: 'scaleX(0)' }], { duration: 560, delay: i * 18, easing: 'ease-in-out' }));
    setTimeout(swap, 280 + 7 * 18);
  }
  function fillFar(text) {
    const f = fars[Math.floor(rand(0, 2))];
    f.querySelector('.ft').textContent = text;
    f.querySelector('.ft').style.background = palette(ctx).soft;
    const u = ctx.track?.artUrl;
    f.querySelector('.fa').style.backgroundImage = u ? `url("${u}")` : '';
  }

  async function onLine(l) {
    const alive = seq.next();
    bulbs.classList.toggle('on', !!l.isChorus);
    if (prevText) fillFar(prevText);
    let next = skin;
    if (!l.isGap) { prevText = l.text; next = l.isChorus ? (skin === 'neon' ? 'led' : 'neon') : pick(SKINS.filter((x) => x !== skin)); flip(next); await new Promise((r) => setTimeout(r, 300)); if (!alive()) return; }
    if (l.isGap) {
      lamps.forEach((lp, i) => anim(lp, [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 500, delay: i * 90 }));
      await fontReady(FAM);
      if (!alive()) return;
      lyr = lyric(txt, { text: ctx.track?.name || '♪', words: [] }, { family: FAM, lineHeight: 0.92, maxSize: 400, gap: 0.22, timed: false });
      return;
    }
    const fam = SKIN_FONT[next];
    await fontReady(fam);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: fam, lineHeight: next === 'neon' || next === 'paint' ? 1.15 : 0.92, maxSize: 400, gap: 0.22, upper: next === 'vinyl' || next === 'led' });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onColors: paint,
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      // the camera drifts along the street; nearer things move more
      const k = Math.sin(t * 0.12);
      rig.style.transform = `translateX(${(k * 1.6).toFixed(2)}%)`;
      const W = root.clientWidth, H = root.clientHeight;
      fars.forEach((f, i) => { f.style.left = `${(i ? 74 : 4) - k * 2}%`; f.style.top = `${H * (W < H ? 0.08 : 0.14)}px`; });
      if (Math.random() < dt * 0.5) {
        // headlights / tail lights pass along the street
        const c = el('div', 'car', street);
        const right = Math.random() < 0.5;
        c.style.background = right ? 'linear-gradient(90deg, transparent, rgba(255,240,200,.9))' : 'linear-gradient(90deg, rgba(255,40,30,.85), transparent)';
        c.style.bottom = (right ? 22 : 52) + '%';
        anim(c, [{ transform: `translateX(${right ? -20 : 110}vw)` }, { transform: `translateX(${right ? 110 : -20}vw)` }], { duration: rand(2200, 3600), easing: 'linear' }).finished.then(() => c.remove(), () => c.remove());
      }
    },
    onTrack() { cover(); paint(); },
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
