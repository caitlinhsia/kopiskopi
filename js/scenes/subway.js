// Night Train: the last train home, one continuous ride.
// It starts on a tiled platform: the split-flap departures board clatters
// each line in, the lightbox ad across the tracks carries another, and the
// station's enamel sign is named from the song. The train pulls in, its
// door sign lights up with a line, the doors open and the camera steps
// through them into the carriage: the amber sign over the door, the card ad
// above the seats, a line reflected in the dark window while the city
// streams past. Every few lines the train slows into a station (tiles slide
// to a stop in the windows), the doors open and we step back out onto the
// platform as the train pulls away. In the instrumental parts we drop into
// the tunnel and the camera swirls through the lights, then comes out at
// the light at the end, back at a new station.
import { el, css, rand, randi, pick, chance, clamp, sequencer, canvas, lyric, songPlaces, songBits, useFonts, fontReady } from './lib.js';

const WW = 1600, WH = 1000;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const UI = "'Inter Tight', system-ui, sans-serif";
const DOT = "'Doto', 'VT323', ui-monospace, monospace";
const ENAMEL = "'Overpass', 'Inter Tight', system-ui, sans-serif";
const SERIF = "'Playfair Display', Georgia, serif";
const HEAVY = "'Archivo Black', 'Inter Tight', sans-serif";
const TALL = "'Anton', 'Oswald', sans-serif";
const STOCK_STOPS = ['Old Market', 'Harbour Road', 'Lantern St', 'Riverside', 'Clock Tower', 'Night Bazaar', 'Hill Park', 'Fountain Gate', 'Bay Front', 'Last Stop'];
const LINES = ['#d4372c', '#1f8a4c', '#e8a100', '#2a64c8', '#8c3fb0', '#0f8f8a'];
// tile glazes, one per station: [face light, face dark, grout]
const TILES = [['#f2f0ea', '#e2dfd6', '#b9b5aa'], ['#e4ece8', '#d3ddd8', '#a6b2ac'], ['#efe7db', '#e0d5c4', '#b8ab98'], ['#e7e9ef', '#d7dae3', '#a9adba'], ['#eee9d6', '#e0d9c0', '#b6ae92']];
const CITIES = [
  { sky: ['#05070f', '#141a2e'], blk: '#0b0f1c', win: ['#ffd28a', '#ffefc2', '#9fd3ff'], trail: ['#ffcf7a', '#ff9a5b', '#fff1d0'] },
  { sky: ['#0c0414', '#2a0f33'], blk: '#14071a', win: ['#ff5fb8', '#7af0ff', '#ffb3e6'], trail: ['#ff4fb0', '#7af0ff', '#b18cff'] },
  { sky: ['#03111a', '#0d2c36'], blk: '#061820', win: ['#8ff7e0', '#ffe9a8', '#5fd0ff'], trail: ['#8ff7e0', '#5fd0ff', '#ffffff'] },
  { sky: ['#120a04', '#33200e'], blk: '#1a0f06', win: ['#ffb35c', '#ffd8a0', '#ff7b3a'], trail: ['#ffb35c', '#ff7b3a', '#fff3d6'] },
];
// blend two #rrggbb colours (t = share of a)
const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// glazed subway tile: thin grout, a soft bevel (light top edge, shadowed bottom) and a glaze sheen, at real scale
const tileSvg = ([a, b, g]) => { const t = (x, y) => `<g transform='translate(${x} ${y})'><rect width='59' height='29' rx='1.6' fill='url(#t)'/><rect x='.6' y='.6' width='57.8' height='27.8' rx='1.3' fill='none' stroke='#fff' stroke-opacity='.55' stroke-width='1'/><path d='M1.5 28.2h56' stroke='#000' stroke-opacity='.16' stroke-width='1.2'/><ellipse cx='20' cy='8' rx='16' ry='4' fill='#fff' fill-opacity='.28'/></g>`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='60'><defs><linearGradient id='t' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='120' height='60' fill='${g}'/>${t(.5, .5)}${t(60.5, .5)}${t(-29.5, 30.5)}${t(30.5, 30.5)}${t(90.5, 30.5)}</svg>`)}")`; };

css('subway', `
.sc-train { background: #07080b; overflow: hidden; }
.sc-train .stg { position: absolute; inset: 0; overflow: hidden; background: #07080b; }
.sc-train .stg.off { visibility: hidden; }
.sc-train .stg.top { z-index: 3; }
/* the lens: light falls off toward the corners and a fine grain sits over everything, so the stations read as photographed, not drawn */
.sc-train .stg::after { content: ''; position: absolute; inset: 0; z-index: 6; pointer-events: none;
  background: radial-gradient(130% 110% at 50% 45%, transparent 52%, rgba(6,5,4,.42) 100%), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 180px 180px; opacity: .9; }
.sc-train .stg.tn::after { background: radial-gradient(130% 110% at 50% 45%, transparent 40%, rgba(0,0,0,.5) 100%), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 180px 180px; }
.sc-train .wd { position: absolute; left: 0; top: 0; width: ${WW}px; height: ${WH}px; transform-origin: 0 0; will-change: transform; }
.sc-train .wd > * { position: absolute; }
.sc-train .kk-lyric { display: flex; flex-wrap: wrap; align-content: center; justify-content: center; text-align: center; }

/* ---------- platform ---------- */
.sc-train .pl .ceil { left: 0; top: 0; width: ${WW}px; height: 92px;
  /* the station roof: steel cross-beams catching the lamp light, a cable tray, and the dark beyond */
  background:
    linear-gradient(transparent 70px, #2a2d31 70px 73px, #121418 73px 78px, rgba(0,0,0,.5) 78px 80px, transparent 80px),
    linear-gradient(90deg, transparent 0 210px, #23262b 210px 214px, #33373c 214px 230px, #15171a 230px 236px, transparent 236px) 0 0 / 440px 100%,
    radial-gradient(14% 90% at 16% 60%, rgba(255,244,214,.12), transparent 70%), radial-gradient(14% 90% at 43% 60%, rgba(255,244,214,.12), transparent 70%), radial-gradient(14% 90% at 71% 60%, rgba(255,244,214,.12), transparent 70%),
    linear-gradient(#08090b, #16181c 70%, #1d2025); }
.sc-train .pl .ceil::after { content: ''; position: absolute; left: 0; right: 0; bottom: -10px; height: 10px; background: linear-gradient(rgba(0,0,0,.35), transparent); }
/* a fluorescent batten: metal housing with a diffuser that glows, hung on two short rods */
.sc-train .pl .ceil i { position: absolute; top: 40px; width: 280px; height: 14px; border-radius: 3px;
  background: linear-gradient(#5b5f64, #2b2e32 30%, transparent 30%), linear-gradient(#ffffff, #f4f1e6 60%, #d9d4c4);
  box-shadow: 0 0 0 1px #3a3d42, 0 0 22px 6px rgba(255,247,222,.38), 0 18px 60px 18px rgba(255,244,214,.12); }
.sc-train .pl .ceil i::before, .sc-train .pl .ceil i::after { content: ''; position: absolute; bottom: 100%; width: 3px; height: 40px; background: #3b3f44; }
.sc-train .pl .ceil i::before { left: 30px; } .sc-train .pl .ceil i::after { right: 30px; }
.sc-train .pl .wall { left: 0; top: 92px; width: ${WW}px; height: 548px; background-size: 84px 42px; }
.sc-train .pl .wall::after { content: ''; position: absolute; inset: 0; background:
  radial-gradient(22% 46% at 18% 0%, rgba(255,248,226,.32), transparent 70%), radial-gradient(22% 46% at 52% 0%, rgba(255,248,226,.3), transparent 70%), radial-gradient(22% 46% at 86% 0%, rgba(255,248,226,.3), transparent 70%),
  linear-gradient(rgba(20,16,10,.42), transparent 18%, transparent 62%, rgba(40,32,22,.28) 86%, rgba(10,8,6,.6)),
  radial-gradient(120% 80% at 50% 0%, transparent 40%, rgba(0,0,0,.38)); }
.sc-train .pl .band { left: 0; top: 156px; width: ${WW}px; height: 12px; background: linear-gradient(color-mix(in srgb, var(--ln) 88%, #fff), color-mix(in srgb, var(--ln) 80%, #000)); box-shadow: 0 2px 0 rgba(0,0,0,.18), inset 0 1px 0 rgba(255,255,255,.25); }
.sc-train .pl .nm { left: 640px; top: 214px; width: 360px; height: 92px; border-radius: 3px; display: grid; place-items: center;
  background: linear-gradient(172deg, rgba(255,255,255,.09) 0 38%, transparent 38%), linear-gradient(#22304a, #172137 60%, #121a2c);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.12), 0 0 0 5px #a9adb0, 0 0 0 6px #6c7074, 0 -1px 0 6px rgba(255,255,255,.5), 0 14px 22px -6px rgba(0,0,0,.5), 0 3px 4px rgba(0,0,0,.3);
  color: #f4f2ea; font: 800 40px/1 ${ENAMEL}; letter-spacing: .04em; text-transform: uppercase; white-space: nowrap; }
.sc-train .pl .nm::before { content: ''; position: absolute; left: 22px; top: 50%; width: 30px; height: 30px; translate: 0 -50%; border-radius: 50%; border: 5px solid var(--ln); box-shadow: 0 0 8px color-mix(in srgb, var(--ln) 60%, transparent); }
.sc-train .pl .nm { overflow: hidden; padding: 0 20px 0 68px; }
.sc-train .pl .nm span { display: block; text-align: center; line-height: 1; max-width: 100%; }
.sc-train .pl .nm span.two { white-space: normal; text-wrap: balance; }
.sc-train .pl .mouth { left: 1470px; top: 250px; width: 170px; height: 400px; border-radius: 170px 0 0 0; overflow: hidden;
  /* into the tube: a red signal on the wall, the lining rings receding and catching a little station light, the portal in cast concrete */
  background: radial-gradient(6px 6px at 34% 40%, #ff5a44, #d0281c 60%, transparent 100%), radial-gradient(26px 26px at 34% 40%, rgba(255,70,50,.35), transparent 70%),
    linear-gradient(transparent 38.6%, #1a1a1c 38.6% 41.4%, transparent 41.4%) 30% 0 / 20px 100% no-repeat,
    repeating-radial-gradient(circle at 118% 64%, rgba(200,190,170,.05) 0 2px, transparent 2px 30px),
    radial-gradient(60% 40% at 92% 78%, rgba(255,190,120,.16), transparent 70%), linear-gradient(90deg, #121214, #050506 40%, #000);
  box-shadow: inset 18px 14px 40px rgba(0,0,0,.9), -3px 0 0 #3e3c38, -15px 0 0 #8d897f, -16px 0 0 #615e57, -18px 4px 16px rgba(0,0,0,.4); }
/* tunnel lamps receding into the dark */
.sc-train .pl .mouth::before { content: ''; position: absolute; left: 40%; top: 46%; width: 60%; height: 4px; background: radial-gradient(circle, rgba(255,214,150,.9) 0 1.5px, transparent 2.5px) 0 0 / 22px 4px; filter: blur(.4px); opacity: .55; }
.sc-train .pl .mouth::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 40px; background: linear-gradient(transparent, rgba(180,180,180,.08)); }
.sc-train .pl .ad { left: 1040px; top: 228px; width: 400px; height: 270px; border-radius: 3px; padding: 10px; display: grid; grid-template-columns: 1fr;
  background: linear-gradient(135deg, #c9ccd0, #8d9196 22%, #b9bcc1 50%, #7c8085 78%, #a9adb2); /* brushed aluminium lightbox frame */
  box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 -1px 0 rgba(0,0,0,.4), 0 2px 3px rgba(0,0,0,.3), 0 14px 30px rgba(0,0,0,.32), 0 0 80px rgba(255,250,235,.22); }
/* the glass over the print: one soft reflection of the ceiling tubes */
.sc-train .pl .ad::after { content: ''; position: absolute; inset: 10px; pointer-events: none; background: linear-gradient(104deg, transparent 18%, rgba(255,255,255,.16) 24%, rgba(255,255,255,.04) 34%, transparent 40%), linear-gradient(rgba(255,255,255,.07), transparent 30%); box-shadow: inset 0 0 0 1px rgba(0,0,0,.25), inset 0 0 18px rgba(0,0,0,.18); }
/* the whole cover as a small square in the credit line, as on a real album poster (a slice of it read as a broken print) */
.sc-train .pl .ad .im { position: absolute; left: 26px; bottom: 22px; width: 46px; height: 46px; z-index: 1; background: #222 center / cover; border-radius: 1px; box-shadow: 0 0 0 1px rgba(0,0,0,.15), 0 2px 5px rgba(0,0,0,.28); }
.sc-train .pl .ad .tx { position: relative; background: linear-gradient(#fbf8f0, #efe8d8); border-radius: 2px; padding: 16px 16px 70px; display: grid; }
.sc-train .pl .ad .tx .kk-lyric { color: #17171a; }
.sc-train .pl .ad .tx small { position: absolute; left: 72px; right: 16px; bottom: 30px; font: 600 11px/1 ${UI}; letter-spacing: .14em; text-transform: uppercase; color: #8a8478; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-train .pl .ad.ink .tx { background: linear-gradient(#17181b, #0d0d0f); }
.sc-train .pl .ad.ink .tx .kk-lyric { color: #f3efe5; }
.sc-train .pl .ad.col .tx { background: color-mix(in srgb, var(--ln) 58%, #000); } /* darkened, so white type holds on a yellow line too */
.sc-train .pl .ad.col .tx .kk-lyric, .sc-train .pl .ad.col .tx small { color: #fff; }
.sc-train .pl .pit { left: 0; top: 640px; width: ${WW}px; height: 84px; background: linear-gradient(#0c0c0d, #19191a 60%, #0e0e0f); }
.sc-train .pl .pit::before, .sc-train .pl .pit::after { content: ''; position: absolute; left: 0; right: 0; height: 7px; border-radius: 3px; background: linear-gradient(#d9dadb, #6e7072); }
.sc-train .pl .pit::before { top: 36px; } .sc-train .pl .pit::after { top: 64px; }
.sc-train .pl .floor { left: 0; top: 724px; width: ${WW}px; height: 276px; background: radial-gradient(9% 60% at 14% 22%, rgba(255,246,222,.16), transparent 70%), radial-gradient(9% 60% at 40% 22%, rgba(255,246,222,.16), transparent 70%), radial-gradient(9% 60% at 66% 22%, rgba(255,246,222,.16), transparent 70%), radial-gradient(9% 60% at 92% 22%, rgba(255,246,222,.16), transparent 70%), linear-gradient(rgba(0,0,0,.45), transparent 20%), linear-gradient(transparent 0 30%, rgba(0,0,0,.22) 30% 30.4%, transparent 30.4% 52%, rgba(0,0,0,.2) 52% 52.6%, transparent 52.6% 82%, rgba(0,0,0,.18) 82% 82.9%, transparent 82.9%), linear-gradient(90deg, transparent 0 calc(100% - 1px), rgba(0,0,0,.08) calc(100% - 1px)) 0 0 / 440px 100%, url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.55' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 240px 240px, linear-gradient(#5f5d58, #45433f 40%, #262523); }
.sc-train .pl .edge { left: 0; top: 724px; width: ${WW}px; height: 46px;
  /* tactile paving: raised domes lit from the ceiling (a highlight on top, a shadow beneath), worn a little toward the edge */
  background: radial-gradient(circle at 50% 38%, rgba(255,240,190,.38) 0 1.1px, rgba(244,198,58,1) 2.2px 3.4px, rgba(120,84,0,.45) 4.4px, transparent 5px) 0 2px / 14px 14px,
    linear-gradient(rgba(255,255,255,.18), transparent 30%, rgba(0,0,0,.12)), linear-gradient(#eab623, #cf9d10);
  box-shadow: 0 6px 10px rgba(0,0,0,.35); }
/* the coping stone along the edge: pale concrete with a dark lip where it overhangs the track */
.sc-train .pl .edge::before { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 12px; background: linear-gradient(#f0ece3, #c9c4b9 70%, #8f8a80); box-shadow: 0 -3px 0 #2a2826, 0 -5px 6px rgba(0,0,0,.4); }
/* the departures board, hanging from the ceiling */
/* a real split-flap board: an anodised aluminium case with screwed corners, a recessed black face behind glass,
   flaps with a lighter upper leaf, a hinge gap and a darker lower leaf, set in a condensed station face */
.sc-train .pl .bd { left: 120px; top: 108px; width: 460px; height: 252px; border-radius: 6px; z-index: 5; padding: 16px 20px;
  background:
    radial-gradient(circle at 9px 9px, #9aa0a8 1.5px, #3c4046 2.2px, transparent 3px),
    radial-gradient(circle at calc(100% - 9px) 9px, #9aa0a8 1.5px, #3c4046 2.2px, transparent 3px),
    radial-gradient(circle at 9px calc(100% - 9px), #9aa0a8 1.5px, #3c4046 2.2px, transparent 3px),
    radial-gradient(circle at calc(100% - 9px) calc(100% - 9px), #9aa0a8 1.5px, #3c4046 2.2px, transparent 3px),
    linear-gradient(#4a4e55, #2a2d32 8px, #23262a calc(100% - 8px), #16181b);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -1px 0 rgba(0,0,0,.6), 0 2px 0 #0d0e10, 0 22px 40px rgba(0,0,0,.5);
  display: grid; grid-template-rows: 22px 1fr 22px; gap: 10px; }
/* the black face, set into the case, and the glass over it catching the station lights */
.sc-train .pl .bd > .fc { position: absolute; inset: 9px; border-radius: 3px; pointer-events: none; z-index: -1;
  background: linear-gradient(#0c0d0f, #111215); box-shadow: inset 0 3px 8px rgba(0,0,0,.9), inset 0 0 0 1px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.08); }
.sc-train .pl .bd > .gl { position: absolute; inset: 9px; border-radius: 3px; pointer-events: none; z-index: 2;
  background: linear-gradient(118deg, rgba(255,255,255,.07) 0 22%, rgba(255,255,255,0) 22.2% 64%, rgba(255,255,255,.035) 64.2% 72%, rgba(255,255,255,0) 72.2%),
    linear-gradient(rgba(255,255,255,.05), transparent 30%); }
.sc-train .pl .bd { isolation: isolate; }
.sc-train .pl .bd::before, .sc-train .pl .bd::after { content: ''; position: absolute; top: -108px; width: 8px; height: 108px; background: linear-gradient(90deg, #3a3d42, #a3a8af 45%, #5c6066 70%, #2e3135); }
.sc-train .pl .bd::before { left: 60px; } .sc-train .pl .bd::after { right: 60px; }
.sc-train.slim .pl .bd { scale: .88; transform-origin: 50% 0; }
.sc-train .pl .bd .hd, .sc-train .pl .bd .ft { display: flex; justify-content: space-between; align-items: center; font: 600 14px/1 'Barlow Condensed', ${UI}; letter-spacing: .14em; text-transform: uppercase; color: #f0f0ea; }
.sc-train .pl .bd .hd span:last-child { font-variant-numeric: tabular-nums; padding: 3px 6px; border-radius: 2px; background: linear-gradient(#2a2c30 0 49%, #000 49% 51%, #1c1d21 51%); color: #ffb340; letter-spacing: .08em; }
.sc-train .pl .bd .ft { color: #8d929a; font-weight: 500; }
.sc-train .pl .bd .ft b { color: #f0f0ea; font-weight: 600; }
.sc-train .grid { display: grid; gap: 4px 3px; align-content: center; justify-content: center; }
.sc-train .grid i { position: relative; display: grid; place-items: center; font-style: normal; color: #f1efe6; font-weight: 600; font-family: 'Barlow Condensed', ${UI}; border-radius: 2px;
  background: linear-gradient(#303237, #26282c 48%, #050506 48% 52%, #1f2024 52%, #18191c);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -1px 0 rgba(0,0,0,.6), 0 1px 1px rgba(0,0,0,.7); }
/* the hinge: a dark gap across the middle, and the pins at each side */
.sc-train .grid i::after { content: ''; position: absolute; left: -1px; right: -1px; top: calc(50% - .5px); height: 1px; background: rgba(0,0,0,.9); box-shadow: 0 1px 0 rgba(255,255,255,.05); }
.sc-train .grid i::before { content: ''; position: absolute; left: -2px; right: -2px; top: calc(50% - 2px); height: 4px; background: linear-gradient(90deg, #44474d 0 2px, transparent 2px calc(100% - 2px), #44474d calc(100% - 2px)); }
.sc-train .grid i.lit { color: #ffb340; }
.sc-train .grid.amb i { color: #ffcf6a; }
.sc-train .grid.amb i.lit { color: #fff; }
/* the train */
.sc-train .pl .tr { left: -120px; top: 236px; width: 1840px; height: 452px; z-index: 3; border-radius: 10px 10px 4px 4px;
  background:
    linear-gradient(90deg, transparent 0 calc(50% - 1px), rgba(0,0,0,.28) calc(50% - 1px) 50%, rgba(255,255,255,.18) 50% calc(50% + 1px), transparent calc(50% + 1px)) 0 0 / 460px 100%,
    linear-gradient(transparent 0 86px, rgba(0,0,0,.22) 86px 87px, rgba(255,255,255,.2) 87px 88px, transparent 88px 284px, rgba(0,0,0,.22) 284px 285px, rgba(255,255,255,.16) 285px 286px, transparent 286px),
    repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 4px),
    linear-gradient(#5e6368, #b6bbbf 5%, #d9dcde 14%, #c3c7ca 36%, #a7acb0 62%, #7e8388 84%, #4c5054);
  box-shadow: inset 0 -40px 50px rgba(0,0,0,.42), inset 0 2px 0 rgba(255,255,255,.35), 0 26px 22px -8px rgba(0,0,0,.65), 0 60px 80px rgba(0,0,0,.35); }
/* the platform's ceiling lamps caught in the curved, brushed steel near the roof */
.sc-train .pl .tr::before { content: ''; position: absolute; left: 0; right: 0; top: 8px; height: 70px; pointer-events: none; border-radius: inherit;
  background: radial-gradient(160px 14px at 50% 30%, rgba(255,255,255,.55), rgba(255,255,255,0) 70%) 0 0 / 460px 100% repeat-x,
    radial-gradient(260px 34px at 50% 40%, rgba(255,255,250,.18), rgba(255,255,255,0) 70%) 0 0 / 460px 100% repeat-x; mix-blend-mode: screen; }
/* the underframe: a darker skirt along the bottom with the platform edge's shadow */
.sc-train .pl .tr::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 46px; pointer-events: none; border-radius: 0 0 4px 4px;
  background: linear-gradient(rgba(255,255,255,.12) 0 1px, rgba(0,0,0,.25) 1px 2px, transparent 2px), linear-gradient(#55595e, #2b2e32); }
/* the car number and the line roundel by the door, small and printed, as on a real carriage */
.sc-train .pl .tr .no { position: absolute; left: 1250px; top: 348px; display: flex; align-items: center; gap: 8px; font: 600 15px/1 'Barlow Condensed', ${UI}; letter-spacing: .12em; color: #2c3035; opacity: .8; }
.sc-train .pl .tr .no i { width: 16px; height: 16px; border-radius: 50%; box-shadow: inset 0 0 0 3px var(--ln); }
.sc-train .pl .tr.away { visibility: hidden; }
.sc-train .pl .tr .stripe { position: absolute; left: 0; right: 0; top: 292px; height: 34px;
  /* the livery: a wide band in the line colour with a hairline pinstripe under it, the way a real fleet is painted */
  background: linear-gradient(rgba(255,255,255,.22), transparent 30%, rgba(0,0,0,.18)) 0 0 / 100% 26px no-repeat, linear-gradient(transparent 26px, rgba(0,0,0,.25) 26px 27px, transparent 27px 30px, color-mix(in srgb, var(--ln) 80%, #000) 30px 32px, transparent 32px), linear-gradient(color-mix(in srgb, var(--ln) 88%, #fff), color-mix(in srgb, var(--ln) 78%, #000)) 0 0 / 100% 26px no-repeat; }
/* flush glazing: one dark band of tinted glass along the car, the windows lit inside it, the platform lamps reflected across it */
.sc-train .pl .tr .gz { position: absolute; left: 0; right: 0; top: 98px; height: 178px;
  background: radial-gradient(120px 10px at 50% 14px, rgba(255,255,255,.32), transparent 70%) 0 0 / 460px 100% repeat-x, linear-gradient(104deg, transparent 30%, rgba(255,255,255,.05) 30% 36%, transparent 36%) 0 0 / 460px 100%, linear-gradient(#24282e, #101317 40%, #07090b);
  box-shadow: inset 0 2px 0 rgba(0,0,0,.6), inset 0 -1px 0 rgba(255,255,255,.18), 0 1px 0 rgba(255,255,255,.35), 0 -1px 0 rgba(0,0,0,.35); }
.sc-train .pl .tr .bt { position: absolute; left: 1002px; top: 356px; width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #b8ffcf, #2fbf63 55%, #127a3b); box-shadow: 0 0 0 3px #2b2f33, 0 0 0 4px #8b9095, 0 0 10px 2px rgba(80,230,130,.55); }
.sc-train .pl .tr .w { position: absolute; top: 104px; width: 312px; height: 166px; border-radius: 2px; overflow: hidden; opacity: .92;
  /* through tinted glass, the lit carriage: the ceiling light, the far side's dark windows with the tunnel wall beyond,
     grab poles and the tops of the seat backs, all softened the way a window reads from the platform */
  background:
    linear-gradient(transparent 7%, rgba(255,252,236,.95) 8% 10%, transparent 11%),
    radial-gradient(90% 26% at 50% 9%, rgba(255,250,230,.45), transparent 70%),
    linear-gradient(90deg, transparent 18%, rgba(235,238,240,.75) 18.4% 19.6%, transparent 20% 79%, rgba(235,238,240,.6) 79.4% 80.4%, transparent 80.8%),
    linear-gradient(transparent 66%, color-mix(in srgb, var(--ln) 32%, #55575c) 68.5%, color-mix(in srgb, var(--ln) 34%, #2a2c30) 71%, color-mix(in srgb, var(--ln) 22%, #15161a)),
    repeating-linear-gradient(90deg, rgba(34,40,52,0) 0, rgba(34,40,52,.7) 8px 84px, rgba(34,40,52,0) 92px 124px) 14px 30% / 100% 34% no-repeat,
    linear-gradient(rgba(0,0,0,0) 28%, rgba(0,0,0,.08) 30% 64%, rgba(0,0,0,0) 66%),
    linear-gradient(#cfccc2, #b9b6ac 60%, #8d8a82);
  box-shadow: inset 0 0 0 2px #0b0d10, inset 0 10px 22px rgba(0,0,0,.6), inset 0 -10px 18px rgba(0,0,0,.35); }
.sc-train .pl .tr .w::before { content: ''; position: absolute; left: 0; right: 0; top: 30px; height: 3px; background: rgba(200,205,208,.45); filter: blur(.6px); }
.sc-train .pl .tr .w::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 12%, rgba(255,250,235,.35) 13%, transparent 15%), linear-gradient(104deg, rgba(255,255,255,.16), transparent 26%, transparent 64%, rgba(255,255,255,.07) 70%, transparent 80%), linear-gradient(rgba(20,26,34,.34), rgba(14,18,24,.52)); backdrop-filter: none; }
.sc-train .pl .tr .dr { position: absolute; left: 1030px; top: 92px; width: 180px; height: 360px; overflow: hidden; border-radius: 3px 3px 0 0; z-index: 1;
  background: radial-gradient(80% 26% at 50% 3%, rgba(240,244,236,.8), transparent 70%), linear-gradient(transparent 62%, #2a2d33 62% 64%, #1a1c21), linear-gradient(#c9ccc6, #8a8f8a 50%, #4a4e52); box-shadow: inset 0 0 0 4px #2a2e33, inset 0 30px 40px rgba(0,0,0,.25); }
.sc-train .pl .tr .dr .pole { position: absolute; left: 50%; top: 0; bottom: 0; width: 10px; translate: -50% 0; background: linear-gradient(90deg, #8c9094, #f2f3f4, #8c9094); }
.sc-train .pl .tr .dr .lf { position: absolute; top: 0; bottom: 0; width: 50%; background: repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 4px), linear-gradient(#9da2a6, #cfd2d4 12%, #b4b8bb 50%, #84898d); transition: transform .9s cubic-bezier(.6,0,.3,1); }
.sc-train .pl .tr .dr .lf::before { content: ''; position: absolute; left: 18px; right: 18px; top: 20px; height: 196px; border-radius: 3px; background: linear-gradient(transparent 12%, rgba(255,250,235,.3) 13%, transparent 15%), linear-gradient(104deg, rgba(255,255,255,.14), transparent 30%), radial-gradient(80% 30% at 50% 0, rgba(236,240,232,.5), transparent 70%), linear-gradient(#7f847f, #4f5450 60%, #26292d); box-shadow: inset 0 0 0 4px #1d2023; }
.sc-train .pl .tr .dr .lf.l { left: 0; box-shadow: inset -2px 0 0 #3a3f44; } .sc-train .pl .tr .dr .lf.r { right: 0; box-shadow: inset 2px 0 0 #3a3f44; }
.sc-train .pl .tr .dr.open .lf.l { transform: translateX(-100%); } .sc-train .pl .tr .dr.open .lf.r { transform: translateX(100%); }
.sc-train .led { border-radius: 6px; background: radial-gradient(70% 90% at 50% 50%, #140d06, #050403); box-shadow: inset 0 0 0 3px #1c1d20, inset 0 0 0 4px #3a3c40, 0 0 0 1px #0a0a0b, 0 6px 14px rgba(0,0,0,.35); }
/* the LED matrix: every glyph is lit through a grid of pits, behind a sheet of smoked acrylic */
.sc-train .led::after { content: ''; position: absolute; inset: 4px; border-radius: 3px; pointer-events: none; z-index: 2;
  background: linear-gradient(170deg, rgba(255,255,255,.09), transparent 38%), radial-gradient(circle, transparent 1.05px, rgba(4,3,2,.62) 1.55px) 0 0 / 4px 4px; }
.sc-train .led .kk-lyric { color: #ffab2e; text-shadow: 0 0 8px rgba(255,150,30,.7), 0 0 22px rgba(255,120,10,.3); }
.sc-train .led .kk-lyric .lw.wait { opacity: 0; }
.sc-train .kk-lyric .ap { font-style: normal; display: inline-block; margin: 0 -.28em; }
.sc-train .led.amb .kk-lyric { color: #ffc35a; text-shadow: 0 0 8px rgba(255,170,50,.75), 0 0 22px rgba(255,140,20,.35); }
.sc-train .led > div { position: absolute; inset: 8px 16px; }
.sc-train .led .idle { display: grid; place-items: center; height: 100%; font: 900 30px/1 ${DOT}; color: #ffab2e; text-transform: uppercase; align-self: center; text-align: center; text-shadow: 0 0 10px rgba(255,150,30,.5); opacity: .9; }
.sc-train .pl .tr .led { position: absolute; left: 900px; top: -6px; width: 440px; height: 112px; }

/* ---------- carriage ---------- */
.sc-train .ca .back { left: 0; top: 0; width: ${WW}px; height: ${WH}px;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.28) 0 2px, rgba(255,255,255,.08) 2px 3px, transparent 3px 7px) 0 706px / 100% 16px no-repeat, linear-gradient(transparent 0 640px, rgba(0,0,0,.14) 640px 641px, rgba(255,255,255,.18) 641px 642px, transparent 642px), radial-gradient(90% 40% at 50% 0, rgba(240,248,250,.5), transparent 70%), repeating-linear-gradient(90deg, transparent 0 318px, rgba(0,0,0,.08) 318px 320px, rgba(255,255,255,.22) 320px 321px), linear-gradient(#d9dcd9, #c2c5c1 45%, #8f938f 85%, #6e726f); }
.sc-train .ca .ceil { left: 0; top: 0; width: ${WW}px; height: 118px; box-shadow: 0 10px 24px rgba(0,0,0,.18);
  /* the curved ceiling: air-vent slots either side of the light, the panel joins, and the curve darkening where it meets the wall */
  background:
    repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 3px, transparent 3px 9px) 0 18px / 100% 8px no-repeat,
    repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 3px, transparent 3px 9px) 0 76px / 100% 8px no-repeat,
    linear-gradient(90deg, transparent 0 calc(25% - 1px), rgba(0,0,0,.12) calc(25% - 1px) 25%, transparent 25%) 0 0 / 400px 100%,
    linear-gradient(#c2c5c1, #b3b6b2 60%, #8f928e); }
/* on a tall phone the room drops a little: the curved roof carries on above, darker as it bends away, instead of a flat grey band */
.sc-train .ca .ceil::before { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 460px; background: repeating-linear-gradient(90deg, rgba(0,0,0,.1) 0 3px, transparent 3px 9px) 0 calc(100% - 40px) / 100% 8px no-repeat, linear-gradient(#2c2e2d, #6f726e 60%, #b9bcb8); }
/* the steel grab rail running the length of the car under the ceiling, catching the light along its top */
.sc-train .ca .ceil::after { content: ''; position: absolute; left: 0; right: 0; top: 102px; height: 7px; border-radius: 4px;
  background: linear-gradient(#ffffff, #b9bdc1 45%, #6f7479 80%, #9ea3a8); box-shadow: 0 3px 4px rgba(0,0,0,.22); }
.sc-train .ca .ceil i { position: absolute; left: 80px; right: 80px; top: 36px; height: 30px; border-radius: 4px; background: repeating-linear-gradient(rgba(200,220,225,.0) 0 5px, rgba(190,212,218,.35) 5px 6px), radial-gradient(70% 140% at 50% 50%, #ffffff 50%, #e3f1f4); box-shadow: inset 0 0 6px rgba(160,190,200,.5), 0 0 0 4px #7d8280, 0 0 0 5px #5e6260, 0 0 26px 8px rgba(240,250,252,.85), 0 0 80px 30px rgba(230,245,248,.35), 0 60px 120px 40px rgba(230,245,248,.18); transition: opacity .06s; }
.sc-train .ca.flick .ceil i { opacity: .25; }
.sc-train .ca .cv { left: 60px; top: 252px; width: 1480px; height: 360px; }
.sc-train .ca .cv canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-train .ca .pil { top: 240px; height: 380px; background: linear-gradient(rgba(255,255,255,.18), transparent 30%, rgba(0,0,0,.16)), linear-gradient(90deg, #a9a59b, #d6d3ca 22%, #e6e3da 45%, #c4c0b5 75%, #9e9a90); box-shadow: inset 6px 0 10px -6px rgba(0,0,0,.35), inset -6px 0 10px -6px rgba(0,0,0,.35); }
.sc-train .ca .fr { top: 252px; height: 360px; border-radius: 18px; box-shadow: inset 0 0 0 10px #3a3e43, inset 0 0 0 13px #6b7076, inset 0 14px 30px rgba(0,0,0,.45); pointer-events: none; }
.sc-train .ca .fr::after { content: ''; position: absolute; inset: 13px; border-radius: 8px; background: linear-gradient(110deg, rgba(255,255,255,.1) 0 10%, transparent 10% 40%, rgba(255,255,255,.05) 40% 43%, transparent 43%); }
.sc-train .ca .refl { left: 1100px; top: 286px; width: 380px; height: 230px; }
/* the glass is dark behind the reflection even when a lit platform slides past outside */
.sc-train .ca .refl { z-index: 0; } /* its own layer, so the dark glass sits under the words */
/* the dark glass behind the words: painted on the box itself (a pseudo-element hanging past its edges counted as overflow and shrank every line to the minimum) */
.sc-train .ca .refl { background: radial-gradient(farthest-side, rgba(8,10,16,.7), rgba(8,10,16,.45) 72%, transparent); transition: opacity .3s; }
.sc-train .ca .refl:empty { opacity: 0; } /* no smudge on the glass when there are no words on it */
.sc-train .ca .refl .kk-lyric { color: rgba(255,255,255,.92); text-shadow: 0 0 18px rgba(255,255,255,.25); }
.sc-train .ca .refl .kk-lyric .lw.wait { opacity: 0; }
/* a bench seat in three parts: the backrest under the window, the seat pan seen from just above (lighter, foreshortened),
   its rolled front edge, and the dark gap underneath down to the floor */
/* two moulded seats per bench, cantilevered off the wall: each backrest contoured and upholstered, a seat pan seen from just above,
   a steel beam under them and the floor and wall showing through underneath, as on a modern metro car */
.sc-train .ca .seat { top: 540px; height: 200px; --mq: color-mix(in srgb, var(--ln) 38%, #3a3d44); }
.sc-train .ca .seat .bk, .sc-train .ca .seat .pn { position: absolute; width: calc(50% - 6px); }
.sc-train .ca .seat .bk { top: 0; height: 112px; border-radius: 16px 16px 8px 8px;
  background:
    repeating-linear-gradient(45deg, rgba(255,255,255,.045) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(0,0,0,.09) 0 2px, transparent 2px 5px),
    radial-gradient(60% 80% at 50% 45%, rgba(255,255,255,.1), transparent 70%),
    linear-gradient(90deg, rgba(0,0,0,.35), transparent 12% 88%, rgba(0,0,0,.35)),
    linear-gradient(var(--mq), color-mix(in srgb, var(--ln) 26%, #1c1e23));
  box-shadow: inset 0 2px 0 rgba(255,255,255,.18), inset 0 12px 14px -8px rgba(255,255,255,.1), inset 0 -8px 10px -6px rgba(0,0,0,.4), 0 6px 10px rgba(0,0,0,.25); }
.sc-train .ca .seat .bk::after { content: ''; position: absolute; left: 14%; right: 14%; top: 22px; bottom: 16px; border-radius: 10px; box-shadow: inset 0 1px 0 rgba(0,0,0,.3), 0 1px 0 rgba(255,255,255,.06); }
.sc-train .ca .seat .pn { top: 114px; height: 30px; border-radius: 6px 6px 12px 12px;
  background: repeating-linear-gradient(45deg, rgba(255,255,255,.05) 0 2px, transparent 2px 5px), linear-gradient(90deg, rgba(0,0,0,.22), transparent 10% 90%, rgba(0,0,0,.22)),
    linear-gradient(color-mix(in srgb, var(--ln) 50%, #5a5d64), color-mix(in srgb, var(--ln) 38%, #3a3c42) 70%, color-mix(in srgb, var(--ln) 20%, #1d1f23));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.2), 0 8px 10px -2px rgba(0,0,0,.45); }
.sc-train .ca .seat .r { left: calc(50% + 6px); }
/* the steel beam the seats hang from, and their shadow on the wall below */
.sc-train .ca .seat::before { content: ''; position: absolute; left: 4%; right: 4%; top: 146px; height: 10px; border-radius: 2px;
  background: linear-gradient(#9aa0a5, #5d6267 60%, #3a3e42); box-shadow: 0 3px 4px rgba(0,0,0,.35); }
.sc-train .ca .seat::after { content: ''; position: absolute; left: 0; right: 0; top: 150px; bottom: 0; pointer-events: none;
  background: radial-gradient(60% 90% at 50% 0, rgba(0,0,0,.38), transparent 75%); }
.sc-train .ca .floor { left: 0; top: 740px; width: ${WW}px; height: 260px;
  /* speckled vinyl: the ceiling light's long reflection, a threshold plate with a yellow edge in front of the doors, and fine flecks */
  background:
    linear-gradient(90deg, transparent 590px, #8a8f94 590px 1010px, transparent 1010px) 0 0 / 100% 14px no-repeat,
    linear-gradient(90deg, transparent 590px, #e2b021 590px 1010px, transparent 1010px) 0 14px / 100% 5px no-repeat,
    linear-gradient(rgba(0,0,0,.55), rgba(0,0,0,.18) 8%, transparent 22%),
    radial-gradient(48% 22% at 50% 12%, rgba(240,248,248,.16), transparent 70%),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .55 0 0 0 0 .55 0 0 0 0 .55 0 0 0 .45 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E") 0 0 / 200px 200px,
    linear-gradient(#4a4d50, #303235 40%, #1e1f21); }
.sc-train .ca .pole { top: 0; width: 20px; height: ${WH}px; border-radius: 10px; background: linear-gradient(transparent 38%, rgba(255,255,255,.18) 44% 56%, transparent 62%), linear-gradient(90deg, #5d6166, #c9ccce 30%, #ffffff 38%, #a9adb1 55%, #4d5156); box-shadow: 8px 0 14px rgba(0,0,0,.28); z-index: 4; }
.sc-train .ca .rail { left: 0; top: 240px; width: ${WW}px; height: 12px; border-radius: 7px; background: linear-gradient(#f4f5f6, #8d9195); box-shadow: 0 6px 8px rgba(0,0,0,.18); z-index: 4; }
.sc-train .ca .dr { left: 590px; top: 238px; width: 420px; height: 502px; overflow: hidden; border-radius: 10px 10px 0 0; background: linear-gradient(#26282c, #0b0b0c); box-shadow: inset 0 0 0 4px #4a4e53, 0 0 0 6px #8d9296, 0 0 0 7px #5d6266, 0 0 30px 8px rgba(0,0,0,.18); }
.sc-train .ca .dr::after { content: ''; position: absolute; inset: 0; z-index: 2; pointer-events: none; box-shadow: inset 0 18px 24px -12px rgba(0,0,0,.45), inset 0 -30px 30px -20px rgba(0,0,0,.3); }
.sc-train .ca .dr .out { position: absolute; inset: 0; background-size: 120px 60px; opacity: 0; transition: opacity .3s; }
.sc-train .ca .dr.st .out { opacity: 1; }
.sc-train .ca .dr .lf { position: absolute; top: 0; bottom: 0; width: 50%; background: radial-gradient(120% 40% at 50% 0, rgba(255,255,255,.28), transparent 70%), repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 1px, transparent 1px 3px), linear-gradient(#c3c7ca, #aab0b4 50%, #858b90); transition: transform .9s cubic-bezier(.6,0,.3,1); }
.sc-train .ca .dr .lf.l { left: 0; box-shadow: inset -3px 0 0 #1c1e21, inset -4px 0 0 #5d6368; } .sc-train .ca .dr .lf.r { right: 0; box-shadow: inset 3px 0 0 #1c1e21, inset 4px 0 0 #5d6368; }
/* a ribbed steel kick plate along the foot of each leaf, scuffed a little */
.sc-train .ca .dr .lf > i.kp { position: absolute; left: 4px; right: 4px; bottom: 0; height: 64px; background: repeating-linear-gradient(rgba(255,255,255,.12) 0 1px, rgba(0,0,0,.16) 1px 2px, transparent 2px 6px), linear-gradient(#9aa0a5, #7c8287); box-shadow: inset 0 1px 0 rgba(255,255,255,.4), 0 -1px 0 rgba(0,0,0,.25); }
.sc-train .ca .dr .lf::before { content: ''; position: absolute; left: 30px; right: 30px; top: 40px; height: 250px; border-radius: 6px; background: transparent; box-shadow: inset 0 0 0 7px #3a3e43, 0 0 0 999px transparent; }
.sc-train .ca .dr .lf::after { content: ''; position: absolute; left: 30px; right: 30px; top: 40px; height: 250px; border-radius: 6px; pointer-events: none;
  background: linear-gradient(100deg, transparent 20%, rgba(255,255,255,.14) 26%, transparent 40%, transparent 70%, rgba(255,255,255,.06) 76%, transparent 82%), linear-gradient(rgba(255,250,235,.12), transparent 35%); }
.sc-train .ca .dr.open .lf.l { transform: translateX(-100%); } .sc-train .ca .dr.open .lf.r { transform: translateX(100%); }
.sc-train .ca .dr .gl { position: absolute; top: 40px; height: 250px; width: 150px; border-radius: 12px; overflow: hidden; }
.sc-train .ca .dr .gl canvas { position: absolute; top: -26px; height: 360px; width: 1480px; }
.sc-train .ca .led { left: 580px; top: 122px; width: 440px; height: 112px; }
.sc-train .ca .card { left: 80px; top: 118px; width: 450px; height: 118px; border-radius: 4px; padding: 10px 14px 22px; display: grid; position: absolute;
  background: linear-gradient(170deg, rgba(255,255,255,.35) 0 22%, transparent 22%), linear-gradient(#fbf8f0, #ece5d4); box-shadow: inset 0 0 0 1px rgba(0,0,0,.25), inset 0 3px 4px rgba(0,0,0,.12), 0 0 0 5px #b9bdc1, 0 0 0 6px #7b8085, 0 -1px 0 6px rgba(255,255,255,.6), 0 6px 10px 2px rgba(0,0,0,.2); color: #18181a; } /* ink set here: the scene's cream text colour left idle ads cream on cream */
.sc-train .ca .card.ink, .sc-train .ca .card.col { color: #f2eee4; }
.sc-train .ca .card .kk-lyric { color: #18181a; }
.sc-train .ca .card small { position: absolute; left: 14px; right: 14px; bottom: 6px; font: 600 10px/1 ${UI}; letter-spacing: .14em; text-transform: uppercase; color: #8a8478; display: flex; justify-content: space-between; }
.sc-train .ca .card.ink { background: linear-gradient(#18191c, #0e0e10); } .sc-train .ca .card.ink .kk-lyric { color: #f2eee4; }
.sc-train .ca .card.col { background: color-mix(in srgb, var(--ln) 78%, #000); } /* white type holds on any line colour */ .sc-train .ca .card.col .kk-lyric, .sc-train .ca .card.col small { color: #fff; }
.sc-train .ca .map { left: 1070px; top: 124px; width: 450px; height: 108px; border-radius: 4px; padding: 14px 20px; position: absolute;
  background: linear-gradient(170deg, rgba(255,255,255,.35) 0 22%, transparent 22%), linear-gradient(#fbfaf6, #eeebe2); box-shadow: inset 0 0 0 1px rgba(0,0,0,.25), inset 0 3px 4px rgba(0,0,0,.12), 0 0 0 5px #b9bdc1, 0 0 0 6px #7b8085, 0 -1px 0 6px rgba(255,255,255,.6), 0 6px 10px 2px rgba(0,0,0,.2); }
.sc-train .ca .map .hd { font: 700 12px/1 ${UI}; letter-spacing: .14em; text-transform: uppercase; color: #6b6f75; display: flex; justify-content: space-between; }
.sc-train .ca .map .hd b { color: var(--ln); }
.sc-train .ca .map .ln { position: absolute; left: 30px; right: 30px; top: 66px; height: 6px; border-radius: 3px; background: var(--ln); }
.sc-train .ca .map .ln i { position: absolute; top: 50%; width: 16px; height: 16px; translate: -50% -50%; border-radius: 50%; background: #fff; box-shadow: 0 0 0 4px var(--ln); }
.sc-train .ca .map .ln i.at span { top: calc(100% + 11px); color: #1d2024; } /* clear of the current stop's double ring */
.sc-train .ca .map .ln i.at { width: 20px; height: 20px; background: var(--ln); box-shadow: 0 0 0 4px #fff, 0 0 0 7px var(--ln); }
/* the line map as a shot: the words of the line are the stops, each one lit as it's sung */
.sc-train .ca .map .lyr { position: absolute; left: 16px; right: 16px; top: 30px; bottom: 6px; display: none; --ghost: .5; --gy: 0; }
.sc-train .ca .map.on .lyr { display: block; }
.sc-train .ca .map.on .ln { display: none; }
.sc-train .ca .map.on .lyr .lw { position: relative; padding-top: 20px; color: #55595f !important; }
.sc-train .ca .map.on .lyr .lw::before { content: ''; position: absolute; left: 50%; top: 3px; width: 11px; height: 11px; translate: -50% 0; border-radius: 50%; background: #fff; box-shadow: 0 0 0 3px var(--ln); z-index: 1; transition: background .15s, scale .2s; }
.sc-train .ca .map.on .lyr .lw::after { content: ''; position: absolute; top: 7px; left: -.75em; right: -.75em; height: 4px; background: var(--ln); opacity: .9; }
.sc-train .ca .map.on .lyr .lw:not(.wait) { color: #1c1e21 !important; }
.sc-train .ca .map.on .lyr .lw:not(.wait)::before { background: var(--ln); box-shadow: 0 0 0 3px #fff, 0 0 0 5px var(--ln); scale: 1.15; }
.sc-train .ca .map .ln i span { position: absolute; top: calc(100% + 8px); left: 50%; translate: -50% 0; font: 600 10px/1 ${UI}; color: #55595f; white-space: nowrap; }

/* ---------- tunnel ---------- */
.sc-train .tn canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
`);

export default function subway(root, ctx) {
  root.classList.add('sc-train');
  useFonts('Inter+Tight:wght@400;600;700;800', 'Overpass:wght@800', 'Doto:wght@800;900', 'VT323', 'Playfair+Display:ital,wght@0,700;1,700', 'Archivo+Black', 'Anton', 'Barlow+Condensed:wght@500;600');

  // ---------- stages ----------
  const mk = (cls) => { const s = el('div', 'stg ' + cls, root); const w = el('div', 'wd', s); return { s, w, cam: { tx: 0, ty: 0, k: 1 } }; };
  const P = mk('pl'), C = mk('ca off'), T = mk('tn off');

  // platform
  const pc = el('div', 'ceil', P.w); [120, 560, 1000].forEach((x) => { el('i', null, pc).style.left = x + 'px'; });
  const wall = el('div', 'wall', P.w);
  el('div', 'band', P.w);
  const nm = el('div', 'nm', P.w); const nmT = el('span', null, nm);
  const mouth = el('div', 'mouth', P.w);
  const ad = el('div', 'ad', P.w); const adIm = el('div', 'im', ad); const adTx = el('div', 'tx', ad); const adBox = el('div', null, adTx); const adSm = el('small', null, adTx);
  el('div', 'pit', P.w);
  el('div', 'floor', P.w);
  el('div', 'edge', P.w);
  const tr = el('div', 'tr away', P.w);
  el('div', 'stripe', tr);
  { const no = el('div', 'no', tr); el('i', null, no); el('span', null, no, 'KS 3' + randi(100, 899)); }
  // every window sits inside the body (one at 1680 hung past the end of the car and floated on the wall as it moved)
  el('div', 'gz', tr); // the flush glazing band the windows sit in
  [80, 420, 1340].forEach((x) => { el('div', 'w', tr).style.left = x + 'px'; });
  el('i', 'bt', tr); // the door-open button, lit
  const tdr = el('div', 'dr', tr); el('div', 'pole', tdr); el('div', 'lf l', tdr); el('div', 'lf r', tdr);
  const tled = el('div', 'led', tr); const tledBox = el('div', null, tled);
  const bd = el('div', 'bd', P.w);
  el('i', 'fc', bd); el('i', 'gl', bd);
  const bdHd = el('div', 'hd', bd); el('span', null, bdHd, 'Departures'); const bdClk = el('span', null, bdHd, '23:41');
  const grid = el('div', 'grid', bd);
  const bdFt = el('div', 'ft', bd); const ftL = el('span', null, bdFt); const ftR = el('b', null, bdFt);

  // carriage
  el('div', 'back', C.w);
  const cceil = el('div', 'ceil', C.w); el('i', null, cceil);
  const cvHost = el('div', 'cv', C.w);
  const win = canvas(cvHost);
  [[0, 80], [540, 50], [1010, 60], [1520, 80]].forEach(([x, w]) => { const p = el('div', 'pil', C.w); p.style.left = x + 'px'; p.style.width = w + 'px'; });
  const [winA] = [[80, 460], [1060, 460]].map(([x, w]) => { const f = el('div', 'fr', C.w); f.style.left = x + 'px'; f.style.width = w + 'px'; return f; });
  const refl = el('div', 'refl', C.w);
  const cdr = el('div', 'dr', C.w); const cOut = el('div', 'out', cdr);
  const leaves = [el('div', 'lf l', cdr), el('div', 'lf r', cdr)];
  leaves.forEach((lf) => el('i', 'kp', lf));
  // the door glass shows the same world rushing by: a copy of the window canvas in each leaf
  const doorCv = leaves.map((lf, k) => { const g = el('div', 'gl', lf); g.style.left = '30px'; const c = el('canvas', null, g); c.style.left = -(590 + k * 210 + 30 - 60) + 'px'; return c; });
  [[80, 460], [1060, 460]].forEach(([x, w]) => { const s = el('div', 'seat', C.w); s.style.left = x + 'px'; s.style.width = w + 'px'; ['l', 'r'].forEach((c) => { el('i', 'bk ' + c, s); el('i', 'pn ' + c, s); }); });
  el('div', 'floor', C.w);
  el('div', 'rail', C.w);
  [566, 1014].forEach((x) => { el('div', 'pole', C.w).style.left = x + 'px'; });
  const cled = el('div', 'led', C.w); const cledBox = el('div', null, cled);
  const card = el('div', 'card', C.w); const cardBox = el('div', null, card); const cardSm = el('small', null, card);
  const map = el('div', 'map', C.w); const mapHd = el('div', 'hd', map); const mapLn = el('div', 'ln', map); const mapLyr = el('div', 'lyr', map);

  // tunnel
  const tun = canvas(T.s);

  // ---------- state ----------
  let dead = false, paused = false, view = 'pl', lyr = null, cover = ctx.track?.artUrl || '';
  let STOPS = STOCK_STOPS.slice(), stopI = 0, city = 0, lnCol = LINES[0];
  let reflRun = 0, mapRides = 0, trainHere = false, plN = 0, caN = 0, caMax = 4, arriving = false, lastPlace = '', chorus = false;
  let speed = 0, speedT = 0, winMode = 'city', stationOff = 0, stationStop = 0;
  const seq = sequencer();
  const timers = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); return t; };
  const clearLater = () => { timers.forEach(clearTimeout); timers.clear(); };
  root.style.setProperty('--ac', ctx.accent || '#ffb340');

  // ---------- camera: frame a box of the world, then drift in slowly ----------
  const R = {
    board: { x: 120, y: 108, w: 460, h: 252 }, ad: { x: 1040, y: 228, w: 400, h: 270 }, nm: { x: 640, y: 214, w: 360, h: 92 },
    tled: { x: 780, y: 230, w: 440, h: 112 }, tdoor: { x: 910, y: 332, w: 180, h: 356 }, tdsign: { x: 780, y: 226, w: 440, h: 462 }, mouth: { x: 1440, y: 240, w: 160, h: 420 },
    wide: { x: 0, y: 60, w: WW, h: 900 },
    cled: { x: 580, y: 122, w: 440, h: 112 }, card: { x: 80, y: 124, w: 450, h: 108 }, refl: { x: 1080, y: 262, w: 440, h: 300 },
    map: { x: 1070, y: 124, w: 450, h: 108 }, cdoor: { x: 590, y: 238, w: 420, h: 502 }, cwin: { x: 80, y: 252, w: 460, h: 360 }, cwide: { x: 0, y: 100, w: WW, h: 760 },
  };
  let lastShot = { P: null, C: null };
  function place(S, tx, ty, k, ms, ease = 'cubic-bezier(.45,0,.2,1)') {
    S.cam = { tx, ty, k };
    S.w.style.transition = ms && !reduce.matches ? `transform ${ms}ms ${ease}` : 'none';
    S.w.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
  }
  function frame(r, pad, maxZ = 2.4) {
    const VW = root.clientWidth || 1, VH = root.clientHeight || 1;
    const cover = Math.max(VW / WW, VH / WH);
    let k = r ? Math.min(VW / (r.w * pad), VH / (r.h * pad)) : cover;
    k = clamp(k, cover, cover * maxZ);
    // the thing in shot always fits the width, with a small margin (on a portrait screen the room has to cover
    // the height, which can otherwise push a sign past both edges)
    const fit = r ? (VW * 0.94) / r.w : Infinity;
    if (k > fit) k = Math.max(cover, fit);
    const cx = r ? r.x + r.w / 2 : WW / 2, cy = r ? r.y + r.h / 2 : WH / 2;
    // on a tall phone screen the world may drop a little so a sign near the ceiling sits nearer the middle
    // (the dark above reads as more ceiling); it never lifts off the floor
    const top = r && VH / VW > 1.25 ? VH * 0.2 : 0;
    return { k, tx: clamp(VW / 2 - cx * k, VW - WW * k, 0), ty: clamp(VH / 2 - cy * k, VH - WH * k, top), VW, VH, cover, top, fit };
  }
  let camTok = 0;
  function shoot(S, r, { pad = 1.7, ms = 1300, drift = 8000, maxZ = 2.4 } = {}) {
    // already on this sign: stay put and let the slow drift carry on, instead of re-zooming for every line
    const was = lastShot[S === P ? 'P' : 'C'];
    if (ms && was && was.r === r && S.s.classList.contains('top') === false && !S.s.classList.contains('off') && performance.now() - (was.at || 0) < 9000) return;
    const tok = ++camTok;
    lastShot[S === P ? 'P' : 'C'] = { r, pad, maxZ, at: performance.now() };
    const f = frame(r, pad, maxZ);
    // a long, soft landing: most of the way there quickly (the new line is already on the sign), then settling in slowly
    place(S, f.tx, f.ty, f.k, ms, 'cubic-bezier(.2,.65,.15,1)');
    if (!drift || reduce.matches) return;
    later(() => {
      if (tok !== camTok) return;
      const z = 1.025, k = Math.max(f.k, Math.min(f.k * z, f.cover * (maxZ + 0.1), f.fit)); // the drift never pushes the sign past the edges
      const tx = clamp(f.VW / 2 - (f.VW / 2 - f.tx) * (k / f.k), f.VW - WW * k, 0), ty = clamp(f.VH / 2 - (f.VH / 2 - f.ty) * (k / f.k), f.VH - WH * k, f.top);
      place(S, tx, ty, k, drift, 'cubic-bezier(.3,0,.4,1)');
    }, ms + 30);
  }
  // a narrow portrait screen: the room fills the height, which leaves the departures board as wide as the screen,
  // so the board hangs a little smaller there and keeps a margin either side
  const slim = () => { const VW = root.clientWidth || 1, VH = root.clientHeight || 1; root.classList.toggle('slim', 460 * Math.max(VW / WW, VH / WH) > VW * 0.9); };
  slim();
  const ro = new ResizeObserver(() => { slim(); for (const [S, key] of [[P, 'P'], [C, 'C']]) { const sh = lastShot[key]; const f = frame(sh?.r, sh?.pad || 1.7, sh?.maxZ); place(S, f.tx, f.ty, f.k, 0); } });
  ro.observe(root);

  // ---------- one view leads, the next grows out of a box in it ----------
  const STG = { pl: P, ca: C, tn: T };
  function go(v, rect, ms = 1100) {
    const from = STG[view], to = STG[v];
    if (from === to) return;
    Object.values(STG).forEach((S) => S.s.classList.remove('top'));
    to.s.classList.remove('off');
    to.s.classList.add('top');
    view = v;
    const done = () => { if (view === v) { from.s.classList.add('off'); to.s.classList.remove('top'); } };
    if (reduce.matches) return done();
    // one camera move: fly into the thing we leave through (window, board, sign) while the next view
    // settles in from a touch closer. No box, no clip: only scale and opacity, so it stays smooth.
    const B = from.s.getBoundingClientRect();
    const R = rect || { left: B.left + B.width * 0.4, top: B.top + B.height * 0.4, width: B.width * 0.2, height: B.height * 0.2 };
    const ox = R.left + R.width / 2 - B.left, oy = R.top + R.height / 2 - B.top;
    const z = Math.min(3.2, Math.max(1.6, (B.width / Math.max(60, R.width)) * 0.6));
    const ease = 'cubic-bezier(.6,0,.2,1)';
    from.s.style.transformOrigin = `${ox}px ${oy}px`;
    to.s.style.transformOrigin = `${ox}px ${oy}px`;
    from.s.animate([{ transform: 'none', opacity: 1 }, { transform: `scale(${z})`, opacity: 1, offset: 0.55 }, { transform: `scale(${z * 1.25})`, opacity: 0 }], { duration: ms, easing: ease });
    const a = to.s.animate([{ transform: `scale(${1 / 0.82})`, opacity: 0 }, { opacity: 0, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: ms, easing: ease });
    a.finished.then(done, done);
  }

  // ---------- stations ----------
  function freshStops() {
    const s = songPlaces(ctx, STOCK_STOPS, 'stop');
    STOPS = s.length >= 3 ? s : STOCK_STOPS.slice();
    stopI = 0;
    dressStation();
  }
  // posters on the platform: the record being advertised, never made-up products
  function ads() {
    const b = songBits(ctx);
    return [[b.album, `the album · ${b.artist}`], [b.title, `${b.artist} · now playing`], [b.pick(b.phrases, 3), b.artist]];
  }
  const lineName = () => (ctx.track?.artists ? songBits(ctx).first : 'Night') + ' Line';
  const stopName = (k = 0) => STOPS[(stopI + k) % STOPS.length];
  // song-made names run long ("Lovestruck Square"): shrink to the plate, then two rows, never past its edge
  function fitName() {
    const room = 360 - 68 - 20 - 8;
    nmT.classList.remove('two');
    for (let px = 40; px >= 24; px -= 2) { nmT.style.fontSize = px + 'px'; if (nmT.scrollWidth <= room) return; }
    nmT.classList.add('two');
    for (let px = 34; px >= 18; px -= 2) { nmT.style.fontSize = px + 'px'; if (nmT.scrollHeight <= 70 && nmT.scrollWidth <= room) return; }
  }
  document.fonts?.ready.then(() => fitName());
  function dressStation() {
    const t = TILES[stopI % TILES.length];
    wall.style.backgroundImage = tileSvg(t);
    cOut.style.backgroundImage = tileSvg(t);
    lnCol = LINES[(stopI + randi(0, 2)) % LINES.length];
    root.style.setProperty('--ln', lnCol);
    nmT.textContent = stopName();
    fitName();
    city = stopI % CITIES.length;
    buildCity();
    idleBoard();
    renderMap();
    tledBox.textContent = ''; lyrClear(tledBox); el('div', 'idle', tledBox, stopName(1));
    idleCled();
    adDress();
  }
  function idleCled() { lyrClear(cledBox); cledBox.textContent = ''; el('div', 'idle', cledBox, 'Next: ' + stopName(1)); }
  function idleCard() {
    lyrClear(cardBox); cardBox.textContent = ''; card.className = 'card';
    // the credit line names the album, not the tagline again (it's already the headline)
    const c = pick(ads()); cardSm.textContent = ''; el('span', null, cardSm, ctx.track?.album || 'Now playing'); el('span', null, cardSm, c[1]);
    el('div', null, cardBox, c[0]).style.cssText = `font: 700 italic 40px/1 ${SERIF}; align-self:center; text-align:center;`; cardBox.style.cssText = 'display:grid; height:100%;';
  }
  function renderMap() {
    mapHd.innerHTML = '';
    el('span', null, mapHd, lineName());
    const b = el('b', null, mapHd, 'Next: ' + stopName(1));
    mapLn.textContent = '';
    for (let k = -1; k <= 3; k++) {
      const i = el('i', k === 0 ? 'at' : '', mapLn); i.style.left = ((k + 1) / 4) * 100 + '%';
      el('span', null, i, STOPS[(stopI + k + STOPS.length) % STOPS.length]);
    }
    return b;
  }
  function adDress() {
    adIm.style.backgroundImage = cover ? `url("${cover}")` : 'linear-gradient(135deg, #333, #111)';
    const a = pick(ads()); adSm.textContent = songBits(ctx).artist; // just the artist: a title plus a tagline ran off the poster
    adBox.textContent = ''; lyrClear(adBox);
    el('div', null, adBox, a[0]).style.cssText = `font: 700 italic 44px/1.05 ${SERIF}; align-self: center; color: inherit;`;
    adBox.style.cssText = 'display:grid; place-items:center; color:#17171a;';
    idleCard();
  }
  const lyrClear = (b) => { b.classList.remove('kk-lyric'); b.removeAttribute('style'); };

  // ---------- split-flap board ----------
  let cells = [], wordCells = [], cols = 0, rows = 0, flipping = false;
  function layout(words, maxRows, colsList) {
    for (const c of colsList) {
      const rs = []; let cur = '';
      for (const w0 of words) {
        let w = w0;
        while (w.length > c) { if (cur) { rs.push(cur); cur = ''; } rs.push(w.slice(0, c)); w = w.slice(c); }
        if (!cur) cur = w; else if ((cur + ' ' + w).length <= c) cur += ' ' + w; else { rs.push(cur); cur = w; }
      }
      if (cur) rs.push(cur);
      if (rs.length <= maxRows(c) || c === colsList[colsList.length - 1]) return { c, rs };
    }
  }
  function flaps(text, { amber = false, quiet = false } = {}) {
    const words = text.toUpperCase().split(/\s+/).filter(Boolean);
    const GW = 424, GH = 170;
    const cellW = (c) => (GW - (c - 1) * 3) / c, cellH = (c) => cellW(c) * 1.4;
    const { c, rs } = layout(words, (c) => Math.floor((GH + 4) / (cellH(c) + 4)), [14, 16, 18, 20, 24]);
    const nr = Math.max(rs.length, 1);
    if (c !== cols || nr !== rows) {
      cols = c; rows = nr; grid.textContent = '';
      const w = cellW(c), h = cellH(c);
      grid.style.gridTemplateColumns = `repeat(${c}, ${w.toFixed(2)}px)`;
      grid.style.gridAutoRows = h.toFixed(2) + 'px';
      grid.style.fontSize = (h * 0.7).toFixed(1) + 'px';
      cells = [];
      for (let i = 0; i < c * nr; i++) { const e = el('i', null, grid); e.appendChild(document.createTextNode(' ')); cells.push({ e, ch: ' ', tgt: ' ', n: 0, at: 0 }); }
    }
    grid.classList.toggle('amb', amber);
    wordCells = [];
    const now = performance.now();
    let wi = 0;
    rs.forEach((row, r) => {
      const pad = Math.floor((c - row.length) / 2);
      const line = ' '.repeat(pad) + row + ' '.repeat(c - row.length - pad);
      let inWord = false;
      [...line].forEach((ch, x) => {
        const cell = cells[r * c + x];
        cell.e.classList.remove('lit');
        if (ch !== ' ') { if (!inWord) { wordCells[wi] = []; inWord = true; } wordCells[wi].push(cell); } else if (inWord) { inWord = false; wi++; }
        if (cell.tgt === ch && cell.ch === ch) return;
        cell.tgt = ch;
        cell.n = reduce.matches || quiet ? 0 : randi(2, 5);
        cell.at = quiet ? now : now + x * 14 + r * 40;
        if (quiet) { cell.ch = ch; cell.e.firstChild.nodeValue = ch; }
      });
      if (inWord) wi++;
    });
    for (let i = rs.length * c; i < cells.length; i++) { const cell = cells[i]; cell.tgt = ' '; cell.n = quiet ? 0 : 2; cell.at = now; if (quiet) { cell.ch = ' '; cell.e.firstChild.nodeValue = ' '; } }
    flipping = true;
  }
  function stepFlaps(now) {
    if (!flipping) return;
    let busy = false;
    for (const cell of cells) {
      if (cell.ch === cell.tgt && cell.n <= 0) continue;
      busy = true;
      if (now < cell.at) continue;
      const ch = cell.n > 0 ? CHARS[randi(0, CHARS.length - 1)] : cell.tgt;
      cell.n--; cell.at = now + 45;
      cell.ch = ch; cell.e.firstChild.nodeValue = ch;
    }
    flipping = busy;
  }
  // between lines the board is never blank: the song is the train due in, the next stop in the footer
  function idleBoard() {
    const t = (ctx.track?.name || '').replace(/\s*[([].*?[)\]]/g, '').trim();
    // quietly: a board rattling through random letters beside the sign that holds the lyric pulls the eye away from it
    flaps(t && t.length <= 40 ? t : `${stopName(1)} ${randi(2, 6)} MIN`, { quiet: true });
    ftL.textContent = t ? `To ${stopName(1)} · ${randi(2, 6)} min` : 'Platform 2';
    ftR.textContent = lineName();
  }

  // ---------- the window: city, tunnel or station sliding by ----------
  let far = null, farW = 2400;
  // two skylines, drawn once: a far one, soft and hazy, and a nearer one with lit windows as soft dots (bokeh, not pixels)
  let near = null;
  // buildings read as silhouettes against the city's glow; their windows sit in rows and columns like real floors,
  // a few lit, most dark (random dots everywhere read as confetti, not a city)
  function skyline(H, minH, maxH, blur, near) {
    const c = CITIES[city];
    const cv = document.createElement('canvas'); cv.width = farW; cv.height = H;
    const g = cv.getContext('2d');
    let x = 0;
    while (x < farW) {
      const w = rand(near ? 90 : 50, near ? 210 : 140), h = rand(minH, maxH), top = H - h;
      // the face: a dark tone, a touch lighter at the top where the sky's glow catches the edge
      let face = c.blk;
      if (near) { face = g.createLinearGradient(0, top, 0, H); face.addColorStop(0, c.blk); face.addColorStop(1, '#030305'); }
      g.fillStyle = face; g.globalAlpha = near ? 1 : 0.85; g.fillRect(x, top, w, h);
      if (near) {
        g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x, top, w, 2); // lit roof edge
        if (chance(0.35)) { g.fillStyle = c.blk; g.fillRect(x + w * rand(0.2, 0.7), top - rand(10, 26), rand(14, 30), 30); } // plant room on the roof
        if (chance(0.2)) { g.fillRect(x + w * rand(0.3, 0.7), top - rand(30, 60), 2, 60); } // aerial
      }
      // floors: a grid of windows, lit in runs (an office floor left on, a home or two)
      const fh = near ? rand(13, 17) : rand(8, 11), cw = near ? rand(9, 13) : rand(6, 8), gap = near ? 5 : 3;
      const cols = Math.floor((w - 10) / (cw + gap)), rows = Math.floor((h - 12) / fh);
      const ox = x + (w - cols * (cw + gap) + gap) / 2;
      const litFloor = new Set(); for (let r = 0; r < rows; r++) if (chance(near ? 0.12 : 0.08)) litFloor.add(r);
      const col = pick(c.win);
      for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
        const on = litFloor.has(r) ? chance(0.8) : chance(near ? 0.07 : 0.05);
        if (!on) continue;
        g.globalAlpha = rand(0.45, 0.95) * (near ? 1 : 0.7);
        g.fillStyle = chance(0.85) ? col : pick(c.win);
        g.fillRect(ox + k * (cw + gap), top + 8 + r * fh, cw, fh * 0.58);
      }
      x += w + (near ? rand(0, 18) : rand(-10, 12));
    }
    g.globalAlpha = 1;
    // soften in one pass (a filter per window would stall the page); a second, wider pass adds the glow round lit windows
    const out = document.createElement('canvas'); out.width = farW; out.height = H;
    const o = out.getContext('2d');
    o.filter = `blur(${blur + 5}px)`; o.globalAlpha = 0.6; o.drawImage(cv, 0, 0);
    // seen from a moving train: each light smeared a little along the direction of travel
    o.filter = `blur(${blur}px)`;
    const smear = near ? 9 : 4;
    for (let k = 0; k <= smear; k++) { o.globalAlpha = k === 0 ? 1 : 0.5 / smear * (smear - k + 1) / 1.5; o.drawImage(cv, k * 1.6, 0); }
    o.globalAlpha = 1;
    return out;
  }
  function buildCity() {
    far = skyline(360, 80, 230, 1.6, false);
    near = skyline(360, 120, 300, 1.1, true);
  }
  // the tile pattern as a canvas pattern, rasterised once per colourway
  const tilePats = new Map();
  function tilePat(t) {
    const key = t.join();
    if (tilePats.has(key)) return tilePats.get(key);
    tilePats.set(key, null);
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = 120; c.height = 60; c.getContext('2d').drawImage(im, 0, 0); tilePats.set(key, win.g.createPattern(c, 'repeat')); };
    im.src = tileSvg(t).slice(5, -2);
    return null;
  }
  let trails = [];
  function drawWin(dt) {
    const { g, w, h } = win;
    if (!w) return;
    const c = CITIES[city];
    speed += (speedT - speed) * Math.min(1, dt * 1.6);
    if (winMode === 'station') {
      // tiles slide in and come to rest
      stationOff += (stationStop - stationOff) * Math.min(1, dt * 1.4);
      // the platform's own glazed tiles (bevel, grout, sheen), lit from the station ceiling and darker low down
      const t = TILES[stopI % TILES.length];
      const pat = tilePat(t);
      const off = -(stationOff * 3) % 120;
      if (pat) { g.save(); g.translate(off, 0); g.fillStyle = pat; g.fillRect(-off, 0, w + 120, h); g.restore(); }
      else { g.fillStyle = t[1]; g.fillRect(0, 0, w, h); }
      const lit = g.createLinearGradient(0, 0, 0, h); lit.addColorStop(0, 'rgba(255,250,235,.10)'); lit.addColorStop(0.5, 'rgba(0,0,0,.08)'); lit.addColorStop(1, 'rgba(0,0,0,.38)');
      g.fillStyle = lit; g.fillRect(0, 0, w, h);
      g.fillStyle = lnCol; g.fillRect(0, 40, w, 16);
      const sx = 1040 + (stationStop - stationOff) * 3;
      g.fillStyle = '#1c263c'; g.fillRect(sx, 120, 380, 90);
      g.strokeStyle = '#f4f2ea'; g.lineWidth = 5; g.strokeRect(sx + 6, 126, 368, 78);
      g.fillStyle = '#f4f2ea'; g.font = `800 40px ${ENAMEL}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(stopName(1).toUpperCase(), sx + 190, 167);
    } else if (winMode === 'tunnel') {
      g.fillStyle = '#060607'; g.fillRect(0, 0, w, h);
      stationOff += speed * dt * 900;
      for (let k = 0; k < 4; k++) {
        const x = w - ((stationOff + k * 520) % (w + 400));
        const gr = g.createRadialGradient(x, 70, 0, x, 70, 90); gr.addColorStop(0, 'rgba(255,210,150,.9)'); gr.addColorStop(1, 'rgba(255,210,150,0)');
        g.fillStyle = gr; g.fillRect(x - 90, -20, 180, 180);
      }
      g.strokeStyle = 'rgba(120,120,120,.35)'; g.lineWidth = 3; [150, 170, 240].forEach((y) => { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); });
    } else {
      // the night sky, lifting to the city's glow at the horizon so the buildings stand out against it
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c.sky[0]); gr.addColorStop(0.45, c.sky[1]);
      gr.addColorStop(0.8, mixHex(c.trail[0], c.sky[1], 0.22)); gr.addColorStop(1, c.sky[1]);
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      stationOff += speed * dt * 120;
      // parallax: the far skyline drifts, the near one slides past three times as fast
      const ox = -(stationOff * 0.5 % farW), nx = -(stationOff * 1.6 % farW);
      g.drawImage(far, ox, h - 360 - 40); g.drawImage(far, ox + farW, h - 360 - 40);
      if (near) { g.drawImage(near, nx, h - 360 + 30); g.drawImage(near, nx + farW, h - 360 + 30); }
      const haze = g.createLinearGradient(0, h * 0.35, 0, h); haze.addColorStop(0, 'rgba(0,0,0,0)'); haze.addColorStop(1, 'rgba(255,170,90,.08)');
      g.fillStyle = haze; g.fillRect(0, 0, w, h);
      // near lights streak past
      if (trails.length < 7) trails.push({ x: rand(0, w), y: rand(h * 0.62, h * 0.8), l: rand(60, 260), c: pick(c.trail), a: rand(0.25, 0.8), v: rand(0.8, 1.6) });
      g.lineCap = 'round';
      for (const t of trails) {
        t.x -= speed * dt * 1600 * t.v;
        if (t.x + t.l < 0) { t.x = w + rand(0, 400); t.y = rand(h * 0.62, h * 0.8); }
        const L = t.l * (0.3 + speed), lg = g.createLinearGradient(t.x, 0, t.x + L, 0);
        lg.addColorStop(0, t.c); lg.addColorStop(1, 'transparent');
        g.strokeStyle = lg; g.globalAlpha = t.a; g.lineWidth = 2.4; g.shadowColor = t.c; g.shadowBlur = 10;
        g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(t.x + L, t.y); g.stroke();
        g.shadowBlur = 0;
      }
      g.globalAlpha = 1;
    }
    // copy into the two door panes
    doorCv.forEach((dc) => { if (dc.width !== win.cv.width) { dc.width = win.cv.width; dc.height = win.cv.height; } dc.getContext('2d').drawImage(win.cv, 0, 0); });
  }

  // ---------- the tunnel: the driver's view down a lit tube ----------
  // a horseshoe tunnel seen in perspective: cables run along the walls to the light ahead,
  // lamps on the wall and sleepers under the rails stream past, and the headlights wash the floor
  let rot = 0, rotV = 0, tz = 0, pulse = 0;
  // a tile of crushed stone, made once: specks of light and shadow
  let gravelPat = null;
  function gravel() {
    if (gravelPat) return gravelPat;
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    for (let k = 0; k < 260; k++) { const r = rand(0.6, 1.8); x.fillStyle = chance(0.5) ? `rgba(160,150,135,${rand(0.15, 0.45)})` : `rgba(0,0,0,${rand(0.25, 0.55)})`; x.beginPath(); x.ellipse(rand(0, 64), rand(0, 64), r * 1.3, r, rand(0, 3), 0, 7); x.fill(); }
    gravelPat = tun.g.createPattern(c, 'repeat');
    return gravelPat;
  }
  function drawTun(dt) {
    const { g, w, h } = tun;
    if (!w) return;
    rotV += ((chorus ? 1.25 : 0.8) - rotV) * Math.min(1, dt * 0.8);
    rot += dt;
    tz += dt * rotV * (1 + pulse * 0.5);
    pulse *= Math.pow(0.04, dt);
    const F = Math.min(w, h) * 0.62;
    const cx = w / 2 + Math.sin(rot * 0.45) * w * 0.012, cy = h * 0.46 + Math.sin(rot * 1.7) * h * 0.003;
    const P = (x, y, z) => [cx + (x * F) / z, cy + (y * F) / z];
    // the tube's cross-section: an arch over a flat floor, eye at y=0
    const SEC = []; for (let k = 0; k <= 24; k++) { const t = Math.PI + (k / 24) * Math.PI; SEC.push([Math.cos(t) * 1.15, -0.05 + Math.sin(t) * 1.05]); }
    const ARCH = SEC.concat([[1.15, 0.72]]); ARCH.unshift([-1.15, 0.72]);
    g.fillStyle = '#030304'; g.fillRect(0, 0, w, h);
    // the tube as solid concrete lining: rings filled near to far, each lit by the train's headlights (brighter near us,
    // brighter low down where the beams fall), a dark joint between rings, and the warm glow of the next station far off
    const SEG = 0.9, NR = 22, off = tz % SEG;
    const arch = (z, sc = 1) => { g.beginPath(); ARCH.forEach(([x, y], k) => { const [sx, sy] = P(x * sc, y * sc, z); k ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.closePath(); };
    for (let i = 0; i <= NR; i++) {
      const z = Math.max(0.25, i * SEG - off + 0.0001);
      const lit = Math.exp(-((z - 2.2) ** 2) / 5) * 0.8 + 0.06, // the headlight pool sits a little ahead, dark close by and far off
 alt = (Math.floor((tz - off) / SEG) + i) % 2 ? 1 : 0.9;
      const [, top] = P(0, -1.1, z), [, bot] = P(0, 0.72, z);
      const lg = g.createLinearGradient(0, top, 0, bot), v = (c) => Math.round(c * lit * alt);
      lg.addColorStop(0, `rgb(${v(10)},${v(10)},${v(10)})`); lg.addColorStop(0.45, `rgb(${v(26)},${v(24)},${v(22)})`); lg.addColorStop(0.8, `rgb(${v(58)},${v(53)},${v(47)})`); lg.addColorStop(1, `rgb(${v(74)},${v(68)},${v(60)})`);
      arch(z); g.fillStyle = lg; g.fill();
      if (z > 0.3) { g.strokeStyle = `rgba(0,0,0,${0.55 * Math.min(1, z)})`; g.lineWidth = Math.max(0.6, 7 / z); g.stroke();
        arch(z, 0.995); g.strokeStyle = `rgba(190,175,150,${0.08 * lit})`; g.lineWidth = Math.max(0.5, 2 / z); g.stroke(); }
    }
    const glow = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.32);
    glow.addColorStop(0, 'rgba(255,226,180,.6)'); glow.addColorStop(0.08, 'rgba(170,138,100,.3)'); glow.addColorStop(0.5, 'rgba(20,18,16,.0)');
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
    // the floor: the ballast bed lit by the headlights, fading out ahead
    const fl = g.createLinearGradient(0, cy, 0, h);
    // dark ballast rather than a pale slab: crushed stone, its grain catching the headlights nearer the train
    fl.addColorStop(0, 'rgba(40,37,34,0)'); fl.addColorStop(0.4, 'rgba(50,46,41,.7)'); fl.addColorStop(1, 'rgba(72,66,58,.92)');
    { const [lx, ly] = P(-1.15, 0.72, 0.3), [rx] = P(1.15, 0.72, 0.3);
      g.save(); g.beginPath(); g.moveTo(cx, cy); g.lineTo(rx, ly); g.lineTo(lx, ly); g.closePath(); g.fillStyle = fl; g.fill(); g.clip();
      const gp = gravel(); if (gp) { g.globalAlpha = 0.55; g.fillStyle = gp; g.translate(0, (tz * 260) % 64); g.fillRect(0, cy - 64, w, h - cy + 64); g.globalAlpha = 1; }
      g.setTransform(tun.dpr, 0, 0, tun.dpr, 0, 0);
      // far off, the stones blur into the dark (a flat pattern there reads as carpet)
      const fade = g.createLinearGradient(0, cy, 0, cy + (h - cy) * 0.55); fade.addColorStop(0, 'rgba(10,9,8,1)'); fade.addColorStop(1, 'rgba(10,9,8,0)');
      g.fillStyle = fade; g.fillRect(0, cy, w, h - cy);
      g.restore(); }
    // the walls either side: darker concrete, lit a little toward the floor
    for (const sd of [-1, 1]) {
      const [ax, ay] = P(sd * 1.15, -0.05, 0.3), [bx, by] = P(sd * 1.15, 0.72, 0.3);
      const wg = g.createLinearGradient(ax, 0, cx, 0); wg.addColorStop(0, 'rgba(36,33,31,.9)'); wg.addColorStop(1, 'rgba(36,33,31,0)');
      g.fillStyle = wg; g.beginPath(); g.moveTo(cx, cy); g.lineTo(ax, ay); g.lineTo(bx, by); g.closePath(); g.fill();
    }
    // cable runs along both walls: fixed lines into the vanishing point
    g.lineCap = 'round';
    for (const [x, y, c, lw] of [[-1.14, 0.06, 'rgba(14,14,16,.85)', 5], [-1.14, 0.14, 'rgba(18,18,20,.85)', 4], [-1.14, 0.2, 'rgba(22,22,24,.8)', 3], [1.14, 0.08, 'rgba(14,14,16,.85)', 5], [1.14, 0.16, 'rgba(20,20,22,.8)', 3.5]]) {
      const [x0, y0] = P(x, y, 0.55); g.strokeStyle = c; g.lineWidth = lw * (F / 400); g.beginPath(); g.moveTo(x0, y0); g.lineTo(cx, cy); g.stroke();
      const [x1, y1] = P(x, y - 0.02, 0.55); g.strokeStyle = 'rgba(255,230,190,.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y1); g.lineTo(cx, cy); g.stroke();
    }
    // sleepers and rails
    const SL = 0.32, NS = 70, so = tz % SL;
    for (let i = NS; i >= 1; i--) {
      const z = i * SL - so; if (z < 0.3) continue;
      const [ax, ay] = P(-0.66, 0.7, z), [bx] = P(0.66, 0.7, z);
      const a = Math.max(0, 1 - z / (NS * SL)) * Math.min(1, z), th = Math.max(1, 15 * F / 400 / z);
      g.fillStyle = `rgba(36,31,27,${a})`; g.fillRect(ax, ay, bx - ax, th);
      g.fillStyle = `rgba(120,108,92,${a * 0.35})`; g.fillRect(ax, ay, bx - ax, Math.max(0.5, th * 0.22));
    }
    for (const x of [-0.45, 0.45]) {
      const [x0, y0] = P(x, 0.68, 0.3);
      const rg = g.createLinearGradient(0, cy, 0, h); rg.addColorStop(0, 'rgba(220,220,225,.05)'); rg.addColorStop(0.5, 'rgba(225,225,230,.5)'); rg.addColorStop(1, 'rgba(240,240,245,.9)');
      const [x2, y2] = P(x * 1.04, 0.7, 0.3);
      g.fillStyle = 'rgba(30,28,26,.9)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x0, y0); g.lineTo(x2, y2); g.closePath(); g.fill();
      // the rail: a dark web underneath and a polished head catching the headlights
      g.strokeStyle = 'rgba(12,11,10,.9)'; g.lineWidth = Math.max(2.5, 7 * F / 400); g.beginPath(); g.moveTo(x0, y0 + 3); g.lineTo(cx, cy); g.stroke();
      g.strokeStyle = rg; g.lineWidth = Math.max(1.5, 4 * F / 400); g.beginPath(); g.moveTo(x0, y0); g.lineTo(cx, cy); g.stroke();
    }
    // wall lamps: one every few metres on the left wall, streaking as they pass
    const LS = 3.2, NL = 9, lo = tz % LS;
    for (let i = NL; i >= 0; i--) {
      const z = i * LS - lo + 0.2; if (z < 0.22) continue;
      const z2 = z + 0.25 + rotV * 0.25;
      const [x0, y0] = P(-1.08, -0.42, z), [x1, y1] = P(-1.08, -0.42, z2);
      const a = Math.min(1, (NL * LS - z) / (NL * LS)) * (0.65 + pulse * 0.35);
      const lw = Math.max(1.2, 14 * F / 400 / z);
      g.strokeStyle = `rgba(255,214,160,${a})`; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      const hl = g.createRadialGradient(x0, y0, 0, x0, y0, lw * 6);
      hl.addColorStop(0, `rgba(255,200,140,${a * 0.35})`); hl.addColorStop(1, 'rgba(255,200,140,0)');
      g.fillStyle = hl; g.fillRect(x0 - lw * 6, y0 - lw * 6, lw * 12, lw * 12);
    }
    // the cab glass: a faint reflection band and vignette, so it reads as looking out
    const vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.7)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    const rf = g.createLinearGradient(0, 0, w, h * 0.6);
    rf.addColorStop(0, 'rgba(255,255,255,0)'); rf.addColorStop(0.42, 'rgba(255,255,255,0)'); rf.addColorStop(0.5, 'rgba(255,255,255,.035)'); rf.addColorStop(0.58, 'rgba(255,255,255,0)');
    g.fillStyle = rf; g.fillRect(0, 0, w, h);
  }

  // ---------- frame loop: only what's on screen is drawn ----------
  let lastT = performance.now(), raf = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (paused) return;
    if (view === 'pl') stepFlaps(now);
    if (view === 'ca') drawWin(dt);
    if (view === 'tn') drawTun(dt);
  }
  raf = requestAnimationFrame(loop);

  // ---------- lyric places ----------
  const LY = (box, l, o) => {
    lyr = lyric(box, l, { cap: 96, minSize: 24, gap: 0.26, fill: 0.96, lineHeight: 1.08, ...o });
    // the dot font gives an apostrophe a whole cell ("I 'D"): tuck it in against its letters
    if (o?.family === DOT) for (const sp of lyr.spans || []) {
      if (!/['’]/.test(sp.textContent)) continue;
      sp.innerHTML = sp.textContent.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/['’]/g, '<i class="ap">’</i>');
    }
    return lyr;
  };
  function clearPlaces() {
    if (lastPlace === 'tled') { lyrClear(tledBox); tledBox.textContent = ''; el('div', 'idle', tledBox, stopName(1)); }
    if (lastPlace === 'ad') adDress();
    if (lastPlace === 'board') idleBoard();
    if (lastPlace === 'cled') idleCled();
    if (lastPlace === 'card') idleCard();
    if (lastPlace === 'refl') { lyrClear(refl); refl.textContent = ''; }
    if (lastPlace === 'map') { lyrClear(mapLyr); mapLyr.textContent = ''; map.classList.remove('on'); }
    lastPlace = '';
    lyr = null;
  }
  function boardLine(l) {
    flaps(l.text, { amber: l.isChorus });
    ftL.textContent = l.isChorus ? 'Express' : 'Now boarding';
    ftR.textContent = stopName(1);
    lyr = { light: (i) => { (wordCells[i] || []).forEach((c) => c.e.classList.add('lit')); } };
    lastPlace = 'board';
    shoot(P, R.board, { pad: chance(0.5) ? 1.5 : 2 });
  }
  // one poster campaign per song: the same face and ground on every ad, like a real run of posters
  let look = null, lookFor = '';
  const posterLook = () => {
    const id = ctx.track?.name || '';
    if (!look || lookFor !== id) { lookFor = id; look = { face: pick([[SERIF, 700], [HEAVY, 400], [TALL, 400]]), bg: pick(['', 'ink', 'col']) }; }
    return look;
  };
  function adLine(l) {
    ad.className = 'ad ' + posterLook().bg;
    adBox.textContent = ''; adBox.removeAttribute('style');
    adBox.style.cssText = 'position:absolute; inset:16px 16px 70px;';
    const st = posterLook().face;
    LY(adBox, l, { family: st[0], weight: st[1], upper: st[0] !== SERIF, maxSize: 64, mix: false });
    lastPlace = 'ad';
    shoot(P, R.ad, { pad: root.clientHeight > root.clientWidth ? 1.08 : 1.6 }); // on a phone the poster fills the width instead of floating in tiles
  }
  let dotOk = false;
  fontReady('Doto', 900).then(() => { dotOk = true; }, () => {});
  function tledLine(l) {
    if (!dotOk || (root.clientHeight > root.clientWidth && l.words.length > 5)) return boardLine(l);
    tledBox.textContent = '';
    
    LY(tledBox, l, { family: DOT, weight: 900, upper: true, maxSize: 38, minSize: 20, lineHeight: 1.05, fill: 0.86, entrance: false, hero: false, mix: false });
    tled.classList.toggle('amb', !!l.isChorus);
    lastPlace = 'tled';
    shoot(P, R.tled, { pad: 1.2 });
  }
  function cledLine(l) {
    if (!dotOk) return dotOk || cardLine(l);
    cledBox.textContent = '';
    
    LY(cledBox, l, { family: DOT, weight: 900, upper: true, maxSize: 38, minSize: 20, lineHeight: 1.05, fill: 0.86, entrance: false, hero: false, mix: false });
    cled.classList.toggle('amb', !!l.isChorus);
    lastPlace = 'cled';
    shoot(C, R.cled, { pad: 1.2 });
  }
  function cardLine(l) {
    card.className = 'card ' + posterLook().bg;
    cardBox.textContent = ''; cardBox.removeAttribute('style');
    cardBox.style.cssText = 'position:absolute; inset:8px 14px 20px;';
    const st = posterLook().face;
    LY(cardBox, l, { family: st[0], weight: st[1], upper: st[0] !== SERIF, maxSize: 52, mix: false });
    lastPlace = 'card';
    shoot(C, R.card, { pad: root.clientHeight > root.clientWidth ? 1.08 : 1.6 });
  }
  function mapLine(l) {
    map.classList.add('on'); mapLyr.textContent = '';
    LY(mapLyr, l, { family: UI, weight: 700, maxSize: 26, minSize: 13, lineHeight: 1.5, gap: 0.5, fill: 0.98, entrance: false, hero: false, mix: false });
    lastPlace = 'map';
    shoot(C, R.map, { pad: 1.1, maxZ: 3.6 });
  }
  function reflLine(l) {
    refl.textContent = '';
    const tallScr = root.clientHeight > root.clientWidth;
    LY(refl, l, { family: UI, weight: 400, maxSize: tallScr ? 220 : 120, cap: tallScr ? 220 : 96, minSize: 34, fill: 0.92, entrance: 'blur' });
    lastPlace = 'refl';
    shoot(C, R.refl, { pad: root.clientHeight > root.clientWidth ? 1.06 : root.clientWidth < root.clientHeight * 1.35 ? 1.2 : 1.5 });
  }

  // ---------- the ride ----------
  let outAnim = null;
  function trainIn(ms = 3600) {
    trainHere = true;
    if (outAnim) { outAnim.cancel(); outAnim = null; } // a new train: the old one's departure is over
    tr.classList.remove('away');
    tdr.classList.remove('open');
    if (reduce.matches) return;
    tr.animate([{ transform: 'translateX(1900px)' }, { transform: 'translateX(0)' }], { duration: ms, easing: 'cubic-bezier(.15,.7,.25,1)' });
  }
  function trainOut() {
    // a train pulling out can't carry the next line on its side sign: it counts as gone from the moment it leaves
    trainHere = false;
    tdr.classList.remove('open');
    later(() => {
      if (reduce.matches) { if (!trainHere) tr.classList.add('away'); return; }
      if (trainHere) return; // another train came in meanwhile
      const a = outAnim = tr.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-2100px)' }], { duration: 4400, easing: 'cubic-bezier(.5,0,.75,.55)', fill: 'forwards' });
      a.finished.then(() => { if (outAnim !== a) return; outAnim = null; a.cancel(); tr.classList.add('away'); }, () => {});
    }, 1100);
  }
  function board(l) {
    // through the train doors and into the carriage
    tdr.classList.add('open');
    // the line goes straight to the carriage: on the door sign it only showed mid-zoom, half cut off
    shoot(P, R.tdsign, { pad: 1.08, ms: 720, drift: 0 });
    later(() => {
      const rr = tdr.getBoundingClientRect();
      shoot(C, R.cdoor, { pad: 1.05, ms: 0, drift: 0 });
      cdr.classList.add('open'); cdr.classList.remove('st');
      go('ca', { left: rr.left, top: rr.top, width: rr.width, height: rr.height });
      winMode = 'city'; speed = 0; speedT = 0.05; stationOff = 0;
      later(() => { cdr.classList.remove('open'); later(() => { speedT = chorus ? 1.3 : 0.8; }, 900); }, 500);
      caN = 0; caMax = randi(4, 6); arriving = false; mapRides = 0;
      later(() => { if (view === 'ca') { trainHere = false; tr.classList.add('away'); } }, 1200);
      carLine(l, true);
    }, reduce.matches ? 0 : 700);
  }
  function alight(l) {
    // the doors open on the platform and we step out; the train pulls away behind us
    cdr.classList.add('open');
    shoot(C, R.cdoor, { pad: 1.1, ms: 650, drift: 0 });
    later(() => {
      const rr = cdr.getBoundingClientRect();
      stopI = (stopI + 1) % STOPS.length;
      dressStation();
      tr.classList.remove('away'); trainHere = true; tdr.classList.add('open');
      shoot(P, R.tdoor, { pad: 1.1, ms: 0, drift: 0 });
      go('pl', { left: rr.left, top: rr.top, width: rr.width, height: rr.height });
      cdr.classList.remove('open', 'st'); winMode = 'city';
      plN = 1;
      later(() => { boardLine(l); trainOut(); }, reduce.matches ? 0 : 260);
    }, reduce.matches ? 0 : 650);
  }
  function intoTunnel() {
    const node = view === 'ca' ? winA : mouth;
    arriving = false;
    if (view === 'pl') shoot(P, R.mouth, { pad: 1.2, ms: 800, drift: 0 });
    else shoot(C, R.cwin, { pad: 1.15, ms: 800, drift: 0 });
    later(() => {
      if (view === 'tn') return;
      const rr = node.getBoundingClientRect();
      rot = 0; rotV = 0; tz = 0;
      go('tn', { left: rr.left, top: rr.top, width: rr.width, height: rr.height }, 900);
    }, reduce.matches ? 0 : 760);
  }
  function outOfTunnel(l) {
    // the light at the end: a new station grows out of it
    stopI = (stopI + 1) % STOPS.length;
    dressStation();
    tr.classList.add('away'); trainHere = false;
    plN = 0; arriving = false;
    const S = root.getBoundingClientRect(), d = Math.min(S.width, S.height) * 0.2;
    go('pl', { left: S.left + S.width / 2 - d / 2, top: S.top + S.height / 2 - d / 2, width: d, height: d, round: true }, 1000);
    shoot(P, null, { ms: 0, drift: 0 });
    later(() => platformLine(l), reduce.matches ? 0 : 450);
  }

  function platformLine(l) {
    clearPlaces();
    plN++;
    // the ride keeps moving, chorus or not: board, ad, the train pulls in, its sign, then aboard
    if (plN === 1) return boardLine(l);
    if (plN === 2) return trainHere ? boardLine(l) : adLine(l);
    if (plN === 3) {
      if (!trainHere) { trainIn(); boardLine(l); shoot(P, { x: 120, y: 108, w: 460, h: 560 }, { pad: 1.15, ms: 1000, drift: 4000 }); return; }
      return tledLine(l);
    }
    if (plN === 4 && trainHere && !l.isChorus) return tledLine(l);
    if (trainHere) return board(l);
    trainIn(); plN = 3; boardLine(l);
  }
  function carLine(l, first = false) {
    const prev = lastPlace; // clearPlaces forgets the last shot: keep it, so the next line never repeats it
    if (!first) clearPlaces();
    caN++;
    if (arriving) {
      // doors open at the next station: out we go
      arriving = false;
      return alight(l);
    }
    // on a tall phone the line map is wider than the screen (cut off, tiny stops), and the dot sign too narrow for a long line:
    // the line goes to the window or a card instead
    const tallScr = root.clientHeight > root.clientWidth;
    const cramped = tallScr && l.words.length > 5;
    // the window is the big thing in the carriage, so the line goes there most; the dot sign over the doors only on a wide screen, rarely
    // the line map comes up once a ride, not every other line; on a phone the big window takes most lines (the ad strip is small there)
    let opts = (tallScr ? ['refl', 'refl', 'refl', 'card']
      : l.isChorus ? ['refl', 'refl', 'map'] : ['card', 'refl', 'refl', 'map', ...(cramped ? [] : ['cled'])])
      // pulled into a station, the window shows pale wall tiles: no reflection to read the words in
      .filter((p) => (p !== prev || (tallScr && p === 'refl' && reflRun < 2)) && !(p === 'map' && (tallScr || mapRides >= 1)) && !(p === 'refl' && winMode === 'station'));
    if (!opts.length) opts = ['refl', 'card'].filter((p) => p !== prev && !(p === 'refl' && winMode === 'station'));
    if (!opts.length) opts = ['card'];
    const p = first && winMode !== 'station' ? 'refl' : pick(opts);
    reflRun = p === 'refl' ? reflRun + 1 : 0;
    if (p === 'cled') cledLine(l); else if (p === 'card') cardLine(l); else if (p === 'map') { mapRides++; mapLine(l); } else reflLine(l);
    if (caN >= caMax && !l.isChorus) {
      // slowing into the next station: tiles slide in and stop
      arriving = true;
      later(() => {
        if (view !== 'ca') return;
        winMode = 'station'; stationOff = 0; stationStop = 600; speedT = 0;
        cdr.classList.add('st');
      }, Math.min(1600, (l.duration || 3000) * 0.4));
    }
  }

  function onLine(l) {
    const alive = seq.next();
    if (l.isGap || !l.text.trim()) {
      clearPlaces();
      if (l.duration > 2600 && view !== 'tn') {
        chorus = false;
        intoTunnel();
      } else if (root.clientHeight > root.clientWidth) {
        // a tall phone can't show a wide shot, only a random slice of it (half a poster): stay on what's in shot
      } else if (view === 'ca') shoot(C, R.cwide, { pad: 1, ms: 1200 });
      else if (view === 'pl') shoot(P, R.wide, { pad: 1, ms: 1200 });
      return;
    }
    const was = chorus; chorus = !!l.isChorus;
    if (chorus !== was && view === 'ca' && !arriving) speedT = chorus ? 1.3 : 0.8;
    if (!alive()) return;
    if (view === 'tn') return outOfTunnel(l);
    if (view === 'ca') return carLine(l);
    return platformLine(l);
  }

  freshStops();
  shoot(P, R.board, { pad: 1.8, ms: 0 });
  const clk = setInterval(() => { const d = new Date(); bdClk.textContent = d.toTimeString().slice(0, 5); }, 15000);
  bdClk.textContent = new Date().toTimeString().slice(0, 5);

  function reset() {
    clearLater(); seq.cancel();
    Object.entries(STG).forEach(([k, S]) => { S.s.classList.toggle('off', k !== 'pl'); S.s.classList.remove('top'); });
    view = 'pl'; chorus = false; plN = 0; caN = 0; arriving = false; clearPlaces();
    tr.classList.add('away'); trainHere = false; tdr.classList.remove('open'); cdr.classList.remove('open', 'st'); winMode = 'city';
    dressStation();
    shoot(P, R.board, { pad: 1.8, ms: 0 });
  }

  return {
    meta: 'none',
    onTrack(t) { cover = t?.artUrl || ''; freshStops(); reset(); idleBoard(); },
    onLine,
    onWord({ index }) { lyr?.light?.(index); },
    onBeat() {
      pulse = 1;
      if (view === 'ca' && chorus && !reduce.matches && chance(0.35)) { C.s.classList.add('flick'); later(() => C.s.classList.remove('flick'), 70); }
    },
    onTick() {},
    onPause(p) { paused = p; root.getAnimations({ subtree: true }).forEach((a) => { try { if (p && a.playState === 'running') a.pause(); else if (!p && a.playState === 'paused') a.play(); } catch {} }); },
    onReset() { reset(); },
    destroy() { dead = true; clearLater(); clearInterval(clk); cancelAnimationFrame(raf); ro.disconnect(); win.destroy?.(); tun.destroy?.(); },
  };
}
