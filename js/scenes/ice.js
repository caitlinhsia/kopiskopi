// Frozen: words appear as clear ice on a cold window while frost feathers
// creep in from the edges and over the letters. When the next line comes,
// the old one cracks and breaks off in chunks. Chorus = a hard freeze,
// frost races in; gaps = the frost slowly thaws.
import { el, css, anim, rand, sequencer, fitRows, fontReady, canvas, clamp, svg } from './lib.js';

css('ice', `
.sc-ice { background: radial-gradient(ellipse at 50% 40%, #1e4a6e, #0b1f33 70%, #06101c); overflow: hidden; }
.sc-ice canvas { position: absolute; inset: 0; }
.sc-ice .word { position: absolute; left: 6%; right: 6%; top: 46%; translate: 0 -50%; text-align: center; z-index: 2;
  font: 400 var(--fs, 70px)/1.05 'Archivo Black', sans-serif; color: rgba(220,244,255,.92);
  text-shadow: 0 0 .04em #fff, 0 .03em 0 rgba(255,255,255,.6), 0 -.02em 0 rgba(60,120,170,.6), 0 0 .3em rgba(140,210,255,.45); }
.sc-ice .word .piece { position: absolute; inset: 0; }
.sc-ice svg.crack { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }
.sc-ice svg.crack path { fill: none; stroke: rgba(255,255,255,.9); stroke-width: 2; filter: drop-shadow(0 0 3px #bfe8ff); }
`);

export default function ice(root, ctx) {
  root.classList.add('sc-ice');
  const frost = canvas(root);
  const seq = sequencer();
  let cur = null, tips = [], grow = 1, t = 0, thaw = 0;

  function seed(n) {
    const { w, h } = frost;
    for (let i = 0; i < n; i++) {
      const side = Math.floor(rand(4));
      const x = side === 0 ? 0 : side === 1 ? w : rand(w), y = side === 2 ? 0 : side === 3 ? h : rand(h);
      const a = Math.atan2(h / 2 - y, w / 2 - x) + rand(-0.6, 0.6);
      tips.push({ x, y, a, life: rand(60, 180), gen: 0 });
    }
  }
  frost.onResize = () => { tips = []; seed(24); };
  seed(24);

  function breakOff(old) {
    const r = old.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const cx = r.left - rr.left + r.width * rand(0.3, 0.7), cy = r.top - rr.top + r.height * 0.5;
    const s = svg('svg', { class: 'crack' }, root);
    let d = '';
    for (let i = 0; i < 7; i++) {
      let x = cx, y = cy, a = (i / 7) * Math.PI * 2 + rand(-0.3, 0.3);
      d += `M${x} ${y}`;
      for (let k = 0; k < 6; k++) { a += rand(-0.5, 0.5); const len = rand(14, 40) * (1 + k * 0.3); x += Math.cos(a) * len; y += Math.sin(a) * len * 0.6; d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; }
    }
    const p = svg('path', { d }, s);
    const len = p.getTotalLength();
    p.style.strokeDasharray = len;
    anim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 220, easing: 'ease-out' });
    // split the old line into chunks that drop away
    const n = 4;
    const html = old.innerHTML;
    old.textContent = '';
    old.style.color = 'transparent';
    for (let i = 0; i < n; i++) {
      const pc = el('div', 'piece', old);
      pc.innerHTML = html;
      pc.style.color = 'rgba(220,244,255,.92)';
      const x0 = (i / n) * 100, x1 = ((i + 1) / n) * 100, j = rand(-6, 6);
      pc.style.clipPath = `polygon(${x0}% 0, ${x1 + j}% 0, ${x1 - j}% 100%, ${x0 - (i ? j : 0)}% 100%)`;
      anim(pc, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(0,0) rotate(0)', offset: 0.25 }, { transform: `translate(${rand(-60, 60)}px, ${rand(50, 70)}vh) rotate(${rand(-40, 40)}deg)`, opacity: 0.6 }], { duration: 1100, delay: i * 40, easing: 'cubic-bezier(.5,0,.9,.6)' });
    }
    setTimeout(() => { old.remove(); s.remove(); }, 1300);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (cur) { breakOff(cur); cur = null; }
    thaw = l.isGap ? 1 : 0;
    grow = l.isChorus ? 3.2 : 1;
    if (l.isChorus) seed(18);
    if (l.isGap) return;
    await fontReady("'Archivo Black'");
    if (!alive()) return;
    const W = root.clientWidth * 0.86, H = root.clientHeight * 0.56;
    const { size } = fitRows(l.text, { family: "'Archivo Black'", weight: 400, maxWidth: W, maxHeight: H, maxSize: H * 0.4, lineHeight: 1.05 });
    const w = el('div', 'word', root, l.text);
    w.style.setProperty('--fs', size + 'px');
    anim(w, [{ opacity: 0, filter: 'blur(10px)', transform: 'scale(1.06)' }, { opacity: 1, filter: 'blur(0)', transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    cur = w;
    seed(6);
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { if (b.bar === 0 && cur) anim(cur, [{ filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], 260); },
    onTick({ dt, playing }) {
      t += dt;
      const { g, w, h } = frost;
      if (thaw) {
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 0.5)})`;
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
        return;
      }
      if (!playing) return;
      grow += (1 - grow) * Math.min(1, dt * 0.5);
      g.strokeStyle = 'rgba(235,248,255,.5)';
      g.lineWidth = 1;
      g.lineCap = 'round';
      const steps = Math.ceil(dt * 60 * grow);
      g.beginPath();
      for (let s = 0; s < steps; s++) {
        for (let i = tips.length - 1; i >= 0; i--) {
          const p = tips[i];
          const len = rand(2, 4);
          p.a += rand(-0.25, 0.25);
          const nx = p.x + Math.cos(p.a) * len, ny = p.y + Math.sin(p.a) * len;
          g.moveTo(p.x, p.y); g.lineTo(nx, ny);
          p.x = nx; p.y = ny; p.life -= len;
          if (p.gen < 4 && Math.random() < 0.05) tips.push({ x: p.x, y: p.y, a: p.a + (Math.random() < 0.5 ? 1 : -1) * rand(0.5, 1.1), life: p.life * 0.6, gen: p.gen + 1 });
          if (p.life <= 0 || nx < -5 || ny < -5 || nx > w + 5 || ny > h + 5) tips.splice(i, 1);
        }
        if (tips.length > 500) tips.length = 500;
      }
      g.stroke();
      if (tips.length < 8 && Math.random() < dt * 2) seed(3);
    },
    onTrack() { cur?.remove(); cur = null; frost.g.clearRect(0, 0, frost.w, frost.h); tips = []; seed(24); },
    destroy() { seq.cancel(); frost.destroy(); },
  };
}
