// Kopi Steam: a marble kopitiam table first thing in the morning. Sun comes
// in through the shutters and lays stripes of light across the table, a cup
// of kopi sits on its saucer with a spoon, kaya toast on a plate and the
// day's paper folded beside it. Steam curls up off the cup, and each line
// condenses out of the steam somewhere above it (soft, wavering, then
// clear), hangs there while it's sung, and wisps away upward when the next
// one comes. The cup moves to a different spot on the table each song.
// Chorus = the condensed milk swirls round in the cup and the steam thickens.
import { el, css, rand, pick, sequencer, canvas, fontReady, lyric, clamp, useFonts } from './lib.js';

const FACES = [
  { fam: "'Caveat', cursive", w: 600 },
  { fam: "'Fraunces', Georgia, serif", w: 300, italic: true },
  { fam: "'Cormorant Garamond', Georgia, serif", w: 500, italic: true },
  { fam: "'Pacifico', cursive", w: 400 },
];
const TINTS = ['#fffaf2', '#fff1de', '#ffe9dc', '#f4f7ff'];

css('steam', `
.sc-steam { overflow: hidden; background: #2b211a; }
.sc-steam .wall { position: absolute; inset: 0 0 38% 0; background:
  linear-gradient(180deg, rgba(0,0,0,.25), transparent 40%),
  radial-gradient(ellipse at 20% 0%, #6b5440, transparent 70%),
  linear-gradient(90deg, #3a2c21, #2a2019); }
.sc-steam .tiles { position: absolute; left: 0; right: 0; top: 34%; bottom: 38%; background:
  linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px) 0 0 / 4.2vmin 4.2vmin,
  linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px) 0 0 / 4.2vmin 4.2vmin,
  linear-gradient(#24493f, #1b3a32); filter: blur(1.6px); box-shadow: inset 0 1.2vmin 1.4vmin rgba(0,0,0,.25); }
.sc-steam .sun { position: absolute; inset: 0; background: radial-gradient(ellipse at 18% 8%, rgba(255,214,150,.55), transparent 55%); mix-blend-mode: soft-light; pointer-events: none; }
.sc-steam .blinds { position: absolute; inset: -20%; background: repeating-linear-gradient(-28deg, rgba(255,226,170,.0) 0 4vmin, rgba(255,226,170,.13) 4vmin 7vmin); mix-blend-mode: screen; pointer-events: none; transform-origin: 10% 0; }
.sc-steam canvas { position: absolute; inset: 0; }
.sc-steam .props { position: absolute; inset: 0; pointer-events: none; }
.sc-steam .props > div { position: absolute; }
.sc-steam .props svg { display: block; width: 100%; height: auto; overflow: visible; }
.sc-steam .words { position: absolute; color: #fffaf2; text-shadow: 0 0 .25em rgba(255,255,255,.55), 0 0 .8em rgba(255,240,220,.35); --ghost: .08; --gblur: 6px; will-change: filter, transform, opacity; }
.sc-steam .words.it { font-style: italic; }
`);

// the cup and saucer, 3/4 view; the kopi surface is its own group for the swirl
const CUP = `<svg viewBox="0 0 300 230">
  <defs>
    <radialGradient id="ks-kopi" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#7a4a26"/><stop offset=".55" stop-color="#4a2a14"/><stop offset="1" stop-color="#2a170b"/></radialGradient>
    <linearGradient id="ks-china" x1="0" x2="1"><stop offset="0" stop-color="#d9d6cf"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1efe9"/><stop offset="1" stop-color="#bdb9b0"/></linearGradient>
    <clipPath id="ks-surface"><ellipse cx="150" cy="78" rx="70" ry="17"/></clipPath>
  </defs>
  <ellipse cx="156" cy="200" rx="138" ry="26" fill="rgba(40,25,10,.35)"/>
  <ellipse cx="150" cy="190" rx="132" ry="30" fill="url(#ks-china)"/>
  <ellipse cx="150" cy="186" rx="108" ry="22" fill="#e9e6df"/>
  <ellipse cx="150" cy="190" rx="132" ry="30" fill="none" stroke="#2f7a5c" stroke-width="3" opacity=".8"/>
  <path d="M230 176 q40 -6 60 -20 q6 -4 2 2 q-20 20 -60 24z" fill="#cfd2d4" stroke="#9aa0a4" stroke-width="1"/>
  <path d="M78 78 c0 60 10 98 30 108 h84 c20 -10 30 -48 30 -108z" fill="url(#ks-china)"/>
  <path d="M84 104 c3 20 6 36 10 46" stroke="rgba(255,255,255,.9)" stroke-width="6" stroke-linecap="round" fill="none"/>
  <path d="M82 96 q68 22 136 0" stroke="#2f7a5c" stroke-width="5" fill="none"/>
  <g fill="#2f7a5c" opacity=".85"><circle cx="110" cy="104" r="3"/><circle cx="150" cy="109" r="3"/><circle cx="190" cy="104" r="3"/><path d="M128 106 l4 -6 l4 6z"/><path d="M168 106 l4 -6 l4 6z"/></g>
  <path d="M220 96 c34 0 40 40 6 54" stroke="url(#ks-china)" stroke-width="13" fill="none" stroke-linecap="round"/>
  <path d="M220 96 c34 0 40 40 6 54" stroke="rgba(0,0,0,.12)" stroke-width="2" fill="none" transform="translate(4 4)"/>
  <ellipse cx="150" cy="78" rx="72" ry="18" fill="#f6f4ef"/>
  <ellipse cx="150" cy="78" rx="70" ry="17" fill="url(#ks-kopi)"/>
  <g clip-path="url(#ks-surface)"><g class="swirl" style="transform-origin:150px 78px"><path d="M150 78 m-4 0 a4 3 0 1 1 8 0 a10 6 0 1 1 -20 0 a18 9 0 1 1 36 0 a28 12 0 1 1 -56 0" fill="none" stroke="#e8c9a0" stroke-width="3" opacity="0"/></g>
    <ellipse cx="132" cy="72" rx="26" ry="5" fill="rgba(255,235,200,.18)"/></g>
</svg>`;

const TOAST = `<svg viewBox="0 0 260 150">
  <ellipse cx="134" cy="116" rx="124" ry="28" fill="rgba(40,25,10,.3)"/>
  <ellipse cx="130" cy="108" rx="122" ry="30" fill="#f3f1ec" stroke="#2f7a5c" stroke-width="3"/>
  <ellipse cx="130" cy="104" rx="98" ry="21" fill="#e8e5de"/>
  <g transform="translate(70 40)"><path d="M0 60 l60 -48 l50 52z" fill="#c98a45"/><path d="M4 58 l56 -42 l44 46z" fill="#e7b46b"/><path d="M14 56 l46 -32 l34 34z" fill="#7aa34a" opacity=".85"/><path d="M18 58 l40 -26 l32 30z" fill="#f4e7c4" opacity=".9"/></g>
  <g transform="translate(118 48) rotate(12)"><path d="M0 60 l60 -48 l50 52z" fill="#b97a3a"/><path d="M4 58 l56 -42 l44 46z" fill="#e1a85c"/><path d="M14 56 l46 -32 l34 34z" fill="#7aa34a" opacity=".85"/><path d="M18 58 l40 -26 l32 30z" fill="#f4e7c4" opacity=".9"/></g>
</svg>`;

const PAPER = `<svg viewBox="0 0 260 150">
  <path d="M14 40 l220 -18 l16 96 l-222 20z" fill="rgba(40,25,10,.25)" transform="translate(6 8)"/>
  <path d="M14 40 l220 -18 l16 96 l-222 20z" fill="#ebe6da"/>
  <path d="M14 40 l220 -18" stroke="#c9c2b2" stroke-width="2"/>
  <g fill="#5a564e"><rect x="30" y="50" width="120" height="10" transform="rotate(-4.6 30 50)"/><rect x="160" y="40" width="60" height="38" fill="#9d978a" transform="rotate(-4.6 160 40)"/></g>
  <g stroke="#a39d90" stroke-width="2">${Array.from({ length: 7 }, (_, i) => `<path d="M${32} ${72 + i * 9} l${116} ${-9.4}"/>`).join('')}${Array.from({ length: 5 }, (_, i) => `<path d="M${164} ${88 + i * 9} l${66} ${-5.3}"/>`).join('')}</g>
</svg>`;

export default function steam(root, ctx) {
  root.classList.add('sc-steam');
  useFonts('Fraunces:ital,opsz,wght@1,9..144,300', 'Cormorant+Garamond:ital,wght@1,500');
  el('div', 'wall', root);
  el('div', 'tiles', root);
  const table = canvas(root);
  const props = el('div', 'props', root);
  const paper = el('div', null, props); paper.innerHTML = PAPER;
  const toast = el('div', null, props); toast.innerHTML = TOAST;
  const cup = el('div', null, props); cup.innerHTML = CUP;
  const swirl = cup.querySelector('.swirl'), swirlPath = swirl.firstElementChild;
  const fog = canvas(root);
  const blinds = el('div', 'blinds', root);
  el('div', 'sun', root);
  const fid = 'ks-f' + Math.random().toString(36).slice(2, 7);
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', 0); defs.setAttribute('height', 0); defs.style.position = 'absolute';
  root.appendChild(defs);
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0, wisps = [], cur = null, leaving = [], said = -1, cupAt = { x: 0.5, y: 0.78 }, milk = 0, lastBox = null, nfilter = 0;

  // ---------- the table: white marble with grey veins, painted once per size
  function paintTable() {
    const { g, w, h } = table;
    if (!w) return;
    const top = h * 0.62;
    const m = g.createLinearGradient(0, top, 0, h);
    m.addColorStop(0, '#d8d4cc'); m.addColorStop(0.3, '#ecebe6'); m.addColorStop(1, '#f6f5f1');
    g.clearRect(0, 0, w, h);
    g.fillStyle = m; g.fillRect(0, top, w, h - top);
    g.save(); g.beginPath(); g.rect(0, top, w, h - top); g.clip();
    for (let i = 0; i < 26; i++) {
      let x = rand(-0.2, 1.2) * w, y = rand(top, h);
      g.strokeStyle = `rgba(110,110,120,${rand(0.05, 0.18)})`; g.lineWidth = rand(0.6, 2.4);
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 12; k++) { x += rand(10, 60); y += rand(-10, 12) * (y > top + 8 ? 1 : 0.2); g.lineTo(x, y); }
      g.stroke();
    }
    g.restore();
    // the table's rounded front edge
    const e = g.createLinearGradient(0, top - 6, 0, top + 8);
    e.addColorStop(0, '#9c968b'); e.addColorStop(0.5, '#f8f7f3'); e.addColorStop(1, '#cfcbc2');
    g.fillStyle = e; g.fillRect(0, top - 4, w, 10);
    // wall shadow meets the table
    const s = g.createLinearGradient(0, top, 0, top + h * 0.08);
    s.addColorStop(0, 'rgba(60,40,20,.28)'); s.addColorStop(1, 'rgba(60,40,20,0)');
    g.fillStyle = s; g.fillRect(0, top, w, h * 0.08);
    placeProps();
  }

  function placeProps() {
    const W = table.w, H = table.h, tall = W < H, u = Math.min(W, H);
    const cw = u * (tall ? 0.62 : 0.5);
    Object.assign(cup.style, { left: W * cupAt.x - cw / 2 + 'px', top: H * cupAt.y - cw * 0.66 + 'px', width: cw + 'px' });
    cup.firstElementChild.style.width = '100%';
    const pw = u * (tall ? 0.5 : 0.44);
    const tx = cupAt.x < 0.5 ? 0.82 : 0.18;
    Object.assign(toast.style, { left: W * tx - pw / 2 + 'px', top: H * 0.8 - pw * 0.3 + 'px', width: pw + 'px' });
    toast.firstElementChild.style.width = '100%';
    Object.assign(paper.style, { left: W * (1 - tx) - pw * 0.6 + 'px', top: H * 0.86 - pw * 0.2 + 'px', width: pw * 1.1 + 'px', opacity: tall ? 0 : 1 });
    paper.firstElementChild.style.width = '100%';
  }
  table.onResize = paintTable;
  function newCupSpot() { cupAt = { x: pick([0.32, 0.5, 0.66]), y: pick([0.8, 0.84]) }; }
  newCupSpot();
  paintTable();

  // the cup's rim in screen px: where steam starts
  function rim() {
    const W = table.w, H = table.h, cw = Math.min(W, H) * (W < H ? 0.62 : 0.5);
    return { x: W * cupAt.x, y: H * cupAt.y - cw * 0.66 + cw * (78 / 300), rx: cw * (70 / 300) };
  }

  // ---------- where the next line condenses: somewhere in the air above the table
  function slot() {
    const tall = table.w < table.h;
    const S = tall
      ? [[0.08, 0.06, 0.84, 0.26], [0.08, 0.24, 0.84, 0.26], [0.1, 0.12, 0.8, 0.3]]
      : [[0.06, 0.06, 0.5, 0.36], [0.44, 0.06, 0.5, 0.36], [0.16, 0.2, 0.68, 0.36], [0.06, 0.26, 0.46, 0.32], [0.48, 0.26, 0.46, 0.32]];
    const ov = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    let ok = S.filter((b) => !lastBox || ov(b, lastBox) < 0.04);
    if (!ok.length) ok = S;
    lastBox = pick(ok);
    return lastBox;
  }

  // each line gets its own wavering filter: turbulence pushes the letters
  // about while they condense and again as they blow away
  function makeFilter() {
    const id = fid + '-' + nfilter++;
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    f.id = id; f.setAttribute('x', '-20%'); f.setAttribute('y', '-40%'); f.setAttribute('width', '140%'); f.setAttribute('height', '180%');
    f.innerHTML = `<feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="${Math.floor(rand(99))}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="40" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="3"/>`;
    defs.appendChild(f);
    return { id, f, turb: f.firstElementChild, disp: f.children[1], blur: f.children[2] };
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (cur) { cur.out = 0; leaving.push(cur); cur = null; }
    if (l.isGap) return;
    const face = l.isChorus ? FACES[3] : pick(FACES.slice(0, 3));
    await fontReady(face.fam.split(',')[0], face.w);
    if (!alive()) return;
    const W = table.w, H = table.h;
    const [sx, sy, sw, sh] = slot();
    const box = el('div', 'words' + (face.italic ? ' it' : ''), root);
    const k = rand(0.8, 1.1); // some lines bigger, some smaller
    Object.assign(box.style, { left: W * sx + 'px', top: H * sy + 'px', width: W * sw + 'px', height: H * sh * k + 'px', color: pick(TINTS), rotate: rand(-5, 5).toFixed(1) + 'deg', '--ljust': pick(['flex-start', 'center', 'center', 'flex-end']) });
    box.style.setProperty('--hero', '#ffd9a8');
    const lyr = lyric(box, l, { family: face.fam, weight: face.w, lineHeight: 1.12, maxSize: Math.min(130, H * 0.13) * k, gap: 0.26, fill: 0.94, entrance: 'blur' });
    const fl = makeFilter();
    box.style.filter = `url(#${fl.id})`;
    cur = { box, lyr, fl, in: 0, out: -1, drift: rand(-14, 14), peak: rand(0.82, 1) };
    if (l.isChorus) milk = 1;
    if (!l.wordTimes?.length) lyr.light(lyr.spans.length - 1);
  }

  function animateWords(c, dt) {
    // condense: the waver settles over ~1.2s; dissolve: it grows as it rises
    if (c.out < 0) c.in = Math.min(1, c.in + dt / 1.2);
    else c.out += dt / 1.8;
    const settle = 1 - c.in, gone = Math.max(0, c.out);
    const scale = 40 * settle * settle + 4 + 90 * gone * gone + Math.sin(t * 1.3) * 1.5;
    c.fl.disp.setAttribute('scale', scale.toFixed(1));
    c.fl.blur.setAttribute('stdDeviation', (settle * 3 + gone * 8 + 0.3).toFixed(2));
    c.fl.turb.setAttribute('baseFrequency', `${(0.012 + Math.sin(t * 0.3) * 0.002).toFixed(4)} ${(0.03 + gone * 0.02).toFixed(4)}`);
    c.box.style.opacity = (Math.min(1, c.in * 1.6) * (1 - gone) * c.peak).toFixed(3);
    c.box.style.translate = `${(c.drift * gone).toFixed(1)}px ${(-gone * 80 + Math.sin(t * 0.6) * 3).toFixed(1)}px`;
    return gone < 1;
  }

  // ---------- steam: soft puffs that rise, curl and thin out
  function drawSteam(dt) {
    const { g, w, h } = fog;
    g.clearRect(0, 0, w, h);
    const r = rim();
    const rate = (milk > 0 ? 26 : 14) * (still ? 0.3 : 1);
    for (let i = 0; i < rate * dt; i++) wisps.push({ x: r.x + rand(-r.rx, r.rx) * 0.8, y: r.y - rand(0, 6), vx: rand(-6, 6), vy: rand(-55, -32), s: rand(5, 9) * (w / 1000 + 0.6), a: 0, life: rand(3, 5), age: 0, seed: rand(100) });
    for (const p of wisps) {
      p.age += dt;
      const k = p.age / p.life;
      // curl: a slow side-to-side that grows as it rises
      p.vx += Math.sin(t * 0.9 + p.seed + p.y * 0.01) * 18 * dt * k;
      p.x += p.vx * dt; p.y += p.vy * dt * (1 - k * 0.3);
      p.s += dt * 16;
      const a = Math.sin(Math.min(1, k) * Math.PI) * 0.055 * (1 - k * 0.5);
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s);
      gr.addColorStop(0, `rgba(255,250,240,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,250,240,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 6.283); g.fill();
    }
    wisps = wisps.filter((p) => p.age < p.life);
  }

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; cur?.lyr.light(index); },
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      drawSteam(dt);
      if (cur) animateWords(cur, dt);
      leaving = leaving.filter((c) => { const keep = animateWords(c, dt); if (!keep) { c.box.remove(); c.fl.f.remove(); } return keep; });
      // shutters sway a little in the breeze
      blinds.style.transform = `rotate(${(Math.sin(t * 0.25) * 1.2).toFixed(2)}deg) translateX(${(Math.sin(t * 0.17) * 1.5).toFixed(2)}%)`;
      // condensed milk swirl for the chorus
      if (milk > 0) { milk = Math.max(0, milk - dt / 7); swirlPath.setAttribute('opacity', Math.min(0.9, milk * 2).toFixed(2)); swirl.style.transform = `rotate(${(t * 90) % 360}deg) scale(1, .45)`; }
      else swirlPath.setAttribute('opacity', 0);
    },
    onTrack() { newCupSpot(); placeProps(); },
    onReset() { [cur, ...leaving].forEach((c) => { c?.box.remove(); c?.fl.f.remove(); }); cur = null; leaving = []; },
    destroy() { seq.cancel(); table.destroy(); fog.destroy(); },
  };
}
