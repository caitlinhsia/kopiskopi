// Breaking News: the song is the late bulletin, live from a studio. A
// curved anchor desk with the presenter in silhouette, a video wall behind
// (the album art and the artist's others, each screen its own grade), lights
// rigged overhead, the floor glossy. The director cuts between shots line
// by line: the wide, a close-up with the over-the-shoulder box, a
// full-screen graphic. Each line is the headline in a lower third, words
// lighting as they're sung; past lines join the crawl, with a market strip,
// the clock and the weather. The chorus fires the BREAKING NEWS sting;
// gaps go to the weather map.
import { el, css, anim, rand, pick, chance, sequencer, fitRows, fontReady, clamp, lyric, useFonts } from './lib.js';
import { artCycler, artFrame } from './art.js';

const HEAD = "'Schibsted Grotesk', 'Inter Tight', sans-serif";
const STRAP = "'Oswald', 'Archivo Black', sans-serif";
const TAGS = ['DEVELOPING', 'LIVE', 'NOW', 'UPDATE', 'EXCLUSIVE', 'ON THE GROUND'];
const SUBS = ['Sources close to the band', 'Live from the corner kopitiam', 'Witnesses describe the scene', 'More to follow', 'Our reporter is on the way', 'Officials decline to comment', 'Fans gather outside', 'Story still developing'];
const STOCKS = [['KOPI', 2.4], ['TEH', -0.8], ['MILO', 1.1], ['KAYA', 0.6], ['ROTI', -1.9], ['SAMBAL', 3.2], ['BEATS', 4.7], ['FEELS', -2.6]];
const SHOTS = ['wide', 'close', 'wide', 'graphic', 'close'];

css('ticker', `
.sc-ticker { background: #050913; overflow: hidden; font-family: ${HEAD}; }
.sc-ticker .cam { position: absolute; inset: 0; overflow: hidden; }
.sc-ticker .set { position: absolute; inset: 0; transform-origin: 50% 50%; will-change: transform; }
.sc-ticker .studio { position: absolute; inset: 0; background: radial-gradient(ellipse 80% 60% at 50% 30%, #12305e, #071226 60%, #040810); }
.sc-ticker .studio::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(120,170,255,.05) 0 1px, transparent 1px 7%); -webkit-mask: linear-gradient(transparent, #000 30%, transparent 70%); mask: linear-gradient(transparent, #000 30%, transparent 70%); }
.sc-ticker .rig { position: absolute; left: 0; right: 0; top: 0; height: 6%; background: linear-gradient(#0b0f18, #151b28); box-shadow: 0 .6vmin 1.4vmin rgba(0,0,0,.6); }
.sc-ticker .spot { position: absolute; top: 4%; width: 3vmin; height: 2vmin; border-radius: 0 0 40% 40%; background: #1c2333; }
.sc-ticker .spot::after { content: ''; position: absolute; left: 50%; top: 100%; width: 34vmin; height: 70vh; translate: -50% 0; background: linear-gradient(rgba(170,205,255,.13), transparent 80%); clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); mix-blend-mode: screen; pointer-events: none; }
.sc-ticker .wall { position: absolute; left: 8%; right: 8%; top: 10%; height: 42%; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: .5vmin; padding: .5vmin; background: #02040a; z-index: 0;
  box-shadow: 0 0 0 .4vmin #1a2234, 0 2vmin 6vmin rgba(0,0,0,.6), 0 0 12vmin rgba(60,120,255,.18); }
.sc-ticker .tv { position: relative; isolation: isolate; overflow: hidden; background: #0d1a33; }
.sc-ticker .tv.big { grid-column: 2 / 4; grid-row: 1 / 3; }
.sc-ticker .tv::after { content: ''; position: absolute; inset: 0; z-index: 3; background: repeating-linear-gradient(rgba(0,0,0,.1) 0 1px, transparent 1px 3px), linear-gradient(120deg, rgba(255,255,255,.08), transparent 40%); pointer-events: none; }
.sc-ticker .tv .logo { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; font: 700 3vmin ${STRAP}; color: rgba(255,255,255,.85); letter-spacing: .1em; background: linear-gradient(135deg, #b0141d, #6b0a10); }
.sc-ticker .floor { position: absolute; left: -10%; right: -10%; bottom: 0; height: 36%; background: linear-gradient(#0a1120, #03060c); }
.sc-ticker .floor::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 50% 40% at 50% 0, rgba(80,140,255,.22), transparent 70%); }
.sc-ticker .desk { position: absolute; z-index: 2; left: 48%; right: 4%; bottom: 20%; height: 20%; }
.sc-ticker .desk .top { position: absolute; left: -4%; right: -4%; top: 0; height: 22%; border-radius: 50%; background: linear-gradient(#dfe6f2, #9aa7bd); box-shadow: 0 .6vmin 1.2vmin rgba(0,0,0,.4); }
.sc-ticker .desk .front { position: absolute; left: 0; right: 0; top: 11%; bottom: 0; border-radius: 0 0 50% 50% / 0 0 30% 30%; background: linear-gradient(90deg, #0b1630, #1d3566 50%, #0b1630); box-shadow: inset 0 0 0 .3vmin rgba(150,190,255,.25); overflow: hidden; }
.sc-ticker .desk .front::before { content: ''; position: absolute; left: 0; right: 0; top: 34%; height: 9%; background: linear-gradient(90deg, transparent, #d6202a 20%, #ff4a4a 50%, #d6202a 80%, transparent); box-shadow: 0 0 2vmin #d6202a; }
.sc-ticker .desk .front b { position: absolute; left: 50%; top: 55%; translate: -50% 0; font: 700 3.6vmin ${STRAP}; color: #e8eef9; letter-spacing: .14em; white-space: nowrap; }
.sc-ticker .anchor { position: absolute; z-index: 1; left: 72%; bottom: 35%; width: 15%; height: 30%; translate: -50% 0; }
.sc-ticker .anchor .body { position: absolute; left: 0; right: 0; bottom: 0; height: 58%; border-radius: 45% 45% 0 0 / 60% 60% 0 0; background: linear-gradient(#141c2c, #0a0f19); box-shadow: inset 0 .8vmin 1.2vmin rgba(140,180,255,.25); }
.sc-ticker .anchor .body::after { content: ''; position: absolute; left: 44%; right: 44%; top: 0; height: 60%; background: linear-gradient(#e8ecf3, #b8c0cf); clip-path: polygon(0 0, 100% 0, 50% 100%); }
.sc-ticker .anchor .face { position: absolute; left: 31%; right: 31%; top: 0; height: 46%; border-radius: 46% 46% 44% 44%; background: radial-gradient(ellipse at 40% 35%, #3a2c26, #1a1310 70%); box-shadow: inset -.6vmin .4vmin 1vmin rgba(160,200,255,.25); transform-origin: 50% 100%; }
.sc-ticker .ots { position: absolute; z-index: 3; isolation: isolate; left: 6%; top: 12%; width: 34%; aspect-ratio: 16 / 10; overflow: hidden; opacity: 0; transition: opacity .2s; box-shadow: 0 0 0 .3vmin #fff, 0 1.4vmin 3vmin rgba(0,0,0,.5); background: #0d1a33; }
.sc-ticker .ots .cap { position: absolute; left: 0; bottom: 0; z-index: 3; padding: .3em .7em; background: #d6202a; color: #fff; font: 700 clamp(12px, 2.4vmin, 24px) ${STRAP}; letter-spacing: .06em; }
.sc-ticker .full { position: absolute; z-index: 4; isolation: isolate; inset: 0; opacity: 0; overflow: hidden; background: #071226; }
.sc-ticker .full .pic { position: absolute; inset: 0; overflow: hidden; }
.sc-ticker .full::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(90deg, rgba(5,12,28,.85), rgba(5,12,28,.1) 60%), repeating-linear-gradient(rgba(0,0,0,.12) 0 1px, transparent 1px 3px); }
.sc-ticker .full .big { position: absolute; left: 5%; top: 14%; z-index: 3; max-width: 50%; font: 700 clamp(28px, 8vmin, 96px) / .95 ${STRAP}; color: #fff; text-transform: uppercase; letter-spacing: .01em; }
.sc-ticker .full .big small { display: block; margin-bottom: .3em; font-size: .28em; color: #ffcf2e; letter-spacing: .14em; }
.sc-ticker .cam.close .ots { opacity: 1; }
.sc-ticker .cam.graphic .full { opacity: 1; }
.sc-ticker .bug { position: absolute; left: 4%; top: 5%; z-index: 6; display: flex; gap: .4em; align-items: stretch; font: 700 clamp(12px, 2vmin, 20px) ${STRAP}; color: #fff; letter-spacing: .08em; }
.sc-ticker .bug .live { background: #d6202a; padding: .25em .6em; display: flex; align-items: center; gap: .45em; }
.sc-ticker .bug .live i { width: .55em; height: .55em; border-radius: 50%; background: #fff; }
.sc-ticker .bug .chan { background: rgba(4,10,24,.75); padding: .25em .6em; font-family: ${HEAD}; letter-spacing: 0; max-width: 42vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-ticker .logo-bug { position: absolute; right: 4%; top: 5%; z-index: 6; display: grid; place-items: center; width: clamp(40px, 7vmin, 76px); aspect-ratio: 1; background: linear-gradient(135deg, #e0242e, #8e0c13); color: #fff; font: 700 clamp(14px, 2.6vmin, 28px) ${STRAP}; letter-spacing: .02em; box-shadow: 0 .4vmin 1vmin rgba(0,0,0,.4); opacity: .92; }
.sc-ticker .third { position: absolute; left: 4%; right: 4%; bottom: 15%; z-index: 6; }
.sc-ticker .third.left { right: 40%; }
.sc-ticker .third.up { bottom: auto; top: 40%; right: 30%; }
.sc-ticker .third.up .head { transform: skewX(-6deg); }
.sc-ticker .head.navy { background: linear-gradient(#10244a, #0b1a38); color: #fff; }
.sc-ticker .head.gold { background: linear-gradient(#ffd23f, #f4c400); color: #0b1220; }
.sc-ticker .head.red { background: linear-gradient(#e0242e, #b0141d); color: #fff; }
.sc-ticker .tagrow { display: flex; align-items: stretch; }
.sc-ticker .tag { display: inline-block; padding: .3em .8em; background: #d6202a; color: #fff; font: 700 clamp(13px, 2.4vmin, 24px) ${STRAP}; letter-spacing: .1em; }
.sc-ticker .tag.blue { background: #1d4fd8; }
.sc-ticker .loc { display: inline-block; padding: .3em .8em; background: #0b1220; color: #fff; font: 500 clamp(12px, 2vmin, 20px) ${STRAP}; letter-spacing: .08em; }
.sc-ticker .head { position: relative; height: var(--hh, 18vh); padding: .3em .6em; background: linear-gradient(#ffffff, #e6ebf3); color: #0b1220; --ljust: flex-start; --lalign: left; --ghost: .28; letter-spacing: -.01em; box-shadow: 0 1.2vmin 3vmin rgba(0,0,0,.45); }
.sc-ticker .head::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: .5vmin; background: #d6202a; display: none; }
.sc-ticker .sub { display: flex; gap: 1em; align-items: center; padding: .4em .8em; background: #0b1220; color: #cfd8e6; font: 500 clamp(12px, 1.9vmin, 18px) ${HEAD}; }
.sc-ticker .sub b { color: #ffcf2e; font-weight: 700; }
.sc-ticker .strip { position: absolute; left: 0; right: 0; bottom: calc(4% + max(7%, 34px)); height: 4.4%; min-height: 22px; z-index: 6; display: flex; align-items: center; background: rgba(4,10,24,.88); color: #dbe4f2; font: 500 clamp(11px, 1.8vmin, 18px) ${STRAP}; letter-spacing: .04em; overflow: hidden; }
.sc-ticker .strip .clock, .sc-ticker .strip .wx { flex: none; padding: 0 1em; height: 100%; display: flex; align-items: center; gap: .5em; background: #1d4fd8; color: #fff; z-index: 1; }
.sc-ticker .strip .wx { background: #0d1a33; }
.sc-ticker .strip .wx svg { width: 1.2em; height: 1.2em; fill: none; stroke: #ffcf2e; stroke-width: 2; }
.sc-ticker .strip .mk { flex: 1; white-space: nowrap; overflow: hidden; }
.sc-ticker .strip .mk span { display: inline-block; margin-right: 2em; }
.sc-ticker .strip .mk .up { color: #5bd58a; } .sc-ticker .strip .mk .dn { color: #ff6b6b; }
.sc-ticker .crawl { position: absolute; left: 0; right: 0; bottom: 4%; height: 7%; min-height: 34px; z-index: 6; background: #f4c400; color: #0b1220; display: flex; align-items: center; overflow: hidden; }
.sc-ticker .crawl .lab { flex: none; height: 100%; display: grid; place-items: center; padding: 0 1em; background: #0b1220; color: #f4c400; font: 700 clamp(13px, 2.2vmin, 22px) ${STRAP}; letter-spacing: .08em; z-index: 1; }
.sc-ticker .crawl .belt { white-space: nowrap; font: 700 clamp(14px, 2.6vmin, 26px) ${HEAD}; padding-left: 100%; }
.sc-ticker .crawl .belt span::after { content: ''; display: inline-block; width: .45em; height: .45em; margin: 0 1.2em; background: #d6202a; rotate: 45deg; vertical-align: middle; }
.sc-ticker .sting { position: absolute; inset: 0; z-index: 8; overflow: hidden; pointer-events: none; }
.sc-ticker .sting .sw { position: absolute; left: -20%; right: -20%; height: 34%; top: 33%; background: linear-gradient(90deg, #8e0c13, #e0242e 40%, #ff5a5a 50%, #e0242e 60%, #8e0c13); transform: skewY(-6deg); box-shadow: 0 0 6vmin rgba(224,36,46,.6); }
.sc-ticker .sting .sw.w2 { top: 29%; height: 3%; background: #fff; box-shadow: none; }
.sc-ticker .sting .sw.w3 { top: 68%; height: 2%; background: #ffcf2e; box-shadow: none; }
.sc-ticker .sting .ring { position: absolute; left: 50%; top: 50%; width: 60vmin; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; border: .6vmin solid rgba(255,255,255,.7);
  background: repeating-linear-gradient(90deg, transparent 0 16%, rgba(255,255,255,.25) 16% 17%), repeating-linear-gradient(transparent 0 16%, rgba(255,255,255,.25) 16% 17%); }
.sc-ticker .sting .word { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; text-align: center; color: #fff; font: 700 clamp(40px, 13vmin, 160px) / 1 ${STRAP}; letter-spacing: .04em; text-shadow: 0 .6vmin 2vmin rgba(0,0,0,.4); transform: skewY(-6deg); white-space: nowrap; }
.sc-ticker .map { position: absolute; inset: 0; z-index: 5; background: radial-gradient(ellipse at 50% 40%, #1d4f8a, #0a2246 70%); overflow: hidden; }
.sc-ticker .map svg.land { position: absolute; left: 10%; top: 10%; width: 80%; height: 66%; }
.sc-ticker .map svg.land path { fill: #3f8a52; stroke: #a8d8a0; stroke-width: 1.5; }
.sc-ticker .map .cloud { position: absolute; width: 30vmin; height: 14vmin; border-radius: 50%; background: radial-gradient(ellipse, rgba(255,255,255,.6), transparent 70%); filter: blur(4px); }
.sc-ticker .map .temp { position: absolute; padding: .2em .5em; border-radius: .25em; background: #fff; color: #0b1220; font: 700 clamp(18px, 4.4vmin, 48px) ${STRAP}; box-shadow: 0 .4vmin 1vmin rgba(0,0,0,.4); }
.sc-ticker .map .temp small { display: block; font: 600 .38em ${HEAD}; color: #3a4a66; }
.sc-ticker .map .ttl { position: absolute; left: 5%; top: 13%; color: #fff; font: 700 clamp(22px, 5vmin, 54px) ${STRAP}; letter-spacing: .04em; }
.sc-ticker.tall .wall { left: -10%; right: -10%; top: 14%; height: 34%; }
.sc-ticker.tall .desk { left: 2%; right: 2%; bottom: 34%; }
.sc-ticker.tall .anchor { left: 50%; width: 30%; bottom: 48%; }
.sc-ticker.tall .ots { width: 56%; top: 14%; }
.sc-ticker.tall .third, .sc-ticker.tall .third.left { left: 3%; right: 3%; }
.sc-ticker.tall .full .big { max-width: 90%; top: 16%; }
.sc-ticker.tall .strip .wx { display: none; }
`);

const WX = '<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="4"/><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.8 3.8l1.4 1.4M12.8 12.8l1.4 1.4"/><path d="M10 20h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.4 1.6A2.8 2.8 0 0 0 10 20z"/></svg>';
const LAND = '<svg class="land" viewBox="0 0 400 220" preserveAspectRatio="none"><path d="M40 120 C 50 70 110 50 150 66 C 190 40 250 40 290 62 C 340 60 372 90 360 126 C 350 160 300 176 250 168 C 210 186 150 184 110 168 C 70 170 34 150 40 120 Z"/><path d="M300 30 c 14 -8 36 -4 40 8 c 2 12 -18 18 -32 14 c -12 -2 -16 -16 -8 -22 z"/></svg>';

export default function ticker(root, ctx) {
  root.classList.add('sc-ticker');
  const cam = el('div', 'cam wide', root);
  const set = el('div', 'set', cam);
  el('div', 'studio', set);
  const wall = el('div', 'wall', set);
  const tvs = [];
  for (let i = 0; i < 6; i++) {
    const tv = el('div', 'tv' + (i === 1 ? ' big' : ''), wall);
    tvs.push({ tv, show: artFrame(tv, { ms: 700 }) });
  }
  wall.insertBefore(tvs[1].tv, tvs[0].tv.nextSibling);
  const logoTv = el('div', 'logo', tvs[5].tv, 'KOPI NEWS');
  el('div', 'floor', set);
  const rig = el('div', 'rig', set);
  [18, 38, 62, 82].forEach((x) => { const s = el('div', 'spot', rig); s.style.left = x + '%'; });
  const anchor = el('div', 'anchor', set);
  el('div', 'body', anchor);
  const head = el('div', 'face', anchor);
  const desk = el('div', 'desk', set);
  el('div', 'top', desk);
  el('b', '', el('div', 'front', desk), 'KOPI NEWS 24');
  const ots = el('div', 'ots', cam);
  const otsShow = artFrame(ots, { ms: 500 });
  const otsCap = el('div', 'cap', ots);
  const full = el('div', 'full', cam);
  const fullShow = artFrame(el('div', 'pic', full), { ms: 600 });
  const fullBig = el('div', 'big', full);

  const bug = el('div', 'bug', root);
  const live = el('span', 'live', bug); el('i', '', live); live.append('LIVE');
  const chanEl = el('span', 'chan', bug);
  el('div', 'logo-bug', root, 'KN');
  const strip = el('div', 'strip', root);
  const clockEl = el('div', 'clock', strip);
  const mk = el('div', 'mk', strip);
  const wx = el('div', 'wx', strip);
  wx.innerHTML = WX;
  wx.append(`${Math.round(rand(26, 33))}° Partly cloudy`);
  const crawl = el('div', 'crawl', root);
  el('div', 'lab', crawl, 'EARLIER');
  const belt = el('div', 'belt', crawl);
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let third = null, map = null, beltAnim = null, mkAnim = null, lyr = null, said = -1, shotI = 0, camT = 0, camFrom = null, camTo = null, nod = 0, urlNow = null, lookNow = null;
  const past = [];
  const fontsIn = useFonts('Oswald:wght@500;700');

  // the video wall: each screen a different picture and grade
  const pics = artCycler(ctx, (url, look) => {
    urlNow = url; lookNow = look;
    tvs[1].show(url, look);
    const small = [0, 2, 3, 4].filter(() => chance(0.6));
    small.forEach((i) => tvs[i].show(pick(pics.urls) || url, { ...look, filter: pick(['grayscale(1) contrast(1.2)', 'saturate(1.6)', 'hue-rotate(190deg) saturate(1.3)', 'sepia(.6)', look.filter]), scale: rand(1.2, 1.8), x: rand(20, 80), y: rand(20, 80) }));
    otsShow(url, { ...look, rotate: 0 });
    fullShow(url, { ...look, rotate: 0, scale: Math.max(1.1, look.scale) });
  }, { tilt: 0, every: 3 });

  function setTrack() {
    chanEl.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'KOPI NEWS';
    pics.track();
    const u = ctx.track?.artUrl;
    if (u) tvs.forEach((t, i) => i !== 5 && t.show(u, { filter: ['grayscale(1)', 'none', 'saturate(1.5)', 'sepia(.5)', 'hue-rotate(200deg)'][i] || 'none', rotate: 0, scale: 1 + i * 0.15, x: 30 + i * 10, y: 50, flip: false }));
  }

  const size = () => root.classList.toggle('tall', root.clientWidth < root.clientHeight);
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  setTrack();

  function refreshBelt() {
    belt.textContent = '';
    past.slice(-8).forEach((t) => el('span', '', belt, t));
    beltAnim?.cancel();
    const w = belt.scrollWidth;
    beltAnim = belt.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w * 9, iterations: Infinity });
  }
  function fillMarket() {
    mk.textContent = '';
    const inner = el('div', '', mk);
    inner.style.display = 'inline-block';
    for (let k = 0; k < 2; k++) STOCKS.forEach(([n, v]) => { const d = v + rand(-0.4, 0.4); const s = el('span', '', inner); s.append(n + ' '); el('b', d >= 0 ? 'up' : 'dn', s, `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)}%`); });
    mkAnim?.cancel();
    const w = inner.scrollWidth / 2;
    mkAnim = inner.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w * 22, iterations: Infinity });
  }
  fillMarket();
  const clock = () => { clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  clock();

  // the director's cut: each shot is a framing of the set
  const FRAMES = {
    wide: () => ({ s: 1, x: 0, y: 0 }),
    close: () => (root.clientWidth < root.clientHeight ? { s: 1.3, x: 0, y: 4 } : { s: 1.45, x: -12, y: -2 }),
    graphic: () => ({ s: 1, x: 0, y: 0 }),
  };
  function cut(kind) {
    cam.className = 'cam ' + kind;
    const f = FRAMES[kind]();
    camFrom = { ...f }; camTo = { ...f, s: f.s * (1.05 + rand(0, 0.04)), x: f.x + rand(-2, 2) };
    camT = 0;
  }
  cut('wide');

  function sting() {
    const st = el('div', 'sting', root);
    const sw = el('div', 'sw', st), w2 = el('div', 'sw w2', st), w3 = el('div', 'sw w3', st);
    const ring = el('div', 'ring', st);
    const word = el('div', 'word', st, 'BREAKING NEWS');
    const D = 1700;
    [sw, w2, w3].forEach((b, i) => anim(b, [{ transform: 'skewY(-6deg) translateX(-110%)' }, { transform: 'skewY(-6deg) translateX(0)', offset: 0.22 }, { transform: 'skewY(-6deg) translateX(0)', offset: 0.78 }, { transform: 'skewY(-6deg) translateX(110%)' }], { duration: D, delay: i * 60, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }));
    anim(ring, [{ transform: 'scale(.2) rotate(0deg)', opacity: 0 }, { transform: 'scale(1) rotate(90deg)', opacity: 0.8, offset: 0.3 }, { transform: 'scale(1.6) rotate(200deg)', opacity: 0 }], { duration: D, easing: 'ease-out', fill: 'both' });
    anim(word, [{ clipPath: 'inset(0 100% 0 0)', letterSpacing: '.3em' }, { clipPath: 'inset(0 0 0 0)', letterSpacing: '.04em', offset: 0.3 }, { clipPath: 'inset(0 0 0 0)', offset: 0.75 }, { clipPath: 'inset(0 0 0 100%)' }], { duration: D, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' });
    setTimeout(() => st.remove(), D + 200);
  }

  async function onLine(line) {
    pics.line(line);
    const alive = seq.next();
    clock();
    if (third) { const t = third; anim(t, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(30%)', opacity: 0 }], 260).finished.then(() => t.remove(), () => t.remove()); third = null; lyr = null; }
    if (map) { const m = map; anim(m, [{ opacity: 1 }, { opacity: 0 }], 300).finished.then(() => m.remove(), () => m.remove()); map = null; }
    const pl = line.prevLine;
    if (pl && !pl.isGap && !past.includes(pl.text)) { past.push(pl.text); refreshBelt(); }
    if (line.isGap) {
      map = el('div', 'map', root);
      map.innerHTML = LAND;
      el('div', 'ttl', map, 'WEATHER TONIGHT');
      const cl = el('div', 'cloud', map);
      Object.assign(cl.style, { left: '10%', top: '20%' });
      anim(cl, [{ transform: 'translateX(0)' }, { transform: 'translateX(40vw)' }], { duration: 9000, easing: 'linear' });
      [['32°', 'Sunny', 22, 40], ['27°', 'Cloudy', 50, 26], ['24°', 'Showers', 66, 52], ['29°', 'Storms', 38, 60]].forEach(([tt, d, x, y], i) => {
        const ic = el('div', 'temp', map, tt);
        el('small', '', ic, d);
        Object.assign(ic.style, { left: x + '%', top: y + '%' });
        anim(ic, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 400, delay: 200 + i * 180, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' });
      });
      return;
    }
    const chorusStart = line.isChorus && !pl?.isChorus;
    if (chorusStart && !still) sting();
    const kind = line.isChorus ? (chorusStart ? 'wide' : pick(['close', 'graphic'])) : SHOTS[shotI++ % SHOTS.length];
    setTimeout(() => alive() && cut(kind), chorusStart ? 700 : 0);
    const tagText = line.isChorus ? 'BREAKING' : line.isLast ? 'JUST IN' : pick(TAGS);
    otsCap.textContent = tagText;
    if (kind === 'graphic' || line.isChorus) {
      fullBig.textContent = '';
      el('small', '', fullBig, line.isChorus ? 'BREAKING NEWS' : 'SPECIAL REPORT');
      fullBig.append(ctx.track?.name || 'Tonight');
    }
    await fontsIn;
    await Promise.all([fontReady(HEAD, 800), fontReady(STRAP, 700)]);
    if (!alive()) return;
    const tall = root.clientWidth < root.clientHeight;
    const t = el('div', 'third' + (kind === 'graphic' && chance(0.6) ? ' up' : kind !== 'graphic' && !tall ? ' left' : ''), root);
    const row = el('div', 'tagrow', t);
    el('span', 'tag' + (line.isChorus ? '' : ' blue'), row, tagText);
    el('span', 'loc', row, pick(['LIVE', 'KOPITIAM SQ.', 'DOWNTOWN', 'STUDIO 4', 'HARBOUR RD.']));
    const hd = el('div', 'head ' + (line.isChorus ? pick(['red', '', 'red']) : pick(['', '', 'navy', 'gold'])), t);
    hd.style.setProperty('--hero', hd.classList.contains('red') || hd.classList.contains('navy') ? '#ffcf2e' : '#d6202a');
    hd.style.setProperty('--hh', Math.round(clamp(root.clientHeight * (tall ? 0.2 : 0.17), 70, 200)) + 'px');
    const sub = el('div', 'sub', t);
    el('b', '', sub, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    el('span', '', sub, line.isChorus ? 'Reports say it’s happening again' : pick(SUBS));
    third = t;
    const face = pick([[HEAD, 800, false], [HEAD, 800, false], [STRAP, 700, true], ["'Inter Tight', sans-serif", 800, false]]);
    if (face[0] !== HEAD) await fontReady(face[0], face[1]);
    if (!alive()) { t.remove(); return; }
    if (face[0].includes('Inter')) hd.style.fontStyle = 'italic';
    lyr = lyric(hd, line, { family: face[0], weight: face[1], upper: face[2], lineHeight: 1.04, maxSize: clamp(root.clientHeight * 0.09, 24, 86) * rand(0.85, 1.05), gap: 0.24, fill: 0.92 });
    if (said >= 0) lyr.light(said);
    anim(hd, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
    anim(row, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    anim(sub, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 450, fill: 'backwards' });
  }

  return {
    meta: 'none',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); nod = 1; },
    onBeat(b) { if (b.bar === 0) anim(live, [{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], 300); },
    onTick({ dt }) {
      if (!dt) return;
      camT += dt;
      nod *= Math.pow(0.05, dt);
      head.style.transform = `rotate(${(Math.sin(camT * 1.7) * 2 + nod * 3).toFixed(2)}deg)`;
      if (camFrom && !still) {
        const k = Math.min(1, camT / 9);
        const e = 1 - Math.pow(1 - k, 2);
        const s = camFrom.s + (camTo.s - camFrom.s) * e, x = camFrom.x + (camTo.x - camFrom.x) * e, y = camFrom.y;
        set.style.transform = `scale(${s.toFixed(4)}) translate(${x.toFixed(2)}%, ${y.toFixed(2)}%)`;
      }
      void urlNow; void lookNow; void logoTv;
    },
    onTrack() { setTrack(); past.length = 0; refreshBelt(); },
    onColors() { chanEl.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'KOPI NEWS'; },
    destroy() { seq.cancel(); beltAnim?.cancel(); mkAnim?.cancel(); ro.disconnect(); },
  };
}
