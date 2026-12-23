// Hi-Fi: one piece of the stereo at a time, filling the screen.
//
// Five full-screen sets, and only ever one on screen. Each line goes to one of them, and the
// cut between them is a single push-in with a crossfade (no camera travelling past the other gear):
//   ring    the record seen from above, big enough to run off the screen; the line printed round
//           the top of it (a second, inner arc for long lines, never upside down)
//   vfd     the receiver's face, edge to edge: a big glowing display with the line, and the volume
//           knob turning with the beat. The scene's signature shot.
//   sleeve  a record sleeve filling the screen, the line set big and centred on it
//   phone   a phone, full height, running the whole Group Chat
//   art     the cover itself, full bleed, with the line over it (big chorus lines)
// Between lines the record spins with the song's title round it.
// The particles (hearts, rain...) go behind the piece in shot, never over it.

import { el, svg, css, useFonts, measure, lyric, pick, chance, songPlaces, songBits } from './lib.js';
import { loadScene } from './index.js';

const F = "'Inter', system-ui, sans-serif";
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const CUT = 520; // ms: one move between pieces
// sleeve looks: [background, ink, family, weight, upper, style]; one per section, so the type changes with the song, not every line
const SLEEVES = [
  ['#f1ece2', '#141414', "'Inter', sans-serif", 800, true, 'normal'],
  ['#121212', '#f4f1ea', "'Instrument Serif', serif", 400, false, 'italic'],
  ['var(--ac)', '#101010', "'Bodoni Moda', serif", 700, false, 'italic'],
  ['#e9e4da', '#1b1b1b', "'Instrument Serif', serif", 400, false, 'normal'],
];
// lines that read like talking to someone go to the phone
const TALK = /\b(you|your|you're|u|me|call|text|phone|tell|said|say|why|baby|babe|hey|bye)\b|\?/i;

css('sc-hifi', `
.sc-hifi { position: absolute; inset: 0; overflow: hidden; background: #0c0c0e; color: #f4f4f5; font-family: ${F}; --ac: hsl(192 85% 62%); }
/* the room behind the pieces: a dark matte surface under one soft light, tinted by the song, not a blurred smear of the cover */
.sc-hifi .amb { position: absolute; inset: 0; background:
  radial-gradient(ellipse 60% 55% at 50% 38%, color-mix(in srgb, var(--ac) 16%, #2b2825), transparent 72%),
  radial-gradient(ellipse 120% 90% at 50% 50%, #1b1a19, #0c0c0c 80%);
  transition: background 1.2s; }
.sc-hifi .amb::after { content: ''; position: absolute; inset: 0; opacity: .5; mix-blend-mode: overlay; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }
.sc-hifi .amb i { display: none; }

/* the sets: one on at a time; the one coming in fades up over the one going */
.sc-hifi .set { position: absolute; inset: 0; overflow: hidden; opacity: 0; visibility: hidden; z-index: 1; }
.sc-hifi .set.on { opacity: 1; visibility: visible; z-index: 3; }
.sc-hifi .set.going { visibility: visible; opacity: 1; z-index: 2; }
.sc-hifi .set .fxh { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; } /* particles, behind the hero */
.sc-hifi .hold { position: absolute; left: 0; top: 0; transform-origin: 0 0; z-index: 2; }
.sc-hifi .set .vig { position: absolute; inset: 0; z-index: 3; pointer-events: none; background: radial-gradient(ellipse 90% 80% at 50% 50%, transparent 55%, rgba(0,0,0,.5)); }

/* ---- the record, from above ---- */
.sc-hifi .s-ring { background: radial-gradient(75% 65% at 40% 18%, #2a2826, #161514 55%, #0b0a0a 100%); }
/* the deck fills the frame: a fine satin finish, lit from the top left, no box edge in shot */
.sc-hifi .s-ring::before { content: ''; position: absolute; inset: 0; background: radial-gradient(45% 35% at 38% 10%, rgba(255,240,220,.07), transparent 70%), repeating-linear-gradient(90deg, rgba(255,255,255,.012) 0 1px, transparent 1px 3px); }
.sc-hifi .tt { position: absolute; left: 0; top: 0; width: 640px; height: 500px; border-radius: 18px;
  background: linear-gradient(180deg, #2a2a2d 0%, #1c1c1f 55%, #161618 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.09), inset 0 -1px 0 rgba(0,0,0,.6), 0 45px 100px rgba(0,0,0,.55); }
.sc-hifi .tt { background: none !important; box-shadow: none !important; }
.sc-hifi .platter { position: absolute; width: 450px; height: 450px; left: 25px; top: 25px; border-radius: 50%;
  /* a machined aluminium platter: only its rim shows past the record, brushed and lit from the top left */
  background: conic-gradient(from 200deg, #6f7176, #d9dadc 8%, #8b8d91 18%, #b9bbbe 32%, #6c6e72 48%, #c9cacd 62%, #7d7f83 78%, #e2e3e5 90%, #6f7176);
  box-shadow: 0 0 0 1px #0b0b0c, 0 2px 3px rgba(0,0,0,.7), 0 18px 40px rgba(0,0,0,.55); }
.sc-hifi .platter::after { content: ''; position: absolute; inset: .6%; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,.35); }
/* the record: fine grooves, the quiet bands between tracks, a glossy run-out round the label */
.sc-hifi .rec { position: absolute; inset: 2.4%; border-radius: 50%; will-change: transform;
  background:
    radial-gradient(circle, transparent 0 40.6%, #050506 40.8% 45.6%, transparent 45.8%),
    radial-gradient(circle, transparent 0 58.6%, rgba(255,255,255,.05) 58.8% 59.4%, transparent 59.6% 70.6%, rgba(255,255,255,.05) 70.8% 71.4%, transparent 71.6% 82.6%, rgba(255,255,255,.05) 82.8% 83.4%, transparent 83.6% 96.4%, #0a0a0b 96.6%),
    repeating-radial-gradient(circle, #121214 0 .55px, #070708 .55px 1.3px);
  box-shadow: inset 0 0 0 1px #000, inset 0 0 0 3px #19191b; }
/* a printed paper label, not the cover: the song set small, the way a pressing is labelled */
.sc-hifi .label { position: absolute; left: 31%; top: 31%; width: 38%; height: 38%; border-radius: 50%; overflow: hidden; font-size: 8px;
  background: radial-gradient(circle, transparent 0 86%, rgba(0,0,0,.18) 86.5% 87.2%, transparent 87.6%),
    radial-gradient(120% 120% at 30% 25%, color-mix(in srgb, var(--ac) 55%, #f2ead9), color-mix(in srgb, var(--ac) 70%, #8f8370));
  box-shadow: 0 0 0 2px rgba(0,0,0,.55), inset 0 0 12px rgba(0,0,0,.18);
  color: rgba(20,16,12,.82); font-family: 'Barlow Semi Condensed', 'Barlow', sans-serif; text-align: center; }
.sc-hifi .label .lt { position: absolute; left: 0; right: 0; top: 17%; font: 600 1em/1 'Michroma', sans-serif; letter-spacing: .32em; text-transform: lowercase; }
.sc-hifi .label .ln { position: absolute; left: 12%; right: 12%; top: 60%; font-weight: 700; font-size: 1.55em; line-height: 1; letter-spacing: .04em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-hifi .label .lb { position: absolute; left: 0; right: 0; top: 76%; font-weight: 600; font-size: .95em; letter-spacing: .18em; opacity: .75; }
.sc-hifi .label .ls { position: absolute; left: 14%; top: 47%; font-weight: 700; font-size: 1em; letter-spacing: .1em; }
.sc-hifi .label .lr { position: absolute; right: 14%; top: 47%; font-weight: 700; font-size: 1em; letter-spacing: .06em; }
.sc-hifi .spindle { position: absolute; left: 50%; top: 50%; width: 2.2%; height: 2.2%; box-shadow: 0 1px 2px rgba(0,0,0,.6); transform: translate(-50%, -50%); border-radius: 50%; background: radial-gradient(circle at 35% 35%, #f2f2f2, #77787c); }
.sc-hifi .sheen { position: absolute; inset: 2.2%; border-radius: 50%; pointer-events: none;
  background: conic-gradient(from -20deg, transparent 0 22deg, rgba(255,255,255,.04) 32deg, rgba(255,255,255,.13) 44deg, rgba(255,255,255,.04) 56deg, transparent 66deg 202deg, rgba(255,255,255,.035) 212deg, rgba(255,255,255,.1) 224deg, rgba(255,255,255,.035) 236deg, transparent 246deg);
  -webkit-mask: radial-gradient(circle, transparent 19.5%, #000 20.5%); mask: radial-gradient(circle, transparent 19.5%, #000 20.5%); }
.sc-hifi svg.arm { position: absolute; right: 0; top: 0; width: 230px; height: 450px; overflow: visible; }
.sc-hifi svg.arm .swing { transition: transform 1.2s cubic-bezier(.5,0,.2,1); transform-origin: 150px 70px; }
.sc-hifi.playing svg.arm .swing { transform: rotate(23deg); }
.sc-hifi .led { position: absolute; left: 28px; bottom: 22px; width: 8px; height: 8px; border-radius: 50%; background: #3a1a12; }
.sc-hifi.playing .led { background: var(--ac); box-shadow: 0 0 10px var(--ac); }
.sc-hifi svg.ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; } /* in the record: the words turn with it */
.sc-hifi svg.ring text { font-family: ${F}; font-weight: 800; letter-spacing: .02em; }
.sc-hifi svg.ring tspan { fill: rgba(255,255,255,.34); transition: fill .25s ease; }
.sc-hifi svg.ring tspan.on { fill: #fff; }
.sc-hifi svg.ring tspan.old { fill: rgba(255,255,255,.2); }
.sc-hifi svg.ring tspan.now { fill: var(--ac); }
.sc-hifi svg.ring text.idle tspan { fill: rgba(255,255,255,.62); letter-spacing: .18em; }

/* ---- the receiver's face: the faceplate is the screen ---- */
.sc-hifi .rx { position: absolute; inset: 0; box-sizing: border-box; padding: 3.2vmin; display: grid; gap: 3vmin;
  grid-template: 'scr side' 1fr / 1fr 31vmin;
  background: linear-gradient(180deg, rgba(255,255,255,.06), transparent 30%, rgba(0,0,0,.25)),
    repeating-linear-gradient(90deg, rgba(255,255,255,.025) 0 1px, transparent 1px 3px), linear-gradient(180deg, #2e2e31, #1a1a1c); }
.sc-hifi .rx.tall { grid-template: 'scr' 1fr 'side' auto / 1fr; }
.sc-hifi .rx::after { content: ''; position: absolute; inset: 1.2vmin; border-radius: 1.4vmin; pointer-events: none; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08), inset 0 1px 0 rgba(255,255,255,.12); }
.sc-hifi .rx .scr { grid-area: scr; position: relative; min-width: 0; min-height: 0; border-radius: 1.6vmin; overflow: hidden; display: grid; grid-template-rows: auto 1fr auto; padding: 2.6vmin 3.4vmin 2.2vmin; gap: 1.6vmin;
  background: radial-gradient(120% 90% at 50% 40%, color-mix(in srgb, var(--ac) 10%, #07090a), #030404); box-shadow: inset 0 0 0 1px rgba(255,255,255,.06), inset 0 1.2vmin 3vmin rgba(0,0,0,.8); }
.sc-hifi .rx .scr::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(160deg, rgba(255,255,255,.07), transparent 35%); }
.sc-hifi .rx .top { display: flex; justify-content: space-between; align-items: baseline; gap: 2vmin; font: 700 clamp(11px, 1.9vmin, 20px)/1 ${F}; letter-spacing: .22em; color: color-mix(in srgb, var(--ac) 80%, #fff); white-space: nowrap; overflow: hidden; }
.sc-hifi .rx .top b { font-weight: 800; letter-spacing: .1em; overflow: hidden; text-overflow: ellipsis; }
.sc-hifi .rx .top s { text-decoration: none; opacity: .7; }
.sc-hifi .rx .dt { min-height: 0; color: #a8f4e6; --ghost: 0; --hero: #e9fffb; --ljust: flex-start; --lalign: left; letter-spacing: .01em;
  text-shadow: 0 0 .05em rgba(150,255,235,.9), 0 0 .35em rgba(80,230,205,.45); }
/* a vacuum-fluorescent display: phosphor glow behind a fine filament grid, under tinted glass */
.sc-hifi .rx .scr { background: radial-gradient(120% 90% at 50% 40%, #06110f, #020404) !important; }
.sc-hifi .rx .scr::before { content: ''; position: absolute; inset: 0; z-index: 2; pointer-events: none;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 1px, transparent 1px 5px), repeating-linear-gradient(0deg, rgba(0,0,0,.2) 0 1px, transparent 1px 5px); mix-blend-mode: multiply; }
.sc-hifi .rx .top, .sc-hifi .rx .top b { color: #7fd9c8 !important; text-shadow: 0 0 .4em rgba(80,230,205,.5); }
.sc-hifi .rx .bars i { background: #6fe3cf !important; box-shadow: 0 0 .6vmin rgba(80,230,205,.6); }
.sc-hifi .rx .dt.idle { opacity: .75; letter-spacing: .14em; }
.sc-hifi .rx .bars { display: flex; gap: .5vmin; height: 3.4vmin; align-items: flex-end; }
.sc-hifi .rx .bars i { flex: 1; height: 100%; background: color-mix(in srgb, var(--ac) 70%, transparent); transform-origin: 50% 100%; transform: scaleY(.1); border-radius: 1px; opacity: .6; }
.sc-hifi .rx .side { grid-area: side; display: grid; place-items: center; align-content: center; gap: 3vmin; }
.sc-hifi .rx.tall .side { grid-auto-flow: column; justify-content: center; align-items: center; }
.sc-hifi .rx .knob { position: relative; width: 26vmin; height: 26vmin; border-radius: 50%; transition: transform .28s cubic-bezier(.3,.8,.2,1);
  background: radial-gradient(circle at 50% 50%, transparent 58%, rgba(0,0,0,.25) 60%, transparent 62%), conic-gradient(from 10deg, #7b7c80, #d6d7da, #6f7074, #c9cacd, #7b7c80, #dedfe2, #7b7c80);
  box-shadow: 0 1.4vmin 3vmin rgba(0,0,0,.6), inset 0 0 0 1vmin rgba(0,0,0,.12); }
.sc-hifi .rx.tall .knob { width: 30vmin; height: 30vmin; }
.sc-hifi .rx .knob::after { content: ''; position: absolute; left: 50%; top: 6%; width: 3.5%; height: 15%; margin-left: -1.75%; border-radius: 1vmin; background: var(--ac); box-shadow: 0 0 1vmin var(--ac); }
.sc-hifi .rx .vol { font: 700 clamp(10px, 1.6vmin, 16px)/1 ${F}; letter-spacing: .3em; color: rgba(255,255,255,.55); text-align: center; margin-top: clamp(10px, 1.8vmin, 18px); /* a clear gap under the knob */ }
.sc-hifi .rx .btns { display: flex; gap: 2vmin; }
.sc-hifi .rx.tall .btns { flex-direction: column; }
.sc-hifi .rx .btns span { display: grid; justify-items: center; gap: .8vmin; font: 700 clamp(9px, 1.3vmin, 13px)/1 ${F}; letter-spacing: .18em; color: rgba(255,255,255,.45); }
.sc-hifi .rx .btns i { width: 2.6vmin; height: 2.6vmin; border-radius: 50%; background: #111; box-shadow: inset 0 1px 0 rgba(255,255,255,.12); }
.sc-hifi .rx .btns i.on { background: var(--ac); box-shadow: 0 0 1vmin var(--ac); }
.sc-hifi .rx .brand { font: 800 clamp(10px, 1.7vmin, 17px)/1 ${F}; letter-spacing: .4em; color: rgba(255,255,255,.4); }

/* ---- the sleeve ---- */
.sc-hifi .sleeve { position: absolute; left: 0; top: 0; width: 420px; height: 420px; }
.sc-hifi .jk { position: absolute; inset: 0; border-radius: 3px; overflow: hidden; box-sizing: border-box;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.08), 0 10px 20px rgba(0,0,0,.4), 0 40px 90px rgba(0,0,0,.55); }
.sc-hifi .jk .t { position: absolute; left: 34px; right: 34px; top: 40px; bottom: 70px; --ghost: 0; }
.sc-hifi .jk .t .hero:not(:has(> .core)), .sc-hifi .jk .t .hero > .core { color: var(--ac); }
.sc-hifi .jk.light .t .hero:not(:has(> .core)), .sc-hifi .jk.light .t .hero > .core { color: color-mix(in srgb, var(--ac) 42%, #121212); } /* the accent darkened enough to read on a pale sleeve */
.sc-hifi .jk.acc .t .hero, .sc-hifi .jk.acc-ink .t .hero, .sc-hifi .jk.acc .t .hero > .core, .sc-hifi .jk.acc-ink .t .hero > .core { color: inherit; }
.sc-hifi .jk .ft { position: absolute; left: 34px; right: 34px; bottom: 26px; display: flex; justify-content: space-between; align-items: end;
  font: 600 12px/1.2 ${F}; letter-spacing: .14em; text-transform: uppercase; opacity: .65; }
.sc-hifi .jk .ft s { width: 36px; height: 36px; border-radius: 2px; background: center / cover no-repeat; text-decoration: none; }

/* ---- the phone: the group chat lives here ---- */
.sc-hifi .phone { position: absolute; left: 0; top: 0; width: 300px; height: 600px; }
.sc-hifi .chatbox { position: absolute; inset: 0; }
.sc-hifi .chatbox.sc-chat { position: absolute; inset: 0; overflow: visible; background: transparent !important; }
.sc-hifi .sc-chat .ground, .sc-hifi .sc-chat .scraps, .sc-hifi .sc-chat .echo, .sc-hifi .sc-chat .mount, .sc-hifi .sc-chat .kk-tape { display: none !important; }
.sc-hifi .phone::before { content: ''; position: absolute; left: 9%; right: 9%; top: 6%; bottom: 2%; border-radius: 40px; box-shadow: 0 30px 70px rgba(0,0,0,.55); }

/* ---- the phone's map: night-mode walking directions; the line is the turn instruction in the banner ---- */
.sc-hifi .hmap { position: absolute; inset: 0; z-index: 30; background: #1b1f27; opacity: 0; visibility: hidden; transition: opacity .35s ease, visibility 0s .35s; overflow: hidden; border-radius: inherit; }
.sc-hifi .hmap.on { opacity: 1; visibility: visible; transition: opacity .35s ease; }
.sc-hifi .hmap svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-hifi .hmap .sb { position: absolute; left: 0; right: 0; top: 0; height: 7.5%; display: flex; align-items: center; justify-content: space-between; padding: 0 10% 0 11%; font: 600 13px/1 'Inter', system-ui, sans-serif; color: #fff; z-index: 3; }
.sc-hifi .hmap .sb i { width: 22px; height: 10px; border-radius: 3px; border: 1.5px solid rgba(255,255,255,.75); background: linear-gradient(90deg, #fff 0 70%, transparent 70%) 1px 1px / calc(100% - 2px) calc(100% - 2px) no-repeat; }
.sc-hifi .hmap .sb { background: linear-gradient(rgba(18,20,25,.9), rgba(18,20,25,0)); }
.sc-hifi .hmap .ban { position: absolute; left: 3.5%; right: 3.5%; top: 7.5%; z-index: 3; display: grid; grid-template-columns: 44px 1fr; column-gap: 12px; align-items: start;
  padding: 14px 16px 16px 12px; border-radius: 18px; background: linear-gradient(#262c37, #20252e); color: #fff;
  box-shadow: 0 1px 0 rgba(255,255,255,.07) inset, 0 12px 28px rgba(0,0,0,.5); --ghost: .3; --gy: 0; --hero: #7fb6ff; }
.sc-hifi .hmap .ban svg.turn { position: relative; width: 44px; height: 44px; inset: auto; }
.sc-hifi .hmap .ban .dist { font: 700 15px/1 'Inter', system-ui, sans-serif; color: rgba(255,255,255,.7); letter-spacing: .01em; margin: 4px 0 6px; }
.sc-hifi .hmap .ban .t { position: relative; grid-column: 2; text-align: left; justify-content: flex-start; }
.sc-hifi .hmap .ban .t .kk-lyric { text-align: left; justify-content: flex-start; }
.sc-hifi .hmap .next { position: absolute; left: 3.5%; z-index: 3; padding: 7px 12px; border-radius: 0 0 12px 12px; background: #171b22; color: rgba(255,255,255,.75); font: 600 11.5px/1.2 'Inter', system-ui, sans-serif; box-shadow: 0 8px 18px rgba(0,0,0,.35); }
.sc-hifi .hmap .sheet { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 16px 18px 26px; background: #20252e; border-radius: 20px 20px 0 0; color: #fff; font: 600 12px/1.3 'Inter', system-ui, sans-serif; box-shadow: 0 -10px 30px rgba(0,0,0,.35); }
.sc-hifi .hmap .sheet b { display: block; font: 700 22px/1.05 'Inter', system-ui, sans-serif; color: #fff; }
.sc-hifi .hmap .sheet span { color: rgba(255,255,255,.56); }
.sc-hifi .hmap .sheet em { font-style: normal; flex: none; padding: 9px 16px; border-radius: 999px; background: #e5484d; color: #fff; font: 700 13px/1 'Inter', system-ui, sans-serif; }
.sc-hifi .hmap .sheet::before { content: ''; position: absolute; left: 50%; top: 6px; width: 34px; height: 4px; margin-left: -17px; border-radius: 2px; background: rgba(255,255,255,.22); }

/* ---- the cover: the sleeve itself is the picture, the line sits beside it like a liner note ---- */
.sc-hifi .s-art .im { position: absolute; inset: -4%; background: var(--ac) center / cover no-repeat; transform-origin: 50% 50%; }
.sc-hifi .s-art .scrim { position: absolute; inset: 0; z-index: 2; background: linear-gradient(90deg, rgba(8,8,10,.62), rgba(8,8,10,.86) 55%); }
.sc-hifi .s-art .sq { position: absolute; z-index: 3; left: 7%; top: 50%; height: min(74%, 44vw); aspect-ratio: 1; translate: 0 -50%; background: var(--ac) center / cover no-repeat;
  box-shadow: 0 2px 0 rgba(255,255,255,.06) inset, 0 34px 70px rgba(0,0,0,.65), 0 8px 18px rgba(0,0,0,.4); border-radius: 2px; }
.sc-hifi .s-art .t { position: absolute; z-index: 4; left: 57%; right: 6%; top: 20%; bottom: 20%; color: #f4f1ea; --ghost: 0; --hero: color-mix(in srgb, var(--ac) 60%, #fff); justify-content: flex-start; text-align: left; }
@media (orientation: portrait) {
  .sc-hifi .s-art .scrim { background: linear-gradient(rgba(8,8,10,.6), rgba(8,8,10,.88) 50%); }
  .sc-hifi .s-art .sq { left: 50%; top: 9%; height: auto; width: min(76%, 46vh); translate: -50% 0; }
  .sc-hifi .s-art .t { left: 9%; right: 9%; top: calc(14% + min(76vw, 46vh)); bottom: max(8%, 150px); } /* clear of the control bar at the foot of a phone screen */
}
/* the other visit: the cover on the right, the words on the left */
@media (orientation: landscape) {
  .sc-hifi .s-art.flip .scrim { background: linear-gradient(270deg, rgba(8,8,10,.62), rgba(8,8,10,.86) 55%); }
  .sc-hifi .s-art.flip .sq { left: auto; right: 7%; }
  .sc-hifi .s-art.flip .t { left: 6%; right: 57%; }
}
/* the receiver's other visit: the words centred on the glass */
.sc-hifi .rx.mid .dt { --ljust: center; --lalign: center; }
/* the display glass: set into the faceplate, with depth */
.sc-hifi .rx .scr { box-shadow: inset 0 0 0 1px rgba(0,0,0,.9), inset 0 2.4vmin 4vmin rgba(0,0,0,.65), inset 0 -1px 0 rgba(255,255,255,.06), 0 1px 0 rgba(255,255,255,.07) !important; }
/* ---- words on a path (round the knob, round the cover, along the arm) ---- */
.sc-hifi .ptxt { font-family: 'Barlow Semi Condensed', ${F}; font-weight: 600; letter-spacing: .05em; } /* the face of a hi-fi's printed panel labels */
.sc-hifi .ptxt tspan { fill: rgba(255,255,255,.42); transition: fill .18s ease; }
.sc-hifi .ptxt tspan.on { fill: #f4f2ec; }
.sc-hifi .ptxt tspan.now { fill: color-mix(in srgb, var(--ac) 70%, #fff); }
.sc-hifi .ptxt tspan.now > .pq, .sc-hifi .ptxt tspan.on > .pq { fill: #f4f2ec; }

/* ---- the volume knob, close up: brushed aluminium in a dark brushed faceplate ---- */
.sc-hifi .s-knob { background:
    radial-gradient(70% 70% at 50% 45%, rgba(255,255,255,.07), transparent 70%),
    repeating-linear-gradient(0deg, rgba(255,255,255,.018) 0 1px, rgba(0,0,0,.05) 1px 3px),
    linear-gradient(180deg, #232327, #121214); }
.sc-hifi .kwrap { position: absolute; z-index: 2; }
.sc-hifi .kface { position: absolute; left: 24%; top: 24%; width: 52%; height: 52%; border-radius: 50%;
  transition: transform .28s cubic-bezier(.3,.8,.2,1);
  background:
    radial-gradient(circle, transparent 0 86%, rgba(0,0,0,.35) 87%, transparent 90%),
    conic-gradient(from 20deg, #7d7f84, #e3e4e7, #8e9095, #f4f5f6, #85878c, #d7d8db, #7d7f84);
  box-shadow: 0 0 0 .6vmin #1a1a1d, 0 0 0 .75vmin rgba(255,255,255,.08), 0 2.4vmin 4vmin rgba(0,0,0,.7), inset 0 .4vmin .6vmin rgba(255,255,255,.5), inset 0 -.6vmin 1vmin rgba(0,0,0,.35); }
.sc-hifi .kface::before { content: ''; position: absolute; inset: 0; border-radius: 50%;
  background: repeating-conic-gradient(from 0deg, rgba(0,0,0,.22) 0 1deg, transparent 1deg 3deg);
  -webkit-mask: radial-gradient(circle, transparent 0 88%, #000 89%); mask: radial-gradient(circle, transparent 0 88%, #000 89%); } /* knurled rim */
.sc-hifi .kface::after { content: ''; position: absolute; inset: 14%; border-radius: 50%;
  background: repeating-radial-gradient(circle, rgba(255,255,255,.05) 0 1px, transparent 1px 3px), radial-gradient(circle at 40% 30%, rgba(255,255,255,.35), transparent 60%);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.18); } /* the cap, spun-finished */
.sc-hifi .kdot { position: absolute; z-index: 2; left: 50%; top: 6%; width: 2.4%; height: 13%; margin-left: -1.2%; border-radius: 1vmin; background: var(--ac); box-shadow: 0 0 1.2vmin var(--ac); }
.sc-hifi svg.kring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sc-hifi svg.kring .tk { stroke: rgba(255,255,255,.28); stroke-width: .6; }
.sc-hifi svg.kring .tk.big { stroke: rgba(255,255,255,.55); stroke-width: .9; }

/* ---- the cover with its line round the edge ---- */
.sc-hifi .s-edge { background: #0b0b0d; }
.sc-hifi .ebg { position: absolute; inset: -6%; background: var(--ac) center / cover no-repeat; filter: blur(40px) saturate(1.1) brightness(.45); transform: scale(1.1); }
.sc-hifi .ewrap { position: absolute; z-index: 2; }
.sc-hifi .ecover { position: absolute; inset: 11%; background: var(--ac) center / cover no-repeat; border-radius: .6%;
  box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 3vmin 6vmin rgba(0,0,0,.6), 0 1vmin 2vmin rgba(0,0,0,.4); }
.sc-hifi svg.eline { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sc-hifi svg.eline .ptxt { letter-spacing: .08em; text-transform: uppercase; font-weight: 700; }

/* ---- the tonearm, close up ---- */
.sc-hifi .s-arm { background: #141416; }
.sc-hifi svg.abig { position: absolute; inset: 0; width: 100%; height: 100%; transform-origin: 60% 45%; }
.sc-hifi .ptxt.arm { font-family: 'Bodoni Moda', serif; font-weight: 700; font-style: italic; letter-spacing: 0; }
.sc-hifi .ptxt.arm tspan { fill: rgba(255,255,255,.46); }
.sc-hifi .ptxt.arm tspan.on { fill: #f6f3ec; }
@media (prefers-reduced-motion: reduce) { .sc-hifi .s-art .im { transform: none !important; } }
`);

export default function turntable(root, ctx) {
  root.classList.add('sc-hifi');
  useFonts('Inter:wght@500;600;700;800', 'Instrument+Serif:ital@0;1', 'Anton');

  const amb = el('div', 'amb', root);
  const ambs = [el('i', null, amb), el('i', null, amb)];
  let ambTop = 0;
  const mkSet = (name) => { const s = el('div', 'set s-' + name, root); el('div', 'fxh kk-fx-host', s); return s; };

  // ---- the record ----
  const sRing = mkSet('ring');
  const ttHold = el('div', 'hold', sRing);
  const tt = el('div', 'tt', ttHold);
  const platter = el('div', 'platter', tt);
  platter.dataset.prop = 'record';
  const rec = el('div', 'rec', platter);
  const ringHost = el('div', null, rec); // the words go in the grooves, under the label and the arm
  Object.assign(ringHost.style, { position: 'absolute', inset: '0' });
  const label = el('div', 'label', rec);
  const lbT = el('i', 'lt', label, 'kopiskopi'), lbS = el('i', 'ls', label, 'A'), lbR = el('i', 'lr', label, '33⅓');
  const lbN = el('b', 'ln', label, ''), lbB = el('i', 'lb', label, 'STEREO');
  el('div', 'spindle', rec);
  el('div', 'sheen', platter);
  el('div', 'led', tt);
  const arm = svg('svg', { class: 'arm', viewBox: '0 0 200 400' }, tt);
  const swing = svg('g', { class: 'swing' }, arm);
  // tonearm: chrome tube, counterweight, headshell with cartridge and finger lift, and its shadow on the plinth
  const defs = svg('defs', {}, arm);
  const chrome = svg('linearGradient', { id: 'hf-chrome', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  [['0', '#6e7075'], ['.35', '#f4f5f6'], ['.55', '#b4b6ba'], ['1', '#55575b']].forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, chrome));
  const knurl = svg('radialGradient', { id: 'hf-base', cx: '.4', cy: '.35', r: '.7' }, defs);
  [['0', '#5a5b60'], ['.7', '#222326'], ['1', '#141416']].forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, knurl));
  const tube = 'M150 70 C 150 170 166 236 144 292 S 124 322 118 330';
  svg('path', { d: tube, fill: 'none', stroke: 'rgba(0,0,0,.45)', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(7 9)', style: 'filter: blur(3px)' }, swing);
  svg('circle', { cx: 150, cy: 70, r: 30, fill: 'url(#hf-base)', stroke: '#45464a', 'stroke-width': 1.5 }, arm);
  svg('circle', { cx: 150, cy: 70, r: 30, fill: 'none', stroke: 'rgba(255,255,255,.12)', 'stroke-width': 1, 'stroke-dasharray': '1.5 2.5' }, arm);
  svg('path', { d: tube, fill: 'none', stroke: 'url(#hf-chrome)', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, swing);
  svg('path', { d: tube, fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 1.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(-1.4 0)' }, swing);
  const head = svg('g', { transform: 'rotate(32 115 344)' }, swing);
  svg('rect', { x: 101, y: 320, width: 28, height: 40, rx: 3, fill: '#1a1b1d', stroke: '#6d6f73', 'stroke-width': 1.4 }, head);
  svg('rect', { x: 106, y: 330, width: 18, height: 24, rx: 2, fill: '#0c0c0d' }, head);
  svg('rect', { x: 108, y: 352, width: 14, height: 4, rx: 1, fill: '#c9a24a' }, head); // the cartridge's gold stylus guard
  svg('path', { d: 'M129 326 l14 -6', stroke: 'url(#hf-chrome)', 'stroke-width': 3, 'stroke-linecap': 'round' }, head); // finger lift
  svg('circle', { cx: 150, cy: 70, r: 13, fill: 'url(#hf-chrome)', stroke: '#3a3b3f', 'stroke-width': 1 }, arm);
  svg('rect', { x: 139, y: 12, width: 22, height: 38, rx: 6, fill: 'url(#hf-base)', stroke: '#55575b', 'stroke-width': 1.2 }, arm); // counterweight
  svg('path', { d: 'M141 22 h18 M141 28 h18 M141 34 h18 M141 40 h18', stroke: 'rgba(255,255,255,.14)', 'stroke-width': 1 }, arm);
  el('div', 'vig', sRing);
  // the words round the record: laid along a spiral groove from the outside in, read where the record turns them to the top
  const ring = svg('svg', { class: 'ring kk-zone', viewBox: '-50 -50 100 100' }, ringHost);
  const SR1 = 22.5; let SR0 = 44; // the groove band: from just inside the rim (less a letter's height, so tall letters stay on the vinyl) to just past the label
  const spPath = svg('path', { id: 'hf-spiral', fill: 'none' }, ring);
  const spText = svg('text', { class: 'kk-say' }, ring);
  const spTP = document.createElementNS(NS, 'textPath');
  spTP.setAttribute('href', '#hf-spiral'); spText.appendChild(spTP);
  let spTable = [], spGoal = 0; // [length along the path, angle] samples; the angle the record is turning to
  let ringSpans = [];
  // the words ride the record round: the platter turns at a slowed, readable speed and the words turn with it
  const RS = 34; // deg/s
  let ringV = 12; // idle spin, deg/s
  // one face per section, not per line: the verse in one voice, the chorus in another
  const RING_FONTS = [[F, 800, 'normal'], ["'Playfair Display', serif", 900, 'italic'], ["'Anton', sans-serif", 400, 'normal'], ["'Space Grotesk', sans-serif", 700, 'normal'], ["'Bodoni Moda', serif", 700, 'italic']];
  useFonts('Playfair+Display:ital,wght@1,900', 'Anton', 'Space+Grotesk:wght@700', 'Bodoni+Moda:ital,wght@1,700');
  let ringFont = RING_FONTS[0];
  const pickRingFont = (l) => { const h = [...(ctx.track?.name || '')].reduce((a, c) => a + c.charCodeAt(0), 0); ringFont = RING_FONTS[(h + (l?.isChorus ? 2 : 0)) % RING_FONTS.length]; };

  // ---- the receiver ----
  const sVfd = mkSet('vfd');
  const rx = el('div', 'rx', sVfd);
  rx.dataset.prop = 'receiver';
  const scr = el('div', 'scr', rx);
  const top = el('div', 'top', scr);
  const fqN = el('span', null, top, 'FM 98.7');
  const fqS = el('b', null, top, 'KOPI FM');
  el('s', null, top, 'STEREO');
  const dt = el('div', 'dt', scr);
  const barsEl = el('div', 'bars', scr);
  const bars = Array.from({ length: 32 }, () => el('i', null, barsEl));
  const side = el('div', 'side', rx);
  const btnWrap = el('div', 'btns', side);
  const btns = ['PHONO', 'TUNER', 'AUX'].map((n, k) => { const s = el('span', null, btnWrap); const i = el('i', k === 1 ? 'on' : null, s); el('b', null, s, n); return i; });
  const knobWrap = el('div', null, side);
  const knob = el('div', 'knob', knobWrap);
  el('div', 'vol', knobWrap, 'VOLUME');
  el('div', 'brand', side, 'KOPI · HI-FI');
  let freq = 98.7, knobDeg = -100, beatN = 0, kick = 0, vfdVisit = 0, artVisit = 0;

  // ---- the sleeve ----
  const sSleeve = mkSet('sleeve');
  const slHold = el('div', 'hold', sSleeve);
  const sleeve = el('div', 'sleeve', slHold);
  sleeve.dataset.prop = 'sleeve';
  let jacket = el('div', 'jk', sleeve);
  let sleeveNo = Math.floor(Math.random() * SLEEVES.length), sleeveSection = null;

  // ---- the phone: the whole Group Chat scene runs on it ----
  const sPhone = mkSet('phone');
  const phHold = el('div', 'hold', sPhone);
  const phoneEl = el('div', 'phone', phHold);
  phoneEl.dataset.prop = 'phone';
  const chatBox = el('div', 'chatbox', phoneEl);
  let chat = null, dead = false;
  const C = (fn, ...a) => { try { return chat?.[fn]?.(...a); } catch (e) { console.error('[hifi chat]', e); } };
  loadScene('chat').then((f) => { if (!dead) chat = f(chatBox, ctx); });

  // ---- the phone's other app: Maps, walking somewhere the song names ----
  const hmap = el('div', 'hmap');
  const MS = 'http://www.w3.org/2000/svg';
  const mapSvg = svg('svg', {}, hmap);
  const mapG = svg('g', {}, mapSvg);
  const sb = el('div', 'sb', hmap); const sbT = el('span', null, sb); el('i', null, sb);
  const mCard = el('div', 'ban', hmap);
  const turnSvg = svg('svg', { class: 'turn', viewBox: '0 0 44 44' }, mCard);
  const turnP = svg('path', { d: '', fill: 'none', stroke: '#fff', 'stroke-width': 4.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, turnSvg);
  const mBody = el('div', null, mCard);
  const mDist = el('div', 'dist', mBody);
  const mText = el('div', 't', mBody);
  const mNext = el('div', 'next', hmap);
  const sheet = el('div', 'sheet', hmap); const shL = el('div', null, sheet); const shEta = el('b', null, shL); const shTo = el('span', null, shL); el('em', null, sheet, 'End');
  // the turn arrows: straight on, or a bend to the left or right
  const ARROW = { s: 'M22 38 V8 M12 18 L22 8 L32 18', l: 'M28 38 V22 Q28 14 20 14 H8 M15 7 L8 14 L15 21', r: 'M16 38 V22 Q16 14 24 14 H36 M29 7 L36 14 L29 21' };
  let streets = { h: [], v: [] }, labels = [], labelQ = null;
  let mapOn = false, mapSong = null, route = [], cum = [], walked = 0, camX = 0, camY = 0, camR = 0, mapW = 300, mapH = 600, dotG = null, aheadP = null;
  function mapScreen() {
    const sc = chatBox.querySelector('.screen');
    if (sc && hmap.parentNode !== sc) sc.appendChild(hmap);
    return sc;
  }
  // a grid of streets with a little wobble, blocks of buildings and the odd park, all made once per song
  function buildMap() {
    mapSong = ctx.song;
    mapG.replaceChildren();
    const rnd = (() => { let h = songBits(ctx).hash || 1; return () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296); })();
    const X = [], Y = [];
    for (let i = 0; i < 16; i++) X.push(i * 150 + (rnd() - 0.5) * 26);
    for (let j = 0; j < 44; j++) Y.push(j * 120 + (rnd() - 0.5) * 20);
    const g = (tag, at, parent = mapG) => svg(tag, at, parent);
    const major = (k) => k % 4 === 1;
    // the ground, then parks and a river, then building footprints of every size with a little depth, then the streets
    g('rect', { x: -400, y: -400, width: 3200, height: 6200, fill: '#1e2229' });
    const blockG = g('g', {}), bshade = g('g', { fill: '#16191e' }), bfill = g('g', {}); // blocks under the buildings under the streets
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
      const x0 = X[i] + 10, x1 = X[i + 1] - 10, y0 = Y[j] + 10, y1 = Y[j + 1] - 10, r = rnd();
      if (r < 0.07) { // a park, with paths across it
        g('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 10, fill: '#1f3329' }, blockG);
        g('path', { d: `M ${x0 + 8} ${y1 - 8} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 - 20} ${x1 - 8} ${y0 + 8}`, fill: 'none', stroke: '#2a4436', 'stroke-width': 3 }, blockG);
        continue;
      }
      g('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, rx: 5, fill: '#252a32' }, blockG);
      // split the block into lots of uneven widths; each lot a building set back a little from the next
      let x = x0 + 4;
      while (x < x1 - 14) {
        const w = Math.min(x1 - 4 - x, 18 + rnd() * 44);
        const front = rnd() < 0.5, h = (y1 - y0) * (0.34 + rnd() * 0.3);
        for (const top of [true, false]) {
          if (rnd() < 0.12) continue;
          const bh = top ? h : (y1 - y0) - h - 12, by = top ? y0 + 4 : y1 - 4 - bh;
          if (bh < 10 || w < 10) continue;
          g('rect', { x: x + 2.5, y: by + 3, width: w - 3, height: bh, rx: 2 }, bshade);
          g('rect', { x, y: by, width: w - 3, height: bh, rx: 2, fill: (front ? rnd() < 0.5 : rnd() < 0.3) ? '#323946' : '#2d333e' }, bfill);
        }
        x += w + 1;
      }
    }
    const riv = `M -400 ${Y[9] + 30} C 300 ${Y[8]}, 700 ${Y[12]}, 1200 ${Y[10]} S 2000 ${Y[7]}, 2800 ${Y[9]}`;
    g('path', { d: riv, fill: 'none', stroke: '#1d3550', 'stroke-width': 96, 'stroke-linecap': 'round' });
    g('path', { d: riv, fill: 'none', stroke: '#183049', 'stroke-width': 80, 'stroke-linecap': 'round' });
    const line = (x1, y1, x2, y2, w, c) => g('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'butt' });
    for (const pass of [0, 1]) {
      X.forEach((x, i) => line(x, -400, x, 5800, major(i) ? (pass ? 14 : 18) : (pass ? 8 : 11), pass ? (major(i) ? '#5a6273' : '#3c4350') : '#171a20'));
      Y.forEach((y, j) => line(-400, y, 2800, y, major(j) ? (pass ? 14 : 18) : (pass ? 8 : 11), pass ? (major(j) ? '#5a6273' : '#3c4350') : '#171a20'));
    }
    // street names come from the song, set along the street like a real map's labels
    const names = songPlaces(ctx, [songBits(ctx).title], 'street');
    streets = { h: Y.map((_, j) => names[(j * 3) % names.length]), v: X.map((_, i) => names[(i * 5 + 1) % names.length]) };
    const lab = { fill: '#8c95a6', 'font-size': 11, 'font-family': 'Inter, sans-serif', 'font-weight': 600, 'letter-spacing': '.04em', 'paint-order': 'stroke', stroke: '#1e2229', 'stroke-width': 3 };
    // each label remembers its street's direction, so it can turn to read upright whichever way the map faces
    labels = [];
    const label = (x, y, base, txt) => { const t = g('text', { ...lab, x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }); t.textContent = txt; labels.push({ t, x, y, base }); };
    for (let j = 1; j < Y.length - 1; j++) for (let i = (j % 3) + 1; i < X.length - 1; i += 4) label(X[i] + 75, Y[j], 0, streets.h[j]);
    for (let i = 1; i < X.length - 1; i++) for (let j = (i % 4) + 2; j < Y.length - 1; j += 5) label(X[i], Y[j] + 60, 90, streets.v[i]);
    labelQ = null;
    // the walk: one way up through the town, a block or two across now and then, never back over itself
    let i = 7, j = Y.length - 3;
    route = [[X[i], Y[j]]]; const corner = [[i, j]];
    while (j > 3) {
      j = Math.max(2, j - (2 + Math.floor(rnd() * 3)));
      route.push([X[i], Y[j]]); corner.push([i, j]);
      if (j <= 3) break;
      const step = (1 + Math.floor(rnd() * 2)) * (i > 8 ? -1 : i < 6 ? 1 : rnd() < 0.5 ? 1 : -1);
      i = Math.max(2, Math.min(X.length - 3, i + step));
      route.push([X[i], Y[j]]); corner.push([i, j]);
    }
    route.corner = corner;
    cum = [0];
    for (let k = 1; k < route.length; k++) cum.push(cum[k - 1] + Math.hypot(route[k][0] - route[k - 1][0], route[k][1] - route[k - 1][1]));
    const d = 'M' + route.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L');
    // the route: walked part grey, the rest blue with a white casing
    g('path', { d, fill: 'none', stroke: '#6b7280', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.7 });
    const casing = g('path', { d, fill: 'none', stroke: '#1550c2', 'stroke-width': 15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `0 ${cum[cum.length - 1]}` });
    aheadP = g('path', { d, fill: 'none', stroke: '#3b8cff', 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': `0 ${cum[cum.length - 1]}` });
    aheadP.casing = casing;
    dotG = g('g', {});
    g('path', { d: 'M0 0 L-34 -70 A 76 76 0 0 1 34 -70 Z', fill: 'url(#hf-beam)', class: 'beam' }, dotG);
    const defs = g('defs', {}, mapSvg); const rg = g('radialGradient', { id: 'hf-beam', cx: '50%', cy: '100%', r: '100%' }, defs);
    g('stop', { offset: '0', 'stop-color': 'rgba(47,124,246,.45)' }, rg); g('stop', { offset: '1', 'stop-color': 'rgba(47,124,246,0)' }, rg);
    g('circle', { r: 13, fill: '#2f7cf6', stroke: '#fff', 'stroke-width': 4.5 }, dotG);
    walked = 0;
    const p0 = route[0]; camX = p0[0]; camY = p0[1]; camR = 0;
    const b = songBits(ctx);
    shTo.textContent = `Walking to ${b.title}`;
  }
  const at = (dist) => {
    let k = 1; while (k < cum.length - 1 && cum[k] < dist) k++;
    const a = route[k - 1], b = route[k], f = Math.min(1, (dist - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1));
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };
  function drawMap(dt) {
    if (!dotG) return;
    if (!paused) walked = Math.min(walked + dt * 46, cum[cum.length - 1] - 30);
    const p = at(walked);
    // the camera keeps the dot low in the screen, heading up, easing round each corner
    const want = (-90 - (p.ang * 180) / Math.PI);
    let dr = ((want - camR + 540) % 360) - 180;
    const e = reduce.matches ? 1 : Math.min(1, dt * 2.2);
    camR += dr * e; camX += (p.x - camX) * Math.min(1, dt * 6); camY += (p.y - camY) * Math.min(1, dt * 6);
    const z = mapW / 620;
    mapG.setAttribute('transform', `translate(${(mapW / 2).toFixed(1)} ${(mapH * 0.66).toFixed(1)}) rotate(${camR.toFixed(2)}) scale(${z.toFixed(3)}) translate(${(-camX).toFixed(1)} ${(-camY).toFixed(1)})`);
    dotG.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(p.ang * 180 / Math.PI + 90).toFixed(1)})`);
    const q = Math.round(camR / 90);
    if (q !== labelQ) {
      labelQ = q;
      for (const L of labels) { const eff = ((((L.base + q * 90) % 360) + 540) % 360) - 180; L.t.setAttribute('transform', `rotate(${L.base + (eff > 90 || eff <= -90 ? 180 : 0)} ${L.x} ${L.y})`); }
    }
    const total = cum[cum.length - 1];
    aheadP.setAttribute('stroke-dasharray', `0 ${walked.toFixed(1)} ${total} 0`);
    aheadP.casing.setAttribute('stroke-dasharray', `0 ${walked.toFixed(1)} ${total} 0`);
    const left = Math.max(1, Math.round((total - walked) / 46 / 60));
    shEta.textContent = `${left} min · ${(((total - walked) / 46) * 1.3 / 1609).toFixed(1)} mi`;
    // the next corner: which way, how far, onto which street
    let k = 1; while (k < cum.length - 1 && cum[k] <= walked) k++;
    const a = route[k - 1], c = route[k], n2 = route[k + 1] || c;
    const cr = (c[0] - a[0]) * (n2[1] - c[1]) - (c[1] - a[1]) * (n2[0] - c[0]);
    const turn = Math.abs(cr) < 1 ? 's' : cr > 0 ? 'r' : 'l';
    if (turnP.dataset.k !== turn) { turnP.dataset.k = turn; turnP.setAttribute('d', ARROW[turn]); }
    const ft = Math.max(20, Math.round(((cum[k] - walked) * 1.3 / 46 * 3.28) / 10) * 10);
    mDist.textContent = `${ft} ft`;
    const [ci, cj] = route.corner[k + 1] || route.corner[k], [pi, pj] = route.corner[k];
    const st = ci !== pi ? streets.h[pj] : streets.v[pi];
    mNext.textContent = turn === 's' ? `Then continue on ${st}` : `Then turn ${turn === 'r' ? 'right' : 'left'} onto ${st}`;
  }
  function showMap(l) {
    const sc = mapScreen();
    if (!sc) return false;
    if (mapSong !== ctx.song) buildMap();
    mapW = sc.clientWidth || 260; mapH = sc.clientHeight || 560;
    mapSvg.setAttribute('viewBox', `0 0 ${mapW} ${mapH}`);
    // a short line gets a short banner; a long one up to a fifth of the screen
    mText.style.height = Math.round(mapH * Math.min(0.2, 0.07 + l.text.length * 0.0028)) + 'px';
    sbT.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '');
    const was = mapOn;
    hmap.classList.add('on'); mapOn = true;
    if (!was) fit();
    lyrNow = lyric(mText, l, { family: "'Inter', system-ui, sans-serif", weight: 700, lineHeight: 1.08, mix: false, entrance: 'rise', fill: 0.98, cap: 40, maxSize: 40, minSize: 12, gap: 0.24 });
    drawMap(0);
    requestAnimationFrame(() => { mNext.style.top = (mCard.offsetTop + mCard.offsetHeight - 2) + 'px'; });
    return true;
  }
  const hideMap = () => { const was = mapOn; hmap.classList.remove('on'); mapOn = false; if (was) fit(); };

  // ---- the cover ----
  const sArt = mkSet('art');
  const artIm = el('div', 'im', sArt);
  artIm.dataset.prop = 'art';
  el('div', 'scrim', sArt);
  const artSq = el('div', 'sq', sArt);
  const artT = el('div', 't', sArt);

  // ---- three close-ups where the line runs round or along the gear itself ----
  // words set on a path: lit as they're sung, and shrunk until the whole line fits its path (never a dropped word)
  let pathSpans = [];
  function pathSet(t, words, from, path, max) {
    const tp = t.firstChild;
    tp.textContent = '';
    words.forEach((w, k) => {
      const sp = document.createElementNS(NS, 'tspan'); sp.dataset.i = from + k;
      const m = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(w);
      if (m && m[2] && (m[1] || m[3])) for (const [txt, cls] of [[m[1], 'pq'], [m[2], ''], [m[3], 'pq']]) { if (!txt) continue; const c = document.createElementNS(NS, 'tspan'); if (cls) c.setAttribute('class', cls); c.textContent = txt; sp.appendChild(c); }
      else sp.textContent = w;
      if (k < words.length - 1) sp.append(' ');
      tp.appendChild(sp); pathSpans.push(sp);
    });
    const L = path.getTotalLength();
    let size = max;
    t.setAttribute('font-size', size);
    for (let k = 0; k < 10; k++) {
      let w = 0; try { w = t.getComputedTextLength(); } catch {}
      if (!w || w <= L * 0.94) break;
      size *= Math.max(0.6, (L * 0.92) / w); t.setAttribute('font-size', size.toFixed(2));
    }
    return size;
  }
  const mkPath = (parent, id, d) => svg('path', { id, d, fill: 'none' }, parent);
  const mkText = (parent, id, cls = 'ptxt') => { const t = svg('text', { class: cls, 'text-anchor': 'middle' }, parent); const tp = document.createElementNS(NS, 'textPath'); tp.setAttribute('href', '#' + id); tp.setAttribute('startOffset', '50%'); t.appendChild(tp); return t; };
  const pathWord = (i) => { for (const t of pathSpans) { const k = +t.dataset.i; t.setAttribute('class', k < i ? 'on' : k === i ? 'now' : ''); } };
  const pathAll = () => pathSpans.forEach((t) => t.setAttribute('class', 'on'));

  // the volume knob, filling the screen: the line printed round it, over the top and under the bottom
  const sKnob = mkSet('knob');
  const kWrap = el('div', 'kwrap', sKnob);
  const kFace = el('div', 'kface', kWrap);
  el('i', 'kdot', kFace);
  const kSvg = svg('svg', { class: 'kring', viewBox: '-100 -100 200 200' }, kWrap);
  for (let k = 0; k <= 30; k++) { const a = (-135 + k * 9) * Math.PI / 180, r0 = k % 5 ? 64 : 61; svg('line', { x1: (Math.sin(a) * r0).toFixed(2), y1: (-Math.cos(a) * r0).toFixed(2), x2: (Math.sin(a) * 67).toFixed(2), y2: (-Math.cos(a) * 67).toFixed(2), class: k % 5 ? 'tk' : 'tk big' }, kSvg); }
  const kA = 74 * Math.PI / 180;
  const kTopP = mkPath(kSvg, 'hf-k-top', `M ${(-79 * Math.sin(kA)).toFixed(2)} ${(-79 * Math.cos(kA)).toFixed(2)} A 79 79 0 0 1 ${(79 * Math.sin(kA)).toFixed(2)} ${(-79 * Math.cos(kA)).toFixed(2)}`);
  // the bottom arc runs left to right the short way round, so its letters stand upright
  const kBotP = mkPath(kSvg, 'hf-k-bot', `M ${(-88 * Math.sin(kA)).toFixed(2)} ${(88 * Math.cos(kA)).toFixed(2)} A 88 88 0 0 0 ${(88 * Math.sin(kA)).toFixed(2)} ${(88 * Math.cos(kA)).toFixed(2)}`);
  const kTop = mkText(kSvg, 'hf-k-top'), kBot = mkText(kSvg, 'hf-k-bot');
  function setKnob(l) {
    pathSpans = [];
    const w = l.words, two = w.length > 4, h = two ? Math.ceil(w.length * 0.55) : w.length;
    const a = pathSet(kTop, w.slice(0, h), 0, kTopP, 15);
    if (two) { const b = pathSet(kBot, w.slice(h), h, kBotP, 15); const m = Math.min(a, b); kTop.setAttribute('font-size', m.toFixed(2)); kBot.setAttribute('font-size', m.toFixed(2)); }
    else kBot.firstChild.textContent = '';
    if (!l.wordTimes?.length) pathAll();
  }

  // the cover, with the line running round its edge: along the top and on down the right side, gliding as it's sung
  const sEdge = mkSet('edge');
  const eBg = el('div', 'ebg', sEdge);
  const eWrap = el('div', 'ewrap', sEdge);
  const eCover = el('div', 'ecover', eWrap);
  const eSvg = svg('svg', { class: 'eline', viewBox: '0 0 100 100' }, eWrap);
  // two straight runs, along the top and down the right side, each clear of the corner: letters never bunch round a bend
  const eTopP = mkPath(eSvg, 'hf-edge-t', 'M 11 5.2 H 89');
  const eSideP = mkPath(eSvg, 'hf-edge-s', 'M 94.8 11 V 89');
  const eTop = mkText(eSvg, 'hf-edge-t'), eSide = mkText(eSvg, 'hf-edge-s');
  for (const t of [eTop, eSide]) { t.setAttribute('text-anchor', 'start'); t.firstChild.setAttribute('startOffset', '0'); }
  function setEdge(l) {
    pathSpans = [];
    const w = l.words;
    // as many words along the top as read at a good size, the rest down the side
    let cut = w.length;
    if (w.length > 3) { const tot = l.text.length; let run = 0; cut = 0; for (; cut < w.length && run + w[cut].length < tot * 0.55; cut++) run += w[cut].length + 1; cut = Math.max(2, cut); }
    const a = pathSet(eTop, w.slice(0, cut), 0, eTopP, 7.2);
    if (cut < w.length) { const b2 = pathSet(eSide, w.slice(cut), cut, eSideP, 7.2); const m = Math.min(a, b2).toFixed(2); eTop.setAttribute('font-size', m); eSide.setAttribute('font-size', m); }
    else eSide.firstChild.textContent = '';
    if (!l.wordTimes?.length) pathAll();
    if (!reduce.matches) eWrap.animate([{ transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: Math.max(1600, (l.duration || 3000)), easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  // the tonearm, close up, resting on the record: the line runs along it, following its curve
  const sArm = mkSet('arm');
  const aSvg = svg('svg', { class: 'abig', viewBox: '0 0 1600 1000', preserveAspectRatio: 'xMidYMid slice' }, sArm);
  const ad = svg('defs', {}, aSvg);
  const grad = (id, stops, at = {}) => { const g = svg(at.r ? 'radialGradient' : 'linearGradient', { id, ...at }, ad); stops.forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, g)); return g; };
  grad('hfa-rec', [['0', '#1a1a1d'], ['.55', '#0e0e10'], ['1', '#050506']], { r: 1, cx: '.18', cy: '1.05', r: '1.1' });
  grad('hfa-steel', [['0', '#4a4c51'], ['.28', '#e9eaec'], ['.42', '#ffffff'], ['.6', '#9c9ea3'], ['1', '#3b3d41']], { x1: 0, y1: 0, x2: 0, y2: 1 });
  grad('hfa-base', [['0', '#6b6d72'], ['.6', '#27282b'], ['1', '#121214']], { r: 1, cx: '.38', cy: '.32', r: '.75' });
  grad('hfa-cw', [['0', '#2a2b2e'], ['.3', '#8f9196'], ['.5', '#d9dadd'], ['.7', '#7a7c80'], ['1', '#202123']], { x1: 0, y1: 0, x2: 1, y2: 0 });
  const blur = svg('filter', { id: 'hfa-soft', x: '-20%', y: '-20%', width: '140%', height: '140%' }, ad); svg('feGaussianBlur', { stdDeviation: 14 }, blur);
  grad('hfa-shell', [['0', '#3a3c41'], ['.35', '#d4d6da'], ['.55', '#f5f6f7'], ['.75', '#8e9196'], ['1', '#2e3034']], { x1: 0, y1: 0, x2: 0, y2: 1 });
  grad('hfa-cart', [['0', '#2a2b2f'], ['.5', '#141518'], ['1', '#060607']], { x1: 0, y1: 0, x2: 0, y2: 1 });
  grad('hfa-sheen', [['0', 'rgba(255,255,255,0)'], ['.5', 'rgba(255,255,255,.07)'], ['1', 'rgba(255,255,255,0)']], { x1: 0, y1: 0, x2: 1, y2: 0 });
  const blur2 = svg('filter', { id: 'hfa-s2', x: '-20%', y: '-20%', width: '140%', height: '140%' }, ad); svg('feGaussianBlur', { stdDeviation: 4 }, blur2);
  // the plinth and the record under the needle: dense grooves, quiet bands between tracks, a soft sweep of light
  svg('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#121214' }, aSvg);
  svg('circle', { cx: 380, cy: 1250, r: 1128, fill: '#0a0a0b' }, aSvg);
  svg('circle', { cx: 380, cy: 1250, r: 1120, fill: 'url(#hfa-rec)' }, aSvg);
  const grooves = svg('g', { fill: 'none' }, aSvg);
  for (let k = 0; k < 150; k++) { const r = 1112 - k * 3.4, band = k % 38 === 37; svg('circle', { cx: 380, cy: 1250, r, stroke: band ? 'rgba(255,255,255,.07)' : `rgba(255,255,255,${(0.012 + ((k * 7) % 5) * 0.004).toFixed(3)})`, 'stroke-width': band ? 4 : 1 }, grooves); }
  svg('path', { d: 'M 380 1250 L 1180 160 A 1120 1120 0 0 1 1500 560 Z', fill: 'url(#hfa-sheen)', filter: 'url(#hfa-soft)', opacity: 0.9 }, aSvg);
  svg('path', { d: 'M 380 1250 L -300 700 A 1120 1120 0 0 1 120 160 Z', fill: 'rgba(255,255,255,.025)', filter: 'url(#hfa-soft)' }, aSvg);
  // the arm: an S-shaped tube from the pivot down to the headshell
  const TUBE = 'M 1330 205 C 1318 420 1210 560 1010 640 S 760 720 655 745';
  svg('path', { d: TUBE, fill: 'none', stroke: 'rgba(0,0,0,.6)', 'stroke-width': 30, 'stroke-linecap': 'round', transform: 'translate(30 40)', filter: 'url(#hfa-soft)' }, aSvg);
  // the counterweight behind the pivot, knurled
  const cw = svg('g', { transform: 'rotate(-8 1345 120)' }, aSvg);
  svg('rect', { x: 1300, y: 40, width: 92, height: 120, rx: 12, fill: 'url(#hfa-cw)' }, cw);
  for (let k = 0; k < 28; k++) svg('line', { x1: 1302, x2: 1390, y1: 50 + k * 3.8, y2: 50 + k * 3.8, stroke: k % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.3)', 'stroke-width': 1.1 }, cw);
  svg('rect', { x: 1300, y: 40, width: 92, height: 120, rx: 12, fill: 'none', stroke: 'rgba(0,0,0,.55)', 'stroke-width': 2 }, cw);
  // the pivot: a gimbal on a round base, and the cue lever beside it
  svg('circle', { cx: 1338, cy: 214, r: 82, fill: 'rgba(0,0,0,.5)', filter: 'url(#hfa-s2)' }, aSvg);
  svg('circle', { cx: 1330, cy: 205, r: 78, fill: 'url(#hfa-base)', stroke: '#3c3d41', 'stroke-width': 2 }, aSvg);
  svg('circle', { cx: 1330, cy: 205, r: 62, fill: 'none', stroke: 'rgba(255,255,255,.08)', 'stroke-width': 1 }, aSvg);
  svg('circle', { cx: 1330, cy: 205, r: 40, fill: 'url(#hfa-cw)', stroke: '#2b2c2f', 'stroke-width': 2 }, aSvg);
  svg('rect', { x: 1452, y: 300, width: 18, height: 110, rx: 9, fill: 'url(#hfa-cw)' }, aSvg);
  svg('circle', { cx: 1461, cy: 300, r: 13, fill: '#1b1c1f', stroke: '#5a5c60', 'stroke-width': 2 }, aSvg);
  // the tube: shaded as a cylinder, layer by layer, from its dark edge in to a line of light
  [['#1d1e21', 26, 0, 0], ['#6f7277', 23, 0, 0], ['#aeb1b6', 19, -1, -1], ['#d9dbde', 13, -2, -3], ['#f8f9fa', 5, -3, -5], ['rgba(40,42,46,.7)', 3, 5, 7], ['rgba(255,255,255,.35)', 1.2, 7, 9]]
    .forEach(([c, w, dx, dy]) => svg('path', { d: TUBE, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', transform: `translate(${dx} ${dy})` }, aSvg));
  svg('circle', { cx: 1330, cy: 205, r: 16, fill: '#e3e4e7', stroke: '#45464a', 'stroke-width': 2 }, aSvg);
  svg('circle', { cx: 1326, cy: 201, r: 5, fill: '#fff', opacity: 0.8 }, aSvg);
  // the headshell (a tapered metal plate with a finger lift), the cartridge under it, the stylus in the groove
  svg('ellipse', { cx: 600, cy: 790, rx: 120, ry: 34, fill: 'rgba(0,0,0,.65)', filter: 'url(#hfa-soft)' }, aSvg);
  const hs = svg('g', { transform: 'translate(655 745) rotate(18)' }, aSvg);
  svg('path', { d: 'M -40 -28 L -150 -34 Q -168 -34 -168 -16 L -168 30 Q -168 44 -150 44 L -40 32 Z', fill: 'url(#hfa-cart)' }, hs);
  svg('path', { d: 'M 18 -20 L -160 -40 Q -176 -40 -176 -26 L -176 -14 Q -176 -4 -160 -4 L 18 6 Z', fill: 'url(#hfa-shell)', stroke: 'rgba(0,0,0,.5)', 'stroke-width': 1.5 }, hs);
  svg('path', { d: 'M -176 -22 C -200 -26 -218 -40 -228 -62', fill: 'none', stroke: 'url(#hfa-shell)', 'stroke-width': 7, 'stroke-linecap': 'round' }, hs);
  [[-138, -22], [-78, -16]].forEach(([x, y]) => { svg('circle', { cx: x, cy: y, r: 5, fill: '#2a2b2e' }, hs); svg('circle', { cx: x - 1, cy: y - 1, r: 2.4, fill: '#d0d2d6' }, hs); });
  svg('rect', { x: -150, y: 8, width: 92, height: 5, rx: 2, fill: '#9a7b3a', opacity: 0.85 }, hs);
  svg('path', { d: 'M -56 36 L -46 52', stroke: '#c9cbcf', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, hs);
  svg('circle', { cx: -46, cy: 53, r: 2.2, fill: '#f0f1f3' }, hs);
  // the line rides just above the tube, along its curve
  const aTextP = mkPath(aSvg, 'hf-arm-t', 'M 640 690 C 760 662 900 620 990 588 S 1240 460 1262 250');
  const aText = mkText(aSvg, 'hf-arm-t', 'ptxt arm');
  function setArm(l) {
    pathSpans = [];
    pathSet(aText, l.words, 0, aTextP, 76);
    if (!l.wordTimes?.length) pathAll();
    if (!reduce.matches) aSvg.animate([{ transform: 'scale(1.06) translate(1%, -1%)' }, { transform: 'scale(1) translate(0, 0)' }], { duration: Math.max(2400, (l.duration || 3000) + 800), easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'forwards' });
  }

  const SETS = { ring: sRing, vfd: sVfd, sleeve: sSleeve, phone: sPhone, art: sArt, knob: sKnob, edge: sEdge, arm: sArm };
  const HERO = { ring: platter, vfd: rx, sleeve, phone: phoneEl, art: artIm, knob: kFace, edge: eCover, arm: aSvg };

  // ---- state ----
  let line = null, where = null, lastWhere = null, stayed = 0, playing = false, paused = false;
  // how many lines each piece holds before the next cut: an uneven count, so the cuts never fall into a pattern
  const RUNS = [3, 2, 1, 4, 2, 3, 1, 2];
  let runI = Math.floor(Math.random() * RUNS.length), runLen = RUNS[runI], phoneMap = false;
  let lyrNow = null, prevText = '', prevDur = 9999, prevChorus = null, cover = '', t0 = 0, recDeg = Math.random() * 360;
  const used = Object.fromEntries(Object.keys(SETS).map((k) => [k, 0])); // when each piece was last in shot, to visit them all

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
    lbN.textContent = ctx.track?.name || ''; lbT.textContent = (ctx.track?.artists || 'kopiskopi').toLowerCase().slice(0, 18);
    artIm.style.backgroundImage = url ? `url("${url}")` : '';
    artSq.style.backgroundImage = artIm.style.backgroundImage;
    eCover.style.backgroundImage = eBg.style.backgroundImage = artIm.style.backgroundImage;
    if (!url) { ambs.forEach((a) => a.classList.remove('on')); return; }
    const im = new Image();
    im.onload = () => {
      const next = ambs[1 - ambTop];
      next.style.backgroundImage = `url("${url}")`;
      next.classList.add('on'); ambs[ambTop].classList.remove('on'); ambTop = 1 - ambTop;
    };
    im.src = url;
  }

  // ---- framing: each piece fills the screen, whatever its shape ----
  const view = () => [root.clientWidth || innerWidth, root.clientHeight || innerHeight];
  const place = (hold, s, x, y) => { hold.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`; };
  function fit() {
    const [VW, VH] = view();
    const wide = VW / VH > 1.15, tall = VH / VW > 1.15;
    // the record: on a wide screen so big its edge runs off top and bottom; the arm stays in on the right
    // (the words are read at the top of the record, so on a wide screen its top stays in shot and its foot runs off)
    const D = wide ? Math.max(VH * 1.02, VW * 0.5) : tall ? Math.min(VW * 0.97, VH * 0.7) : Math.min(VW, VH) * 0.98;
    // on a tall screen the deck's plinth would be a thin band across the middle: drop it, the record sits on the dark
    root.classList.toggle('tallrec', tall);
    const sR = D / 450;
    place(ttHold, sR, VW / 2 - 250 * sR - (wide ? D * 0.07 : 0), wide ? VH * 0.045 - 36 * sR : VH / 2 - 250 * sR);
    // the receiver lays itself out to the screen: display beside the knob, or above it
    rx.classList.toggle('tall', VH / VW > 0.9);
    // the sleeve: a square as big as the short side allows
    const sS = (Math.min(VW, VH) * (tall ? 0.94 : 0.9)) / 420;
    place(slHold, sS, (VW - 420 * sS) / 2, (VH - 420 * sS) / 2);
    // the phone: full height (or full width on a narrow screen)
    // on a wide screen a full-height phone leaves its words small: the camera moves in close instead,
    // the top of the phone out of shot and the bottom, where new messages and notifications land, in view
    if (wide) {
      const sP = Math.min((VH * 1.34) / 600, (VW * 0.62) / 300);
      // (on the map the turn banner is at the top: the camera frames the top of the phone instead)
      place(phHold, sP, (VW - 300 * sP) / 2, mapOn ? -600 * sP * 0.015 : VH - 600 * sP * 0.985);
    } else {
      const sP = Math.min((VH * 0.97) / 600, (VW * 0.98) / 300);
      place(phHold, sP, (VW - 300 * sP) / 2, (VH - 600 * sP) / 2);
    }
    // the knob close-up and the cover with its edge line: squares as big as the screen's short side allows
    // (kept clear of the control strip along the bottom: the lower arc of words sits low)
    const kS = Math.min(VW * (tall ? 0.98 : 1), VH * 0.84);
    Object.assign(kWrap.style, { width: kS + 'px', height: kS + 'px', left: (VW - kS) / 2 + 'px', top: (VH * 0.94 - kS) / 2 + 'px' });
    const eS = Math.min(VW * 0.92, VH * (tall ? 0.6 : 0.88));
    Object.assign(eWrap.style, { width: eS + 'px', height: eS + 'px', left: (VW - eS) / 2 + 'px', top: (VH - eS) / 2 + 'px' });
  }

  // ---- the cut: things turn into each other ----
  // Each pair of pieces shares a shape. The volume knob grows into the record; the record's label (the
  // cover) opens out into the full cover or shrinks into the little cover on the sleeve; the receiver's
  // display, the sleeve, the phone and the cover are all rectangles and hand over to one another. The
  // incoming piece starts exactly where and as the outgoing shape was, then grows to fill the screen,
  // while the old piece zooms on through that shape and fades. Pairs with no shared shape crossfade.
  const sleeveCover = () => jacket.querySelector('.ft s');
  const ANCH = {
    ring: { vfd: () => platter, art: () => label, sleeve: () => label, knob: () => platter, edge: () => label },
    vfd: { ring: () => knob, sleeve: () => scr, phone: () => scr, art: () => scr, knob: () => knob },
    knob: { vfd: () => kFace, ring: () => kFace, edge: () => kFace },
    edge: { art: () => eCover, ring: () => eCover, sleeve: () => eCover, knob: () => eCover, phone: () => eCover },
    sleeve: { ring: sleeveCover, vfd: () => sleeve, phone: () => sleeve, art: sleeveCover },
    phone: { vfd: () => phoneEl, sleeve: () => phoneEl, art: () => phoneEl },
    art: { ring: () => artIm, vfd: () => artIm, sleeve: () => artIm, phone: () => artIm, edge: () => artSq },
  };
  const MORPH = 1050, EASE = 'cubic-bezier(.45,0,.15,1)';
  function morph(from, to, inc, out) {
    const ao = ANCH[from]?.[to]?.(), ai = ANCH[to]?.[from]?.();
    if (!ao || !ai) return false;
    const R = root.getBoundingClientRect();
    const rel = (e) => { const r = e.getBoundingClientRect(); return { x: r.left - R.left, y: r.top - R.top, w: r.width, h: r.height }; };
    const a = rel(ao), b = rel(ai);
    if (a.w < 4 || b.w < 4) return false;
    const radius = (e, r) => { const v = getComputedStyle(e).borderTopLeftRadius; return v.endsWith('%') ? (Math.min(r.w, r.h) * parseFloat(v)) / 100 : (parseFloat(v) || 0) * (r.w / (e.offsetWidth || r.w)); };
    const cx = (r) => r.x + r.w / 2, cy = (r) => r.y + r.h / 2;
    // incoming: its anchor laid over the outgoing one (same centre, same area)
    const si = Math.sqrt((a.w * a.h) / (b.w * b.h));
    const tx = cx(a) - si * cx(b), ty = cy(a) - si * cy(b);
    // ...clipped to the outgoing shape, in its own (untransformed) coordinates
    const W = R.width, H = R.height, ra = radius(ao, a), rb = radius(ai, b);
    const c = { x: (a.x - tx) / si, y: (a.y - ty) / si, w: a.w / si, h: a.h / si };
    const clip0 = `inset(${c.y.toFixed(1)}px ${(W - c.x - c.w).toFixed(1)}px ${(H - c.y - c.h).toFixed(1)}px ${c.x.toFixed(1)}px round ${(ra / si).toFixed(1)}px)`;
    const clip1 = `inset(0px 0px 0px 0px round 0px)`;
    inc.style.transformOrigin = out.style.transformOrigin = '0 0';
    // ...then the window takes the incoming piece's own shape (a cover becomes the round label) before it opens up,
    // and it opens with its corners still round, so there's never a hard-edged box on screen
    // out of a circle, it stays a circle (a centred square box, fully rounded) until it opens
    const round = ra >= Math.min(a.w, a.h) * 0.45, d = Math.min(b.w, b.h);
    const m = round ? { x: b.x + (b.w - d) / 2, y: b.y + (b.h - d) / 2, w: d, h: d, r: d / 2 } : { ...b, r: rb };
    const clipB = `inset(${m.y.toFixed(1)}px ${(W - m.x - m.w).toFixed(1)}px ${(H - m.y - m.h).toFixed(1)}px ${m.x.toFixed(1)}px round ${m.r.toFixed(1)}px)`;
    const k1 = si + (1 - si) * 0.3;
    const tx1 = tx * 0.7, ty1 = ty * 0.7;
    inc.animate([
      { transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${si.toFixed(4)})`, clipPath: clip0, opacity: 1 },
      { transform: `translate(${tx1.toFixed(1)}px, ${ty1.toFixed(1)}px) scale(${k1.toFixed(4)})`, clipPath: clipB, offset: 0.32 },
      { transform: 'none', clipPath: `inset(0px 0px 0px 0px round ${Math.min(W, H) * 0.06}px)`, offset: 0.92 },
      { transform: 'none', clipPath: clip1 },
    ], { duration: MORPH, easing: EASE });
    // outgoing: zooms on through its shape, so it seems to become the new piece
    const so = 1 / si;
    // ...and closes down to its own shape as it goes, so a shrinking shot never shows its square background
    const ma = ra >= Math.min(a.w, a.h) * 0.45 ? (() => { const d0 = Math.min(a.w, a.h); return { x: a.x + (a.w - d0) / 2, y: a.y + (a.h - d0) / 2, w: d0, h: d0, r: d0 / 2 }; })() : { ...a, r: ra };
    const clipA = `inset(${ma.y.toFixed(1)}px ${(W - ma.x - ma.w).toFixed(1)}px ${(H - ma.y - ma.h).toFixed(1)}px ${ma.x.toFixed(1)}px round ${ma.r.toFixed(1)}px)`;
    out.animate([
      { transform: 'none', opacity: 1, clipPath: `inset(0px 0px 0px 0px round 0px)` },
      { opacity: 1, offset: 0.55, clipPath: clipA },
      { transform: `translate(${(cx(b) - so * cx(a)).toFixed(1)}px, ${(cy(b) - so * cy(a)).toFixed(1)}px) scale(${so.toFixed(4)})`, opacity: 0, clipPath: clipA },
    ], { duration: MORPH, easing: EASE });
    return true;
  }
  // shots with no shape in common: a different move each time, never the same one twice running
  let lastSwap = -1;
  // one calm language for every other cut: the camera eases forward as one shot dissolves into the next
  // (no flips, spins or slides: they read as effects, not as one continuous film)
  const SWAPS = [
    // dissolve through: the old shot drifts on and fades, the new one settles out of a slight push
    (inc, out) => { const T = 1000, e = 'cubic-bezier(.4,0,.2,1)';
      out.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.06)', opacity: 0 }], { duration: T, easing: e });
      inc.animate([{ transform: 'scale(.965)', opacity: 0 }, { opacity: 1, offset: 0.55 }, { transform: 'scale(1)', opacity: 1 }], { duration: T, easing: e });
      return T; },
    // focus pull: the old shot goes soft and the new one sharpens out of it, like a lens racking between two things
    (inc, out) => { const T = 1000, e = 'cubic-bezier(.45,0,.2,1)';
      out.animate([{ filter: 'blur(0px)', transform: 'scale(1)', opacity: 1 }, { filter: 'blur(14px)', transform: 'scale(1.03)', opacity: 0 }], { duration: T, easing: e });
      inc.animate([{ filter: 'blur(16px)', transform: 'scale(.98)', opacity: 0 }, { filter: 'blur(6px)', opacity: 1, offset: 0.5 }, { filter: 'blur(0px)', transform: 'scale(1)', opacity: 1 }], { duration: T, easing: e });
      return T; },
  ];
  function swap(inc, out) {
    let k = Math.floor(Math.random() * SWAPS.length);
    if (k === lastSwap) k = (k + 1) % SWAPS.length;
    lastSwap = k;
    return SWAPS[k](inc, out);
  }
  let goingT = 0;
  function cut(to) {
    const from = where;
    Object.entries(HERO).forEach(([k, e]) => { if (k === to) e.setAttribute('data-hero', ''); else e.removeAttribute('data-hero'); });
    root.dataset.shot = to;
    used[to] = performance.now();
    if (from === to) return;
    const inc = SETS[to], out = from && SETS[from];
    clearTimeout(goingT);
    Object.values(SETS).forEach((s) => { if (s !== inc && s !== out) s.classList.remove('on', 'going'); s.getAnimations().forEach((x) => x.cancel()); });
    if (out) { out.classList.remove('on'); out.classList.add('going'); root.dataset.cutting = '1'; }
    inc.classList.remove('going'); inc.classList.add('on');
    let ms = CUT;
    if (!reduce.matches && out) {
      // the shape-morph is the signature move, so it's kept for some cuts, not every one
      if (Math.random() < 0.4 && morph(from, to, inc, out)) ms = MORPH;
      else ms = swap(inc, out);
    }
    goingT = setTimeout(() => { out?.classList.remove('going'); delete root.dataset.cutting; if (from && from !== where) leave(from); }, reduce.matches ? 0 : ms + 40);
  }
  // a piece out of shot is emptied, so coming back it never shows an old line
  function leave(w) {
    if (w === 'ring') { spTP.textContent = ''; ringSpans = []; allSpans = []; grooveOn = false; }
    else if (w === 'vfd') idleVfd();
    else if (w === 'sleeve') jacket.querySelector('.t')?.replaceChildren();
    else if (w === 'art') artT.replaceChildren();
    else if (w === 'knob') { kTop.firstChild.textContent = ''; kBot.firstChild.textContent = ''; }
    else if (w === 'edge') { eTop.firstChild.textContent = ''; eSide.firstChild.textContent = ''; }
    else if (w === 'arm') aText.firstChild.textContent = '';
  }

  // ---- ring ----
  // a spiral of `turns` turns from SR0 inward, `pitch` apart, starting at the top and running clockwise
  function spiral(len, size) {
    SR0 = 48 - size * 0.82;
    const pitch = size * 1.32;
    // length of an Archimedean spiral r = SR0 - pitch·θ/2π over θ: θ·(SR0 - pitch·θ/4π); solve for the θ that holds the text
    const a = pitch / (4 * Math.PI), disc = SR0 * SR0 - 4 * a * len;
    if (disc < 0) return null;
    const th = (SR0 - Math.sqrt(disc)) / (2 * a);
    if (SR0 - (pitch * th) / (2 * Math.PI) < SR1 + size * 0.5) return null;
    return { th, pitch };
  }
  const textW = (text, size) => (measure(text, `${ringFont[2]} ${ringFont[1]} 10px ${ringFont[0]}`) * size) / 10;
  // the biggest size whose spiral stays in the groove band; a short line still at most this big (it then goes only part way round)
  const MAXS = () => (root.clientHeight > root.clientWidth * 1.2 ? 7.4 : 6.6);
  function plan(text) {
    for (let sz = MAXS(); sz >= 3.4; sz -= 0.2) { const g = spiral(textW(text, sz) * 1.05 + sz, sz); if (g) return { size: sz, ...g }; }
    return null;
  }
  const ringFits = (text) => !!plan(text);
  function drawSpiral(th, pitch) {
    let d = '', len = 0, px = 0, py = 0;
    spTable = [];
    const steps = Math.max(24, Math.ceil((th * 180) / Math.PI / 4));
    for (let k = 0; k <= steps; k++) {
      const t = (th * k) / steps, r = SR0 - (pitch * t) / (2 * Math.PI), x = r * Math.sin(t), y = -r * Math.cos(t);
      if (k) len += Math.hypot(x - px, y - py);
      spTable.push([len, (t * 180) / Math.PI]);
      d += (k ? ' L ' : 'M ') + x.toFixed(2) + ' ' + y.toFixed(2);
      px = x; py = y;
    }
    spPath.setAttribute('d', d);
  }
  const angleAt = (s) => { // degrees round from the top for a length along the spiral
    for (let k = 1; k < spTable.length; k++) if (spTable[k][0] >= s) { const [l0, a0] = spTable[k - 1], [l1, a1] = spTable[k]; return a0 + ((s - l0) / Math.max(1e-6, l1 - l0)) * (a1 - a0); }
    return spTable.length ? spTable[spTable.length - 1][1] : 0;
  };
  function fillSpiral(words, size, idle = false) {
    spTP.textContent = '';
    ringSpans = [];
    spText.setAttribute('font-size', size.toFixed(2));
    spText.setAttribute('class', 'kk-say' + (idle ? ' idle' : ''));
    Object.assign(spText.style, { fontFamily: ringFont[0], fontWeight: ringFont[1], fontStyle: ringFont[2] });
    words.forEach((w, k) => {
      const t = document.createElementNS(NS, 'tspan');
      t.textContent = w + (k < words.length - 1 ? ' ' : '');
      t.dataset.i = k;
      spTP.appendChild(t); ringSpans.push(t);
    });
    trimSpiral();
  }
  // text that runs past the end of its path is dropped by the browser (a missing last word): measure what was set and shrink to fit
  function trimSpiral() {
    const L = spPath.getTotalLength?.() || 0;
    if (!L || !spTP.textContent) return;
    for (let k = 0; k < 8; k++) {
      let w = 0; try { w = spText.getComputedTextLength(); } catch {}
      if (!w || w <= L * 0.98) break;
      spText.setAttribute('font-size', (parseFloat(spText.getAttribute('font-size')) * Math.max(0.6, (L * 0.96) / w)).toFixed(2));
    }
  }
  // ---- the groove: one spiral per side of the record, the lines following on from each other along it ----
  // A line starts where the last one ended, so the record just keeps turning; only when the groove runs out
  // (or the record comes back into shot) does a fresh one start at the outer edge.
  let allSpans = [], lineAt = 0, grooveOn = false, grooveSize = 5;
  const baseSize = () => (root.clientHeight > root.clientWidth * 1.2 ? 6.2 : 5.2);
  function grooveTurns(size) { SR0 = 48 - size * 0.82; const pitch = size * 1.32; return { pitch, th: ((SR0 - SR1 - size * 0.5) * 2 * Math.PI) / pitch }; }
  const usedLen = () => { try { return spTP.textContent ? spText.getComputedTextLength() : 0; } catch { return 0; } };
  function startGroove(l) {
    // the side that's full fades away as the new groove starts (a copy of it, with its own path, holding still in the record)
    if (spTP.textContent && !reduce.matches) {
      const gh = ring.cloneNode(true), id = 'hf-sp-' + Math.random().toString(36).slice(2, 7);
      gh.querySelector('path')?.setAttribute('id', id);
      gh.querySelector('textPath')?.setAttribute('href', '#' + id);
      ringHost.appendChild(gh);
      gh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished.then(() => gh.remove(), () => gh.remove());
    }
    pickRingFont(l);
    let size = baseSize();
    // a line too long for a whole side at this size gets a smaller face (rare: a very long line on a phone)
    for (; size > 3.4; size -= 0.2) { const g = grooveTurns(size); drawSpiral(g.th, g.pitch); if (textW(l.text, size) * 1.05 < (spPath.getTotalLength?.() || 0) * 0.95) break; }
    grooveSize = size;
    spTP.textContent = ''; allSpans = []; ringSpans = []; grooveOn = true;
    spText.setAttribute('font-size', size.toFixed(2));
    spText.setAttribute('class', 'kk-say');
    Object.assign(spText.style, { fontFamily: ringFont[0], fontWeight: ringFont[1], fontStyle: ringFont[2] });
    // laid into the record so the start of the groove sits just right of the top: the record turns it up, it never jumps
    const off = 34 - recDeg;
    ring.style.transform = `rotate(${off.toFixed(2)}deg)`;
    ringZ = -off;
    spGoal = recDeg;
  }
  // the angle along the groove of the middle of word i of the current line: the record turns that point up to the top
  function wordAngle(i) {
    const g = lineAt + i, sp = allSpans[g];
    if (!sp) return 0;
    let before = 0;
    try { for (let k = 0; k < g; k++) before += allSpans[k].getComputedTextLength(); return angleAt(before + sp.getComputedTextLength() * 0.4); } catch { return 0; }
  }
  const onFonts = () => { if (!dead && grooveOn) trimSpiral(); };
  document.fonts?.addEventListener?.('loadingdone', onFonts);
  let recSpin = false, ringZ = 0;
  ring.style.transformOrigin = '50% 50%';
  function setRing(l) {
    const L = spPath.getTotalLength?.() || 0;
    if (!grooveOn || usedLen() + textW(' ' + l.text, grooveSize) * 1.06 > L * 0.97) startGroove(l);
    // what was sung before stays in the groove, dimmer, behind the line now playing
    allSpans.forEach((t) => t.setAttribute('class', 'old'));
    lineAt = allSpans.length;
    ringSpans = [];
    l.words.forEach((w, k) => {
      const t = document.createElementNS(NS, 'tspan');
      t.textContent = (k === 0 && lineAt ? '  ' : '') + w + (k < l.words.length - 1 ? ' ' : '');
      t.dataset.i = k;
      spTP.appendChild(t); ringSpans.push(t); allSpans.push(t);
    });
    trimSpiral();
    recSpin = false;
    spGoal = Math.min(recDeg, ringZ - wordAngle(0));
    if (!l.wordTimes?.length) { ringSpans.forEach((t) => t.setAttribute('class', 'on')); spGoal = Math.min(spGoal, ringZ - wordAngle(l.words.length - 1)); }
  }
  const ringWord = (i) => {
    for (const t of ringSpans) { const k = +t.dataset.i; t.setAttribute('class', k < i ? 'on' : k === i ? 'now' : ''); }
    spGoal = Math.min(spGoal, ringZ - wordAngle(i)); // only ever onward: the record never turns back
  };
  function idleRing() {
    ringSpans = []; allSpans = []; grooveOn = false;
    ringFont = RING_FONTS[0]; recSpin = true; ringV = RS; // between lines the title goes round with the record
    const title = `♪  ${(ctx.track?.name || 'Hi-Fi').toUpperCase()}  ♪  ${(ctx.track?.artists || '').toUpperCase()}  ♪`;
    SR0 = 44.5; drawSpiral(Math.PI * 2 * 0.97, 1);
    fillSpiral([title], Math.min(4.2, (spPath.getTotalLength?.() || 280) / Math.max(1, textW(title, 1)) * 0.92), true);
  }


  // ---- receiver ----
  function setVfd(l) {
    const to = Math.round((88.1 + Math.random() * 19.8) * 10) / 10, from = freq;
    freq = to;
    fqS.textContent = pick(songPlaces(ctx, [songBits(ctx).first.toUpperCase() + ' FM'], 'station').slice(0, 6));
    const t1 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t1) / 700); fqN.textContent = `FM ${(from + (to - from) * (1 - (1 - k) ** 3)).toFixed(1)}`; if (k < 1 && !dead) requestAnimationFrame(step); };
    step();
    dt.classList.remove('idle');
    const [VW, VH] = view();
    // each visit a different set: words to the left, or centred on the glass
    if (!stayed) rx.classList.toggle('mid', vfdVisit++ % 2 === 1);
    lyrNow = lyric(dt, l, { family: F, weight: 500, lineHeight: 1.1, mix: false, entrance: 'blur', fill: 0.94, cap: Math.min(VW, VH) * 0.17, maxSize: 170, gap: 0.3 });
  }
  function idleVfd() {
    lyrNow = null;
    dt.classList.add('idle');
    lyric(dt, { text: (ctx.track?.name || 'HI-FI').toUpperCase(), words: [] }, { family: F, weight: 600, mix: false, hero: false, entrance: false, timed: false, fill: 0.7, cap: 60, maxSize: 60 });
  }

  // ---- sleeve ----
  function setSleeve(l) {
    // the look changes with the song's sections (verse → chorus), not every line
    const sec = !!l.isChorus;
    if (sleeveSection !== null && sec !== sleeveSection) sleeveNo = (sleeveNo + 1) % SLEEVES.length;
    sleeveSection = sec;
    const old = jacket;
    const [bg, ink, fam, wt, up, st] = SLEEVES[sleeveNo];
    jacket = el('div', 'jk' + (bg === 'var(--ac)' ? ' acc' : '') + (/^#[ef]/.test(bg) ? ' light' : ''), sleeve);
    Object.assign(jacket.style, { background: bg, color: ink });
    const t = el('div', 't', jacket);
    t.style.fontStyle = st;
    const ft = el('div', 'ft', jacket);
    el('span', null, ft, `${ctx.track?.artists || ''}`.slice(0, 26));
    const s = el('s', null, ft);
    if (cover) s.style.backgroundImage = `url("${cover}")`;
    lyrNow = lyric(t, l, { family: fam, weight: wt, upper: up, lineHeight: fam.includes('Anton') ? 1.02 : 1.06, mix: false, entrance: 'rise', fill: 1, cap: 120, maxSize: 120, gap: 0.24 });
    if (old !== jacket) old.remove();
  }

  // ---- cover ----
  function setArt(l) {
    const [VW, VH] = view();
    // a liner-note voice that changes with the song's sections: serif, grotesk, a sharp italic
    const LINER = [["'Instrument Serif', serif", 400, 'italic', false], ["'Space Grotesk', sans-serif", 700, 'normal', false], ["'Bodoni Moda', serif", 700, 'italic', false], ["'Inter', sans-serif", 800, 'normal', false]];
    const h = [...(ctx.track?.name || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
    const [fam, wt, st, up] = LINER[(h + (l.isChorus ? 1 : 0)) % LINER.length];
    artT.style.fontStyle = st;
    // the cover swaps sides on each visit, so coming back to it never looks the same
    if (!stayed) sArt.classList.toggle('flip', artVisit++ % 2 === 1);
    lyrNow = lyric(artT, l, { family: fam, weight: wt, upper: up, lineHeight: 1.04, mix: false, entrance: 'rise', fill: 0.98, cap: Math.min(VW, VH) * 0.15, maxSize: 150, gap: 0.24 });
    if (!reduce.matches) artSq.animate([{ transform: 'rotate(-1.2deg) scale(.97)' }, { transform: 'rotate(0deg) scale(1)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (!reduce.matches) artIm.animate([{ transform: 'scale(1.02)' }, { transform: 'scale(1.1)' }], { duration: Math.max(2500, l.duration + 1500), easing: 'linear', fill: 'forwards' });
  }

  // ---- which piece gets the line ----
  function choose(l) {
    const n = l.words.length;
    // the first line after the title card lands on the record already showing, not a cut a second after arriving
    if (where === 'ring' && !lastWhere && performance.now() - idleAt < 4000 && ringFits(l.text)) return 'ring';
    // a piece holds its run of lines; a new section, or a line it can't fit, cuts early
    const fitsNew = (w) => w === 'knob' ? n <= 10 : w === 'edge' ? !!cover && n <= 12 : w === 'arm' ? n <= 9 && l.text.length <= 52 : true;
    // still pieces (the knob, the tonearm) hold two lines at most: a third on an object that doesn't move looks stuck
    const holds = (w) => w === 'ring' ? ringFits(l.text) : w === 'vfd' ? n <= 9 : w === 'art' ? !!cover && stayed < 1 : w === 'sleeve' ? stayed < 1
      : (w === 'knob' || w === 'arm') ? stayed < 1 && fitsNew(w) : fitsNew(w);
    if (lastWhere && !l.reprise && !(l.text === prevText && stayed >= 1) && stayed + 1 < runLen && !!l.isChorus === !!prevChorus && holds(lastWhere)) return lastWhere; // a held line's second shot always cuts
    let opts;
    // the phone is the richest piece (texts, notifications, the home screen, a map walk): it gets the most lines;
    // the sleeve is a plain card, so it comes round rarely
    if (l.isChorus) opts = ['art', 'ring', 'knob', 'edge', 'vfd'];
    else if (n <= 5) opts = ['knob', 'phone', 'vfd', 'arm'];
    else if (TALK.test(l.text)) opts = ['phone', 'phone', 'phone', 'edge'];
    else opts = ['phone', 'phone', 'arm', 'edge', 'vfd', 'ring', 'sleeve'];
    const ok = (w) => w !== lastWhere && (w !== 'ring' || ringFits(l.text)) && (w !== 'art' || cover) && fitsNew(w)
      && (w !== 'sleeve' || performance.now() - used.sleeve > 40000);
    opts = opts.filter(ok);
    if (!opts.length) opts = Object.keys(SETS).filter(ok);
    // the one away longest wins a tie, so every piece gets its turn
    const best = Math.min(...opts.map((w) => used[w]));
    return chance(0.6) ? opts.find((w) => used[w] === best) : pick(opts);
  }

  function onLine(l) {
    line = l; lyrNow = null;
    if (l.isGap || !l.text.trim()) {
      // between lines: the record spins on; on a groove already playing the words stay, otherwise the title goes round
      if (where === 'ring' && grooveOn) { recSpin = true; ringV = 14; lastWhere = null; stayed = 0; return; }
      idleRing(); cut('ring'); where = 'ring'; lastWhere = null; stayed = 0;
      return;
    }
    const w = choose(l);
    if (w === lastWhere) stayed++;
    else { stayed = 0; runI = (runI + 1) % RUNS.length; runLen = RUNS[runI]; }
    if (w === 'ring') setRing(l);
    else if (w === 'knob') setKnob(l);
    else if (w === 'edge') setEdge(l);
    else if (w === 'arm') setArm(l);
    else if (w === 'vfd') setVfd(l);
    else if (w === 'sleeve') setSleeve(l);
    else if (w === 'art') setArt(l);
    else {
      // the phone keeps one screen for its whole run: the map walk or the chat, not a flip every line
      if (!stayed) phoneMap = !TALK.test(l.text) && chance(0.6);
      if (!(phoneMap && showMap(l))) { hideMap(); C('onLine', l); }
    }
    cut(w);
    where = lastWhere = w;
    prevText = l.text; prevDur = l.duration || 9999; prevChorus = !!l.isChorus;
  }

  setAccent();
  setCover(ctx.track?.artUrl);
  fit();
  idleVfd();
  let idleAt = performance.now();
  idleRing(); cut('ring'); where = 'ring';

  const ro = new ResizeObserver(fit);
  ro.observe(root);

  return {
    lead: CUT, // ms early to get each line: the cut lands as the line starts
    onTrack(track) {
      setAccent();
      setCover(track?.artUrl);
      C('onTrack', track);
      // already on the title card (a scene just opened): refresh it in place rather than cutting to it again
      const fresh = where === 'ring' && !lastWhere;
      lastWhere = null; stayed = 0; prevText = ''; sleeveSection = null;
      idleRing(); if (!fresh) cut('ring'); where = 'ring'; idleAt = performance.now();
    },
    onLine,
    onWord(wd) {
      const { index } = wd;
      if (where === 'ring' && ringSpans.length) ringWord(index);
      else if ((where === 'knob' || where === 'edge' || where === 'arm') && pathSpans.length) pathWord(index);
      else if (where === 'phone' && !mapOn) C('onWord', wd);
      else lyrNow?.light(index);
    },
    onBeat(b) {
      C('onBeat', b);
      // the volume knob turns with the beat: a notch a beat, sweeping up and back
      beatN++;
      const k = (beatN % 32) / 16;
      knobDeg = -120 + (k <= 1 ? k : 2 - k) * 240;
      if (where === 'vfd') knob.style.transform = `rotate(${knobDeg.toFixed(0)}deg)`;
      if (where === 'knob') kFace.style.transform = `rotate(${knobDeg.toFixed(0)}deg)`;
      kick = 1;
      if (reduce.matches) return;
      if (where === 'vfd') dt.animate([{ filter: 'brightness(1.35)' }, { filter: 'brightness(1)' }], { duration: 240, easing: 'ease-out' });
    },
    onPause(p) { paused = p; playing = !p; root.classList.toggle('playing', playing); C('onPause', p); },
    onReset() { line = null; C('onReset'); idleRing(); cut('ring'); where = 'ring'; lastWhere = null; },
    onTick(tk) {
      const { dt: d, beat } = tk;
      C('onTick', tk);
      if (!playing && !paused) { playing = true; root.classList.add('playing'); }
      t0 += d;
      if (reduce.matches) return;
      if (where === 'phone' && mapOn) drawMap(d);
      if (where === 'ring') {
        // the words are pressed into the record: it turns at an easy pace between lines, and on a line it eases each sung word up to the top
        if (recSpin) { recDeg -= d * ringV; ringZ -= d * ringV; }
        else { recDeg += (spGoal - recDeg) * Math.min(1, d * 3.2); spGoal -= d * 2.5; ringZ -= d * 2.5; }
        rec.style.transform = `rotate(${recDeg.toFixed(2)}deg)`;
      }
      if (where === 'vfd') {
        const e = playing ? Math.min(1, (beat?.energy ?? 0.5) * (0.65 + 0.55 * kick)) : 0;
        kick = Math.max(0, kick - d * 4);
        for (let k = 0; k < bars.length; k++) {
          const v = Math.max(0.06, Math.min(1, e * (0.3 + 0.7 * Math.abs(Math.sin(t0 * 3.1 + k * 0.7) * Math.cos(t0 * 1.7 + k * 0.31))) * (1.1 - Math.abs(k - 16) / 28)));
          bars[k].style.transform = `scaleY(${v.toFixed(2)})`;
        }
      }
    },
    destroy() { dead = true; ro.disconnect(); document.fonts?.removeEventListener?.('loadingdone', onFonts); C('destroy'); },
  };
}
