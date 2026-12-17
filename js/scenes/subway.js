// Night Train: the last train home. It starts on the platform: across the
// tracks the tiled wall carries the station name, and hanging over the edge
// the old split-flap departures board clatters each line in, every flap
// falling through the alphabet before it lands, earlier lines dropping into
// the timetable rows below. Then the train pulls in behind the board, and we
// step aboard: up over the doors the amber LED sign spells out each line,
// straps sway, the city streams by in the window, and some lines show up as
// a reflection in the dark glass instead. Every few stops we get off again
// onto a new platform and watch the train pull away. Chorus = the board goes
// amber, the car lights flicker and the train picks up speed; gaps = a
// tunnel, or DELAYED on the board. Along the way: the ticket machine on the
// platform (every destination a word, tapped as it's sung, the ticket
// printing out), the route map lighting up stop by stop, a passenger's phone
// and newspaper, a tag sprayed on the carriage, the station announcement in
// captions, and a different city out of the window at every stop.
import { el, css, anim, rand, randi, pick, chance, sequencer, canvas, fontReady, room, lyric, useFonts, clamp, tornPath, cutPath, tape } from './lib.js';
import { artCycler, artFrame } from './art.js';

const FAM = "'VT323', ui-monospace, monospace";
const GLASS = "'Inter Tight', system-ui, sans-serif";
const ENAMEL = "'Overpass', system-ui, sans-serif";
const STOPS = ['Kopitiam Square', 'Old Market', 'Harbour Road', 'Lantern St', 'Riverside', 'Clock Tower', 'Night Bazaar', 'Hill Park', 'Fountain Gate', 'Uncle’s Corner', 'Bay Front', 'Last Stop'];
const carTag = `KOPI LINE · CAR ${2 + Math.floor(Math.random() * 7)}`;
const ADS = [['Kopi O', 'kosong, always'], ['Night Owl FM', 'all hits, no sleep'], ['Lost & Found', 'level 2, desk 9'], ['Mind the gap', 'between us'], ['Teh tarik', 'pulled fresh']];
const DOTS = 'radial-gradient(circle, #000 58%, transparent 62%) 0 0 / var(--dot) var(--dot)';
const COATS = ['#2a3d66', '#7a3b2a', '#3d5a3a', '#e0242e', '#14a3a0', '#c9a24a', '#4a2f4f', '#f3efe6'];
const SKINS = ['#c48a63', '#8a5a3c', '#e2b48f', '#5e3b28', '#d9a27a'];
const LINES = ['#e2372b', '#1f8a4c', '#f2a900', '#2a64c8', '#8c3fb0'];
const FLAP = "'Oswald', 'Archivo Black', sans-serif";
const MONO = "'DM Mono', ui-monospace, monospace";
const CHARS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,!?\'-&';
const REMARKS = ['ON TIME', 'BOARDING', 'DEPARTED', 'DELAYED', 'LAST CALL'];
const SANS = "'Space Grotesk', 'Overpass', system-ui, sans-serif";
const MARKER = "'Permanent Marker', cursive";
const SERIF = "'Playfair Display', Georgia, serif";
const CHALK = "'Caveat', 'Permanent Marker', cursive";
const LEDS = [['#ffa53a', '#ff7a00'], ['#7dff8a', '#21c23a'], ['#ff5a4a', '#e0141c'], ['#e8f4ff', '#8fc7ff'], ['#ffd84a', '#f2a900']];
const SPRAY = ['#ff3d7f', '#2ee6a8', '#ffd23f', '#58b6ff', '#ff7a2e', '#c77dff'];
const CONTACTS = ['mum', 'him', 'Lou', 'work (ignore)', 'Mei', 'little sis', 'the group chat'];
// a different city out of the window at each stop
const CITIES = [
  { sky: '#070a14', blk: '20,26,44', win: '255,210,140', hMin: 0.25, hMax: 0.75, lights: ['#ffd28a', '#ffefc2', '#9fd3ff', '#ff9a6b', '#fff'] },
  { sky: '#120616', blk: '34,14,40', win: '255,90,190', hMin: 0.35, hMax: 0.9, lights: ['#ff4fb0', '#7af0ff', '#ff9ae0', '#b18cff', '#fff'] },
  { sky: '#06131a', blk: '10,30,34', win: '140,240,220', hMin: 0.08, hMax: 0.3, lights: ['#8ff7e0', '#ffe9a8', '#5fd0ff', '#fff'] },
  { sky: '#160d06', blk: '42,26,14', win: '255,170,90', hMin: 0.15, hMax: 0.45, lights: ['#ffb35c', '#ffd8a0', '#ff7b3a', '#fff3d6'] },
  { sky: '#04081a', blk: '14,22,52', win: '170,200,255', hMin: 0.45, hMax: 0.95, lights: ['#a9c6ff', '#ffffff', '#ffd28a', '#7fb0ff'] },
];
const TILES = [['#bdb6a3', '#a39b86'], ['#9fb7b0', '#7f9a92'], ['#c9a58e', '#a9846d'], ['#a8a9c4', '#8586a6'], ['#c7c09a', '#a8a07a']];
const TRAIN = '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r=".6"/><circle cx="15" cy="14" r=".6"/></svg>';

css('subway', `
.sc-subway .car { position: absolute; inset: -3%; display: grid; grid-template-rows: 46% 1fr; transition: filter .12s; transform-origin: 50% 120%; will-change: transform; }
.sc-subway .ceil { position: relative; display: grid; grid-template-columns: 1fr minmax(0, 3.4fr) 1fr; gap: 2.2%; align-items: end; padding: 0 5% 2.5%;
  background: linear-gradient(#eef0eb, #c9cdc6 70%, #a9aea6); box-shadow: inset 0 -6px 14px rgba(0,0,0,.25); }
.sc-subway .ceil::before { content: ''; position: absolute; left: 8%; right: 8%; top: 6%; height: 7%; border-radius: 99px; background: linear-gradient(#fff, #f3f1e3); box-shadow: 0 0 30px rgba(255,250,220,.8); transition: opacity .08s; }
.sc-subway .car.flick .ceil::before { opacity: .2; }
.sc-subway .map { position: absolute; left: 6%; right: 6%; top: 18%; height: 7%; display: flex; align-items: center; }
.sc-subway .map::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 22%; translate: 0 -50%; border-radius: 99px; background: var(--line); }
.sc-subway .map i { position: relative; flex: 1; display: grid; place-items: center; }
.sc-subway .map i::before { content: ''; width: calc(var(--u) * 1.5); aspect-ratio: 1; border-radius: 50%; background: #fff; box-shadow: 0 0 0 calc(var(--u) * .35) var(--line); }
.sc-subway .map i.here::before { background: #ffd23f; box-shadow: 0 0 0 calc(var(--u) * .35) var(--line), 0 0 calc(var(--u) * 1.4) #ffd23f; animation: kk-sub-here 1s steps(2) infinite; }
@keyframes kk-sub-here { 50% { background: #fff; } }
.sc-subway .map i.gone::before { background: #b9bdb6; }
.sc-subway .ad { position: relative; height: 62%; border-radius: calc(var(--u) * .5); overflow: hidden; background: #222; box-shadow: inset 0 0 0 calc(var(--u) * .5) #8d928b, 0 calc(var(--u) * .6) calc(var(--u) * 1.4) rgba(0,0,0,.3); }
.sc-subway .ad .pic { position: absolute; inset: 0; overflow: hidden; }
.sc-subway .ad b { position: absolute; left: 8%; right: 8%; bottom: 9%; z-index: 2; font: 800 calc(var(--u) * 2.2) / 1 ${ENAMEL}; color: #fff; text-shadow: 0 1px 4px rgba(0,0,0,.6); text-transform: uppercase; letter-spacing: .02em; }
.sc-subway .ad small { display: block; margin-top: .3em; font: 500 calc(var(--u) * 1.3) / 1.1 ${GLASS}; text-transform: none; letter-spacing: 0; opacity: .9; }
.sc-subway .ad::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(transparent 45%, rgba(0,0,0,.7)), linear-gradient(115deg, rgba(255,255,255,.18), transparent 40%); }
.sc-subway .sign { position: relative; height: 72%; padding: 1.4% 2.2%; border-radius: calc(var(--u) * 1.2);
  background: linear-gradient(#5d6166, #3a3d42); box-shadow: inset 0 2px 0 rgba(255,255,255,.35), 0 calc(var(--u) * 1.2) calc(var(--u) * 2.4) rgba(0,0,0,.4); }
.sc-subway .matrix { position: relative; height: 100%; border-radius: calc(var(--u) * .6); background: #0c0705; box-shadow: inset 0 0 calc(var(--u) * 3) #000; overflow: hidden;
  display: grid; grid-template-rows: auto 1fr; --dot: max(3px, calc(var(--u) * .62)); }
.sc-subway .matrix::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,140,40,.07) 40%, transparent 46%) 0 0 / var(--dot) var(--dot); pointer-events: none; }
.sc-subway .top { position: relative; display: flex; justify-content: space-between; padding: .6% 2% 0; font: 400 calc(var(--u) * 3.4) / 1 ${FAM}; color: #ff9b2e; text-shadow: 0 0 .2em #ff7a00;
  -webkit-mask: ${DOTS}; mask: ${DOTS}; white-space: nowrap; overflow: hidden; }
.sc-subway .top b { font-weight: 400; color: #ffd28a; }
.sc-subway .txt { position: relative; padding: 0 4%; color: var(--led, #ffa53a); text-shadow: 0 0 .08em var(--led2, #ff8a00), 0 0 .3em var(--led3, rgba(255,120,0,.6)); --ghost: .1; text-transform: uppercase;
  -webkit-mask: ${DOTS}; mask: ${DOTS}; }
.sc-subway .txt.chorus { color: #fff1d6; text-shadow: 0 0 .08em #fff, 0 0 .3em rgba(255,200,120,.8); }
.sc-subway .txt.scroll .lw { animation: kk-sub-in .35s steps(4) both; }
@keyframes kk-sub-in { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.sc-subway .lower { position: relative; background: linear-gradient(#babfb7, #8d938b); }
.sc-subway .win { position: absolute; left: 5%; right: 5%; top: 9%; height: 70%; border-radius: calc(var(--u) * 3); overflow: hidden; background: #04050a;
  box-shadow: inset 0 0 0 calc(var(--u) * 1) #50555c, inset 0 0 0 calc(var(--u) * 1.4) #2c2f33, inset 0 0 calc(var(--u) * 8) rgba(0,0,0,.9); }
.sc-subway .ghost { position: absolute; pointer-events: none; }
.sc-subway .win canvas { position: absolute; inset: 0; width: 100%; height: 100%; will-change: transform; }
.sc-subway .win::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.1), transparent 30%, transparent 70%, rgba(255,255,255,.05)); pointer-events: none; }
.sc-subway .mullion { position: absolute; top: 0; bottom: 0; left: 50%; width: calc(var(--u) * 1.4); translate: -50% 0; background: linear-gradient(90deg, #2c2f33, #5b6067, #2c2f33); z-index: 3; }
.sc-subway .refl { position: absolute; inset: 8% 6%; z-index: 2; color: rgba(235,240,255,.82); --ghost: .0; --gblur: 6px; text-shadow: 0 0 .3em rgba(160,190,255,.4); mix-blend-mode: screen; }
.sc-subway .refl .lw { transition: opacity .5s ease-out, filter .6s ease-out; }
.sc-subway .fog { position: absolute; inset: 0; z-index: 2; opacity: 0; transition: opacity 1.2s ease; pointer-events: none; overflow: hidden;
  background: radial-gradient(circle at 18% 30%, rgba(255,255,255,.5) 0 .25vmin, transparent .35vmin) 0 0 / 7vmin 6vmin,
    radial-gradient(circle at 70% 60%, rgba(255,255,255,.4) 0 .18vmin, transparent .3vmin) 0 0 / 5vmin 4.5vmin,
    linear-gradient(170deg, rgba(214,222,232,.66), rgba(186,196,210,.58) 60%, rgba(160,170,186,.7)); }
.sc-subway .fog::after { content: ''; position: absolute; left: 0; right: 0; top: -100%; height: 200%;
  background: repeating-linear-gradient(97deg, transparent 0 2.6vmin, rgba(255,255,255,.55) 2.6vmin 2.75vmin, transparent 2.75vmin 6.1vmin) 0 0 / 100% 23vmin;
  animation: kk-sub-rain 1.1s linear infinite; opacity: .35; }
@keyframes kk-sub-rain { to { transform: translateY(50%); } }
.sc-subway .win.fogged .fog { opacity: 1; }
.sc-subway .win.fogged .refl { mix-blend-mode: normal; color: rgba(12,16,26,.9) !important; text-shadow: 0 0 .06em rgba(12,16,26,.55), 0 0 .3em rgba(12,16,26,.25); transform: none !important; }
.sc-subway .win.fogged .refl .lw { position: relative; transition: clip-path .42s cubic-bezier(.4,0,.2,1), opacity .1s; clip-path: inset(-20% -5% -40% -5%); }
.sc-subway .win.fogged .refl .lw.wait { opacity: 1; filter: none; clip-path: inset(-20% 105% -40% -5%); }
.sc-subway .win.fogged .refl .lw:nth-child(3n+1):not(.wait)::after { content: ''; position: absolute; left: 45%; top: 82%; width: .07em; height: 0; border-radius: 0 0 .05em .05em; background: rgba(12,16,26,.55); animation: kk-sub-drip 2.6s .5s ease-in forwards; }
@keyframes kk-sub-drip { to { height: .8em; opacity: .5; } }

.sc-subway .station { position: absolute; inset: 0; z-index: 1; opacity: 0;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 1px, transparent 1px 7%), repeating-linear-gradient(rgba(0,0,0,.18) 0 1px, transparent 1px 12%), linear-gradient(#e9e4d6, #cfc8b6 70%, #6b6458 70.5%, #3a352d); }
.sc-subway .station .band { position: absolute; left: 0; right: 0; top: 18%; height: 7%; background: var(--line); }
.sc-subway .station .name { position: absolute; top: 32%; padding: .25em .6em; background: #f7f5ee; color: #1a1a1a; border-radius: .2em; white-space: nowrap;
  font: 800 calc(var(--u) * 4.6) / 1 ${ENAMEL}; box-shadow: inset 0 0 0 .14em var(--line), 0 .1em .3em rgba(0,0,0,.35); }
.sc-subway .station .name::before { content: ''; display: inline-block; width: .7em; height: .7em; margin-right: .35em; border-radius: 50%; border: .14em solid var(--line); vertical-align: -.02em; }
.sc-subway .pole { position: absolute; top: 0; bottom: -10%; width: calc(var(--u) * 1.6); border-radius: 99px; background: linear-gradient(90deg, #8a8f95, #f4f6f7 40%, #9aa0a6); box-shadow: calc(var(--u) * .6) 0 calc(var(--u) * 1.2) rgba(0,0,0,.35); z-index: 3; }
.sc-subway .seat { position: absolute; bottom: 0; left: 0; right: 0; height: 16%; background: linear-gradient(#2f5f9e, #1d3e6c); box-shadow: inset 0 3px 0 rgba(255,255,255,.2); }
.sc-subway .seat::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, rgba(255,255,255,.08) 1px, transparent 1.5px) 0 0 / 7px 7px; }
.sc-subway .rail { position: absolute; left: -3%; right: -3%; top: 44%; height: calc(var(--u) * 1.1); z-index: 4; background: linear-gradient(#f4f6f7, #8a8f95); box-shadow: 0 calc(var(--u) * .5) calc(var(--u) * 1) rgba(0,0,0,.3); }
.sc-subway .strap { position: absolute; top: 44%; width: calc(var(--u) * 5); z-index: 4; transform-origin: 50% 0; will-change: transform; }
.sc-subway .strap::before { content: ''; display: block; margin: 0 auto; width: 34%; height: calc(var(--u) * 5); background: linear-gradient(90deg, #2a2a2a, #4a4a4a, #2a2a2a); border-radius: 0 0 calc(var(--u) * .4) calc(var(--u) * .4); }
.sc-subway .strap::after { content: ''; display: block; width: 100%; aspect-ratio: 1.1; margin-top: calc(var(--u) * -.6); border-radius: 46% 46% 50% 50%; border: calc(var(--u) * 1.1) solid #f2f2ee; box-sizing: border-box; box-shadow: 0 calc(var(--u) * .8) calc(var(--u) * 1.2) rgba(0,0,0,.35), inset 0 0 0 1px rgba(0,0,0,.15); }
.sc-subway.tall .ceil { grid-template-columns: minmax(0, 1fr); padding: 0 4% 3%; }
.sc-subway.tall .ad { display: none; }

/* ---- the platform view */
.sc-subway .car, .sc-subway .pv { transition: opacity .55s ease, transform .9s cubic-bezier(.22,1,.36,1), filter .55s; }
.sc-subway .car.off { opacity: 0; transform: scale(1.12); pointer-events: none; }
.sc-subway .pv { position: absolute; inset: 0; overflow: hidden; background: #0d0b0a; z-index: 2; }
.sc-subway .pv.off { opacity: 0; transform: scale(.94); filter: blur(6px); pointer-events: none; }
.sc-subway .pv .wall { position: absolute; left: 0; right: 0; top: 0; height: 74%;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.2) 0 1px, transparent 1px 5%), repeating-linear-gradient(rgba(0,0,0,.2) 0 1px, transparent 1px 7%), linear-gradient(#bdb6a3, #a39b86); }
.sc-subway .pv .wall::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 60% 70% at 50% 35%, rgba(255,230,180,.18), rgba(10,8,6,.72) 80%); }
.sc-subway .pv .band { position: absolute; left: 0; right: 0; top: 76%; height: 5%; background: var(--line); }
.sc-subway .pv .pname { position: absolute; top: 81%; translate: 0 -50%; padding: .25em .7em; background: #f7f5ee; color: #1a1a1a; border-radius: .2em; white-space: nowrap; z-index: 1;
  font: 800 calc(var(--u) * 3.6) / 1 'Overpass', system-ui, sans-serif; box-shadow: inset 0 0 0 .14em var(--line), 0 .1em .3em rgba(0,0,0,.35); }
.sc-subway .pv .pname::before { content: ''; display: inline-block; width: .7em; height: .7em; margin-right: .35em; border-radius: 50%; border: .14em solid var(--line); vertical-align: -.02em; }
.sc-subway .pv .lights { position: absolute; left: 0; right: 0; top: 2%; height: 2.2%; background: repeating-linear-gradient(90deg, #fff6dc 0 14%, transparent 14% 25%); filter: drop-shadow(0 0 12px rgba(255,240,200,.9)); opacity: .85; }
.sc-subway .pv .pit { position: absolute; left: 0; right: 0; top: 74%; bottom: 18%; background: linear-gradient(#0c0a08, #1b1612);
  box-shadow: inset 0 calc(var(--u) * 1.5) calc(var(--u) * 2) rgba(0,0,0,.8); }
.sc-subway .pv .pit::before, .sc-subway .pv .pit::after { content: ''; position: absolute; left: 0; right: 0; height: 7%; background: linear-gradient(#9ba0a5, #4b4f53); }
.sc-subway .pv .pit::before { top: 34%; } .sc-subway .pv .pit::after { top: 70%; }
.sc-subway .pv .edge { position: absolute; left: 0; right: 0; bottom: 0; height: 18%; z-index: 4; background: linear-gradient(#5d5850, #2b2723); }
.sc-subway .pv .edge::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 12%; background: repeating-linear-gradient(90deg, #f2c400 0 3%, #d9ae00 3% 3.4%); box-shadow: 0 2px 6px rgba(0,0,0,.6); }
.sc-subway .pv .trn { position: absolute; left: 0; top: 16%; height: 66%; width: 260%; z-index: 3; transform: translateX(110%); will-change: transform;
  border-radius: calc(var(--u) * 3) calc(var(--u) * 3) calc(var(--u) * 1) calc(var(--u) * 1);
  background: linear-gradient(transparent 70%, var(--line) 70% 77%, transparent 77%), repeating-linear-gradient(90deg, transparent 0 1.3%, rgba(10,12,18,.95) 1.3% 7.5%, transparent 7.5% 9%, #5b6168 9% 9.25%, transparent 9.25% 12.5%) 0 18% / 100% 40% no-repeat,
    linear-gradient(#e6e9ec, #b8bec4 55%, #8c9298); box-shadow: inset 0 calc(var(--u) * .5) 0 rgba(255,255,255,.6), 0 0 calc(var(--u) * 5) rgba(0,0,0,.6); }
.sc-subway .pv .trn::after { content: ''; position: absolute; inset: 18% 0 42%; background: repeating-linear-gradient(90deg, transparent 0 1.3%, rgba(255,226,170,.22) 1.3% 7.5%, transparent 7.5% 12.5%); }
.sc-subway .pv .rig { position: absolute; left: 50%; top: var(--btop, 6%); translate: -50% 0; z-index: 5; }
.sc-subway .pv .rod { position: absolute; bottom: 100%; width: calc(var(--cell) * .14); height: 60vh; background: linear-gradient(90deg, #1b1a1b, #3a383a, #1b1a1b); }
.sc-subway .pv .board { position: relative; padding: calc(var(--cell) * .45) calc(var(--cell) * .5) calc(var(--cell) * .5); background: linear-gradient(#1d1f23, #131418); border-radius: calc(var(--cell) * .12);
  box-shadow: 0 0 0 calc(var(--cell) * .1) #2e3238, 0 0 0 calc(var(--cell) * .14) #0b0c0e, 0 calc(var(--cell) * .6) calc(var(--cell) * 1.4) rgba(0,0,0,.75); }
.sc-subway .pv .board::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(170deg, rgba(255,255,255,.05), transparent 35%); pointer-events: none; }
.sc-subway .pv .head { display: grid; grid-template-columns: auto 1fr auto; gap: calc(var(--cell) * .4); align-items: center; margin: 0 .1em calc(var(--cell) * .3); color: #f4c542; font: 600 calc(var(--cell) * .42) ${FLAP}; letter-spacing: .14em; }
.sc-subway .pv .head svg { width: calc(var(--cell) * .55); height: calc(var(--cell) * .55); fill: none; stroke: #f4c542; stroke-width: 2; }
.sc-subway .pv .head .clk { font: 500 calc(var(--cell) * .42) ${MONO}; color: #f2f2f0; letter-spacing: .05em; }
.sc-subway .pv .grid { display: grid; grid-template-columns: repeat(var(--cols), var(--cell)); gap: calc(var(--cell) * .08); }
.sc-subway .pv .cell { position: relative; height: calc(var(--cell) * 1.36); border-radius: calc(var(--cell) * .08); overflow: hidden; perspective: calc(var(--cell) * 6);
  background: linear-gradient(#26282d 0 49%, #1f2125 51%); color: #6f737b; font: 500 calc(var(--cell) * 1.02)/calc(var(--cell) * 1.36) ${FLAP}; text-align: center; transition: color .2s; box-shadow: inset 0 1px 0 rgba(255,255,255,.06), 0 1px 1px rgba(0,0,0,.6); }
.sc-subway .pv .cell.sung { color: #f6f5ef; }
.sc-subway .pv .amber .cell.sung { color: #ffb21e; text-shadow: 0 0 .25em rgba(255,170,30,.35); }
.sc-subway .pv .cell::after { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background: #0b0c0e; z-index: 3; }
.sc-subway .pv .half { position: absolute; left: 0; right: 0; height: 50%; overflow: hidden; backface-visibility: hidden; z-index: 2; color: inherit; }
.sc-subway .pv .half span { position: absolute; left: 0; right: 0; height: 200%; }
.sc-subway .pv .half.t { top: 0; background: #26282d; transform-origin: 50% 100%; } .sc-subway .pv .half.t span { top: 0; }
.sc-subway .pv .half.b { bottom: 0; background: #1f2125; transform-origin: 50% 0; } .sc-subway .pv .half.b span { bottom: 0; }
.sc-subway .pv .times { margin-top: calc(var(--cell) * .35); border-top: 1px solid rgba(255,255,255,.08); }
.sc-subway .pv .trow { display: grid; grid-template-columns: 4.5em 1fr 3em 7.5em; gap: .8em; align-items: center; padding: .38em .2em; border-bottom: 1px solid rgba(255,255,255,.05);
  font: 500 calc(var(--cell) * .36) ${MONO}; color: #c9ccd2; letter-spacing: .06em; text-transform: uppercase; white-space: nowrap; }
.sc-subway .pv .trow .dest { overflow: hidden; text-overflow: ellipsis; color: #f2f2f0; }
.sc-subway .pv .trow .plat { text-align: center; background: #26282d; border-radius: .2em; color: #f4c542; }
.sc-subway .pv .trow .rem { text-align: right; color: #8b9099; } .sc-subway .pv .trow .rem.hot { color: #ffb21e; }
.sc-subway .pv .state { display: flex; gap: calc(var(--cell) * .4); align-items: center; margin-top: calc(var(--cell) * .35); color: #8b9099; font: 500 calc(var(--cell) * .34) ${MONO}; letter-spacing: .14em; text-transform: uppercase; }
.sc-subway .pv .lamp { width: calc(var(--cell) * .3); height: calc(var(--cell) * .3); border-radius: 50%; background: #3a2c10; }
.sc-subway .pv .lamp.on { background: #ffb21e; box-shadow: 0 0 calc(var(--cell) * .3) #ffb21e; }
.sc-subway .pv canvas.crowd { position: absolute; inset: 0; z-index: 6; pointer-events: none; will-change: transform; }
.sc-subway.tall .pv .trow { grid-template-columns: 4.5em 1fr 2.4em; } .sc-subway.tall .pv .trow .rem { display: none; }
`);

css('subway-x', `
.sc-subway .car.dim { filter: brightness(.45) saturate(.8) blur(2px); }
.sc-subway .ov { position: absolute; inset: 0; z-index: 3; pointer-events: none; }
.sc-subway .pv .wall { background: repeating-linear-gradient(90deg, rgba(0,0,0,.2) 0 1px, transparent 1px 5%), repeating-linear-gradient(rgba(0,0,0,.2) 0 1px, transparent 1px 7%), linear-gradient(var(--tile, #bdb6a3), var(--tile2, #a39b86)); transition: background .6s; }
.sc-subway .pv .rig, .sc-subway .pv .wall, .sc-subway .pv .trn { transition: filter .5s, opacity .5s; }
.sc-subway .pv.tvmode .rig, .sc-subway .pv.tvmode .wall, .sc-subway .pv.tvmode .trn { filter: brightness(.78); } /* the platform stays in view around the machine */

/* ticket machine */
.sc-subway .tvm { position: absolute; left: 50%; top: 14%; bottom: 22%; width: min(42%, 64vh); translate: -50% 0; z-index: 7; display: flex; flex-direction: column; gap: 2%; padding: 2.2%;
  border-radius: calc(var(--u) * 1.6); background: linear-gradient(#4a5361, #262b33); box-shadow: inset 0 2px 0 rgba(255,255,255,.25), 0 3vmin 6vmin rgba(0,0,0,.6); }
.sc-subway.tall .tvm { width: 80%; top: 14%; bottom: 24%; }
.sc-subway .tvm .brand { display: flex; justify-content: space-between; align-items: center; color: #e8ecf2; font: 700 clamp(11px, calc(var(--u) * 1.8), 20px) ${SANS}; letter-spacing: .08em; text-transform: uppercase; }
.sc-subway .tvm .brand i { width: 1.6em; height: 1.6em; border-radius: 50%; background: var(--line); display: grid; place-items: center; color: #fff; font-style: normal; font-size: .8em; }
.sc-subway .tvm .scr { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 3%; padding: 3.5%; border-radius: calc(var(--u) * .8); background: linear-gradient(#123257, #0a1b31); box-shadow: inset 0 0 calc(var(--u) * 2) #000; }
.sc-subway .tvm .q { color: #9fd0ff; font: 500 clamp(11px, calc(var(--u) * 1.7), 19px) ${SANS}; display: flex; justify-content: space-between; }
.sc-subway .tvm .q b { color: #fff; }
.sc-subway .tvm .dest { position: relative; flex: none; height: 30%; color: #fff; --ljust: flex-start; --lalign: left; --ghost: .3; --hero: #ffd23f; border-bottom: 1px solid rgba(159,208,255,.3); }
.sc-subway.tall .tvm .dest, .sc-subway .tvm.tall .dest { height: 34%; }
.sc-subway .tvm .btns { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(var(--bc, 2), 1fr); grid-auto-rows: 1fr; gap: calc(var(--u) * .8); }
.sc-subway .tvm .btn { position: relative; display: flex; align-items: center; justify-content: space-between; gap: .4em; padding: 0 .6em; border-radius: calc(var(--u) * .6); overflow: hidden;
  background: linear-gradient(#24578f, #1a416d); color: #fff; font: 700 var(--bs, 22px) / 1 ${SANS}; box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 2px 0 #0a1a2c; transition: background .15s, transform .15s, opacity .3s; opacity: .55; }
.sc-subway .tvm .btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-subway .tvm .btn { transition: opacity .18s ease-out, transform .25s cubic-bezier(.3,1.4,.5,1); } .sc-subway .tvm .btn:not(.in) { opacity: .18; transform: scale(.94); } .sc-subway .tvm .btn:not(.in) span { filter: blur(4px); }
.sc-subway .tvm .btn small { flex: none; font: 500 .55em ${MONO}; color: #a9d2ff; }
.sc-subway .tvm .btn.on { opacity: 1; background: linear-gradient(var(--line), color-mix(in srgb, var(--line) 70%, #000)); transform: scale(.95); }
.sc-subway .tvm .btn.hero span { text-decoration: underline; text-decoration-thickness: .08em; text-underline-offset: .15em; }
.sc-subway .tvm .tap { position: absolute; width: calc(var(--u) * 6); height: calc(var(--u) * 6); margin: calc(var(--u) * -3) 0 0 calc(var(--u) * -3); border-radius: 50%; background: radial-gradient(circle, rgba(255,255,255,.7), transparent 70%); pointer-events: none; z-index: 2; }
.sc-subway .tvm .slot { position: relative; flex: none; height: calc(var(--u) * 1.6); margin: 0 18%; border-radius: 99px; background: #0b0d10; box-shadow: inset 0 2px 4px #000; }
.sc-subway .tvm .tix { position: absolute; left: 6%; right: 6%; top: 50%; z-index: -1; padding: .6em .8em; border-radius: .3em; background: #fdfbf3; color: #1a1a1a; font: 500 clamp(10px, calc(var(--u) * 1.5), 16px) / 1.3 ${MONO}; text-transform: uppercase; letter-spacing: .04em;
  box-shadow: 0 1vmin 2vmin rgba(0,0,0,.5); border-top: .35em solid var(--line); }
.sc-subway .tvm .tix b { display: block; font: 700 1.25em / 1.15 ${SANS}; text-transform: none; letter-spacing: 0; margin: .2em 0; }
.sc-subway .tvm .tix small { display: flex; justify-content: space-between; color: #666; }
.sc-subway .hand { position: absolute; z-index: 8; width: calc(var(--u) * 7); aspect-ratio: .7; border-radius: 45% 45% 40% 40%; background: linear-gradient(160deg, #e2b593, #b98260); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.4); transform-origin: 50% 100%; pointer-events: none; }
.sc-subway .tvm .hand { transition: left .2s cubic-bezier(.4,0,.2,1), top .2s cubic-bezier(.4,0,.2,1); }
.sc-subway .hand::before { content: ''; position: absolute; left: 30%; top: -48%; width: 38%; height: 70%; border-radius: 40% 40% 30% 30%; background: linear-gradient(160deg, #e7bd9c, #c08a68); }

/* route map */
.sc-subway .rmap { position: absolute; left: 6%; right: 6%; top: 12%; bottom: 20%; padding: 2.5% 3.5%; border-radius: calc(var(--u) * 1.2); background: #f7f5ee; color: #1a1a1a;
  box-shadow: 0 2vmin 5vmin rgba(0,0,0,.55), inset 0 0 0 calc(var(--u) * .5) #d9d4c7; }
.sc-subway.tall .rmap { left: 5%; right: 5%; top: 10%; bottom: 18%; }
.sc-subway .rmap .rt { display: flex; align-items: center; gap: .6em; font: 800 clamp(13px, calc(var(--u) * 2.2), 24px) ${ENAMEL}; }
.sc-subway .rmap .rt i { display: grid; place-items: center; width: 1.6em; height: 1.6em; border-radius: 50%; background: var(--line); color: #fff; font-style: normal; font-size: .8em; }
.sc-subway .rmap .rt small { margin-left: auto; font: 500 .62em ${MONO}; color: #777; letter-spacing: .06em; }
.sc-subway .rmap .area { position: absolute; left: 4%; right: 4%; top: 20%; bottom: 8%; }
.sc-subway .rmap svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.sc-subway .rmap svg path { fill: none; stroke: var(--line); stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.sc-subway .rmap .st { position: absolute; translate: -50% -50%; width: calc(var(--u) * 2.2); aspect-ratio: 1; border-radius: 50%; background: #fff; border: calc(var(--u) * .5) solid var(--line); box-sizing: border-box; transition: background .2s, transform .25s; }
.sc-subway .rmap .st.on { background: #1a1a1a; transform: scale(1.15); }
.sc-subway .rmap .nm { position: absolute; translate: -50% 0; white-space: nowrap; font: 700 var(--ns, 22px) / 1 ${ENAMEL}; color: #9a978e; transition: color .2s; }
.sc-subway .rmap .nm.on { color: #1a1a1a; }
.sc-subway .rmap .nm.hero.on { color: var(--line); }
.sc-subway .rmap .you { position: absolute; z-index: 2; translate: -50% -50%; width: calc(var(--u) * 3.4); aspect-ratio: 1; border-radius: 50%; background: #ffd23f; box-shadow: 0 0 0 calc(var(--u) * .5) #1a1a1a, 0 0 calc(var(--u) * 2) #ffd23f; transition: left .45s cubic-bezier(.5,0,.2,1), top .45s cubic-bezier(.5,0,.2,1); }

/* a passenger's phone */
.sc-subway .phn { position: absolute; right: 14%; bottom: -8%; width: min(32%, 44vh); aspect-ratio: 9 / 18.5; padding: calc(var(--u) * 1); border-radius: calc(var(--u) * 4); background: #0d0d10; rotate: -7deg;
  box-shadow: inset 0 0 0 2px #333, 0 3vmin 6vmin rgba(0,0,0,.6); }
.sc-subway.tall .phn { right: 15%; width: 64%; bottom: 9%; }
.sc-subway .phn .scr { position: relative; height: 100%; display: flex; flex-direction: column; gap: 3%; padding: 14% 7% 8%; border-radius: calc(var(--u) * 3); overflow: hidden; background: #f4f4f7; color: #111; font: 500 clamp(11px, calc(var(--u) * 1.5), 16px) ${SANS}; }
.sc-subway .phn .scr::before { content: ''; position: absolute; left: 50%; top: 2.5%; width: 30%; height: 3.5%; translate: -50% 0; border-radius: 99px; background: #0d0d10; }
.sc-subway .phn .ttl { font: 700 clamp(13px, calc(var(--u) * 2.2), 24px) ${SANS}; display: flex; justify-content: space-between; align-items: baseline; }
.sc-subway .phn .ttl small { font: 500 .6em ${SANS}; color: #888; }
.sc-subway .phn .box { position: relative; flex: 1; min-height: 0; --ghost: .22; }
.sc-subway .phn.notes .scr { background: #fffbe8; } .sc-subway .phn.notes .ttl { color: #c99a00; }
.sc-subway .phn.msg .box { flex: 0 1 auto; height: 52%; padding: 6% 7%; border-radius: 1.2em 1.2em 1.2em .3em; background: #e5e5ea; }
.sc-subway .phn.msg .from { font: 600 clamp(10px, calc(var(--u) * 1.3), 14px) ${SANS}; color: #888; }
.sc-subway .phn.music .scr { background: linear-gradient(#5a2a4a, #1b0f1f); color: #fff; }
.sc-subway .phn.music .ttl small { color: rgba(255,255,255,.6); }
.sc-subway .phn .bar2 { height: .35em; border-radius: 99px; background: rgba(0,0,0,.12); overflow: hidden; } .sc-subway .phn.music .bar2 { background: rgba(255,255,255,.2); }
.sc-subway .phn .bar2 i { display: block; height: 100%; width: 0; background: currentColor; }
.sc-subway .thumb { position: absolute; z-index: 1; width: 22%; aspect-ratio: .55; border-radius: 45%; background: linear-gradient(150deg, #e2b593, #b07a58); }

/* a newspaper held up across the aisle */
.sc-subway .nws { position: absolute; left: 50%; top: 9%; bottom: 14%; width: min(62%, 96vh); translate: -50% 0; padding: 2.2% 2.6%; display: flex; flex-direction: column; gap: .8vmin;
  background: linear-gradient(#efe9d9, #ddd4bd); color: #1a1712; box-shadow: 0 3vmin 6vmin rgba(0,0,0,.6); }
.sc-subway.tall .nws { width: 90%; top: 12%; bottom: 20%; }
.sc-subway .nws .mast { text-align: center; font: 900 clamp(18px, calc(var(--u) * 4.4), 54px) / 1 ${SERIF}; border-bottom: 3px double #1a1712; padding-bottom: .1em; }
.sc-subway .nws .dl { display: flex; justify-content: space-between; font: 500 clamp(9px, calc(var(--u) * 1.15), 13px) ${MONO}; letter-spacing: .1em; text-transform: uppercase; border-bottom: 1px solid #1a1712; padding-bottom: .3em; }
.sc-subway .nws .hl { position: relative; flex: 0 0 38%; --ghost: .25; --hero: #a3121d; }
.sc-subway .nws .cols { flex: 1; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.6vmin; }
.sc-subway .nws .cols i { background: repeating-linear-gradient(#5b5446 0 1px, transparent 1px .9vmin); opacity: .45; }
.sc-subway .nws .hand { display: none; }
.sc-subway .grid { transition: opacity .4s; } .sc-subway .grid.aside { opacity: .4; } /* a notice on the board steps back so the line, elsewhere, leads */

/* a tag sprayed on the carriage */
.sc-subway .tagbox { position: absolute; color: var(--spray); --ghost: 0; text-shadow: 0 0 .06em var(--spray), .03em .04em 0 rgba(0,0,0,.35); }
.sc-subway .tagbox .lw { transition: opacity .25s, filter .3s; }
.sc-subway .tagbox .lw.wait { opacity: 0 !important; filter: blur(6px); }
.sc-subway .drip { position: absolute; width: .35vmin; border-radius: 0 0 99px 99px; background: var(--spray); opacity: .85; transform-origin: 50% 0; }

/* the announcement, captioned */
.sc-subway .cap { position: absolute; left: 50%; bottom: 16%; translate: -50% 0; z-index: 9; display: flex; align-items: center; gap: .7em; max-width: 86%; padding: .6em 1em; border-radius: .5em;
  background: rgba(10,10,14,.86); color: #fff; font: 500 clamp(12px, calc(var(--u) * 1.9), 22px) / 1.25 ${SANS}; box-shadow: 0 1vmin 3vmin rgba(0,0,0,.5); }
.sc-subway .cap svg { flex: none; width: 1.4em; height: 1.4em; fill: none; stroke: #ffd23f; stroke-width: 2; }
.sc-subway .cap.big { width: 80%; height: 26%; bottom: 10%; align-items: center; }
.sc-subway .cap.big .cbox { position: relative; flex: 1; height: 100%; --ghost: .25; --hero: #ffd23f; }
.sc-subway:has(.phn) .cap:not(.big) { left: 5%; translate: 0 0; max-width: 44%; }
.sc-subway.tall:has(.phn) .cap:not(.big) { left: 50%; translate: -50% 0; max-width: 86%; bottom: auto; top: 4%; }
`);

const SPEAKER = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';

// ---- the collage layer: the carriage and the platform cut from card, enamel paper and tape
const KK_GR = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .26  0 0 0 0 .2  0 0 0 .6 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
const KK_DOT = 'radial-gradient(circle, rgba(0,0,0,.5) 0 30%, transparent 34%) 0 0 / 4px 4px';
css('subway-collage', `
.sc-subway { --gr: ${KK_GR}; }
.sc-subway::after { content: ''; position: absolute; inset: 0; z-index: 30; pointer-events: none; background: var(--gr); opacity: .2; }
.sc-subway .ceil { background-color: #e9e4d6 !important; background-image: var(--gr), repeating-linear-gradient(90deg, rgba(0,0,0,.06) 0 1px, transparent 1px 8%) !important; background-blend-mode: multiply; }
.sc-subway .ceil::before { border-radius: 0; background: #fffbe8 !important; clip-path: ${cutPath(1)}; box-shadow: none; filter: drop-shadow(0 .3vmin .4vmin rgba(0,0,0,.2)); }
.sc-subway .map::before { border-radius: 0; clip-path: ${tornPath('tb', 20)}; }
.sc-subway .map i::before { box-shadow: 0 0 0 calc(var(--u) * .3) var(--line), .15vmin .3vmin .3vmin rgba(0,0,0,.3); }
.sc-subway .map i.here::before { box-shadow: 0 0 0 calc(var(--u) * .35) var(--line), .15vmin .3vmin .4vmin rgba(0,0,0,.35); }
.sc-subway .adw { position: relative; height: 62%; filter: drop-shadow(.3vmin .5vmin .5vmin rgba(0,0,0,.35)) drop-shadow(0 1.4vmin 2vmin rgba(0,0,0,.2)); rotate: -.6deg; }
.sc-subway .adw:last-child { rotate: .8deg; }
.sc-subway.tall .adw { display: none; }
.sc-subway .adw .ad { height: 100%; border-radius: 0; clip-path: ${cutPath(1.2)}; box-shadow: none; }
.sc-subway .ad .pic { filter: contrast(1.1) saturate(.9); }
.sc-subway .ad .pic::after { content: ''; position: absolute; inset: 0; background: ${KK_DOT}; opacity: .35; mix-blend-mode: multiply; }
.sc-subway .ad::after { background: linear-gradient(transparent 50%, rgba(0,0,0,.7)); }
.sc-subway .sign { border-radius: 0; background: #2c2e33 var(--gr); background-blend-mode: multiply; box-shadow: 0 .5vmin .8vmin rgba(0,0,0,.35), 0 1.6vmin 2.4vmin rgba(0,0,0,.2); }
.sc-subway .matrix { border-radius: 0; }
.sc-subway .lower { background: #a9ada3 var(--gr) !important; background-blend-mode: multiply; }
.sc-subway .win { border-radius: 0; clip-path: polygon(1% 2%, 99% 0, 100% 97%, 0 100%); }
.sc-subway .win::after { background: linear-gradient(115deg, rgba(255,255,255,.08), transparent 40%); }
.sc-subway .mullion { background: #2b2d31 var(--gr); }
.sc-subway .station .name, .sc-subway .pv .pname { border-radius: 0; clip-path: ${cutPath(1.5)}; background-color: #f7f5ee; background-image: var(--gr); background-blend-mode: multiply; box-shadow: inset 0 0 0 .14em var(--line); filter: drop-shadow(.2vmin .4vmin .4vmin rgba(0,0,0,.35)); }
.sc-subway .pole { border-radius: 0; background: #c9ccc6 var(--gr); background-blend-mode: multiply; box-shadow: none; filter: drop-shadow(.4vmin .3vmin .4vmin rgba(0,0,0,.35)); clip-path: polygon(10% 0, 90% 0, 100% 100%, 0 100%); }
.sc-subway .seat { background: #2f5f9e var(--gr); background-blend-mode: multiply; box-shadow: none; clip-path: ${tornPath('t', 3)}; }
.sc-subway .seat::after { background: repeating-linear-gradient(45deg, rgba(255,210,63,.25) 0 2px, transparent 2px 9px), repeating-linear-gradient(-45deg, rgba(224,36,46,.2) 0 2px, transparent 2px 13px); }
.sc-subway .rail { background: #d9dcd6 var(--gr); background-blend-mode: multiply; box-shadow: none; filter: drop-shadow(0 .3vmin .4vmin rgba(0,0,0,.3)); }
.sc-subway .strap::before { background: #2a2a2a var(--gr); border-radius: 0; clip-path: polygon(0 0, 100% 0, 92% 100%, 8% 100%); }
.sc-subway .strap::after { border-radius: 0; border: none; aspect-ratio: 1; background: #f2f2ee var(--gr); background-blend-mode: multiply;
  clip-path: polygon(50% 0, 85% 15%, 100% 50%, 85% 85%, 50% 100%, 15% 85%, 0 50%, 15% 15%, 50% 0, 50% 22%, 30% 30%, 22% 50%, 30% 70%, 50% 78%, 70% 70%, 78% 50%, 70% 30%, 50% 22%); box-shadow: none; filter: drop-shadow(0 .4vmin .4vmin rgba(0,0,0,.35)); }
.sc-subway .strap:nth-of-type(3n)::after { background-color: #ffd23f; }
.sc-subway .pv .wall { background-color: #e7e1cf; background-blend-mode: multiply; }
.sc-subway .pv .wall::before { content: ''; position: absolute; inset: 0; background: var(--gr); mix-blend-mode: multiply; }
.sc-subway .pv .band { clip-path: ${tornPath('tb', 30)}; }
.sc-subway .pv .edge { background: #5d5850 var(--gr); background-blend-mode: multiply; }
.sc-subway .pv .edge::before { background: repeating-linear-gradient(90deg, #f2c400 0 3%, #2b2b2b 3% 4.5%); box-shadow: none; clip-path: ${tornPath('b', 40)}; }
.sc-subway .pv .trn { border-radius: 0; clip-path: polygon(0 4%, 2% 0, 100% 0, 100% 100%, 0 100%); filter: drop-shadow(0 .6vmin .8vmin rgba(0,0,0,.4)); }
.sc-subway .pv .board { border-radius: 0; background: #1d1f23 var(--gr); background-blend-mode: screen; box-shadow: none; filter: drop-shadow(.4vmin .8vmin 1vmin rgba(0,0,0,.45)); }
.sc-subway .pv .board::after { display: none; }
.sc-subway .pv .rod { background: #1b1a1b var(--gr); }
.sc-subway .pv .lamp.on { box-shadow: none; }
.sc-subway .kk-tape { z-index: 8; }
.sc-subway .tvm { border-radius: 0 !important; background: #4a4d55 var(--gr) !important; background-blend-mode: multiply; box-shadow: .5vmin .9vmin 1.2vmin rgba(0,0,0,.45), 0 2vmin 3vmin rgba(0,0,0,.25) !important; }
.sc-subway .tvm .scr { border-radius: 0; background: #0f2a4a var(--gr); background-blend-mode: screen; box-shadow: none; }
.sc-subway .tvm .btn { border-radius: 0; background-image: var(--gr); background-blend-mode: multiply; box-shadow: none; clip-path: ${cutPath(2)}; }
.sc-subway .tvm .btn:nth-child(odd) { rotate: -.5deg; } .sc-subway .tvm .btn:nth-child(even) { rotate: .6deg; }
.sc-subway .tvm .btn.on { background-image: var(--gr); filter: drop-shadow(0 .3vmin .3vmin rgba(0,0,0,.4)); }
.sc-subway .tvm .tix { border-radius: 0; background: #fdfbf3 var(--gr); clip-path: ${tornPath('b', 18)}; }
.sc-subway .tvm .slot { border-radius: 0; }
.sc-subway .notice { position: absolute; z-index: 5; background: #f5f0e2 var(--gr); color: #15130f; box-shadow: .3vmin .6vmin 1vmin rgba(0,0,0,.4); --ghost: .2; --hero: #c2125f; }
.sc-subway .notice .nt-head { position: absolute; left: 0; right: 0; top: 0; padding: .45em .8em; background: #15130f; color: #f5f0e2; font: 700 clamp(10px, 2vmin, 20px) / 1 ${SANS}; letter-spacing: .16em; }
.sc-subway .notice .nt-txt { position: absolute; left: 6%; right: 6%; top: 20%; bottom: 15%; }
.sc-subway .notice .nt-foot { position: absolute; left: 6%; right: 6%; bottom: 4%; font: 500 clamp(8px, 1.3vmin, 13px) / 1.2 ${SANS}; color: #6a6355; }
.sc-subway .aboard { position: absolute; z-index: 8; right: 4%; bottom: 4%; width: 32%; height: 44%; rotate: 1.5deg; background: #1f3a2e var(--gr); background-blend-mode: multiply; color: #f4f1e6;
  border: 1.4vmin solid #8a5a33; box-shadow: .5vmin .9vmin 1.2vmin rgba(0,0,0,.45); --ghost: .16; --hero: #ffd23f; }
.sc-subway .aboard::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 30% 40%, rgba(255,255,255,.08), transparent 60%); pointer-events: none; }
.sc-subway .aboard .ab-head { position: absolute; left: 6%; right: 6%; top: 5%; font: 700 clamp(14px, 3.4vmin, 34px) / 1 ${CHALK}; color: #f7c9d6; text-decoration: underline; text-underline-offset: .15em; }
.sc-subway .aboard .ab-txt { position: absolute; left: 6%; right: 6%; top: 20%; bottom: 16%; }
.sc-subway .aboard .ab-sig { position: absolute; right: 6%; bottom: 4%; font: 700 clamp(11px, 2.2vmin, 22px) / 1 ${CHALK}; color: #bfe3d6; }
.sc-subway.tall .aboard { right: 5%; width: 90%; bottom: 13%; height: 32%; rotate: 0deg; }
`);

export default function subway(root, ctx) {
  root.classList.add('sc-subway');
  const { stage } = room(root, { floor: false, light: false, grain: 0.1, vignette: 0.45 });
  const car = el('div', 'car', stage);
  const ceil = el('div', 'ceil', car);
  const map = el('div', 'map', ceil);
  // each advert sits in a wrapper that carries its paper shadow, so the cut edge doesn't clip it away
  const ads = [0, 1].map(() => el('div', 'ad', el('div', 'adw', ceil)));
  const sign = el('div', 'sign', ceil);
  ceil.insertBefore(sign, ads[1].parentNode);
  const matrix = el('div', 'matrix', sign);
  const top = el('div', 'top', matrix);
  const stop = el('span', null, top);
  const clock = el('b', null, top);
  const txt = el('div', 'txt', matrix);
  const lower = el('div', 'lower', car);
  const win = el('div', 'win', lower);
  const station = el('div', 'station', win);
  el('div', 'band', station);
  const sName = el('div', 'name', station);
  const cv = canvas(win);
  let lastSec = -1;
  // on rainy stretches the window steams up and lines get written in it with a finger
  const fog = el('div', 'fog', win);
  const refl = el('div', 'refl', win);
  el('div', 'mullion', win);
  el('div', 'seat', lower);
  [22, 78].forEach((x) => { const p = el('div', 'pole', lower); p.style.left = x + '%'; });
  el('div', 'rail', car);
  const straps = [10, 30, 50, 70, 90].map((x, i) => { const s = el('div', 'strap', car); s.style.left = `calc(${x}% - var(--u) * 2.5)`; return { s, a: 0, v: 0, k: rand(0.8, 1.2), i }; });

  // ---- the platform: tiled wall across the tracks, the board hanging over the edge
  const pv = el('div', 'pv', stage);
  const wall = el('div', 'wall', pv);
  el('div', 'lights', wall);
  el('div', 'band', wall);
  const pname = el('div', 'pname', wall);
  el('div', 'pit', pv);
  const trn = el('div', 'trn', pv);
  el('div', 'edge', pv);
  const rig = el('div', 'rig', pv);
  const rods = [el('div', 'rod', rig), el('div', 'rod', rig)];
  rods[0].style.left = '12%'; rods[1].style.right = '12%';
  const board = el('div', 'board', rig);
  const head = el('div', 'head', board);
  head.innerHTML = TRAIN;
  el('span', '', head, 'DEPARTURES');
  const bclk = el('span', 'clk', head, '00:00');
  const grid = el('div', 'grid', board);
  const times = el('div', 'times', board);
  const status = el('div', 'state', board);
  const lamp = el('div', 'lamp', status);
  const statusTxt = el('span', '', status, 'On time');
  const crowd = canvas(pv, 'crowd');
  let cols = 16, rows = 3, nTimes = 3, cells = [], wordCells = [], flipClock = 0, plat = Math.floor(rand(1, 9));
  const history = [], active = new Set();
  const mkPerson = (x) => ({ x, dir: chance(0.5) ? 1 : -1, v: rand(0.03, 0.07), s: rand(0.75, 1.3), ph: rand(6), bag: chance(0.4), shade: Math.floor(rand(4, 14)) });
  const people = []; // no figures on the platform: the board, the train and the rain carry it
  const flapsIn = useFonts('Oswald:wght@500;600');

  function buildBoard() {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    cols = tall ? 10 : W < 1000 ? 15 : 18;
    rows = tall ? 5 : 3;
    nTimes = tall ? 2 : 3;
    const cell = Math.max(10, Math.floor(Math.min((W * (tall ? 0.84 : 0.62)) / (cols * 1.08), (H * (tall ? 0.36 : 0.3)) / (rows * 1.44), H * (tall ? 0.042 : 0.054))));
    rig.style.setProperty('--cell', cell + 'px');
    rig.style.setProperty('--cols', cols);
    rig.style.setProperty('--btop', tall ? '9%' : '5%');
    pname.style.left = tall ? '6%' : pick(['5%', '58%']);
    grid.textContent = '';
    cells = []; active.clear();
    for (let i = 0; i < rows * cols; i++) cells.push({ e: el('div', 'cell', grid, ' '), ch: ' ' });
    renderTimes();
  }
  function layoutFlaps(words) {
    const lines = [[]];
    let len = 0;
    words.forEach((w, wi) => {
      w = w.toUpperCase().replace(/[^A-Z0-9.,!?'&\- ]/g, '').slice(0, cols);
      if (!w) return;
      if (len && len + 1 + w.length > cols) { if (lines.length >= rows) return; lines.push([]); len = 0; }
      lines[lines.length - 1].push({ w, wi, at: len ? len + 1 : 0 });
      len += (len ? 1 : 0) + w.length;
    });
    const top = Math.max(0, Math.floor((rows - lines.length) / 2));
    const out = Array(rows * cols).fill(' '), owner = Array(rows * cols).fill(-1);
    lines.forEach((l, i) => l.forEach(({ w, wi, at }) => [...w].forEach((ch, j) => { const k = (top + i) * cols + Math.min(at + j, cols - 1); out[k] = ch; owner[k] = wi; })));
    return { out, owner };
  }
  function setChar(cell, ch) { cell.ch = ch; cell.e.firstChild ? (cell.e.firstChild.nodeValue = ch) : cell.e.prepend(document.createTextNode(ch)); }
  // each flap has a little schedule on the song's clock, so pausing freezes it and a slow frame skips letters
  function flipTo(cell, target, delay) {
    if (cell.ch === target) { active.delete(cell); return; }
    cell.goal = Math.max(0, CHARS.indexOf(target));
    cell.steps = Math.floor(rand(3, 8));
    cell.start = flipClock + delay / 1000;
    cell.k = -1;
    active.add(cell);
  }
  function stepFlaps(dt) {
    flipClock += dt;
    const anims = dt < 0.05 && !still && view === 'platform';
    for (const cell of active) {
      const k = Math.floor((flipClock - cell.start) / 0.045);
      if (k < 0 || k === cell.k) continue;
      cell.k = k;
      const from = cell.ch, to = CHARS[(cell.goal - cell.steps + Math.min(k, cell.steps) + CHARS.length) % CHARS.length] || ' ';
      setChar(cell, to);
      if (anims && from !== to) {
        const t = el('div', 'half t', cell.e); el('span', '', t, from);
        const b = el('div', 'half b', cell.e); el('span', '', b, to);
        t.animate([{ transform: 'rotateX(0deg)', filter: 'brightness(1)' }, { transform: 'rotateX(-90deg)', filter: 'brightness(.5)' }], { duration: 40, easing: 'ease-in', fill: 'forwards' }).finished.then(() => t.remove(), () => t.remove());
        b.animate([{ transform: 'rotateX(90deg)', filter: 'brightness(1.6)' }, { transform: 'rotateX(90deg)', offset: 0.45 }, { transform: 'rotateX(0deg)', filter: 'brightness(1)' }], { duration: 75, easing: 'ease-out' }).finished.then(() => b.remove(), () => b.remove());
      }
      if (k >= cell.steps) active.delete(cell);
    }
  }
  function flaps(words, amber, spread = 600, sungAll = false, aside = false) {
    const { out, owner } = layoutFlaps(words);
    wordCells = [];
    cells.forEach((c, k) => {
      c.e.classList.toggle('sung', sungAll || owner[k] < 0);
      if (owner[k] >= 0) (wordCells[owner[k]] ||= []).push(c);
      flipTo(c, out[k], ((k % cols) / cols) * spread + rand(0, 80));
    });
    grid.classList.toggle('amber', amber);
    grid.classList.toggle('aside', aside);
  }
  const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  function renderTimes() {
    times.textContent = '';
    history.slice(-nTimes).reverse().forEach((h, i) => {
      const r = el('div', 'trow', times);
      el('span', '', r, h.time); el('span', 'dest', r, h.text); el('span', 'plat', r, String(h.plat));
      el('span', 'rem' + (h.rem === 'BOARDING' || h.rem === 'LAST CALL' ? ' hot' : ''), r, h.rem);
      if (i === 0 && h.fresh) { if (!still) anim(r, [{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-40%)' }, { clipPath: 'inset(0 0 0 0)', transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); h.fresh = false; }
    });
  }
  function logLine(pl) {
    if (!pl || pl.isGap || !pl.text) return;
    history.push({ time: hhmm(new Date(Date.now() + history.length * 4 * 60000)), text: STOPS[(si + 2 + history.length) % STOPS.length].toUpperCase(), plat, rem: pl.isChorus ? 'BOARDING' : pick(REMARKS), fresh: true });
    plat = (plat % 12) + 1;
    history.slice(-nTimes, -1).forEach((h) => { if (chance(0.5)) h.rem = h.rem === 'BOARDING' ? 'DEPARTED' : pick(REMARKS); });
    while (history.length > 8) history.shift();
    renderTimes();
  }
  function drawCrowd(dt) {
    const { g, w, h } = crowd;
    g.clearRect(0, 0, w, h);
    if (still || !w) return;
    // passengers as cut-paper figures: coat, legs on pins, a head, a bag; a soft paper shadow under each
    const poly = (pts, cx, base, H) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](cx + x * H, base - y * H)); g.closePath(); g.fill(); };
    for (const p of people) {
      p.x += p.dir * p.v * dt; p.ph += dt * 6 * p.v / 0.05;
      if (p.x > 1.25 || p.x < -0.25) Object.assign(p, mkPerson(p.dir > 0 ? -0.2 : 1.2), { dir: p.dir });
      p.coat ??= pick(COATS); p.skin ??= pick(SKINS); p.hat ??= chance(0.25);
      const H = h * 0.34 * p.s, cx = p.x * w, base = h * (1.08 + (p.s - 1) * 0.1);
      const sw = Math.sin(p.ph) * 0.12, d = p.dir;
      for (const pass of [0, 1]) {
        g.save();
        if (!pass) { g.translate(H * 0.035, H * 0.03); g.fillStyle = 'rgba(0,0,0,.22)'; }
        const f = (c) => { if (pass) g.fillStyle = c; };
        f('#1d1a1c');
        poly([[-0.07 + sw * 0.5, 0], [-0.01 + sw * 0.5, 0], [-0.01, 0.44], [-0.08, 0.44]], cx, base, H);
        poly([[0.01 - sw * 0.5, 0], [0.07 - sw * 0.5, 0], [0.08, 0.44], [0.01, 0.44]], cx, base, H);
        f(p.coat);
        poly([[-0.15, 0.36], [0.15, 0.36], [0.13, 0.78], [0.06, 0.84], [-0.06, 0.84], [-0.13, 0.78]], cx, base, H);
        f(p.skin);
        poly([[-0.065, 0.86], [-0.04, 0.99], [0.03, 1.0], [0.07, 0.93], [0.06, 0.85], [0, 0.83]], cx, base, H);
        f('#17130f');
        if (p.hat) poly([[-0.1, 0.96], [0.1, 0.96], [0.06, 1.05], [-0.06, 1.05]], cx, base, H);
        else poly([[-0.07, 0.9], [-0.05, 1.01], [0.04, 1.02], [0.075, 0.95], [0.02, 0.97]], cx, base, H);
        if (p.bag) { f(p.coat === '#e0242e' ? '#f3efe6' : '#e0242e'); poly([[-d * 0.2, 0.36], [-d * 0.06, 0.36], [-d * 0.07, 0.54], [-d * 0.21, 0.52]], cx, base, H); }
        g.restore();
      }
    }
    g.filter = 'none'; g.globalAlpha = 1;
  }
  // the train on the platform: it pulls in behind the board and stops, or pulls away
  let trnAnim = null;
  function trainIn() {
    trnAnim?.cancel();
    statusTxt.textContent = 'Arriving';
    if (still) { trn.style.transform = 'translateX(-40%)'; return; }
    trnAnim = anim(trn, [{ transform: 'translateX(110%)' }, { transform: 'translateX(-40%)' }], { duration: 2600, easing: 'cubic-bezier(.15,.7,.25,1)', fill: 'forwards' });
  }
  function trainOut() {
    trnAnim?.cancel();
    if (still) { trn.style.transform = 'translateX(110%)'; return; }
    trn.style.transform = 'translateX(-40%)';
    trnAnim = anim(trn, [{ transform: 'translateX(-40%)' }, { transform: 'translateX(-260%)' }], { duration: 3200, easing: 'cubic-bezier(.6,0,.85,.6)', fill: 'forwards' });
  }
  function setView(v) {
    view = v;
    if (v === 'car') { hideTvm(); hideChalk(); } else { clearOver(); clearCap(); }
    pv.classList.toggle('off', v !== 'platform');
    car.classList.toggle('off', v !== 'car');
  }

  // the ad cards carry the album art, each with its own look
  const adFrames = ads.map((a) => { const p = el('div', 'pic', a); const f = artFrame(p, { ms: 900 }); const b = el('b', '', a); return { f, b }; });
  let adI = 0;
  const pics = artCycler(ctx, (url, look) => {
    const which = adFrames[adI++ % 2];
    which.f(url, look);
    const [h, s] = pick(ADS);
    which.b.textContent = h;
    el('small', '', which.b, s);
  }, { every: 3 });

  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let view = 'platform', platLines = 0, platGoal = 3, boarding = false, lyr = null, said = -1, line = null, si = 0, speed = 1, target = 1, t = 0, sway = 0, bump = 0, inStation = 0, stationX = 1.2, sinceStation = 0, mode = 'sign';
  const lineCol = pick(LINES);
  root.style.setProperty('--line', lineCol);
  let lights = Array.from({ length: 70 }, () => ({ x: rand(), y: rand(0.15, 0.95), z: rand(0.2, 1), c: pick(['#ffd28a', '#ffefc2', '#9fd3ff', '#ff9a6b', '#fff']), w: rand(2, 7) }));
  let blocks = Array.from({ length: 22 }, () => ({ x: rand(), w: rand(0.04, 0.12), h: rand(0.25, 0.75), z: rand(0.3, 0.8) }));
  const N_MAP = 7;
  for (let i = 0; i < N_MAP; i++) el('i', '', map);
  const markMap = () => [...map.children].forEach((d, i) => { const at = si % N_MAP; d.className = i === at ? 'here' : i < at ? 'gone' : ''; });
  markMap();
  // the ad cards start with the cover in both
  adFrames.forEach((a, i) => { if (ctx.track?.artUrl) { a.f(ctx.track.artUrl, { filter: i ? 'grayscale(1) contrast(1.1)' : 'none', rotate: 0, scale: 1.05, x: 50, y: 50, flip: false }); const [h, s] = ADS[i]; a.b.textContent = h; el('small', '', a.b, s); } });
  pics.track();

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    root.style.setProperty('--u', (Math.min(W, H * 1.6) / 100).toFixed(2) + 'px');
    root.classList.toggle('tall', W < H);
    buildBoard();
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const time = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const fontsIn = useFonts('Overpass:wght@500;800');

  // ---- extras: the song's clock, the overlays, the cities
  const ov = el('div', 'ov', stage);
  const held = new Set();
  let tq = [], over = null, tvm = null, tvmLyr = null, cap = null, city = CITIES[0], progress = null, nWords = 1, lastMode = '';
  const after = (sec, fn) => { tq.push({ t: flipClock + sec, fn }); };
  const fontsX = useFonts('Space+Grotesk:wght@500;700', 'Permanent+Marker', 'Playfair+Display:wght@700;900', 'Caveat:wght@700');
  const wordsOf = (l) => (l.words?.length ? l.words : (l.text || '').split(/\s+/).filter(Boolean)).slice(0, 12);
  const heroOf = (ws) => { let h = -1; ws.forEach((w, i) => { if (w.replace(/\W/g, '').length >= 4 && (h < 0 || w.length > ws[h].length)) h = i; }); return h; };
  const tallNow = () => root.clientWidth < root.clientHeight;
  function setCity(i) {
    city = CITIES[i % CITIES.length];
    lights = Array.from({ length: 70 }, () => ({ x: rand(), y: rand(0.15, 0.95), z: rand(0.2, 1), c: pick(city.lights), w: rand(2, 7) }));
    blocks = Array.from({ length: 22 }, () => ({ x: rand(), w: rand(0.04, 0.12), h: rand(city.hMin, city.hMax), z: rand(0.3, 0.8) }));
    const [a, b] = TILES[i % TILES.length];
    pv.style.setProperty('--tile', a); pv.style.setProperty('--tile2', b);
  }
  // now = true when another phone/paper/map is about to take its place: the old one goes at once,
  // so two never sit on top of each other
  function clearOver(now = false) {
    car.classList.remove('dim');
    progress = null;
    if (!over) return;
    const o = over; over = null;
    if (now || still) { o.remove(); return; }
    anim(o, [{ opacity: 1 }, { opacity: 0 }], 200).finished.then(() => o.remove(), () => o.remove());
  }
  function clearCap(all = true) {
    if (!cap || (!all && !cap.classList.contains('big'))) return;
    const c = cap; cap = null;
    anim(c, [{ opacity: 1 }, { opacity: 0 }], 250).finished.then(() => c.remove(), () => c.remove());
  }
  // the announcement, typed out in captions; or the line itself, read out
  function caption(text, l) {
    clearCap();
    const c = el('div', 'cap' + (l ? ' big' : ''), stage);
    cap = c;
    c.insertAdjacentHTML('afterbegin', SPEAKER);
    if (!still) anim(c, [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    if (l) {
      const b = el('div', 'cbox', c);
      return lyric(b, l, { family: SANS, weight: 700, lineHeight: 1.1, maxSize: 64, gap: 0.26, fill: 0.94 });
    }
    const sp = el('span', '', c);
    let i = 0;
    const step = () => { if (cap !== c) return; sp.textContent = text.slice(0, ++i); if (i < text.length) after(0.028, step); else after(3.5, () => cap === c && clearCap()); };
    step();
    return null;
  }

  // the ticket machine on the platform: each word a destination, tapped as it's sung
  function hideTvm() {
    tvmLyr = null;
    if (!tvm) return;
    const t = tvm; tvm = null;
    pv.classList.remove('tvmode');
    anim(t, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(6%)' }], 300).finished.then(() => t.remove(), () => t.remove());
  }
  function ticketLine(l) {
    hideTvm();
    pv.classList.add('tvmode');
    const t = el('div', 'tvm', pv);
    tvm = t;
    const br = el('div', 'brand', t);
    br.append('Tickets'); el('i', '', br, String(plat));
    const scr = el('div', 'scr', t);
    const q = el('div', 'q', scr);
    q.append('Choose your destination'); el('b', '', q, pick(['Single', 'Return', 'Night pass', 'Day rover']));
    // the destination as it's chosen, big across the top of the screen: the line itself
    const dest = el('div', 'dest', scr);
    const btns = el('div', 'btns', scr);
    const slot = el('div', 'slot', t);
    const words = wordsOf(l), tall = tallNow();
    const bc = words.length > 8 && !tall ? 3 : words.length < 3 ? 1 : 2;
    const rowsN = Math.ceil(words.length / bc);
    btns.style.setProperty('--bc', bc);
    const longest = Math.max(3, ...words.map((w, k) => STOPS[(si + 1 + k) % STOPS.length].length));
    const bw = btns.clientWidth / bc, bh = btns.clientHeight / rowsN;
    btns.style.setProperty('--bs', clamp(Math.min(bh * 0.45, (bw * 0.8) / (longest * 0.6 + 2.4)), 11, 48).toFixed(1) + 'px');
    const hero = heroOf(words);
    // the keys are the stops; one is tapped for each word sung, and the line itself builds big across the top
    const bEls = words.map((w, i) => { const b = el('div', 'btn' + (i === hero ? ' hero' : ''), btns); el('span', '', b, STOPS[(si + 1 + i) % STOPS.length]); el('small', '', b, '$' + rand(1.2, 4.8).toFixed(2)); return b; });
    if (!still) anim(t, [{ transform: 'translateY(8%) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
    const tapAt = (b) => {
      const r = b.getBoundingClientRect(), o = t.getBoundingClientRect();
      const x = r.left - o.left + r.width * 0.5, y = r.top - o.top + r.height * 0.55;
      if (still) return;
      const tp = el('div', 'tap', t);
      Object.assign(tp.style, { left: x + 'px', top: y + 'px' });
      anim(tp, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 380 }).finished.then(() => tp.remove(), () => tp.remove());
    };
    let lit = -1;
    const destLyr = lyric(dest, l, { family: SANS, weight: 700, lineHeight: 1.08, maxSize: clamp(root.clientHeight * 0.075, 18, 72), gap: 0.26, fill: 0.92, entrance: false });
    tvmLyr = { light(i) { destLyr.light(i); for (let k = lit + 1; k <= i && k < bEls.length; k++) { bEls[k].classList.add('on', 'in'); tapAt(bEls[k]); } lit = Math.max(lit, i); } };
    if (!l.wordTimes?.length) tvmLyr.light(99);
    // and the ticket prints
    after(clamp((l.duration || 3000) / 1000 * 0.72, 1, 5), () => {
      if (tvm !== t) return;
      const tx = el('div', 'tix', slot);
      el('span', '', tx, `To: ${STOPS[(si + 1) % STOPS.length]}`);
      el('b', '', tx, pick(['Off-peak single', 'Night return', 'Day rover', 'Any route']));
      const sm = el('small', '', tx); el('span', '', sm, 'Admit one'); el('span', '', sm, `Plat ${plat} · ${time()}`);
      if (!still) anim(tx, [{ transform: 'translateY(-70%)', clipPath: 'inset(70% 0 0 0)' }, { transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: 'steps(9)' });
    });
  }

  // the route map up over the door: each word a stop, the you-are-here dot moving along
  function routeLine(l) {
    car.classList.add('dim');
    const o = el('div', 'rmap', ov);
    over = o;
    const rt = el('div', 'rt', o);
    el('i', '', rt, String((si % 9) + 1));
    rt.append(`${pick(['Night', 'Harbour', 'Lantern', 'Riverside', 'Circle'])} Line`);
    el('small', '', rt, `towards ${STOPS[(si + 5) % STOPS.length]}`);
    const area = el('div', 'area', o);
    const words = wordsOf(l), n = words.length, tall = tallNow();
    const cols = tall ? Math.min(n, 2) : n > 6 ? Math.ceil(n / 2) : n;
    const rowsN = Math.ceil(n / cols);
    const pts = words.map((w, i) => {
      const r = Math.floor(i / cols);
      let c = i % cols;
      if (r % 2) c = cols - 1 - c;
      return [cols === 1 ? 50 : 10 + c * (80 / (cols - 1)), rowsN === 1 ? 40 : 10 + r * (72 / (rowsN - 1))];
    });
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('viewBox', '0 0 100 100'); sv.setAttribute('preserveAspectRatio', 'none');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ') || 'M0 0');
    sv.appendChild(path); area.appendChild(sv);
    const aw = area.clientWidth, ah = area.clientHeight;
    const longest = Math.max(3, ...words.map((w) => w.length));
    const ns = clamp(Math.min((aw * 0.8) / Math.max(1, cols) / (longest * 0.58 + 0.6), (ah / rowsN) * 0.3), 12, 44);
    area.style.setProperty('--ns', ns.toFixed(1) + 'px');
    const hero = heroOf(words);
    const sts = pts.map(([x, y]) => { const d = el('div', 'st', area); Object.assign(d.style, { left: x + '%', top: y + '%' }); return d; });
    // a stop where the line turns straight down gets its name above, clear of the line
    const turns = (i) => pts[i + 1] && pts[i + 1][0] === pts[i][0];
    const nms = words.map((w, i) => { const d = el('div', 'nm' + (i === hero ? ' hero' : ''), area, w); Object.assign(d.style, { left: pts[i][0] + '%', top: turns(i) ? `calc(${pts[i][1]}% - ${ns * 1.75}px)` : `calc(${pts[i][1]}% + ${ns * 0.75}px)` }); return d; });
    // two columns on a phone: names sit beside their stop, just above the line, so the names of stacked rows never meet
    if (cols === 2) nms.forEach((d, i) => { const [x, y] = pts[i]; const left = x < 50; Object.assign(d.style, { left: `calc(${x}% + ${left ? ns * 0.9 : -ns * 0.9}px)`, top: `calc(${y}% - ${ns * 1.3}px)`, translate: left ? '0 0' : '-100% 0' }); });
    const you = el('div', 'you', area);
    Object.assign(you.style, { left: (pts[0]?.[0] ?? 50) + '%', top: (pts[0]?.[1] ?? 50) + '%' });
    if (!still) anim(o, [{ transform: 'scale(.9) translateY(4%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
    let lit = -1;
    return { light(i) { for (let k = lit + 1; k <= i && k < n; k++) { sts[k].classList.add('on'); nms[k].classList.add('on'); Object.assign(you.style, { left: pts[k][0] + '%', top: pts[k][1] + '%' }); } lit = Math.max(lit, i); } };
  }

  // a passenger's phone, held low: notes, a text, or the lyrics screen
  function phoneLine(l) {
    car.classList.add('dim');
    const kind = pick(['notes', 'msg', 'music']);
    const o = el('div', 'phn ' + kind, ov);
    over = o;
    const scr = el('div', 'scr', o);
    const ttl = el('div', 'ttl', scr);
    let face = [SANS, 700];
    if (kind === 'notes') { ttl.append('Notes'); el('small', '', ttl, time()); face = pick([[SANS, 700], [MARKER, 400]]); }
    else if (kind === 'msg') { ttl.append(pick(CONTACTS)); el('small', '', ttl, 'now'); el('div', 'from', scr, 'Text message'); face = [SANS, 500]; }
    else { ttl.append(ctx.track?.name || 'Now playing'); el('small', '', ttl, ctx.track?.artists || ''); face = [SANS, 700]; }
    const box = el('div', 'box', scr);
    if (kind === 'music') { const b = el('div', 'bar2', scr); progress = el('i', '', b); }
    if (kind === 'msg') el('small', '', scr, 'Delivered').style.cssText = 'align-self:flex-end;color:#999;font-size:.8em';
    nWords = Math.max(1, wordsOf(l).length);
    if (!still) anim(o, [{ transform: 'translateY(45%) rotate(6deg)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1)' });
    return lyric(box, l, { family: face[0], weight: face[1], lineHeight: 1.12, maxSize: clamp(root.clientHeight * 0.07, 16, 60), gap: 0.26, fill: 0.95 });
  }

  // a newspaper held up across the aisle
  function newsLine(l) {
    car.classList.add('dim');
    const o = el('div', 'nws', ov);
    over = o;
    el('div', 'mast', o, pick(['The Night Edition', 'The Late Post', 'Metro Tonight']));
    const dl = el('div', 'dl', o);
    el('span', '', dl, pick(['Late edition', 'Final', 'Night extra'])); el('span', '', dl, new Date().toLocaleDateString([], { day: 'numeric', month: 'short' })); el('span', '', dl, 'Free');
    const hl = el('div', 'hl', o);
    const cols = el('div', 'cols', o);
    for (let i = 0; i < 3; i++) el('i', '', cols);
    [['-5%', '-14deg'], ['', '14deg']].forEach(([lft, r], i) => { const h = el('div', 'hand', o); h.style.rotate = r; if (i) h.style.right = '-5%'; else h.style.left = lft; });
    if (!still) anim(o, [{ transform: 'translateY(30%) rotateX(30deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.3,1)' });
    return lyric(hl, l, { family: SERIF, weight: 900, lineHeight: 1.06, maxSize: clamp(root.clientHeight * 0.12, 22, 120), gap: 0.2, fill: 0.97, entrance: false });
  }

  // a tag sprayed across the window, word by word, dripping
  function tagLine(l) {
    const box = el('div', 'tagbox', ov);
    over = box;
    const tall = tallNow();
    const w = tall ? 88 : rand(55, 78);
    Object.assign(box.style, { left: (tall ? 6 : rand(6, 94 - w)) + '%', width: w + '%', top: (tall ? 54 : rand(50, 56)) + '%', height: (tall ? 26 : 30) + '%', rotate: rand(-6, 3).toFixed(1) + 'deg' });
    const col = pick(SPRAY);
    box.style.setProperty('--spray', col);
    const ly = lyric(box, l, { family: MARKER, lineHeight: 1.14, maxSize: 220, gap: 0.22, fill: 0.95, entrance: false });
    const dur = clamp((l.duration || 3000) / 1000, 1, 6);
    for (let i = 0; i < 7; i++) after(dur * (0.2 + i * 0.1), () => {
      if (over !== box) return;
      const d = el('div', 'drip', box);
      Object.assign(d.style, { left: rand(4, 96) + '%', top: rand(55, 85) + '%' });
      if (!still) anim(d, [{ height: '0' }, { height: rand(2, 7).toFixed(1) + 'vmin' }], { duration: 1800, easing: 'ease-out', fill: 'forwards' });
      else d.style.height = '3vmin';
    });
    return ly;
  }

  // a printed passenger notice taped to the window
  function noticeLine(l) {
    const box = el('div', 'notice', ov);
    over = box;
    const tall = tallNow();
    const w = tall ? 84 : rand(40, 52);
    Object.assign(box.style, { left: (tall ? 8 : rand(8, 92 - w)) + '%', width: w + '%', top: (tall ? 50 : rand(46, 52)) + '%', height: (tall ? 32 : 40) + '%', rotate: rand(-3, 3).toFixed(1) + 'deg' });
    el('div', 'nt-head', box, pick(['PASSENGER NOTICE', 'PLEASE NOTE', 'LOST PROPERTY', 'SERVICE CHANGE']));
    el('div', 'nt-foot', box, `${STOPS[si % STOPS.length]} line · by order of the night manager`);
    tape(box, { x: 8, y: 0, rot: -20, w: '7vmin' }); tape(box, { x: 92, y: 0, rot: 18, w: '7vmin' });
    const t = el('div', 'nt-txt', box);
    if (!still) anim(box, [{ transform: 'translateY(-14%) rotate(-4deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    return lyric(t, l, { family: SERIF, weight: 900, lineHeight: 1.14, maxSize: 150, gap: 0.24, fill: 0.92, entrance: false });
  }
  // on the platform: the station staff chalk the line on an A-board
  let chalkEl = null;
  function hideChalk() {
    if (!chalkEl) return;
    const c = chalkEl; chalkEl = null;
    if (still) { c.remove(); return; }
    anim(c, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(6%)' }], { duration: 300, fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
  }
  async function chalkLine(l) {
    hideChalk();
    const c = el('div', 'aboard', pv);
    chalkEl = c;
    el('div', 'ab-head', c, pick(['SERVICE UPDATE', 'TONIGHT', 'NOTICE', 'STAFF SAY']));
    const t = el('div', 'ab-txt', c);
    el('div', 'ab-sig', c, pick(['— the station master', '— Uncle Lim, platform 2', '— staff', '— thank you for travelling']));
    if (!still) anim(c, [{ transform: 'translateY(20%) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    await fontsX; await fontReady(CHALK, 700);
    if (chalkEl !== c) return;
    tvmLyr = lyric(t, l, { family: CHALK, weight: 700, lineHeight: 1.12, maxSize: 150, gap: 0.24, fill: 0.92 });
    if (said >= 0) tvmLyr.light(said);
  }

  function arrive() {
    const name = STOPS[si % STOPS.length];
    sName.textContent = name;
    sName.style.left = '30%';
    inStation = 1; stationX = 1.4; target = 0.08;
    stop.textContent = `THIS IS: ${name.toUpperCase()}`;
    sinceStation = 0;
    caption(`This is ${name}. Doors will open on the ${pick(['left', 'right'])}. ${pick(['Mind the gap.', 'Change here for the night bus.', 'Please take all your belongings.', ''])}`.trim());
  }
  function depart() {
    if (!inStation) return;
    inStation = 0; target = 1; si++; markMap();
    setCity(si);
    if (chance(0.6)) caption(`The next station is ${STOPS[si % STOPS.length]}.`);
  }

  // the outgoing line leaves its own way: the sign rolls it up, the glass lets it fog away
  function exit(box, kind) {
    if (!box.childElementCount || still) return;
    // the LED sign clears at once, so the old line never sits over the new one
    if (kind === 'sign') return;
    const g = box.cloneNode(true);
    g.classList.add('ghost');
    g.removeAttribute('data-in');
    Object.assign(g.style, { left: box.offsetLeft + 'px', top: box.offsetTop + 'px', width: box.offsetWidth + 'px', height: box.offsetHeight + 'px', margin: 0 });
    box.parentNode.insertBefore(g, box);
    const frames = kind === 'sign'
      ? pick([[{ transform: 'none' }, { transform: 'translateY(-100%)' }], [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], [{ opacity: 1 }, { opacity: 0 }]])
      : [{ opacity: 1 }, { opacity: 0, transform: 'translateX(-3%)' }];
    anim(g, frames, { duration: kind === 'sign' ? 320 : 300, easing: kind === 'sign' ? 'steps(5)' : 'ease-out', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
  }
  const LEDS = [['#ffa53a', '#ff8a00', 'rgba(255,120,0,.6)'], ['#7dff8a', '#2bff5a', 'rgba(40,255,90,.5)'], ['#ff5a3a', '#ff2a00', 'rgba(255,60,0,.55)'], ['#ffd56a', '#ffb000', 'rgba(255,180,0,.55)']];
  let ledI = 0, lastPlat = '', lastLed = -1;

  // on the platform, the line goes up on the board
  function platformLine(l) {
    line = l;
    pics.line(l);
    platLines++;
    if (l.isGap) {
      hideTvm();
      flaps(pick(['DELAYED', 'PLEASE STAND BY', 'NEXT TRAIN SOON', 'MIND THE GAP']).split(' '), true, 300, true, true);
      statusTxt.textContent = 'Delayed';
      return;
    }
    // the board, the ticket machine or the chalked A-board: never the same one twice running
    let pm = l.isChorus || boarding ? 'board' : pick(['board', 'ticket', 'chalk']);
    if (pm === lastPlat) pm = pm === 'board' ? pick(['ticket', 'chalk']) : 'board';
    lastPlat = pm;
    if (pm === 'ticket') ticketLine(l); else hideTvm();
    if (pm === 'chalk') { chalkLine(l); flaps(pick(['SEE BOARD', 'SERVICE NOTICE', 'MIND THE GAP']).split(' '), false, 260, true, true); }
    else { hideChalk(); flaps(l.words, !!l.isChorus, clamp(l.duration * 0.15, 200, 500), !l.wordTimes?.length); }
    statusTxt.textContent = l.isChorus ? `Now boarding, platform ${plat}` : l.isLast ? 'Final call' : 'On time';
    // after a few lines (or when the chorus hits) the train pulls in behind the board
    if (!boarding && (platLines >= platGoal || (l.isChorus && platLines >= 2))) { boarding = true; trainIn(); }
  }

  let signNext = false;
  let mashFirst = !!ctx.mashup; // in a mashup the first line goes straight on the big sign in the carriage
  async function onLine(l) {
    const alive = seq.next();
    if (mashFirst && !l.isGap) { mashFirst = false; signNext = true; if (view === 'platform') boarding = true; }
    if (view === 'platform') {
      logLine(l.prevLine);
      if (!boarding) return platformLine(l);
      // all aboard: inside, the platform slides away in the window
      boarding = false;
      setView('car');
      sName.textContent = STOPS[si % STOPS.length];
      sName.style.left = '30%';
      inStation = 1; stationX = 0; speed = 0.1;
      depart();
      sinceStation = 0;
      return carLine(l, alive);
    }
    if (inStation && !l.isGap && !l.isChorus && chance(0.75)) {
      // step off onto the new platform; the train pulls away behind the board
      inStation = 0; stationX = 1.4; target = 1;
      exit(txt, 'sign'); exit(refl, 'glass');
      pname.textContent = STOPS[si % STOPS.length];
      setView('platform');
      trainOut();
      platLines = 0; platGoal = Math.floor(rand(2, 5));
      logLine(l.prevLine);
      return platformLine(l);
    }
    return carLine(l, alive);
  }

  async function carLine(l, alive) {
    exit(txt, 'sign'); exit(refl, 'glass');
    const prevL = l.prevLine;
    if (!prevL || prevL.isGap || !!prevL.isChorus !== !!l.isChorus) {
      const [a, b, c] = LEDS[ledI++ % LEDS.length];
      root.style.setProperty('--led', a); root.style.setProperty('--led2', b); root.style.setProperty('--led3', c);
    }
    line = l;
    pics.line(l);
    clock.textContent = time();
    sinceStation++;
    if (l.isGap) {
      depart();
      win.classList.remove('fogged');
      stop.textContent = 'TUNNEL'; txt.textContent = ''; refl.textContent = ''; lyr = null; target = 2.2;
      clearOver(); clearCap(false);
      return;
    }
    // pull into a station every so often in the verses
    if (inStation && sinceStation >= 2) depart();
    else if (!inStation && !l.isChorus && sinceStation >= 5 && chance(0.7)) arrive();
    if (!inStation) { target = l.isChorus ? 1.7 : 1; stop.textContent = `NEXT: ${STOPS[si % STOPS.length].toUpperCase()}`; }
    // most lines go up on the sign; others in the dark glass, on the route
    // map, a passenger's phone or paper, a tag on the window, or read out
    const r = Math.random();
    const pool = l.isChorus ? ['sign', 'sign', 'tag', 'notice'] : inStation ? ['announce', 'sign', 'notice'] : ['sign', 'sign', 'glass', 'fog', 'fog', 'route', 'phone', 'news', 'tag', 'notice'];
    mode = pick(pool);
    if (signNext) { mode = 'sign'; signNext = false; }
    // never the same treatment twice running
    while (mode === lastMode) mode = pick(pool);
    lastMode = mode;
    clearCap(false);
    await Promise.all([fontReady(FAM), fontReady("'Press Start 2P'"), fontsIn.then(() => fontReady(GLASS, 300)), fontsX.then(() => Promise.all([fontReady(SANS, 700), fontReady(MARKER), fontReady(SERIF, 900)]))]);
    if (!alive()) return;
    clearOver(true);
    // the fog stays on the glass for a line or two after it's written in, then clears
    win.classList.toggle('fogged', mode === 'fog');
    if (mode !== 'sign' && mode !== 'glass' && mode !== 'fog') {
      refl.textContent = '';
      lyric(txt, { text: inStation ? `This is ${STOPS[si % STOPS.length]}` : `Next: ${STOPS[si % STOPS.length]}` }, { family: FAM, lineHeight: 0.95, maxSize: 160, gap: 0.32, fill: 0.86, upper: true, timed: false, hero: false, entrance: false });
      stop.textContent = carTag; // the big board names the stop; the strip above says which train this is
      lyr = mode === 'route' ? routeLine(l) : mode === 'phone' ? phoneLine(l) : mode === 'news' ? newsLine(l) : mode === 'tag' ? tagLine(l) : mode === 'notice' ? noticeLine(l) : caption('', l);
      if (said >= 0) lyr?.light(said);
      return;
    }
    if (mode === 'glass' || mode === 'fog') {
      // the sign keeps telling you where you're going while the line is in the window
      lyric(txt, { text: `Next: ${STOPS[si % STOPS.length]}` }, { family: FAM, lineHeight: 0.95, maxSize: 160, gap: 0.32, fill: 0.86, upper: true, timed: false, hero: false, entrance: false });
      stop.textContent = carTag;
      // somewhere in the glass, at its own size and slant
      const wpct = rand(55, 88), lpct = rand(4, 96 - wpct), tpct = rand(4, 30);
      Object.assign(refl.style, { left: lpct + '%', width: wpct + '%', right: 'auto', top: tpct + '%', bottom: rand(8, 30) + '%', transform: `skewX(${rand(-8, 4).toFixed(1)}deg)` });
      refl.style.color = pick(['rgba(235,240,255,.85)', 'rgba(255,236,210,.85)', 'rgba(210,255,240,.8)']);
      const gf = mode === 'fog' ? pick([["'Caveat', cursive", 700, 'normal'], ["'Permanent Marker', cursive", 400, 'normal']]) : pick([[GLASS, 300, 'italic'], [GLASS, 200, 'normal'], ["'Playfair Display', serif", 400, 'italic']]);
      await fontReady(gf[0], gf[1]);
      refl.style.fontStyle = gf[2];
      lyr = lyric(refl, l, { family: gf[0], weight: gf[1], lineHeight: 1.05, maxSize: 130 * rand(0.75, 1.05), gap: 0.24, fill: 0.9 });
      refl.style.setProperty('--ljust', pick(['flex-start', 'center', 'flex-end']));
      refl.style.setProperty('--hero', '#fff');
    } else {
      refl.textContent = '';
      const pix = chance(0.3) && !l.isChorus;
      txt.style.setProperty('--ljust', pick(['center', 'center', 'flex-start']));
      txt.style.setProperty('--hero', l.isChorus ? '#fff' : '#ffe9b0');
      // the sign changes colour each time it's used
      let li = Math.floor(rand(0, LEDS.length)); if (li === lastLed) li = (li + 1) % LEDS.length; lastLed = li;
      txt.style.setProperty('--led', LEDS[li][0]); txt.style.setProperty('--led2', LEDS[li][1]);
      lyr = pix
        ? lyric(txt, l, { family: "'Press Start 2P', monospace", lineHeight: 1.25, maxSize: 90, gap: 0.5, fill: 0.92, upper: true })
        : lyric(txt, l, { family: FAM, lineHeight: 0.95, maxSize: 260 * rand(0.8, 1), gap: 0.32, fill: 0.92, upper: true });
      txt.classList.toggle('scroll', !l.wordTimes?.length);
    }
    if (said >= 0) lyr.light(said);
  }

  function toPlatform() {
    setView('platform');
    boarding = false; platLines = 0; platGoal = Math.floor(rand(2, 4)); inStation = 0; stationX = 1.4;
    trnAnim?.cancel(); trn.style.transform = 'translateX(110%)';
    pname.textContent = STOPS[si % STOPS.length];
    statusTxt.textContent = 'On time';
  }
  toPlatform();

  const sprites = { key: '', blocks: null, b: [] };
  const streaks = new Map();
  function streak(c) {
    if (!streaks.has(c)) {
      const s = document.createElement('canvas'); s.width = 64; s.height = 4;
      const q = s.getContext('2d'); const gr = q.createLinearGradient(0, 0, 64, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c); q.fillStyle = gr; q.fillRect(0, 0, 64, 4);
      streaks.set(c, s);
    }
    return streaks.get(c);
  }
  function draw() {
    const { g, w, h } = cv;
    if (!w) return;
    const tunnel = line?.isGap;
    g.clearRect(0, 0, w, h);
    g.fillStyle = tunnel ? '#050403' : city.sky;
    g.fillRect(0, 0, w, h);
    if (tunnel) {
      for (let i = 0; i < 6; i++) {
        const x = ((i / 6 - t * 1.4) % 1 + 1) % 1 * w * 1.3 - w * 0.15;
        const gr = g.createRadialGradient(x, h * 0.3, 0, x, h * 0.3, h * 0.5);
        gr.addColorStop(0, 'rgba(255,200,120,.9)'); gr.addColorStop(1, 'transparent');
        g.fillStyle = gr; g.fillRect(x - h * 0.6, 0, h * 1.2, h);
      }
      return;
    }
    // each building, windows and all, is drawn once into its own little canvas and then just slid along
    const key = `${w}x${h}`;
    if (sprites.key !== key || sprites.blocks !== blocks) {
      sprites.key = key; sprites.blocks = blocks;
      sprites.b = blocks.map((b) => {
        const bw = Math.max(2, Math.round(b.w * w)), bh = Math.max(2, Math.round(h * b.h));
        const c = document.createElement('canvas'); c.width = bw; c.height = bh;
        const q = c.getContext('2d');
        q.fillStyle = `rgba(${city.blk}, ${0.6 + b.z * 0.4})`; q.fillRect(0, 0, bw, bh);
        q.fillStyle = `rgba(${city.win},.35)`;
        const sx = Math.round(rand(0, 40));
        for (let yy = 6; yy < bh - 6; yy += 9) for (let xx = 4; xx < bw - 4; xx += 8) if (((xx + sx) * 7 + yy * 13) % 5 < 1) q.fillRect(xx, yy, 3, 4);
        return c;
      });
    }
    blocks.forEach((b, i) => {
      const x = ((b.x - t * 0.05 * b.z) % 1 + 1) % 1 * w * 1.2 - w * 0.1;
      g.drawImage(sprites.b[i], Math.round(x), Math.round(h * (1 - b.h)));
    });
    // light streaks: one faded sprite per colour, stretched to length
    g.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      const x = ((L.x - t * 0.25 * L.z) % 1 + 1) % 1 * w;
      const len = 30 * L.z * speed;
      g.drawImage(streak(L.c), x, L.y * h, len, L.w * L.z);
    }
    g.globalCompositeOperation = 'source-over';
    // trackside posts whipping past, close to the glass
    g.fillStyle = 'rgba(12,14,20,.9)';
    for (let i = 0; i < 3; i++) {
      const x = ((i / 3 - t * 1.6) % 1 + 1) % 1 * w * 1.4 - w * 0.2;
      g.fillRect(x, 0, Math.max(6, w * 0.02), h);
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) {
      said = index;
      if (view === 'platform') { for (let i = 0; i <= index; i++) wordCells[i]?.forEach((c) => c.e.classList.add('sung')); tvmLyr?.light(index); }
      else { lyr?.light(index); if (progress) progress.style.width = Math.min(100, ((index + 1) / nWords) * 100) + '%'; }
    },
    onBeat(b) {
      lamp.classList.toggle('on', b.bar === 0 || b.level > 0.85);
      if (line?.isChorus && b.bar === 0) { car.classList.add('flick'); after(0.07, () => car.classList.remove('flick')); }
      if (b.bar === 0) bump = 1;
    },
    onTick({ dt, pos }) {
      const sec = Math.max(0, Math.floor((pos || 0) / 1000));
      if (sec !== lastSec) { lastSec = sec; bclk.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; }
      if (!dt) return;
      stepFlaps(dt);
      if (tq.length) { const due = tq.filter((q) => q.t <= flipClock); if (due.length) { tq = tq.filter((q) => q.t > flipClock); due.forEach((q) => { try { q.fn(); } catch (e) { console.error(e); } }); } }
      if (view === 'platform') { drawCrowd(dt); return; }
      const prev = speed;
      speed += (target - speed) * Math.min(1, dt * (inStation ? 0.7 : 0.9));
      const accel = (speed - prev) / dt;
      t += dt * speed;
      bump *= Math.pow(0.02, dt);
      sway += dt;
      // the platform slides in and stops; when we leave it slides away
      if (inStation) stationX += (0 - stationX) * Math.min(1, dt * 0.9);
      else if (stationX < 1.4) stationX -= dt * 1.2 * Math.max(0.2, speed);
      station.style.opacity = stationX > -1.4 && stationX < 1.4 ? '1' : '0';
      station.style.transform = `translateX(${(stationX * 100).toFixed(1)}%)`;
      if (!still) {
        const rock = Math.sin(sway * 2.1) * 0.12 * speed + Math.sin(sway * 5.3) * 0.05 * speed;
        car.style.transform = `rotate(${rock.toFixed(3)}deg) translateY(${(bump * 0.25 + Math.abs(Math.sin(sway * 9)) * 0.08 * speed).toFixed(3)}%)`;
        // straps swing against the acceleration, and with the rocking
        for (const s of straps) {
          const force = -accel * 9 + Math.sin(sway * 2.1 + s.i * 0.4) * 3 * speed + bump * (s.i % 2 ? 2 : -2);
          s.v += (force - s.a * 14 * s.k) * dt * 6;
          s.v *= Math.pow(0.2, dt);
          s.a += s.v * dt;
          s.s.style.transform = `rotate(${s.a.toFixed(2)}deg)`;
        }
      }
      draw();
    },
    onPause(p) {
      if (p) root.getAnimations({ subtree: true }).forEach((a) => { if (a.playState === 'running') { a.pause(); held.add(a); } });
      else { held.forEach((a) => { try { a.play(); } catch {} }); held.clear(); }
    },
    onTrack() { seq.next(); pics.track(); si = 0; setCity(0); markMap(); toPlatform(); history.length = 0; renderTimes(); flaps((ctx.track?.name || '').split(/\s+/), false, 400, true); },
    onReset() { txt.textContent = ''; refl.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); cv.destroy(); crowd.destroy(); active.clear(); trnAnim?.cancel(); tq = []; held.clear(); },
  };
}
