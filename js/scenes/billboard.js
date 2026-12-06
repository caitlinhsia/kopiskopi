// City Billboards: a slow drive down a street at night. Every line goes up
// on the next sign along (lightbox, painted wall, LED screen, marquee);
// the camera pans to it and its lights stutter on. The chorus gets the big
// LED tower. Gaps are just the street gliding by with traffic.
import { el, css, anim, rand, pick, chance, sequencer, fitRows, fontReady, clamp } from './lib.js';

css('billboard', `
.sc-billboard { background: linear-gradient(#0b0d1f, #1c1838 55%, #2b1d36); overflow: hidden; }
.sc-billboard .moon { position: absolute; right: 12%; top: 9%; width: 9vmin; aspect-ratio: 1; border-radius: 50%; background: #fff4d8; box-shadow: 0 0 6vmin rgba(255,244,216,.4); }
.sc-billboard .street { position: absolute; left: 0; top: 0; bottom: 0; will-change: transform; }
.sc-billboard .bld { position: absolute; bottom: 14%; background-color: var(--c, #1a1a2e);
  background-image: radial-gradient(rgba(255,214,130,var(--lit, .7)) 0 2px, transparent 2.5px); background-size: 22px 26px; background-position: 8px 10px; }
.sc-billboard .bld.back { opacity: .55; filter: blur(1px); }
.sc-billboard .road { position: absolute; left: 0; right: 0; bottom: 0; height: 14%; background: #121219; border-top: 3px solid #2a2a36; }
.sc-billboard .road::after { content: ''; position: absolute; left: 0; right: 0; top: 55%; height: 4px; background: repeating-linear-gradient(90deg, #d8c98a 0 60px, transparent 60px 140px); background-position-x: var(--lane, 0); }
.sc-billboard .car { position: absolute; bottom: 4%; height: 1.4vmin; width: 22vmin; border-radius: 1vmin; pointer-events: none; }
.sc-billboard .sign { position: absolute; display: grid; place-items: center; padding: 3%; text-align: center; }
.sc-billboard .sign .t { font: 400 var(--fs, 40px)/1.08 var(--font); text-wrap: balance; }
.sc-billboard .sign .post { position: absolute; top: 100%; width: 3%; height: var(--post, 40px); background: #3b3b48; }
.sc-billboard .sign.lightbox { background: linear-gradient(#fdfaf2, #efe6d0); color: #1b1410; box-shadow: 0 0 0 .8vmin #2d2d38, 0 0 6vmin rgba(255,240,200,.35); }
.sc-billboard .sign.painted { background: #c4462b; color: #fbf3e2; box-shadow: inset 0 0 0 .6vmin #fbf3e2; }
.sc-billboard .sign.led { background: #050507; color: var(--ledc, #5ef2ff); box-shadow: 0 0 0 .8vmin #22232b; }
.sc-billboard .sign.led .t { text-shadow: 0 0 .15em currentColor; }
.sc-billboard .sign.led::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 50%, rgba(0,0,0,.6) 51%) 0 0 / 4px 4px; pointer-events: none; }
.sc-billboard .sign.marquee { background: #2a0b07; color: #ffe7a8; box-shadow: 0 0 0 .7vmin #ffcf6b; }
.sc-billboard .sign.marquee::before { content: ''; position: absolute; inset: -1.6vmin; border: 1.2vmin dotted #fff1b8; border-radius: .6vmin; filter: drop-shadow(0 0 .6vmin #ffcf6b); animation: bb-chase .5s steps(2) infinite; }
@keyframes bb-chase { to { border-color: #ffcf6b; } }
.sc-billboard .sign.tower { background: #050507; color: #fff; box-shadow: 0 0 0 1vmin #22232b, 0 0 10vmin rgba(255,70,140,.4); }
.sc-billboard .sign.tower .t { color: var(--towerc, #ff4f9a); text-shadow: 0 0 .12em currentColor; transition: color .15s; }
.sc-billboard .sign.off { filter: brightness(.25); }
`);

const KINDS = ['lightbox', 'painted', 'led', 'marquee'];
const FONTS = { lightbox: "'Archivo Black'", painted: "'Bebas Neue'", led: "'VT323'", marquee: "'Playfair Display'", tower: "'Archivo Black'" };
const BCOL = ['#1a1a2e', '#20182c', '#151d2b', '#231a24', '#1b2230'];

export default function billboard(root, ctx) {
  root.classList.add('sc-billboard');
  el('div', 'moon', root);
  const street = el('div', 'street', root);
  const road = el('div', 'road', root);
  const seq = sequencer();
  let x = 0, camX = 0, camTarget = 0, built = 0, lane = 0;
  const signs = [];

  // keep buildings generated ahead of the camera
  function buildTo(limit) {
    const H = root.clientHeight;
    while (built < limit) {
      const back = el('div', 'bld back', street);
      const bw = rand(120, 260), bh = rand(H * 0.35, H * 0.75);
      Object.assign(back.style, { left: built + rand(-40, 40) + 'px', width: bw + 'px', height: bh + 'px' });
      back.style.setProperty('--c', pick(BCOL)); back.style.setProperty('--lit', rand(0.2, 0.5).toFixed(2));
      const b = el('div', 'bld', street);
      const w = rand(140, 300), h = rand(H * 0.22, H * 0.5);
      Object.assign(b.style, { left: built + 'px', width: w + 'px', height: h + 'px' });
      b.style.setProperty('--c', pick(BCOL)); b.style.setProperty('--lit', rand(0.4, 0.9).toFixed(2));
      built += w + rand(10, 40);
    }
    // drop what's far behind
    [...street.children].forEach((c) => { if (parseFloat(c.style.left) + parseFloat(c.style.width) < camX - root.clientWidth) c.remove(); });
  }

  async function onLine(line) {
    const alive = seq.next();
    signs.forEach((s) => s.classList.add('off'));
    const W = root.clientWidth, H = root.clientHeight;
    if (line.isGap) { camTarget += W * 0.8; buildTo(camTarget + W * 2); return; }
    const kind = line.isChorus ? 'tower' : pick(KINDS);
    const font = FONTS[kind];
    await fontReady(font, font === "'Playfair Display'" ? 700 : 400);
    if (!alive()) return;
    const sw = kind === 'tower' ? W * 0.62 : W * rand(0.42, 0.56);
    const sh = kind === 'tower' ? H * 0.5 : sw * rand(0.42, 0.55);
    x = camTarget + W * 0.95;
    const s = el('div', 'sign ' + kind, street);
    const top = kind === 'tower' ? H * 0.12 : rand(H * 0.12, H * 0.3);
    Object.assign(s.style, { left: x + 'px', top: top + 'px', width: sw + 'px', height: sh + 'px' });
    s.style.setProperty('--font', font);
    s.style.setProperty('--ledc', pick(['#5ef2ff', '#ff5ec4', '#9dff5e', '#ffb43d']));
    const txt = kind === 'painted' || kind === 'tower' ? line.text.toUpperCase() : line.text;
    const { size } = fitRows(txt, { family: font, weight: font === "'Playfair Display'" ? 700 : 400, maxWidth: sw * 0.88, maxHeight: sh * 0.82, maxSize: sh * 0.5, lineHeight: 1.08 });
    s.style.setProperty('--fs', size + 'px');
    const t = el('div', 't', s, txt);
    if (font === "'Playfair Display'") t.style.fontWeight = 700;
    const post = el('div', 'post', s); post.style.left = '48.5%'; post.style.setProperty('--post', H * 0.86 - top - sh + 'px');
    signs.push(s);
    while (signs.length > 4) signs.shift().remove();
    buildTo(x + W * 2);
    camTarget = x + sw / 2 - W / 2;
    // lights stutter on as we arrive
    s.classList.add('off');
    const arrive = 900;
    [arrive * 0.7, arrive * 0.78, arrive * 0.86, arrive].forEach((d, i) => setTimeout(() => alive() && s.classList.toggle('off', i === 1), d));
    if (kind === 'led') anim(t, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, delay: arrive, easing: 'steps(14, end)' });
  }

  function addCar() {
    const c = el('div', 'car', root);
    const toRight = chance(0.5);
    c.style.background = toRight ? 'linear-gradient(90deg, transparent, rgba(255,60,60,.9))' : 'linear-gradient(90deg, rgba(255,250,220,.95), transparent)';
    c.style.bottom = toRight ? '7%' : '3%';
    const W = root.clientWidth;
    anim(c, [{ transform: `translateX(${toRight ? -W * 0.3 : W}px)` }, { transform: `translateX(${toRight ? W : -W * 0.3}px)` }], { duration: rand(1400, 2600), easing: 'linear' }).finished.then(() => c.remove());
  }

  buildTo(root.clientWidth * 3);

  return {
    meta: 'light',
    onLine,
    onBeat(b) {
      if (b.bar === 0 && chance(0.5 * b.level)) addCar();
      // the big tower screen changes colour on the downbeat
      if (b.bar === 0) signs.forEach((s) => s.classList.contains('tower') && s.style.setProperty('--towerc', pick(['#ff4f9a', '#ffd24f', '#4fe3ff', '#9dff5e'])));
    },
    onTick({ dt: dtS, beat, playing }) {
      const dt = dtS * 1000; // engine gives seconds
      // the camera eases toward the next sign and keeps drifting slowly
      if (playing) camTarget += dt * 0.012;
      camX += (camTarget - camX) * Math.min(1, dt / 520);
      street.style.transform = `translateX(${-camX}px)`;
      lane -= dt * 0.25 * (playing ? 1 : 0);
      road.style.setProperty('--lane', lane + 'px');
      signs.forEach((s) => { if (!s.classList.contains('off')) s.style.filter = `brightness(${(0.92 + beat.energy * 0.15).toFixed(3)})`; else s.style.filter = ''; });
    },
    onTrack() { signs.splice(0).forEach((s) => s.remove()); },
    destroy() { seq.cancel(); },
  };
}
