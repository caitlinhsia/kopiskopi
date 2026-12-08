// Foggy Mirror: a steamed-up bathroom mirror under the vanity lights, the
// shower still running behind you. Each line is finger-written somewhere
// new in the fog, word by word as it's sung, and through the strokes you
// see the dim bathroom reflected behind. Water gathers and runs down from
// the letters, old lines slowly fog back over, steam keeps rolling in, and
// when the chorus comes a towel wipes a big clear swipe across the glass.
import { el, css, anim, rand, pick, clamp, sequencer, fontReady, useFonts, fitRows, measure } from './lib.js';

const HANDS = [
  { family: "'Caveat', cursive", weight: 700, k: 1 },
  { family: "'Gochi Hand', cursive", weight: 400, k: 0.9 },
  { family: "'Kalam', cursive", weight: 700, k: 0.85 },
  { family: "'Nanum Pen Script', cursive", weight: 400, k: 1.15 },
  { family: "'Permanent Marker', cursive", weight: 400, k: 0.8 },
];

css('mirror', `
.sc-mirror { overflow: hidden; background: #cfd6d3; }
.sc-mirror .bath { position: absolute; inset: -4%; transform-origin: 50% 50%; }
.sc-mirror .tiles { position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(90,100,98,.22) 2px, transparent 2px) 0 0 / var(--tl) calc(var(--tl) / 2),
    linear-gradient(rgba(90,100,98,.22) 2px, transparent 2px) 0 0 / var(--tl) calc(var(--tl) / 2),
    radial-gradient(ellipse at 50% 0%, #fbfcfa, #dfe5e2 55%, #b9c2bf); }
.sc-mirror .tiles::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 60%, rgba(30,40,40,.25)); }
.sc-mirror .bar { position: absolute; left: 50%; top: calc(var(--my) - var(--mh) / 2 - var(--mw) * .075); width: calc(var(--mw) * .8); height: calc(var(--mw) * .04); translate: -50% 0;
  border-radius: 99px; background: linear-gradient(#6d7479, #2e3337); box-shadow: 0 calc(var(--mw) * .01) calc(var(--mw) * .02) rgba(0,0,0,.3); display: flex; justify-content: space-around; align-items: center; padding: 0 3%; z-index: 2; }
.sc-mirror .bar i { width: calc(var(--mw) * .055); aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff, #ffe7b8 45%, #f2b860);
  box-shadow: 0 0 calc(var(--mw) * .03) rgba(255,214,140,.9), 0 0 calc(var(--mw) * .12) rgba(255,200,120,.45); }
.sc-mirror .glow { position: absolute; left: 50%; top: calc(var(--my) - var(--mh) / 2 - var(--mw) * .1); width: calc(var(--mw) * 1.3); height: calc(var(--mh) * .9); translate: -50% 0;
  background: radial-gradient(ellipse at 50% 0%, rgba(255,220,160,.5), transparent 70%); pointer-events: none; mix-blend-mode: soft-light; }
.sc-mirror .frame { position: absolute; left: 50%; top: var(--my); width: var(--mw); height: var(--mh); translate: -50% -50%; border-radius: calc(var(--mw) * .025); padding: calc(var(--mw) * .012);
  background: linear-gradient(135deg, #f6f8f9, #9aa5ab 35%, #edf1f2 55%, #7f8a90);
  box-shadow: 0 calc(var(--mw) * .025) calc(var(--mw) * .05) rgba(20,30,30,.35), 0 calc(var(--mw) * .006) calc(var(--mw) * .01) rgba(20,30,30,.3); }
.sc-mirror .glass { position: relative; width: 100%; height: 100%; border-radius: calc(var(--mw) * .015); overflow: hidden; background: #2b3a3d; }
.sc-mirror .refl { position: absolute; inset: -8%; }
.sc-mirror .refl .wall { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.25) 2px, transparent 2px) 0 0 / calc(var(--tl) * .8) calc(var(--tl) * .4),
  linear-gradient(rgba(0,0,0,.25) 2px, transparent 2px) 0 0 / calc(var(--tl) * .8) calc(var(--tl) * .4), linear-gradient(170deg, #4f6d70, #2f4649 60%, #1d2c2f); }
.sc-mirror .refl .door { position: absolute; left: 58%; top: 12%; width: 24%; height: 96%; background: linear-gradient(90deg, #3a2a20, #5a4232 50%, #3a2a20); box-shadow: inset 0 0 0 calc(var(--mw) * .008) #2a1d15; }
.sc-mirror .refl .door::after { content: ''; position: absolute; left: 10%; top: 52%; width: 7%; aspect-ratio: 1; border-radius: 50%; background: #d8c48a; }
.sc-mirror .refl .towel { position: absolute; left: 14%; top: 30%; width: 18%; height: 44%; border-radius: 6px 6px 3px 3px;
  background: repeating-linear-gradient(0deg, transparent 0 18%, rgba(255,255,255,.18) 18% 22%), linear-gradient(90deg, #9a5d55, #c47c70 50%, #9a5d55); }
.sc-mirror .refl .rail { position: absolute; left: 10%; top: 29%; width: 26%; height: 1.6%; border-radius: 99px; background: #b8c0c4; }
.sc-mirror .refl .lamp { position: absolute; left: 30%; top: -12%; width: 50%; height: 50%; background: radial-gradient(closest-side, rgba(255,226,170,.75), transparent); }
.sc-mirror .refl .curtain { position: absolute; right: -4%; top: 0; width: 16%; height: 100%; background: repeating-linear-gradient(90deg, #d9e2e2 0 8%, #b3bfc0 12%, #d9e2e2 16%); opacity: .7; }
.sc-mirror .refl .you { position: absolute; left: 34%; top: 46%; width: 30%; height: 80%; border-radius: 48% 48% 10% 10% / 30% 30% 10% 10%; background: radial-gradient(ellipse at 50% 18%, #2a2323 0 16%, transparent 17%), linear-gradient(#3b3232, #241e1e); opacity: .55; filter: blur(3px); }
.sc-mirror canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-mirror canvas:first-of-type { opacity: .94; }
.sc-mirror .sheen { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.12) 42%, transparent 52%); }
.sc-mirror .counter { position: absolute; left: 0; right: 0; top: calc(var(--my) + var(--mh) / 2 + var(--mw) * .05); bottom: 0; z-index: 3;
  background: linear-gradient(#f4f4f0, #d6d8d2 12%, #c5c8c1); box-shadow: 0 calc(var(--mw) * -.006) 0 #fff inset, 0 calc(var(--mw) * -.02) calc(var(--mw) * .04) rgba(0,0,0,.18); }
.sc-mirror .basin { position: absolute; left: 50%; top: 18%; width: calc(var(--mw) * .42); height: calc(var(--mw) * .1); translate: -50% 0; border-radius: 50%;
  background: radial-gradient(ellipse at 50% 70%, #8f9997, #dfe3e1 60%, #fff 75%); box-shadow: inset 0 calc(var(--mw) * .02) calc(var(--mw) * .03) rgba(0,0,0,.35); }
.sc-mirror .tap { position: absolute; left: 50%; top: -30%; width: calc(var(--mw) * .03); height: calc(var(--mw) * .08); translate: -50% 0; border-radius: 6px 6px 2px 2px; background: linear-gradient(90deg, #8c969b, #f3f6f7, #8c969b); }
.sc-mirror .cupx { position: absolute; left: calc(50% + var(--mw) * .3); top: -55%; width: calc(var(--mw) * .05); height: calc(var(--mw) * .09); border-radius: 3px 3px 8px 8px; background: linear-gradient(90deg, rgba(200,230,235,.7), rgba(255,255,255,.9), rgba(200,230,235,.7)); }
.sc-mirror .cupx::before { content: ''; position: absolute; left: 30%; bottom: 70%; width: 14%; height: 90%; background: #e8505b; border-radius: 3px; rotate: -8deg; }
.sc-mirror .steam { position: absolute; z-index: 4; width: 70vmax; height: 50vmax; border-radius: 50%; pointer-events: none; background: radial-gradient(closest-side, rgba(255,255,255,.55), transparent); filter: blur(30px); }
.sc-mirror .towelx { position: absolute; z-index: 5; left: 0; top: 0; width: calc(var(--mh) * .6); height: calc(var(--mh) * .45); border-radius: 18% 18% 22% 22%; pointer-events: none; opacity: 0;
  background: repeating-linear-gradient(90deg, transparent 0 2px, rgba(0,0,0,.05) 2px 4px), linear-gradient(90deg, #f3ece1, #fffaf2 40%, #e3dacb); box-shadow: 0 calc(var(--mw) * .03) calc(var(--mw) * .05) rgba(0,0,0,.35); }
.sc-mirror .towelx::after { content: ''; position: absolute; left: 0; right: 0; top: 70%; height: 10%; background: #6aa3b2; opacity: .8; }
`);

export default function mirror(root, ctx) {
  root.classList.add('sc-mirror');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Gochi+Hand', 'Kalam:wght@700', 'Nanum+Pen+Script');
  const bath = el('div', 'bath', root);
  el('div', 'tiles', bath);
  const glowEl = el('div', 'glow', bath);
  const bar = el('div', 'bar', bath);
  for (let i = 0; i < 5; i++) el('i', null, bar);
  const frame = el('div', 'frame', bath);
  const glass = el('div', 'glass', frame);
  const refl = el('div', 'refl', glass);
  ['wall', 'lamp', 'door', 'rail', 'towel', 'curtain', 'you'].forEach((c) => el('div', c, refl));
  const fogCv = el('canvas', null, glass);
  const beadCv = el('canvas', null, glass);
  el('div', 'sheen', glass);
  const counter = el('div', 'counter', bath);
  const basin = el('div', 'basin', counter);
  el('div', 'tap', basin);
  el('div', 'cupx', basin);
  const towel = el('div', 'towelx', root);
  const fg = fogCv.getContext('2d'), bg = beadCv.getContext('2d');
  const steams = still ? [] : [0, 1, 2].map((i) => {
    const s = el('div', 'steam', root);
    anim(s, [{ transform: `translate(${rand(-40, 10)}vmax, 70vh) scale(.7)`, opacity: 0 }, { opacity: 0.8, offset: 0.35 }, { transform: `translate(${rand(10, 50)}vmax, -60vh) scale(1.5)`, opacity: 0 }],
      { duration: rand(9000, 13000), delay: i * 3800, iterations: Infinity, easing: 'ease-in-out' });
    return s;
  });

  const seq = sequencer();
  let MW = 600, MH = 400, dpr = 1, t = 0, refog = 0.07, boost = 0;
  let words = [], reveals = [], drips = [], wipe = null, lastSlot = -1, hand = 0, lineStart = 0, plain = null;
  let lastChorus = null, burst = 0;

  const FOG = 'rgba(214,224,226,1)';
  function fogAll(alpha) {
    fg.globalCompositeOperation = 'source-over';
    fg.globalAlpha = alpha;
    const gr = fg.createLinearGradient(0, 0, 0, MH);
    gr.addColorStop(0, 'rgb(226,233,234)'); gr.addColorStop(1, 'rgb(205,216,218)');
    fg.fillStyle = gr;
    fg.fillRect(0, 0, MW, MH);
    fg.globalAlpha = 1;
  }
  // condensation: little beads that catch the light
  function beads(n, alpha = 1) {
    fg.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) {
      const x = rand(0, MW), y = rand(0, MH), r = rand(0.6, 2.4) * (rand() < 0.08 ? 2.2 : 1);
      fg.fillStyle = `rgba(150,170,175,${0.35 * alpha})`;
      fg.beginPath(); fg.arc(x + r * 0.2, y + r * 0.3, r, 0, 7); fg.fill();
      fg.fillStyle = `rgba(255,255,255,${0.75 * alpha})`;
      fg.beginPath(); fg.arc(x - r * 0.25, y - r * 0.25, r * 0.45, 0, 7); fg.fill();
    }
  }

  function size() {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    MW = Math.round(tall ? W * 0.9 : Math.min(W * 0.8, H * 0.68 * 1.6));
    MH = Math.round(tall ? H * 0.56 : MW / 1.6);
    root.style.setProperty('--mw', MW + 'px');
    root.style.setProperty('--mh', MH + 'px');
    root.style.setProperty('--my', Math.round(H * (tall ? 0.43 : 0.46) + H * 0.04) + 'px');
    root.style.setProperty('--tl', Math.round(Math.max(W, H) * 0.09) + 'px');
    const gw = glass.clientWidth, gh = glass.clientHeight;
    MW = gw || MW; MH = gh || MH;
    dpr = Math.min(2, devicePixelRatio || 1);
    for (const c of [fogCv, beadCv]) { c.width = MW * dpr; c.height = MH * dpr; }
    fg.setTransform(dpr, 0, 0, dpr, 0, 0);
    bg.setTransform(dpr, 0, 0, dpr, 0, 0);
    fogAll(1);
    beads(Math.round(MW * MH / 900));
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  // clear part of a word through the fog, left to right
  function clearWord(w, from, to) {
    fg.save();
    fg.globalCompositeOperation = 'destination-out';
    fg.translate(w.cx, w.cy); fg.rotate(w.rot); fg.translate(-w.cx, -w.cy);
    fg.beginPath();
    fg.rect(w.x + w.w * from - w.size * 0.2, w.y - w.size, w.w * (to - from) + w.size * 0.4, w.size * 2);
    fg.clip();
    fg.font = w.font;
    fg.textBaseline = 'middle';
    fg.lineJoin = 'round';
    fg.lineWidth = w.size * 0.03 * w.weight;
    fg.fillStyle = fg.strokeStyle = 'rgba(0,0,0,.97)';
    fg.fillText(w.text, w.x, w.y);
    fg.strokeText(w.text, w.x, w.y);
    fg.restore();
  }

  function startWord(i) {
    const w = words[i];
    if (!w || w.started) return;
    w.started = true;
    reveals.push({ w, p: 0, wait: burst + (wipe ? 1 - wipe.p : 0) * 0.9, dur: clamp(w.text.length * 0.07, 0.22, 0.6) });
  }

  async function layout(l) {
    const H = l.isChorus ? HANDS[0] : HANDS[hand++ % HANDS.length];
    await fontReady(H.family, H.weight);
    // somewhere new on the glass each line
    const slots = [[0.08, 0.08], [0.42, 0.1], [0.12, 0.45], [0.38, 0.5], [0.22, 0.25]];
    let si; do { si = Math.floor(rand(0, slots.length)); } while (si === lastSlot);
    lastSlot = si;
    const chorus = !!l.isChorus;
    const bw = MW * (chorus ? 0.84 : rand(0.5, 0.62)), bh = MH * (chorus ? 0.6 : rand(0.36, 0.46));
    let x0 = chorus ? MW * 0.08 : MW * slots[si][0] + rand(-0.03, 0.03) * MW, y0 = chorus ? MH * 0.18 : MH * slots[si][1];
    x0 = clamp(x0, MW * 0.04, MW * 0.96 - bw); y0 = clamp(y0, MH * 0.05, MH * 0.95 - bh);
    const fit = fitRows(l.text, { family: H.family, weight: H.weight, maxWidth: bw, maxHeight: bh, maxSize: MH * 0.2 * H.k, minSize: 14, lineHeight: 1.1 });
    const rot = (chorus ? rand(-2, 2) : rand(-7, 7)) * Math.PI / 180;
    const finger = rand(0.8, 1.5);
    const font = fit.font, size = fit.size, out = [];
    const lw = l.words;
    let wi = 0;
    fit.rows.forEach((row, ri) => {
      const rw = measure(row, font);
      let x = x0 + (chorus ? (bw - rw) / 2 : rand(0, Math.max(0, bw - rw) * 0.4));
      const y = y0 + size * 0.6 + ri * size * 1.1;
      for (const part of row.split(/\s+/).filter(Boolean)) {
        const w = measure(part, font);
        out.push({ text: part, x, y, w, size, font, weight: (H.weight > 500 ? 1.1 : 1) * finger, rot, cx: x0 + bw / 2, cy: y0 + bh / 2, kw: l.kw?.[wi], started: false });
        x += w + measure(' ', font);
        wi++;
      }
    });
    return out;
  }

  function doWipe() {
    if (still) { fogAll(0.0); return; }
    // a towel sweeps across the glass, clearing a wide arc behind it
    const gb = glass.getBoundingClientRect(), rb = root.getBoundingClientRect();
    wipe = { p: 0, ox: gb.left - rb.left, oy: gb.top - rb.top, last: null };
    towel.style.opacity = 1;
  }
  function wipeAt(p) {
    const x = MW * (-0.1 + p * 1.2), y = MH * (0.62 - Math.sin(p * Math.PI) * 0.34);
    return { x, y };
  }

  async function onLine(l) {
    const alive = seq.next();
    const chorus = !!l.isChorus;
    if (chorus && lastChorus === false) doWipe();
    if (!l.isGap) lastChorus = chorus;
    words = []; plain = null;
    // breath on the glass: the last line fogs over before the next is written
    burst = still ? 0 : 0.55;
    if (l.isGap) { boost = 1; return; }
    const ws = await layout(l);
    if (!alive()) return;
    words = ws;
    lineStart = t;
    plain = l.wordTimes?.length ? null : { gap: clamp(l.duration / 1000 * 0.6, 0.6, 3) / Math.max(1, ws.length) };
    if (plain) startWord(0);
    else if (said >= 0) for (let i = 0; i <= said; i++) startWord(i);
  }
  let said = -1;

  return {
    meta: 'dark',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) startWord(i); },
    onTick({ dt }) {
      if (!dt) return;
      t += dt;
      // the fog creeps back over everything, faster while the steam's thick
      boost = Math.max(0, boost - dt * 0.3);
      fogAll(dt * (refog + boost * 0.1) + (burst > 0 && !wipe ? dt * 4 : 0));
      if (!wipe) burst = Math.max(0, burst - dt);
      if (Math.random() < dt * 6) beads(3, 0.6);
      if (plain) { const n = Math.floor((t - lineStart) / plain.gap) + 1; for (let i = 0; i < n; i++) startWord(i); }
      for (const r of reveals) {
        if (r.wait > 0) { r.wait -= dt; continue; }
        const np = Math.min(1, r.p + dt / r.dur);
        clearWord(r.w, Math.max(0, r.p - 0.005), np);
        if (np >= 1 && r.p < 1) {
          // water gathers under the stroke and runs
          const n = (r.w.kw ? 2 : 0) + (Math.random() < 0.35 ? 1 : 0);
          for (let k = 0; k < n; k++) drips.push({ x: r.w.x + rand(0.1, 0.9) * r.w.w, y: r.w.y + r.w.size * 0.35, v: 0, wait: rand(0.2, 1.5), life: rand(0.8, 2.4), r: rand(1.4, 2.6) * Math.max(1, r.w.size / 60), w: r.w });
        }
        r.p = np;
      }
      reveals = reveals.filter((r) => r.p < 1);
      // drips: pause, then run down, wobbling, cutting a clear line
      bg.clearRect(0, 0, MW, MH);
      fg.save();
      fg.globalCompositeOperation = 'destination-out';
      for (const d of drips) {
        if (d.wait > 0) { d.wait -= dt; continue; }
        d.v = Math.min(MH * 0.12, d.v + dt * MH * 0.05);
        const ny = d.y + d.v * dt, nx = d.x + Math.sin(ny * 0.05) * 0.4;
        fg.strokeStyle = 'rgba(0,0,0,.85)'; fg.lineWidth = d.r * 1.2; fg.lineCap = 'round';
        fg.beginPath(); fg.moveTo(d.x, d.y); fg.lineTo(nx, ny); fg.stroke();
        d.x = nx; d.y = ny; d.life -= dt;
        bg.fillStyle = 'rgba(255,255,255,.8)';
        bg.beginPath(); bg.arc(d.x - d.r * 0.3, d.y - d.r * 0.2, d.r * 0.5, 0, 7); bg.fill();
        bg.fillStyle = 'rgba(40,60,62,.5)';
        bg.beginPath(); bg.arc(d.x, d.y + d.r * 0.3, d.r, 0, Math.PI); bg.fill();
      }
      fg.restore();
      drips = drips.filter((d) => d.life > 0 && d.y < MH + 10);
      if (wipe) {
        wipe.p = Math.min(1, wipe.p + dt / 0.9);
        const a = wipeAt(wipe.p);
        fg.save();
        fg.globalCompositeOperation = 'destination-out';
        fg.strokeStyle = 'rgba(0,0,0,.95)';
        fg.lineWidth = MH * 0.42; fg.lineCap = 'round';
        fg.shadowColor = '#000'; fg.shadowBlur = MH * 0.08;
        const b = wipe.last || a;
        fg.beginPath(); fg.moveTo(b.x, b.y); fg.lineTo(a.x, a.y); fg.stroke();
        fg.restore();
        wipe.last = a;
        towel.style.transform = `translate(${wipe.ox + a.x - towel.offsetWidth / 2}px, ${wipe.oy + a.y - towel.offsetHeight / 2}px) rotate(${(wipe.p - 0.5) * 40}deg)`;
        if (wipe.p >= 1) { wipe = null; towel.style.opacity = 0; burst = Math.max(burst, 0.7); }
      }
      // standing at the sink: a slow sway, and the reflection moves against it (depth)
      if (!still) {
        const sx = Math.sin(t * 0.23) * 1.2, sy = Math.sin(t * 0.17) * 0.6;
        bath.style.transform = `translate(${sx}%, ${sy}%) scale(1.02)`;
        refl.style.transform = `translate(${-sx * 2.4}%, ${-sy * 1.6}%)`;
      }
    },
    onBeat(b) { if (b.bar === 0 && !still) anim(glowEl, [{ opacity: 1 }, { opacity: 0.75 + 0.25 * (1 - b.level) }, { opacity: 1 }], 400); },
    onTrack() { fogAll(1); beads(400); drips = []; reveals = []; },
    onReset() { words = []; reveals = []; },
    destroy() { seq.cancel(); ro.disconnect(); steams.forEach((s) => s.remove()); towel.remove(); },
  };
}
