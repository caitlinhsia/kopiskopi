// Message in a Bottle: open sea, the time of day picked per song (dusk, a
// bright afternoon or moonlight). Swell rolls toward you in perspective, the
// sun or moon lays a glittering path, gulls wheel past and a lighthouse
// stands on a far rock. Every line a new bottle bobs up somewhere different
// on the water: the cork pops, and the note inside unrolls next to it, each
// one its own paper (parchment, a notebook page, kraft, airmail) and its own
// hand. Then it rolls back up and the bottle drifts off on the tide.
// Chorus = a gold-edged note with a wax seal; gaps = a bottle floats past.
import { el, css, rand, pick, sequencer, canvas, fontReady, lyric, clamp, chance, useFonts } from './lib.js';

const PAPERS = [
  { cls: 'parch', fam: "'Homemade Apple', cursive", w: 400, ink: '#3b2614', lh: 1.5 },
  { cls: 'lined', fam: "'Reenie Beanie', cursive", w: 400, ink: '#1e2c6b', lh: 1.15 },
  { cls: 'kraft', fam: "'Special Elite', monospace", w: 400, ink: '#2a1a0c', lh: 1.25 },
  { cls: 'air', fam: "'La Belle Aurore', cursive", w: 400, ink: '#18245a', lh: 1.35 },
  { cls: 'parch', fam: "'Caveat', cursive", w: 600, ink: '#40220f', lh: 1.15 },
];

const SKIES = {
  dusk: { sky: ['#1b2350', '#5b3c70', '#d0705f', '#f6ad62'], sea: ['#2b2a4c', '#4a3550', '#1a1830'], sun: '255,196,120', sunY: 0.93, sunR: 0.07, glint: '255,200,140' },
  day: { sky: ['#3d7fc0', '#6fa6d8', '#b9d6ea', '#e7eef0'], sea: ['#2a6f8f', '#1f5878', '#123c56'], sun: '255,250,225', sunY: 0.35, sunR: 0.045, glint: '255,255,240' },
  night: { sky: ['#03050f', '#0a1230', '#18234a', '#2a3560'], sea: ['#0c1530', '#0a1128', '#050a1a'], sun: '225,232,255', sunY: 0.45, sunR: 0.035, glint: '200,215,255', moon: true },
};

css('bottle', `
.sc-bottle { background: #111; overflow: hidden; }
.sc-bottle canvas { position: absolute; inset: 0; }
.sc-bottle .float { position: absolute; left: 0; top: 0; width: var(--bs); height: calc(var(--bs) * 2.6); transform-origin: 50% 70%; will-change: transform; }
.sc-bottle .float svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 .4vmin .3vmin rgba(0,0,0,.35)); }
.sc-bottle .cork { transform-box: fill-box; transform-origin: 50% 100%; }
.sc-bottle .note { position: absolute; display: grid; grid-template-rows: auto 1fr auto; filter: drop-shadow(0 1.4vmin 1.6vmin rgba(0,0,0,.45)); will-change: transform, clip-path; }
.sc-bottle .note .roll { height: calc(var(--nh) * .07); border-radius: 50% / 50%; margin: 0 -2%; position: relative; z-index: 1; }
.sc-bottle .note .sheet { position: relative; padding: 5% 8%; display: flex; }
.sc-bottle .note .txt { flex: 1; --ghost: .14; --gblur: 0px; }
.sc-bottle .note .txt .lw:not(.wait) { animation: kk-ink .5s ease-out; }
@keyframes kk-ink { from { filter: blur(2px); opacity: .2; } to { filter: none; opacity: 1; } }
/* papers */
.sc-bottle .note.parch .sheet { background: radial-gradient(ellipse at 50% 40%, #f1dfb4, #e2c38a 70%, #b98a4e); box-shadow: inset 0 0 3vmin rgba(110,60,20,.55); }
.sc-bottle .note.parch .roll { background: linear-gradient(#a37843, #e6c993 40%, #b48650); }
.sc-bottle .note.lined .sheet { background: repeating-linear-gradient(transparent 0 calc(var(--lh) - 1px), rgba(70,110,200,.35) calc(var(--lh) - 1px) var(--lh)), linear-gradient(90deg, transparent 9%, rgba(220,60,60,.45) 9%, rgba(220,60,60,.45) calc(9% + 1.5px), transparent calc(9% + 1.5px)), #fbfaf4; background-position: 0 var(--lt), 0 0, 0 0; padding-left: 13%; }
.sc-bottle .note.lined .roll { background: linear-gradient(#cfcdc4, #fffef8 40%, #d8d5cb); }
.sc-bottle .note.kraft .sheet { background: radial-gradient(circle at 20% 30%, rgba(0,0,0,.06) 1px, transparent 2px) 0 0 / 7px 9px, linear-gradient(160deg, #c9a173, #b28a5c); box-shadow: inset 0 0 2vmin rgba(60,30,10,.4); }
.sc-bottle .note.kraft .roll { background: linear-gradient(#7e5b35, #c9a173 40%, #8d6740); }
.sc-bottle .note.air .sheet { background: #f7f5ef; box-shadow: inset 0 0 0 1.2vmin #f7f5ef, inset 0 0 0 2.2vmin transparent; border: 1.1vmin solid; border-image: repeating-linear-gradient(45deg, #c8323a 0 1.6vmin, #f7f5ef 1.6vmin 2.4vmin, #1f3f8f 2.4vmin 4vmin, #f7f5ef 4vmin 4.8vmin) 12; }
.sc-bottle .note.air .roll { background: linear-gradient(#cfccc3, #fffdf6 40%, #d6d3ca); }
.sc-bottle .note.gold .sheet { outline: .5vmin solid #c9a24a; outline-offset: -1.6vmin; }
.sc-bottle .seal { position: absolute; right: 6%; bottom: 8%; width: calc(var(--nh) * .2); aspect-ratio: 1; border-radius: 46% 54% 50% 50%; background: radial-gradient(circle at 38% 34%, #e04848, #9e1c1c 60%, #6d0f0f); box-shadow: 0 .3vmin .5vmin rgba(0,0,0,.4), inset 0 0 0 .7vmin rgba(255,255,255,.08); }
.sc-bottle .seal::after { content: ''; position: absolute; inset: 26%; border-radius: 50%; border: .35vmin solid rgba(255,190,190,.35); }
.sc-bottle .splash { position: absolute; width: 2px; height: 2px; border-radius: 50%; background: rgba(255,255,255,.85); pointer-events: none; }
`);

const BOTTLE = (glass) => `<svg viewBox="0 0 40 104">
  <path d="M15 2 h10 v4 h-10z" fill="#9a6b3e" class="cork"/>
  <path class="cork" d="M15.5 0 h9 a1 1 0 0 1 1 1 v6 h-11 v-6 a1 1 0 0 1 1-1z" fill="#b5834f"/>
  <path d="M14 7 h12 v18 c0 6 10 9 10 20 v52 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 v-52 c0 -11 10 -14 10 -20z" fill="${glass}" fill-opacity=".55" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
  <rect x="12" y="44" width="16" height="44" rx="4" fill="#ecdcb4" opacity=".85"/>
  <path d="M13 50 h14 M13 58 h14 M13 66 h14 M13 74 h14" stroke="rgba(120,80,40,.4)" stroke-width="1"/>
  <path d="M9 46 c-1 14 -1 30 0 44" stroke="rgba(255,255,255,.55)" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M17 9 v14" stroke="rgba(255,255,255,.4)" stroke-width="1.5"/>
</svg>`;

export default function bottle(root, ctx) {
  root.classList.add('sc-bottle');
  useFonts('Reenie+Beanie', 'La+Belle+Aurore');
  const sea = canvas(root);
  const layer = el('div', null, root);
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mode = pick(['dusk', 'dusk', 'day', 'night']);
  let S = SKIES[mode];
  let t = 0, floats = [], cur = null, said = -1, gulls = [], lastBox = null, beam = 0;

  const H0 = () => sea.h * 0.4; // horizon

  function makeFloat(x, y, glass) {
    const f = el('div', 'float', layer);
    f.innerHTML = BOTTLE(glass);
    const o = { el: f, x, y, ph: rand(6), drift: 0, alpha: 1, leaving: false, vx: 0, vy: 0, rot: rand(-20, 20) };
    floats.push(o);
    return o;
  }

  function slot() {
    const W = sea.w, H = sea.h, tall = W < H;
    const opts = tall
      ? [[0.08, 0.12, 0.84, 0.3], [0.08, 0.45, 0.84, 0.3], [0.08, 0.28, 0.84, 0.3]]
      : [[0.05, 0.08, 0.48, 0.44], [0.47, 0.08, 0.48, 0.44], [0.08, 0.44, 0.46, 0.42], [0.46, 0.44, 0.46, 0.42], [0.25, 0.22, 0.5, 0.44]];
    const ov = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    let ok = opts.filter((b) => !lastBox || ov(b, lastBox) < 0.05);
    if (!ok.length) ok = opts;
    lastBox = pick(ok);
    return lastBox;
  }

  function retire(c) {
    const { note, f } = c;
    note.animate([{ clipPath: 'inset(0 0 0 0)', opacity: 1 }, { clipPath: 'inset(50% 0 50% 0)', opacity: 0.6 }], { duration: 450, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).finished.then(() => note.remove(), () => note.remove());
    f.leaving = true; f.vx = (f.x < sea.w / 2 ? -1 : 1) * rand(40, 80); f.vy = rand(-6, 6);
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (cur) retire(cur);
    cur = null;
    if (l.isGap) {
      const y = rand(H0() + sea.h * 0.15, sea.h * 0.85);
      const f = makeFloat(-60, y, pick(['#3f8a58', '#4e7e9a']));
      f.leaving = true; f.vx = rand(50, 90);
      return;
    }
    const paper = l.isChorus ? { ...PAPERS[0], gold: true } : pick(PAPERS);
    await fontReady(paper.fam.split(',')[0], paper.w);
    if (!alive()) return;
    const W = sea.w, H = sea.h;
    const [sx, sy, sw, sh] = slot();
    const k = rand(0.8, 1);
    const nw = W * sw * k, nh = H * sh * k;
    const note = el('div', 'note ' + paper.cls + (paper.gold ? ' gold' : ''), layer);
    Object.assign(note.style, { left: W * sx + 'px', top: H * sy + 'px', width: nw + 'px', height: nh + 'px', '--nh': nh + 'px' });
    note.style.rotate = rand(-6, 6).toFixed(1) + 'deg';
    note.dataset.ph = rand(6);
    el('div', 'roll', note);
    const sheet = el('div', 'sheet', note);
    el('div', 'roll', note);
    const txt = el('div', 'txt', sheet);
    txt.style.color = paper.ink;
    if (paper.gold) el('div', 'seal', sheet);
    const lyr = lyric(txt, l, { family: paper.fam, weight: paper.w, lineHeight: paper.lh, maxSize: Math.min(110, nh * 0.32), gap: 0.24, fill: 0.92 });
    if (paper.cls === 'lined') { sheet.style.setProperty('--lh', lyr.size * paper.lh + 'px'); sheet.style.setProperty('--lt', (txt.offsetTop + (txt.clientHeight - txt.scrollHeight) / 2 + lyr.size * 0.2) + 'px'); }
    // the bottle comes up out of the water next to the note's lower corner
    const left = sx + sw / 2 < 0.5;
    const bx = clamp(left ? W * (sx + sw) + W * 0.02 : W * sx - W * 0.08, W * 0.02, W * 0.9);
    const by = clamp(H * (sy + sh) - H * 0.02, H0() + H * 0.12, H * 0.86);
    const f = makeFloat(bx, by, pick(['#3f8a58', '#4e7e9a', '#7a5a2e', '#2f6d6a']));
    f.el.animate([{ translate: '0 30px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' });
    splash(bx + bsize() * 0.5, by + bsize() * 2.1);
    // the cork flies out, the note unrolls from the middle
    const cork = f.el.querySelectorAll('.cork');
    cork.forEach((c) => c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${left ? -18 : 18}px, -40px) rotate(${left ? -220 : 220}deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${left ? -26 : 26}px, 30px) rotate(${left ? -300 : 300}deg)`, opacity: 0 }], { duration: 900, delay: 250, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }));
    note.animate([{ clipPath: 'inset(48% 0 48% 0)', transform: 'translateY(4%) scale(.96)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 620, delay: 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    cur = { note, lyr, f, line: l };
    if (said >= 0) lyr.light(said);
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }

  const bsize = () => Math.max(26, Math.min(sea.w, sea.h) * 0.065);

  function splash(x, y) {
    if (still) return;
    for (let i = 0; i < 14; i++) {
      const d = el('div', 'splash', layer);
      d.style.left = x + 'px'; d.style.top = y + 'px';
      const a = rand(-2.6, -0.5), v = rand(30, 70);
      d.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px, ${Math.sin(a) * v}px)`, opacity: 0.9, offset: 0.5 }, { transform: `translate(${Math.cos(a) * v * 1.4}px, ${Math.sin(a) * v * 0.2 + 20}px)`, opacity: 0 }], { duration: rand(500, 800), easing: 'ease-out' }).finished.then(() => d.remove(), () => d.remove());
    }
  }

  function drawSea(dt) {
    const { g, w, h } = sea;
    if (!w) return;
    const hz = H0();
    const sk = g.createLinearGradient(0, 0, 0, hz);
    S.sky.forEach((c, i) => sk.addColorStop(i / (S.sky.length - 1), c));
    g.fillStyle = sk; g.fillRect(0, 0, w, hz + 1);
    if (S.moon) for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + 0.4 * Math.sin(t + i)})`; g.fillRect((i * 137.5) % w, ((i * 71.3) % (hz * 0.9)), 1.2, 1.2); }
    // sun or moon
    const sx = w * 0.68, sy = hz * S.sunY, sr = Math.min(w, h) * S.sunR;
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, sr * 6);
    sg.addColorStop(0, `rgba(${S.sun},.55)`); sg.addColorStop(1, `rgba(${S.sun},0)`);
    g.fillStyle = sg; g.fillRect(sx - sr * 6, sy - sr * 6, sr * 12, sr * 12);
    g.fillStyle = `rgb(${S.sun})`; g.beginPath(); g.arc(sx, sy, sr, 0, 6.283); g.fill();
    if (S.moon) { g.fillStyle = 'rgba(150,160,190,.35)'; for (const [dx, dy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.15], [0.1, -0.35, 0.1]]) { g.beginPath(); g.arc(sx + dx * sr, sy + dy * sr, r * sr, 0, 6.283); g.fill(); } }
    // soft clouds
    g.fillStyle = mode === 'day' ? 'rgba(255,255,255,.55)' : mode === 'dusk' ? 'rgba(255,170,150,.28)' : 'rgba(120,130,170,.12)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * 0.27 + t * 0.004 * (i % 2 ? 1 : 0.6)) % 1.3 - 0.15) * w, cy = hz * (0.25 + (i % 3) * 0.18);
      for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(cx + k * w * 0.025, cy + Math.sin(k * 2) * 4, w * 0.04, hz * 0.04, 0, 0, 6.283); g.fill(); }
    }
    // the far rock and its lighthouse
    const lx = w * 0.14;
    g.fillStyle = mode === 'day' ? '#4b5a63' : '#120f1c';
    g.beginPath(); g.moveTo(lx - w * 0.07, hz + 1); g.quadraticCurveTo(lx - w * 0.03, hz - h * 0.025, lx, hz - h * 0.02); g.quadraticCurveTo(lx + w * 0.04, hz - h * 0.018, lx + w * 0.08, hz + 1); g.fill();
    const lh = h * 0.06, lw = Math.max(4, w * 0.008);
    g.fillStyle = mode === 'day' ? '#e9e4da' : '#1a1624'; g.fillRect(lx - lw / 2, hz - h * 0.02 - lh, lw, lh);
    g.fillStyle = mode === 'day' ? '#b8382e' : '#1a1624'; g.fillRect(lx - lw / 2, hz - h * 0.02 - lh * 0.6, lw, lh * 0.15);
    const lampY = hz - h * 0.02 - lh - 3;
    g.fillStyle = 'rgba(255,230,160,.95)'; g.beginPath(); g.arc(lx, lampY, lw * 0.6, 0, 6.283); g.fill();
    if (mode !== 'day') {
      beam += dt * 0.6;
      const a = Math.sin(beam), len = w * 0.5;
      g.save(); g.globalCompositeOperation = 'lighter';
      const bg = g.createLinearGradient(lx, lampY, lx + a * len, lampY);
      bg.addColorStop(0, 'rgba(255,235,180,.35)'); bg.addColorStop(1, 'rgba(255,235,180,0)');
      g.fillStyle = bg; g.beginPath(); g.moveTo(lx, lampY); g.lineTo(lx + a * len, lampY - h * 0.03); g.lineTo(lx + a * len, lampY + h * 0.02); g.fill();
      g.restore();
    }
    // the sea: darker toward you, with rows of swell that get bigger as they come
    const sg2 = g.createLinearGradient(0, hz, 0, h);
    S.sea.forEach((c, i) => sg2.addColorStop(i / (S.sea.length - 1), c));
    g.fillStyle = sg2; g.fillRect(0, hz, w, h - hz);
    const hzg = g.createLinearGradient(0, hz - 2, 0, hz + h * 0.04);
    hzg.addColorStop(0, `rgba(${S.sun},.35)`); hzg.addColorStop(1, `rgba(${S.sun},0)`);
    g.fillStyle = hzg; g.fillRect(0, hz - 2, w, h * 0.04);
    for (let i = 1; i < 34; i++) {
      const p = i / 34, y = hz + (h - hz) * Math.pow(p, 1.8) + Math.sin(t * 0.8 + i) * p * 3;
      const amp = 1 + p * 9, len = 0.004 + 0.02 * (1 - p);
      g.strokeStyle = `rgba(255,255,255,${0.03 + p * 0.08})`; g.lineWidth = 0.5 + p * 1.5;
      g.beginPath();
      for (let x = 0; x <= w; x += 8) { const yy = y + Math.sin(x * len + t * (0.6 + p) + i * 1.7) * amp; x ? g.lineTo(x, yy) : g.moveTo(x, yy); }
      g.stroke();
      g.strokeStyle = `rgba(0,0,0,${0.05 + p * 0.1})`;
      g.translate(0, amp * 0.8); g.stroke(); g.translate(0, -amp * 0.8);
    }
    // the glitter path under the sun/moon
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 160; i++) {
      const p = ((i * 0.618) % 1), y = hz + (h - hz) * Math.pow(p, 1.6);
      const spread = (0.02 + p * 0.22) * w;
      const x = sx + Math.sin(i * 12.9898) * spread;
      const a = Math.max(0, Math.sin(t * 3 + i * 1.3)) * (1 - p * 0.6);
      g.fillStyle = `rgba(${S.glint},${(a * 0.7).toFixed(3)})`;
      g.fillRect(x, y, 2 + p * 10, 1 + p * 1.5);
    }
    g.restore();
    // gulls: a few M shapes flapping across the sky
    if (chance(dt * 0.12) && gulls.length < 4) gulls.push({ x: -0.05, y: rand(0.08, 0.32), v: rand(0.03, 0.06), s: rand(0.6, 1.3), ph: rand(6) });
    g.strokeStyle = mode === 'day' ? 'rgba(30,40,50,.75)' : 'rgba(20,15,30,.85)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (const gu of gulls) {
      gu.x += gu.v * dt;
      const x = gu.x * w, y = gu.y * h + Math.sin(t * 0.7 + gu.ph) * 6, s = gu.s * Math.min(w, h) * 0.018, f = Math.sin(t * 7 + gu.ph) * 0.6;
      g.beginPath(); g.moveTo(x - s, y - s * f); g.quadraticCurveTo(x - s * 0.5, y - s * 0.6, x, y); g.quadraticCurveTo(x + s * 0.5, y - s * 0.6, x + s, y - s * f); g.stroke();
    }
    gulls = gulls.filter((gu) => gu.x < 1.1);
  }

  function moveFloats(dt) {
    const bs = bsize();
    layer.style.setProperty('--bs', bs + 'px');
    for (const f of floats) {
      if (f.leaving) { f.x += f.vx * dt; f.y += f.vy * dt; f.alpha -= dt * 0.15; }
      // bottles further away sit smaller
      const depth = clamp((f.y - H0()) / (sea.h - H0()), 0.1, 1);
      const bob = Math.sin(t * 1.6 + f.ph) * 4 * depth, roll = f.rot + Math.sin(t * 1.1 + f.ph) * 14;
      f.el.style.transform = `translate(${f.x}px, ${f.y + bob}px) scale(${0.5 + depth * 0.7}) rotate(${roll}deg)`;
      f.el.style.opacity = Math.max(0, f.alpha);
    }
    // the open note lifts and settles a little in the sea breeze
    if (cur?.note.isConnected) { const ph = +cur.note.dataset.ph; cur.note.style.translate = `${(Math.sin(t * 0.5 + ph) * 4).toFixed(1)}px ${(Math.sin(t * 0.8 + ph) * 5).toFixed(1)}px`; }
    floats = floats.filter((f) => { const keep = f.alpha > 0 && f.x > -200 && f.x < sea.w + 200; if (!keep) f.el.remove(); return keep; });
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; cur?.lyr.light(index); },
    onTick({ dt }) {
      if (!dt) return;
      t += still ? 0 : dt;
      drawSea(dt);
      moveFloats(dt);
    },
    onTrack() { mode = pick(['dusk', 'dusk', 'day', 'night']); S = SKIES[mode]; },
    onReset() { layer.textContent = ''; floats = []; cur = null; },
    destroy() { seq.cancel(); sea.destroy(); },
  };
}
