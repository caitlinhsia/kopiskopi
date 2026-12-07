// Kopi Steam: a cup of kopi on a marble kopitiam table, early morning light
// through the shutters. Each word rises out of the cup in the steam as it's
// sung and settles into the line above it; the old line drifts off and
// dissolves. Chorus = a fresh pour, thicker steam; gaps = the spoon stirs.
import { el, css, anim, rand, sequencer, canvas, fontReady, room, lyric } from './lib.js';

const FAM = "'Caveat', cursive";

css('steam', `
.sc-steam .wall { position: absolute; inset: 0 0 34% 0; background: linear-gradient(#4a3a2e, #6b5240); }
.sc-steam .wall::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0,0,0,.14) 0 2px, transparent 2px 22px); }
.sc-steam .tiles { position: absolute; left: 0; right: 0; bottom: 34%; height: 9%; background: linear-gradient(90deg, #1f7a68 0 50%, #e9e2d0 50%) 0 0 / 6vmin 50%, linear-gradient(90deg, #e9e2d0 0 50%, #1f7a68 50%) 0 100% / 6vmin 50%; background-repeat: repeat-x; opacity: .9; }
.sc-steam .table { position: absolute; left: -10%; right: -10%; bottom: -8%; height: 44%; transform: perspective(800px) rotateX(38deg); transform-origin: bottom;
  background: radial-gradient(ellipse at 30% 30%, rgba(255,255,255,.5), transparent 50%), linear-gradient(115deg, transparent 40%, rgba(120,120,130,.25) 41%, transparent 43%, transparent 70%, rgba(120,120,130,.18) 71%, transparent 72%), linear-gradient(#f4f2ee, #d9d6d0); box-shadow: inset 0 18px 30px rgba(0,0,0,.15); }
.sc-steam .cup { position: absolute; left: 50%; bottom: 7%; width: var(--cw); aspect-ratio: 1.5; translate: -50% 0; }
.sc-steam .saucer { position: absolute; left: -24%; right: -24%; bottom: -6%; height: 34%; border-radius: 50%; background: radial-gradient(ellipse at 50% 35%, #fff, #e6e1d6 60%, #c9c2b3); box-shadow: 0 calc(var(--cw) * .05) calc(var(--cw) * .07) rgba(0,0,0,.25); }
.sc-steam .bowl { position: absolute; left: 0; right: 0; top: 14%; bottom: 8%; border-radius: 8% 8% 46% 46% / 10% 10% 70% 70%; background: linear-gradient(90deg, #d7d1c4, #fff 35%, #f1ece2 65%, #c9c2b3);
  box-shadow: inset 0 -10px 18px rgba(0,0,0,.08); overflow: hidden; }
.sc-steam .bowl::after { content: ''; position: absolute; left: 0; right: 0; top: 28%; height: 9%; background: #1f7a68; }
.sc-steam .rim { position: absolute; left: 0; right: 0; top: 4%; height: 22%; border-radius: 50%; background: radial-gradient(ellipse at 50% 50%, #5b3016 55%, #3a1d0b 70%, #f6f2ea 72%, #ddd6c8); }
.sc-steam .handle { position: absolute; right: -16%; top: 28%; width: 26%; height: 42%; border: calc(var(--cw) * .05) solid #ece6da; border-left: 0; border-radius: 0 50% 50% 0; }
.sc-steam canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sc-steam .field { position: absolute; left: 7%; right: 7%; top: 8%; bottom: 46%; }
.sc-steam .txt { position: absolute; inset: 0; color: #fff; text-shadow: 0 0 .1em rgba(255,255,255,.9), 0 .04em .2em rgba(80,40,10,.35); --ghost: 0; --gblur: 10px; --gy: 1.2em; }
.sc-steam .txt .lw { transition: opacity .5s ease-out, filter .6s ease-out, transform .7s cubic-bezier(.2,.8,.2,1); }
.sc-steam .txt.chorus { color: #fff8ec; }
`);

export default function steam(root, ctx) {
  root.classList.add('sc-steam');
  const { stage } = room(root, { wall: '#2a1d14', floor: false, light: ['20%', '-10%'], lightColor: 'rgba(255, 236, 200, .5)', grain: 0.1, vignette: 0.4 });
  el('div', 'wall', stage);
  el('div', 'tiles', stage);
  el('div', 'table', stage);
  const cup = el('div', 'cup', stage);
  el('div', 'saucer', cup);
  el('div', 'handle', cup);
  el('div', 'bowl', cup);
  el('div', 'rim', cup);
  const cv = canvas(stage);
  const field = el('div', 'field', stage);
  const seq = sequencer();
  let txt = null, lyr = null, said = -1, thick = 1, t = 0;
  const puffs = [];

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--cw', Math.round(Math.min(W * 0.3, H * 0.26)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    if (txt) {
      const old = txt;
      txt = null;
      anim(old, [{ opacity: 1, filter: 'blur(0)', transform: 'none' }, { opacity: 0, filter: 'blur(12px)', transform: 'translateY(-18%) scale(1.06)' }], { duration: 1200, easing: 'ease-out' }).finished.then(() => old.remove());
    }
    thick = l.isChorus ? 2.2 : l.isGap ? 0.6 : 1;
    if (l.isGap) return;
    txt = el('div', 'txt', field);
    await fontReady(FAM, 700);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 700, lineHeight: 1.02, maxSize: 160, gap: 0.24 });
    if (said >= 0) lyr.light(said);
  }

  function draw(dt) {
    const { g, w, h } = cv;
    if (!w) return;
    const cw = parseFloat(getComputedStyle(root).getPropertyValue('--cw')) || 200;
    const cx = w / 2, cy = h * 0.93 - cw / 1.5 * 0.86;
    if (Math.random() < dt * 14 * thick) puffs.push({ x: cx + rand(-cw * 0.3, cw * 0.3), y: cy, r: rand(cw * 0.08, cw * 0.16), life: 0, v: rand(30, 60), s: rand(6) });
    g.clearRect(0, 0, w, h);
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt;
      p.y -= p.v * dt;
      p.x += Math.sin(t * 1.2 + p.s) * 12 * dt;
      p.r += dt * 14;
      const a = Math.max(0, Math.min(1, p.life * 2) * (1 - p.life / 3.2)) * 0.16;
      if (a <= 0 && p.life > 1) { puffs.splice(i, 1); continue; }
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onTick({ dt }) { t += dt; draw(dt); },
    onReset() { field.textContent = ''; txt = null; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); },
  };
}
