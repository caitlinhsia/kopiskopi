// Paper Planes: we're flying with them. The land rolls by underneath, a
// town at golden hour, farmland in the morning, the coast in the
// afternoon, the city at night, changing with each section of the song.
// Each line is a different plane that swoops in, unfolds into a sheet
// (notebook, graph paper, kraft, airmail) with the words written on it in
// a different hand, floats on the wind, then folds back up and flies off
// ahead. Chorus = a flock overtakes us.
import { el, css, anim, rand, pick, clamp, sequencer, fontReady, useFonts, lyric } from './lib.js';

const PLANE = `<svg viewBox="0 0 100 50"><path d="M2 26 98 4 40 30z" fill="#fbfaf4"/><path d="M40 30 98 4 52 46z" fill="#d8d3c5"/><path d="M40 30 52 46 46 33z" fill="#aea898"/></svg>`;
const HANDS = [
  { family: "'Caveat', cursive", weight: 700, lh: 1.0 },
  { family: "'Kalam', cursive", weight: 400, lh: 1.15 },
  { family: "'Permanent Marker', cursive", weight: 400, lh: 1.1 },
  { family: "'Homemade Apple', cursive", weight: 400, lh: 1.35 },
  { family: "'Patrick Hand', cursive", weight: 400, lh: 1.1 },
];
const PAPERS = [
  { cls: 'lined', ink: '#1d3a8f' },
  { cls: 'graph', ink: '#222' },
  { cls: 'kraft', ink: '#2a1a0e' },
  { cls: 'air', ink: '#a3162a' },
];

// where we're flying over, and the sky that goes with it
const PLACES = [
  { id: 'town', sky: ['#3d4f86', '#b5627a', '#f19a5a', '#ffd38a'], sun: '#ffd27a', far: '#7a5a78', near: '#3b2a3c', lit: '#ffcf6e' },
  { id: 'fields', sky: ['#6aa6d8', '#9fc8e6', '#d7ecf2', '#f3f1dc'], sun: '#fff6d0', far: '#8fb3a0', near: '#5d8a4e', lit: null },
  { id: 'sea', sky: ['#2f74b5', '#5aa0d6', '#a8d4ee', '#e9f4f4'], sun: '#ffffff', far: '#7fa6b8', near: '#2c6f93', lit: null },
  { id: 'city', sky: ['#0b0f2a', '#1f1f4f', '#4a2f6b', '#a2557a'], sun: '#f4e9ff', far: '#2a2950', near: '#121230', lit: '#ffd98a' },
];

css('plane', `
.sc-plane { overflow: hidden; }
.sc-plane .sky { position: absolute; inset: 0; transition: background 3s ease; }
.sc-plane .sun { position: absolute; left: 66%; top: 34%; width: 20vmin; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%; transition: background 3s, top 3s;
  filter: blur(1px); }
.sc-plane .stars { position: absolute; inset: 0 0 40% 0; opacity: 0; transition: opacity 3s;
  background: radial-gradient(circle, #fff 1px, transparent 1.5px) 0 0 / 53px 47px, radial-gradient(circle, rgba(255,255,255,.6) 1px, transparent 1.5px) 21px 13px / 31px 37px; }
.sc-plane .land { position: absolute; left: 0; display: flex; will-change: transform; transition: opacity 2.4s ease; }
.sc-plane .land svg { height: 100%; flex: none; display: block; }
.sc-plane .cloud { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,255,255,.9), rgba(255,255,255,0)); pointer-events: none; }
.sc-plane .tiny { position: absolute; width: 4vmin; pointer-events: none; opacity: .85; }
.sc-plane .tiny svg, .sc-plane .lead svg { width: 100%; display: block; filter: drop-shadow(0 .6vmin .6vmin rgba(0,0,0,.25)); }
.sc-plane .lead { position: absolute; left: 0; top: 0; width: 12vmin; z-index: 4; pointer-events: none; }
.sc-plane .sheet { position: absolute; z-index: 3; transform-origin: 50% 50%; display: flex; color: var(--ink);
  padding: 6% 7% 5% 12%; box-shadow: 0 1.2vmin 1.2vmin rgba(20,10,20,.18), 0 4vmin 6vmin rgba(20,10,30,.3); }
.sc-plane .sheet::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(0,0,0,.05), transparent 49.7%, rgba(0,0,0,.09) 50%, rgba(255,255,255,.25) 50.3%, transparent 51%),
    linear-gradient(62deg, transparent 49.6%, rgba(0,0,0,.07) 50%, transparent 50.5%), linear-gradient(-62deg, transparent 49.6%, rgba(0,0,0,.07) 50%, transparent 50.5%),
    linear-gradient(160deg, rgba(255,255,255,.18), transparent 40%, rgba(0,0,0,.06)); }
.sc-plane .sheet.lined { background: linear-gradient(90deg, transparent 9%, rgba(220,60,70,.5) 9%, rgba(220,60,70,.5) 9.3%, transparent 9.3%),
  repeating-linear-gradient(transparent 0 calc(var(--lh) - 1px), rgba(70,110,200,.35) calc(var(--lh) - 1px) var(--lh)), linear-gradient(#fffef8, #f4efe2); }
.sc-plane .sheet.graph { padding-left: 7%; background: repeating-linear-gradient(90deg, transparent 0 calc(var(--lh) * .5 - 1px), rgba(60,140,140,.25) calc(var(--lh) * .5 - 1px) calc(var(--lh) * .5)),
  repeating-linear-gradient(transparent 0 calc(var(--lh) * .5 - 1px), rgba(60,140,140,.25) calc(var(--lh) * .5 - 1px) calc(var(--lh) * .5)), #fbfdf8; }
.sc-plane .sheet.kraft { padding-left: 7%; background: radial-gradient(rgba(60,30,10,.12) 1px, transparent 1.5px) 0 0 / 7px 9px, linear-gradient(170deg, #d2ad7c, #bf9663); }
.sc-plane .sheet.air { padding: 9% 9%; background: linear-gradient(#fbf8ef, #fbf8ef) padding-box,
  repeating-linear-gradient(-45deg, #c8283c 0 14px, #fbf8ef 14px 24px, #234a9a 24px 38px, #fbf8ef 38px 48px) border-box; border: 1.4vmin solid transparent; }
.sc-plane .sheet .txt { flex: 1; --ghost: .1; --ljust: flex-start; --lalign: left; }
.sc-plane .sheet.air .txt { --ljust: center; --lalign: center; }
.sc-plane .sheet .txt .lw:not(.wait) { animation: pl-ink .3s ease-out; }
@keyframes pl-ink { from { clip-path: inset(-20% 100% -20% 0); } to { clip-path: inset(-20% -6% -20% 0); } }
.sc-plane .stamp { position: absolute; right: 4%; top: 5%; width: 13%; aspect-ratio: .82; background: radial-gradient(circle at 50% 40%, #f7d27a, #e08a3c 60%, #b8502a); border: .5vmin dotted #fff; rotate: 6deg; }
`);

function placeSVG(p, seed) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const W = 1600, H = 400;
  let o = '';
  if (p.id === 'town') {
    for (let x = 0; x < W;) {
      const w = 50 + r() * 70, h = 70 + r() * 90, base = H;
      if (r() < 0.07) { // a church
        o += `<rect x="${x}" y="${base - h - 40}" width="${w * 0.6}" height="${h + 40}" fill="${p.near}"/><polygon points="${x - 4},${base - h - 40} ${x + w * 0.3},${base - h - 150} ${x + w * 0.6 + 4},${base - h - 40}" fill="${p.near}"/>`;
        x += w * 0.6 + 6; continue;
      }
      o += `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" fill="${p.near}"/><polygon points="${x - 6},${base - h} ${x + w / 2},${base - h - w * 0.45} ${x + w + 6},${base - h}" fill="${p.near}"/>`;
      if (r() < 0.6) o += `<rect x="${x + w * 0.7}" y="${base - h - w * 0.4}" width="${w * 0.12}" height="${w * 0.3}" fill="${p.near}"/>`;
      for (let k = 0; k < 3; k++) if (r() < 0.55) o += `<rect x="${x + 8 + k * (w - 16) / 3}" y="${base - h + 18 + (k % 2) * 26}" width="9" height="12" fill="${p.lit}" opacity="${0.6 + r() * 0.4}"/>`;
      x += w + 4 + r() * 10;
    }
  } else if (p.id === 'fields') {
    o += `<path d="M0 ${H * 0.45} ${[...Array(9)].map((_, i) => `Q ${i * 200 + 100} ${H * (0.25 + r() * 0.25)} ${(i + 1) * 200} ${H * 0.45}`).join(' ')} V${H} H0Z" fill="${p.near}"/>`;
    for (let i = 0; i < 9; i++) o += `<path d="M${i * 180} ${H * 0.62} L${i * 180 + 180} ${H * 0.58} L${i * 180 + 220} ${H} L${i * 180 - 40} ${H}Z" fill="${['#76a35b', '#c9b45a', '#5f8f45', '#a9a04e'][i % 4]}" opacity=".85"/>`;
    for (let i = 0; i < 22; i++) { const x = r() * W, y = H * (0.45 + r() * 0.1); o += `<rect x="${x - 2}" y="${y}" width="4" height="22" fill="#3d2b1a"/><circle cx="${x}" cy="${y - 4}" r="${14 + r() * 10}" fill="#2f5d33"/>`; }
    const mx = W * 0.62;
    o += `<polygon points="${mx - 16},${H * 0.55} ${mx + 16},${H * 0.55} ${mx + 8},${H * 0.3} ${mx - 8},${H * 0.3}" fill="#efe7d6"/>`;
    for (let k = 0; k < 4; k++) o += `<rect x="${mx - 3}" y="${H * 0.3 - 70}" width="6" height="70" fill="#efe7d6" transform="rotate(${k * 90 + 20} ${mx} ${H * 0.3})"/>`;
  } else if (p.id === 'sea') {
    o += `<path d="M0 ${H * 0.5} L 260 ${H * 0.42} L 420 ${H * 0.5} L 520 ${H * 0.62} V${H} H0Z" fill="#8b7a5c"/><path d="M0 ${H * 0.5} L 260 ${H * 0.42} L 420 ${H * 0.5}" stroke="#5f8a46" stroke-width="16" fill="none"/>`;
    o += `<rect x="300" y="${H * 0.42 - 110}" width="26" height="110" fill="#f4f1ea"/><rect x="300" y="${H * 0.42 - 80}" width="26" height="18" fill="#c8323c"/><rect x="300" y="${H * 0.42 - 40}" width="26" height="18" fill="#c8323c"/><rect x="296" y="${H * 0.42 - 126}" width="34" height="18" fill="#ffe9a0"/>`;
    o += `<rect x="520" y="${H * 0.62}" width="${W}" height="${H}" fill="${p.near}"/>`;
    for (let i = 0; i < 40; i++) o += `<path d="M${520 + r() * (W - 520)} ${H * (0.68 + r() * 0.3)} q 12 -6 24 0" stroke="rgba(255,255,255,.55)" stroke-width="3" fill="none"/>`;
    for (let i = 0; i < 4; i++) { const x = 650 + i * 240 + r() * 80, y = H * (0.66 + r() * 0.15); o += `<path d="M${x} ${y} h60 l-10 12 h-40z" fill="#5a3a22"/><polygon points="${x + 30},${y - 4} ${x + 30},${y - 64} ${x + 62},${y - 4}" fill="#fbfaf2"/>`; }
  } else {
    for (let x = 0; x < W;) {
      const w = 40 + r() * 80, h = 90 + r() * 240;
      o += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}" fill="${p.near}"/>`;
      for (let yy = H - h + 14; yy < H - 10; yy += 18) for (let xx = x + 7; xx < x + w - 8; xx += 13) if (r() < 0.35) o += `<rect x="${xx}" y="${yy}" width="6" height="9" fill="${p.lit}" opacity="${0.4 + r() * 0.6}"/>`;
      if (r() < 0.2) o += `<rect x="${x + w / 2 - 2}" y="${H - h - 30}" width="4" height="30" fill="${p.near}"/><circle cx="${x + w / 2}" cy="${H - h - 32}" r="3" fill="#ff4a4a"/>`;
      x += w + 3;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${o}</svg>`;
}
function farSVG(p, seed) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let d = 'M0 400 L0 200';
  for (let x = 0; x <= 1600; x += 80) d += ` L${x} ${150 + r() * 120}`;
  return `<svg viewBox="0 0 1600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="${d} L1600 400Z" fill="${p.far}"/></svg>`;
}

export default function plane(root, ctx) {
  root.classList.add('sc-plane');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Kalam:wght@400;700', 'Patrick+Hand');
  const sky = el('div', 'sky', root);
  const stars = el('div', 'stars', root);
  const sun = el('div', 'sun', root);
  const world = el('div', null, root);
  Object.assign(world.style, { position: 'absolute', inset: '-4%' });
  const clouds = Array.from({ length: 6 }, (_, i) => {
    const c = el('div', 'cloud', i < 4 ? world : root);
    const near = i >= 4;
    const w = near ? rand(50, 80) : rand(18, 34);
    Object.assign(c.style, { width: w + 'vmax', height: w * 0.32 + 'vmax', top: (near ? rand(78, 92) : rand(5, 40)) + '%', filter: `blur(${near ? 14 : 4}px)`, opacity: near ? 0.35 : 0.8, zIndex: near ? 5 : 0 });
    return { el: c, x: rand(-0.3, 1.2), speed: near ? 0.16 : rand(0.012, 0.03), w };
  });
  const tinies = Array.from({ length: 3 }, () => {
    const t = el('div', 'tiny', world);
    t.innerHTML = PLANE;
    return { el: t, x: rand(0, 1), y: rand(0.12, 0.45), s: rand(0.5, 1), sp: rand(0.01, 0.03) };
  });
  let lands = [];
  const seq = sequencer();
  let W = 800, H = 600, t = 0, placeI = Math.floor(rand(0, PLACES.length)), sheet = null, lyr = null, said = -1, hand = 0, paper = 0, lastSpot = -1, since = 0, lastChorus = null;

  function setPlace(i, first) {
    const p = PLACES[i % PLACES.length];
    sky.style.background = `linear-gradient(${p.sky[0]} 0%, ${p.sky[1]} 35%, ${p.sky[2]} 62%, ${p.sky[3]} 80%)`;
    sun.style.background = `radial-gradient(circle, #fff, ${p.sun} 50%, transparent 72%)`;
    sun.style.top = p.id === 'city' ? '20%' : p.id === 'town' ? '58%' : '26%';
    stars.style.opacity = p.id === 'city' ? 1 : 0;
    // the new land fades in over the old one
    const seed = Math.floor(rand(1, 99999));
    const far = el('div', 'land', world), near = el('div', 'land', world);
    far.innerHTML = farSVG(p, seed) + farSVG(p, seed);
    near.innerHTML = placeSVG(p, seed) + placeSVG(p, seed);
    const pair = { far, near, x: 0 };
    for (const L of [far, near]) { L.style.opacity = first ? 1 : 0; requestAnimationFrame(() => { L.style.opacity = 1; }); }
    const old = lands;
    old.forEach((o) => { o.far.style.opacity = 0; o.near.style.opacity = 0; setTimeout(() => { o.far.remove(); o.near.remove(); }, 2600); });
    lands = [pair];
    layoutLand();
  }
  function layoutLand() {
    const tw = Math.max(W, H * 1.8);
    for (const L of lands) {
      Object.assign(L.far.style, { top: '44%', height: '48%', width: tw * 2 + 'px' });
      Object.assign(L.near.style, { top: H < W ? '62%' : '66%', height: H < W ? '42%' : '38%', width: tw * 2 + 'px' });
      L.far.querySelectorAll('svg').forEach((s) => (s.style.width = tw + 'px'));
      L.near.querySelectorAll('svg').forEach((s) => (s.style.width = tw + 'px'));
      L.tw = tw;
    }
  }
  function size() { W = root.clientWidth; H = root.clientHeight; layoutLand(); }
  size();
  setPlace(placeI, true);
  const ro = new ResizeObserver(size);
  ro.observe(root);

  const lead = el('div', 'lead', root);
  lead.innerHTML = PLANE;
  lead.style.opacity = 0;

  function flyAway(sh) {
    const b = sh.getBoundingClientRect(), rb = root.getBoundingClientRect();
    const cx = b.left - rb.left + b.width / 2, cy = b.top - rb.top + b.height / 2;
    anim(sh, [{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 1 }, { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 1, offset: 0.7 }, { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 0 }],
      { duration: still ? 200 : 520, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'forwards' }).finished.then(() => sh.remove(), () => sh.remove());
    if (still) return;
    const p = el('div', 'lead', root);
    p.innerHTML = PLANE;
    anim(p, [
      { transform: `translate(${cx - 40}px, ${cy - 20}px) rotate(-8deg) scale(.6)`, opacity: 0 },
      { transform: `translate(${cx - 30}px, ${cy - 30}px) rotate(-12deg) scale(.8)`, opacity: 1, offset: 0.2 },
      { transform: `translate(${W * 0.75}px, ${H * 0.2}px) rotate(-18deg) scale(.4)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${W * 1.05}px, ${H * 0.12}px) rotate(-10deg) scale(.15)`, opacity: 0 },
    ], { duration: 2200, delay: 380, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' }).finished.then(() => p.remove(), () => p.remove());
  }

  function flock() {
    if (still) return;
    for (let i = 0; i < 7; i++) {
      const p = el('div', 'tiny', root);
      p.innerHTML = PLANE;
      p.style.zIndex = 2;
      const y = rand(0.1, 0.5) * H, s = rand(0.8, 1.8);
      anim(p, [{ transform: `translate(${-W * 0.1}px, ${y}px) scale(${s}) rotate(-6deg)` }, { transform: `translate(${W * 1.1}px, ${y - rand(20, 90)}px) scale(${s}) rotate(-10deg)` }],
        { duration: rand(2600, 3600), delay: i * 160, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'backwards' }).finished.then(() => p.remove(), () => p.remove());
    }
  }

  async function onLine(l) {
    const alive = seq.next();
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !l.isGap;
    if (!l.isGap) lastChorus = chorus;
    if (turn || since > 7) { since = 0; setPlace(++placeI); }
    if (chorus && turn) flock();
    if (sheet) { flyAway(sheet.el); sheet = null; }
    if (l.isGap) return;
    const Hd = HANDS[hand++ % HANDS.length];
    const P = PAPERS[paper++ % PAPERS.length];
    await fontReady(Hd.family, Hd.weight);
    if (!alive()) return;
    // somewhere different in the sky each time
    const tall = W < H;
    const spots = tall ? [[0.5, 0.3], [0.5, 0.42], [0.5, 0.36]] : [[0.3, 0.36], [0.7, 0.34], [0.5, 0.3], [0.38, 0.46], [0.62, 0.44]];
    let si; do { si = Math.floor(rand(0, spots.length)); } while (si === lastSpot && spots.length > 1);
    lastSpot = si;
    const [fx, fy] = chorus ? [0.5, 0.36] : spots[si];
    const sw = Math.min(tall ? W * rand(0.8, 0.9) : W * (chorus ? 0.6 : rand(0.38, 0.5)), H * 0.95), shh = sw * (tall ? 0.78 : 0.62);
    const sh = el('div', 'sheet ' + P.cls, root);
    const lhPx = Math.round(sw * (tall ? 0.12 : 0.1));
    Object.assign(sh.style, { width: sw + 'px', height: shh + 'px', left: clamp(fx * W - sw / 2, W * 0.03, W * 0.97 - sw) + 'px', top: clamp(fy * H - shh / 2, H * 0.04, H * 0.8 - shh) + 'px' });
    sh.style.setProperty('--lh', lhPx + 'px');
    sh.style.setProperty('--ink', P.ink);
    if (P.cls === 'air') el('div', 'stamp', sh);
    const txt = el('div', 'txt', sh);
    const rot = chorus ? rand(-2, 2) : rand(-7, 7);
    sheet = { el: sh, rot, ph: rand(0, 6) };
    // the plane swoops in from the left, and unfolds where it lands
    const b = { x: parseFloat(sh.style.left) + sw / 2, y: parseFloat(sh.style.top) + shh / 2 };
    if (!still) {
      lead.style.opacity = 1;
      anim(lead, [
        { transform: `translate(${-W * 0.15}px, ${b.y + H * 0.2}px) rotate(-20deg) scale(.6)` },
        { transform: `translate(${b.x * 0.6}px, ${b.y - H * 0.08}px) rotate(-6deg) scale(.9)`, offset: 0.6 },
        { transform: `translate(${b.x - W * 0.06}px, ${b.y - H * 0.03}px) rotate(4deg) scale(1)` },
      ], { duration: 650, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }).finished.then(() => { lead.style.opacity = 0; }, () => {});
    }
    anim(sh, [
      { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 0 },
      { clipPath: 'polygon(48% 44%, 62% 50%, 48% 56%, 44% 50%)', opacity: 1, offset: 0.45 },
      { clipPath: 'polygon(30% 20%, 80% 35%, 70% 85%, 15% 65%)', offset: 0.75 },
      { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: 1 },
    ], { duration: still ? 10 : 1100, easing: 'cubic-bezier(.3,.7,.3,1)' });
    lyr = lyric(txt, l, { family: Hd.family, weight: Hd.weight, lineHeight: P.cls === 'lined' ? lhPx / (lhPx * 0.8) : Hd.lh, maxSize: P.cls === 'lined' ? lhPx * 1.6 : shh * 0.22, gap: 0.26 });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      const v = still ? 0 : 1;
      for (const L of lands) {
        L.x += dt * v;
        L.near.style.transform = `translateX(${-((L.x * W * 0.12) % L.tw).toFixed(1)}px)`;
        L.far.style.transform = `translateX(${-((L.x * W * 0.035) % L.tw).toFixed(1)}px)`;
      }
      for (const c of clouds) {
        c.x -= c.speed * dt * v;
        if (c.x < -c.w / 100 - 0.2) c.x = 1.1;
        c.el.style.transform = `translateX(${(c.x * W).toFixed(1)}px)`;
      }
      for (const p of tinies) {
        p.x += p.sp * dt * v;
        if (p.x > 1.1) { p.x = -0.1; p.y = rand(0.12, 0.45); }
        p.el.style.transform = `translate(${(p.x * W).toFixed(1)}px, ${(p.y * H + Math.sin(t + p.y * 9) * 8).toFixed(1)}px) scale(${p.s}) rotate(${Math.sin(t * 0.8 + p.y * 5) * 6 - 6}deg)`;
      }
      if (sheet && !still) {
        // riding the wind
        const s = sheet;
        s.el.style.transform = `translate(${(Math.sin(t * 0.7 + s.ph) * 6).toFixed(1)}px, ${(Math.sin(t * 1.1 + s.ph) * 9).toFixed(1)}px) rotate(${(s.rot + Math.sin(t * 0.9 + s.ph) * 1.6).toFixed(2)}deg)`;
      }
      // banking with the flight
      if (!still) world.style.transform = `rotate(${(Math.sin(t * 0.25) * 1.4).toFixed(2)}deg) translateY(${(Math.sin(t * 0.4) * 1).toFixed(2)}%)`;
    },
    onTrack() { sheet?.el.remove(); sheet = null; },
    onReset() { sheet?.el.remove(); sheet = null; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
