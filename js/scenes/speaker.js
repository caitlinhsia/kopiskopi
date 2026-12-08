// Subwoofer: a big speaker in a dark room, a glass of water on top. The
// cone pumps on every beat, throwing out pressure rings and kicking up
// dust, the water shivers, and each word thumps out of the cone as it's
// sung. Every line lands differently: a big centred block, a column off to
// one side, words flung out round the rim, or words flying straight out of
// the cone at you, each in its own heavy face. Chorus = the cabinet rattles
// and the ring light goes hot; gaps = just the bass.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, canvas, clamp, room, useFonts } from './lib.js';

css('speaker', `
.sc-speaker .kk-stage { perspective: 1200px; }
.sc-speaker .cab { position: relative; margin-top: calc(var(--cw) * .16); width: var(--cw); aspect-ratio: .86; border-radius: calc(var(--cw) * .025); transform-style: preserve-3d; transform: rotateY(var(--ry, 0deg)) rotateX(3deg);
  background: linear-gradient(90deg, rgba(0,0,0,.25), transparent 15%, transparent 85%, rgba(0,0,0,.35)), repeating-linear-gradient(88deg, #3a2516 0 9px, #33200f 9px 15px, #422a19 15px 26px);
  box-shadow: inset 0 2px 0 rgba(255,220,180,.15), inset 0 0 calc(var(--cw) * .04) rgba(0,0,0,.6), 0 calc(var(--cw) * .05) calc(var(--cw) * .08) rgba(0,0,0,.7); }
.sc-speaker .cab::after { content: ''; position: absolute; left: 3%; right: 3%; bottom: -2.4%; height: 2.4%; border-radius: 0 0 6px 6px; background: #120b06; }
.sc-speaker .unit { position: absolute; left: 50%; top: 56%; width: 84%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; }
.sc-speaker .surround { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 46% 42%, #3d3d3d 55%, #232323 64%, #4a4a4a 69%, #121212 72%);
  box-shadow: 0 0 0 calc(var(--cw) * .018) #0d0d0d, 0 0 0 calc(var(--cw) * .028) #454545, 0 calc(var(--cw) * .01) calc(var(--cw) * .04) calc(var(--cw) * .028) rgba(0,0,0,.6); }
.sc-speaker .ringlight { position: absolute; inset: calc(var(--cw) * -.03); border-radius: 50%; box-shadow: 0 0 0 calc(var(--cw) * .006) var(--rl, #3fb8ff), 0 0 calc(var(--cw) * .04) var(--rl, #3fb8ff); opacity: .5; }
.sc-speaker .cone { position: absolute; inset: 9%; border-radius: 50%; background: radial-gradient(circle at var(--hx, 42%) var(--hy, 38%), rgba(255,255,255,.12), transparent 45%), repeating-radial-gradient(circle, #252525 0 5px, #1b1b1b 5px 10px), #1b1b1b; box-shadow: inset 0 0 calc(var(--cw) * .08) rgba(0,0,0,.85); }
.sc-speaker .cap { position: absolute; inset: 34%; border-radius: 50%; background: radial-gradient(circle at var(--hx, 42%) var(--hy, 38%), #6a6a6a, #1c1c1c 70%); box-shadow: 0 calc(var(--cw) * .012) calc(var(--cw) * .025) rgba(0,0,0,.7); }
.sc-speaker .tweet { position: absolute; left: 50%; top: 8.5%; width: 17%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 42% 38%, #9a9a9a, #2a2a2a 45%, #111 70%); box-shadow: 0 0 0 calc(var(--cw) * .01) #0d0d0d, 0 0 0 calc(var(--cw) * .016) #3a3a3a; }
.sc-speaker .badge { position: absolute; right: 7%; top: 10%; font: 700 calc(var(--cw) * .022) / 1 'Inter Tight', sans-serif; letter-spacing: .3em; color: rgba(230,210,180,.55); }
.sc-speaker .wave { position: absolute; left: 50%; top: 50%; width: 100%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; border: 2px solid var(--rl, #3fb8ff); pointer-events: none; opacity: 0; }
.sc-speaker .glass { position: absolute; left: 12%; bottom: 100%; width: 11%; aspect-ratio: .62; transform: translateZ(1px); }
.sc-speaker .glass .g { position: absolute; inset: 0; border-radius: 0 0 14% 14%; background: linear-gradient(90deg, rgba(255,255,255,.22), rgba(255,255,255,.05) 30%, rgba(255,255,255,.03) 70%, rgba(255,255,255,.18)); box-shadow: inset 0 0 0 1.5px rgba(255,255,255,.28); overflow: hidden; }
.sc-speaker .glass .water { position: absolute; left: 0; right: 0; bottom: 0; height: 58%; background: linear-gradient(rgba(140,190,255,.35), rgba(80,130,220,.25)); }
.sc-speaker .glass .surf { position: absolute; left: -10%; right: -10%; top: -6%; height: 14%; border-radius: 50%; background: rgba(200,225,255,.45); }
.sc-speaker canvas { position: absolute; inset: 0; pointer-events: none; z-index: 2; }
.sc-speaker .words { position: absolute; z-index: 3; font: 400 var(--fs, 70px)/1.02 var(--ff, 'Bebas Neue'), sans-serif; color: #fff; letter-spacing: var(--ls, .02em); text-shadow: 0 .05em .08em rgba(0,0,0,.9), 0 0 .5em rgba(0,0,0,.8); }
.sc-speaker .words.block { left: 5%; right: 5%; top: 50%; translate: 0 -50%; text-align: center; }
.sc-speaker .words.side { top: 50%; translate: 0 -50%; text-align: left; }
.sc-speaker .words.free { inset: 0; }
.sc-speaker .words.free .w { position: absolute; translate: -50% -50%; white-space: nowrap; }
.sc-speaker .words .w { display: inline-block; opacity: 0; }
.sc-speaker .words .w.on { opacity: 1; }
.sc-speaker .words.chorus { color: #ffe14a; }
.sc-speaker .words .kw-shake.on, .sc-speaker .words .kw-fire.on { color: #ff6b3b; }
`);

const FONTS = [["'Bebas Neue'", 400, '.02em', true], ["'Anton'", 400, '.01em', true], ["'Archivo Black'", 400, '-.01em', true], ["'Bungee'", 400, '0', true]];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const INKS = ['#ffffff', '#fff1d6', '#9fe8ff', '#ff9ccf', '#d2ff8a', '#ffd36b', '#c9b8ff'];
const GLOWS = ['0 .05em .08em rgba(0,0,0,.9), 0 0 .5em rgba(0,0,0,.8)', '0 0 .25em currentColor, 0 .05em .1em rgba(0,0,0,.9)', '0 .08em 0 rgba(0,0,0,.85), 0 .16em .3em rgba(0,0,0,.6)'];

export default function speaker(root, ctx) {
  root.classList.add('sc-speaker');
  useFonts('Anton', 'Bungee');
  const { stage } = room(root, { wall: 'radial-gradient(ellipse at 50% 30%, #2b1d17, #0c0807 70%)', light: ['50%', '-15%'], lightColor: 'rgba(255, 190, 140, .22)', floor: 'linear-gradient(#21160f, #0a0604)', floorHeight: '24%', vignette: 0.7 });
  const cab = el('div', 'cab kk-obj', stage);
  el('div', 'tweet', cab);
  el('div', 'badge', cab, 'KOPI 18"');
  const unit = el('div', 'unit', cab);
  const ring = el('div', 'ringlight', unit);
  el('div', 'surround', unit);
  const cone = el('div', 'cone', unit);
  const cap = el('div', 'cap', cone);
  const glass = el('div', 'glass', cab);
  const gg = el('div', 'g', glass);
  const water = el('div', 'water', gg);
  const surf = el('div', 'surf', water);
  const dust = canvas(root);
  const seq = sequencer();
  let box = null, words = [], said = -1, kick = 0, pump = 0, parts = [], shake = 0, t = 0, slosh = 0, layout = 'block', origin = { x: 0, y: 0 }, drift = { ax: 0, ay: 0, ph: 0 };

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--cw', Math.round(Math.min(W * 0.8, H * 0.66 * 0.86)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function coneCentre() {
    const r = cone.getBoundingClientRect(), rr = root.getBoundingClientRect();
    return { x: r.left - rr.left + r.width / 2, y: r.top - rr.top + r.height / 2, r: r.width / 2 };
  }

  function punch(w) {
    if (!w || w.classList.contains('on')) return;
    w.classList.add('on');
    if (layout === 'fly' && w._to) {
      const { x, y } = w._to;
      anim(w, [{ left: origin.x + 'px', top: origin.y + 'px', transform: `scale(.15) rotate(${-w._rot * 3}deg)`, opacity: 0, filter: 'blur(4px)' }, { opacity: 1, offset: 0.25 }, { left: x + 'px', top: y + 'px', transform: `scale(1.12) rotate(${w._rot}deg)`, filter: 'blur(0)', offset: 0.75 }, { left: x + 'px', top: y + 'px', transform: `scale(1) rotate(${w._rot}deg)` }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
    } else if (layout === 'ring' && w._to) {
      const { x, y } = w._to;
      anim(w, [{ left: origin.x + 'px', top: origin.y + 'px', transform: 'scale(.4) rotate(0deg)', opacity: 0 }, { left: x + 'px', top: y + 'px', transform: `scale(1.15) rotate(${w._rot}deg)`, opacity: 1, offset: 0.7 }, { left: x + 'px', top: y + 'px', transform: `scale(1) rotate(${w._rot}deg)` }], { duration: 360, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
    } else {
      anim(w, [{ transform: 'scale(2.2)', opacity: 0, filter: 'blur(6px)' }, { transform: 'scale(.92)', opacity: 1, filter: 'blur(0)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
    pump = Math.max(pump, 0.7);
  }

  async function onLine(l) {
    const alive = seq.next();
    if (box) {
      // each line leaves its own way
      const b = box;
      const out = pick([
        [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.8)' }],
        [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-30%)', filter: 'blur(8px)' }],
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(40%) rotate(6deg)' }],
        [{ opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }, { opacity: 0, transform: 'scale(1.6)', filter: 'blur(10px)' }],
      ]);
      anim(b, out, { duration: 260, easing: 'ease-in', fill: 'forwards' }).finished.then(() => b.remove(), () => b.remove());
      box = null;
    }
    words = []; said = -1;
    root.style.setProperty('--rl', l.isChorus ? '#ff3b6b' : pick(['#3fb8ff', '#3fb8ff', '#8a6bff', '#3fffb0']));
    if (l.isGap) return;
    const [fam, wt, ls] = l.isChorus ? FONTS[0] : pick(FONTS);
    await useFonts('Anton', 'Bungee');
    await fontReady(fam, wt);
    if (!alive()) return;
    const RW = root.clientWidth, RH = root.clientHeight, tall = RW < RH;
    const text = l.text.toUpperCase();
    const list = text.split(/\s+/).filter(Boolean);
    layout = l.isChorus ? 'block' : pick(tall ? ['block', 'fly', 'ring', 'fly'] : ['block', 'side', 'fly', 'ring', 'fly', 'ring']);
    if (layout === 'ring' && list.length > 14) layout = 'fly';
    const cc = coneCentre();
    origin = { x: cc.x, y: cc.y };
    box = el('div', 'words ' + (layout === 'fly' || layout === 'ring' ? 'free' : layout) + (l.isChorus ? ' chorus' : ''), root);
    box.style.setProperty('--ff', fam);
    box.style.setProperty('--ls', ls);
    // this line's colour, glow, angle and drift
    if (!l.isChorus) box.style.color = pick(INKS);
    box.style.textShadow = pick(GLOWS);
    if (layout === 'block' || layout === 'side') box.style.rotate = (Math.random() < 0.35 ? 0 : rand(-5, 5)).toFixed(1) + 'deg';
    drift = still.matches ? { ax: 0, ay: 0, ph: 0 } : { ax: rand(4, 14), ay: rand(3, 10), ph: rand(6) };
    const kwOf = (i) => (l.kw?.[i] ? ` kw kw-${l.kw[i]}` : '');
    if (layout === 'block' || layout === 'side') {
      const left = Math.random() < 0.5;
      const W = layout === 'side' ? RW * 0.42 : RW * 0.9, H = RH * (layout === 'side' ? 0.74 : 0.66);
      if (layout === 'side') { box.style.left = left ? '5%' : 'auto'; box.style.right = left ? 'auto' : '5%'; box.style.width = W + 'px'; box.style.textAlign = left ? 'left' : 'right'; }
      const { size, rows } = fitRows(text, { family: fam, weight: wt, maxWidth: W, maxHeight: H, maxSize: H * (layout === 'side' ? 0.3 : 0.45), lineHeight: 1.02 });
      box.style.setProperty('--fs', size + 'px');
      let wi = 0;
      rows.forEach((r, ri) => { if (ri) el('br', '', box); r.split(' ').forEach((w, j) => { if (j) box.append(' '); words[wi] = el('span', 'w' + kwOf(wi), box, w); wi++; }); });
      let fs = size;
      for (let i = 0; i < 14 && (box.offsetHeight > H || box.scrollWidth > W + 2); i++) { fs *= 0.92; box.style.setProperty('--fs', fs + 'px'); }
    } else {
      // free layouts: each word gets its own spot and size
      const n = list.length;
      const base = clamp(Math.min(RW, RH) * (layout === 'ring' ? 0.11 : 0.1) * (6 / Math.max(4, n)) ** 0.4, 18, 130);
      list.forEach((w, i) => {
        const s = el('span', 'w' + kwOf(i), box, w);
        let x, y, fs = base * rand(0.8, 1.25);
        if (layout === 'ring') {
          // read left to right over the top of the rim
          // long lines split over two arcs: over the top, then along the bottom
          const top = n > 7 ? Math.ceil(n / 2) : n;
          const onTop = i < top, m = onTop ? top : n - top, j = onTop ? i : i - top;
          const span = Math.min(Math.PI * 1.3, m * Math.PI * 0.24);
          const a = onTop ? -span / 2 + (j / Math.max(1, m - 1)) * span : Math.PI + span / 2 - (j / Math.max(1, m - 1)) * span;
          const R = cc.r * (1.12 + (i % 2) * 0.1);
          x = cc.x + Math.cos(a - Math.PI / 2) * R * (tall ? 0.9 : 1.15); y = cc.y + Math.sin(a - Math.PI / 2) * R;
          s._rot = rand(-10, 10).toFixed(1);
        } else {
          // fly: words land in reading order on a loose grid over the whole room
          const cols = tall ? (n > 10 ? 3 : 2) : Math.min(5, Math.ceil(Math.sqrt(n * 1.6)));
          const rowsN = Math.ceil(n / cols);
          const cx = (i % cols + 0.5) / cols, cy = (Math.floor(i / cols) + 0.5) / rowsN;
          x = RW * (0.1 + cx * 0.8) + rand(-RW * 0.03, RW * 0.03); y = RH * (0.14 + cy * 0.68) + rand(-RH * 0.02, RH * 0.02);
          fs *= rowsN > 5 ? 0.62 : rowsN > 3 ? 0.8 : 1;
          s._rot = (Math.random() < 0.5 ? 0 : rand(-8, 8)).toFixed(1);
        }
        s.style.fontSize = fs + 'px';
        s.style.left = x + 'px'; s.style.top = y + 'px';
        s._to = { x, y };
        words[i] = s;
      });
      // keep everything on screen
      for (const s of words) {
        const r = s.getBoundingClientRect(), rr = root.getBoundingClientRect();
        let dx = 0;
        if (r.left < rr.left + 8) dx = rr.left + 8 - r.left;
        if (r.right > rr.right - 8) dx = rr.right - 8 - r.right;
        if (dx) { s._to.x += dx; s.style.left = s._to.x + 'px'; }
      }
    }
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) punch(words[i]);
    else words.forEach((w, i) => setTimeout(() => alive() && punch(w), i * clamp(l.duration / words.length * 0.5, 60, 260)));
    if (l.isChorus) shake = 1;
  }

  function pressure(strength) {
    if (still.matches) return;
    const w = el('div', 'wave', unit);
    anim(w, [{ transform: 'scale(.4)', opacity: 0.7 * strength }, { transform: `scale(${1.6 + strength * 0.8})`, opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => w.remove(), () => w.remove());
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) punch(words[i]); },
    onBeat(b) {
      kick = b.bar === 0 ? 1 : 0.65;
      pump = Math.max(pump, kick * b.level);
      slosh = Math.max(slosh, kick);
      pressure(kick * b.level);
      const cc = coneCentre();
      for (let i = 0; i < (b.bar === 0 ? 26 : 10); i++) {
        const a = rand(Math.PI * 2), r = cc.r * rand(0.3, 1);
        parts.push({ x: cc.x + Math.cos(a) * r, y: cc.y + Math.sin(a) * r, vx: Math.cos(a) * rand(20, 110), vy: Math.sin(a) * rand(20, 110) - 30, z: rand(1, 2.6), age: 0 });
      }
    },
    onTick({ dt }) {
      if (!dt) return; // paused: hold the frame
      t += dt;
      pump *= Math.pow(0.0005, dt);
      shake *= Math.pow(0.2, dt);
      slosh *= Math.pow(0.08, dt);
      if (!still.matches) root.style.setProperty('--ry', (Math.sin(t * 0.22) * 8).toFixed(2) + 'deg');
      cone.style.transform = `scale(${(1 + pump * 0.07).toFixed(4)})`;
      cap.style.transform = `scale(${(1 + pump * 0.12).toFixed(4)})`;
      // the highlight slides as the cone comes forward
      cone.style.setProperty('--hx', (42 - pump * 6).toFixed(1) + '%');
      cone.style.setProperty('--hy', (38 - pump * 8).toFixed(1) + '%');
      ring.style.opacity = (0.35 + pump * 0.6).toFixed(3);
      // the water shivers
      surf.style.transform = `scaleY(${(1 + Math.sin(t * 40) * slosh * 0.8).toFixed(3)}) translateY(${(Math.sin(t * 28) * slosh * 3).toFixed(2)}px)`;
      glass.style.translate = `${(Math.sin(t * 60) * slosh * 1.2).toFixed(2)}px 0`;
      const sx = (Math.random() - 0.5) * shake * 8, sy = (Math.random() - 0.5) * shake * 8;
      cab.style.translate = shake > 0.02 ? `${sx.toFixed(1)}px ${sy.toFixed(1)}px` : '';
      if (box) {
        box.style.scale = (1 + pump * 0.025).toFixed(4);
        box.style.transform = `translate(${(Math.sin(t * 0.5 + drift.ph) * drift.ax).toFixed(1)}px, ${(Math.cos(t * 0.4 + drift.ph) * drift.ay).toFixed(1)}px)`;
      }
      const { g, w, h } = dust;
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,236,210,.6)';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age > 1.3) { parts.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
        g.globalAlpha = 1 - p.age / 1.3;
        g.fillRect(p.x, p.y, p.z, p.z);
      }
      g.globalAlpha = 1;
    },
    onTrack() { box?.remove(); box = null; },
    destroy() { seq.cancel(); dust.destroy(); ro.disconnect(); },
  };
}
