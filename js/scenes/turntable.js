// Hi-Fi: a clean little setup on a stage lit by the song's own cover.
//
// Four pieces of gear, drawn like product shots and floating on a blurred,
// darkened copy of the cover: the turntable, the receiver with its glowing
// display, a record sleeve leaning on the wall and a phone running the whole
// Group Chat. Each line lands on ONE of them and the camera glides over to
// it, so the words keep moving from screen to screen:
//   ring    round the spinning vinyl (the chorus)
//   vfd     the receiver's display: the sung word big, a station tuning in
//           with the line scrolling across, or a track menu scrolling to it
//   sleeve  printed big on a fresh sleeve, or added to the track list on its back
//   phone   the group chat: threads, contacts, calls, photos
// Now and then the record is swapped for another of the artist's covers.
// One accent colour from the cover ties it together.

import { el, svg, css, useFonts, measure, lyric, rand, pick, chance, noise, songPlaces } from './lib.js';
import { coversFor } from './art.js';
import { loadScene } from './index.js';

const F = "'Inter', system-ui, sans-serif";
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const WW = 1600, WH = 1000; // the world, in design pixels

// where each piece sits in the world, and the shot that frames it
const GEAR = {
  tt: { x: 60, y: 300, w: 640, h: 500 },
  sleeve: { x: 770, y: 110, w: 420, h: 420 },
  phone: { x: 1250, y: 60, w: 300, h: 600 },
  rx: { x: 770, y: 680, w: 780, h: 230 },
};
const STATIONS = ['KOPI FM', 'NIGHT FM', 'LATE SHOW', 'HI-FI 101', 'SLOW JAMS', 'AFTER DARK'];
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
  display: grid; grid-template-rows: 1fr auto; justify-items: center; align-items: center; padding: 12px 22px 10px; box-sizing: border-box; }
.sc-hifi .rx .panes { position: relative; width: 100%; height: 100%; }
.sc-hifi .rx .pane { position: absolute; inset: 0; display: grid; justify-items: center; align-items: center; opacity: 0; transition: opacity .22s ease; }
.sc-hifi .rx .scr[data-m='w'] .pw, .sc-hifi .rx .scr[data-m='t'] .pt, .sc-hifi .rx .scr[data-m='l'] .pl { opacity: 1; }
.sc-hifi .rx .pw { grid-template-rows: 1fr auto; }
.sc-hifi .rx .pt { grid-template-rows: auto auto 1fr; justify-items: stretch; }
.sc-hifi .rx .fq { display: flex; justify-content: space-between; font: 700 14px/1 ${F}; letter-spacing: .22em; color: color-mix(in srgb, var(--ac) 75%, #fff); padding-top: 2px; }
.sc-hifi .rx .fq b { font-weight: 800; letter-spacing: .08em; }
.sc-hifi .rx .scale { position: relative; height: 12px; margin: 8px 0 0; border-bottom: 1px solid rgba(255,255,255,.14);
  background: repeating-linear-gradient(90deg, rgba(255,255,255,.22) 0 1px, transparent 1px 13px) bottom / 100% 7px no-repeat; }
.sc-hifi .rx .nd { position: absolute; top: -5px; bottom: -3px; width: 2px; left: var(--at, 30%); background: var(--ac); box-shadow: 0 0 8px var(--ac); transition: left 1s cubic-bezier(.3,.8,.2,1); }
.sc-hifi .rx .rds { overflow: hidden; align-self: center; text-align: center; text-wrap: balance; }
.sc-hifi .rx .rds .row { display: block; font: 800 48px/1.08 ${F}; color: rgba(255,255,255,.42); transition: transform .4s cubic-bezier(.3,.8,.2,1); }
.sc-hifi .rx .rds .row .lit { color: var(--ac); text-shadow: 0 0 .15em color-mix(in srgb, var(--ac) 55%, transparent); }
.sc-hifi .rx .pl { justify-items: stretch; align-items: end; overflow: hidden; }
.sc-hifi .rx .list { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.sc-hifi .rx .it { display: flex; gap: 12px; align-items: baseline; font: 600 14px/1.3 ${F}; color: rgba(255,255,255,.32); padding: 2px 10px; border-radius: 5px;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.sc-hifi .rx .it b { font-weight: 600; color: rgba(255,255,255,.22); flex: none; width: 1.7em; }
.sc-hifi .rx .it span { overflow: hidden; text-overflow: ellipsis; }
.sc-hifi .rx .it.cur { white-space: normal; font-weight: 800; line-height: 1.12; color: rgba(255,255,255,.2); padding: 7px 10px;
  background: color-mix(in srgb, var(--ac) 14%, transparent); box-shadow: inset 3px 0 0 var(--ac); }
.sc-hifi .rx .it.cur span { overflow: visible; }
.sc-hifi .rx .it.cur b { font-size: 14px; color: var(--ac); }
.sc-hifi .rx .it.cur i { font-style: normal; transition: color .15s; }
.sc-hifi .rx .it.cur i.lit { color: #fff; }
.sc-hifi .rx .w { font-weight: 800; align-self: end; color: var(--ac); white-space: nowrap; line-height: 1; filter: brightness(1.15);
  text-shadow: 0 0 .12em color-mix(in srgb, var(--ac) 60%, transparent), 0 0 .5em color-mix(in srgb, var(--ac) 22%, transparent); }
.sc-hifi .rx .w.in { animation: hf-in .22s cubic-bezier(.2,.9,.3,1.2); }
.sc-hifi .rx .w.idle { color: color-mix(in srgb, var(--ac) 45%, #222); text-shadow: none; font-weight: 600; letter-spacing: .3em; }
@keyframes hf-in { from { opacity: 0; transform: translateY(.12em) scale(.94); } }
.sc-hifi .rx .sub { font-weight: 500; font-size: 20px; line-height: 1.15; letter-spacing: .02em; color: rgba(255,255,255,.62); text-align: center; max-width: 100%; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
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
.sc-hifi .jk .t { position: absolute; left: 34px; right: 34px; top: 40px; bottom: 76px; display: flex; flex-wrap: wrap; align-content: flex-start; --ghost: .42; }
.sc-hifi .jk .t .hero { color: var(--ac); }
.sc-hifi .jk.acc .t .hero, .sc-hifi .jk.acc-ink .t .hero { color: inherit; }
.sc-hifi .jk .ft { position: absolute; left: 34px; right: 34px; bottom: 28px; display: flex; justify-content: space-between; align-items: end;
  font: 600 12px/1.2 ${F}; letter-spacing: .14em; text-transform: uppercase; opacity: .6; }
.sc-hifi .jk .ft s { width: 40px; height: 40px; border-radius: 2px; background: center / cover no-repeat; opacity: 1; text-decoration: none; }

/* ---- sleeve, back ---- */
.sc-hifi .jk.back { padding: 30px 32px; display: flex; flex-direction: column; gap: 10px; }
.sc-hifi .jk.back h5 { margin: 0; display: flex; justify-content: space-between; font: 800 13px/1 ${F}; letter-spacing: .22em; text-transform: uppercase; opacity: .55; }
.sc-hifi .jk.back ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 6px; font: 500 15px/1.25 ${F}; }
.sc-hifi .jk.back ol li { display: flex; gap: 12px; opacity: .45; white-space: nowrap; overflow: hidden; }
.sc-hifi .jk.back ol li b { flex: none; width: 1.6em; font-weight: 700; }
.sc-hifi .jk.back ol li span { overflow: hidden; text-overflow: ellipsis; }
.sc-hifi .jk.back .cur { flex: 1; display: flex; gap: 12px; min-height: 0; }
.sc-hifi .jk.back .cur > b { flex: none; width: 1.6em; font: 800 15px/1.6 ${F}; color: var(--ac); }
.sc-hifi .jk.back .cur .t { position: relative; inset: auto; flex: 1; height: 100%; }
.sc-hifi .jk.back .bc { display: flex; justify-content: space-between; align-items: end; font: 600 10px/1.3 ${F}; letter-spacing: .14em; text-transform: uppercase; opacity: .55; }
.sc-hifi .jk.back .bc i { width: 92px; height: 34px; background: repeating-linear-gradient(90deg, currentColor 0 2px, transparent 2px 3px, currentColor 3px 4px, transparent 4px 7px, currentColor 7px 10px, transparent 10px 11px); opacity: .8; }

/* ---- phone: the group chat lives here ---- */
.sc-hifi .chatbox { position: absolute; inset: 0; }
.sc-hifi .chatbox.sc-chat { position: absolute; inset: 0; overflow: visible; background: transparent !important; }
.sc-hifi .sc-chat .ground, .sc-hifi .sc-chat .scraps, .sc-hifi .sc-chat .echo, .sc-hifi .sc-chat .mount, .sc-hifi .sc-chat .kk-tape { display: none !important; }
/* the shadow is a plain blurred box under the phone, not a filter (a filter is redrawn every frame the camera moves) */
.sc-hifi .sleep { position: absolute; left: 27px; top: 36px; width: 246px; height: 552px; border-radius: 38px; z-index: 5; pointer-events: none; opacity: 0; transition: opacity .45s ease;
  background: linear-gradient(155deg, rgba(255,255,255,.07), transparent 38%), #050506; display: grid; justify-items: center; align-content: start; padding-top: 92px; color: rgba(255,255,255,.2); font: 300 64px/1 ${F}; letter-spacing: -.02em; }
.sc-hifi .sleep small { font: 500 15px/1.6 ${F}; letter-spacing: .02em; }
.sc-hifi .phone.asleep .sleep { opacity: 1; transition-duration: .7s; }
.sc-hifi .fly { position: absolute; z-index: 6; pointer-events: none; overflow: hidden; will-change: left, top, width, height; }
.sc-hifi .fly > i { position: absolute; inset: 0; border-radius: inherit; }
.sc-hifi .fly .disc { background: repeating-radial-gradient(circle, #121214 0 1.1px, #0a0a0b 1.1px 2.3px); box-shadow: inset 0 0 0 6px #070708, 0 20px 50px rgba(0,0,0,.5); }
.sc-hifi .fly .disc::after { content: ''; position: absolute; left: 31%; top: 31%; width: 38%; height: 38%; border-radius: 50%; background: var(--ac) var(--cv, none) center / cover no-repeat; }
.sc-hifi .fly .card { background: var(--ac) var(--cv, none) center / cover no-repeat; box-shadow: 0 24px 60px rgba(0,0,0,.5); }
.sc-hifi .fly .glass { background: radial-gradient(120% 90% at 50% 60%, color-mix(in srgb, var(--ac) 22%, #050607), #040506); box-shadow: inset 0 0 0 1px rgba(255,255,255,.06), 0 0 40px color-mix(in srgb, var(--ac) 25%, transparent);
  display: grid; place-items: center; color: var(--ac); font: 800 64px/1 ${F}; text-shadow: 0 0 .2em color-mix(in srgb, var(--ac) 60%, transparent); white-space: nowrap; }
.sc-hifi .gear.hold .scr .panes, .sc-hifi .gear.hold .ring, .sc-hifi .gear.hold .chatbox { opacity: 0; }
.sc-hifi .scr .panes, .sc-hifi .ring, .sc-hifi .chatbox { transition: opacity .3s ease; }
.sc-hifi .sleeve.under { z-index: 7; }
.sc-hifi .phone::before { content: ''; position: absolute; left: 9%; right: 9%; top: 6%; bottom: 2%; border-radius: 40px; box-shadow: 0 30px 70px rgba(0,0,0,.55); }
`);

export default function turntable(root, ctx) {
  root.classList.add('sc-hifi');
  let arrive = 0, holdT = 0;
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
  scr.dataset.m = 'w';
  const panes = el('div', 'panes', scr);
  const pw = el('div', 'pane pw', panes);
  const vW = el('div', 'w idle', pw, 'HI-FI');
  const vSub = el('div', 'sub', pw);
  const pt = el('div', 'pane pt', panes);
  const fq = el('div', 'fq', pt);
  const fqN = el('span', null, fq, 'FM 98.7');
  const fqS = el('b', null, fq, 'KOPI FM');
  const scale = el('div', 'scale', pt);
  el('i', 'nd', scale);
  const rds = el('div', 'rds', pt);
  const rdsRow = el('div', 'row', rds);
  const pl = el('div', 'pane pl', panes);
  const list = el('div', 'list', pl);
  let vmode = 'w', freq = 98.7, rdsSpans = [], listSpans = [];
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

  // ---- phone: the whole Group Chat scene runs on it ----
  const phoneEl = place('phone', GEAR.phone);
  const chatBox = el('div', 'chatbox', phoneEl);
  // the phone's screen goes to sleep when the line is somewhere else, so it never shows an old line
  const sleepEl = el('div', 'sleep', phoneEl);
  const sleepClk = el('span', null, sleepEl), sleepDay = el('small', null, sleepEl);
  const sleepNow = () => { const d = new Date(); sleepClk.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''); sleepDay.textContent = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }); };
  let sleepT = 0;
  const setAsleep = (on) => { clearTimeout(sleepT); if (on) { sleepNow(); sleepT = setTimeout(() => phoneEl.classList.add('asleep'), 1000); } else phoneEl.classList.remove('asleep'); };
  let chat = null, dead = false;
  const C = (fn, ...a) => { try { return chat?.[fn]?.(...a); } catch (e) { console.error('[hifi chat]', e); } };
  loadScene('chat').then((f) => { if (!dead) chat = f(chatBox, ctx); });

  // ---- state ----
  let line = null, said = -1, playing = false, paused = false, where = null, lastWhere = null, stayed = 0;
  let lyrNow = null; // the lyric() handle of whatever is showing the line
  const past = []; // lines already sung, for the track lists
  let swapping = false, sinceSwap = 0, covers = [];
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
  function frame(rect, { fill = 0.84, hfill, at = 0.46, push = 1.035, ms } = {}) {
    const VW = root.clientWidth || innerWidth, VH = root.clientHeight || innerHeight;
    const s = Math.min((VW * fill) / rect.w, (VH * (hfill ?? fill * 0.86)) / rect.h);
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    const tx = VW / 2 - cx * s, ty = VH * at - cy * s;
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
  function shoot(w, ms) {
    const g = GEAR[w === 'ring' ? 'tt' : w === 'vfd' ? 'rx' : w];
    if (w === 'phone') return frame(g, { fill: 0.98, hfill: 0.97, at: 0.5, push: 1.015, ms });
    if (portrait()) {
      // on a phone, go in close: just the record, just the display's glass
      if (w === 'ring') return frame({ x: GEAR.tt.x + 25, y: GEAR.tt.y + 25, w: 450, h: 450 }, { fill: 0.9, ms });
      if (w === 'vfd') return frame({ x: GEAR.rx.x + 10, y: GEAR.rx.y + 10, w: 570, h: 210 }, { fill: 0.95, ms });
      return frame(g, { fill: 0.84, ms });
    }
    frame(g, { fill: w === 'ring' ? 0.86 : 0.8, ms });
  }

  // ---- ring ----
  const CIRC = 2 * Math.PI * R;
  const ringSize = (text) => { const w10 = measure(text, `800 10px ${F}`); return w10 ? (CIRC * 0.9 * 10) / w10 : 99; };
  const ringFits = (text) => ringSize(text + ' · ') >= 5.6;
  function setRing(l) {
    ringPath.textContent = ''; ringSpans = [];
    const copies = 1;
    ringText.setAttribute('font-size', Math.min(11, ringSize(l.text + ' · ')).toFixed(2));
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

  // ---- receiver: big word | radio tuning in | track menu ----
  function vfdWord(i) {
    if (vmode === 't') return rdsWord(i);
    if (vmode === 'l') return listWord(i);
    const w = line?.words[i] ?? '';
    vW.className = 'w';
    vW.textContent = w;
    const at = measure(w || ' ', `800 100px ${F}`) / 100;
    vW.style.fontSize = Math.max(20, Math.min(92, at ? 480 / at : 92)).toFixed(1) + 'px';
    void vW.offsetWidth; vW.classList.add('in');
    subSpans.forEach((s, k) => s.classList.toggle('lit', k <= i));
    turnKnob(i);
  }
  const turnKnob = (i) => { knob.style.transform = `rotate(${(-120 + ((i + 1) / Math.max(1, line?.words.length || 1)) * 240).toFixed(0)}deg)`; };
  function rdsWord(i) {
    rdsSpans.forEach((s, k) => s.classList.toggle('lit', k <= i));
    const s = rdsSpans[Math.min(i, rdsSpans.length - 1)];
    if (s && rdsRow.offsetWidth > rds.clientWidth) {
      const tx = Math.max(rds.clientWidth - rdsRow.offsetWidth, Math.min(0, rds.clientWidth * 0.78 - (s.offsetLeft + s.offsetWidth)));
      rdsRow.style.transform = `translateX(${tx.toFixed(0)}px)`;
    }
    turnKnob(i);
  }
  function listWord(i) { listSpans.forEach((s, k) => s.classList.toggle('lit', k <= i)); turnKnob(i); }
  function setVfd(l) {
    const timed = !!l.wordTimes?.length;
    const opts = (timed ? ['w', 't'] : ['t']).filter((m) => m !== vmode);
    vmode = pick(opts);
    scr.dataset.m = vmode;
    // the mode that just faded out is emptied, so nothing of it lingers under the new one
    const m = vmode;
    setTimeout(() => {
      if (vmode !== m) return;
      if (m !== 'w') { vW.textContent = ''; vSub.textContent = ''; }
      if (m !== 't') rdsRow.textContent = '';
      if (m !== 'l') list.textContent = '';
    }, 400);
    btns.forEach((b, k) => b.classList.toggle('on', k === ['w', 't', 'l'].indexOf(vmode)));
    if (vmode === 'w') {
      vW.className = 'w'; vW.textContent = l.words[0] || ''; vW.style.fontSize = '64px';
      vSub.textContent = '';
      subSpans = l.words.map((w, i) => el('span', null, vSub, w + (i < l.words.length - 1 ? ' ' : '')));
    } else if (vmode === 't') {
      // the dial sweeps to a new station, the line comes in as its scrolling text
      const to = Math.round(rand(88.1, 107.9) * 10) / 10, from = freq;
      freq = to;
      scale.style.setProperty('--at', (((to - 88) / 20) * 100).toFixed(1) + '%');
      fqS.textContent = pick(songPlaces(ctx, STATIONS, 'station').slice(0, 6));
      const t1 = performance.now();
      const step = () => { const k = Math.min(1, (performance.now() - t1) / 900); fqN.textContent = `FM ${(from + (to - from) * (1 - (1 - k) ** 3)).toFixed(1)}`; if (k < 1 && !dead) requestAnimationFrame(step); };
      step();
      rdsRow.textContent = ''; rdsRow.style.transition = 'none'; rdsRow.style.transform = 'none'; void rdsRow.offsetWidth; rdsRow.style.transition = '';
      rdsSpans = l.words.map((w, i) => el('span', null, rdsRow, w + (i < l.words.length - 1 ? ' ' : '')));
      const one = measure(l.text, `800 100px ${F}`) / 100;
      rdsRow.style.fontSize = Math.max(22, Math.min(48, one ? (480 * 1.9) / one : 48, 48)).toFixed(1) + 'px';
    } else {
      // the menu: the songs so far, scrolling up to the new one
      list.textContent = '';
      const n = past.length;
      past.slice(-2).forEach((t, k) => { const it = el('div', 'it', list); el('b', null, it, String(n - Math.min(2, n) + k + 1).padStart(2, '0')); el('span', null, it, t); });
      const cur = el('div', 'it cur', list);
      el('b', null, cur, String(n + 1).padStart(2, '0'));
      const sp = el('span', null, cur);
      cur.style.fontSize = (l.text.length > 60 ? 21 : l.text.length > 34 ? 25 : 30) + 'px';
      listSpans = l.words.map((w, i) => el('i', null, sp, w + (i < l.words.length - 1 ? ' ' : '')));
      list.animate([{ transform: 'translateY(30px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    if (!timed) { rdsSpans.forEach((s) => s.classList.add('lit')); listSpans.forEach((s) => s.classList.add('lit')); }
    else vfdWord(0);
  }
  function clearVfd() {
    vmode = 'w'; scr.dataset.m = 'w';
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
    jacket.animate([{ transform: 'translate(38%, -4%) rotate(5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, delay: arrive, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' });
    old.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(-16%, 10%) rotate(-6deg)', opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'forwards' })
      .finished.then(() => old.remove(), () => old.remove());
  }
  // the sleeve turns over: the songs so far on the back, the new line added at the bottom
  function setSleeveBack(l) {
    const old = jacket;
    const dark = chance(0.5);
    jacket = el('div', 'jk back', sleeve);
    Object.assign(jacket.style, { background: dark ? '#141416' : '#efe9de', color: dark ? '#f1eee8' : '#151515' });
    const h = el('h5', null, jacket);
    el('span', null, h, l.isChorus ? 'Side B' : 'Side A');
    el('span', null, h, (ctx.track?.name || '').slice(0, 20));
    const ol = el('ol', null, jacket);
    const n = past.length;
    past.slice(-4).forEach((t, k) => { const li = el('li', null, ol); el('b', null, li, String(n - Math.min(4, n) + k + 1).padStart(2, '0')); el('span', null, li, t); });
    const cur = el('div', 'cur', jacket);
    el('b', null, cur, String(n + 1).padStart(2, '0'));
    const t = el('div', 't', cur);
    const bc = el('div', 'bc', jacket);
    el('span', null, bc, '33⅓ rpm · stereo');
    el('i', null, bc);
    lyrNow = lyric(t, l, { family: F, weight: 800, lineHeight: 1.08, mix: false, hero: false, entrance: 'rise', fill: 1, cap: 44, maxSize: 44 });
    t.style.textAlign = 'left';
    jacket.animate([{ transform: 'perspective(1400px) rotateY(-90deg)', opacity: 0.6 }, { transform: 'perspective(1400px) rotateY(0deg)', opacity: 1 }], { duration: 520, delay: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    old.animate([{ transform: 'perspective(1400px) rotateY(0deg)' }, { transform: 'perspective(1400px) rotateY(90deg)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' })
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

  // ---- the record gets swapped for another of the artist's covers ----
  async function swapRecord() {
    if (swapping || reduce.matches) return;
    swapping = true; sinceSwap = 0;
    if (!covers.length) covers = await coversFor(ctx.track).catch(() => []);
    const now = label.style.backgroundImage;
    const next = covers.filter((u) => !now.includes(u));
    if (dead || !next.length) { swapping = false; return; }
    const url = pick(next);
    await new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = url; });
    root.classList.remove('playing'); // the arm lifts
    await new Promise((ok) => setTimeout(ok, 700));
    await rec.animate([{ translate: '0 0', opacity: 1 }, { translate: '-115% -6%', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }).finished.catch(() => {});
    label.style.backgroundImage = `url("${url}")`;
    await rec.animate([{ translate: '115% -6%', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).finished.catch(() => {});
    if (!paused) root.classList.add('playing'); // and drops again
    swapping = false;
  }

  // ---- things come out of each other: when the line moves on, a piece flies out of the one it was on and
  // becomes the next (the record slides into the sleeve, the sleeve's record lands on the platter, the
  // display's glass stretches into the phone screen) and the camera follows it there ----
  const SPOT = {
    ring: { x: GEAR.tt.x + 35, y: GEAR.tt.y + 35, w: 430, h: 430, r: '50%', look: 'disc' },
    sleeve: { ...GEAR.sleeve, r: '3px', look: 'card' },
    vfd: { x: GEAR.rx.x + 26, y: GEAR.rx.y + 26, w: 540, h: 178, r: '8px', look: 'glass' },
    phone: { x: GEAR.phone.x + 27, y: GEAR.phone.y + 36, w: 246, h: 552, r: '38px', look: 'glass' },
  };
  const gearOf = { ring: tt, vfd: rx, sleeve, phone: phoneEl };
  let flying = null;
  function fly(from, to, l) {
    if (reduce.matches || !SPOT[from] || !SPOT[to]) return 0;
    flying?.cancel?.();
    const sleeveMove0 = (from === 'ring' && to === 'sleeve') || (from === 'sleeve' && to === 'ring');
    if (!sleeveMove0) return 0;
    const A = SPOT[from], B = SPOT[to];
    const f = el('div', 'fly', drift);
    if (cover) f.style.setProperty('--cv', `url("${cover}")`);
    const a = el('i', A.look, f), b = el('i', B.look, f);
    // into the sleeve: the record stays a record and slides in behind it; out of it, it slides out from behind
    const sleeveMove = (from === 'ring' && to === 'sleeve') || (from === 'sleeve' && to === 'ring');
    const S = { x: GEAR.sleeve.x + 20, y: GEAR.sleeve.y + 20, w: 380, h: 380, r: '50%' };
    let k0 = A, k1 = B, aOut = 1, bIn = 1;
    if (sleeveMove) {
      b.className = a.className = 'disc';
      if (from === 'ring') k1 = S; else k0 = S;
      sleeve.classList.add('under');
    }
    const box = (r) => ({ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', borderRadius: r.r });
    // a gentle arc: the piece lifts towards the camera half way
    const mid = { x: (k0.x + k1.x) / 2 - 20, y: Math.min(k0.y, k1.y) - 60, w: (k0.w + k1.w) / 2 * 1.08, h: (k0.h + k1.h) / 2 * 1.08, r: k1.r };
    const ms = sleeveMove ? 950 : 820;
    const ease = 'cubic-bezier(.6,0,.25,1)';
    const tgt = gearOf[to];
    tgt.classList.add('hold');
    flying = f.animate([box(k0), { ...box(mid), offset: 0.5 }, box(k1)], { duration: ms, easing: ease, fill: 'forwards' });
    a.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: sleeveMove ? 1 : 0 }], { duration: ms, fill: 'forwards' });
    b.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: ms, fill: 'forwards' });
    const done = () => { tgt.classList.remove('hold'); sleeve.classList.remove('under'); f.remove(); if (flying && f.isConnected === false) flying = null; };
    // the piece lands and hands over to what it became
    flying.finished.then(() => f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: sleeveMove ? 260 : 200, fill: 'forwards' }).finished, () => {}).then(done, done);
    return ms;
  }

  // ---- where each line goes ----
  function choose(l) {
    const timed = !!l.wordTimes?.length;
    if (l.isChorus) {
      const opts = ['ring', 'sleeve', 'vfd'].filter((w) => w !== 'ring' || ringFits(l.text));
      if (lastWhere && opts.includes(lastWhere) && stayed < 1 && chance(0.4)) return lastWhere;
      return pick(opts.filter((w) => w !== lastWhere)) || opts[0];
    }
    // the group chat gets the most verses; the rest share them
    const opts = ['phone', 'phone', 'sleeve', 'vfd'];
    // now and then a line stays put, so it never feels jumpy
    if (lastWhere && stayed < 1 && chance(lastWhere === 'phone' ? 0.5 : 0.3)) return lastWhere;
    return pick(opts.filter((w) => w !== lastWhere));
  }
  const clearers = { ring: clearRing, vfd: clearVfd, sleeve: clearSleeve, phone: () => {} };

  function onLine(l) {
    line = l; said = -1; lyrNow = null;
    if (l.isGap || !l.text.trim()) {
      if (where) clearers[where]();
      if (where === 'phone') setAsleep(true);
      where = null;
      frame(WIDE, { fill: 0.94, push: 1.02 });
      return;
    }
    const w = choose(l);
    // into the chorus (or a long while since), the record is swapped while the line plays elsewhere
    const turned = lastWhere !== null && !!l.isChorus !== !!past.lastChorus;
    sinceSwap += 1;
    if (w !== 'ring' && ((turned && chance(0.5)) || sinceSwap > 14)) swapRecord();
    stayed = w === lastWhere ? stayed + 1 : 0;
    const where0 = where;
    const moving = !!(where0 && where0 !== w);
    arrive = moving && !reduce.matches ? 700 : 0;
    if (where && where !== w) clearers[where]();
    where = lastWhere = w;
    setAsleep(w !== 'phone');
    if (moving && !reduce.matches) { const g = gearOf[w]; clearTimeout(holdT); Object.values(gearOf).forEach((x) => x.classList.remove('hold')); g.classList.add('hold'); holdT = setTimeout(() => g.classList.remove('hold'), 820); }
    if (w === 'ring') setRing(l);
    else if (w === 'vfd') setVfd(l);
    else if (w === 'sleeve') setSleeve(l);
    else { C('onLine', l); }
    const prev = where0;
    if (prev && prev !== w) fly(prev, w, l);
    shoot(w, prev && prev !== w ? 950 : undefined);
    past.push(l.text); past.lastChorus = !!l.isChorus;
    if (past.length > 40) past.splice(0, past.length - 40);
  }

  setAccent();
  setCover(ctx.track?.artUrl);
  clearVfd();
  frame(WIDE, { fill: 0.94, push: 1, ms: 0 });

  const ro = new ResizeObserver(() => { if (where) shoot(where); else frame(WIDE, { fill: 0.94, push: 1, ms: 0 }); });
  ro.observe(root);

  return {
    lead: 900, // ms early to get each line: the camera glides to the next piece of kit first
    onTrack(track) {
      setAccent();
      setCover(track?.artUrl);
      [clearRing, clearVfd, clearSleeve].forEach((f) => f());
      past.length = 0; covers = []; sinceSwap = 0;
      C('onTrack', track);
      where = lastWhere = null; stayed = 0;
      frame(WIDE, { fill: 0.94, push: 1.02 });
    },
    onLine,
    onWord(wd) {
      const { index } = wd;
      said = index;
      if (where === 'ring') ringWord(index);
      else if (where === 'vfd') vfdWord(index);
      else if (where === 'phone') C('onWord', wd);
      else lyrNow?.light(index);
    },
    onBeat(b) { C('onBeat', b); },
    onPause(p) { paused = p; playing = !p; root.classList.toggle('playing', playing && !swapping); C('onPause', p); },
    onReset() { if (where) clearers[where](); where = null; line = null; C('onReset'); frame(WIDE, { fill: 0.94, push: 1 }); },
    onTick(tk) {
      const { dt, beat } = tk;
      C('onTick', tk);
      if (!playing && !paused) { playing = true; if (!swapping) root.classList.add('playing'); }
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
    destroy() { dead = true; ro.disconnect(); C('destroy'); },
  };
}
