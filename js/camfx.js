/* Camera sounds, made in the browser (no audio files): the shutter, a key
   beep, the mode dial's click. They only ever play in answer to a press, and
   can be switched off in the ••• menu. */
import { store } from './store.js';

let ac = null;
const on = () => store.get('camsounds') !== '0';

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function out(c, gain) {
  const g = c.createGain();
  g.gain.value = gain;
  g.connect(c.destination);
  return g;
}

// a short burst of filtered noise: the body of a mechanical click
function noise(c, at, dur, freq, q, gain) {
  const n = Math.ceil(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  src.connect(f).connect(out(c, gain));
  src.start(at);
}

function tone(c, at, freq, dur, gain, type = 'square') {
  const o = c.createOscillator();
  o.type = type; o.frequency.value = freq;
  const g = out(c, 0);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + 0.004);
  g.gain.setValueAtTime(gain, at + dur - 0.01);
  g.gain.linearRampToValueAtTime(0, at + dur);
  o.connect(g);
  o.start(at); o.stop(at + dur + 0.02);
}

export const sounds = {
  get enabled() { return on(); },
  set enabled(v) { store.set('camsounds', v ? '1' : '0'); },
  // the electronic shutter of a compact: focus-lock double beep, then the two-part click
  shutter() {
    const c = on() && ctx(); if (!c) return;
    const t = c.currentTime + 0.01;
    tone(c, t, 2600, 0.045, 0.035);
    tone(c, t + 0.07, 2600, 0.045, 0.035);
    noise(c, t + 0.14, 0.035, 3200, 1.2, 0.5);
    noise(c, t + 0.2, 0.06, 1800, 0.9, 0.35);
  },
  // a key press: the camera's tiny confirmation beep
  beep() {
    const c = on() && ctx(); if (!c) return;
    tone(c, c.currentTime + 0.005, 2900, 0.035, 0.025);
  },
  // the mode dial stepping one notch
  tick() {
    const c = on() && ctx(); if (!c) return;
    noise(c, c.currentTime + 0.003, 0.018, 4200, 2.5, 0.22);
  },
};
