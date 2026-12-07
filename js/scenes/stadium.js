// Stadium Screen: the big screen over a packed crowd. Each line goes up as
// a SING ALONG card with the words lighting as they're sung; the crowd
// bobs on the beat with phone lights swaying. Chorus = arms up, confetti,
// EVERYBODY!; gaps = MAKE SOME NOISE and a noise meter.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, canvas, clamp } from './lib.js';

css('stadium', `
.sc-stadium { background: radial-gradient(ellipse at 50% 0%, #2a2350, #0b0a18 65%); overflow: hidden; }
.sc-stadium .beam { position: absolute; top: -10%; width: 12vmin; height: 120%; background: linear-gradient(rgba(180,200,255,.18), transparent 80%); transform-origin: 50% 0; filter: blur(4px); }
.sc-stadium .screen { position: absolute; left: 50%; top: 5%; width: min(86vw, 120vh); aspect-ratio: 16 / 7.4; translate: -50% 0; background: #040406; border-radius: .6vmin;
  box-shadow: 0 0 0 1vmin #1d1d24, 0 0 0 1.4vmin #33333d, 0 0 6vmin rgba(120,140,255,.25); overflow: hidden; }
.sc-stadium .screen::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 50%, rgba(0,0,0,.45) 51%) 0 0 / 4px 4px; pointer-events: none; }
.sc-stadium .truss { position: absolute; left: 50%; top: 0; width: min(92vw, 128vh); height: 3%; translate: -50% 0; background: repeating-linear-gradient(60deg, #3a3a44 0 3px, transparent 3px 14px), #1a1a20; }
.sc-stadium .card { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3% 4%; text-align: center;
  background: radial-gradient(ellipse at 50% 120%, var(--sc, #3a1f8a), #0c0a20 70%); }
.sc-stadium .tag { font: 400 calc(var(--fs) * .38) 'Bebas Neue', sans-serif; letter-spacing: .25em; color: #ffd84a; margin-bottom: .4em; }
.sc-stadium .lyr { font: 400 var(--fs, 60px)/1 'Archivo Black', sans-serif; color: rgba(255,255,255,.4); text-transform: uppercase; }
.sc-stadium .lyr .on { color: #fff; text-shadow: 0 0 .3em rgba(255,255,255,.7); }
.sc-stadium .meter { display: flex; gap: .3em; margin-top: .6em; } .sc-stadium .meter i { width: 1.4em; height: .8em; background: #333; font-size: var(--fs); }
.sc-stadium .meter i.on { background: var(--mc); }
.sc-stadium canvas { position: absolute; left: 0; right: 0; bottom: 0; height: 40%; width: 100%; }
.sc-stadium .crowdbox { position: absolute; left: 0; right: 0; bottom: 0; height: 40%; background: radial-gradient(ellipse at 50% 0%, rgba(120,110,220,.45), transparent 70%); }
@media (max-aspect-ratio: 1/1) { .sc-stadium .screen { width: 92vw; aspect-ratio: 1 / 1.05; top: 6%; } }
`);

export default function stadium(root, ctx) {
  root.classList.add('sc-stadium');
  const beams = [12, 30, 70, 88].map((x, i) => { const b = el('div', 'beam', root); b.style.left = x + '%'; b._i = i; return b; });
  el('div', 'truss', root);
  const screen = el('div', 'screen', root);
  const box = el('div', 'crowdbox', root);
  const crowd = canvas(box);
  const seq = sequencer();
  const people = [];
  for (let row = 0; row < 4; row++) for (let i = 0; i < 26 + row * 4; i++) people.push({ row, x: (i + rand(-0.3, 0.3)) / (26 + row * 4), ph: rand(6), phone: Math.random() < 0.25, shade: 34 - row * 7 + rand(0, 6) });
  people.sort((a, b) => a.row - b.row);
  let card = null, words = [], said = -1, arms = 0, kick = 0, t = 0, confetti = [], meterTimer = null;

  function sizes() { screen.style.setProperty('--fs', '40px'); }
  sizes();

  async function onLine(l) {
    const alive = seq.next();
    clearInterval(meterTimer);
    words = []; said = -1;
    arms = l.isChorus ? 1 : 0;
    const c = el('div', 'card', screen);
    c.style.setProperty('--sc', l.isChorus ? '#a8213f' : pick(['#3a1f8a', '#11507a', '#1d6b4a', '#6b3a1d']));
    if (card) { const o = card; anim(o, [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], { duration: 300, easing: 'ease-in' }).finished.then(() => o.remove()); }
    anim(c, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'ease-out' });
    card = c;
    const H = screen.clientHeight, W = screen.clientWidth;
    if (l.isGap) {
      c.style.setProperty('--fs', H * 0.16 + 'px');
      el('div', 'tag', c, 'Come on');
      el('div', 'lyr', c, 'Make some noise!').firstChild;
      c.querySelector('.lyr').style.color = '#fff';
      const m = el('div', 'meter', c);
      const bars = Array.from({ length: 12 }, (_, i) => { const b = el('i', '', m); b.style.setProperty('--mc', i > 9 ? '#ff3b2f' : i > 6 ? '#ffd84a' : '#3fe08a'); return b; });
      let lvl = 0;
      meterTimer = setInterval(() => { if (!alive()) return clearInterval(meterTimer); lvl = Math.min(12, lvl + (Math.random() < 0.7 ? 1 : -1)); bars.forEach((b, i) => b.classList.toggle('on', i < lvl)); }, 160);
      return;
    }
    await fontReady("'Archivo Black'");
    if (!alive()) return;
    const text = l.text.toUpperCase();
    const { size, rows } = fitRows(text, { family: "'Archivo Black'", weight: 400, maxWidth: W * 0.9, maxHeight: H * 0.62, maxSize: H * 0.3, lineHeight: 1 });
    c.style.setProperty('--fs', size + 'px');
    el('div', 'tag', c, l.isChorus ? (l.repeat ? 'Louder!' : 'Everybody!') : 'Sing along');
    const lyr = el('div', 'lyr', c);
    let wi = 0;
    rows.forEach((r, ri) => { if (ri) el('br', '', lyr); r.split(' ').forEach((w, j) => { if (j) lyr.append(' '); words[wi++] = el('span', '', lyr, w); }); });
    if (l.wordTimes?.length) words.forEach((w, i) => i <= said && w.classList.add('on'));
    else words.forEach((w) => w.classList.add('on'));
    if (l.isChorus && !l.repeat) for (let i = 0; i < 140; i++) confetti.push({ x: rand(0, 1), y: rand(-0.6, 0), vy: rand(0.12, 0.3), vx: rand(-0.05, 0.05), r: rand(0, 6), col: pick(['#ff4f8b', '#ffd84a', '#4ff0ff', '#7dff6a', '#fff']) });
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) words[i]?.classList.add('on'); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt, beat, playing }) {
      t += dt;
      kick *= Math.pow(0.01, dt);
      beams.forEach((b) => (b.style.rotate = (Math.sin(t * 0.6 + b._i * 1.7) * 25).toFixed(1) + 'deg'));
      const { g, w, h } = crowd;
      g.clearRect(0, 0, w, h);
      // phone lights first, behind the heads of the row in front
      for (const p of people) {
        const rowY = h * (0.35 + p.row * 0.2);
        const s = Math.max(w, 600) / 900 * (0.8 + p.row * 0.25) * 30;
        const bob = playing ? Math.abs(Math.sin(t * Math.PI * 2 * 0.5 + p.ph)) * 0.2 + kick * 0.5 : 0;
        const x = p.x * w, y = rowY - bob * s;
        const up = arms > 0.5 || (p.phone && Math.sin(t + p.ph) > 0);
        g.fillStyle = `rgb(${p.shade},${p.shade},${p.shade + 10})`;
        if (up) {
          const sway = Math.sin(t * 1.5 + p.ph) * s * 0.4;
          g.fillRect(x - s * 0.55 + sway * 0.5, y - s * 1.9, s * 0.18, s * 1.6);
          if (p.phone) { g.fillStyle = 'rgba(255,250,230,.95)'; g.fillRect(x - s * 0.62 + sway * 0.5, y - s * 2.3, s * 0.32, s * 0.45); g.fillStyle = `rgb(${p.shade},${p.shade},${p.shade + 10})`; }
          if (arms > 0.5) g.fillRect(x + s * 0.4 - sway * 0.5, y - s * 1.9, s * 0.18, s * 1.6);
        }
        g.beginPath(); g.arc(x, y - s * 0.4, s * 0.42, 0, 7); g.fill();
        g.beginPath(); g.ellipse(x, y + s * 0.6, s * 0.75, s * 0.6, 0, Math.PI, 0); g.fill();
        g.fillRect(x - s * 0.75, y + s * 0.6, s * 1.5, h);
      }
      // confetti falls over the crowd
      if (confetti.length) {
        const W = root.clientWidth, H = root.clientHeight;
        g.save(); g.translate(0, -(H - h));
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.y += c.vy * dt; c.x += c.vx * dt + Math.sin(t * 3 + c.r) * 0.02 * dt; c.r += dt * 4;
          if (c.y > 1.05) { confetti.splice(i, 1); continue; }
          g.fillStyle = c.col;
          g.save(); g.translate(c.x * W, c.y * H); g.rotate(c.r); g.fillRect(-4, -2, 8 * Math.abs(Math.cos(c.r)) + 1, 4); g.restore();
        }
        g.restore();
      }
    },
    onTrack() { card?.remove(); card = null; },
    destroy() { seq.cancel(); crowd.destroy(); clearInterval(meterTimer); },
  };
}
