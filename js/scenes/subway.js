// Night Train: you're riding a late train. City lights stream past the
// window; each line scrolls across the carriage's LED sign while the
// station name for it flashes by outside. Chorus = the lights flicker and
// the sign goes amber; gaps = a tunnel, just lamps whipping past.
import { el, css, anim, rand, pick, sequencer, canvas, clamp } from './lib.js';

css('subway', `
.sc-subway { background: #1a1c20; }
.sc-subway .car { position: absolute; inset: 0; transition: filter .15s; }
.sc-subway .win { position: absolute; left: 6%; right: 6%; top: 30%; height: 44%; border-radius: 3vmin; overflow: hidden; background: #05060a;
  box-shadow: inset 0 0 0 1vmin #2b2e34, inset 0 0 6vmin rgba(0,0,0,.9); }
.sc-subway .win canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-subway .win::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.07), transparent 40%); pointer-events: none; }
.sc-subway .wall { position: absolute; inset: 0; background: linear-gradient(#c9cdd2, #9ea4ab 30%, #8b9097 78%, #5b6067); }
.sc-subway .rail { position: absolute; left: 0; right: 0; top: 23%; height: 1.4vmin; background: linear-gradient(#e8ebee, #9aa0a8); box-shadow: 0 .4vmin .6vmin rgba(0,0,0,.3); }
.sc-subway .pole { position: absolute; top: 0; bottom: 0; width: 1.6vmin; background: linear-gradient(90deg, #8d939b, #f2f4f6 40%, #9aa0a8); }
.sc-subway .led { position: absolute; left: 50%; top: 5%; translate: -50% 0; width: min(86%, 1100px); height: 13%; background: #0b0605; border-radius: 1vmin;
  box-shadow: 0 0 0 .7vmin #3a3d43, inset 0 0 2vmin #000; overflow: hidden; }
.sc-subway .led .txt { position: absolute; top: 50%; left: 0; translate: 0 -50%; white-space: nowrap; color: #ff4a1c; font: 400 var(--ls, 60px)/1 'VT323', monospace;
  text-shadow: 0 0 .25em rgba(255,74,28,.65); letter-spacing: .04em; }
.sc-subway .led.amber .txt { color: #ffb21e; text-shadow: 0 0 .25em rgba(255,178,30,.7); }
.sc-subway .led::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(0,0,0,.65) 56%) 0 0 / 5px 5px; pointer-events: none; }
.sc-subway .station { position: absolute; top: 18%; padding: .6em 1.2em; background: #f2f2ee; color: #121212; border-left: .6em solid var(--line, #e2392f);
  font: 400 clamp(20px, 4.5vmin, 46px) 'Archivo Black', sans-serif; letter-spacing: .02em; white-space: nowrap; box-shadow: 0 .4vmin 1.2vmin rgba(0,0,0,.5); }
.sc-subway .seat { position: absolute; left: 0; right: 0; bottom: 0; height: 16%; background: repeating-linear-gradient(90deg, #2f4a7a 0 12px, #36558a 12px 24px); border-top: 1.2vmin solid #1f2f4f; }
`);

const STOPS = ['Kopitiam Square', 'Old Market', 'Harbour Road', 'Lantern St', 'Riverside', 'Clock Tower', 'Night Bazaar', 'Hill Park', 'Fountain Gate', 'Uncle’s Corner', 'Bay Front', 'Last Stop'];
const LINES = ['#e2392f', '#1f8f4e', '#f2a400', '#1d5fd1', '#8a3fd1'];

export default function subway(root, ctx) {
  root.classList.add('sc-subway');
  const car = el('div', 'car', root);
  el('div', 'wall', car);
  const win = el('div', 'win', car);
  const view = canvas(win);
  el('div', 'rail', car);
  [8, 92].forEach((x) => { const p = el('div', 'pole', car); p.style.left = x + '%'; });
  el('div', 'seat', car);
  const led = el('div', 'led', car);
  const ledTxt = el('div', 'txt', led);
  const seq = sequencer();
  let speed = 1, targetSpeed = 1, scroll = 0, tunnel = false, sway = 0, kick = 0, stopI = 0;
  // far skyline + near lamps
  const far = Array.from({ length: 40 }, (_, i) => ({ x: i / 40, w: rand(0.02, 0.05), h: rand(0.25, 0.7), lit: Array.from({ length: 12 }, () => Math.random() < 0.4) }));
  const lamps = Array.from({ length: 6 }, () => ({ x: Math.random() }));

  function sign(text, amber, dur, alive) {
    led.classList.toggle('amber', amber);
    const H = led.clientHeight;
    led.style.setProperty('--ls', Math.round(H * 0.78) + 'px');
    ledTxt.style.setProperty('--ls', Math.round(H * 0.78) + 'px');
    ledTxt.textContent = text;
    const W = led.clientWidth, tw = ledTxt.scrollWidth;
    ledTxt.getAnimations().forEach((a) => a.cancel());
    if (tw <= W * 0.94) {
      // fits: step in from the right, then hold centred
      const x = (W - tw) / 2;
      anim(ledTxt, [{ transform: `translateX(${W}px)` }, { transform: `translateX(${x}px)` }], { duration: clamp(dur * 0.25, 300, 900), easing: 'steps(18, end)' });
    } else {
      // too long: crawl across for the line's whole duration
      anim(ledTxt, [{ transform: `translateX(${W * 0.6}px)` }, { transform: `translateX(${-tw + W * 0.4}px)` }], { duration: dur * 0.95, easing: 'linear' });
    }
    void alive;
  }

  function station(name) {
    const s = el('div', 'station', win, name);
    s.style.setProperty('--line', pick(LINES));
    const W = win.clientWidth;
    anim(s, [{ transform: `translateX(${W}px)` }, { transform: `translateX(${-s.offsetWidth - 20}px)` }], { duration: 1400 / speed, easing: 'linear' }).finished.then(() => s.remove());
  }

  return {
    meta: 'none',
    onLine(line) {
      const alive = seq.next();
      tunnel = line.isGap;
      targetSpeed = line.isGap ? 2.2 : line.isChorus ? 1.6 : 1;
      if (line.isGap) { sign('• • •', false, line.duration, alive); return; }
      sign(line.text, line.isChorus, line.duration, alive);
      if (!line.isChorus || !line.repeat) station(STOPS[stopI++ % STOPS.length]);
      if (line.isChorus) {
        // carriage lights stutter
        [0, 90, 160, 260].forEach((t, i) => setTimeout(() => alive() && (car.style.filter = i % 2 ? '' : 'brightness(.55)'), t));
        setTimeout(() => (car.style.filter = ''), 340);
      }
    },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt: dtS, now, beat, playing }) {
      const dt = dtS * 1000; // engine gives seconds
      speed += ((playing ? targetSpeed : 0) - speed) * Math.min(1, dt / 900);
      scroll += (dt / 1000) * speed;
      kick *= Math.pow(0.05, dt / 1000);
      sway = Math.sin(now / 900) * 2 * speed + kick * 3 * beat.level;
      car.style.transform = `translateY(${sway.toFixed(2)}px) rotate(${(Math.sin(now / 1300) * 0.15 * speed).toFixed(3)}deg)`;
      const { g, w, h } = view;
      g.fillStyle = tunnel ? '#030304' : '#0a0d1a';
      g.fillRect(0, 0, w, h);
      if (!tunnel) {
        // skyline drifting slowly
        for (const b of far) {
          const x = (((b.x - scroll * 0.04) % 1) + 1) % 1 * w * 1.1 - w * 0.05;
          const bw = b.w * w, bh = b.h * h;
          g.fillStyle = '#12162a';
          g.fillRect(x, h - bh, bw, bh);
          g.fillStyle = 'rgba(255,214,130,.75)';
          b.lit.forEach((on, k) => { if (on) g.fillRect(x + (k % 3) * bw / 3 + 2, h - bh + 6 + Math.floor(k / 3) * 12, bw / 3 - 4, 5); });
        }
      }
      // near lamps / tunnel lights whip past
      for (const l of lamps) {
        l.x -= (dt / 1000) * speed * (tunnel ? 1.8 : 0.9);
        if (l.x < -0.1) l.x = 1.1 + Math.random() * 0.3;
        const x = l.x * w;
        const grd = g.createRadialGradient(x, h * 0.3, 0, x, h * 0.3, h * 0.5);
        grd.addColorStop(0, tunnel ? 'rgba(255,200,120,.9)' : 'rgba(255,230,180,.5)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = grd;
        g.fillRect(x - h * 0.5, 0, h, h);
      }
      // motion streaks
      g.fillStyle = 'rgba(255,255,255,0.05)';
      for (let i = 0; i < 6 * speed; i++) g.fillRect(Math.random() * w, Math.random() * h, rand(40, 160) * speed, 1);
    },
    onTrack() { stopI = 0; ledTxt.textContent = ''; },
    destroy() { seq.cancel(); view.destroy(); },
  };
}
