// Hi-Fi: a clean little setup on a stage lit by the song's own cover.
//
// Four pieces of gear, drawn like product shots and floating on a blurred,
// darkened copy of the cover: the turntable, the receiver with its glowing
// display, a record sleeve leaning on the wall and a phone. Each line lands
// on ONE of them and the camera glides over to it, so the words keep moving
// from screen to screen:
//   ring    round the spinning vinyl (the chorus)
//   vfd     the receiver's display, the sung word big, the line underneath
//   sleeve  printed big on a fresh record sleeve that slides in
//   phone   a notification on the lock screen, words lighting as sung
// One accent colour from the cover ties it together.

import { el, svg, css, useFonts, measure, lyric, rand, pick, chance, noise } from './lib.js';

const F = "'Inter', system-ui, sans-serif";
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const WW = 1600, WH = 1000; // the world, in design pixels

// where each piece sits in the world, and the shot that frames it
const GEAR = {
  tt: { x: 60, y: 250, w: 640, h: 500 },
  sleeve: { x: 770, y: 80, w: 420, h: 420 },
  phone: { x: 1260, y: 90, w: 240, h: 470 },
  rx: { x: 770, y: 580, w: 780, h: 230 },
};
const SENDERS = ['mum', 'Jess', 'unknown number', 'Dani ✿', 'the group chat', 'him', 'Bea', 'little sis', 'Marcus'];
// sleeve looks: [background, ink, family, weight, upper, style]
const SLEEVES = [
  ['#f1ece2', '#141414', "'Inter', sans-serif", 800, true, 'normal'],
  ['#121212', '#f4f1ea', "'Instrument Serif', serif", 400, false, 'italic'],
  ['var(--ac)', '#101010', "'Anton', sans-serif", 400, true, 'normal'],
  ['#e9e4da', '#1b1b1b', "'Instrument Serif', serif", 400, false, 'normal'],
  ['#1d1d20', 'var(--ac)', "'Inter', sans-serif", 800, false, 'normal'],
];

css('sc-hifi', `
.sc-hifi { position: absolute; inset: 0; overflow: hidden; background: #0c0c0e; color: #f4f4f5; font-family: ${F}; --ac: hsl(192 85% 62%); }
.sc-hifi .amb { position: absolute; inset: -12%; }
.sc-hifi .amb i { position: absolute; inset: 0; background: center / cover no-repeat; filter: blur(70px) saturate(1.25) brightness(.42); opacity: 0; transition: opacity 1.6s ease; }
.sc-hifi .amb i.on { opacity: 1; }
.sc-hifi .vig { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 60% 55% at 50% 46%, rgba(255,255,255,.05), transparent 60%),
              radial-gradient(ellipse 90% 80% at 50% 50%, transparent 40%, rgba(0,0,0,.62) 100%); }

/* the camera: the world glides to frame one piece; inside, a slow push-in */
.sc-hifi .world { position: absolute; left: 0; top: 0; width: ${WW}px; height: ${WH}px; transform-origin: 0 0; will-change: transform;
  transition: transform 1.15s cubic-bezier(.65,0,.25,1); }
.sc-hifi .drift { position: absolute; inset: 0; transform-origin: var(--fx, 50%) var(--fy, 50%); }
.sc-hifi .gear { position: absolute; }

/* ---- turntable ---- */
.sc-hifi .tt { --D: 500px; width: calc(var(--D) * 1.28); height: var(--D); border-radius: 18px;
  background: linear-gradient(180deg, #2a2a2d 0%, #1c1c1f 55%, #161618 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.09), inset 0 -1px 0 rgba(0,0,0,.6), 0 10px 20px rgba(0,0,0,.45), 0 45px 100px rgba(0,0,0,.55); }
.sc-hifi .platter { position: absolute; width: 450px; height: 450px; left: 25px; top: 25px; border-radius: 50%;
  background: conic-gradient(from 30deg, #8d8e92, #cfd0d3, #8a8b8f, #c4c5c8, #8d8e92, #d6d7da, #8d8e92); box-shadow: 0 2px 6px rgba(0,0,0,.6); }
.sc-hifi .rec { position: absolute; inset: 2.2%; border-radius: 50%; will-change: transform;
  background: repeating-radial-gradient(circle, #121214 0 1.1px, #0a0a0b 1.1px 2.3px); box-shadow: inset 0 0 0 6px #070708; }
.sc-hifi .label { position: absolute; left: 31%; top: 31%; width: 38%; height: 38%; border-radius: 50%; background: var(--ac) center / cover no-repeat;
  box-shadow: 0 0 0 3px rgba(0,0,0,.5); }
.sc-hifi .spindle { position: absolute; left: 50%; top: 50%; width: 2.6%; height: 2.6%; transform: translate(-50%, -50%); border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #f2f2f2, #77787c); }
.sc-hifi .sheen { position: absolute; inset: 2.2%; border-radius: 50%; pointer-events: none;
  background: conic-gradient(from 0deg, transparent 0 30deg, rgba(255,255,255,.07) 45deg, transparent 62deg 210deg, rgba(255,255,255,.05) 225deg, transparent 242deg);
  -webkit-mask: radial-gradient(circle, transparent 19.5%, #000 20.5%); mask: radial-gradient(circle, transparent 19.5%, #000 20.5%); }
.sc-hifi svg.arm { position: absolute; right: 0; top: 0; width: 230px; height: 450px; overflow: visible; }
.sc-hifi svg.arm .swing { transition: transform 1.2s cubic-bezier(.5,0,.2,1); transform-origin: 150px 70px; }
.sc-hifi.playing svg.arm .swing { transform: rotate(23deg); }
.sc-hifi .led { position: absolute; left: 28px; bottom: 22px; width: 8px; height: 8px; border-radius: 50%; background: #3a1a12; transition: background .3s, box-shadow .3s; }
.sc-hifi.playing .led { background: var(--ac); box-shadow: 0 0 10px var(--ac); }
.sc-hifi svg.ring { position: absolute; width: 680px; height: 680px; left: -90px; top: -90px; overflow: visible; pointer-events: none; }
.sc-hifi svg.ring text { font-family: ${F}; font-weight: 800; letter-spacing: .02em; }
.sc-hifi svg.ring tspan { fill: rgba(255,255,255,.17); transition: fill .18s ease; }
.sc-hifi svg.ring tspan.on { fill: #fff; }
.sc-hifi svg.ring tspan.now { fill: var(--ac); }
.sc-hifi svg.ring tspan.dot { fill: rgba(255,255,255,.28); }

/* ---- receiver ---- */
.sc-hifi .rx { border-radius: 14px; background: linear-gradient(180deg, #2b2b2e, #18181a);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.1), 0 10px 20px rgba(0,0,0,.45), 0 40px 90px rgba(0,0,0,.5); }
.sc-hifi .rx .scr { position: absolute; left: 26px; top: 26px; width: 540px; height: 178px; border-radius: 8px; overflow: hidden;
  background: linear-gradient(180deg, #0c0e0f, #050606); box-shadow: inset 0 0 0 1px rgba(255,255,255,.05), inset 0 8px 20px rgba(0,0,0,.8);
  display: grid; grid-template-rows: 1fr auto auto; justify-items: center; align-items: center; padding: 12px 22px 10px; box-sizing: border-box; }
.sc-hifi .rx .w { font-weight: 800; color: var(--ac); white-space: nowrap; line-height: 1; filter: brightness(1.15);
  text-shadow: 0 0 .12em color-mix(in srgb, var(--ac) 60%, transparent), 0 0 .5em color-mix(in srgb, var(--ac) 22%, transparent); }
.sc-hifi .rx .w.in { animation: hf-in .22s cubic-bezier(.2,.9,.3,1.2); }
.sc-hifi .rx .w.idle { color: color-mix(in srgb, var(--ac) 45%, #222); text-shadow: none; font-weight: 600; letter-spacing: .3em; }
@keyframes hf-in { from { opacity: 0; transform: translateY(.12em) scale(.94); } }
.sc-hifi .rx .sub { font-weight: 500; font-size: 15px; letter-spacing: .04em; color: rgba(255,255,255,.22); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.sc-hifi .rx .sub .lit { color: rgba(255,255,255,.75); }
.sc-hifi .rx .bars { display: flex; gap: 3px; height: 22px; align-items: flex-end; margin-top: 6px; }
.sc-hifi .rx .bars i { width: 9px; height: 100%; background: color-mix(in srgb, var(--ac) 70%, transparent); transform-origin: 50% 100%; transform: scaleY(.1); border-radius: 1px; opacity: .55; }
.sc-hifi .rx .knob { position: absolute; right: 44px; top: 40px; width: 150px; height: 150px; border-radius: 50%;
  background: conic-gradient(from 10deg, #7b7c80, #d6d7da, #6f7074, #c9cacd, #7b7c80, #dedfe2, #7b7c80);
  box-shadow: 0 6px 14px rgba(0,0,0,.6), inset 0 0 0 6px rgba(0,0,0,.15); transition: transform .6s cubic-bezier(.3,.8,.2,1); }
.sc-hifi .rx .knob::after { content: ''; position: absolute; left: 50%; top: 10px; width: 5px; height: 22px; margin-left: -2.5px; border-radius: 3px; background: #222; }
.sc-hifi .rx .btns { position: absolute; left: 590px; top: 40px; display: grid; gap: 12px; }
.sc-hifi .rx .btns i { width: 22px; height: 22px; border-radius: 50%; background: #111; box-shadow: inset 0 1px 0 rgba(255,255,255,.12); }
.sc-hifi .rx .btns i.on { background: var(--ac); box-shadow: 0 0 10px var(--ac); }

/* ---- sleeve ---- */
.sc-hifi .sleeve { transform: rotate(-1.5deg); }
.sc-hifi .jk { position: absolute; inset: 0; border-radius: 3px; overflow: hidden; padding: 34px; box-sizing: border-box;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.08), 0 10px 20px rgba(0,0,0,.4), 0 36px 80px rgba(0,0,0,.5); }
.sc-hifi .jk.art { background: center / cover no-repeat; }
.sc-hifi .jk .t { position: absolute; left: 34px; right: 34px; top: 40px; bottom: 76px; display: flex; flex-wrap: wrap; align-content: flex-start; --ghost: .16; }
.sc-hifi .jk .t .hero { color: var(--ac); }
.sc-hifi .jk.acc .t .hero, .sc-hifi .jk.acc-ink .t .hero { color: inherit; }
.sc-hifi .jk .ft { position: absolute; left: 34px; right: 34px; bottom: 28px; display: flex; justify-content: space-between; align-items: end;
  font: 600 12px/1.2 ${F}; letter-spacing: .14em; text-transform: uppercase; opacity: .6; }
.sc-hifi .jk .ft s { width: 40px; height: 40px; border-radius: 2px; background: center / cover no-repeat; opacity: 1; text-decoration: none; }

/* ---- phone ---- */
.sc-hifi .phone { border-radius: 38px; background: #0b0b0c; padding: 9px; box-sizing: border-box; transform: rotate(3deg);
  box-shadow: inset 0 0 0 1.5px #3a3a3e, 0 10px 20px rgba(0,0,0,.45), 0 40px 90px rgba(0,0,0,.55); }
.sc-hifi .phone .scrn { position: absolute; inset: 9px; border-radius: 30px; overflow: hidden; background: #111 center / cover no-repeat; }
.sc-hifi .phone .scrn::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.25), rgba(0,0,0,.55)); }
.sc-hifi .phone .isl { position: absolute; left: 50%; top: 10px; width: 70px; height: 20px; margin-left: -35px; border-radius: 12px; background: #000; z-index: 2; }
.sc-hifi .phone .clk { position: absolute; left: 0; right: 0; top: 44px; text-align: center; font: 700 64px/1 ${F}; letter-spacing: -.02em; color: rgba(255,255,255,.92); }
.sc-hifi .phone .day { position: absolute; left: 0; right: 0; top: 30px; text-align: center; font: 600 12px/1 ${F}; color: rgba(255,255,255,.75); }
.sc-hifi .phone .ns { position: absolute; left: 10px; right: 10px; top: 140px; bottom: 20px; }
.sc-hifi .nt { position: absolute; left: 0; right: 0; top: 0; border-radius: 16px; padding: 10px 12px 12px; box-sizing: border-box;
  background: rgba(40,40,44,.72); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  transition: transform .5s cubic-bezier(.3,.8,.2,1), opacity .4s ease; }
.sc-hifi .nt .hd { display: flex; align-items: center; gap: 7px; font: 600 11px/1 ${F}; color: rgba(255,255,255,.6); margin-bottom: 6px; }
.sc-hifi .nt .hd i { width: 18px; height: 18px; border-radius: 5px; background: var(--ac); }
.sc-hifi .nt .hd b { color: #fff; font-weight: 700; flex: 1; }
.sc-hifi .nt .bd { height: 92px; display: flex; flex-wrap: wrap; align-content: flex-start; color: #fff; --ghost: .25; }
.sc-hifi .nt.old .bd { height: auto; max-height: 2.6em; overflow: hidden; font-size: 13px !important; line-height: 1.3 !important; color: rgba(255,255,255,.7); }
.sc-hifi.buzz .phone { animation: hf-buzz .42s linear; }
@keyframes hf-buzz { 0%,100% { transform: rotate(3deg); } 20% { transform: rotate(3deg) translateX(-4px); } 40% { transform: rotate(3deg) translateX(4px); } 60% { transform: rotate(3deg) translateX(-3px); } 80% { transform: rotate(3deg) translateX(2px); } }
`);

export default function turntable(root, ctx) {
  root.classList.add('sc-hifi');
  useFonts('Inter:wght@500;600;700;800', 'Instrument+Serif:ital@0;1', 'Anton');

  const amb = el('div', 'amb', root);
  const ambs = [el('i', null, amb), el('i', null, amb)];
  let ambTop = 0;
  el('div', 'vig', root);
  const world = el('div', 'world', root);
  const drift = el('div', 'drift', world);
  const place = (cls, g) => { const e = el('div', 'gear ' + cls, drift); Object.assign(e.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' }); return e; };

  // ---- turntable ----
  const tt = place('tt', GEAR.tt);
  const platter = el('div', 'platter', tt);
  const rec = el('div', 'rec', platter);
  const label = el('div', 'label', rec);
  el('div', 'spindle', rec);
  el('div', 'sheen', platter);
  el('div', 'led', tt);
  const arm = svg('svg', { class: 'arm', viewBox: '0 0 200 400' }, tt);
  const swing = svg('g', { class: 'swing' }, arm);
  svg('circle', { cx: 150, cy: 70, r: 26, fill: '#26272a', stroke: '#3a3b3f', 'stroke-width': 2 }, arm);
  svg('circle', { cx: 150, cy: 70, r: 12, fill: '#b9babd' }, arm);
  svg('path', { d: 'M150 70 L150 280 L118 330', fill: 'none', stroke: '#cfd0d3', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, swing);
  svg('rect', { x: 100, y: 322, width: 30, height: 44, rx: 4, fill: '#1d1e20', stroke: '#8d8e92', 'stroke-width': 2, transform: 'rotate(32 115 344)' }, swing);
  svg('rect', { x: 140, y: 18, width: 20, height: 34, rx: 5, fill: '#3a3b3f' }, arm);
  // ring on the vinyl: svg centred on the record, 1 unit = 3.4px
  const ring = svg('svg', { class: 'ring', viewBox: '-100 -100 200 200' }, tt);
  const ringG = svg('g', {}, ring);
  const R = 47;
  svg('path', { id: 'hf-arc', d: `M 0 ${-R} A ${R} ${R} 0 1 1 -0.01 ${-R}`, fill: 'none' }, ringG);
  const ringText = svg('text', {}, ringG);
  const ringPath = document.createElementNS(NS, 'textPath');
  ringPath.setAttribute('href', '#hf-arc');
  ringText.appendChild(ringPath);
  let ringSpans = [];

  // ---- receiver ----
  const rx = place('rx', GEAR.rx);
  const scr = el('div', 'scr', rx);
  const vW = el('div', 'w idle', scr, 'HI-FI');
  const vSub = el('div', 'sub', scr);
  const barsEl = el('div', 'bars', scr);
  const bars = Array.from({ length: 36 }, () => el('i', null, barsEl));
  const knob = el('div', 'knob', rx);
  const btnWrap = el('div', 'btns', rx);
  const btns = Array.from({ length: 3 }, () => el('i', null, btnWrap));
  btns[0].classList.add('on');
  let subSpans = [];

  // ---- sleeve ----
  const sleeve = place('sleeve', GEAR.sleeve);
  let jacket = el('div', 'jk art', sleeve);
  let sleeveNo = randi0(SLEEVES.length);

  // ---- phone ----
  const phone = place('phone', GEAR.phone);
  const scrn = el('div', 'scrn', phone);
  el('div', 'isl', phone);
  const day = el('div', 'day', scrn);
  const clk = el('div', 'clk', scrn);
  const ns = el('div', 'ns', scrn);
  const stamp = () => {
    const d = new Date();
    clk.textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
    day.textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  stamp();
  let notes = [];

  // ---- state ----
  let line = null, said = -1, playing = false, paused = false, where = null, lastWhere = null, stayed = 0;
  let lyrNow = null; // the lyric() handle of whatever is showing the line
  let recDeg = rand(360), ringDeg = 0, cover = '', t0 = 0;

  function randi0(n) { return Math.floor(Math.random() * n); }

  function setAccent() {
    const [r, g, b] = (ctx.accent || [80, 200, 230]).map((v) => v / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
    const s = d ? d / (1 - Math.abs(mx + mn - 1)) : 0;
    root.style.setProperty('--ac', s < 0.15 ? 'hsl(192 85% 62%)' : `hsl(${h.toFixed(0)} ${Math.round(Math.max(70, Math.min(92, s * 110)))}% 64%)`);
  }
  function setCover(url) {
    cover = url || '';
    label.style.backgroundImage = url ? `url("${url}")` : '';
    scrn.style.backgroundImage = url ? `url("${url}")` : '';
    if (jacket.classList.contains('art')) jacket.style.backgroundImage = url ? `url("${url}")` : '';
    if (!url) { ambs.forEach((a) => a.classList.remove('on')); return; }
    const im = new Image();
    im.onload = () => {
      const next = ambs[1 - ambTop];
      next.style.backgroundImage = `url("${url}")`;
      next.classList.add('on'); ambs[ambTop].classList.remove('on'); ambTop = 1 - ambTop;
    };
    im.src = url;
  }

  // ---- camera ----
  const portrait = () => innerHeight > innerWidth * 1.05;
  function frame(rect, { fill = 0.84, push = 1.035, ms } = {}) {
    const VW = root.clientWidth || innerWidth, VH = root.clientHeight || innerHeight;
    const s = Math.min((VW * fill) / rect.w, (VH * fill * 0.86) / rect.h);
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    const tx = VW / 2 - cx * s, ty = VH * 0.46 - cy * s;
    world.style.transitionDuration = (ms ?? 1150) + 'ms';
    world.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
    // a slow push-in on the piece in shot while the line plays
    drift.style.setProperty('--fx', cx + 'px'); drift.style.setProperty('--fy', cy + 'px');
    drift.style.transition = 'none'; drift.style.transform = 'scale(1)';
    void drift.offsetWidth;
    const dur = Math.max(2, Math.min(9, (line?.duration || 4000) / 1000 + 0.6));
    drift.style.transition = `transform ${dur}s linear`;
    drift.style.transform = `scale(${reduce.matches ? 1 : push})`;
  }
  const union = (...gs) => {
    const x = Math.min(...gs.map((g) => g.x)), y = Math.min(...gs.map((g) => g.y));
    return { x, y, w: Math.max(...gs.map((g) => g.x + g.w)) - x, h: Math.max(...gs.map((g) => g.y + g.h)) - y };
  };
  const WIDE = union(...Object.values(GEAR));
  function shoot(w) {
    const g = GEAR[w === 'ring' ? 'tt' : w === 'vfd' ? 'rx' : w];
    if (portrait()) {
      // on a phone, go in close: just the record, just the display's glass
      if (w === 'ring') return frame({ x: GEAR.tt.x + 25, y: GEAR.tt.y + 25, w: 450, h: 450 }, { fill: 0.98 });
      if (w === 'vfd') return frame({ x: GEAR.rx.x + 10, y: GEAR.rx.y + 10, w: 570, h: 210 }, { fill: 1 });
      return frame(g, { fill: w === 'phone' ? 0.8 : 0.92 });
    }
    // on a wide screen the display and the sleeve sometimes share the shot with a neighbour
    if (w === 'vfd' && chance(0.35)) return frame(union(GEAR.rx, GEAR.sleeve), { fill: 0.9 });
    if (w === 'sleeve' && chance(0.3)) return frame(union(GEAR.sleeve, GEAR.phone), { fill: 0.9 });
    frame(g, { fill: w === 'phone' ? 0.78 : w === 'ring' ? 0.86 : 0.8 });
  }

  // ---- ring ----
  const CIRC = 2 * Math.PI * R;
  const ringSize = (text) => { const w10 = measure(text, `800 10px ${F}`); return w10 ? (CIRC * 0.9 * 10) / w10 : 99; };
  const ringFits = (text) => ringSize(text + ' · ') >= 5.6;
  function setRing(l) {
    ringPath.textContent = ''; ringSpans = [];
    const copies = ringSize(`${l.text} · ${l.text} · `) >= 6.4 ? 2 : 1;
    ringText.setAttribute('font-size', Math.min(8.5, ringSize(Array(copies).fill(l.text + ' · ').join(''))).toFixed(2));
    for (let c = 0; c < copies; c++) {
      l.words.forEach((w, i) => {
        const t = document.createElementNS(NS, 'tspan');
        t.textContent = w + ' '; t.dataset.i = i;
        ringPath.appendChild(t); ringSpans.push(t);
      });
      const dot = document.createElementNS(NS, 'tspan');
      dot.setAttribute('class', 'dot'); dot.textContent = '·  ';
      ringPath.appendChild(dot);
    }
    if (!l.wordTimes?.length) ringSpans.forEach((t) => t.setAttribute('class', 'on'));
    ringDeg = -6;
  }
  const ringWord = (i) => { for (const t of ringSpans) { const k = +t.dataset.i; t.setAttribute('class', k < i ? 'on' : k === i ? 'now' : ''); } };
  const clearRing = () => { ringPath.textContent = ''; ringSpans = []; };

  // ---- receiver ----
  function vfdWord(i) {
    const w = line?.words[i] ?? '';
    vW.className = 'w';
    vW.textContent = w;
    const at = measure(w || ' ', `800 100px ${F}`) / 100;
    vW.style.fontSize = Math.max(20, Math.min(92, at ? 480 / at : 92)).toFixed(1) + 'px';
    void vW.offsetWidth; vW.classList.add('in');
    subSpans.forEach((s, k) => s.classList.toggle('lit', k <= i));
    knob.style.transform = `rotate(${(-120 + ((i + 1) / Math.max(1, subSpans.length)) * 240).toFixed(0)}deg)`;
  }
  function setVfd(l) {
    vSub.textContent = '';
    subSpans = l.words.map((w, i) => { const s = el('span', null, vSub, w + (i < l.words.length - 1 ? ' ' : '')); return s; });
    btns.forEach((b, k) => b.classList.toggle('on', k === randi0(3)));
    vfdWord(0);
  }
  function clearVfd() {
    vW.className = 'w idle'; vW.style.fontSize = '30px';
    vW.textContent = (ctx.track?.name || 'HI-FI').toUpperCase().slice(0, 22);
    vSub.textContent = ''; subSpans = [];
  }

  // ---- sleeve ----
  function setSleeve(l) {
    const old = jacket;
    sleeveNo = (sleeveNo + 1 + randi0(SLEEVES.length - 1)) % SLEEVES.length;
    const [bg, ink, fam, wt, up, st] = SLEEVES[sleeveNo];
    jacket = el('div', 'jk' + (bg === 'var(--ac)' ? ' acc' : '') + (ink === 'var(--ac)' ? ' acc-ink' : ''), sleeve);
    Object.assign(jacket.style, { background: bg, color: ink });
    const t = el('div', 't', jacket);
    t.style.fontStyle = st;
    const ft = el('div', 'ft', jacket);
    el('span', null, ft, `${ctx.track?.artists || ''}`.slice(0, 26));
    const s = el('s', null, ft);
    if (cover) s.style.backgroundImage = `url("${cover}")`;
    lyrNow = lyric(t, l, { family: fam, weight: wt, upper: up, lineHeight: fam.includes('Anton') ? 1.02 : 1.06, mix: false, entrance: 'rise', fill: 1, cap: 96, maxSize: 96, gap: 0.24 });
    t.style.textAlign = 'left';
    jacket.animate([{ transform: 'translate(38%, -4%) rotate(5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-16%, 10%) rotate(-6deg)', opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => old.remove(), () => old.remove());
  }
  function clearSleeve() {
    if (jacket.classList.contains('art')) return;
    const old = jacket;
    jacket = el('div', 'jk art', sleeve);
    jacket.style.backgroundImage = cover ? `url("${cover}")` : '';
    sleeve.insertBefore(jacket, old);
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
  }

  // ---- phone ----
  function setPhone(l) {
    stamp();
    // older notifications slide down, shrink to a faded line, then go
    notes.forEach((n) => n.classList.add('old'));
    const nt = el('div', 'nt', ns);
    const hd = el('div', 'hd', nt);
    el('i', null, hd); el('b', null, hd, pick(SENDERS)); el('span', null, hd, 'now');
    const bd = el('div', 'bd', nt);
    ns.prepend(nt);
    notes.unshift(nt);
    lyrNow = lyric(bd, l, { family: F, weight: 600, lineHeight: 1.2, mix: false, hero: false, entrance: 'rise', fill: 1, cap: 25, maxSize: 25 });
    while (notes.length > 3) notes.pop().remove();
    let y = 0;
    notes.forEach((n, k) => {
      n.style.transform = `translateY(${y}px) scale(${k ? 0.97 : 1})`;
      n.style.opacity = k ? String(0.75 - k * 0.2) : '1';
      y += n.offsetHeight + 10;
    });
    nt.animate([{ transform: 'translateY(-30px) scale(.96)', opacity: 0 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    root.classList.remove('buzz'); void root.offsetWidth; root.classList.add('buzz');
  }
  function clearPhone() { notes.forEach((n, k) => { n.classList.add('old'); n.style.opacity = String(0.55 - k * 0.15); }); }

  // ---- where each line goes ----
  function choose(l) {
    const timed = !!l.wordTimes?.length;
    if (l.isChorus) {
      const opts = ['ring', 'sleeve', ...(timed ? ['vfd'] : [])].filter((w) => w !== 'ring' || ringFits(l.text));
      if (lastWhere && opts.includes(lastWhere) && stayed < 1 && chance(0.4)) return lastWhere;
      return pick(opts.filter((w) => w !== lastWhere)) || opts[0];
    }
    const opts = ['phone', 'sleeve', ...(timed ? ['vfd'] : [])];
    // now and then a line stays put, so it never feels jumpy
    if (lastWhere && opts.includes(lastWhere) && stayed < 1 && chance(0.3)) return lastWhere;
    return pick(opts.filter((w) => w !== lastWhere));
  }
  const clearers = { ring: clearRing, vfd: clearVfd, sleeve: clearSleeve, phone: clearPhone };

  function onLine(l) {
    line = l; said = -1; lyrNow = null;
    if (l.isGap || !l.text.trim()) {
      if (where) clearers[where]();
      where = null;
      frame(WIDE, { fill: 0.94, push: 1.02 });
      return;
    }
    const w = choose(l);
    stayed = w === lastWhere ? stayed + 1 : 0;
    if (where && where !== w) clearers[where]();
    where = lastWhere = w;
    if (w === 'ring') setRing(l);
    else if (w === 'vfd') setVfd(l);
    else if (w === 'sleeve') setSleeve(l);
    else setPhone(l);
    shoot(w);
  }

  setAccent();
  setCover(ctx.track?.artUrl);
  clearVfd();
  frame(WIDE, { fill: 0.94, push: 1, ms: 0 });

  const ro = new ResizeObserver(() => { if (where) shoot(where); else frame(WIDE, { fill: 0.94, push: 1, ms: 0 }); });
  ro.observe(root);

  return {
    onTrack(track) {
      setAccent();
      setCover(track?.artUrl);
      [clearRing, clearVfd, clearSleeve].forEach((f) => f());
      notes.forEach((n) => n.remove()); notes = [];
      where = lastWhere = null; stayed = 0;
      frame(WIDE, { fill: 0.94, push: 1.02 });
    },
    onLine,
    onWord({ index }) {
      said = index;
      if (where === 'ring') ringWord(index);
      else if (where === 'vfd') vfdWord(index);
      else lyrNow?.light(index);
    },
    onPause(p) { paused = p; playing = !p; root.classList.toggle('playing', playing); },
    onReset() { if (where) clearers[where](); where = null; line = null; frame(WIDE, { fill: 0.94, push: 1 }); },
    onTick({ dt, beat }) {
      if (!playing && !paused) { playing = true; root.classList.add('playing'); }
      t0 += dt;
      if (reduce.matches) return;
      recDeg = (recDeg + dt * 198) % 360; // 33⅓ rpm
      rec.style.transform = `rotate(${recDeg.toFixed(2)}deg)`;
      if (where === 'ring') { ringDeg -= dt * 7; ringG.setAttribute('transform', `rotate(${ringDeg.toFixed(2)})`); }
      // the receiver's meter dances with the music
      const e = playing ? (beat?.energy ?? 0.5) : 0;
      for (let k = 0; k < bars.length; k++) {
        const v = Math.max(0.06, Math.min(1, e * (0.25 + 0.75 * (noise(t0 * 3.2 + k * 0.37, k) + 1) / 2) * (1.15 - Math.abs(k - 17) / 30)));
        bars[k].style.transform = `scaleY(${v.toFixed(2)})`;
      }
    },
    destroy() { ro.disconnect(); },
  };
}
