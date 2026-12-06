// Embroidery: a wooden hoop of linen. A needle stitches each line row by
// row in satin stitch with a running-stitch outline; the old line's thread
// gets pulled out, leaving faint needle holes. Chorus = red thread and a
// little stitched flower; gaps = French-knot flowers dot the cloth.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp, svg, measure } from './lib.js';

css('embroidery', `
.sc-embroidery { background: radial-gradient(ellipse at 50% 40%, #6f8f7c, #3f5a4b 80%); display: grid; place-items: center; overflow: hidden; }
.sc-embroidery .hoop { position: relative; width: min(92vmin, 92vw); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(circle, #f3ead8 0 60%, #e8dcc2 70.4%, transparent 70.5%),
    repeating-linear-gradient(0deg, rgba(150,120,80,.08) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(150,120,80,.08) 0 1px, transparent 1px 3px);
  box-shadow: 0 0 0 1.8vmin #c58f55, 0 0 0 2.4vmin #9b6a37, 0 0 0 3vmin #c58f55, 0 2vmin 4vmin 2.4vmin rgba(0,0,0,.35); }
.sc-embroidery .hoop::before { content: ''; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 40% 30%, rgba(255,255,255,.35), transparent 60%), radial-gradient(circle, transparent 60%, rgba(120,90,50,.2)); pointer-events: none; }
.sc-embroidery .screw { position: absolute; left: 50%; top: -5.6vmin; width: 5vmin; height: 4.4vmin; translate: -50% 0; border-radius: .8vmin; background: linear-gradient(90deg, #8d939b, #eef1f4 45%, #9aa0a8); }
.sc-embroidery .work { position: absolute; inset: 14%; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: .1em; }
.sc-embroidery .row { position: relative; display: block; overflow: visible; }
.sc-embroidery .row text { font-family: 'Fredoka', sans-serif; font-weight: 700; }
.sc-embroidery .work.out { transition: opacity .9s; opacity: .07; }
.sc-embroidery .needle { position: absolute; left: 0; top: 0; z-index: 3; width: 0; height: 0; transition: opacity .3s; }
.sc-embroidery .needle::before { content: ''; position: absolute; left: -.3vmin; bottom: 0; width: .6vmin; height: 9vmin; border-radius: .3vmin .3vmin 50% 50%; transform: rotate(22deg); transform-origin: 50% 100%;
  background: linear-gradient(90deg, #8d939b, #f5f7f9 50%, #9aa0a8); }
.sc-embroidery .knot { position: absolute; width: 1.6vmin; height: 1.6vmin; border-radius: 50%; box-shadow: inset -.2vmin -.2vmin .3vmin rgba(0,0,0,.3); }
`);

const THREADS = ['#1f4f8f', '#2f6b3a', '#7a2f8f', '#c26a1a', '#1f6f73'];

export default function embroidery(root, ctx) {
  root.classList.add('sc-embroidery');
  const hoop = el('div', 'hoop', root);
  el('div', 'screw', hoop);
  const defs = svg('svg', { width: 0, height: 0, style: 'position:absolute' }, hoop);
  defs.innerHTML = THREADS.concat(['#c4161c']).map((c, i) => `<pattern id="emb-satin-${i}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="5" height="5" fill="${c}"/><rect width="1.4" height="5" fill="rgba(255,255,255,.22)"/><rect x="3.6" width=".8" height="5" fill="rgba(0,0,0,.18)"/></pattern>`).join('');
  const needle = el('div', 'needle', hoop);
  needle.style.opacity = 0;
  const seq = sequencer();
  let work = null;

  async function onLine(l) {
    const alive = seq.next();
    if (work) { const w = work; w.classList.add('out'); setTimeout(() => w.remove(), 1000); work = null; }
    if (l.isGap) {
      for (let i = 0; i < 12; i++) setTimeout(() => {
        if (!alive()) return;
        const k = el('div', 'knot', hoop);
        const a = rand(Math.PI * 2), r = rand(0.15, 0.6);
        Object.assign(k.style, { left: 50 + Math.cos(a) * r * 60 + '%', top: 50 + Math.sin(a) * r * 60 + '%', background: pick(['#e85a8b', '#f2c335', '#ffffff', '#8fc6ff']) });
        anim(k, [{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 260);
        setTimeout(() => k.remove(), 6000);
      }, i * 140);
      return;
    }
    await fontReady("'Fredoka'", 700);
    if (!alive()) return;
    const D = hoop.clientWidth * 0.66;
    const { size, rows, font } = fitRows(l.text, { family: "'Fredoka'", weight: 700, maxWidth: D * 0.95, maxHeight: D * 0.7, maxSize: D * 0.2, lineHeight: 1.15 });
    const ci = l.isChorus ? THREADS.length : Math.floor(Math.random() * THREADS.length);
    const col = l.isChorus ? '#c4161c' : THREADS[ci];
    work = el('div', 'work', hoop);
    const rowEls = rows.map((r) => {
      const w = measure(r, font) + size * 0.2, h = size * 1.15;
      const s = svg('svg', { class: 'row', width: w, height: h, viewBox: `0 0 ${w} ${h}` }, work);
      const tx = svg('text', { x: size * 0.1, y: size * 0.92, 'font-size': size, fill: `url(#emb-satin-${ci})`, stroke: col, 'stroke-width': Math.max(1.5, size * 0.03), 'stroke-dasharray': `${size * 0.08} ${size * 0.04}`, 'paint-order': 'stroke' }, s);
      tx.textContent = r;
      s.style.clipPath = 'inset(-10% 100% -10% 0)';
      return { s, w };
    });
    const total = rowEls.reduce((a, r) => a + r.w, 0);
    const span = clamp(l.duration * 0.6, 600, 3200);
    let t0 = 0;
    needle.style.opacity = 1;
    rowEls.forEach(({ s, w }) => {
      const d = (span * w) / total;
      anim(s, [{ clipPath: 'inset(-10% 100% -10% 0)' }, { clipPath: 'inset(-10% -2% -10% 0)' }], { duration: d, delay: t0, easing: 'steps(' + Math.max(6, Math.round(w / 12)) + ', end)' });
      setTimeout(() => {
        if (!alive()) return;
        const r = s.getBoundingClientRect(), hr = hoop.getBoundingClientRect();
        const x0 = r.left - hr.left, y = r.top - hr.top;
        needle.animate([...Array(9)].map((_, i) => ({ transform: `translate(${x0 + (w * i) / 8}px, ${y + (i % 2 ? r.height * 0.85 : r.height * 0.2)}px)` })), { duration: d, fill: 'forwards' });
      }, t0);
      t0 += d;
    });
    setTimeout(() => { if (alive()) needle.style.opacity = 0; }, t0 + 100);
    if (l.isChorus) setTimeout(() => {
      if (!alive() || !work) return;
      const f = svg('svg', { viewBox: '0 0 40 40', width: size * 0.9, height: size * 0.9 }, work);
      f.innerHTML = [0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="10" rx="6" ry="9" fill="url(#emb-satin-${THREADS.length})" transform="rotate(${a} 20 20)"/>`).join('') + '<circle cx="20" cy="20" r="5" fill="#f2c335"/>';
      anim(f, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 500, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    }, t0);
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { if (b.bar === 0) anim(hoop, [{ scale: 1 }, { scale: 1 + 0.006 * b.level }, { scale: 1 }], 260); },
    onTrack() { work?.remove(); work = null; },
    destroy() { seq.cancel(); },
  };
}
