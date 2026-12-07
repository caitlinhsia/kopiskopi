// Graffiti Wall: lines get spray-painted onto brick: a can sweeps across
// leaving mist, then paint drips run down. Chorus = bubble letters with a
// fat outline and sparkles. The wall fills up; old tags get rolled over
// with a buff of wall paint.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, fitRows, fontReady, clamp, write } from './lib.js';

css('graffiti', `
.sc-graffiti { background-color: #7a3b2a;
  background-image:
    linear-gradient(rgba(0,0,0,.25) 2px, transparent 2px),
    linear-gradient(90deg, rgba(0,0,0,.25) 2px, transparent 2px),
    linear-gradient(90deg, rgba(0,0,0,.25) 2px, transparent 2px),
    radial-gradient(ellipse at 30% 20%, rgba(255,200,150,.25), transparent 60%),
    radial-gradient(rgba(0,0,0,.18) 1px, transparent 1.5px);
  background-size: 100% 44px, 120px 44px, 120px 44px, 100% 100%, 5px 5px;
  background-position: 0 0, 0 0, 60px 22px, 0 0, 0 0; }
.sc-graffiti .bricks2 { position: absolute; inset: 0; background-image: linear-gradient(90deg, rgba(0,0,0,.25) 2px, transparent 2px); background-size: 120px 88px; background-position: 60px 44px; mask: repeating-linear-gradient(transparent 0 44px, #000 44px 88px); }
.sc-graffiti .light { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% -10%, rgba(255,220,160,.35), transparent 60%), linear-gradient(transparent 60%, rgba(0,0,0,.45)); pointer-events: none; z-index: 5; animation: gf-flicker 9s infinite; filter: brightness(var(--glow, 1)); }
@keyframes gf-flicker { 0%, 89%, 93%, 100% { opacity: 1; } 90%, 92% { opacity: .55; } }
.sc-graffiti .tag { position: absolute; transform-origin: 50% 50%; }
.sc-graffiti .ink { font: 400 var(--fs, 60px)/1 var(--font); color: var(--col); text-align: center;
  text-shadow: 0 0 calc(var(--fs) * .06) var(--col), calc(var(--fs) * .04) calc(var(--fs) * .05) 0 rgba(0,0,0,.45); white-space: nowrap; }
.sc-graffiti .tag.bubble .ink { -webkit-text-stroke: calc(var(--fs) * .06) #111; paint-order: stroke fill;
  text-shadow: calc(var(--fs) * .07) calc(var(--fs) * .07) 0 #111, 0 0 calc(var(--fs) * .2) var(--col); }
.sc-graffiti .drip { position: absolute; width: var(--dw, 5px); border-radius: 0 0 4px 4px; background: var(--col); top: 70%; height: 0; opacity: .9; }
.sc-graffiti .drip::after { content: ''; position: absolute; bottom: -3px; left: -1px; right: -1px; height: 7px; border-radius: 50%; background: var(--col); }
.sc-graffiti .mist { position: absolute; width: 4px; height: 4px; border-radius: 50%; background: var(--col); filter: blur(1px); pointer-events: none; }
.sc-graffiti .can { position: absolute; width: 34px; height: 80px; z-index: 6; pointer-events: none; transform: rotate(18deg); transform-origin: 50% 0;
  background: linear-gradient(90deg, #666, #eee 40%, #888); border-radius: 6px 6px 4px 4px; }
.sc-graffiti .can::before { content: ''; position: absolute; left: 30%; top: -14px; width: 40%; height: 14px; background: #222; border-radius: 3px 3px 0 0; }
.sc-graffiti .can::after { content: ''; position: absolute; left: 0; right: 0; top: 30%; height: 30%; background: var(--col); }
.sc-graffiti .spark { position: absolute; font: 700 30px sans-serif; color: #fff; text-shadow: 0 0 10px #fff; pointer-events: none; }
.sc-graffiti .buff { position: absolute; background: #6e3324; box-shadow: 0 0 8px #6e3324; pointer-events: none; }
`);

const COLORS = ['#ff3d7f', '#2ee6d6', '#ffe14a', '#8cff3d', '#ff8c1a', '#b26bff', '#ffffff', '#3da5ff'];
const FONTS = ["'Permanent Marker'", "'Rock Salt'", "'Bangers'"];

export default function graffiti(root, ctx) {
  root.classList.add('sc-graffiti');
  el('div', 'bricks2', root);
  el('div', 'light', root);
  const can = el('div', 'can', root);
  can.style.opacity = 0;
  const seq = sequencer();
  const tags = [];

  function buff(tag) {
    const r = tag.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const b = el('div', 'buff', root);
    Object.assign(b.style, { left: r.left - rr.left - 10 + 'px', top: r.top - rr.top - 10 + 'px', width: r.width + 20 + 'px', height: r.height + 20 + 'px' });
    anim(b, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 600, easing: 'ease-in-out' }).finished.then(() => {
      tag.remove();
      out(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 3000, delay: 400 });
    });
  }

  async function onLine(line) {
    const alive = seq.next();
    tags.forEach((t, i) => { t.style.transition = 'opacity .6s, filter .6s'; t.style.filter = 'saturate(.55) brightness(.8)'; t.style.opacity = i === tags.length - 1 ? '.32' : '.2'; });
    if (tags.length > 5) buff(tags.shift());
    const bubble = line.isChorus;
    const font = bubble ? "'Bangers'" : pick(FONTS);
    const col = bubble ? pick(['#ff3d7f', '#ffe14a', '#2ee6d6']) : pick(COLORS);
    const text = line.isGap ? pick(['♛', '★', '☺', 'K!']) : line.text;
    await fontReady(font);
    if (!alive()) return;
    const W = root.clientWidth, H = root.clientHeight;
    const maxW = W * (W < H ? (bubble ? 0.9 : 0.86) : (bubble ? 0.85 : rand(0.5, 0.75)));
    const { size, rows } = fitRows(text, { family: font, maxWidth: maxW, maxHeight: H * (bubble ? 0.45 : 0.3), maxSize: H * (bubble ? 0.22 : 0.16), lineHeight: 1.05 });
    const tag = el('div', 'tag' + (bubble ? ' bubble' : ''), root);
    tag.style.setProperty('--fs', size + 'px');
    tag.style.setProperty('--font', font);
    tag.style.setProperty('--col', col);
    tag.style.width = maxW + 'px';
    const rot = bubble ? rand(-4, 4) : rand(-12, 10);
    const x = bubble ? (W - maxW) / 2 : rand(W * 0.04, W - maxW - W * 0.04);
    const y = bubble ? H * 0.3 : rand(H * 0.08, H * 0.62);
    Object.assign(tag.style, { left: x + 'px', top: y + 'px', transform: `rotate(${rot}deg)` });
    tags.push(tag);

    const dur = clamp(line.duration * 0.5, 500, 2400);
    const w = write(tag, text, { cls: 'ink', duration: dur, maxWidth: maxW, alive });
    w.rows.forEach((r) => (r.el.style.filter = 'blur(.4px)'));

    // the can sweeps along with the reveal, spitting mist
    can.style.setProperty('--col', col);
    can.style.opacity = 1;
    const rowH = size * 1.05;
    const per = dur / rows.length;
    for (let i = 0; i < rows.length; i++) {
      const y0 = y + rowH * (i + 0.2);
      anim(can, [{ left: x + 'px', top: y0 + 'px' }, { left: x + maxW + 'px', top: y0 - rot * 3 + 'px' }], { duration: per, delay: per * i, easing: 'linear' });
    }
    const t0 = performance.now();
    const mistTimer = setInterval(() => {
      if (!alive() || performance.now() - t0 > dur) { clearInterval(mistTimer); can.style.opacity = 0; return; }
      const cr = can.getBoundingClientRect(), rr = root.getBoundingClientRect();
      for (let k = 0; k < 4; k++) {
        const m = el('div', 'mist', root);
        m.style.setProperty('--col', col);
        Object.assign(m.style, { left: cr.left - rr.left + rand(-20, 30) + 'px', top: cr.top - rr.top + rand(10, 60) + 'px', opacity: rand(0.2, 0.6) });
        out(m, [{ opacity: m.style.opacity }, { opacity: 0 }], { duration: rand(600, 1500) });
      }
    }, 40);

    // drips
    await sleep(dur * 0.6);
    if (!alive() && !tag.isConnected) return;
    const nd = bubble ? 7 : randInt(2, 5);
    for (let i = 0; i < nd; i++) {
      const d = el('div', 'drip', tag);
      d.style.left = rand(5, 95) + '%';
      d.style.top = rand(40, 85) + '%';
      d.style.setProperty('--dw', rand(3, 7) + 'px');
      anim(d, [{ height: '0px' }, { height: rand(20, size * 1.4) + 'px' }], { duration: rand(1500, 5000), delay: rand(0, 800), easing: 'cubic-bezier(.2,.6,.4,1)' });
    }
    if (bubble) {
      for (let i = 0; i < 5; i++) {
        const sp = el('div', 'spark', tag, '✦');
        Object.assign(sp.style, { left: rand(-5, 100) + '%', top: rand(-20, 100) + '%' });
        anim(sp, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.3) rotate(90deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0) rotate(180deg)', opacity: 0 }], { duration: 900, delay: i * 180, iterations: 2 });
      }
    }
  }
  const randInt = (a, b) => Math.floor(rand(a, b + 1));

  return {
    meta: 'light',
    onTick({ beat }) { root.style.setProperty('--glow', (0.75 + beat.energy * 0.35).toFixed(3)); },
    onTrack() { tags.splice(0).forEach((t) => t.remove()); },
    onLine,
    destroy() { seq.cancel(); },
  };
}
