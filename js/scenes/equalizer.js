// Equalizer: a hi-fi stack on a shelf, slowly turning in the lamp light.
// Up top the receiver's two VU needles swing with the music and the tuning
// pointer drifts along the dial; in the middle the graphic equalizer's LED
// bars dance, and the words are spelt out in brighter segments across the
// bars: sometimes the word being sung filling the grid, sometimes the whole
// line sliding through it like a marquee, set high or low, in a different
// face. The bar colours change with each section. Below, the deck's VFD
// scrolls the whole line. Chorus = the bars go peak-red; gaps = just the bars.
import { el, css, svg, sequencer, canvas, clamp, noise, rand, pick, room } from './lib.js';

css('equalizer', `
.sc-equalizer .kk-stage { perspective: 1400px; }
.sc-equalizer .stack { position: relative; width: var(--sw); display: grid; gap: calc(var(--sw) * .012); transform-style: preserve-3d; transform: rotateX(4deg) rotateY(var(--ry, 0deg)); }
.sc-equalizer .unit { position: relative; border-radius: calc(var(--sw) * .01); background: linear-gradient(#3d4046, #26282c 60%, #1d1f22);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -2px 0 rgba(0,0,0,.4), 0 calc(var(--sw) * .012) calc(var(--sw) * .025) rgba(0,0,0,.55); }
.sc-equalizer .unit::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 3px); pointer-events: none; }
.sc-equalizer .unit::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: linear-gradient(100deg, transparent calc(var(--sheen) - 18%), rgba(255,255,255,.07) var(--sheen), transparent calc(var(--sheen) + 18%)); }
.sc-equalizer .rx { height: calc(var(--sw) * .17); display: grid; grid-template-columns: 1fr 1.6fr 1fr; gap: 3%; padding: 1.6% 3%; align-items: center; }
.sc-equalizer .vu { position: relative; height: 82%; border-radius: calc(var(--sw) * .005); background: radial-gradient(ellipse at 50% 120%, #fff4c9, #e8c97a 70%, #b8923e); box-shadow: inset 0 0 calc(var(--sw) * .012) rgba(80,40,0,.6), 0 0 0 calc(var(--sw) * .004) #111; overflow: hidden; }
.sc-equalizer .vu svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-equalizer .vu .pk { position: absolute; right: 6%; top: 10%; width: calc(var(--sw) * .01); aspect-ratio: 1; border-radius: 50%; background: #5a1a12; }
.sc-equalizer .vu .pk.on { background: #ff3b2f; box-shadow: 0 0 8px #ff3b2f; }
.sc-equalizer .dial { position: relative; height: 56%; border-radius: calc(var(--sw) * .004); background: linear-gradient(#071016, #0b1a22); box-shadow: inset 0 0 0 calc(var(--sw) * .003) #000; overflow: hidden; }
.sc-equalizer .dial .scale { position: absolute; inset: 18% 4% 40%; display: flex; justify-content: space-between; color: rgba(120,220,255,.7); font: 500 calc(var(--sw) * .013) / 1 'DM Mono', monospace; }
.sc-equalizer .dial .ticks { position: absolute; left: 4%; right: 4%; bottom: 18%; height: 18%; background: repeating-linear-gradient(90deg, rgba(120,220,255,.55) 0 1px, transparent 1px 2.5%); }
.sc-equalizer .dial .ptr { position: absolute; top: 8%; bottom: 8%; width: calc(var(--sw) * .004); background: #ff6a3c; box-shadow: 0 0 8px #ff6a3c; }
.sc-equalizer .brand { position: absolute; left: 50%; bottom: 6%; translate: -50% 0; color: #aab0b8; font: 700 calc(var(--sw) * .012) / 1 'Inter Tight', sans-serif; letter-spacing: .4em; white-space: nowrap; }
.sc-equalizer .eq { padding: 2.2% 3% 2.6%; }
.sc-equalizer .glass { position: relative; aspect-ratio: var(--ga, 3.1); border-radius: calc(var(--sw) * .006); background: #050607; box-shadow: inset 0 0 0 calc(var(--sw) * .004) #0c0d0f, inset 0 calc(var(--sw) * .01) calc(var(--sw) * .02) rgba(0,0,0,.8); overflow: hidden; }
.sc-equalizer .glass canvas { position: absolute; inset: 0; }
.sc-equalizer .glass::after { content: ''; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255,255,255,.07), transparent 35%); pointer-events: none; }
.sc-equalizer .hz { display: flex; justify-content: space-between; padding: .8% 1% 0; color: #8a9098; font: 500 calc(var(--sw) * .011) / 1 'DM Mono', monospace; }
.sc-equalizer .deck { height: calc(var(--sw) * .1); display: grid; grid-template-columns: 1fr auto auto; gap: 3%; align-items: center; padding: 0 3%; }
.sc-equalizer .vfd { position: relative; height: 62%; border-radius: calc(var(--sw) * .005); background: #04100e; overflow: hidden; box-shadow: inset 0 0 0 calc(var(--sw) * .003) #0c0d0f; }
.sc-equalizer .vfd span { position: absolute; top: 50%; left: 0; translate: 0 -50%; white-space: nowrap; color: #6ff7e0; font: 400 var(--vs, 30px)/1 'VT323', monospace; letter-spacing: .08em; text-shadow: 0 0 .3em rgba(111,247,224,.7); }
.sc-equalizer .knob { position: relative; height: calc(var(--sw) * .07); aspect-ratio: 1; border-radius: 50%; background: repeating-conic-gradient(#8a8f96 0 4deg, #5d6268 4deg 8deg); box-shadow: 0 calc(var(--sw) * .006) calc(var(--sw) * .01) rgba(0,0,0,.6), inset 0 0 0 calc(var(--sw) * .007) #44484e; }
.sc-equalizer .knob::after { content: ''; position: absolute; left: 50%; top: 12%; width: 6%; height: 26%; translate: -50% 0; background: #ff7a3c; border-radius: 2px; }
.sc-equalizer.tall .rx { height: calc(var(--sw) * .3); grid-template-columns: 1fr 1fr; grid-template-rows: 1fr auto; }
.sc-equalizer.tall .dial { grid-column: 1 / -1; height: calc(var(--sw) * .07); }
.sc-equalizer.tall .brand, .sc-equalizer.tall .hz, .sc-equalizer.tall .dial .scale { font-size: calc(var(--sw) * .022); }
.sc-equalizer.tall .deck { height: calc(var(--sw) * .17); }
.sc-equalizer.tall .knob { height: calc(var(--sw) * .11); }
`);

const SCHEMES = {
  classic: (f) => (f > 0.8 ? '#ff4b2f' : f > 0.6 ? '#ffc23a' : '#3fe08a'),
  ice: (f) => (f > 0.8 ? '#ffffff' : f > 0.5 ? '#9fe8ff' : '#2fa8ff'),
  sunset: (f) => (f > 0.75 ? '#ffd24a' : f > 0.45 ? '#ff7a3c' : '#e8336f'),
  amber: (f) => (f > 0.85 ? '#fff0b0' : '#ffb02e'),
  violet: (f) => (f > 0.8 ? '#ffffff' : f > 0.5 ? '#ff7ae0' : '#8a5cff'),
};
const FONTS = [["'Archivo Black'", 400, 0.9], ["'Bebas Neue'", 400, 1.05], ["'Press Start 2P'", 400, 0.62], ["'Fredoka'", 700, 0.92]];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const LIT = ['#fffbe6', '#bff6ff', '#ffd6f0', '#e6ffd0', '#ffe2a8', '#ffffff'];
const VFD = ['#6ff7e0', '#7fd0ff', '#ffb35a', '#b6ff7a', '#ff8ad0'];
const INS = ['sweep', 'rise', 'drop', 'flash', 'scatter'];

export default function equalizer(root, ctx) {
  root.classList.add('sc-equalizer');
  const { stage } = room(root, { wall: 'radial-gradient(ellipse at 30% 20%, #2a2420, #100d0b 70%)', light: ['28%', '-10%'], lightColor: 'rgba(255, 210, 150, .28)', floor: 'linear-gradient(#3b2a1d, #160f0a)', floorHeight: '26%', vignette: 0.65 });
  const stack = el('div', 'stack kk-obj', stage);
  // receiver: two VU meters and a tuning dial
  const rx = el('div', 'unit rx', stack);
  const vus = [0, 1].map((i) => {
    const v = el('div', 'vu', i ? null : rx);
    const s = svg('svg', { viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, v);
    for (let k = 0; k <= 10; k++) {
      const a = (-50 + k * 10) * Math.PI / 180;
      svg('line', { x1: 50 + Math.sin(a) * 40, y1: 66 - Math.cos(a) * 40, x2: 50 + Math.sin(a) * (k % 5 ? 44 : 47), y2: 66 - Math.cos(a) * (k % 5 ? 44 : 47), stroke: k > 7 ? '#b3261e' : '#2a1d0c', 'stroke-width': k % 5 ? 0.7 : 1.2 }, s);
    }
    svg('path', { d: 'M 22 38 A 40 40 0 0 1 78 38', fill: 'none', stroke: '#2a1d0c', 'stroke-width': 0.6 }, s);
    const tx = svg('text', { x: 50, y: 50, 'text-anchor': 'middle', 'font-size': 7, 'font-family': 'DM Mono, monospace', fill: '#2a1d0c' }, s);
    tx.textContent = i ? 'R  VU' : 'L  VU';
    const needle = svg('line', { x1: 50, y1: 66, x2: 50, y2: 20, stroke: '#1a1208', 'stroke-width': 1, 'stroke-linecap': 'round' }, s);
    const pk = el('div', 'pk', v);
    return { v, needle, pk, a: -50, va: 0 };
  });
  const dial = el('div', 'dial', rx);
  const sc = el('div', 'scale', dial);
  ['88', '92', '96', '100', '104', '108'].forEach((f) => el('span', '', sc, f));
  el('div', 'ticks', dial);
  const ptr = el('div', 'ptr', dial);
  rx.appendChild(vus[1].v);
  el('div', 'brand', rx, 'KOPI · STEREO RECEIVER');
  // equalizer
  const eq = el('div', 'unit eq', stack);
  const glass = el('div', 'glass', eq);
  const cv = canvas(glass);
  const hz = el('div', 'hz', eq);
  ['31', '63', '125', '250', '500', '1K', '2K', '4K', '8K', '16K'].forEach((f) => el('span', '', hz, f));
  // deck
  const deck = el('div', 'unit deck', stack);
  const vfd = el('div', 'vfd', deck);
  const vtxt = el('span', '', vfd);
  const knobs = [0, 1].map(() => el('div', 'knob', deck));
  const seq = sequencer();
  const mask = document.createElement('canvas');
  const mg = mask.getContext('2d', { willReadFrequently: true });
  let COLS = 31, ROWS = 18, lit = null, levels = new Array(64).fill(0), peaks = new Array(64).fill(0), t = 0, chorus = false, kick = 0, vAnim = null;
  let mode = 'word', font = FONTS[0], band = 0.5, scheme = SCHEMES.classic, marquee = null, tune = 0.3;
  // this line's look: lit colour, glow, how dim the rest goes, slant, sideways spot, entrance
  let look = { lit: LIT[0], glow: 0.7, dim: 0.3, ang: 0, xc: 0.5, inn: 'sweep' }, reveal = 1, ghost = null, ghostAge = 0, scat = null;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--ga', tall ? '1.15' : '3.1');
    // landscape: the stack is about 0.68 of its width tall
    root.style.setProperty('--sw', Math.round(tall ? Math.min(W * 0.94, H * 0.8 / 1.45) : Math.min(W * 0.84, H * 0.8 / 0.68)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function grid() {
    const { w, h } = cv;
    COLS = w < 500 ? 21 : 37;
    ROWS = clamp(Math.round(COLS * (h / w) * 1.6), 12, 26);
  }

  /** Writes text into the bar grid's mask: `scale` of the rows, centred on `band` (0 top, 1 bottom). */
  function setMask(word, scale = 0.9) {
    grid();
    mask.width = COLS; mask.height = ROWS;
    mg.clearRect(0, 0, COLS, ROWS);
    if (!word) { lit = null; return; }
    const [fam, wt, k] = font;
    let fs = ROWS * scale * k;
    mg.font = `${wt} ${fs}px ${fam}`;
    const w0 = mg.measureText(word).width;
    if (w0 > COLS * 0.96) fs *= (COLS * 0.96) / w0;
    mg.font = `${wt} ${fs}px ${fam}`;
    mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillStyle = '#fff';
    const cy = clamp(ROWS * band, fs * 0.55, ROWS - fs * 0.55);
    const ww = Math.min(COLS * 0.96, mg.measureText(word).width);
    const cx = clamp(COLS * look.xc, ww / 2 + 0.5, COLS - ww / 2 - 0.5);
    mg.save();
    mg.translate(cx, cy + fs * 0.06);
    mg.rotate(look.ang * Math.PI / 180);
    mg.fillText(word, 0, 0);
    mg.restore();
    read();
    // each new word comes in its own way
    reveal = still.matches ? 1 : 0;
    scat = look.inn === 'scatter' ? Array.from({ length: COLS }, () => Math.random()) : null;
  }
  function read() {
    const d = mg.getImageData(0, 0, COLS, ROWS).data;
    lit = new Uint8Array(COLS * ROWS);
    for (let i = 0; i < COLS * ROWS; i++) lit[i] = d[i * 4 + 3] > 90 ? 1 : 0;
  }
  /** The whole line, set once into a long strip that slides through the grid. */
  function setMarquee(text) {
    grid();
    const [fam, wt, k] = font;
    const fs = Math.max(7, ROWS * 0.5 * k);
    const c = document.createElement('canvas');
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = `${wt} ${fs}px ${fam}`;
    const tw = Math.ceil(g.measureText(text).width) + 2;
    c.width = tw; c.height = ROWS;
    g.font = `${wt} ${fs}px ${fam}`;
    g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(text, 1, clamp(ROWS * band, fs * 0.55, ROWS - fs * 0.55) + fs * 0.06);
    const d = g.getImageData(0, 0, tw, ROWS).data;
    const bits = new Uint8Array(tw * ROWS);
    for (let i = 0; i < tw * ROWS; i++) bits[i] = d[i * 4 + 3] > 90 ? 1 : 0;
    marquee = { bits, tw, x: COLS, speed: Math.max(6, (tw + COLS) / Math.max(2.5, (lineDur || 4000) / 1000 * 0.9)) };
    mask.width = COLS; mask.height = ROWS;
  }
  function marqueeStep(dt) {
    if (!marquee) return;
    marquee.x -= marquee.speed * dt;
    if (marquee.x < -marquee.tw) marquee.x = COLS;
    lit = new Uint8Array(COLS * ROWS);
    const off = Math.round(marquee.x);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const sx = c - off; if (sx >= 0 && sx < marquee.tw) lit[r * COLS + c] = marquee.bits[r * marquee.tw + sx]; }
  }

  function vfdShow(text) {
    vfd.style.setProperty('--vs', vfd.clientHeight * 0.78 + 'px');
    vtxt.textContent = text.toUpperCase();
    vAnim?.cancel();
    const W = vfd.clientWidth, tw = vtxt.scrollWidth;
    if (tw > W * 0.96) vAnim = vtxt.animate([{ transform: `translateX(${W * 0.3}px)` }, { transform: `translateX(${W * 0.7 - tw}px)` }], { duration: Math.max(2000, tw * 12), fill: 'forwards', easing: 'linear' });
    else vtxt.style.transform = `translateX(${(W - tw) / 2}px)`;
  }

  let words = [], lineDur = 4000, sinceScheme = 0;
  function onLine(l) {
    seq.next();
    chorus = l.isChorus;
    words = l.words || [];
    lineDur = l.duration || 4000;
    marquee = null;
    // the old words fall out of the bars
    if (lit) { ghost = lit; ghostAge = 0; }
    look = {
      lit: chorus ? '#ffe9d6' : pick(LIT),
      glow: rand(0.3, 1.3),
      dim: rand(0.15, 0.5),
      ang: chorus || Math.random() < 0.4 ? 0 : rand(-10, 10),
      xc: pick([0.5, 0.5, 0.36, 0.64]),
      inn: pick(INS),
    };
    vtxt.style.color = pick(VFD);
    vtxt.style.textShadow = `0 0 .3em ${vtxt.style.color}`;
    if (l.isGap) { setMask(''); vfdShow('— instrumental —'); scheme = pick(Object.values(SCHEMES)); return; }
    vfdShow(l.text);
    // a new look every few lines: colours, face, where the words sit
    if (++sinceScheme >= 3 || chorus) { sinceScheme = 0; scheme = chorus ? SCHEMES.classic : pick(Object.values(SCHEMES)); }
    font = chorus ? FONTS[0] : pick(FONTS);
    const timed = !!l.wordTimes?.length;
    mode = chorus ? 'word' : timed && words.length > 2 && Math.random() < 0.35 ? 'marquee' : 'word';
    band = mode === 'marquee' ? pick([0.3, 0.5, 0.7]) : pick([0.5, 0.5, 0.35, 0.65]);
    if (mode === 'marquee') { setMarquee(l.text.toUpperCase()); return; }
    setMask(timed ? '' : (words[0] || '').toUpperCase(), band === 0.5 ? 0.9 : 0.62);
    if (!timed) words.forEach((w, i) => setTimeout(() => setMask(w.toUpperCase(), band === 0.5 ? 0.9 : 0.62), i * clamp(l.duration / words.length, 120, 600)));
  }

  return {
    meta: 'light',
    onLine,
    onWord({ word }) { if (mode === 'word') setMask((word || '').toUpperCase().replace(/[^A-Z0-9'!?&]/g, ''), band === 0.5 ? 0.9 : 0.62); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt, beat, playing }) {
      t += dt;
      kick *= Math.pow(0.02, dt);
      if (!still.matches) {
        root.style.setProperty('--ry', (Math.sin(t * 0.18) * 7).toFixed(2) + 'deg');
        root.style.setProperty('--sheen', (50 + Math.sin(t * 0.18) * 40).toFixed(1) + '%');
      }
      knobs.forEach((k, i) => (k.style.rotate = (Math.sin(t * 0.3 + i) * 40 + beat.energy * 30).toFixed(1) + 'deg'));
      // tuning pointer drifts like someone's hunting for a station
      tune += (noise(t * 0.15, 3) * 0.004) * (playing ? 1 : 0);
      tune = clamp(tune, 0.08, 0.92);
      ptr.style.left = (tune * 100).toFixed(2) + '%';
      if (mode === 'marquee' && playing) marqueeStep(dt);
      if (playing) { reveal = Math.min(1, reveal + dt / 0.32); ghostAge += dt; }
      if (ghostAge > 0.45) ghost = null;
      const re = 1 - (1 - reveal) ** 3;
      const { g, w, h } = cv;
      if (!w) return;
      if (!mask.width) setMask('');
      g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
      const cw = w / COLS, rh = h / ROWS;
      let sumL = 0, sumR = 0;
      for (let c = 0; c < COLS; c++) {
        const f = c / COLS;
        const target = playing ? clamp((0.85 - f * 0.45) * (0.45 + beat.energy * 0.5) + noise(t * 2.2 + c * 0.7, c) * 0.22 + kick * (1 - f) * 0.35, 0.04, 1) : 0.03;
        levels[c] += (target - levels[c]) * Math.min(1, dt * 14);
        peaks[c] = Math.max(peaks[c] - dt * 0.5, levels[c]);
        if (c < COLS / 2) sumL += levels[c]; else sumR += levels[c];
        const n = Math.round(levels[c] * ROWS), pk = Math.min(ROWS - 1, Math.round(peaks[c] * ROWS));
        for (let r = 0; r < ROWS; r++) {
          const fromBottom = ROWS - 1 - r;
          const on = fromBottom < n;
          // entrance: which lit cells are showing yet
          let isLit = 0;
          if (lit) {
            if (look.inn === 'drop') { const sr = r + Math.round((1 - re) * ROWS * 0.6); isLit = sr < ROWS ? lit[sr * COLS + c] : 0; }
            else {
              isLit = lit[r * COLS + c];
              if (isLit && look.inn === 'sweep' && c / COLS > re) isLit = 0;
              if (isLit && look.inn === 'rise' && fromBottom / ROWS > re) isLit = 0;
              if (isLit && look.inn === 'scatter' && scat && scat[c] > re) isLit = 0;
            }
          }
          // exit: last line's letters sliding down and away
          const gsrc = ghost && r - Math.round(ghostAge * ROWS * 1.6);
          const isGhost = !isLit && ghost && gsrc >= 0 && ghost[gsrc * COLS + c];
          let col;
          if (isLit) col = look.lit;
          else if (isGhost) col = look.lit;
          else if (on) col = chorus ? (fromBottom > ROWS * 0.6 ? '#ff3b2f' : '#ff7a3c') : scheme(fromBottom / ROWS);
          else if (fromBottom === pk) col = '#ffc23a';
          else col = 'rgba(80,90,100,.16)';
          g.fillStyle = col;
          g.globalAlpha = isGhost ? 0.5 * (1 - ghostAge / 0.45) : lit && !isLit ? look.dim : 1;
          const flashK = look.inn === 'flash' ? 1 + (1 - re) * 3 : 1;
          if (isLit) { g.shadowColor = look.lit; g.shadowBlur = cw * look.glow * flashK; } else g.shadowBlur = 0;
          g.fillRect(c * cw + cw * 0.1, r * rh + rh * 0.14, cw * 0.8, rh * 0.72);
        }
      }
      g.shadowBlur = 0;
      g.globalAlpha = 1;
      // VU needles: a little mass, so they overshoot and settle
      [sumL / (COLS / 2), sumR / (COLS / 2)].forEach((lv, i) => {
        const m = vus[i];
        const target = -50 + clamp(lv * 1.4 + kick * 0.15, 0, 1) * 100;
        m.va += (target - m.a) * 60 * dt; m.va *= Math.pow(0.002, dt); m.a += m.va * dt;
        m.a = clamp(m.a, -52, 52);
        m.needle.setAttribute('transform', `rotate(${m.a.toFixed(1)} 50 66)`);
        m.pk.classList.toggle('on', m.a > 34);
      });
    },
    onTrack() { setMask(''); marquee = null; },
    destroy() { seq.cancel(); cv.destroy(); ro.disconnect(); vAnim?.cancel(); },
  };
}
