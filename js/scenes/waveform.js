// Oscilloscope: a lab scope on a bench in a dark room. The trace runs along
// the bottom of the green screen, jumping with the beat; the line is
// written above it in phosphor, each word glowing up as it's sung. The
// knobs turn on the beat. Chorus = the trace goes wild and the screen
// brightens; gaps = a flat line and a slow sweep.
import { el, css, svg, anim, sequencer, canvas, fontReady, room, lyric, clamp, pick, rand, useFonts } from './lib.js';

const FAM = "'DM Mono', ui-monospace, monospace";
// phosphor faces, line to line: [family, weight, letter-spacing, uppercase]
const FACES = [[FAM, 500, '-.02em', true], ["'VT323', monospace", 400, '.02em', true], ["'Major Mono Display', monospace", 400, '0', false], ["'Share Tech Mono', monospace", 400, '0', true]];
const MODES = ['sine', 'square', 'saw', 'lissajous', 'sine', 'pulse'];
const still = matchMedia('(prefers-reduced-motion: reduce)');
// phosphors: [text, glow, trace]
const PHOS = [['#b9ffd2', '61,255,138', '150,255,190'], ['#ffd9a0', '255,170,60', '255,200,120'], ['#d6ecff', '120,190,255', '170,215,255'], ['#c8fff6', '60,255,220', '140,255,235'], ['#f2fff6', '61,255,138', '200,255,220']];
const INS = ['beam', 'power', 'roll', 'focus'];

css('waveform', `
.sc-waveform .kk-stage { perspective: 1500px; }
.sc-waveform .rig { position: relative; transform-style: preserve-3d; transform: rotateY(var(--ry, 0deg)); }
.sc-waveform .gen { position: absolute; left: -27%; bottom: 2%; width: 40%; aspect-ratio: 2.1; transform: translateZ(-160px) rotateY(18deg); filter: blur(1.2px) brightness(.7); border-radius: 6px;
  background: linear-gradient(#3a3d3a, #232523); box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 20px 30px rgba(0,0,0,.6); padding: 5%; display: grid; grid-template-columns: 1.4fr 1fr; gap: 6%; }
.sc-waveform .gen .seg { background: #120606; border-radius: 4px; display: grid; place-items: center; color: #ff4a2e; font: 400 calc(var(--sw) * .06) / 1 'VT323', monospace; text-shadow: 0 0 .3em #ff4a2e; }
.sc-waveform .gen .dots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12%; align-content: center; }
.sc-waveform .gen .dots i { aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #666, #1a1a1a 70%); }
.sc-waveform .mug { position: absolute; right: -12%; bottom: 0; width: 9%; aspect-ratio: .85; border-radius: 0 0 22% 22% / 0 0 12% 12%; transform: translateZ(60px);
  background: linear-gradient(90deg, #7a2a1c, #c4523a 35%, #9a3624 70%, #5a1d12); box-shadow: 0 14px 20px rgba(0,0,0,.6); }
.sc-waveform .mug::before { content: ''; position: absolute; left: 4%; right: 4%; top: 0; height: 12%; border-radius: 50%; background: radial-gradient(ellipse, #2a140a 55%, #a3442e 60%); }
.sc-waveform .mug::after { content: ''; position: absolute; right: -32%; top: 22%; width: 40%; height: 46%; border: calc(var(--sw) * .009) solid #a3442e; border-left: 0; border-radius: 0 50% 50% 0; }
.sc-waveform .cable { position: absolute; left: 50%; top: 92%; width: 70%; height: 40%; overflow: visible; pointer-events: none; }
.sc-waveform .screen.flip { grid-template-rows: 34% 1fr; }
.sc-waveform .screen.flip .txt { order: 2; padding: 0 6% 7%; }
.sc-waveform .beam { position: absolute; z-index: 2; width: .5em; height: .5em; border-radius: 50%; background: #eaffef; box-shadow: 0 0 .4em .2em #3dff8a, 0 0 1.4em .5em rgba(61,255,138,.5); translate: -50% -50%; pointer-events: none; opacity: 0; }
.sc-waveform.tall .gen, .sc-waveform.tall .mug { display: none; }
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
.sc-waveform .txt { position: relative; z-index: 1; padding: 4% 6% 0; color: var(--pt, #b9ffd2); text-shadow: 0 0 .12em rgb(var(--pg, 61,255,138)), 0 0 .5em rgba(var(--pg, 61,255,138),.55); --ghost: var(--gh, .14); --gblur: var(--gb, 2px); text-transform: uppercase; letter-spacing: -.02em; }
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
  useFonts('Major+Mono+Display', 'Share+Tech+Mono');
  const rig = el('div', 'rig kk-obj', stage);
  const gen = el('div', 'gen', rig);
  const seg = el('div', 'seg', gen, '120.0');
  const dots = el('div', 'dots', gen);
  for (let i = 0; i < 6; i++) el('i', '', dots);
  const scope = el('div', 'scope', rig);
  el('div', 'mug', rig);
  // the probe lead curls off the front of the bench
  const cab = svg('svg', { class: 'cable', viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, rig);
  svg('path', { d: 'M 2 0 C 10 30, 40 10, 50 40 S 90 50, 110 70', fill: 'none', stroke: '#1d1f1c', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, cab);
  const bezel = el('div', 'bezel', scope);
  const screen = el('div', 'screen', bezel);
  el('div', 'grat', screen);
  const cv = canvas(screen);
  const txt = el('div', 'txt', screen);
  const beam = el('div', 'beam', screen);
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
  let phos = PHOS[0], drift = 0, old = null;
  let lyr = null, said = -1, line = null, t = 0, wild = 0, energy = 0.3, turns = [0, 0, 0], mode = 'sine', sinceMode = 0, flip = false;

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H * 0.9;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--sw', Math.round(tall ? Math.min(W * 0.94, H * 0.8 * 0.78) : Math.min(W * 0.66, H * 0.8 * 1.55)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  async function onLine(l) {
    const alive = seq.next();
    line = l;
    rR.textContent = l.isGap ? 'NO SIGNAL' : `${(ctx.beat?.bpm || 120).toFixed(0)} BPM`;
    seg.textContent = (ctx.beat?.bpm || 120).toFixed(1);
    // the old line: collapses to a bright line, or burns out slowly
    if (txt.childElementCount && !still.matches) {
      old = txt.cloneNode(true);
      old.classList.add('old');
      Object.assign(old.style, { position: 'absolute', left: txt.offsetLeft + 'px', top: txt.offsetTop + 'px', width: txt.offsetWidth + 'px', height: txt.offsetHeight + 'px', pointerEvents: 'none' });
      screen.appendChild(old);
      const o = old;
      anim(o, pick([
        [{ transform: 'scaleY(1)', filter: 'brightness(1)', opacity: 1 }, { transform: 'scaleY(.02)', filter: 'brightness(3)', opacity: 1, offset: 0.7 }, { transform: 'scaleY(0) scaleX(.2)', opacity: 0 }],
        [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(6px)' }],
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-40%) skewX(-12deg)' }],
      ]), { duration: 380, easing: 'ease-in', fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove());
    }
    if (l.isGap) { txt.textContent = ''; lyr = null; mode = 'lissajous'; return; }
    // a new phosphor colour, ghost blur, size and slant every line
    phos = l.isChorus ? PHOS[4] : pick(PHOS.slice(0, 4));
    txt.style.setProperty('--pt', phos[0]); txt.style.setProperty('--pg', phos[1]);
    txt.style.setProperty('--gh', rand(0.06, 0.24).toFixed(2)); txt.style.setProperty('--gb', rand(0, 4).toFixed(1) + 'px');
    txt.style.rotate = (Math.random() < 0.5 ? 0 : rand(-3, 3)).toFixed(1) + 'deg';
    drift = rand(6);
    // a new trace and a new layout every few lines
    if (++sinceMode >= 3 || l.isChorus) { sinceMode = 0; mode = l.isChorus ? 'burst' : pick(MODES); flip = !l.isChorus && Math.random() < 0.4; }
    screen.classList.toggle('flip', flip);
    const [fam, wt, ls, up] = l.isChorus ? FACES[0] : pick(FACES);
    txt.style.letterSpacing = ls;
    txt.style.textTransform = up ? 'uppercase' : 'none';
    const al = pick(['center', 'left', 'center', 'right']);
    txt.style.setProperty('--ljust', al === 'center' ? 'center' : al === 'left' ? 'flex-start' : 'flex-end');
    txt.style.setProperty('--lalign', al);
    await useFonts('Major+Mono+Display', 'Share+Tech+Mono');
    await fontReady(fam, wt);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: fam, weight: wt, lineHeight: 1.05, maxSize: 150, gap: 0.5, fill: l.isChorus ? 0.96 : pick([0.94, 0.8, 0.66]), upper: up, entrance: false });
    // the line comes on its own way: the beam writes it, the tube powers up, it rolls in, or it pulls into focus
    const inn = still.matches ? 'none' : pick(INS);
    if (inn === 'power') anim(txt, [{ transform: 'scale(1.2, .02)', filter: 'brightness(4)' }, { transform: 'scale(1, 1)', filter: 'brightness(1)' }], { duration: 360, easing: 'cubic-bezier(.2,.9,.3,1)' });
    else if (inn === 'roll') anim(txt, [{ transform: 'translateY(-120%)', opacity: 0 }, { transform: 'translateY(8%)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
    else if (inn === 'focus') anim(txt, [{ filter: 'blur(10px)', opacity: 0.3, transform: 'scale(1.08)' }, { filter: 'blur(0)', opacity: 1, transform: 'none' }], { duration: 520, easing: 'ease-out' });
    else if (inn === 'beam') {
      anim(txt, [{ clipPath: 'inset(0 100% 0 0)', filter: 'brightness(2.2)' }, { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1)' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
      const tr = txt.getBoundingClientRect(), sr = screen.getBoundingClientRect();
      const y = tr.top - sr.top + tr.height / 2;
      anim(beam, [{ left: (tr.left - sr.left) + 'px', top: y + 'px', opacity: 1 }, { left: (tr.right - sr.left) + 'px', top: y + 'px', opacity: 1, offset: 0.9 }, { left: (tr.right - sr.left) + 'px', top: y + 'px', opacity: 0 }], { duration: 440, easing: 'cubic-bezier(.3,.7,.3,1)' });
    }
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
    const mid = h * (gap ? 0.5 : flip ? 0.17 : 0.83), A = h * 0.13 * amp / 0.5;
    g.lineWidth = Math.max(1.5, w * 0.003);
    g.strokeStyle = `rgba(${phos[2]}, .95)`;
    g.shadowColor = `rgb(${phos[1]})`;
    g.shadowBlur = 12;
    g.beginPath();
    if (mode === 'lissajous' || gap) {
      // XY mode: a figure that slowly turns, centred where the trace runs
      const cx = w / 2, cy = gap ? h * 0.5 : mid, R = gap ? h * 0.32 : h * 0.12;
      const fa = 3, fb = gap ? 2 : 4, ph = t * 0.7;
      for (let i = 0; i <= 400; i++) {
        const u = (i / 400) * Math.PI * 2;
        const x = cx + Math.sin(fa * u + ph) * R * (gap ? 1.5 : 3.2) * (1 + wild * 0.2), y = cy + Math.sin(fb * u) * R * (0.7 + energy * 0.5);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
    } else {
      for (let x = 0; x <= w; x += 3) {
        const u = x / w;
        let v;
        if (mode === 'square') v = Math.sign(Math.sin(u * 14 + t * 5)) * 0.8 + Math.sin(u * 60 - t * 9) * 0.05 * (1 + wild);
        else if (mode === 'saw') v = (((u * 7 + t * 1.5) % 1) * 2 - 1) * 0.9;
        else if (mode === 'pulse') { const p = (u * 6 + t * 1.2) % 1; v = p < 0.08 ? -1 : p < 0.16 ? 0.9 : Math.sin(p * 40) * 0.05; }
        else if (mode === 'burst') v = Math.sin(u * 30 + t * 8) * Math.exp(-((((u + t * 0.4) % 1) - 0.5) ** 2) * 18) * 1.4 + Math.sin(u * 80 - t * 12) * 0.12 * wild;
        else v = Math.sin(u * 22 + t * 6) * 0.6 + Math.sin(u * 51 - t * 9) * 0.25 * (1 + wild) + Math.sin(u * 7 + t * 2) * 0.3;
        const y = mid + A * v;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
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
      if (!still.matches) {
        root.style.setProperty('--ry', (Math.sin(t * 0.16) * 7).toFixed(2) + 'deg');
        // a little vertical-hold wander while the line's up
        txt.style.translate = `${(Math.sin(t * 0.6 + drift) * 4).toFixed(1)}px ${(Math.cos(t * 0.45 + drift) * 3).toFixed(1)}px`;
      }
      energy += ((beat?.energy ?? 0.3) - energy) * Math.min(1, dt * 6);
      draw(dt, playing);
    },
    onReset() { txt.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); },
  };
}
