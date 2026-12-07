// Walkman: a mixtape. Each line is handwritten onto the label in marker,
// then crossed out, peeled off or smudged away. The reels turn and the tape
// moves from one reel to the other over the song; pausing makes the tape go slack.
import { el, css, anim, out, rand, pick, chance, sequencer, write, fitRows, fontReady, svg, clamp } from './lib.js';

css('cassette', `
.sc-cassette { display: grid; place-items: center;
  background: radial-gradient(circle, rgba(0,0,0,.18) 1.2px, transparent 1.6px) 0 0 / 9px 9px,
    linear-gradient(135deg, color-mix(in srgb, var(--accent) 70%, #f2e6d4), color-mix(in srgb, var(--accent) 40%, #2a1d14)); }
.sc-cassette .tape { position: relative; width: min(88vw, 136vh); aspect-ratio: 1.58; border-radius: 3.5% / 5.5%;
  background: linear-gradient(160deg, rgba(60,60,66,.96), rgba(22,22,26,.98)); box-shadow: 0 30px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.25), inset 0 0 0 2px rgba(255,255,255,.05);
  animation: cs-bob 6s ease-in-out infinite; }
@keyframes cs-bob { 50% { transform: translateY(-1.2%) rotate(.6deg); } }
.sc-cassette .screw { position: absolute; width: 2.4%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(#aaa, #555); box-shadow: inset 0 0 0 1px #333; }
.sc-cassette .screw::after { content: ''; position: absolute; left: 20%; right: 20%; top: 45%; height: 10%; background: #333; transform: rotate(35deg); }
.sc-cassette .label { position: absolute; left: 6%; right: 6%; top: 6%; height: 64%; border-radius: 2%;
  background: #f6efdf; box-shadow: inset 0 0 30px rgba(120,90,40,.15); overflow: hidden; }
.sc-cassette .label::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 9%; background: var(--accent); }
.sc-cassette .label::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 30%;
  background: linear-gradient(#e64b2a 0 12%, transparent 12% 24%, #f2a33a 24% 36%, transparent 36%); opacity: .9; }
.sc-cassette .side { position: absolute; left: 2.5%; top: 13%; font: 400 min(5vw, 7vh) 'Archivo Black', sans-serif; color: #1b1410; }
.sc-cassette .title { position: absolute; right: 3%; top: 1.6%; font: 500 min(1.5vw, 2.2vh) 'DM Mono', monospace; color: #fff; letter-spacing: .1em; text-transform: uppercase; }
.sc-cassette .area { position: absolute; left: 11%; right: 3%; top: 12%; height: 30%;
  background: repeating-linear-gradient(transparent 0 calc(33.3% - 1px), rgba(40,60,120,.25) calc(33.3% - 1px) 33.3%); }
.sc-cassette .ink { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center;
  font: 400 var(--fs, 40px)/1.1 'Permanent Marker', cursive; color: #1d2a6b; text-align: left; transform: rotate(-1.2deg); }
.sc-cassette .ink.chorus { color: #c4262b; }
.sc-cassette .pen { position: absolute; left: 0; top: 0; width: 4%; height: 26%; pointer-events: none; z-index: 3; }
.sc-cassette .pen::before { content: ''; position: absolute; left: 0; bottom: 0; width: 30%; height: 100%; background: linear-gradient(90deg, #222, #555, #222);
  border-radius: 30% 30% 0 0; transform: rotate(28deg); transform-origin: bottom left; }
.sc-cassette .window { position: absolute; left: 22%; width: 56%; top: 44%; height: 22%; border-radius: 50px / 50%;
  background: rgba(20,14,10,.85); box-shadow: inset 0 0 0 3px rgba(0,0,0,.6), inset 0 6px 14px rgba(0,0,0,.7); overflow: hidden; z-index: 2; }
.sc-cassette .window::after { content: ''; position: absolute; inset: 0; background: linear-gradient(170deg, rgba(255,255,255,.18), transparent 45%); }
.sc-cassette .reel { position: absolute; top: 50%; aspect-ratio: 1; border-radius: 50%; transform: translate(-50%, -50%);
  background: radial-gradient(circle at 40% 35%, rgba(255,220,180,.25), transparent 50%), repeating-radial-gradient(circle, #8a5228 0 1px, #6d3d1a 1px 2.5px); box-shadow: 0 0 0 1px #2a160a; }
.sc-cassette .hub { position: absolute; top: 50%; width: 15%; aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%;
  background: #eee; box-shadow: 0 0 0 3px #bbb; }
.sc-cassette .hub i { position: absolute; left: 44%; top: -8%; width: 12%; height: 30%; background: #eee; }
.sc-cassette .band { position: absolute; left: 0; right: 0; bottom: 8%; height: 7%; background: #3e220e; }
.sc-cassette .foot { position: absolute; left: 20%; right: 20%; bottom: 0; height: 18%; clip-path: polygon(6% 0, 94% 0, 100% 100%, 0 100%);
  background: linear-gradient(#2d2d33, #1a1a1e); }
.sc-cassette .foot i { position: absolute; bottom: 25%; width: 5%; aspect-ratio: 1; border-radius: 50%; background: #000; }
.sc-cassette .slack { transition: opacity .3s; opacity: 0; } .sc-cassette.paused .slack { opacity: 1; }
.sc-cassette .slack { position: absolute; left: 30%; width: 40%; top: 94%; height: 30%; overflow: visible; z-index: 1; }
.sc-cassette .doodle { position: absolute; font: 400 var(--d, 30px) 'Permanent Marker'; color: #c4262b; pointer-events: none; }
.sc-cassette .ff { position: absolute; right: 6%; top: 30%; font: 400 min(4vw, 6vh) 'Permanent Marker'; color: #1d2a6b; }
@media (max-aspect-ratio: 1/1) {
  .sc-cassette .tape { width: 94vw; aspect-ratio: .95; }
  .sc-cassette .label { height: 74%; }
  .sc-cassette .area { left: 13%; top: 12%; height: 48%; background: repeating-linear-gradient(transparent 0 calc(25% - 1px), rgba(40,60,120,.25) calc(25% - 1px) 25%); }
  .sc-cassette .window { top: 63%; height: 13%; }
  .sc-cassette .side { font-size: 8vw; }
  .sc-cassette .title { font-size: 2.6vw; }
}
`);

export default function cassette(root, ctx) {
  root.classList.add('sc-cassette');
  const tape = el('div', 'tape', root);
  [[2, 3], [95.6, 3], [2, 92], [95.6, 92], [48.8, 86]].forEach(([x, y]) => Object.assign(el('div', 'screw', tape).style, { left: x + '%', top: y + '%' }));
  const label = el('div', 'label', tape);
  el('div', 'side', label, 'A');
  const title = el('div', 'title', label);
  const area = el('div', 'area', label);
  const pen = el('div', 'pen', label);
  const win = el('div', 'window', tape);
  const reelL = el('div', 'reel', win), reelR = el('div', 'reel', win);
  reelL.style.left = '22%'; reelR.style.left = '78%';
  const hubs = [22, 78].map((x) => {
    const h = el('div', 'hub', win);
    h.style.left = x + '%';
    for (let i = 0; i < 6; i++) { const t = el('i', null, h); t.style.transform = `rotate(${i * 60}deg)`; t.style.transformOrigin = '50% 166%'; }
    return h;
  });
  el('div', 'band', win);
  const foot = el('div', 'foot', tape);
  [12, 30, 65, 83].forEach((x) => (el('i', null, foot).style.left = x + '%'));
  const slack = svg('svg', { class: 'slack', viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, tape);
  const slackPath = svg('path', { d: 'M10 0 C 30 0, 70 0, 90 0', stroke: '#3e220e', 'stroke-width': 2.2, fill: 'none' }, slack);

  const seq = sequencer();
  let angle = 0, speed = 1, playing = false, current = null, ffTimer = null, songP = 0;

  function clearCurrent(style) {
    const c = current;
    current = null;
    if (!c) return;
    if (style === 'cross') {
      const sv = svg('svg', { viewBox: '0 0 100 30', preserveAspectRatio: 'none', style: 'position:absolute;inset:0;width:100%;height:100%' }, c);
      const d = Array.from({ length: 7 }, (_, i) => `${i ? 'L' : 'M'} ${5 + i * 15} ${i % 2 ? 22 : 8}`).join(' ');
      const p = svg('path', { d, stroke: '#1d2a6b', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': 200, 'stroke-dashoffset': 200 }, sv);
      anim(p, [{ strokeDashoffset: 200 }, { strokeDashoffset: 0 }], 350);
      setTimeout(() => out(c, [{ opacity: 1 }, { opacity: 0 }], 300), 450);
    } else if (style === 'peel') {
      c.style.transformOrigin = '100% 0';
      out(c, [{ transform: 'rotate(-1.2deg)' }, { transform: 'rotate(-12deg) translate(4%, -10%)', offset: 0.3 }, { transform: 'rotate(-35deg) translate(20%, 80%)', opacity: 0 }], { duration: 700, easing: 'ease-in' });
    } else {
      out(c, [{ filter: 'blur(0)', transform: 'rotate(-1.2deg)', opacity: 1 }, { filter: 'blur(6px)', transform: 'rotate(-1.2deg) translateX(12%) scaleX(1.3)', opacity: 0 }], 450);
    }
  }

  async function onLine(line) {
    const alive = seq.next();
    clearCurrent(pick(['cross', 'peel', 'smudge', 'cross']));
    root.querySelectorAll('.ff').forEach((f) => f.remove());
    if (line.isGap) {
      speed = 4;
      const ff = el('div', 'ff', label, '>> FF');
      anim(ff, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, iterations: Infinity, direction: 'alternate' });
      return;
    }
    speed = 1;
    await fontReady("'Permanent Marker'");
    if (!alive()) return;
    const { size } = fitRows(line.text, { family: "'Permanent Marker'", maxWidth: area.clientWidth * 0.95, maxHeight: area.clientHeight * 0.95, maxSize: area.clientHeight * 0.5, lineHeight: 1.1 });
    area.style.setProperty('--fs', size + 'px');
    const w = write(area, line.text, { cls: 'ink' + (line.isChorus ? ' chorus' : ''), duration: clamp(line.duration * 0.42, 450, 2200), maxWidth: area.clientWidth * 0.97, pen, alive });
    current = w.el;
    pen.style.opacity = 1;
    w.done.then(() => { if (alive()) pen.style.opacity = 0; });
    if (line.isChorus) {
      for (let i = 0; i < randInt(2, 4); i++) {
        const d = el('div', 'doodle', label, pick(['★', '♥', '✶', '!!', '♪']));
        d.style.setProperty('--d', `${rand(18, 34)}px`);
        Object.assign(d.style, { left: `${rand(4, 92)}%`, top: `${rand(44, 62)}%`, transform: `rotate(${rand(-30, 30)}deg)` });
        anim(d, [{ opacity: 0, transform: d.style.transform + ' scale(.2)' }, { opacity: 1, transform: d.style.transform }], { duration: 300, delay: 300 + i * 200 });
        setTimeout(() => out(d, [{ opacity: 1 }, { opacity: 0 }], 500), line.duration);
      }
    }
  }
  const randInt = (a, b) => Math.floor(rand(a, b + 1));

  return {
    meta: 'light',
    onBeat(b) { anim(tape, [{ scale: '1' }, { scale: b.bar === 0 ? '1.012' : '1.005' }, { scale: '1' }], { duration: 180, fill: 'none' }); },
    onTrack(track) { title.textContent = `${track.name} · ${track.artists}`.slice(0, 60); area.innerHTML = ''; current = null; },
    onLine,
    onReset() { area.innerHTML = ''; current = null; },
    onPause(p) {
      playing = !p;
      root.classList.toggle('paused', p);
      // slack loop droops out when paused
      anim(slackPath, [{ d: slackPath.getAttribute('d') }, { d: p ? 'path("M10 0 C 20 70, 80 70, 90 0")' : 'path("M10 0 C 30 0, 70 0, 90 0")' }], { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      slackPath.setAttribute('d', p ? 'M10 0 C 20 70, 80 70, 90 0' : 'M10 0 C 30 0, 70 0, 90 0');
    },
    onTick({ dt, pos }) {
      songP = ctx.track ? clamp(pos / ctx.track.durationMs, 0, 1) : 0;
      const rL = 34 + 52 * (1 - songP), rR = 34 + 52 * songP; // % of window height
      reelL.style.height = rL * 1.0 + '%'; reelR.style.height = rR * 1.0 + '%';
      if (playing) angle += dt * 220 * speed;
      hubs[0].style.transform = `translate(-50%,-50%) rotate(${-angle * (60 / rL)}deg)`;
      hubs[1].style.transform = `translate(-50%,-50%) rotate(${-angle * (60 / rR)}deg)`;
    },
    destroy() { seq.cancel(); clearTimeout(ffTimer); },
  };
}
