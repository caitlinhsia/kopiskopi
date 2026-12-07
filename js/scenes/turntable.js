// Record Player: each lyric is pressed into a groove ring. The ring turns
// under the needle and the letters light up as the needle "plays" them.
// The arm tracks inward over the song; the platter spins up/down on play/pause.
import { el, css, svg, anim, rand, measure, fontReady, clamp, sequencer, lyric } from './lib.js';
import { artCycler } from './art.js';

css('turntable', `
.sc-turntable { background:
  radial-gradient(ellipse at 30% 20%, rgba(255,220,170,.22), transparent 55%),
  repeating-linear-gradient(92deg, rgba(0,0,0,.08) 0 3px, transparent 3px 11px),
  linear-gradient(160deg, #5a3a22, #3a2414 60%, #24150b);
  display: flex; align-items: center; justify-content: center; gap: 4vw; padding: 4vh 5vw; }
.sc-turntable.tall { flex-direction: column; gap: 3vh; padding: 9vh 5vw 12vh; }
.sc-turntable .deck { position: relative; flex: none; width: var(--dw); aspect-ratio: 1.12; border-radius: 22px;
  background: linear-gradient(145deg, #2a1a10, #1a0f08); padding: 2.2%;
  box-shadow: 0 50px 90px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.12); }
.sc-turntable .plate { position: relative; width: 100%; height: 100%; border-radius: 14px;
  background: repeating-linear-gradient(90deg, #b9b6b0 0 1px, #c9c6c0 1px 3px), #c3c0ba;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.3), inset 0 10px 30px rgba(255,255,255,.3); overflow: hidden; }
.sc-turntable svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-turntable .lyr { font-family: 'Playfair Display', serif; font-style: italic; font-weight: 700; }
.sc-turntable .lyr tspan { fill: #5d4e40; transition: fill .15s; }
.sc-turntable .lyr tspan.on { fill: #fff3dc; }
.sc-turntable .lyr.chorus tspan.on { fill: var(--accent); filter: brightness(1.8); }
.sc-turntable .btn33 { font: 700 15px 'DM Mono', monospace; fill: #333; }
.sc-turntable .speck { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: rgba(255,240,210,.7);
  animation: tt-speck linear infinite; pointer-events: none; }
@keyframes tt-speck { from { transform: translate(0,0); opacity: 0; } 20% { opacity: .8; } to { transform: translate(60px,-220px); opacity: 0; } }
.sc-turntable .liner { position: relative; flex: 1; align-self: stretch; min-width: 0; display: flex; flex-direction: column; justify-content: center; color: #f6e6c8; }
.sc-turntable.tall .liner { flex: 1; width: 100%; }
.sc-turntable .liner .side { font: 500 clamp(10px, 1.5vmin, 14px) / 1 'DM Mono', monospace; letter-spacing: .2em; text-transform: uppercase; color: rgba(246,230,200,.55); padding-bottom: 1.6em; border-bottom: 1px solid rgba(246,230,200,.2); margin-bottom: 1.4em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-turntable .liner .txt { flex: 1; max-height: 70%; --ljust: flex-start; --lalign: left; --ghost: .22; text-shadow: 0 2px 18px rgba(0,0,0,.45); }
.sc-turntable.tall .liner .txt { --ljust: center; --lalign: center; max-height: none; }
.sc-turntable .liner .txt.chorus .lw:not(.wait) { color: #ffd38a; }
.sc-turntable .notefly { font: 700 30px serif; fill: #fff3dc; }
`);

const PIVOT = { x: 440, y: 390 };
const REF = { r: 392, deg: 100 };

export default function turntable(root, ctx) {
  root.classList.add('sc-turntable');
  const deck = el('div', 'deck', root);
  const liner = el('div', 'liner', root);
  const side = el('div', 'side', liner);
  const txt = el('div', 'txt', liner);
  const lseq = sequencer();
  let lyr = null, said = -1;
  const size = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H * 1.05;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--dw', Math.round(tall ? Math.min(W * 0.9, H * 0.46 * 1.12) : Math.min(H * 0.86 * 1.12, W * 0.5)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const sideText = () => { side.textContent = ctx.track ? `Side A · ${ctx.track.artists} — ${ctx.track.name}` : 'Side A'; };
  sideText();
  async function showLyric(line) {
    const alive = lseq.next();
    said = -1;
    if (line.isGap) { anim(txt, [{ opacity: 1 }, { opacity: 0.25 }], { duration: 500, fill: 'forwards' }); return; }
    await fontReady("'Playfair Display'", 700);
    if (!alive()) return;
    txt.getAnimations().forEach((a) => a.cancel());
    lyr = lyric(txt, line, { family: "'Playfair Display', Georgia, serif", weight: 700, lineHeight: 1.1, maxSize: 110, gap: 0.24 });
    txt.style.fontStyle = 'italic';
    anim(txt, [{ opacity: 0, transform: 'translateY(.4em)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (said >= 0) lyr.light(said);
  }
  const plate = el('div', 'plate', deck);
  const s = svg('svg', { viewBox: '-560 -500 1120 1000' }, plate);
  const defs = svg('defs', {}, s);
  defs.innerHTML = `
    <radialGradient id="tt-vinyl"><stop offset="0" stop-color="#262626"/><stop offset=".35" stop-color="#121212"/><stop offset="1" stop-color="#0a0a0a"/></radialGradient>
    <linearGradient id="tt-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="tt-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset="1" stop-color="#8d8d8d"/></linearGradient>
    <clipPath id="tt-label"><circle r="138"/></clipPath>
    <filter id="tt-glow"><feGaussianBlur stdDeviation="6"/></filter>`;
  const world = svg('g', { transform: 'translate(-70 0)' }, s);

  // platter + strobe dots
  svg('circle', { r: 446, fill: '#2b2b2b' }, world);
  const platter = svg('g', {}, world);
  svg('circle', { r: 440, fill: '#9a9a9a' }, platter);
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    svg('rect', { x: Math.cos(a) * 428 - 2, y: Math.sin(a) * 428 - 4, width: 4, height: 8, fill: '#444', transform: `rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 428} ${Math.sin(a) * 428})` }, platter);
  }
  // record
  svg('circle', { r: 412, fill: 'url(#tt-vinyl)' }, world);
  for (let r = 160; r < 405; r += 4) svg('circle', { r, fill: 'none', stroke: r % 12 ? '#1b1b1b' : '#0b0b0b', 'stroke-width': 1.2 }, world);
  const glowRing = svg('circle', { r: 300, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 30, opacity: 0, filter: 'url(#tt-glow)' }, world);
  const rings = svg('g', {}, world);
  // label
  const label = svg('g', {}, world);
  svg('circle', { r: 142, fill: 'var(--accent)' }, label);
  const art = svg('image', { x: -138, y: -138, width: 276, height: 276, 'clip-path': 'url(#tt-label)', preserveAspectRatio: 'xMidYMid slice' }, label);
  svg('circle', { r: 138, fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, label);
  // a new stretch of the song puts a different pressing on: another of the
  // artist's covers on the label, tinted its own way
  const pics = artCycler(ctx, (url, look, info) => {
    const swap = () => { art.setAttribute('href', url); art.style.filter = look.filter; };
    if (info.first) return swap();
    label.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 600, easing: 'ease-in-out' });
    setTimeout(swap, 300);
  }, { every: 6 });
  if (ctx.track) pics.track();
  svg('circle', { r: 9, fill: '#ddd', stroke: '#777', 'stroke-width': 2 }, world);
  // sheen (does not rotate)
  svg('path', { d: 'M0 0 L -300 -290 A 412 412 0 0 1 -60 -408 Z', fill: 'url(#tt-sheen)' }, world);
  svg('path', { d: 'M0 0 L 300 290 A 412 412 0 0 1 60 408 Z', fill: 'url(#tt-sheen)' }, world);
  const notes = svg('g', {}, world);

  // tonearm
  const L = Math.hypot(Math.cos((REF.deg * Math.PI) / 180) * REF.r - PIVOT.x, Math.sin((REF.deg * Math.PI) / 180) * REF.r - PIVOT.y);
  svg('circle', { cx: PIVOT.x, cy: PIVOT.y, r: 62, fill: '#2a2a2a' }, world);
  svg('circle', { cx: PIVOT.x, cy: PIVOT.y, r: 44, fill: '#bdbdbd', stroke: '#777', 'stroke-width': 3 }, world);
  const arm = svg('g', {}, world);
  svg('rect', { x: -95, y: -22, width: 60, height: 44, rx: 8, fill: '#333' }, arm); // counterweight
  svg('rect', { x: -10, y: -7, width: L - 50, height: 14, rx: 7, fill: 'url(#tt-arm)', stroke: '#777', 'stroke-width': 1 }, arm);
  const head = svg('g', { transform: `translate(${L - 60} 0) rotate(-22)` }, arm);
  svg('rect', { x: 0, y: -16, width: 80, height: 32, rx: 4, fill: '#222' }, head);
  svg('rect', { x: 52, y: -10, width: 22, height: 20, fill: '#c0392b' }, head);
  svg('rect', { x: 20, y: -30, width: 8, height: 18, fill: '#888' }, head); // finger lift
  svg('circle', { cx: 0, cy: 0, r: 22, fill: '#e0e0e0', stroke: '#777', 'stroke-width': 3 }, arm);

  // knobs and buttons
  const ui = svg('g', {}, s);
  ui.innerHTML = `
    <rect x="-540" y="400" width="80" height="44" rx="6" fill="#ddd" stroke="#888"/><text x="-500" y="428" text-anchor="middle" class="btn33">33</text>
    <rect x="-450" y="400" width="80" height="44" rx="6" fill="#bbb" stroke="#888"/><text x="-410" y="428" text-anchor="middle" class="btn33">45</text>
    <rect x="455" y="-450" width="18" height="300" rx="9" fill="#999"/><rect class="pitch" x="440" y="-320" width="48" height="26" rx="4" fill="#eee" stroke="#666"/>`;
  const power = svg('circle', { cx: -500, cy: -440, r: 12, fill: '#550' }, ui);

  for (let i = 0; i < 14; i++) {
    const sp = el('div', 'speck', plate);
    Object.assign(sp.style, { left: `${rand(5, 90)}%`, top: `${rand(30, 100)}%`, animationDuration: `${rand(6, 14)}s`, animationDelay: `${-rand(0, 14)}s` });
  }

  let spin = 0, omega = 0, armDeg = null, playing = false, current = null, songP = 0;

  function needleAngle(r) {
    const A = Math.hypot(PIVOT.x, PIVOT.y), alpha = Math.atan2(PIVOT.y, PIVOT.x);
    const k = clamp((r * r + A * A - L * L) / (2 * r * A), -1, 1);
    const c1 = alpha + Math.acos(k), c2 = alpha - Math.acos(k);
    const ref = (REF.deg * Math.PI) / 180;
    const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    return Math.abs(norm(c1 - ref)) < Math.abs(norm(c2 - ref)) ? c1 : c2;
  }
  const armAngleFor = (r) => {
    const phi = needleAngle(r);
    return (Math.atan2(Math.sin(phi) * r - PIVOT.y, Math.cos(phi) * r - PIVOT.x) * 180) / Math.PI;
  };

  async function onLine(line) {
    pics.line(line);
    showLyric(line);
    if (current) {
      const old = current.g;
      anim(old, [{ opacity: 1, transform: old.style.transform }, { opacity: 0, transform: old.style.transform.replace(/scale\([^)]*\)/, '') + ' scale(.82)' }], { duration: 900, easing: 'ease-in' })
        .finished.then(() => old.remove(), () => old.remove());
      current = null;
    }
    if (line.isGap) {
      for (let i = 0; i < 6; i++) {
        const phi = needleAngle(380 - 180 * songP);
        const t = svg('text', { class: 'notefly', x: Math.cos(phi) * 330, y: Math.sin(phi) * 330 }, notes);
        t.textContent = ['♪', '♫', '♩'][i % 3];
        anim(t, [{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: `translate(${rand(-120, 120)}px, ${rand(-260, -160)}px) rotate(${rand(-40, 40)}deg)`, opacity: 0 }],
          { duration: 2200, delay: i * 350, easing: 'ease-out' }).finished.then(() => t.remove());
      }
      return;
    }
    await fontReady("'Playfair Display'", 700);
    const r = clamp(385 - 190 * songP, 190, 385);
    let fs = 54;
    let font = `italic 700 ${fs}px 'Playfair Display'`;
    const maxLen = 2 * Math.PI * r * 0.78;
    let w = measure(line.text, font);
    if (w > maxLen) { fs *= maxLen / w; font = `italic 700 ${fs}px 'Playfair Display'`; w = measure(line.text, font); }

    const g = svg('g', {}, rings);
    const id = 'tt-path-' + line.index + '-' + Math.floor(rand(1e6));
    // counter-clockwise circle so text reads upright at the bottom, under the needle
    svg('path', { id, d: `M ${r} 0 A ${r} ${r} 0 1 0 ${-r} 0 A ${r} ${r} 0 1 0 ${r} 0`, fill: 'none' }, g);
    const text = svg('text', { class: 'lyr' + (line.isChorus ? ' chorus' : ''), 'font-size': fs, dy: -fs * 0.25 }, g);
    const tp = svg('textPath', { href: '#' + id }, text);
    const offsets = [];
    const spans = [...line.text].map((ch, k) => {
      offsets.push(measure(line.text.slice(0, k), font));
      const t = svg('tspan', {}, tp);
      t.textContent = ch;
      return t;
    });
    current = { g, r, w, offsets, spans, line };
    anim(g, [{ opacity: 0 }, { opacity: 1 }], 500);
    if (line.isChorus) {
      glowRing.setAttribute('r', r - fs / 2);
      anim(glowRing, [{ opacity: 0 }, { opacity: 0.5 }, { opacity: 0 }], { duration: Math.min(line.duration, 3000) });
    }
    if (line.repeat > 0) {
      // "skip" wobble when a chorus comes round again
      anim(deck, [{ transform: 'translate(0,0)' }, { transform: 'translate(-3px,2px) rotate(-.3deg)' }, { transform: 'translate(2px,-1px)' }, { transform: 'none' }], 300);
    }
  }

  return {
    meta: 'light',
    onBeat(b) { if (current?.line.isChorus) glowRing.animate([{ opacity: 0.15 + b.kick * 0.35 }, { opacity: 0.05 }], { duration: 300 }); },
    onWord({ index }) { said = index; lyr?.light(index); },
    destroy() { lseq.cancel(); ro.disconnect(); },
    onTrack(track) {
      sideText();
      pics.track();
      rings.innerHTML = '';
      current = null;
    },
    onLine,
    onReset() { rings.innerHTML = ''; current = null; txt.textContent = ''; lyr = null; },
    onPause(p) { playing = !p; power.setAttribute('fill', playing ? '#ff3b1f' : '#550'); },
    onTick({ dt, pos, p }) {
      songP = ctx.track ? clamp(pos / ctx.track.durationMs, 0, 1) : 0;
      omega += ((playing ? 200 : 0) - omega) * Math.min(1, dt * (playing ? 2.5 : 1.4));
      spin = (spin + omega * dt) % 360;
      label.setAttribute('transform', `rotate(${spin})`);
      platter.setAttribute('transform', `rotate(${spin})`);

      const r = current ? current.r : clamp(385 - 190 * songP, 190, 385);
      const target = playing ? armAngleFor(r) : armAngleFor(REF.r) - 24;
      armDeg = armDeg == null ? target : armDeg + (target - armDeg) * Math.min(1, dt * 3);
      arm.setAttribute('transform', `translate(${PIVOT.x} ${PIVOT.y}) rotate(${armDeg})`);

      if (current) {
        const phi = needleAngle(current.r);
        const sNow = Math.min(1, p / 0.85) * current.w;
        const theta = ((phi + sNow / current.r) * 180) / Math.PI;
        current.g.style.transform = `rotate(${theta}deg)`;
        current.spans.forEach((sp, k) => sp.classList.toggle('on', current.offsets[k] <= sNow));
      }
    },
  };
}
