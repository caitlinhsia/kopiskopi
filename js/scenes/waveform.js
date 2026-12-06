// Waveform: an audio editor's timeline scrolling past a playhead. The
// song's waveform rolls by and each word rides on it at the moment it's
// sung, swelling as it crosses the playhead. Chorus = the wave turns hot
// and the words get louder; gaps = flat-ish wave, a marker flag.
import { el, css, sequencer, canvas, clamp, noise } from './lib.js';

css('waveform', `
.sc-waveform { background: #14161c; overflow: hidden; }
.sc-waveform canvas { position: absolute; inset: 0; }
.sc-waveform .bar { position: absolute; left: 0; right: 0; top: 0; height: 7%; min-height: 28px; display: flex; align-items: center; gap: 2vmin; padding: 0 2vmin; background: #1e212a; border-bottom: 1px solid #2c303b;
  color: #8a91a3; font: 400 clamp(10px, 1.7vmin, 15px) 'DM Mono', monospace; }
.sc-waveform .bar b { color: #e6e8ee; font-weight: 500; }
.sc-waveform .bar .rec { width: 1.2vmin; height: 1.2vmin; border-radius: 50%; background: #ff4a4a; }
`);

const PX = 0.22; // pixels per ms at 1000px wide

export default function waveform(root, ctx) {
  root.classList.add('sc-waveform');
  const cv = canvas(root);
  const bar = el('div', 'bar', root);
  el('span', 'rec', bar);
  const name = el('b', '', bar, '');
  const time = el('span', '', bar, '');
  const seq = sequencer();
  let lines = [], t = 0, chorus = false, lastPos = 0, kick = 0;

  function setTrack() { name.textContent = ctx.track ? `${ctx.track.name} — ${ctx.track.artists}` : 'untitled.wav'; }
  setTrack();

  function wordsOf(l) {
    if (!l || l.isGap) return [];
    const wt = l.wordTimes?.length ? l.wordTimes : l.words.map((_, i) => l.time + (i / l.words.length) * l.duration * 0.8);
    return l.words.map((w, i) => ({ w, i, t: wt[i], end: wt[i + 1] ?? l.time + l.duration, chorus: l.isChorus }));
  }

  function onLine(l) {
    seq.next();
    chorus = l.isChorus;
    lines = [l.prevLine, l, l.nextLine].filter(Boolean);
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt, pos, beat, playing }) {
      t += dt;
      kick *= Math.pow(0.03, dt);
      lastPos = pos;
      const s = Math.max(0, Math.floor(pos / 1000));
      time.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(Math.floor((pos % 1000) / 10)).padStart(2, '0')}`;
      const { g, w, h } = cv;
      const top = Math.max(28, h * 0.07);
      const mid = top + (h - top) * 0.5, amp = (h - top) * 0.22;
      const px = PX * (w / 1000 + 0.4);
      const ph = w * 0.38;
      g.fillStyle = '#14161c'; g.fillRect(0, 0, w, h);
      // ruler
      g.fillStyle = '#2a2e39'; g.font = `${Math.max(9, h * 0.022)}px 'DM Mono', monospace`;
      const startMs = pos - ph / px;
      for (let ms = Math.ceil(startMs / 500) * 500; ms < startMs + w / px; ms += 500) {
        const x = (ms - startMs) * px;
        g.fillRect(x, top, 1, ms % 2000 === 0 ? 12 : 6);
        if (ms % 2000 === 0) { g.fillStyle = '#4a5060'; g.fillText(`${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`, x + 3, top + 22); g.fillStyle = '#2a2e39'; }
      }
      // the waveform, made up from position so it scrolls consistently
      const step = 3;
      const hot = chorus;
      for (let x = 0; x < w; x += step) {
        const ms = startMs + x / px;
        const env = 0.35 + 0.35 * Math.abs(noise(ms / 900, 3)) + 0.3 * Math.abs(Math.sin(ms / 140));
        const loud = x > ph ? 0.75 : 1;
        const a = amp * clamp(env * (0.55 + beat.energy * 0.5) * loud, 0.05, 1) * (x > ph - 2 && x < ph + 2 ? 1 + kick * 0.2 : 1);
        g.fillStyle = x < ph ? (hot ? '#ff7a59' : '#5aa9ff') : hot ? 'rgba(255,122,89,.45)' : 'rgba(90,169,255,.4)';
        g.fillRect(x, mid - a, step - 1, a * 2);
      }
      g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, mid - 0.5, w, 1);
      // words riding the wave
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      for (const l of lines) {
        for (const wd of wordsOf(l)) {
          const x = (wd.t - startMs) * px;
          if (x < -200 || x > w + 200) continue;
          const d = Math.abs(x - ph);
          const near = clamp(1 - d / (w * 0.35), 0, 1);
          const active = pos >= wd.t && pos < wd.end;
          const size = (h * 0.055) * (0.75 + near * 0.9) * (active ? 1.15 : 1) * (wd.chorus ? 1.12 : 1);
          const env = 0.35 + 0.35 * Math.abs(noise(wd.t / 900, 3)) + 0.3 * Math.abs(Math.sin(wd.t / 140));
          const below = wd.i % 2 === 1;
          const y = below ? mid + amp * clamp(env, 0.2, 1) + size * 0.95 : mid - amp * clamp(env, 0.2, 1) - size * 0.35;
          g.font = `400 ${size}px 'Archivo Black', sans-serif`;
          g.fillStyle = active ? (wd.chorus ? '#ffe14a' : '#ffffff') : pos > wd.end ? `rgba(230,232,238,${0.25 + near * 0.4})` : `rgba(230,232,238,${0.35 + near * 0.55})`;
          if (active) { g.shadowColor = wd.chorus ? '#ff7a59' : '#5aa9ff'; g.shadowBlur = size * 0.5; }
          g.fillText(wd.w, x, y);
          g.shadowBlur = 0;
          g.fillStyle = 'rgba(255,255,255,.18)'; if (below) g.fillRect(x, mid, 1, y - size * 0.8 - mid); else g.fillRect(x, y + size * 0.15, 1, mid - y - size * 0.15);
        }
      }
      // playhead
      g.fillStyle = '#ff4a4a';
      g.fillRect(ph - 1, top, 2, h - top);
      g.beginPath(); g.moveTo(ph - 7, top); g.lineTo(ph + 7, top); g.lineTo(ph, top + 10); g.fill();
      void playing; void lastPos;
    },
    onTrack() { setTrack(); lines = []; },
    onColors() { setTrack(); },
    destroy() { seq.cancel(); cv.destroy(); },
  };
}
