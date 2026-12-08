// Night Train: you're riding the last train home, looking across the car.
// Up over the doors, the amber LED sign spells out each line as it's sung,
// flanked by ad cards (the album art, selling something). Straps sway as the
// car rocks; through the window the city streams by in layers (posts
// whipping past, lights streaking, the skyline crawling), and every so often
// the train pulls into a station: it slows, the tiled platform and its
// enamel name sign slide in, the doors chime. Some lines skip the sign and
// show up instead as a reflection in the dark glass, the way your own face
// does at night. Chorus = the sign goes white-hot, the lights flicker and
// the train picks up speed; gaps = a tunnel, just lamps whipping past.
import { el, css, anim, rand, pick, chance, sequencer, canvas, fontReady, room, lyric, useFonts } from './lib.js';
import { artCycler, artFrame } from './art.js';

const FAM = "'VT323', ui-monospace, monospace";
const GLASS = "'Inter Tight', system-ui, sans-serif";
const ENAMEL = "'Overpass', system-ui, sans-serif";
const STOPS = ['Kopitiam Square', 'Old Market', 'Harbour Road', 'Lantern St', 'Riverside', 'Clock Tower', 'Night Bazaar', 'Hill Park', 'Fountain Gate', 'Uncle’s Corner', 'Bay Front', 'Last Stop'];
const ADS = [['Kopi O', 'kosong, always'], ['Night Owl FM', 'all hits, no sleep'], ['Lost & Found', 'level 2, desk 9'], ['Mind the gap', 'between us'], ['Teh tarik', 'pulled fresh']];
const DOTS = 'radial-gradient(circle, #000 58%, transparent 62%) 0 0 / var(--dot) var(--dot)';
const LINES = ['#e2372b', '#1f8a4c', '#f2a900', '#2a64c8', '#8c3fb0'];

css('subway', `
.sc-subway .car { position: absolute; inset: -3%; display: grid; grid-template-rows: 46% 1fr; transition: filter .12s; transform-origin: 50% 120%; will-change: transform; }
.sc-subway .ceil { position: relative; display: grid; grid-template-columns: 1fr minmax(0, 3.4fr) 1fr; gap: 2.2%; align-items: end; padding: 0 5% 2.5%;
  background: linear-gradient(#eef0eb, #c9cdc6 70%, #a9aea6); box-shadow: inset 0 -6px 14px rgba(0,0,0,.25); }
.sc-subway .ceil::before { content: ''; position: absolute; left: 8%; right: 8%; top: 6%; height: 7%; border-radius: 99px; background: linear-gradient(#fff, #f3f1e3); box-shadow: 0 0 30px rgba(255,250,220,.8); transition: opacity .08s; }
.sc-subway .car.flick .ceil::before { opacity: .2; }
.sc-subway .map { position: absolute; left: 6%; right: 6%; top: 18%; height: 7%; display: flex; align-items: center; }
.sc-subway .map::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 22%; translate: 0 -50%; border-radius: 99px; background: var(--line); }
.sc-subway .map i { position: relative; flex: 1; display: grid; place-items: center; }
.sc-subway .map i::before { content: ''; width: calc(var(--u) * 1.5); aspect-ratio: 1; border-radius: 50%; background: #fff; box-shadow: 0 0 0 calc(var(--u) * .35) var(--line); }
.sc-subway .map i.here::before { background: #ffd23f; box-shadow: 0 0 0 calc(var(--u) * .35) var(--line), 0 0 calc(var(--u) * 1.4) #ffd23f; animation: kk-sub-here 1s steps(2) infinite; }
@keyframes kk-sub-here { 50% { background: #fff; } }
.sc-subway .map i.gone::before { background: #b9bdb6; }
.sc-subway .ad { position: relative; height: 62%; border-radius: calc(var(--u) * .5); overflow: hidden; background: #222; box-shadow: inset 0 0 0 calc(var(--u) * .5) #8d928b, 0 calc(var(--u) * .6) calc(var(--u) * 1.4) rgba(0,0,0,.3); }
.sc-subway .ad .pic { position: absolute; inset: 0; overflow: hidden; }
.sc-subway .ad b { position: absolute; left: 8%; right: 8%; bottom: 9%; z-index: 2; font: 800 calc(var(--u) * 2.2) / 1 ${ENAMEL}; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,.6); text-transform: uppercase; letter-spacing: .02em; }
.sc-subway .ad small { display: block; margin-top: .3em; font: 500 calc(var(--u) * 1.3) / 1.1 ${GLASS}; text-transform: none; letter-spacing: 0; opacity: .9; }
.sc-subway .ad::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(transparent 45%, rgba(0,0,0,.7)), linear-gradient(115deg, rgba(255,255,255,.18), transparent 40%); }
.sc-subway .sign { position: relative; height: 72%; padding: 1.4% 2.2%; border-radius: calc(var(--u) * 1.2);
  background: linear-gradient(#5d6166, #3a3d42); box-shadow: inset 0 2px 0 rgba(255,255,255,.35), 0 calc(var(--u) * 1.2) calc(var(--u) * 2.4) rgba(0,0,0,.4); }
.sc-subway .matrix { position: relative; height: 100%; border-radius: calc(var(--u) * .6); background: #0c0705; box-shadow: inset 0 0 calc(var(--u) * 3) #000; overflow: hidden;
  display: grid; grid-template-rows: auto 1fr; --dot: max(3px, calc(var(--u) * .62)); }
.sc-subway .matrix::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,140,40,.07) 40%, transparent 46%) 0 0 / var(--dot) var(--dot); pointer-events: none; }
.sc-subway .top { position: relative; display: flex; justify-content: space-between; padding: .6% 2% 0; font: 400 calc(var(--u) * 3.4) / 1 ${FAM}; color: #ff9b2e; text-shadow: 0 0 .2em #ff7a00;
  -webkit-mask: ${DOTS}; mask: ${DOTS}; white-space: nowrap; overflow: hidden; }
.sc-subway .top b { font-weight: 400; color: #ffd28a; }
.sc-subway .txt { position: relative; padding: 0 2%; color: var(--led, #ffa53a); text-shadow: 0 0 .08em var(--led2, #ff8a00), 0 0 .3em var(--led3, rgba(255,120,0,.6)); --ghost: .1; text-transform: uppercase;
  -webkit-mask: ${DOTS}; mask: ${DOTS}; }
.sc-subway .txt.chorus { color: #fff1d6; text-shadow: 0 0 .08em #fff, 0 0 .3em rgba(255,200,120,.8); }
.sc-subway .txt.scroll .lw { animation: kk-sub-in .35s steps(4) both; }
@keyframes kk-sub-in { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.sc-subway .lower { position: relative; background: linear-gradient(#babfb7, #8d938b); }
.sc-subway .win { position: absolute; left: 5%; right: 5%; top: 9%; height: 70%; border-radius: calc(var(--u) * 3); overflow: hidden; background: #04050a;
  box-shadow: inset 0 0 0 calc(var(--u) * 1) #50555c, inset 0 0 0 calc(var(--u) * 1.4) #2c2f33, inset 0 0 calc(var(--u) * 8) rgba(0,0,0,.9); }
.sc-subway .ghost { position: absolute; pointer-events: none; }
.sc-subway .win canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-subway .win::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.1), transparent 30%, transparent 70%, rgba(255,255,255,.05)); pointer-events: none; }
.sc-subway .mullion { position: absolute; top: 0; bottom: 0; left: 50%; width: calc(var(--u) * 1.4); translate: -50% 0; background: linear-gradient(90deg, #2c2f33, #5b6067, #2c2f33); z-index: 3; }
.sc-subway .refl { position: absolute; inset: 8% 6%; z-index: 2; color: rgba(235,240,255,.82); --ghost: .0; --gblur: 6px; text-shadow: 0 0 .3em rgba(160,190,255,.4); mix-blend-mode: screen; filter: blur(.4px); }
.sc-subway .refl .lw { transition: opacity .5s ease-out, filter .6s ease-out; }
.sc-subway .station { position: absolute; inset: 0; z-index: 1; opacity: 0;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 1px, transparent 1px 7%), repeating-linear-gradient(rgba(0,0,0,.18) 0 1px, transparent 1px 12%), linear-gradient(#e9e4d6, #cfc8b6 70%, #6b6458 70.5%, #3a352d); }
.sc-subway .station .band { position: absolute; left: 0; right: 0; top: 18%; height: 7%; background: var(--line); }
.sc-subway .station .name { position: absolute; top: 32%; padding: .25em .6em; background: #f7f5ee; color: #1a1a1a; border-radius: .2em; white-space: nowrap;
  font: 800 calc(var(--u) * 4.6) / 1 ${ENAMEL}; box-shadow: inset 0 0 0 .14em var(--line), 0 .1em .3em rgba(0,0,0,.35); }
.sc-subway .station .name::before { content: ''; display: inline-block; width: .7em; height: .7em; margin-right: .35em; border-radius: 50%; border: .14em solid var(--line); vertical-align: -.02em; }
.sc-subway .pole { position: absolute; top: 0; bottom: -10%; width: calc(var(--u) * 1.6); border-radius: 99px; background: linear-gradient(90deg, #8a8f95, #f4f6f7 40%, #9aa0a6); box-shadow: calc(var(--u) * .6) 0 calc(var(--u) * 1.2) rgba(0,0,0,.35); z-index: 3; }
.sc-subway .seat { position: absolute; bottom: 0; left: 0; right: 0; height: 16%; background: linear-gradient(#2f5f9e, #1d3e6c); box-shadow: inset 0 3px 0 rgba(255,255,255,.2); }
.sc-subway .seat::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,255,255,.08) 1px, transparent 1.5px) 0 0 / 7px 7px; }
.sc-subway .rail { position: absolute; left: -3%; right: -3%; top: 44%; height: calc(var(--u) * 1.1); z-index: 4; background: linear-gradient(#f4f6f7, #8a8f95); box-shadow: 0 calc(var(--u) * .5) calc(var(--u) * 1) rgba(0,0,0,.3); }
.sc-subway .strap { position: absolute; top: 44%; width: calc(var(--u) * 5); z-index: 4; transform-origin: 50% 0; will-change: transform; }
.sc-subway .strap::before { content: ''; display: block; margin: 0 auto; width: 34%; height: calc(var(--u) * 5); background: linear-gradient(90deg, #2a2a2a, #4a4a4a, #2a2a2a); border-radius: 0 0 calc(var(--u) * .4) calc(var(--u) * .4); }
.sc-subway .strap::after { content: ''; display: block; width: 100%; aspect-ratio: 1.1; margin-top: calc(var(--u) * -.6); border-radius: 46% 46% 50% 50%; border: calc(var(--u) * 1.1) solid #f2f2ee; box-sizing: border-box; box-shadow: 0 calc(var(--u) * .8) calc(var(--u) * 1.2) rgba(0,0,0,.35), inset 0 0 0 1px rgba(0,0,0,.15); }
.sc-subway.tall .ceil { grid-template-columns: minmax(0, 1fr); padding: 0 4% 3%; }
.sc-subway.tall .ad { display: none; }
`);

export default function subway(root, ctx) {
  root.classList.add('sc-subway');
  const { stage } = room(root, { floor: false, light: false, grain: 0.1, vignette: 0.45 });
  const car = el('div', 'car', stage);
  const ceil = el('div', 'ceil', car);
  const map = el('div', 'map', ceil);
  const ads = [0, 1].map(() => el('div', 'ad', ceil));
  const sign = el('div', 'sign', ceil);
  ceil.insertBefore(sign, ads[1]);
  const matrix = el('div', 'matrix', sign);
  const top = el('div', 'top', matrix);
  const stop = el('span', null, top);
  const clock = el('b', null, top);
  const txt = el('div', 'txt', matrix);
  const lower = el('div', 'lower', car);
  const win = el('div', 'win', lower);
  const station = el('div', 'station', win);
  el('div', 'band', station);
  const sName = el('div', 'name', station);
  const cv = canvas(win);
  const refl = el('div', 'refl', win);
  el('div', 'mullion', win);
  el('div', 'seat', lower);
  [22, 78].forEach((x) => { const p = el('div', 'pole', lower); p.style.left = x + '%'; });
  el('div', 'rail', car);
  const straps = [10, 30, 50, 70, 90].map((x, i) => { const s = el('div', 'strap', car); s.style.left = `calc(${x}% - var(--u) * 2.5)`; return { s, a: 0, v: 0, k: rand(0.8, 1.2), i }; });

  // the ad cards carry the album art, each with its own look
  const adFrames = ads.map((a) => { const p = el('div', 'pic', a); const f = artFrame(p, { ms: 900 }); const b = el('b', '', a); return { f, b }; });
  let adI = 0;
  const pics = artCycler(ctx, (url, look) => {
    const which = adFrames[adI++ % 2];
    which.f(url, look);
    const [h, s] = pick(ADS);
    which.b.textContent = h;
    el('small', '', which.b, s);
  }, { every: 3 });

  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lyr = null, said = -1, line = null, si = 0, speed = 1, target = 1, t = 0, sway = 0, bump = 0, inStation = 0, stationX = 1.2, sinceStation = 0, mode = 'sign';
  const lineCol = pick(LINES);
  root.style.setProperty('--line', lineCol);
  const lights = Array.from({ length: 70 }, () => ({ x: rand(), y: rand(0.15, 0.95), z: rand(0.2, 1), c: pick(['#ffd28a', '#ffefc2', '#9fd3ff', '#ff9a6b', '#fff']), w: rand(2, 7) }));
  const blocks = Array.from({ length: 22 }, () => ({ x: rand(), w: rand(0.04, 0.12), h: rand(0.25, 0.75), z: rand(0.3, 0.8) }));
  const N_MAP = 7;
  for (let i = 0; i < N_MAP; i++) el('i', '', map);
  const markMap = () => [...map.children].forEach((d, i) => { const at = si % N_MAP; d.className = i === at ? 'here' : i < at ? 'gone' : ''; });
  markMap();
  // the ad cards start with the cover in both
  adFrames.forEach((a, i) => { if (ctx.track?.artUrl) { a.f(ctx.track.artUrl, { filter: i ? 'grayscale(1) contrast(1.1)' : 'none', rotate: 0, scale: 1.05, x: 50, y: 50, flip: false }); const [h, s] = ADS[i]; a.b.textContent = h; el('small', '', a.b, s); } });
  pics.track();

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--u', (Math.min(W, H * 1.6) / 100).toFixed(2) + 'px');
    root.classList.toggle('tall', W < H);
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fontsIn = useFonts('Overpass:wght@500;800');

  function arrive() {
    const name = STOPS[si % STOPS.length];
    sName.textContent = name;
    sName.style.left = '30%';
    inStation = 1; stationX = 1.4; target = 0.08;
    stop.textContent = `THIS IS: ${name.toUpperCase()}`;
    sinceStation = 0;
  }
  function depart() { if (!inStation) return; inStation = 0; target = 1; si++; markMap(); }

  // the outgoing line leaves its own way: the sign rolls it up, the glass lets it fog away
  function exit(box, kind) {
    if (!box.childElementCount || still) return;
    const g = box.cloneNode(true);
    g.classList.add('ghost');
    g.removeAttribute('data-in');
    Object.assign(g.style, { left: box.offsetLeft + 'px', top: box.offsetTop + 'px', width: box.offsetWidth + 'px', height: box.offsetHeight + 'px', margin: 0 });
    box.parentNode.insertBefore(g, box);
    const frames = kind === 'sign'
      ? pick([[{ transform: 'none' }, { transform: 'translateY(-100%)' }], [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], [{ opacity: 1 }, { opacity: 0 }]])
      : [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(8px)', transform: 'translateX(-3%)' }];
    anim(g, frames, { duration: kind === 'sign' ? 320 : 700, easing: kind === 'sign' ? 'steps(5)' : 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
  }
  const LEDS = [['#ffa53a', '#ff8a00', 'rgba(255,120,0,.6)'], ['#7dff8a', '#2bff5a', 'rgba(40,255,90,.5)'], ['#ff5a3a', '#ff2a00', 'rgba(255,60,0,.55)'], ['#ffd56a', '#ffb000', 'rgba(255,180,0,.55)']];
  let ledI = 0;

  async function onLine(l) {
    const alive = seq.next();
    exit(txt, 'sign'); exit(refl, 'glass');
    const prevL = l.prevLine;
    if (!prevL || prevL.isGap || !!prevL.isChorus !== !!l.isChorus) {
      const [a, b, c] = LEDS[ledI++ % LEDS.length];
      root.style.setProperty('--led', a); root.style.setProperty('--led2', b); root.style.setProperty('--led3', c);
    }
    line = l;
    pics.line(l);
    clock.textContent = time();
    sinceStation++;
    if (l.isGap) {
      depart();
      stop.textContent = 'TUNNEL'; txt.textContent = ''; refl.textContent = ''; lyr = null; target = 2.2;
      return;
    }
    // pull into a station every so often in the verses
    if (inStation && sinceStation >= 2) depart();
    else if (!inStation && !l.isChorus && sinceStation >= 6 && chance(0.6)) arrive();
    if (!inStation) { target = l.isChorus ? 1.7 : 1; stop.textContent = `NEXT: ${STOPS[si % STOPS.length].toUpperCase()}`; }
    // most lines go up on the sign; some appear in the dark glass instead
    mode = !l.isChorus && !inStation && chance(0.28) ? 'glass' : 'sign';
    await Promise.all([fontReady(FAM), fontReady("'Press Start 2P'"), fontsIn.then(() => fontReady(GLASS, 300))]);
    if (!alive()) return;
    if (mode === 'glass') {
      txt.textContent = '';
      // somewhere in the glass, at its own size and slant
      const wpct = rand(55, 88), lpct = rand(4, 96 - wpct), tpct = rand(4, 30);
      Object.assign(refl.style, { left: lpct + '%', width: wpct + '%', right: 'auto', top: tpct + '%', bottom: rand(8, 30) + '%', transform: `skewX(${rand(-8, 4).toFixed(1)}deg)` });
      refl.style.color = pick(['rgba(235,240,255,.85)', 'rgba(255,236,210,.85)', 'rgba(210,255,240,.8)']);
      const gf = pick([[GLASS, 300, 'italic'], [GLASS, 200, 'normal'], ["'Playfair Display', serif", 400, 'italic']]);
      await fontReady(gf[0], gf[1]);
      refl.style.fontStyle = gf[2];
      lyr = lyric(refl, l, { family: gf[0], weight: gf[1], lineHeight: 1.05, maxSize: 130 * rand(0.75, 1.05), gap: 0.24, fill: 0.9 });
      refl.style.setProperty('--ljust', pick(['flex-start', 'center', 'flex-end']));
      refl.style.setProperty('--hero', '#fff');
      stop.textContent = inStation ? stop.textContent : `NEXT: ${STOPS[si % STOPS.length].toUpperCase()}`;
    } else {
      refl.textContent = '';
      const pix = chance(0.3) && !l.isChorus;
      txt.style.setProperty('--ljust', pick(['center', 'center', 'flex-start']));
      txt.style.setProperty('--hero', l.isChorus ? '#fff' : '#ffe9b0');
      lyr = pix
        ? lyric(txt, l, { family: "'Press Start 2P', monospace", lineHeight: 1.25, maxSize: 90, gap: 0.5, fill: 0.92, upper: true })
        : lyric(txt, l, { family: FAM, lineHeight: 0.95, maxSize: 260 * rand(0.8, 1), gap: 0.32, fill: 0.95 });
      txt.classList.toggle('scroll', !l.wordTimes?.length);
    }
    if (said >= 0) lyr.light(said);
  }

  function draw() {
    const { g, w, h } = cv;
    if (!w) return;
    const tunnel = line?.isGap;
    g.clearRect(0, 0, w, h);
    g.fillStyle = tunnel ? '#050403' : '#070a14';
    g.fillRect(0, 0, w, h);
    if (tunnel) {
      for (let i = 0; i < 6; i++) {
        const x = ((i / 6 - t * 1.4) % 1 + 1) % 1 * w * 1.3 - w * 0.15;
        const gr = g.createRadialGradient(x, h * 0.3, 0, x, h * 0.3, h * 0.5);
        gr.addColorStop(0, 'rgba(255,200,120,.9)'); gr.addColorStop(1, 'transparent');
        g.fillStyle = gr; g.fillRect(x - h * 0.6, 0, h * 1.2, h);
      }
      return;
    }
    for (const b of blocks) {
      const x = ((b.x - t * 0.05 * b.z) % 1 + 1) % 1 * w * 1.2 - w * 0.1;
      g.fillStyle = `rgba(20, 26, 44, ${0.6 + b.z * 0.4})`;
      g.fillRect(x, h * (1 - b.h), b.w * w, h * b.h);
      // lit windows
      g.fillStyle = 'rgba(255,210,140,.35)';
      for (let yy = h * (1 - b.h) + 6; yy < h - 6; yy += 9) for (let xx = x + 4; xx < x + b.w * w - 4; xx += 8) if ((xx * 7 + yy * 13) % 5 < 1) g.fillRect(xx, yy, 3, 4);
    }
    g.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      const x = ((L.x - t * 0.25 * L.z) % 1 + 1) % 1 * w;
      const len = 30 * L.z * speed;
      const gr = g.createLinearGradient(x, 0, x + len, 0);
      gr.addColorStop(0, 'transparent'); gr.addColorStop(1, L.c);
      g.fillStyle = gr;
      g.fillRect(x, L.y * h, len, L.w * L.z);
    }
    g.globalCompositeOperation = 'source-over';
    // trackside posts whipping past, close to the glass
    g.fillStyle = 'rgba(12,14,20,.9)';
    for (let i = 0; i < 3; i++) {
      const x = ((i / 3 - t * 1.6) % 1 + 1) % 1 * w * 1.4 - w * 0.2;
      g.fillRect(x, 0, Math.max(6, w * 0.02), h);
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      if (line?.isChorus && b.bar === 0) { car.classList.add('flick'); setTimeout(() => car.classList.remove('flick'), 70); }
      if (b.bar === 0) bump = 1;
    },
    onTick({ dt }) {
      if (!dt) return;
      const prev = speed;
      speed += (target - speed) * Math.min(1, dt * (inStation ? 0.7 : 0.9));
      const accel = (speed - prev) / dt;
      t += dt * speed;
      bump *= Math.pow(0.02, dt);
      sway += dt;
      // the platform slides in and stops; when we leave it slides away
      if (inStation) stationX += (0 - stationX) * Math.min(1, dt * 0.9);
      else if (stationX < 1.4) stationX -= dt * 1.2 * Math.max(0.2, speed);
      station.style.opacity = stationX > -1.4 && stationX < 1.4 ? '1' : '0';
      station.style.transform = `translateX(${(stationX * 100).toFixed(1)}%)`;
      if (!still) {
        const rock = Math.sin(sway * 2.1) * 0.12 * speed + Math.sin(sway * 5.3) * 0.05 * speed;
        car.style.transform = `rotate(${rock.toFixed(3)}deg) translateY(${(bump * 0.25 + Math.abs(Math.sin(sway * 9)) * 0.08 * speed).toFixed(3)}%)`;
        // straps swing against the acceleration, and with the rocking
        for (const s of straps) {
          const force = -accel * 9 + Math.sin(sway * 2.1 + s.i * 0.4) * 3 * speed + bump * (s.i % 2 ? 2 : -2);
          s.v += (force - s.a * 14 * s.k) * dt * 6;
          s.v *= Math.pow(0.2, dt);
          s.a += s.v * dt;
          s.s.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
        }
      }
      draw();
    },
    onTrack() { pics.track(); si = 0; markMap(); },
    onReset() { txt.textContent = ''; refl.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); },
  };
}
