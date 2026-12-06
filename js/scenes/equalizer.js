// Equalizer: the front of an old hi-fi. The graphic equalizer's LED bars
// dance to the beat, and each word as it's sung is spelt out in brighter
// segments across the bars. The whole line scrolls on the little VFD
// readout below. Chorus = the bars go peak-red; gaps = just the bars.
import { el, css, sequencer, canvas, clamp, noise, rand } from './lib.js';

css('equalizer', `
.sc-equalizer { background: linear-gradient(#26282c, #121315); overflow: hidden; }
.sc-equalizer .face { position: absolute; inset: 4% 4% 6%; border-radius: 1.4vmin; background: linear-gradient(#3a3d42, #24262a);
  box-shadow: inset 0 .4vmin 0 rgba(255,255,255,.12), 0 2vmin 3vmin rgba(0,0,0,.6); }
.sc-equalizer .face::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 1px, transparent 1px 3px); }
.sc-equalizer .glass { position: absolute; left: 5%; right: 5%; top: 7%; height: 66%; border-radius: .8vmin; background: #050607; box-shadow: inset 0 0 0 .4vmin #0c0d0f; overflow: hidden; }
.sc-equalizer .glass canvas { position: absolute; inset: 0; }
.sc-equalizer .vfd { position: absolute; left: 5%; right: 30%; bottom: 8%; height: 13%; border-radius: .6vmin; background: #04100e; overflow: hidden; box-shadow: inset 0 0 0 .3vmin #0c0d0f; }
.sc-equalizer .vfd span { position: absolute; top: 50%; left: 0; translate: 0 -50%; white-space: nowrap; color: #6ff7e0; font: 400 var(--vs, 30px)/1 'VT323', monospace; letter-spacing: .08em; text-shadow: 0 0 .3em rgba(111,247,224,.7); }
.sc-equalizer .knob { position: absolute; bottom: 7%; width: 8vmin; aspect-ratio: 1; border-radius: 50%; background: repeating-conic-gradient(#8a8f96 0 4deg, #5d6268 4deg 8deg); box-shadow: 0 .6vmin 1vmin rgba(0,0,0,.6), inset 0 0 0 .8vmin #44484e; }
.sc-equalizer .knob::after { content: ''; position: absolute; left: 50%; top: 12%; width: .6vmin; height: 26%; translate: -50% 0; background: #ff7a3c; border-radius: .3vmin; }
.sc-equalizer .lbl { position: absolute; left: 5%; top: 1.5%; color: #9aa0a8; font: 700 clamp(9px, 1.5vmin, 13px) 'Schibsted Grotesk', sans-serif; letter-spacing: .35em; }
`);

export default function equalizer(root, ctx) {
  root.classList.add('sc-equalizer');
  const face = el('div', 'face', root);
  el('div', 'lbl', face, 'GRAPHIC EQUALIZER · 31 BAND');
  const glass = el('div', 'glass', face);
  const cv = canvas(glass);
  const vfd = el('div', 'vfd', face);
  const vtxt = el('span', '', vfd);
  const knobs = [74, 86].map((x) => { const k = el('div', 'knob', face); k.style.left = x + '%'; return k; });
  const seq = sequencer();
  const mask = document.createElement('canvas');
  const mg = mask.getContext('2d', { willReadFrequently: true });
  let COLS = 31, ROWS = 18, lit = null, levels = new Array(64).fill(0), peaks = new Array(64).fill(0), t = 0, chorus = false, kick = 0, vAnim = null;

  function grid() {
    const { w, h } = cv;
    COLS = w < 500 ? 21 : 31;
    ROWS = Math.round(COLS * (h / w) * 1.6);
    ROWS = clamp(ROWS, 12, 26);
  }

  function setWord(word) {
    grid();
    mask.width = COLS; mask.height = ROWS;
    mg.clearRect(0, 0, COLS, ROWS);
    if (!word) { lit = null; return; }
    // fit the word into the bar grid as big as it'll go
    let fs = ROWS * 0.9;
    mg.font = `400 ${fs}px 'Archivo Black'`;
    const w0 = mg.measureText(word).width;
    if (w0 > COLS * 0.96) fs *= (COLS * 0.96) / w0;
    mg.font = `400 ${fs}px 'Archivo Black'`;
    mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillStyle = '#fff';
    mg.fillText(word, COLS / 2, ROWS / 2 + fs * 0.06);
    const d = mg.getImageData(0, 0, COLS, ROWS).data;
    lit = new Uint8Array(COLS * ROWS);
    for (let i = 0; i < COLS * ROWS; i++) lit[i] = d[i * 4 + 3] > 90 ? 1 : 0;
  }

  function vfdShow(text) {
    vfd.style.setProperty('--vs', vfd.clientHeight * 0.75 + 'px');
    vtxt.textContent = text.toUpperCase();
    vAnim?.cancel();
    const W = vfd.clientWidth, tw = vtxt.scrollWidth;
    if (tw > W * 0.96) vAnim = vtxt.animate([{ transform: `translateX(${W * 0.3}px)` }, { transform: `translateX(${W * 0.7 - tw}px)` }], { duration: Math.max(2000, tw * 12), fill: 'forwards', easing: 'linear' });
    else vtxt.style.transform = `translateX(${(W - tw) / 2}px)`;
  }

  let words = [];
  function onLine(l) {
    seq.next();
    chorus = l.isChorus;
    words = l.words || [];
    if (l.isGap) { setWord(''); vfdShow('— instrumental —'); return; }
    vfdShow(l.text);
    setWord(l.wordTimes?.length ? '' : (words[0] || '').toUpperCase());
    if (!l.wordTimes?.length) words.forEach((w, i) => setTimeout(() => setWord(w.toUpperCase()), i * clamp(l.duration / words.length, 120, 600)));
  }

  return {
    meta: 'light',
    onLine,
    onWord({ word }) { setWord((word || '').toUpperCase().replace(/[^A-Z0-9'!?&]/g, '')); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt, beat, playing }) {
      t += dt;
      kick *= Math.pow(0.02, dt);
      knobs.forEach((k, i) => (k.style.rotate = (Math.sin(t * 0.3 + i) * 40 + beat.energy * 30).toFixed(1) + 'deg'));
      const { g, w, h } = cv;
      if (!mask.width) setWord('');
      g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
      const cw = w / COLS, rh = h / ROWS;
      for (let c = 0; c < COLS; c++) {
        // fake spectrum: bass heavy, wobbling with noise and the beat
        const f = c / COLS;
        const target = playing ? clamp((0.85 - f * 0.45) * (0.45 + beat.energy * 0.5) + noise(t * 2.2 + c * 0.7, c) * 0.22 + kick * (1 - f) * 0.35, 0.04, 1) : 0.03;
        levels[c] += (target - levels[c]) * Math.min(1, dt * 14);
        peaks[c] = Math.max(peaks[c] - dt * 0.5, levels[c]);
        const n = Math.round(levels[c] * ROWS), pk = Math.min(ROWS - 1, Math.round(peaks[c] * ROWS));
        for (let r = 0; r < ROWS; r++) {
          const fromBottom = ROWS - 1 - r;
          const on = fromBottom < n;
          const isLit = lit && lit[r * COLS + c];
          let col;
          if (isLit) col = chorus ? '#ffe9d6' : '#fffbe6';
          else if (on) col = chorus ? (fromBottom > ROWS * 0.6 ? '#ff3b2f' : '#ff7a3c') : fromBottom > ROWS * 0.8 ? '#ff4b2f' : fromBottom > ROWS * 0.6 ? '#ffc23a' : '#3fe08a';
          else if (fromBottom === pk) col = '#ffc23a';
          else col = 'rgba(80,90,100,.18)';
          g.fillStyle = col;
          g.globalAlpha = lit && !isLit ? 0.32 : 1;
          if (isLit) { g.shadowColor = '#fff2c8'; g.shadowBlur = cw * 0.6; } else g.shadowBlur = 0;
          g.fillRect(c * cw + cw * 0.1, r * rh + rh * 0.14, cw * 0.8, rh * 0.72);
        }
      }
      g.shadowBlur = 0;
      g.globalAlpha = 1;
    },
    onTrack() { setWord(''); },
    destroy() { seq.cancel(); cv.destroy(); vAnim?.cancel(); },
  };
}
