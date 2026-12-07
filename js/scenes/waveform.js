// Oscilloscope: a lab scope on a bench in a dark room. The trace runs along
// the bottom of the green screen, jumping with the beat; the line is
// written above it in phosphor, each word glowing up as it's sung. The
// knobs turn on the beat. Chorus = the trace goes wild and the screen
// brightens; gaps = a flat line and a slow sweep.
import { el, css, anim, sequencer, canvas, fontReady, room, lyric, clamp } from './lib.js';

const FAM = "'DM Mono', ui-monospace, monospace";

css('waveform', `
.sc-waveform .scope { position: relative; width: var(--sw); aspect-ratio: 1.55; display: grid; grid-template-columns: 1fr 24%; gap: 3.5%; padding: 3.5%;
  border-radius: calc(var(--sw) * .02); transform: rotateX(8deg);
  background: linear-gradient(#cfd2cc, #a9ada6); box-shadow: inset 0 2px 0 rgba(255,255,255,.7), inset 0 -3px 0 rgba(0,0,0,.2), 0 calc(var(--sw) * .02) 0 #7c807a, 0 calc(var(--sw) * .07) calc(var(--sw) * .09) rgba(0,0,0,.65); }
.sc-waveform .bezel { position: relative; border-radius: calc(var(--sw) * .018); padding: 4%; background: linear-gradient(#262826, #121312); box-shadow: inset 0 2px 6px #000, 0 1px 0 rgba(255,255,255,.5); }
.sc-waveform .screen { position: relative; height: 100%; border-radius: calc(var(--sw) * .03) / calc(var(--sw) * .04); overflow: hidden;
  background: radial-gradient(ellipse at 50% 45%, #0f2a1c, #06140c 75%); box-shadow: inset 0 0 calc(var(--sw) * .05) rgba(0,0,0,.9); display: grid; grid-template-rows: 1fr 34%; }
.sc-waveform .grat { position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background: linear-gradient(rgba(120,255,170,.18) 1px, transparent 1px) 0 0 / 100% 12.5%, linear-gradient(90deg, rgba(120,255,170,.18) 1px, transparent 1px) 0 0 / 10% 100%; }
.sc-waveform .grat::after { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: rgba(120,255,170,.3); }
.sc-waveform .screen canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-waveform .txt { position: relative; z-index: 1; padding: 4% 6% 0; color: #b9ffd2; text-shadow: 0 0 .12em #3dff8a, 0 0 .5em rgba(61,255,138,.55); --ghost: .14; --gblur: 2px; text-transform: uppercase; letter-spacing: -.02em; }
.sc-waveform .txt.chorus { color: #f2fff6; }
.sc-waveform .readout { position: absolute; left: 4%; right: 4%; bottom: 3%; display: flex; justify-content: space-between; z-index: 1; font: 500 calc(var(--sw) * .016) / 1 ${FAM}; color: rgba(160,255,195,.7); letter-spacing: .04em; }
.sc-waveform .glass { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(130deg, rgba(255,255,255,.08), transparent 30%); z-index: 2; }
.sc-waveform .panel { display: grid; grid-template-rows: repeat(3, auto) 1fr; gap: 6%; align-content: start; }
.sc-waveform .knob { position: relative; width: 62%; aspect-ratio: 1; margin: 0 auto; border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #555a55, #1d1f1d 70%); box-shadow: 0 calc(var(--sw) * .006) calc(var(--sw) * .01) rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.25); transition: rotate .25s cubic-bezier(.3,1.4,.5,1); }
.sc-waveform .knob::after { content: ''; position: absolute; left: 48%; top: 8%; width: 4%; height: 30%; background: #f0f0e8; border-radius: 2px; }
.sc-waveform .lbl { text-align: center; font: 500 calc(var(--sw) * .014) / 1.2 ${FAM}; color: #3b3e3a; letter-spacing: .08em; margin-top: 4%; }
.sc-waveform .bottom { display: flex; align-items: end; justify-content: space-between; padding: 0 6%; }
.sc-waveform .led { width: calc(var(--sw) * .018); aspect-ratio: 1; border-radius: 50%; background: #1f3a1f; box-shadow: inset 0 1px 2px #000; }
.sc-waveform .led.on { background: #6bff7a; box-shadow: 0 0 8px #6bff7a, 0 0 18px rgba(107,255,122,.6); }
.sc-waveform .pwr { font: 500 calc(var(--sw) * .014) / 1 ${FAM}; color: #3b3e3a; letter-spacing: .08em; }
.sc-waveform.tall .scope { aspect-ratio: .78; grid-template-columns: 1fr; grid-template-rows: 1fr auto; }
.sc-waveform.tall .panel { grid-template-columns: repeat(3, 1fr) auto; grid-template-rows: none; align-items: start; }
.sc-waveform.tall .knob { width: 52%; }
.sc-waveform.tall .lbl, .sc-waveform.tall .pwr, .sc-waveform.tall .readout, .sc-waveform.tall .brand { font-size: calc(var(--sw) * .028); }
.sc-waveform .brand { position: absolute; left: 4%; bottom: 1.2%; font: 600 calc(var(--sw) * .016) / 1 'Inter Tight', sans-serif; letter-spacing: .14em; color: #565a54; }
`);

export default function waveform(root, ctx) {
  root.classList.add('sc-waveform');
  const { stage } = room(root, { wall: '#0d100e', light: ['50%', '-20%'], lightColor: 'rgba(170, 220, 190, .16)', floor: 'linear-gradient(#262a27, #0f1110)', floorHeight: '40%', vignette: 0.7 });
  const scope = el('div', 'scope kk-obj', stage);
  const bezel = el('div', 'bezel', scope);
  const screen = el('div', 'screen', bezel);
  el('div', 'grat', screen);
  const cv = canvas(screen);
  const txt = el('div', 'txt', screen);
  el('div', null, screen);
  const readout = el('div', 'readout', screen);
  const rL = el('span', null, readout, 'CH1 2V/DIV');
  const rR = el('span', null, readout, '');
  el('div', 'glass', screen);
  const panel = el('div', 'panel', scope);
  const knobs = ['VOLTS/DIV', 'TIME/DIV', 'TRIGGER'].map((t) => { const w = el('div', null, panel); const k = el('div', 'knob', w); el('div', 'lbl', w, t); return k; });
  const bottom = el('div', 'bottom', panel);
  el('span', 'pwr', bottom, 'POWER');
  const led = el('div', 'led on', bottom);
  el('div', 'brand', scope, 'KOPI · SC-40');

  const seq = sequencer();
  let lyr = null, said = -1, line = null, t = 0, wild = 0, energy = 0.3, turns = [0, 0, 0];

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H * 0.9;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--sw', Math.round(tall ? Math.min(W * 0.94, H * 0.8 * 0.78) : Math.min(W * 0.84, H * 0.86 * 1.55)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    rR.textContent = l.isGap ? 'NO SIGNAL' : `${(ctx.beat?.bpm || 120).toFixed(0)} BPM`;
    if (l.isGap) { txt.textContent = ''; lyr = null; return; }
    await fontReady(FAM, 500);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: FAM, weight: 500, lineHeight: 1.05, maxSize: 150, gap: 0.5, fill: 0.96 });
    anim(txt, [{ filter: 'brightness(2.2) blur(2px)' }, { filter: 'brightness(1) blur(0)' }], 300);
    if (said >= 0) lyr.light(said);
  }

  function draw(dt, playing) {
    const { g, w, h } = cv;
    if (!w) return;
    // phosphor persistence: fade the last frame instead of clearing it
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(4, 16, 9, ${playing ? 0.32 : 0.12})`;
    g.fillRect(0, 0, w, h);
    const gap = !line || line.isGap;
    const amp = gap ? 0.04 : (0.18 + energy * 0.5) * (1 + wild * 0.9);
    const mid = h * (gap ? 0.5 : 0.83), A = h * 0.13 * amp / 0.5;
    g.lineWidth = Math.max(1.5, w * 0.003);
    g.strokeStyle = 'rgba(150, 255, 190, .95)';
    g.shadowColor = '#3dff8a';
    g.shadowBlur = 12;
    g.beginPath();
    for (let x = 0; x <= w; x += 3) {
      const u = x / w;
      const y = mid + A * (Math.sin(u * 22 + t * 6) * 0.6 + Math.sin(u * 51 - t * 9) * 0.25 * (1 + wild) + Math.sin(u * 7 + t * 2) * 0.3);
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    g.shadowBlur = 0;
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      wild = line?.isChorus ? 1 : 0.4;
      turns = turns.map((v, i) => v + (i === b.index % 3 ? 18 : 0));
      knobs.forEach((k, i) => { k.style.rotate = `${turns[i]}deg`; });
      led.classList.remove('on'); setTimeout(() => led.classList.add('on'), 80);
    },
    onTick({ dt, beat, playing }) {
      t += dt;
      wild = Math.max(0, wild - dt * 2.5);
      energy += ((beat?.energy ?? 0.3) - energy) * Math.min(1, dt * 6);
      draw(dt, playing);
    },
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); },
  };
}
