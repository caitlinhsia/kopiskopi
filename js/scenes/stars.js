// Winter Sky: a long winter night over a frozen lake, and the sky keeps
// turning past. The camera drifts across a deep field (three layers of stars,
// the Milky Way, the northern lights rippling low over the pines), and each
// line is drawn up as a constellation somewhere new: bright stars light on
// each word, thin lines join them, the lettering glows in beside the figure,
// and the finished figure slides away with its patch of sky. Now and then a
// line frosts onto the lake ice instead, and cracks apart when the next one
// comes. Snow falls over everything. Chorus = the aurora flares, gold stars
// and a meteor shower; gaps = a shooting star.
import { el, css, anim, rand, pick, chance, sequencer, canvas, fontReady, lyric, clamp, useFonts } from './lib.js';

const FACES = [
  { fam: "'Playfair Display', Georgia, serif", w: 400, italic: true },
  { fam: "'Cormorant Garamond', Georgia, serif", w: 500, italic: true },
  { fam: "'Cinzel', Georgia, serif", w: 500, italic: false, upper: true },
];
// faces for lines frosted into the ice
const ICE_FACES = [
  { fam: "'Cinzel', serif", w: 700, lh: 1.05, up: false },
  { fam: "'Josefin Sans', sans-serif", w: 300, lh: 1.05, up: true },
  { fam: "'Playfair Display', serif", w: 800, lh: 1.0, up: false },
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
.sc-stars .etched { position: absolute; left: 7%; right: 7%; transform: perspective(60vh) rotateX(40deg); transform-origin: 50% 100%; pointer-events: none; }
.sc-stars .frost { position: absolute; inset: 0; --ghost: .08; --gblur: 2px; color: rgba(225,242,255,.94);
  text-shadow: 0 -.03em 0 rgba(0,15,35,.75), 0 .03em 0 rgba(255,255,255,.55), 0 0 .3em rgba(160,215,255,.45); }
.sc-stars .frost .lw:not(.wait) { animation: kk-frost-in .9s cubic-bezier(.2,.7,.2,1); }
@keyframes kk-frost-in { from { opacity: 0; filter: blur(8px) brightness(2.2); letter-spacing: .15em; } 50% { filter: blur(1px) brightness(1.4); } }
.sc-stars .frost .lw.kw:not(.wait) { color: #fff; text-shadow: 0 0 .1em #fff, 0 0 .6em rgba(160,225,255,.95); }
.sc-stars .crack { position: absolute; pointer-events: none; overflow: visible; }
.sc-stars .crack path { fill: none; stroke: rgba(235,248,255,.95); stroke-width: 2; stroke-linecap: round; filter: drop-shadow(0 0 3px rgba(170,220,255,.9)); }
.sc-stars .name { position: absolute; font: italic 400 max(11px, 1.3vmin) / 1 'Cormorant Garamond', Georgia, serif; letter-spacing: .3em; text-transform: uppercase; color: rgba(200,210,255,.55); white-space: nowrap; }
`);

// little made-up constellation names, written under each figure like a star chart
const NAMES = ['the Listener', 'the Open Window', 'the Late Bus', 'the Lantern', 'the Paper Boat', 'the Two Cups', 'the Kite', 'the Long Road', 'the Lighthouse', 'the Sleeping Cat', 'the Swing', 'the Key'];

export default function stars(root, ctx) {
  root.classList.add('sc-stars');
  useFonts('Cormorant+Garamond:ital,wght@1,400;1,500', 'Cinzel:wght@500;700', 'Josefin+Sans:wght@300');
  const sky = canvas(root);
  const skyl = el('div', 'skyl', root);
  const fg = canvas(root, 'ground');
  const etched = el('div', 'etched', root);
  const snow = canvas(root, 'snow');
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the world: x grows to the right forever, y is 0..1 of the screen height
  let cam = { x: 0, y: 0 }, speed = 14, t = 0, kick = 0;
  let cur = null, said = -1, figures = [], shoot = [], shower = 0, lastSlot = -1, side = 0;
  let frost = null, iceFace = 0, sinceIce = 0, glow = 0.55, glowT = 0.55;
  const HZ = () => (root.clientWidth < root.clientHeight ? 0.68 : 0.66); // the shoreline, as a share of height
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

  // two rows of snowy pines along the far shore, at different depths
  const pine = (n, hMin, hMax) => Array.from({ length: n }, (_, i) => ({ x: (i + rand(0.8)) * (TILE * 2 / n), h: rand(hMin, hMax), w: rand(0.3, 0.42), tiers: 5 + Math.floor(rand(3)) }));
  const farPines = pine(90, 0.035, 0.07), nearPines = pine(46, 0.06, 0.13).filter(() => chance(0.75));

  // the northern lights, drawn small and stretched up so they come out soft
  const aur = document.createElement('canvas'), ag = aur.getContext('2d');
  const AS = 0.25;
  function drawAurora() {
    const w = Math.max(40, Math.round(sky.w * AS)), h = Math.max(30, Math.round(sky.h * AS));
    if (aur.width !== w || aur.height !== h) { aur.width = w; aur.height = h; }
    ag.clearRect(0, 0, w, h);
    ag.globalCompositeOperation = 'lighter';
    const step = Math.max(1.5, w / 120);
    for (let x = 0; x < w; x += step) {
      const X = x / AS + cam.x * 0.15;
      const base = h * 0.5 + Math.sin(X * 0.004 + t * 0.18) * h * 0.08 + Math.sin(X * 0.011 - t * 0.27) * h * 0.035;
      const k = Math.max(0, Math.sin(X * 0.0055 + t * 0.35) * 0.5 + 0.5) ** 2 * glow;
      if (k < 0.02) continue;
      const tall = h * (0.24 + 0.12 * Math.sin(X * 0.008 + t * 0.4));
      const gr = ag.createLinearGradient(0, base - tall, 0, base + h * 0.04);
      gr.addColorStop(0, 'rgba(150,80,255,0)');
      gr.addColorStop(0.55, `rgba(120,120,255,${0.16 * k})`);
      gr.addColorStop(0.88, `rgba(90,255,170,${0.5 * k})`);
      gr.addColorStop(1, 'rgba(90,255,170,0)');
      ag.fillStyle = gr;
      ag.fillRect(x, base - tall, step * 1.4, tall + h * 0.04);
    }
    ag.globalCompositeOperation = 'source-over';
  }

  // falling snow at every depth
  let flakes = [];
  const flake = (any) => { const z = Math.random() ** 2; return { x: rand(snow.w), y: any ? rand(snow.h) : -10, z, r: 0.6 + z * 3 + (Math.random() < 0.03 ? 5 : 0), v: 16 + z * 64, ph: rand(6.28) }; };
  snow.onResize = () => { flakes = Array.from({ length: Math.round(snow.w * snow.h / 5200) }, () => flake(true)); };
  snow.onResize();

  // where the next figure goes, in screen space (the camera will carry it on)
  function slot(tall) {
    // two families that never overlap: top/bottom of the sky on phones,
    // left/right on wide screens; lines alternate between them
    side ^= 1;
    const S = tall
      ? (side ? [[0.07, 0.06, 0.86, 0.26], [0.1, 0.08, 0.8, 0.24]] : [[0.07, 0.36, 0.86, 0.22], [0.1, 0.38, 0.8, 0.2]])
      : (side ? [[0.06, 0.08, 0.46, 0.36], [0.08, 0.24, 0.44, 0.32], [0.1, 0.06, 0.4, 0.3]] : [[0.5, 0.1, 0.44, 0.36], [0.52, 0.26, 0.42, 0.3], [0.46, 0.06, 0.48, 0.3]]);
    return pick(S);
  }

  // break the frosted line: a crack shoots across, then the pieces sink
  function crackIce(f) {
    const box = f.box;
    const b = box.getBoundingClientRect(), rb = root.getBoundingClientRect();
    const words = [...box.querySelectorAll('.lw:not(.wait)')];
    if (!still && words.length) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const w of words) { const r = w.getBoundingClientRect(); x0 = Math.min(x0, r.left); x1 = Math.max(x1, r.right); y0 = Math.min(y0, r.top); y1 = Math.max(y1, r.bottom); }
      const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sv.setAttribute('class', 'crack');
      const bw = x1 - x0, bh = y1 - y0;
      Object.assign(sv.style, { left: x0 - rb.left + 'px', top: y0 - rb.top + 'px', width: bw + 'px', height: bh + 'px' });
      let d = `M0 ${bh * rand(0.3, 0.7)}`;
      for (let x = 0; x < bw; x += bw / 9) d += ` L${x + rand(0, bw / 9)} ${bh * rand(0.2, 0.8)}`;
      for (let k = 0; k < 4; k++) { const x = rand(0.1, 0.9) * bw; d += ` M${x} ${bh * 0.5} l${rand(-30, 30)} ${rand(-bh, bh)}`; }
      sv.innerHTML = `<path d="${d}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
      root.appendChild(sv);
      anim(sv.firstChild, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, fill: 'forwards', easing: 'ease-out' });
      anim(sv, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 450, fill: 'forwards' }).finished.then(() => sv.remove(), () => sv.remove());
      words.forEach((w, i) => anim(w, [{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: `translate(${rand(-14, 14)}px, ${rand(8, 26)}px) rotate(${rand(-25, 25)}deg) scale(.85)`, opacity: 0, filter: 'blur(4px)' }],
        { duration: rand(700, 1000), delay: 220 + i * 18, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }));
      setTimeout(() => box.remove(), 1500);
    } else anim(box, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.then(() => box.remove(), () => box.remove());
  }

  function placeEtched() {
    const H = root.clientHeight, W = root.clientWidth;
    const bottom = W < 640 ? 100 : 66;
    const top = H * (HZ() + 0.035);
    etched.style.top = top + 'px';
    etched.style.height = Math.max(40, H - bottom - top) + 'px';
  }

  async function iceLine(l, alive) {
    const F = ICE_FACES[iceFace++ % ICE_FACES.length];
    await fontReady(F.fam, F.w);
    if (!alive()) return;
    placeEtched();
    const box = el('div', 'frost', etched);
    const lyr = lyric(box, l, { family: F.fam, weight: F.w, lineHeight: F.lh, upper: F.up, maxSize: root.clientHeight * 0.1, gap: F.up ? 0.4 : 0.26 });
    if (F.up) box.style.letterSpacing = '.08em';
    box.style.setProperty('--hero', '#ffffff');
    frost = { box, lyr };
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (cur) retire(cur);
    cur = null;
    if (frost) { crackIce(frost); frost = null; }
    glowT = l.isChorus ? 1.35 : l.isGap ? 0.85 : 0.55;
    if (l.isGap) { meteor(); return; }
    // every so often a verse line frosts onto the lake instead of the sky
    sinceIce += 1;
    if (!l.isChorus && sinceIce >= 3 && chance(0.55)) { sinceIce = 0; return iceLine(l, alive); }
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
    const lyr = lyric(box, l, { family: face.fam, weight: face.w, lineHeight: 1.12, maxSize: (tall ? 56 : 92) * k, gap: 0.26, upper: face.upper, fill: face.upper ? 0.8 : 0.92 });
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
    if (frost) frost.lyr.light(i);
    if (!cur) return;
    cur.lyr.light(i);
    for (let k = 0; k <= i; k++) for (const n of cur.nodes[k] || []) n.on = Math.max(n.on, 0.001);
    if (i >= cur.nodes.length - 1) cur.name.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1600, fill: 'forwards' });
  }

  function retire(f) {
    f.dying = true;
    if (root.clientWidth < root.clientHeight) f.box.style.transitionDuration = '.6s';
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
    // the moon, high and still
    const mx0 = W * (W < H ? 0.8 : 0.86), my0 = H * 0.12, mr = Math.min(W, H) * 0.035;
    const halo = g.createRadialGradient(mx0, my0, mr, mx0, my0, mr * 6);
    halo.addColorStop(0, 'rgba(200,225,255,.22)'); halo.addColorStop(1, 'rgba(200,225,255,0)');
    g.fillStyle = halo; g.fillRect(mx0 - mr * 6, my0 - mr * 6, mr * 12, mr * 12);
    const disc = g.createRadialGradient(mx0 - mr * 0.3, my0 - mr * 0.3, 0, mx0, my0, mr);
    disc.addColorStop(0, '#fffdf2'); disc.addColorStop(0.6, '#dfe6e8'); disc.addColorStop(1, '#b9c4c8');
    g.fillStyle = disc; g.beginPath(); g.arc(mx0, my0, mr, 0, 6.283); g.fill();
    // the aurora, low over the shore
    drawAurora();
    g.globalCompositeOperation = 'screen';
    g.drawImage(aur, 0, H * (HZ() - 0.62), W, H * 0.62);
    g.globalCompositeOperation = 'source-over';
    // the constellations, fixed to the sky (parallax 1)
    for (const f of figures) {
      if (f.dying) f.alpha = Math.max(0, f.alpha - dt / (W < H ? 0.6 : 1.4));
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

    // the shore and the frozen lake, on their own canvas so they sit over the words
    const f = fg.g, hz = HZ() * H;
    f.clearRect(0, 0, W, H);
    const tree = (x, base, th, tw, tiers, fill, snowC) => {
      f.fillStyle = fill;
      f.fillRect(x - tw * 0.06, base - th * 0.12, tw * 0.12, th * 0.14);
      for (let k = 0; k < tiers; k++) {
        const t0 = k / tiers, top = base - th + th * t0 * 0.85, bot = top + th * 0.34, ww = tw * (0.35 + t0 * 0.75) / 2;
        f.fillStyle = fill; f.beginPath(); f.moveTo(x, top); f.lineTo(x + ww, bot); f.lineTo(x - ww, bot); f.fill();
        f.fillStyle = snowC; f.beginPath(); f.moveTo(x, top); f.lineTo(x + ww * 0.75, top + (bot - top) * 0.75); f.lineTo(x + ww * 0.2, top + (bot - top) * 0.62); f.lineTo(x - ww * 0.55, top + (bot - top) * 0.7); f.fill();
      }
    };
    const rowOf = (list, par, fill, snowC, lift) => {
      for (const p of list) {
        const x = ((p.x - cam.x * par) % (TILE * 2) + TILE * 2) % (TILE * 2);
        if (x > W + 60) continue;
        const th = p.h * H;
        tree(x, hz - lift, th, th * p.w * 2, p.tiers, fill, snowC);
      }
    };
    f.fillStyle = '#1a3550'; f.fillRect(0, hz - H * 0.012, W, H * 0.02);
    rowOf(farPines, 0.4, '#1d3a57', '#6489a8', H * 0.008);
    rowOf(nearPines, 1, '#07121f', '#2c4a66', -H * 0.004);
    // snow along the shore
    f.fillStyle = '#d6e6f2';
    f.beginPath(); f.moveTo(0, hz + H * 0.02);
    for (let x = 0; x <= W + 12; x += 12) f.lineTo(x, hz - H * 0.002 + Math.sin((x + cam.x) * 0.02) * H * 0.004 + Math.sin((x + cam.x) * 0.007) * H * 0.006);
    f.lineTo(W, hz + H * 0.02); f.fill();
    // the lake
    const lk = f.createLinearGradient(0, hz + H * 0.015, 0, H);
    lk.addColorStop(0, '#2c4f6d'); lk.addColorStop(0.3, '#1a3550'); lk.addColorStop(1, '#0b1b2e');
    f.fillStyle = lk; f.fillRect(0, hz + H * 0.015, W, H);
    // the sky mirrored in the ice
    f.save(); f.globalAlpha = 0.45; f.globalCompositeOperation = 'screen';
    f.translate(0, hz + H * 0.015); f.scale(1, -0.6);
    f.drawImage(aur, 0, -H * 0.62, W, H * 0.62);
    f.restore();
    const streak = f.createLinearGradient(mx0 - mr * 2, 0, mx0 + mr * 2, 0);
    streak.addColorStop(0, 'rgba(220,235,255,0)'); streak.addColorStop(0.5, 'rgba(220,235,255,.16)'); streak.addColorStop(1, 'rgba(220,235,255,0)');
    f.fillStyle = streak; f.fillRect(mx0 - mr * 2, hz + H * 0.02, mr * 4, H);
    // scratches and old cracks in the ice
    f.strokeStyle = 'rgba(255,255,255,.07)'; f.lineWidth = 1;
    for (let i = 0; i < 6; i++) { const y = hz + H * (0.05 + i * 0.045); f.beginPath(); f.moveTo(W * ((i * 0.37) % 1) - 40, y); f.lineTo(W * ((i * 0.37) % 1) + W * 0.35, y + H * 0.03); f.stroke(); }

    // snow over everything
    const sg = snow.g;
    sg.clearRect(0, 0, W, H);
    const wind = Math.sin(t * 0.3) * 20 + Math.sin(t * 1.1) * 8 - 12 - speed * 0.6;
    for (const fl of flakes) {
      fl.y += fl.v * dt; fl.x += (wind * (0.4 + fl.z) + Math.sin(t + fl.ph) * 6) * dt;
      if (fl.y > H + 10) Object.assign(fl, flake(false));
      if (fl.x < -10) fl.x = W + 10; else if (fl.x > W + 10) fl.x = -10;
      sg.fillStyle = `rgba(240,248,255,${fl.r > 5 ? 0.16 : 0.3 + fl.z * 0.5})`;
      sg.beginPath(); sg.arc(fl.x, fl.y, fl.r, 0, 6.283); sg.fill();
    }

    skyl.style.transform = `translate(${-cam.x}px, ${-cam.y}px)`;
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; light(index); },
    onBeat(b) { if (b.bar === 0) { kick = 1; glow += 0.1 * (b.level ?? 1); } },
    onTick({ dt, beat }) {
      if (!dt) return;
      t += dt;
      kick *= Math.pow(0.05, dt);
      glow += (glowT - glow) * Math.min(1, dt * 0.8);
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
    onReset() { figures.forEach((f) => { f.box.remove(); f.name.remove(); }); figures = []; cur = null; frost?.box.remove(); frost = null; },
    onTrack() { frost?.box.remove(); frost = null; },
    destroy() { seq.cancel(); sky.destroy(); fg.destroy(); snow.destroy(); },
  };
}
