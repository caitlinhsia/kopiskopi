// Constellations: a long night sky that keeps turning past. The camera
// drifts across a deep field (three layers of stars at different depths, the
// Milky Way, a far town's glow on the hills), and each line is drawn up as
// a constellation somewhere new in the sky: bright stars light on each word
// and thin lines join them, then the lettering glows in beside the figure.
// The finished line stays fixed to its patch of sky and slides away with
// it. Chorus = gold stars and a meteor shower; gaps = a shooting star.
import { el, css, rand, pick, sequencer, canvas, fontReady, lyric, clamp, useFonts } from './lib.js';

const FACES = [
  { fam: "'Playfair Display', Georgia, serif", w: 400, italic: true },
  { fam: "'Cormorant Garamond', Georgia, serif", w: 500, italic: true },
  { fam: "'Cinzel', Georgia, serif", w: 500, italic: false, upper: true },
];
const GOLD = "'Cormorant Garamond', Georgia, serif";
// starlight isn't one colour: ice blue, warm white, a little rose, pale gold
const TINTS = [['#eef0ff', '150,170,255'], ['#fff6ea', '255,210,160'], ['#ffe9f1', '255,150,190'], ['#e6fbff', '130,220,255']];

css('stars', `
.sc-stars { background: #04050c; overflow: hidden; }
.sc-stars canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-stars .skyl { position: absolute; left: 0; top: 0; width: 0; height: 0; will-change: transform; }
.sc-stars .cons { position: absolute; color: #eef0ff; text-shadow: 0 0 .06em #fff, 0 0 .4em rgba(150,170,255,.55); --ghost: 0; --gblur: 10px; transition: opacity 1.4s ease; }
.sc-stars .cons.it { font-style: italic; }
.sc-stars .cons .lw:not(.wait) { animation: kk-star-in 1.1s cubic-bezier(.2,.8,.2,1); }
@keyframes kk-star-in { 0% { opacity: 0; filter: blur(12px); letter-spacing: .25em; } 45% { opacity: 1; filter: blur(2px) brightness(1.8); } 100% { filter: none; letter-spacing: normal; } }
.sc-stars .cons.chorus { color: #fff1cf; text-shadow: 0 0 .06em #fff, 0 0 .45em rgba(255,196,90,.7); }
.sc-stars .cons.gone { opacity: 0; }
.sc-stars .name { position: absolute; font: italic 400 max(11px, 1.3vmin) / 1 'Cormorant Garamond', Georgia, serif; letter-spacing: .3em; text-transform: uppercase; color: rgba(200,210,255,.55); white-space: nowrap; }
`);

// little made-up constellation names, written under each figure like a star chart
const NAMES = ['the Listener', 'the Open Window', 'the Late Bus', 'the Lantern', 'the Paper Boat', 'the Two Cups', 'the Kite', 'the Long Road', 'the Lighthouse', 'the Sleeping Cat', 'the Swing', 'the Key'];

export default function stars(root, ctx) {
  root.classList.add('sc-stars');
  useFonts('Cormorant+Garamond:ital,wght@1,400;1,500', 'Cinzel:wght@500');
  const sky = canvas(root);
  const skyl = el('div', 'skyl', root);
  const fg = canvas(root, 'ground');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the world: x grows to the right forever, y is 0..1 of the screen height
  let cam = { x: 0, y: 0 }, speed = 14, t = 0, kick = 0;
  let cur = null, said = -1, figures = [], shoot = [], shower = 0, lastSlot = -1;
  const TILE = 2400; // star layers repeat every TILE px of world
  const layer = (n, rMin, rMax, depth) => Array.from({ length: n }, () => ({ x: rand(TILE), y: rand(-0.1, 1), r: rand(rMin, rMax), p: rand(6), s: rand(0.4, 2.2), d: depth, tint: pick(['255,255,255', '210,220,255', '255,236,210', '190,205,255']) }));
  const far = layer(520, 0.25, 0.8, 0.25), mid = layer(240, 0.5, 1.2, 0.55), near = layer(70, 0.9, 1.9, 1);

  // the Milky Way: a soft band of noise painted once, scrolled slowly
  const milky = document.createElement('canvas');
  function paintMilky(h) {
    milky.width = TILE; milky.height = Math.max(200, Math.round(h));
    const g = milky.getContext('2d');
    g.clearRect(0, 0, TILE, milky.height);
    const band = (x) => milky.height * (0.25 + 0.18 * Math.sin((x / TILE) * Math.PI * 2) + 0.06 * Math.sin((x / TILE) * Math.PI * 6));
    for (let i = 0; i < 1400; i++) {
      const x = rand(TILE), y = band(x) + rand(-1, 1) * rand(0, milky.height * 0.14);
      const r = rand(20, 90);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const c = pick(['150,160,255', '200,180,255', '255,220,200', '170,200,255']);
      gr.addColorStop(0, `rgba(${c},${rand(0.02, 0.05)})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      // wrap around so the tile repeats without a seam
      if (x < 100) { g.save(); g.translate(TILE, 0); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
      if (x > TILE - 100) { g.save(); g.translate(-TILE, 0); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
    }
    // dark dust lanes through the middle of the band
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) {
      const x = rand(TILE), y = band(x) + rand(-1, 1) * milky.height * 0.025;
      const r = rand(6, 18);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(0,0,0,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 700; i++) {
      const x = rand(TILE), y = band(x) + rand(-1, 1) * rand(0, milky.height * 0.1);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = `rgba(255,255,255,${rand(0.2, 0.7)})`;
      g.fillRect(x, y, rand(0.6, 1.4), rand(0.6, 1.4));
    }
  }
  sky.onResize = () => paintMilky(sky.h);
  paintMilky(sky.h);

  // the hills: a far ridge with a town's lights, a near ridge with trees and
  // a person at a telescope. They scroll slower/faster than the sky.
  const ridge = (seed, amp, base) => (x) => base + amp * (Math.sin(x * 0.0021 + seed) * 0.5 + Math.sin(x * 0.0057 + seed * 2) * 0.3 + Math.sin(x * 0.013 + seed * 3) * 0.2);
  const farR = ridge(1.3, 0.05, 0.86), nearR = ridge(4.1, 0.06, 0.93);
  const town = Array.from({ length: 160 }, () => ({ x: rand(TILE * 2), dy: rand(0, 0.04), c: pick(['255,200,120', '255,170,90', '255,230,180', '180,210,255']), p: rand(6) }));
  const trees = Array.from({ length: 70 }, () => ({ x: rand(TILE * 2), h: rand(0.03, 0.08), w: rand(0.6, 1.3) }));

  // where the next figure goes, in screen space (the camera will carry it on)
  function slot(tall) {
    const S = tall
      ? [[0.08, 0.1, 0.84, 0.3], [0.08, 0.34, 0.84, 0.3], [0.1, 0.18, 0.8, 0.32]]
      : [[0.12, 0.08, 0.5, 0.42], [0.44, 0.1, 0.5, 0.42], [0.24, 0.3, 0.6, 0.36], [0.5, 0.36, 0.44, 0.34], [0.16, 0.4, 0.46, 0.32], [0.34, 0.06, 0.52, 0.34]];
    let i;
    do i = Math.floor(Math.random() * S.length); while (i === lastSlot && S.length > 1);
    lastSlot = i;
    return S[i];
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (cur) retire(cur);
    cur = null;
    if (l.isGap) { meteor(); return; }
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    const face = l.isChorus ? { fam: GOLD, w: 500, italic: true } : FACES[(l.index ?? 0) % FACES.length];
    const [sx, sy, sw, sh] = slot(tall);
    const box = el('div', 'cons' + (face.italic ? ' it' : ''), skyl);
    // world position = where it is on screen now + where the camera is
    const wx = cam.x + sx * W, wy = sy * H;
    const k = rand(0.75, 1.1), tint = pick(TINTS), glow = rand(0.3, 0.7);
    Object.assign(box.style, { left: wx + 'px', top: wy + 'px', width: sw * W + 'px', height: sh * H + 'px', '--ljust': pick(['flex-start', 'center', 'flex-end']), '--lalign': 'left', rotate: rand(-6, 6).toFixed(1) + 'deg', opacity: rand(0.82, 1).toFixed(2) });
    if (!l.isChorus) { box.style.color = tint[0]; box.style.textShadow = `0 0 .06em #fff, 0 0 .4em rgba(${tint[1]},${glow})`; }
    box.style.setProperty('--hero', l.isChorus ? '#ffd27a' : '#ffffff');
    await Promise.all([fontReady(face.fam, face.w)]);
    if (!alive()) { box.remove(); return; }
    const lyr = lyric(box, l, { family: face.fam, weight: face.w, lineHeight: 1.12, maxSize: (tall ? 64 : 96) * k, gap: 0.26, upper: face.upper, fill: 0.92 });
    if (face.upper) box.style.letterSpacing = '.08em';
    // each word gets 2-4 stars around it; lines join word to word
    const b0 = box.getBoundingClientRect();
    const nodes = lyr.spans.map((s) => {
      const r = s.getBoundingClientRect();
      const n = Math.max(2, Math.min(4, Math.round(s.textContent.length / 2)));
      return Array.from({ length: n }, (_, k) => ({
        x: wx + (r.left - b0.left) + r.width * (n === 1 ? 0.5 : k / (n - 1)) * rand(0.85, 1) + rand(-4, 4),
        y: wy + (r.top - b0.top) + r.height * (k % 2 ? rand(0.05, 0.25) : rand(0.75, 1.0)),
        r: rand(1.6, 3.2), on: 0,
      }));
    });
    const name = el('div', 'name', skyl, pick(NAMES));
    const last = lyr.spans[lyr.spans.length - 1]?.getBoundingClientRect();
    if (last) Object.assign(name.style, { left: wx + (last.right - b0.left) - name.offsetWidth + 'px', top: wy + (last.bottom - b0.top) + 8 + 'px' });
    name.style.opacity = 0;
    cur = { box, lyr, nodes, name, chorus: !!l.isChorus, born: t, alpha: 1, dying: false };
    figures.push(cur);
    if (l.isChorus) shower = 2.6;
    if (!l.wordTimes?.length) light(lyr.spans.length - 1);
  }

  function light(i) {
    if (!cur) return;
    cur.lyr.light(i);
    for (let k = 0; k <= i; k++) for (const n of cur.nodes[k] || []) n.on = Math.max(n.on, 0.001);
    if (i >= cur.nodes.length - 1) cur.name.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: 'forwards' });
  }

  function retire(f) {
    f.dying = true;
    f.box.classList.add('gone');
    f.name.style.transition = 'opacity 2s'; f.name.style.opacity = 0;
  }

  function meteor(gold) {
    const W = sky.w, H = sky.h;
    shoot.push({ x: rand(0.1, 0.8) * W, y: rand(0.02, 0.35) * H, vx: rand(0.5, 0.9) * W, vy: rand(0.18, 0.35) * H, a: 0, life: rand(0.7, 1.1), gold });
  }

  function drawStars(g, list, W, H) {
    for (const s of list) {
      const x = ((s.x - cam.x * s.d) % TILE + TILE) % TILE;
      for (let ox = x; ox < W; ox += TILE) {
        const y = s.y * H - cam.y * s.d;
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        g.fillStyle = `rgba(${s.tint},${(tw * (0.4 + s.d * 0.6)).toFixed(3)})`;
        g.beginPath(); g.arc(ox, y, s.r, 0, 6.283); g.fill();
        if (s.r > 1.5 && tw > 0.85) { // a soft cross on the brightest
          g.fillStyle = `rgba(${s.tint},.25)`;
          g.fillRect(ox - s.r * 3, y - 0.4, s.r * 6, 0.8); g.fillRect(ox - 0.4, y - s.r * 3, 0.8, s.r * 6);
        }
      }
    }
  }

  function draw(dt) {
    const { g, w: W, h: H } = sky;
    if (!W) return;
    // deep night: darker up top, a little bluer at the horizon
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#03040b'); bg.addColorStop(0.55, '#0a0d24'); bg.addColorStop(0.85, '#1b2148'); bg.addColorStop(1, '#2a2a4a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    // milky way (parallax 0.35)
    const mx = ((-cam.x * 0.35) % TILE + TILE) % TILE - TILE;
    g.globalAlpha = 0.9;
    for (let x = mx; x < W; x += TILE) g.drawImage(milky, x, -cam.y * 0.35, TILE, H);
    g.globalAlpha = 1;
    drawStars(g, far, W, H);
    drawStars(g, mid, W, H);
    drawStars(g, near, W, H);
    // the constellations, fixed to the sky (parallax 1)
    for (const f of figures) {
      if (f.dying) f.alpha = Math.max(0, f.alpha - dt / 1.4);
      const col = f.chorus ? '255,214,130' : '205,215,255';
      const all = f.nodes.flat().filter((n) => n.on > 0);
      for (const n of all) n.on = Math.min(1, n.on + dt * 2.2);
      g.lineWidth = 1;
      for (let k = 1; k < all.length; k++) {
        const a = all[k - 1], b = all[k];
        const p = b.on;
        g.strokeStyle = `rgba(${col},${(0.45 * f.alpha).toFixed(3)})`;
        g.beginPath(); g.moveTo(a.x - cam.x, a.y - cam.y); g.lineTo(a.x + (b.x - a.x) * p - cam.x, a.y + (b.y - a.y) * p - cam.y); g.stroke();
      }
      for (const n of all) {
        const x = n.x - cam.x, y = n.y - cam.y, r = n.r * (0.6 + 0.4 * n.on) * (1 + kick * 0.25);
        const gr = g.createRadialGradient(x, y, 0, x, y, r * 5);
        gr.addColorStop(0, `rgba(255,255,255,${f.alpha})`); gr.addColorStop(0.2, `rgba(${col},${0.8 * f.alpha})`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 5, 0, 6.283); g.fill();
      }
    }
    // remove figures that have scrolled off and faded
    figures = figures.filter((f) => {
      const gone = f.dying && (f.alpha <= 0 || f.nodes.flat().every((n) => n.x - cam.x < -200));
      if (gone) { f.box.remove(); f.name.remove(); }
      return !gone;
    });
    // shooting stars
    if (shower > 0) { shower -= dt; if (Math.random() < dt * 3) meteor(true); }
    else if (Math.random() < dt * 0.04) meteor();
    for (const s of shoot) {
      s.a += dt / s.life;
      const p = s.a, x = s.x + s.vx * p, y = s.y + s.vy * p;
      const tl = 0.18, tx = x - s.vx * tl, ty = y - s.vy * tl;
      const gr = g.createLinearGradient(x, y, tx, ty);
      const c = s.gold ? '255,220,150' : '255,255,255';
      const a = Math.sin(Math.min(1, p) * Math.PI);
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.strokeStyle = gr; g.lineWidth = 1.8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
    }
    shoot = shoot.filter((s) => s.a < 1);

    // the ground, on its own canvas so it sits over the words
    const f = fg.g;
    f.clearRect(0, 0, W, H);
    const glow = f.createLinearGradient(0, H * 0.7, 0, H);
    glow.addColorStop(0, 'rgba(255,170,100,0)'); glow.addColorStop(1, 'rgba(255,150,90,.18)');
    f.fillStyle = glow; f.fillRect(0, H * 0.7, W, H * 0.3);
    const step = 6;
    f.fillStyle = '#0a0b18';
    f.beginPath(); f.moveTo(0, H);
    for (let x = 0; x <= W + step; x += step) f.lineTo(x, farR(x + cam.x * 0.5) * H);
    f.lineTo(W, H); f.fill();
    for (const L of town) {
      const x = ((L.x - cam.x * 0.5) % (TILE * 2) + TILE * 2) % (TILE * 2);
      if (x > W) continue;
      const y = farR(x + cam.x * 0.5) * H + L.dy * H + 3;
      f.fillStyle = `rgba(${L.c},${0.5 + 0.4 * Math.sin(t * 0.7 + L.p)})`;
      f.fillRect(x, y, 1.6, 1.6);
    }
    f.fillStyle = '#040409';
    f.beginPath(); f.moveTo(0, H);
    for (let x = 0; x <= W + step; x += step) f.lineTo(x, nearR(x + cam.x) * H);
    f.lineTo(W, H); f.fill();
    for (const tr of trees) {
      const x = ((tr.x - cam.x) % (TILE * 2) + TILE * 2) % (TILE * 2);
      if (x > W + 30) continue;
      const base = nearR(x + cam.x) * H, th = tr.h * H, tw = th * 0.32 * tr.w;
      f.beginPath(); f.moveTo(x, base - th); f.lineTo(x + tw, base + 2); f.lineTo(x - tw, base + 2); f.fill();
    }
    // a person and a telescope, staying put in the corner
    const px = W * (W < H ? 0.78 : 0.84), py = nearR(px + cam.x) * H + 2, u = Math.max(0.8, H / 700);
    f.save(); f.translate(px, py); f.scale(u, u);
    f.fillRect(-3, -34, 6, 22); f.beginPath(); f.arc(0, -40, 5, 0, 6.283); f.fill();
    f.fillRect(-4, -14, 3, 14); f.fillRect(1, -14, 3, 14);
    f.save(); f.translate(14, -26); f.rotate(-0.75); f.fillRect(-2, -3, 26, 6); f.restore();
    f.fillRect(13, -26, 2, 26); f.fillRect(13, -2, 10, 2); f.fillRect(5, -2, 10, 2);
    f.restore();

    skyl.style.transform = `translate(${-cam.x}px, ${-cam.y}px)`;
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; light(index); },
    onBeat(b) { if (b.bar === 0) kick = 1; },
    onTick({ dt, beat }) {
      if (!dt) return;
      t += dt;
      kick *= Math.pow(0.05, dt);
      if (!still) {
        // drift on, but never carry the line being sung off the left edge
        let want = (cur?.chorus ? 26 : 14) + (beat?.energy || 0) * 10;
        if (cur?.box.isConnected) { const left = cur.box.offsetLeft - cam.x + (cur.lyr.spans[0]?.offsetLeft || 0); if (left < root.clientWidth * 0.05) want = 0; else if (left < root.clientWidth * 0.15) want *= 0.3; }
        speed += (want - speed) * Math.min(1, dt * 2);
        cam.x += speed * dt;
        cam.y = Math.sin(t * 0.05) * 18;
      }
      draw(dt);
    },
    onPause() {},
    onReset() { figures.forEach((f) => { f.box.remove(); f.name.remove(); }); figures = []; cur = null; },
    destroy() { seq.cancel(); sky.destroy(); fg.destroy(); },
  };
}
