// Rainy Window: a fogged-up window at night with the city blurred behind
// it. Each line gets written with a fingertip, clearing the fog so the
// lights show through the letters; drips run down from them and the old
// writing slowly fogs back over. Chorus = headlights sweep past; gaps = a
// little heart doodled in the fog.
import { css, el, rand, pick, sequencer, fitRows, fontReady, canvas, clamp, chance } from './lib.js';

css('rain', `
.sc-rain { background: #0b0d14; overflow: hidden; }
.sc-rain canvas { position: absolute; inset: 0; }
.sc-rain canvas:nth-of-type(2) { opacity: .8; }
.sc-rain .frame { position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 0 2.2vmin #2a221d, inset 0 0 0 2.8vmin #15110e, inset 0 0 8vmin rgba(0,0,0,.7); }
.sc-rain .mullion { position: absolute; top: 0; bottom: 0; left: 50%; width: 1.6vmin; translate: -50% 0; background: #2a221d; box-shadow: 0 0 0 .3vmin #15110e; opacity: 0; }
`);

const FOG = [176, 188, 202];

export default function rain(root, ctx) {
  root.classList.add('sc-rain');
  const city = canvas(root);
  const fog = canvas(root);
  const drops = canvas(root);
  el('div', 'frame', root);
  const seq = sequencer();
  const lights = Array.from({ length: 46 }, () => ({ x: Math.random(), y: rand(0.25, 0.95), r: rand(14, 48), c: pick(['255,190,110', '255,140,90', '120,200,255', '255,230,170', '255,90,120', '140,255,190']), ph: rand(6), sp: rand(0.3, 1.2) }));
  const beads = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rand(1, 3.4), v: 0 }));
  let cur = null, runs = [], t = 0, kick = 0, sweep = -1, filled = false, refog = 0;

  function fillFog(a) {
    const { g, w, h } = fog;
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(${FOG},${a})`;
    g.fillRect(0, 0, w, h);
  }
  fog.onResize = () => { filled = false; };

  async function onLine(l) {
    const alive = seq.next();
    cur = null;
    refog = 1;
    if (l.isGap) {
      cur = { heart: true, age: 0, span: 1.4, x: fog.w * rand(0.35, 0.65), y: fog.h * 0.45, s: Math.min(fog.w, fog.h) * 0.14 };
      return;
    }
    if (l.isChorus && !l.repeat) sweep = 0;
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const W = fog.w * 0.82, H = fog.h * 0.6;
    const { size, rows, font } = fitRows(l.text, { family: "'Caveat'", weight: 700, maxWidth: W, maxHeight: H, maxSize: H * 0.42, lineHeight: 1.05 });
    const g = fog.g;
    g.font = font;
    const widths = rows.map((r) => g.measureText(r).width);
    const total = widths.reduce((a, b) => a + b, 0) || 1;
    const top = fog.h * 0.46 - (rows.length * size * 1.05) / 2;
    cur = { rows, widths, total, size, font, top, age: 0, span: clamp(l.duration * 0.6, 600, 3200) / 1000, dripped: new Set(), tilt: rand(-0.04, 0.04) };
  }

  function wipe(c) {
    const { g, w } = fog;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    if (c.heart) {
      const k = clamp(c.age / c.span, 0, 1);
      g.lineWidth = c.s * 0.16; g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = '#000';
      g.beginPath();
      for (let i = 0; i <= 60 * k; i++) {
        const a = (i / 60) * Math.PI * 2;
        const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        const px = c.x + (x / 17) * c.s, py = c.y + (y / 17) * c.s;
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
      g.restore();
      return;
    }
    const done = clamp(c.age / c.span, 0, 1) * c.total;
    let acc = 0;
    g.font = c.font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = c.size * 0.03; g.lineJoin = 'round'; g.strokeStyle = '#000'; g.fillStyle = '#000';
    c.rows.forEach((r, i) => {
      const rw = c.widths[i];
      const shown = clamp(done - acc, 0, rw);
      acc += rw;
      if (shown <= 0) return;
      const x0 = w / 2 - rw / 2, y = c.top + c.size * 1.05 * (i + 0.5);
      g.save();
      g.beginPath(); g.rect(x0 - 10, y - c.size, shown + 10, c.size * 2); g.clip();
      g.translate(w / 2, y); g.rotate(c.tilt); g.translate(-w / 2, -y);
      g.fillText(r, w / 2, y); g.strokeText(r, w / 2, y);
      g.restore();
      if (shown >= rw && !c.dripped.has(i)) {
        c.dripped.add(i);
        const n = 1 + (chance(0.6) ? 1 : 0) + (chance(0.3) ? 1 : 0);
        for (let k = 0; k < n; k++) runs.push({ x: x0 + rand(0.05, 0.95) * rw, y: y + c.size * 0.25, v: rand(30, 70), life: rand(1.2, 3), age: 0, wd: rand(2, 4) });
      }
    });
    g.restore();
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt, beat, playing }) {
      t += dt;
      kick *= Math.pow(0.03, dt);
      // the city behind the glass
      {
        const { g, w, h } = city;
        const sky = g.createLinearGradient(0, 0, 0, h);
        sky.addColorStop(0, '#0d1020'); sky.addColorStop(1, '#1d1420');
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'lighter';
        for (const L of lights) {
          const a = 0.35 + 0.2 * Math.sin(t * L.sp + L.ph) + kick * 0.12 * beat.level;
          const x = L.x * w, y = L.y * h, r = L.r * (w / 900 + 0.4);
          const gr = g.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, `rgba(${L.c},${a.toFixed(3)})`); gr.addColorStop(0.6, `rgba(${L.c},${(a * 0.4).toFixed(3)})`); gr.addColorStop(1, `rgba(${L.c},0)`);
          g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
        }
        if (sweep >= 0) {
          sweep += dt / 1.6;
          const x = (sweep * 1.6 - 0.3) * w;
          for (const yy of [0.72, 0.74]) {
            const gr = g.createRadialGradient(x, yy * h, 0, x, yy * h, h * 0.35);
            gr.addColorStop(0, 'rgba(255,250,230,.75)'); gr.addColorStop(1, 'rgba(255,250,230,0)');
            g.fillStyle = gr; g.fillRect(x - h * 0.35, yy * h - h * 0.35, h * 0.7, h * 0.7);
          }
          if (sweep > 1) sweep = -1;
        }
        g.globalCompositeOperation = 'source-over';
      }
      // fog: creeps back over everything, the current line stays clear
      if (!filled) { fillFog(0.86); filled = true; }
      else { refog = Math.max(0, refog - dt); fillFog(Math.min(1, dt * (refog > 0 ? 5 : 0.07))); }
      if (cur) { if (playing) cur.age += dt; wipe(cur); }
      {
        const { g } = fog;
        g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineCap = 'round';
        for (let i = runs.length - 1; i >= 0; i--) {
          const r = runs[i];
          r.age += dt;
          if (r.age > r.life) { runs.splice(i, 1); continue; }
          const ny = r.y + r.v * dt * (1 - r.age / r.life);
          g.lineWidth = r.wd;
          g.beginPath(); g.moveTo(r.x, r.y); g.lineTo(r.x + rand(-0.4, 0.4), ny); g.stroke();
          r.y = ny;
        }
        g.restore();
      }
      // beads of rain on the outside of the glass
      {
        const { g, w, h } = drops;
        g.clearRect(0, 0, w, h);
        for (const b of beads) {
          if (b.r > 2.6 && chance(dt * 0.4)) b.v = rand(60, 160);
          if (b.v) { b.y += (b.v * dt) / h; b.v *= Math.pow(0.4, dt); if (b.v < 5) b.v = 0; }
          if (b.y > 1.02) { b.y = -0.02; b.x = Math.random(); }
          const x = b.x * w, y = b.y * h;
          g.fillStyle = 'rgba(10,12,20,.35)';
          g.beginPath(); g.arc(x, y, b.r, 0, Math.PI * 2); g.fill();
          g.fillStyle = 'rgba(255,255,255,.55)';
          g.beginPath(); g.arc(x - b.r * 0.3, y - b.r * 0.35, b.r * 0.35, 0, Math.PI * 2); g.fill();
          if (b.v) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = b.r * 0.8; g.beginPath(); g.moveTo(x, y - b.r); g.lineTo(x, y - b.r - 18); g.stroke(); }
        }
        if (chance(dt * 3)) beads[Math.floor(Math.random() * beads.length)] = { x: Math.random(), y: Math.random(), r: rand(1, 3.4), v: 0 };
      }
    },
    onTrack() { cur = null; filled = false; },
    destroy() { seq.cancel(); city.destroy(); fog.destroy(); drops.destroy(); },
  };
}
