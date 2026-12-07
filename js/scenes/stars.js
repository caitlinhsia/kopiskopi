// Constellations: a clear night over a hill, someone's telescope pointed
// up. Each word is drawn together out of the stars as it's sung: sparks
// fly in from across the sky and the word glows into place in a thin
// serif. The last line rises and fades into the Milky Way. Chorus = gold
// stars; gaps = a shooting star.
import { el, css, anim, rand, sequencer, canvas, fontReady, room, lyric } from './lib.js';

const FAM = "'Playfair Display', Georgia, serif";

css('stars', `
.sc-stars .sky { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 120%, #2b2f5e, #0e1030 45%, #05060f 80%); }
.sc-stars canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-stars .hill { position: absolute; left: -5%; right: -5%; bottom: -2%; height: 22%; }
.sc-stars .hill svg { width: 100%; height: 100%; display: block; }
.sc-stars .field { position: absolute; left: 8%; right: 8%; top: 12%; bottom: 28%; }
.sc-stars .txt { position: absolute; inset: 0; color: #f4f1ff; font-style: italic; text-shadow: 0 0 .08em #fff, 0 0 .35em rgba(170,180,255,.8); --ghost: 0; --gblur: 8px; }
.sc-stars .txt .lw:not(.wait) { animation: kk-star .7s cubic-bezier(.2,.8,.2,1); }
@keyframes kk-star { 0% { opacity: 0; filter: blur(10px); transform: scale(.8); } 40% { opacity: 1; filter: blur(2px) brightness(2); } 100% { filter: blur(0); transform: none; } }
.sc-stars .txt.chorus { color: #fff3d0; text-shadow: 0 0 .08em #fff, 0 0 .35em rgba(255,200,90,.85); }
.sc-stars .spark { position: absolute; left: 0; top: 0; width: 3px; height: 3px; border-radius: 50%; background: #fff; box-shadow: 0 0 6px 2px rgba(200,210,255,.9); pointer-events: none; }
.sc-stars .chorus-spark { background: #ffe7a8; box-shadow: 0 0 6px 2px rgba(255,200,90,.9); }
`);

export default function stars(root, ctx) {
  root.classList.add('sc-stars');
  const { stage } = room(root, { floor: false, light: ['50%', '110%'], lightColor: 'rgba(120, 130, 255, .14)', grain: 0.1, vignette: 0.5 });
  el('div', 'sky', stage);
  const cv = canvas(stage);
  const field = el('div', 'field', stage);
  const hill = el('div', 'hill', stage);
  hill.innerHTML = `<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><path d="M0 120 C 200 60, 380 70, 520 100 S 820 150, 1000 90 L1000 200 L0 200Z" fill="#05060c"/><g fill="#05060c"><path d="M770 92 l26 -44 l6 4 l-24 44z"/><path d="M786 92 l-10 34 h4 l10 -32 l10 32 h4 l-10 -34z"/></g></svg>`;
  const sparks = el('div', null, stage);
  const seq = sequencer();
  let txt = null, lyr = null, said = -1, line = null, t = 0, shoot = null;
  const dots = Array.from({ length: 260 }, () => ({ x: rand(), y: rand(0, 0.85), r: rand(0.3, 1.5), p: rand(6), s: rand(0.5, 2) }));

  function gather(i) {
    const s = lyr?.spans[i];
    if (!s) return;
    const r = s.getBoundingClientRect(), b = root.getBoundingClientRect();
    const cx = r.left - b.left, cy = r.top - b.top;
    for (let k = 0; k < 12; k++) {
      const sp = el('div', 'spark' + (line?.isChorus ? ' chorus-spark' : ''), sparks);
      const tx = cx + rand(r.width), ty = cy + rand(r.height * 0.2, r.height * 0.8);
      anim(sp, [{ transform: `translate(${rand(b.width)}px, ${rand(b.height * 0.7)}px)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: `translate(${tx}px, ${ty}px)`, opacity: 0 }], { duration: rand(380, 620), easing: 'cubic-bezier(.5,0,.2,1)' }).finished.then(() => sp.remove());
    }
  }

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    if (txt) {
      const old = txt;
      txt = null;
      anim(old, [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-30%) scale(.9)', filter: 'blur(8px)' }], { duration: 600, easing: 'ease-in' }).finished.then(() => old.remove());
    }
    if (l.isGap) { shoot = { x: rand(0.2, 0.6), y: rand(0.05, 0.25), a: 0 }; return; }
    txt = el('div', 'txt', field);
    await fontReady(FAM, 400);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, lineHeight: 1.12, maxSize: 150, gap: 0.26 });
    if (said >= 0) lyr.light(said);
  }

  function draw(dt) {
    const { g, w, h } = cv;
    if (!w) return;
    g.clearRect(0, 0, w, h);
    for (const d of dots) {
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * d.s + d.p));
      g.fillStyle = `rgba(230, 235, 255, ${a})`;
      g.beginPath(); g.arc(d.x * w, d.y * h, d.r, 0, 7); g.fill();
    }
    if (shoot) {
      shoot.a += dt * 1.4;
      const x = (shoot.x + shoot.a * 0.5) * w, y = (shoot.y + shoot.a * 0.25) * h;
      const gr = g.createLinearGradient(x, y, x - w * 0.12, y - h * 0.06);
      gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'transparent');
      g.strokeStyle = gr; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - w * 0.12, y - h * 0.06); g.stroke();
      if (shoot.a > 1.2) shoot = null;
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); gather(index); },
    onTick({ dt }) { t += dt; draw(dt); },
    onReset() { field.textContent = ''; txt = null; lyr = null; },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
