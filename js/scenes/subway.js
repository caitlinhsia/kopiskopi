// Night Train: you're riding a late train, looking up at the LED sign over
// the doors. Each line lights up across the amber dot matrix as it's sung,
// with the next stop ticking along the top. Below, the window shows the
// city streaming past. Chorus = the sign goes white-hot and the lights
// flicker; gaps = a tunnel, just lamps whipping past.
import { el, css, anim, rand, pick, sequencer, canvas, fontReady, room, lyric } from './lib.js';

const FAM = "'VT323', ui-monospace, monospace";
const STOPS = ['Kopitiam Square', 'Old Market', 'Harbour Road', 'Lantern St', 'Riverside', 'Clock Tower', 'Night Bazaar', 'Hill Park', 'Fountain Gate', 'Uncle’s Corner', 'Bay Front', 'Last Stop'];
const DOTS = 'radial-gradient(circle, #000 58%, transparent 62%) 0 0 / var(--dot) var(--dot)';

css('subway', `
.sc-subway .car { position: absolute; inset: 0; display: grid; grid-template-rows: 47% 1fr; transition: filter .12s; }
.sc-subway .ceil { position: relative; display: grid; place-items: end center; padding-bottom: 2.5%;
  background: linear-gradient(#e9ebe6, #c7cbc4 70%, #a9aea6); box-shadow: inset 0 -6px 14px rgba(0,0,0,.25); }
.sc-subway .ceil::before { content: ''; position: absolute; left: 8%; right: 8%; top: 5%; height: 7%; border-radius: 99px; background: linear-gradient(#fff, #f3f1e3); box-shadow: 0 0 30px rgba(255,250,220,.8); }
.sc-subway .sign { position: relative; width: 90%; height: 72%; padding: 1.4% 2.2%; border-radius: calc(var(--u) * 1.2);
  background: linear-gradient(#5d6166, #3a3d42); box-shadow: inset 0 2px 0 rgba(255,255,255,.35), 0 calc(var(--u) * 1.2) calc(var(--u) * 2.4) rgba(0,0,0,.4); }
.sc-subway .matrix { position: relative; height: 100%; border-radius: calc(var(--u) * .6); background: #0c0705; box-shadow: inset 0 0 calc(var(--u) * 3) #000; overflow: hidden;
  display: grid; grid-template-rows: auto 1fr; --dot: max(3px, calc(var(--u) * .62)); }
.sc-subway .matrix::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,140,40,.07) 40%, transparent 46%) 0 0 / var(--dot) var(--dot); pointer-events: none; }
.sc-subway .top { position: relative; display: flex; justify-content: space-between; padding: .6% 2% 0; font: 400 calc(var(--u) * 3.4) / 1 ${FAM}; color: #ff9b2e; text-shadow: 0 0 .2em #ff7a00;
  -webkit-mask: ${DOTS}; mask: ${DOTS}; }
.sc-subway .top b { font-weight: 400; color: #ffd28a; }
.sc-subway .txt { position: relative; padding: 0 2%; color: #ffa53a; text-shadow: 0 0 .08em #ff8a00, 0 0 .3em rgba(255,120,0,.6); --ghost: .1; text-transform: uppercase;
  -webkit-mask: ${DOTS}; mask: ${DOTS}; }
.sc-subway .txt.chorus { color: #fff1d6; text-shadow: 0 0 .08em #fff, 0 0 .3em rgba(255,200,120,.8); }
.sc-subway .lower { position: relative; background: linear-gradient(#babfb7, #8d938b); }
.sc-subway .win { position: absolute; left: 5%; right: 5%; top: 9%; height: 70%; border-radius: calc(var(--u) * 3); overflow: hidden; background: #04050a;
  box-shadow: inset 0 0 0 calc(var(--u) * 1) #50555c, inset 0 0 0 calc(var(--u) * 1.4) #2c2f33, inset 0 0 calc(var(--u) * 8) rgba(0,0,0,.9); }
.sc-subway .win canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-subway .win::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.1), transparent 30%, transparent 70%, rgba(255,255,255,.05)); pointer-events: none; }
.sc-subway .pole { position: absolute; top: 0; bottom: -10%; width: calc(var(--u) * 1.6); border-radius: 99px; background: linear-gradient(90deg, #8a8f95, #f4f6f7 40%, #9aa0a6); box-shadow: calc(var(--u) * .6) 0 calc(var(--u) * 1.2) rgba(0,0,0,.35); }
.sc-subway .seat { position: absolute; bottom: 0; left: 0; right: 0; height: 16%; background: linear-gradient(#2f5f9e, #1d3e6c); box-shadow: inset 0 3px 0 rgba(255,255,255,.2); }
.sc-subway .car.flick { filter: brightness(.55); }
`);

export default function subway(root, ctx) {
  root.classList.add('sc-subway');
  const { stage } = room(root, { floor: false, light: false, grain: 0.1, vignette: 0.45 });
  const car = el('div', 'car', stage);
  const ceil = el('div', 'ceil', car);
  const sign = el('div', 'sign', ceil);
  const matrix = el('div', 'matrix', sign);
  const top = el('div', 'top', matrix);
  const stop = el('span', null, top);
  const clock = el('b', null, top);
  const txt = el('div', 'txt', matrix);
  const lower = el('div', 'lower', car);
  const win = el('div', 'win', lower);
  const cv = canvas(win);
  el('div', 'seat', lower);
  [22, 78].forEach((x) => { const p = el('div', 'pole', lower); p.style.left = x + '%'; });

  const seq = sequencer();
  let lyr = null, said = -1, line = null, si = 0, speed = 1, t = 0;
  const lights = Array.from({ length: 70 }, () => ({ x: rand(), y: rand(0.15, 0.95), z: rand(0.2, 1), c: pick(['#ffd28a', '#ffefc2', '#9fd3ff', '#ff9a6b', '#fff']), w: rand(2, 7) }));
  const blocks = Array.from({ length: 22 }, () => ({ x: rand(), w: rand(0.04, 0.12), h: rand(0.25, 0.75), z: rand(0.3, 0.8) }));

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--u', (Math.min(W, H * 1.6) / 100).toFixed(2) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    clock.textContent = time();
    if (l.isGap) { stop.textContent = 'TUNNEL'; txt.textContent = ''; lyr = null; speed = 2.2; return; }
    speed = l.isChorus ? 1.6 : 1;
    stop.textContent = `NEXT: ${STOPS[si++ % STOPS.length].toUpperCase()}`;
    await fontReady(FAM);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, lineHeight: 0.95, maxSize: 260, gap: 0.32, fill: 0.95 });
    if (said >= 0) lyr.light(said);
  }

  function draw(dt) {
    const { g, w, h } = cv;
    if (!w) return;
    const tunnel = line?.isGap;
    g.fillStyle = tunnel ? '#050403' : '#070a14';
    g.fillRect(0, 0, w, h);
    if (tunnel) {
      // lamps whipping past in the dark
      for (let i = 0; i < 6; i++) {
        const x = ((i / 6 - t * 1.4) % 1 + 1) % 1 * w * 1.3 - w * 0.15;
        const gr = g.createRadialGradient(x, h * 0.3, 0, x, h * 0.3, h * 0.5);
        gr.addColorStop(0, 'rgba(255,200,120,.9)'); gr.addColorStop(1, 'transparent');
        g.fillStyle = gr; g.fillRect(x - h * 0.6, 0, h * 1.2, h);
      }
      return;
    }
    // far skyline, then streaking lights
    for (const b of blocks) {
      const x = ((b.x - t * 0.05 * b.z) % 1 + 1) % 1 * w * 1.2 - w * 0.1;
      g.fillStyle = `rgba(20, 26, 44, ${0.6 + b.z * 0.4})`;
      g.fillRect(x, h * (1 - b.h), b.w * w, h * b.h);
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
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      if (line?.isChorus && b.bar === 0) { car.classList.add('flick'); setTimeout(() => car.classList.remove('flick'), 70); }
      if (b.bar === 0) anim(car, [{ transform: 'translateY(0)' }, { transform: 'translateY(.25%)' }, { transform: 'translateY(0)' }], 180);
    },
    onTick({ dt }) { t += dt * speed; draw(dt); },
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); },
  };
}
