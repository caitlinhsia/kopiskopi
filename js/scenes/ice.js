// Frozen: words appear as clear ice on a cold window while frost feathers
// creep in from the edges and over the letters. When the next line comes,
// the old one cracks and breaks off in chunks. Chorus = a hard freeze,
// frost races in; gaps = the frost slowly thaws.
import { room, lyric, el, css, anim, rand, sequencer, fitRows, fontReady, canvas, clamp, svg } from './lib.js';

css('ice', `
.sc-ice { overflow: hidden; }
.sc-ice .night { position: absolute; inset: 0; background: radial-gradient(ellipse at 70% 110%, rgba(255,190,110,.35), transparent 40%), linear-gradient(#0a1830, #1d3b5e 60%, #3b5f80); }
.sc-ice .night::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 22%; background: linear-gradient(#cfe0ee, #9fb8cc); clip-path: polygon(0 40%, 18% 20%, 35% 38%, 55% 15%, 75% 34%, 100% 18%, 100% 100%, 0 100%); }
.sc-ice .night::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,255,255,.9) 1px, transparent 1.6px) 0 0 / 37px 41px, radial-gradient(circle, rgba(255,255,255,.6) 1px, transparent 1.6px) 13px 7px / 23px 29px; animation: kk-snow 14s linear infinite; }
@keyframes kk-snow { to { background-position: 0 410px, 13px 297px; } }
.sc-ice .pane { position: absolute; inset: 0; background: linear-gradient(130deg, rgba(255,255,255,.1), transparent 30%); }
.sc-ice canvas { position: absolute; inset: 0; }
.sc-ice .frame { position: absolute; inset: 0; pointer-events: none; z-index: 4; box-shadow: inset 0 0 0 clamp(14px, 3vmin, 34px) #f1ece2, inset 0 0 0 calc(clamp(14px, 3vmin, 34px) + 3px) #b9b0a0, inset 0 0 60px rgba(0,0,0,.4); }
.sc-ice .frame::before { content: none; position: absolute; left: 50%; top: 0; bottom: 0; width: clamp(8px, 1.6vmin, 18px); translate: -50% 0; background: linear-gradient(90deg, #d8d0c0, #f6f2ea 40%, #c9c0ae); box-shadow: 4px 0 10px rgba(0,0,0,.25); }
.sc-ice .frame::after { content: ''; position: absolute; top: 11%; left: 0; right: 0; height: clamp(8px, 1.6vmin, 18px); translate: 0 -50%; background: linear-gradient(#f6f2ea, #d0c7b6); box-shadow: 0 4px 10px rgba(0,0,0,.25); }
.sc-ice .word { position: absolute; left: 9%; right: 9%; top: 15%; bottom: 20%; z-index: 2; --ghost: 0; --gblur: 8px;
  color: rgba(220,244,255,.94);
  text-shadow: 0 0 .04em #fff, 0 .03em 0 rgba(255,255,255,.6), 0 -.02em 0 rgba(60,120,170,.6), 0 0 .3em rgba(140,210,255,.45); }
.sc-ice .word .piece { position: absolute; inset: 0; display: flex; flex-wrap: wrap; align-content: center; justify-content: center; text-align: center; }
.sc-ice .word .lw:not(.wait) { animation: kk-ice .5s ease-out; }
@keyframes kk-ice { from { opacity: 0; filter: blur(8px) brightness(2); transform: scale(1.1); } }
.sc-ice svg.crack { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 3; pointer-events: none; }
.sc-ice svg.crack path { fill: none; stroke: rgba(255,255,255,.9); stroke-width: 2; filter: drop-shadow(0 0 3px #bfe8ff); }
`);

export default function ice(root, ctx) {
  root.classList.add('sc-ice');
  el('div', 'night', root);
  el('div', 'pane', root);
  const frost = canvas(root);
  el('div', 'frame', root);
  const seq = sequencer();
  let lyr = null, said = -1, cur = null, tips = [], grow = 1, t = 0, thaw = 0;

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
      anim(pc, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(0,0) rotate(0)', offset: 0.25 }, { transform: `translate(${rand(-60, 60)}px, ${rand(50, 70)}vh) rotate(${rand(-40, 40)}deg)`, opacity: 0 }], { duration: 750, delay: i * 40, easing: 'cubic-bezier(.5,0,.9,.6)' });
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
    const w = el('div', 'word', root);
    lyr = lyric(w, l, { family: "'Archivo Black'", lineHeight: 1.05, maxSize: 200, gap: 0.26 });
    if (said >= 0) lyr.light(said);
    anim(w, [{ opacity: 0, filter: 'blur(10px)', transform: 'scale(1.06)' }, { opacity: 1, filter: 'blur(0)', transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    cur = w;
    seed(6);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; lyr = null; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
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
