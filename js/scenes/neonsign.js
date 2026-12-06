// Neon Sign: lines buzz on tube by tube over a rainy brick alley, some
// letters stuttering before they catch. The old sign doesn't vanish: its
// power cuts and the dead glass tubes stay. Chorus = hot pink with a
// neon heart; the glow breathes with the beat and reflects in the puddle.
import { el, css, anim, rand, pick, chance, sequencer, fitRows, fontReady, canvas, clamp } from './lib.js';

css('neonsign', `
.sc-neonsign { background-color: #15100f;
  background-image: linear-gradient(rgba(0,0,0,.35) 2px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,.35) 2px, transparent 2px);
  background-size: 100% 38px, 92px 38px; }
.sc-neonsign .dim { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 38%, rgba(20,10,30,.2), rgba(5,3,6,.92) 75%); }
.sc-neonsign .sign { position: absolute; left: 50%; top: 36%; translate: -50% -50%; width: 88%; text-align: center; }
.sc-neonsign .sign .w { display: inline-block; }
.sc-neonsign .sign .c { display: inline-block; font: 400 var(--fs, 80px)/1.2 var(--font); color: #3a2a2e;
  -webkit-text-stroke: 1px rgba(255,255,255,.08); transition: color .08s, text-shadow .08s; }
.sc-neonsign .sign .c.lit { color: #fff5fb; text-shadow: 0 0 calc(var(--fs) * .04) #fff, 0 0 calc(var(--fs) * .12 * var(--glow, 1)) var(--neon), 0 0 calc(var(--fs) * .32 * var(--glow, 1)) var(--neon), 0 0 calc(var(--fs) * .6 * var(--glow, 1)) var(--neon); }
.sc-neonsign .sign.dead .c { color: #2c2226; text-shadow: none; transition: color .5s, text-shadow .5s; }
.sc-neonsign .refl { position: absolute; left: 0; right: 0; top: 70%; bottom: 0; overflow: hidden; pointer-events: none;
  -webkit-mask: linear-gradient(rgba(0,0,0,.6), transparent 85%); mask: linear-gradient(rgba(0,0,0,.6), transparent 85%); }
.sc-neonsign .refl .sign { top: auto; bottom: 100%; translate: -50% 0; transform: scaleY(-1); transform-origin: 50% 100%; filter: blur(3px); }
.sc-neonsign .ground { position: absolute; left: 0; right: 0; top: 70%; bottom: 0; background: linear-gradient(#0d0a0b, #070506); opacity: .55; }
.sc-neonsign .heart { position: absolute; width: calc(var(--fs) * 1.1); aspect-ratio: 1; }
.sc-neonsign .heart path { fill: none; stroke: #ff3d8b; stroke-width: 3; stroke-linecap: round; filter: drop-shadow(0 0 6px #ff3d8b) drop-shadow(0 0 16px #ff3d8b); }
.sc-neonsign canvas.rain { position: absolute; inset: 0; pointer-events: none; }
.sc-neonsign .open { position: absolute; right: 6%; top: 8%; font: 400 clamp(18px, 3vw, 34px) 'Monoton', cursive; color: #49d8ff;
  text-shadow: 0 0 6px #49d8ff, 0 0 18px #49d8ff; opacity: .85; }
`);

const COLORS = ['#ff5ec4', '#49d8ff', '#ffb43d', '#8cff6e', '#b18cff', '#ff6b4a'];
const FONTS = ["'Pacifico'", "'Monoton'", "'Bebas Neue'"];

export default function neonsign(root, ctx) {
  root.classList.add('sc-neonsign');
  el('div', 'dim', root);
  const ground = el('div', 'ground', root);
  const refl = el('div', 'refl', root);
  const open = el('div', 'open', root, 'OPEN');
  const rain = canvas(root, 'rain');
  const seq = sequencer();
  const drops = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), v: rand(0.6, 1.2) }));
  let sign = null, mirror = null, glow = 1, kick = 0;

  function makeSign(parent, text, cls) {
    const s = el('div', 'sign ' + cls, parent);
    const chars = [];
    text.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return s.appendChild(document.createTextNode(' '));
      const w = el('span', 'w', s);
      for (const ch of part) chars.push(el('span', 'c', w, ch));
    });
    return { s, chars };
  }

  async function onLine(line) {
    const alive = seq.next();
    // power cut on the old sign: the tubes stay, dark
    if (sign) {
      const old = sign, oldM = mirror;
      old.s.classList.add('dead'); oldM?.s.classList.add('dead');
      anim(old.s, [{ opacity: 1 }, { opacity: 0.55 }], { duration: 300, delay: 200 });
      setTimeout(() => { old.s.remove(); oldM?.s.remove(); }, 700);
    }
    const chorus = line.isChorus;
    const font = chorus ? "'Pacifico'" : line.isGap ? "'Monoton'" : pick(FONTS);
    const text = line.isGap ? pick(['live music', 'open late', 'kopi', 'cold drinks']) : line.text;
    await fontReady(font);
    if (!alive()) return;
    const W = root.clientWidth * 0.84, H = root.clientHeight * 0.42;
    const { size } = fitRows(font === "'Bebas Neue'" ? text.toUpperCase() : text, { family: font, maxWidth: W, maxHeight: H, maxSize: H * 0.6, lineHeight: 1.2 });
    const col = chorus ? '#ff3d8b' : pick(COLORS);
    root.style.setProperty('--neon', col);
    const shown = font === "'Bebas Neue'" ? text.toUpperCase() : text;
    sign = makeSign(root, shown, 'live');
    mirror = makeSign(refl, shown, 'live');
    for (const sg of [sign, mirror]) { sg.s.style.setProperty('--fs', size + 'px'); sg.s.style.setProperty('--font', font); }
    root.insertBefore(sign.s, refl);

    // tubes buzz on, roughly in order, a few stutter
    const n = sign.chars.length;
    const span = clamp(line.duration * 0.45, 350, 1800);
    sign.chars.forEach((c, i) => {
      const m = mirror.chars[i];
      const t0 = (i / Math.max(1, n)) * span + rand(-60, 60);
      const stutter = chance(chorus ? 0.12 : 0.22);
      const on = (v) => { if (alive() && c.isConnected) { c.classList.toggle('lit', v); m.classList.toggle('lit', v); } };
      if (stutter) {
        setTimeout(() => on(true), t0);
        setTimeout(() => on(false), t0 + 60);
        setTimeout(() => on(true), t0 + 130);
        setTimeout(() => on(false), t0 + 170);
        setTimeout(() => on(true), t0 + rand(260, 520));
      } else setTimeout(() => on(true), Math.max(0, t0));
    });
    if (chorus) {
      setTimeout(() => {
        if (!alive() || !sign) return;
        const r = sign.s.getBoundingClientRect(), rr = root.getBoundingClientRect();
        const h = el('div', 'heart', sign.s);
        h.innerHTML = '<svg viewBox="0 0 40 40"><path d="M20 34 C 6 24 2 16 6 10 C 10 4 18 6 20 12 C 22 6 30 4 34 10 C 38 16 34 24 20 34 Z"/></svg>';
        Object.assign(h.style, { left: r.width - size * 0.4 + 'px', top: -size * 0.7 + 'px', position: 'absolute' });
        anim(h, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.2, offset: 0.2 }, { opacity: 1 }], 600);
        void rr;
      }, span);
    }
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt: dtS, beat, playing }) {
      const dt = dtS * 1000; // engine gives seconds
      kick *= Math.pow(0.03, dt / 1000);
      glow += ((0.85 + beat.energy * 0.3 + kick * 0.25 * beat.level) - glow) * Math.min(1, dt / 60);
      root.style.setProperty('--glow', glow.toFixed(3));
      open.style.opacity = chance(0.004) ? 0.2 : 0.85;
      const { g, w, h } = rain;
      g.clearRect(0, 0, w, h);
      g.strokeStyle = 'rgba(190,200,230,0.28)';
      g.lineWidth = 1;
      g.beginPath();
      for (const d of drops) {
        if (playing) { d.y += d.v * dt / 700; d.x -= dt / 9000; }
        if (d.y > 1) { d.y = -0.05; d.x = Math.random() * 1.1; }
        if (d.x < -0.05) d.x = 1.05;
        g.moveTo(d.x * w, d.y * h); g.lineTo(d.x * w - 3, d.y * h + 16);
      }
      g.stroke();
      void ground;
    },
    onTrack() { sign?.s.remove(); mirror?.s.remove(); sign = mirror = null; },
    destroy() { seq.cancel(); rain.destroy(); },
  };
}
