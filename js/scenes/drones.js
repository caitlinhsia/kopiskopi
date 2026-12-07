// Drone Show: a few hundred lights hovering over the water. For each line
// the swarm glides into the words, spare drones waiting in a line along
// the horizon; between lines they flow straight from one shape into the
// next. Chorus = a colour wave rolls through them; gaps = they form a
// slowly turning heart.
import { el, css, rand, sequencer, textPoints, canvas, clamp } from './lib.js';

css('drones', `
.sc-drones { background: linear-gradient(#040611, #0b1430 70%, #10183a); overflow: hidden; }
.sc-drones canvas { position: absolute; inset: 0; }
.sc-drones .shore { position: absolute; left: 0; right: 0; bottom: 0; height: 20%; background: linear-gradient(#081022, #03060f); }
.sc-drones .shore::before { content: ''; position: absolute; left: 0; right: 0; top: -1.6vmin; height: 1.8vmin; background: #02040a;
  clip-path: polygon(0 100%, 0 40%, 4% 40%, 4% 0, 6% 0, 6% 40%, 30% 40%, 31% 10%, 33% 10%, 34% 40%, 70% 40%, 70% 0, 72% 0, 72% 40%, 100% 40%, 100% 100%); }
`);

const N = 900;

export default function drones(root, ctx) {
  root.classList.add('sc-drones');
  el('div', 'shore', root);
  const cv = canvas(root);
  const seq = sequencer();
  const ds = Array.from({ length: N }, (_, i) => ({ x: rand(0, 1), y: rand(0.6, 0.78), tx: 0, ty: 0, sx: 0, sy: 0, k: 1, delay: 0, on: false, hue: 200 }));
  let dotR = 2.2, t = 0, wave = -1, spin = 0, heart = false, kick = 0, seeded = false;

  function park(d, i) { d.tx = (i + 0.5) / N; d.ty = 0.76 + Math.sin(i) * 0.004; d.on = false; }

  function assign(targets) {
    // targets in 0..1 coords; sort both sets by x so drones travel sideways as little as possible
    const order = ds.map((d, i) => i).sort((a, b) => ds[a].x - ds[b].x);
    const tg = targets.slice().sort((a, b) => a.x - b.x);
    const used = Math.min(tg.length, N);
    const stride = tg.length > N ? tg.length / N : 1;
    order.forEach((di, k) => {
      const d = ds[di];
      d.sx = d.x; d.sy = d.y; d.k = 0; d.delay = rand(0, 0.25);
      if (k < used) { const p = tg[Math.floor(k * stride)]; d.tx = p.x; d.ty = p.y; d.on = true; }
      else park(d, k);
    });
  }

  async function onLine(l) {
    const alive = seq.next();
    heart = false;
    if (l.isGap) {
      heart = true;
      const pts = [];
      for (let i = 0; i < 320; i++) {
        const a = (i / 320) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        pts.push({ x: 0.5 + (x / 17) * 0.17 * (cv.h / cv.w), y: 0.34 + (y / 17) * 0.17 });
      }
      assign(pts);
      return;
    }
    const W = cv.w * 0.88, H = cv.h * 0.5;
    let step = clamp(Math.round(Math.min(W, H * 2) / 120), 4, 12);
    let res = await textPoints(l.text, { family: "'Archivo Black'", weight: 400, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.5, 170), lineHeight: 1.1 });
    while (res.points.length > N * 1.05 && step < 30) { step = Math.ceil(step * Math.sqrt(res.points.length / N)); res = await textPoints(l.text, { family: "'Archivo Black'", weight: 400, maxWidth: W, maxHeight: H, step, maxSize: Math.min(H * 0.5, 170), lineHeight: 1.1 }); }
    if (!alive()) return;
    dotR = clamp(step * 0.3, 1.4, 3.6);
    assign(res.points.map((p) => ({ x: 0.5 + p.x / cv.w, y: 0.34 + p.y / cv.h })));
    wave = l.isChorus ? 0 : -1;
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; },
    onTick({ dt, playing }) {
      t += dt;
      kick *= Math.pow(0.05, dt);
      if (!seeded) { ds.forEach(park); ds.forEach((d) => { d.x = d.tx; d.y = d.ty; d.k = 1; }); seeded = true; }
      if (wave >= 0) { wave += dt * 0.7; if (wave > 1.6) wave = -1; }
      spin += dt * (heart ? 0.8 : 0);
      const { g, w, h } = cv;
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter';
      const sinS = Math.sin(spin);
      for (const d of ds) {
        if (playing) d.k = Math.min(1, d.k + dt / 1.1);
        const k = clamp((d.k - d.delay) / (1 - d.delay), 0, 1);
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        let tx = d.tx;
        if (heart && d.on) tx = 0.5 + (d.tx - 0.5) * sinS;
        d.x = d.sx + (tx - d.sx) * e + Math.sin(t * 1.3 + d.ty * 40) * 0.0008;
        d.y = d.sy + (d.ty - d.sy) * e + Math.cos(t * 1.1 + d.tx * 40) * 0.0012;
        let col;
        if (!d.on) col = '120,140,190';
        else if (wave >= 0) { const hue = ((d.x - wave) * 360 + 720) % 360; col = `hsl(${hue.toFixed(0)},100%,65%)`; }
        else col = heart ? '255,90,130' : '235,245,255';
        const a = d.on ? 0.95 : 0.35;
        const r = d.on ? dotR + kick * 0.5 : 1.1;
        const fill = col.startsWith('hsl') ? col.replace('hsl', 'hsla').replace(')', `,${a})`) : `rgba(${col},${a})`;
        const glow = col.startsWith('hsl') ? col.replace('hsl', 'hsla').replace(')', ',.18)') : `rgba(${col},.18)`;
        const x = d.x * w, y = d.y * h;
        g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 2.6, 0, 7); g.fill();
        g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        // reflection in the water
        if (d.on) { g.fillStyle = glow; g.fillRect(x - 1, h * 0.8 + (h * 0.8 - y) * 0.15 + 4, 2, 6); }
      }
      g.globalCompositeOperation = 'source-over';
    },
    onTrack() { },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
