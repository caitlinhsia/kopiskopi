// Breaking News: the late-night news on the TV in a dark living room.
// The camera sits on the sofa. On screen a real broadcast runs: the
// network bug and LIVE tag, the crawl along the bottom, and each line
// arrives as the news does: a lower third over the studio, a live shot of
// the scene, a full-screen headline, a quote card, a viewer's post read
// out on air. Segments change with a broadcast wipe; the chorus is a red
// BREAKING NEWS stinger and full-screen headlines; in the breaks the
// camera leans back into the room while the TV shows "coming up".
import { el, css, randi, pick, chance, clamp, lyric, songPlaces, songBits, useFonts } from './lib.js';
import { coversFor } from './art.js';

const WW = 1600, WH = 1800; // tall enough that a narrow phone can frame a whole graphic
const SX = 240, SY = 360, SW = 1120, SH = 630; // the TV picture, in room coordinates
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const COND = "'Barlow Condensed', 'Oswald', sans-serif";
const UI = "'Inter', system-ui, sans-serif";
const SERIF = "'Newsreader', Georgia, serif";
const GROT = "'Inter Tight', 'Inter', sans-serif";
const NET = 'K24';
const KICKERS = ['DEVELOPING STORY', 'JUST IN', 'BREAKING', 'EXCLUSIVE', 'ON THE RECORD'];
const PLACES = ['City Centre'];

css('ticker', `
.sc-tv { background: #08080a; overflow: hidden; }
.sc-tv .wd { position: absolute; left: 0; top: 0; width: ${WW}px; height: ${WH}px; transform-origin: 0 0; will-change: transform; }
.sc-tv .wd > * { position: absolute; }
.sc-tv .kk-lyric { display: flex; flex-wrap: wrap; align-content: center; justify-content: flex-start; text-align: left; }
/* the room */
.sc-tv .wall { left: 0; top: 0; width: ${WW}px; height: 1060px; background: radial-gradient(120% 80% at 50% 50%, transparent 40%, rgba(0,0,0,.55)), repeating-linear-gradient(90deg, rgba(255,255,255,.012) 0 2px, transparent 2px 9px), linear-gradient(#17171b, #1e1e23 60%, #19191d); }
.sc-tv .glow { left: 0; top: 0; width: ${WW}px; height: 1060px; background: radial-gradient(46% 40% at 50% 47%, var(--gl, #3a5bd0), transparent 72%); opacity: .34; transition: background .6s; }
.sc-tv .lamp { left: 1400px; top: 640px; width: 520px; height: 520px; translate: -50% -50%; background: radial-gradient(closest-side, rgba(255,196,120,.22), transparent); }
.sc-tv .shade, .sc-tv .stem, .sc-tv .books { display: none; } /* the lamp is off-shot: only its light on the wall */
.sc-tv .shade { left: 1360px; top: 790px; width: 84px; height: 70px; border-radius: 8px 8px 2px 2px; clip-path: polygon(14% 0, 86% 0, 100% 100%, 0 100%); background: linear-gradient(#f7dcae, #d9b17a); box-shadow: 0 0 40px rgba(255,200,130,.5); }
.sc-tv .stem { left: 1398px; top: 860px; width: 8px; height: 90px; background: linear-gradient(90deg, #5a4a36, #a88d65, #5a4a36); }
.sc-tv .floor { left: 0; top: 1060px; width: ${WW}px; height: 740px; background: radial-gradient(40% 30% at 50% 0, color-mix(in srgb, var(--gl, #3a5bd0) 22%, transparent), transparent 80%), repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 2px, transparent 2px 160px), linear-gradient(#2a241e, #120f0c); }
.sc-tv .cons { left: 180px; top: 950px; width: 1240px; height: 120px; border-radius: 4px; background: linear-gradient(color-mix(in srgb, var(--gl, #3a5bd0) 18%, #3b3129) 0 3px, #34302a 3px, #241f1a 50%, #17130f); box-shadow: inset 0 2px 0 rgba(255,255,255,.08), 0 20px 30px rgba(0,0,0,.5); }
.sc-tv .cons::before { content: ''; position: absolute; left: 20px; right: 20px; top: 34px; height: 2px; background: rgba(0,0,0,.35); box-shadow: 0 50px 0 rgba(0,0,0,.35); }
.sc-tv .books { left: 300px; top: 900px; width: 120px; height: 50px; background: linear-gradient(90deg, #6e2d2a 0 22%, #c9b48a 22% 40%, #2d4a5e 40% 64%, #8a7a5a 64% 82%, #3c3c3c 82%); border-radius: 2px; }
.sc-tv .sofa { left: -60px; top: 1210px; width: 1720px; height: 600px; border-radius: 90px 90px 0 0; background: radial-gradient(50% 20% at 50% 0, color-mix(in srgb, var(--gl, #3a5bd0) 30%, transparent), transparent), linear-gradient(#26282d, #111215); box-shadow: inset 0 6px 14px rgba(255,255,255,.05); filter: blur(5px); }
/* the TV */
.sc-tv .tv { left: ${SX - 18}px; top: ${SY - 18}px; width: ${SW + 36}px; height: ${SH + 36}px; border-radius: 8px; background: linear-gradient(#202125, #0c0c0e 40%, #08080a); box-shadow: inset 0 1px 0 rgba(255,255,255,.14), inset 0 0 0 1px #2c2d31, 0 0 0 1px #050506, 0 30px 60px rgba(0,0,0,.6), 0 0 120px color-mix(in srgb, var(--gl, #3a5bd0) 25%, transparent); }
.sc-tv .stand { left: ${SX + SW / 2 - 110}px; top: ${SY + SH + 18}px; width: 220px; height: 22px; border-radius: 0 0 6px 6px; background: linear-gradient(#2a2b2f, #111); }
.sc-tv .scr { left: ${SX}px; top: ${SY}px; width: ${SW}px; height: ${SH}px; overflow: hidden; background: #000; }
.sc-tv .glass { left: ${SX}px; top: ${SY}px; width: ${SW}px; height: ${SH}px; pointer-events: none; background: radial-gradient(18% 22% at 86% 70%, rgba(255,200,140,.08), transparent 70%), linear-gradient(115deg, rgba(255,255,255,.05), rgba(255,255,255,.015) 22%, transparent 34%), radial-gradient(120% 90% at 50% 50%, transparent 70%, rgba(0,0,0,.25)); box-shadow: inset 0 0 0 1px rgba(0,0,0,.6); z-index: 2; }
/* ---- the broadcast ---- */
.sc-tv .scr > * { position: absolute; }
.sc-tv .seg { inset: 0; visibility: hidden; }
.sc-tv .seg.on { visibility: visible; }
.sc-tv .studio { background: linear-gradient(100deg, #0a1226 0 30%, color-mix(in srgb, var(--ac) 50%, #10204a) 100%); }
.sc-tv .studio .vw { position: absolute; left: 300px; right: 0; top: 0; bottom: 40px; /* down to the crawl: no black band */ background: #111 center 30% / cover; opacity: .85; mask: linear-gradient(90deg, transparent, #000 30%); }
.sc-tv .studio .vw::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 55%, rgba(5,9,19,.75)); } /* a clean picture: no dot screen over the photo */
.sc-tv .studio .wallg { display: none; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px) 0 0 / 70px 70px, linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px) 0 0 / 70px 70px; mask: linear-gradient(transparent, #000 30%, #000 70%, transparent); }
.sc-tv .studio .scrn { display: none; position: absolute; right: 70px; top: 90px; width: 300px; height: 190px; border-radius: 6px; background: #111 center / cover; box-shadow: 0 0 0 6px rgba(255,255,255,.08), 0 0 60px color-mix(in srgb, var(--ac) 50%, transparent); }
.sc-tv .studio .desk { display: none; position: absolute; left: -40px; right: -40px; bottom: 0; height: 150px; background: linear-gradient(#f2f4f8, #b9c1cd 30%, #4a5262); clip-path: polygon(6% 30%, 94% 30%, 100% 100%, 0 100%); }
.sc-tv .studio .desk::after { content: '${NET}'; position: absolute; left: 50%; top: 66px; translate: -50% 0; font: 800 34px/1 ${COND}; letter-spacing: .2em; color: rgba(255,255,255,.75); }
.sc-tv .field { background: #111; }
.sc-tv .field .ft { position: absolute; inset: -6%; background: #222 center / cover; animation: tv-kb 26s ease-in-out infinite alternate; }
@keyframes tv-kb { from { transform: scale(1.02) translate(0, 0); } to { transform: scale(1.16) translate(-3%, 2%); } }
.sc-tv .field::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 55%, rgba(0,0,0,.55)); }
.sc-tv .field .loc { position: absolute; left: 50px; top: 92px; font: 700 18px/1 ${COND}; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: rgba(0,0,0,.55); padding: 7px 10px; z-index: 1; }
.sc-tv .fs { background: radial-gradient(90% 120% at 15% 10%, rgba(255,255,255,.07), transparent 60%), linear-gradient(120deg, #0b0f1a, color-mix(in srgb, var(--ac) 22%, #10141f)); }
.sc-tv .fs::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,.06) 50%, transparent 60%) -100% 0 / 200% 100% no-repeat; animation: tv-sweep 6s ease-in-out infinite; }
@keyframes tv-sweep { 0%, 60% { background-position: 120% 0; } 100% { background-position: -100% 0; } }
.sc-tv .fs .im { animation: tv-kb 20s ease-in-out infinite alternate; }
.sc-tv .fs.red { background: linear-gradient(120deg, #0d0e12, #1d1f26 70%, #2a1014); box-shadow: inset 0 -6px 0 #c3121c; }
.sc-tv .fs .im { position: absolute; right: 0; top: 0; bottom: 0; width: 360px; background: #222 center / cover; clip-path: polygon(18% 0, 100% 0, 100% 100%, 0 100%); }
.sc-tv .fs .kick { position: absolute; left: 60px; top: 92px; font: 700 20px/1 ${COND}; letter-spacing: .18em; color: #fff; background: #d0121e; padding: 7px 12px; }
.sc-tv .fs.red .kick { background: #c3121c; color: #fff; }
.sc-tv .fs .hl { position: absolute; left: 60px; top: 140px; width: 700px; height: 330px; color: #fff; }
/* the full-screen graphic comes in four layouts, never the same twice running */
.sc-tv:not(.vert) .fs.lo-full .im { left: 0; width: 100%; clip-path: none; }
.sc-tv .fs.lo-full::before { content: ''; position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, rgba(5,7,12,.9), rgba(5,7,12,.6) 55%, rgba(5,7,12,.15)), linear-gradient(transparent 50%, rgba(5,7,12,.6)); }
.sc-tv .fs.lo-full .kick, .sc-tv .fs.lo-full .hl { z-index: 2; }
.sc-tv:not(.vert) .fs.lo-full .kick { top: 230px; }
.sc-tv:not(.vert) .fs.lo-full .hl { top: 276px; height: 260px; width: 780px; }
.sc-tv:not(.vert) .fs.lo-strip .im { left: 0; right: 0; width: auto; bottom: auto; height: 250px; clip-path: none; }
.sc-tv:not(.vert) .fs.lo-strip .kick { top: 274px; }
.sc-tv:not(.vert) .fs.lo-strip .hl { top: 318px; width: 1000px; height: 220px; }
.sc-tv:not(.vert) .fs.lo-center .im { display: none; }
.sc-tv:not(.vert) .fs.lo-center .kick { left: 50%; translate: -50% 0; top: 100px; }
.sc-tv:not(.vert) .fs.lo-center .hl.kk-lyric, .sc-tv:not(.vert) .fs.lo-center .hl { left: 120px; width: 880px; top: 156px; height: 330px; justify-content: center; text-align: center; border-block: 1px solid rgba(255,255,255,.22); padding: 18px 0; box-sizing: border-box; }
.sc-tv .qt { background: linear-gradient(#f4f1ea, #e4ded2); }
.sc-tv .qt .ph { position: absolute; left: 70px; top: 120px; width: 220px; height: 220px; border-radius: 50%; background: #333 center / cover; box-shadow: 0 0 0 8px #fff, 0 10px 30px rgba(0,0,0,.2); }
.sc-tv .qt .mk { position: absolute; left: 340px; top: 60px; font: 700 180px/1 ${SERIF}; color: var(--ac); opacity: .9; }
.sc-tv .qt .tx { position: absolute; left: 350px; top: 130px; width: 680px; height: 290px; color: #15161a; }
.sc-tv .qt .who { position: absolute; left: 352px; top: 440px; font: 700 20px/1 ${COND}; letter-spacing: .14em; text-transform: uppercase; color: #6a6660; }
.sc-tv .qt .hd { display: none; position: absolute; left: 70px; top: 54px; font: 700 18px/1 ${COND}; letter-spacing: .18em; color: #b0121c; }
.sc-tv .post { background: linear-gradient(130deg, #0c1222, #1b2440); }
.sc-tv .post .hd { position: absolute; left: 60px; top: 92px; font: 700 20px/1 ${COND}; letter-spacing: .18em; color: #8fb1ff; }
.sc-tv .post .card { position: absolute; left: 60px; top: 136px; width: 720px; height: 340px; border-radius: 6px; background: linear-gradient(160deg, rgba(255,255,255,.10), rgba(255,255,255,.03) 50%), rgba(10,14,24,.72); box-shadow: inset 0 1px 0 rgba(255,255,255,.16), inset 4px 0 0 var(--ac), 0 24px 60px rgba(0,0,0,.5); }
.sc-tv .post .av { position: absolute; left: 26px; top: 24px; width: 54px; height: 54px; border-radius: 50%; background: #444 center / cover; }
.sc-tv .post .nm { position: absolute; left: 94px; top: 28px; font: 700 22px/1.1 ${COND}; letter-spacing: .06em; text-transform: uppercase; color: #fff; }
.sc-tv .post .nm span { display: block; font: 500 15px/1.4 ${UI}; letter-spacing: 0; text-transform: none; color: rgba(255,255,255,.55); }
.sc-tv .post .tx { position: absolute; left: 26px; top: 96px; width: 668px; height: 190px; color: #f4f6fa; }
.sc-tv .post .mt { position: absolute; left: 26px; bottom: 20px; font: 600 14px/1 ${COND}; letter-spacing: .14em; color: rgba(255,255,255,.5); display: flex; gap: 26px; }
.sc-tv .post .side { position: absolute; right: 60px; top: 136px; width: 220px; height: 340px; border-radius: 6px; background: #222 center / cover; box-shadow: 0 24px 60px rgba(0,0,0,.5); }
.sc-tv .slate { background: linear-gradient(100deg, #0b0d12 0 45%, color-mix(in srgb, var(--ac) 30%, #0b0d12)); color: #fff; }
.sc-tv .slate .sla { position: absolute; left: 7%; top: 50%; width: 30%; aspect-ratio: 1; translate: 0 -50%; background: #222 center / cover; box-shadow: 0 24px 60px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08); animation: tv-sla 9s ease-out both; }
@keyframes tv-sla { from { scale: 1.06; } to { scale: 1; } }
.sc-tv .slate .slb { position: absolute; left: 43%; right: 7%; top: 50%; translate: 0 -50%; }
.sc-tv .slate b { display: inline-block; padding: 6px 12px; background: #c3121c; font: 700 20px/1 ${COND}; letter-spacing: .24em; }
.sc-tv .slate span { display: block; margin-top: 22px; font: italic 500 46px/1.12 ${SERIF}; letter-spacing: -.01em; text-wrap: balance; }
.sc-tv .slate i { display: block; margin-top: 18px; font: 500 18px/1 ${UI}; font-style: normal; letter-spacing: .04em; color: rgba(255,255,255,.6); }
.sc-tv.vert .slate .sla { left: 50%; top: 33%; width: auto; height: 44%; translate: -50% -50%; }
.sc-tv.vert .slate .slb { left: 9%; right: 9%; top: 75%; text-align: center; }
.sc-tv.vert .slate span { font-size: 40px; }
.sc-tv.vert .slate em { bottom: auto; top: 7%; right: 9%; } /* the ticker runs along the bottom on a phone: the countdown sits clear of it */
.sc-tv .slate em { position: absolute; right: 7%; bottom: 9%; font: 600 26px/1 ${UI}; font-style: normal; font-variant-numeric: tabular-nums; color: rgba(255,255,255,.75); }
/* kopiskopi's own songs have one drawn cover each: a city at night stands in for the big pictures, the cover
   stays in the small framed spots (the box over the anchor's shoulder, the quote photo) */
.sc-tv.own .studio .vw, .sc-tv.own .field .ft, .sc-tv.own .fs.lo-full .im, .sc-tv.own .fs.lo-strip .im { background: radial-gradient(3% 4% at 12% 58%, rgba(255,196,120,.75), transparent), radial-gradient(2.4% 3.2% at 21% 66%, rgba(255,230,170,.6), transparent), radial-gradient(4% 5% at 33% 54%, rgba(120,170,255,.5), transparent), radial-gradient(2.6% 3.4% at 41% 70%, rgba(255,120,120,.55), transparent), radial-gradient(3.4% 4.4% at 52% 60%, rgba(255,210,140,.7), transparent), radial-gradient(2% 2.8% at 61% 52%, rgba(255,255,220,.6), transparent), radial-gradient(4.4% 5.6% at 70% 64%, rgba(130,190,255,.45), transparent), radial-gradient(2.8% 3.6% at 79% 57%, rgba(255,170,110,.65), transparent), radial-gradient(3% 4% at 88% 68%, rgba(255,230,170,.55), transparent), radial-gradient(2.2% 3% at 94% 55%, rgba(255,140,140,.5), transparent), radial-gradient(60% 30% at 50% 62%, rgba(255,170,90,.18), transparent), linear-gradient(180deg, #0b1630 0%, #1a2850 45%, #3a2f4a 62%, #120f18 78%, #08080c 100%) !important; background-size: cover !important; }
.sc-tv.own .field .ft::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(100deg, transparent 0 22px, rgba(190,215,240,.08) 22px 23px); }
/* lower third: over the studio and the live shot */
.sc-tv .l3 { left: 50px; bottom: 58px; width: 720px; visibility: hidden; z-index: 3; }
.sc-tv .l3.on { visibility: visible; }
.sc-tv .l3 .tab { display: inline-block; font: 700 20px/1 ${COND}; letter-spacing: .14em; color: #fff; background: #d0121e; padding: 7px 14px 6px; }
.sc-tv .l3 .mn { position: relative; height: 116px; background: linear-gradient(#ffffff, #eceff3); padding: 8px 22px; box-shadow: 0 8px 20px rgba(0,0,0,.3); }
.sc-tv .l3 .mn > div { position: absolute; inset: 8px 22px; color: #0d1220; --ghost: .22; --gy: 0; } /* the whole line is set, lit word by word: never one word in an empty bar */
.sc-tv .l3 .sb { height: 34px; background: #0d1220; color: #fff; font: 600 17px/34px ${UI}; padding: 0 22px; white-space: nowrap; overflow: hidden; }
.sc-tv .l3.red .mn { background: linear-gradient(160deg, #24262e, #111217); box-shadow: inset 0 -5px 0 #c3121c, 0 8px 20px rgba(0,0,0,.35); }
.sc-tv .l3.red .mn > div { color: #fff; }
.sc-tv .l3.red .tab { background: #c3121c; color: #fff; }
/* always on: bug, clock, crawl */
.sc-tv .bug { left: 40px; top: 32px; display: flex; gap: 8px; align-items: center; z-index: 4; }
.sc-tv .bug b { font: 800 26px/1 ${COND}; color: #fff; background: linear-gradient(#e2202b, #a50f18); padding: 6px 10px 5px; letter-spacing: .04em; }
.sc-tv .bug span { font: 700 16px/1 ${COND}; letter-spacing: .16em; color: #fff; background: rgba(0,0,0,.6); padding: 8px 10px 7px; }
.sc-tv .bug span::before { content: ''; display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #ff3b3b; margin-right: 7px; vertical-align: 1px; }
.sc-tv .crawl { left: 0; right: 0; bottom: 0; height: 40px; background: #0b0f1a; display: flex; z-index: 4; overflow: hidden; }
.sc-tv .crawl .cl { flex: none; width: 110px; background: #f2c400; color: #0b0f1a; font: 800 20px/40px ${COND}; text-align: center; letter-spacing: .06em; z-index: 1; }
.sc-tv .crawl .bw { flex: 1; min-width: 0; overflow: hidden; margin-right: 92px; } /* the headlines run only between the NEWS badge and the clock */
.sc-tv.vert .crawl .bw { margin-right: 0; }
.sc-tv .crawl .bt { display: flex; white-space: nowrap; font: 600 19px/40px ${UI}; color: #fff; }
.sc-tv .crawl .bt span { padding: 0 34px 0 0; }
.sc-tv .crawl .bt span::after { content: '■'; color: #f2c400; font-size: 11px; margin-left: 34px; vertical-align: 3px; }
.sc-tv .crawl .tm { position: absolute; right: 0; top: 0; bottom: 0; width: 92px; background: #1a2033; color: #fff; font: 700 20px/40px ${COND}; text-align: center; }
/* the wipe between segments */
.sc-tv .wipe { left: -40%; top: -10%; width: 40%; height: 120%; z-index: 5; pointer-events: none; visibility: hidden; background: linear-gradient(90deg, transparent, var(--ac) 20%, #d0121e 60%, #0b0f1a 85%, transparent); transform: skewX(-18deg); }
.sc-tv .sting { inset: 0; z-index: 6; visibility: hidden; background: radial-gradient(80% 90% at 50% 40%, #23252d, #0b0c10); box-shadow: inset 0 -10px 0 #c3121c, inset 0 10px 0 #c3121c; display: grid; place-content: center; text-align: center; color: #fff; }
.sc-tv .sting b { font: 800 120px/0.9 ${COND}; letter-spacing: .02em; }
.sc-tv .sting span { font: 700 26px/1 ${COND}; letter-spacing: .4em; margin-top: 12px; }
/* ---- a tall screen: the broadcast's vertical cut. The camera fills the phone with a slice of the TV and
   every graphic is laid out inside that slice (--cl: its left edge, --cw: its width), like news made for vertical */
.sc-tv.vert .studio .scrn, .sc-tv.vert .qt .mk, .sc-tv.vert .post .side { display: none; }
.sc-tv.vert .bug { left: calc(var(--cl) + 16px); top: 24px; }
.sc-tv.vert .crawl { left: var(--cl); right: auto; width: var(--cw); }
.sc-tv.vert .crawl .tm { display: none; }
.sc-tv.vert .field .loc { left: calc(var(--cl) + 16px); top: 76px; }
.sc-tv.vert .fs .im { left: 0; width: 100%; clip-path: none; opacity: .2; }
.sc-tv.vert .fs .kick { left: calc(var(--cl) + 22px); top: 86px; }
.sc-tv.vert .fs .hl { left: calc(var(--cl) + 22px); width: calc(var(--cw) - 44px); top: 136px; height: 380px; }
.sc-tv.vert .l3 { left: calc(var(--cl) + 12px); width: calc(var(--cw) - 24px); bottom: 54px; }
.sc-tv.vert .l3 .mn { height: 210px; }
.sc-tv.vert .qt .hd { left: calc(var(--cl) + 22px); top: 74px; }
.sc-tv.vert .qt .ph { left: calc(var(--cl) + 22px); top: 108px; width: 96px; height: 96px; box-shadow: 0 0 0 5px #fff, 0 8px 20px rgba(0,0,0,.2); }
.sc-tv.vert .qt .who { left: calc(var(--cl) + 132px); top: 146px; }
.sc-tv.vert .qt .tx { left: calc(var(--cl) + 22px); width: calc(var(--cw) - 44px); top: 236px; height: 320px; }
.sc-tv.vert .post .hd { left: calc(var(--cl) + 18px); top: 76px; }
.sc-tv.vert .post .card { left: calc(var(--cl) + 12px); width: calc(var(--cw) - 24px); top: 114px; height: 440px; }
.sc-tv.vert .post .tx { width: auto; right: 22px; height: 290px; }
.sc-tv.vert .slate span { font-size: 44px; padding: 0 12px; }
.sc-tv.vert .sting b { font-size: 70px; }
.sc-tv.vert .sting span { font-size: 16px; letter-spacing: .2em; }
`);

export default function ticker(root, ctx) {
  root.classList.add('sc-tv');
  root.classList.toggle('own', !!ctx.track?.original);
  useFonts('Inter+Tight:wght@600;700;800', 'Barlow+Condensed:wght@600;700;800', 'Inter:wght@400;500;600;700', 'Newsreader:ital,opsz,wght@1,6..72,500;1,6..72,600');
  const wd = el('div', 'wd', root);
  el('div', 'wall', wd);
  const glow = el('div', 'glow', wd);
  el('div', 'lamp', wd);
  el('div', 'floor', wd);
  el('div', 'cons', wd);
  el('div', 'books', wd);
  el('div', 'stem', wd);
  el('div', 'shade', wd);
  el('div', 'tv', wd);
  el('div', 'stand', wd);
  const scr = el('div', 'scr', wd);
  el('div', 'glass', wd);
  el('div', 'sofa', wd);

  // segments
  const studio = el('div', 'seg studio on', scr); const stVw = el('div', 'vw', studio); el('div', 'wallg', studio); const stScrn = el('div', 'scrn', studio); el('div', 'desk', studio);
  const field = el('div', 'seg field', scr); const fieldFt = el('div', 'ft', field); const fieldLoc = el('div', 'loc', field);
  const fs = el('div', 'seg fs', scr); const fsIm = el('div', 'im', fs); const fsKick = el('div', 'kick', fs); const fsHl = el('div', 'hl', fs);
  const qt = el('div', 'seg qt', scr); el('div', 'hd', qt, 'IN THEIR WORDS'); const qtPh = el('div', 'ph', qt); el('div', 'mk', qt, '“'); const qtTx = el('div', 'tx', qt); const qtWho = el('div', 'who', qt);
  const post = el('div', 'seg post', scr); el('div', 'hd', post, 'VIEWERS REACT'); const pc = el('div', 'card', post); const pAv = el('div', 'av', pc); const pNm = el('div', 'nm', pc); const pTx = el('div', 'tx', pc); const pMt = el('div', 'mt', pc); const pSide = el('div', 'side', post);
  // the break promo: the cover, the next line as a teaser, and a clock counting down to it
  const slate = el('div', 'seg slate', scr); const slArt = el('div', 'sla', slate); const slBox = el('div', 'slb', slate);
  el('b', null, slBox, 'COMING UP'); const slT = el('span', null, slBox); const slS = el('i', null, slBox); const slC = el('em', null, slate);
  const l3 = el('div', 'l3', scr); const l3Tab = el('div', 'tab', l3); const l3Mn = el('div', 'mn', l3); const l3Box = el('div', null, l3Mn); const l3Sb = el('div', 'sb', l3);
  const bug = el('div', 'bug', scr); el('b', null, bug, NET); el('span', null, bug, 'LIVE');
  const crawl = el('div', 'crawl', scr); el('div', 'cl', crawl, 'NEWS'); const belt = el('div', 'bt', el('div', 'bw', crawl)); const tm = el('div', 'tm', crawl);
  const wipe = el('div', 'wipe', scr);
  const sting = el('div', 'sting', scr); el('b', null, sting, 'BREAKING NEWS'); el('span', null, sting, 'THIS IS A K24 SPECIAL REPORT');

  // ---------- state ----------
  let slTick = 0;
  let dead = false, lyr = null, cover = ctx.track?.artUrl || '', covers = [], seg = 'studio', lastSeg = '', stay = 0, chorusOn = false, beltAnim = null;
  const timers = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); return t; };
  const clearLater = () => { timers.forEach(clearTimeout); timers.clear(); };
  root.style.setProperty('--ac', ctx.accent || '#3a6bff');
  const art = (k = 0) => (covers.length ? covers[k % covers.length] : cover);
  const bg = (u) => (u ? `url("${u}")` : '');
  const who = () => (ctx.track?.artists ? songBits(ctx).artist : 'The band');

  // ---------- camera: from the sofa ----------
  const R = { room: { x: 0, y: 140, w: WW, h: 1160 }, tv: { x: SX - 40, y: SY - 40, w: SW + 80, h: SH + 80 }, l3: { x: SX + 50, y: SY + SH - 248, w: 720, h: 200 }, left: { x: SX + 40, y: SY + 80, w: 760, h: 440 }, qt: { x: SX + 60, y: SY + 50, w: 1000, h: 430 } };
  let shot = { r: R.tv, pad: 1.06 }, camTok = 0;
  function frame(r, pad) {
    const VW = root.clientWidth || 1, VH = root.clientHeight || 1;
    const cover = Math.max(VW / WW, VH / WH);
    const k = clamp(Math.min(VW / (r.w * pad), VH / (r.h * pad)), cover, cover * 3);
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    return { k, tx: clamp(VW / 2 - cx * k, VW - WW * k, 0), ty: clamp(VH / 2 - cy * k, VH - WH * k, 0), VW, VH, cover };
  }
  function place(tx, ty, k, ms, ease = 'cubic-bezier(.45,0,.2,1)') {
    wd.style.transition = ms && !reduce.matches ? `transform ${ms}ms ${ease}` : 'none';
    wd.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(4)})`;
  }
  const tall = () => root.clientWidth < root.clientHeight * 0.9;
  // the vertical slice of the picture a tall screen shows: as wide as the phone's shape allows at full picture height
  let col = null;
  function setVert() {
    const VW = root.clientWidth || 1, VH = root.clientHeight || 1, t = tall();
    root.classList.toggle('vert', t);
    if (!t) { col = null; return; }
    const cw = Math.min(SW, SH * (VW / VH) * 0.98);
    root.style.setProperty('--cw', cw.toFixed(0) + 'px');
    root.style.setProperty('--cl', ((SW - cw) / 2).toFixed(0) + 'px');
    col = { x: SX + (SW - cw) / 2, y: SY, w: cw, h: SH };
  }
  setVert();
  function shoot(r, { pad = 1.06, ms = 1000, drift = 7000 } = {}) {
    const tok = ++camTok; shot = { r, pad };
    const f = frame(r, pad);
    place(f.tx, f.ty, f.k, ms);
    if (!drift || reduce.matches) return;
    later(() => {
      if (tok !== camTok) return;
      const k = Math.min(f.k * 1.03, f.cover * 3.1);
      place(clamp(f.VW / 2 - (f.VW / 2 - f.tx) * (k / f.k), f.VW - WW * k, 0), clamp(f.VH / 2 - (f.VH / 2 - f.ty) * (k / f.k), f.VH - WH * k, 0), k, drift, 'cubic-bezier(.3,0,.4,1)');
    }, ms + 30);
  }
  // what the camera looks at for each segment: the whole TV on a wide screen, the words up close on a phone
  const aim = (s) => {
    const squarish = root.clientWidth < root.clientHeight * 1.35;
    // on a squarish screen the whole TV leaves the caption small: the camera often pushes in on the caption instead
    if (!tall() && squarish && (s === 'studio' || s === 'field') && chance(0.6)) return shoot(R.l3, { pad: 1.45 });
    if (!tall()) return shoot(R.tv, { pad: squarish ? 1.02 : chance(0.3) ? 1.04 : 1.2 });
    return shoot(col || R.tv, { pad: 1.0 });
  };
  const ro = new ResizeObserver(() => { const was = col; setVert(); if (was && shot.r === was && col) shot.r = col; const f = frame(shot.r, shot.pad); place(f.tx, f.ty, f.k, 0); });
  ro.observe(root);

  // ---------- broadcast furniture ----------
  function clock() { const t = new Date().toTimeString().slice(0, 5); tm.textContent = t; }
  function fillBelt() {
    belt.textContent = '';
    const sw = songPlaces(ctx, ['Midnight', 'Heartbreak', 'Forever'], '').filter((w) => w.length > 3);
    const S = (k) => sw[k % Math.max(1, sw.length)] || 'Midnight';
    const song = ctx.track?.name || 'the single';
    // obviously made-up stories: nothing that could pass for real news about a real artist
    const fromSong = [`Forecast: heavy ${S(0).toLowerCase()} after midnight, bring a coat`, `${S(1)} Road closed for an impromptu singalong`, `Scientists still can't explain ${S(2).toLowerCase()}`];
    const b = songBits(ctx);
    const heads = [`“${song}” stuck in heads citywide, doctors baffled`, `Neighbours report “${b.pick(b.phrases, 1)}” through the wall`, `Kettles reportedly boiling in time with “${song}”`, `Weather: 100% chance of “${b.pick(b.phrases, 2)}”`, `Local cat unmoved by “${song}”`, `Night bus turns into a choir, again`];
    const six = [...fromSong.slice(0, 2), ...heads.sort(() => Math.random() - 0.5).slice(0, 4)].sort(() => Math.random() - 0.5);
    for (let k = 0; k < 2; k++) six.forEach((t) => el('span', '', belt, t));
    beltAnim?.cancel();
    requestAnimationFrame(() => {
      const w = belt.scrollWidth / 2;
      if (!reduce.matches && w > 0) beltAnim = belt.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w * 11, iterations: Infinity });
    });
  }
  function setCover(u) {
    cover = u || '';
    stScrn.style.backgroundImage = bg(art(2) || cover);
    stVw.style.backgroundImage = bg(cover);
    fieldFt.style.backgroundImage = bg(art(1));
  }

  // ---------- segments and the wipe between them ----------
  const SEG = { studio, field, fs, qt, post, slate };
  function cut(s, dress, { wipeIt = true } = {}) {
    const go = () => {
      Object.entries(SEG).forEach(([k, e]) => e.classList.toggle('on', k === s));
      l3.classList.remove('on');
      dress();
      glow.style.setProperty('--gl', s === 'qt' ? '#d8d2c4' : s === 'fs' && chorusOn ? '#c0121c' : s === 'post' ? '#3b5bd6' : s === 'field' ? '#8a7a6a' : 'var(--ac)');
    };
    lastSeg = seg; seg = s;
    if (!wipeIt || reduce.matches) return go();
    // a different broadcast move each time, never the same one twice running
    let k = randi(0, 3); if (k === lastMove) k = (k + 1) % 4; lastMove = k;
    const inc = SEG[s], out = SEG[lastSeg];
    if (k === 0) { // the channel's wipe
      wipe.style.visibility = 'visible';
      const a = wipe.animate([{ transform: 'translateX(0) skewX(-18deg)' }, { transform: `translateX(${SW * 1.4 + 500}px) skewX(-18deg)` }], { duration: 620, easing: 'cubic-bezier(.6,0,.35,1)' });
      later(go, 250);
      a.finished.then(() => { wipe.style.visibility = 'hidden'; }, () => {});
    } else if (k === 1) { // a hard cut on the beat, with a one-frame flash
      go();
      scr.animate([{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], { duration: 160, easing: 'ease-out' });
    } else if (k === 2) { // push in: the new story grows out of the middle of the screen
      go();
      inc?.animate([{ transform: 'scale(.55)', opacity: 0, borderRadius: '10px' }, { transform: 'scale(1)', opacity: 1, borderRadius: '0' }], { duration: 640, easing: 'cubic-bezier(.2,.8,.2,1)' });
      if (out && out !== inc) { out.classList.add('on'); out.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.12)', filter: 'brightness(.4)' }], { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => { if (seg !== lastSeg) out.classList.remove('on'); }, () => {}); inc.style.zIndex = 1; later(() => { inc.style.zIndex = ''; }, 660); }
    } else { // slide: the new story pushes the old one off to the left
      go();
      if (out && out !== inc) { out.classList.add('on'); out.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], { duration: 560, easing: 'cubic-bezier(.65,0,.25,1)' }).finished.then(() => { if (seg !== lastSeg) out.classList.remove('on'); }, () => {}); }
      inc?.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 560, easing: 'cubic-bezier(.65,0,.25,1)' });
    }
  }
  let lastMove = -1;
  const LY = (box, l, o = {}) => (lyr = lyric(box, l, { cap: 120, minSize: 22, gap: 0.24, fill: 0.97, ...o }));
  const clearAll = () => { [l3Box, fsHl, qtTx, pTx].forEach((b) => { b.textContent = ''; b.classList.remove('kk-lyric'); b.removeAttribute('style'); }); lyr = null; };

  function lowerThird(l, s) {
    const fresh = seg !== s;
    const dress = () => {
      clearAll();
      l3.classList.toggle('red', !!l.isChorus);
      l3Tab.textContent = l.isChorus ? 'BREAKING NEWS' : s === 'field' ? 'ON THE SCENE' : pick(['BREAKING', 'JUST IN', 'DEVELOPING']); // the bug in the corner already says LIVE
      let place = '';
      if (s === 'field') { place = pick(songPlaces(ctx, PLACES, 'stop').slice(0, 5)); fieldFt.style.backgroundImage = bg(art(randi(1, 4))); fieldLoc.textContent = place; }
      l3Sb.textContent = s === 'field' ? `${place} · ${who()} · live` : `${who()} · ${ctx.track?.name || ''}`;
      LY(l3Box, l, l.isChorus ? { family: COND, weight: 700, upper: true, lineHeight: 1.0, maxSize: 54, entrance: fresh ? 'rise' : 'slide', mix: false } : { family: GROT, weight: 600, lineHeight: 1.05, maxSize: 48, entrance: fresh ? 'rise' : 'slide', mix: false });
      l3.classList.add('on');
    };
    if (fresh) cut(s, dress); else dress();
    aim(s);
  }
  let fsLo = '';
  function fullscreen(l) {
    cut('fs', () => {
      clearAll();
      fs.classList.toggle('red', !!l.isChorus);
      const los = ['lo-split', 'lo-full', 'lo-strip', 'lo-center'].filter((k) => k !== fsLo);
      fsLo = pick(los); fs.classList.remove('lo-split', 'lo-full', 'lo-strip', 'lo-center'); fs.classList.add(fsLo);
      fsIm.style.backgroundImage = [bg(art(randi(0, 4))), bg(art(0))].filter(Boolean).join(', '); // the cover underneath, so a photo that fails to load never leaves a grey block
      fsKick.textContent = l.isChorus ? 'BREAKING NEWS' : pick(KICKERS);
      // verse: a sharp grotesk in sentence case; the chorus: tall condensed caps, the only shouting the channel does
      // each layout has its own voice for a verse line: a documentary serif over the photo, a grotesk in the split and strip, quiet caps when centred
      const verse = fsLo === 'lo-full' ? { family: SERIF, weight: 600, lineHeight: 1.05, maxSize: 84, entrance: 'blur', mix: false } : fsLo === 'lo-center' ? { family: COND, weight: 600, upper: true, lineHeight: 1.02, maxSize: 90, entrance: 'rise', mix: false } : { family: GROT, weight: fsLo === 'lo-strip' ? 800 : 700, lineHeight: 1.02, maxSize: 88, entrance: fsLo === 'lo-strip' ? 'slide' : 'rise', mix: false };
      LY(fsHl, l, l.isChorus ? { family: COND, weight: 800, upper: true, lineHeight: 0.98, maxSize: 104, entrance: 'rise', mix: false } : verse);
      fsHl.style.fontStyle = !l.isChorus && fsLo === 'lo-full' ? 'italic' : '';
    });
    aim('fs');
  }
  function quote(l) {
    cut('qt', () => {
      clearAll();
      qtPh.style.backgroundImage = bg(art(randi(0, 3)));
      qtWho.textContent = '— ' + who() + ', tonight';
      LY(qtTx, l, { family: SERIF, weight: 500, lineHeight: 1.12, maxSize: 70, entrance: 'blur', mix: false });
      qtTx.style.fontStyle = 'italic';
    });
    aim('qt');
  }
  function viewerPost(l) {
    cut('post', () => {
      clearAll();
      const b = songBits(ctx), lo = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
      const h = '@' + pick([`${lo(b.first)}_fan`, `${lo(b.title)}.on.repeat`, `${lo(b.words[0] || b.title)}_${lo(b.words[1] || 'live')}`, `${lo(b.album).slice(0, 14)}stan`]);
      pAv.style.backgroundImage = bg(art(randi(1, 5)));
      pNm.innerHTML = '';
      pNm.append(h.replace('@', '').replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()));
      el('span', null, pNm, h + ' · 2m');
      pMt.innerHTML = `<span>${randi(1, 9)}.${randi(0, 9)}K LIKES</span><span>${randi(40, 900)} SHARES</span><span>VIA SOCIAL</span>`;
      pSide.style.backgroundImage = bg(art(randi(0, 5)));
      LY(pTx, l, { family: UI, weight: 500, lineHeight: 1.22, maxSize: 52, entrance: 'rise', mix: false });
    });
    aim('post');
  }
  let stungFor = '';
  function stinger(then) {
    if (reduce.matches) return then();
    sting.style.visibility = 'visible';
    const a = sting.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', offset: 0.3 }, { clipPath: 'inset(0 0 0 0)', offset: 0.7 }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 1100, easing: 'cubic-bezier(.6,0,.3,1)' });
    later(then, 520);
    a.finished.then(() => { sting.style.visibility = 'hidden'; }, () => {});
    shoot(col || R.tv, { pad: tall() ? 1.0 : 1.02, ms: 500 });
  }

  function onLine(l) {
    if (!covers.length) coversFor(ctx.track).then((c) => { if (c?.length) { covers = [cover, ...c.filter((u) => u !== cover)]; fieldFt.style.backgroundImage = bg(art(1)); } }, () => {});
    if (l.isGap || !l.text.trim()) {
      chorusOn = false;
      if (l.duration > 2600) {
        // a break: the camera leans back into the room, the TV runs the "coming up" slate
        const nxt = l.nextLine?.text?.trim();
        cut('slate', () => {
          clearAll();
          slArt.style.backgroundImage = bg(art(2));
          slT.textContent = nxt ? `“${nxt.split(/\s+/).slice(0, 7).join(' ')}${nxt.split(/\s+/).length > 7 ? '…' : ''}”` : (ctx.track?.name || '').replace(/\s*[([].*$/, '');
          slS.textContent = who() + ' · after the break';
          const end = performance.now() + l.duration;
          clearInterval(slTick);
          const tick = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); slC.textContent = `0:${String(s).padStart(2, '0')}`; if (!s || dead) clearInterval(slTick); };
          tick(); slTick = setInterval(tick, 250);
        });
        shoot(root.classList.contains('vert') ? R.tv : R.room, { pad: 1, ms: 1600, drift: 9000 }); // on a phone the room shot leaves the TV tiny
      }
      return;
    }
    if (l.isChorus) {
      const first = !chorusOn; chorusOn = true;
      const go = () => (chance(0.55) || seg !== 'fs' ? fullscreen(l) : lowerThird(l, 'field'));
      const id = ctx.track?.name || ''; const once = first && stungFor !== id; if (once) stungFor = id;
      return once ? stinger(() => fullscreen(l)) : first ? fullscreen(l) : go();
    }
    chorusOn = false;
    // a segment sometimes holds for another line, then the next story
    if (l.reprise) stay = 0; // a held line's second shot is always a new story
    if (stay > 0 && (seg === 'studio' || seg === 'field')) { stay--; return lowerThird(l, seg); }
    const opts = ['studio', 'field', 'fs', 'qt', 'post'].filter((s) => s !== seg);
    const w = { studio: 3, field: 3, fs: 2, qt: 1.2, post: 1.2 };
    let tot = opts.reduce((a, s) => a + w[s], 0), r = Math.random() * tot, s = opts[0];
    for (const o of opts) { r -= w[o]; if (r <= 0) { s = o; break; } }
    stay = s === 'studio' || s === 'field' ? randi(0, 2) : 0;
    if (s === 'studio' || s === 'field') return lowerThird(l, s);
    if (s === 'fs') return fullscreen(l);
    if (s === 'qt') return quote(l);
    return viewerPost(l);
  }

  setCover(ctx.track?.artUrl);
  fillBelt();
  clock();
  const clk = setInterval(clock, 15000);
  shoot(col || R.tv, { pad: 1.06, ms: 0 });

  return {
    lead: 250, // ms early to get each line: graphics cut straight in
    meta: 'none',
    onTrack(t) {
      clearLater(); chorusOn = false; covers = []; stay = 0;
      root.classList.toggle('own', !!t?.original); setCover(t?.artUrl); fillBelt();
      clearAll(); cut('studio', () => {}, { wipeIt: false });
      shoot(col || R.tv, { pad: 1.06, ms: 0 });
    },
    onLine,
    onWord({ index }) { lyr?.light?.(index); },
    onBeat() {},
    onTick() {},
    onPause(p) { root.getAnimations({ subtree: true }).forEach((a) => { try { if (p && a.playState === 'running') a.pause(); else if (!p && a.playState === 'paused') a.play(); } catch {} }); },
    onReset() { clearLater(); chorusOn = false; clearAll(); cut('studio', () => {}, { wipeIt: false }); shoot(col || R.tv, { pad: 1.06, ms: 0 }); },
    destroy() { dead = true; clearLater(); clearInterval(clk); clearInterval(slTick); ro.disconnect(); beltAnim?.cancel(); },
  };
}
