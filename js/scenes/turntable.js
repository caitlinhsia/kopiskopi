// Hi-Fi: a music corner with two stations the camera pans between at the
// song's seams. The sideboard: a record player on a stereo stack (VU meters,
// LED bars, VFD, tape deck). The bed: a Walkman with foam headphones, each
// line marked on the tape label, a strip of masking tape, a sticker, or the
// J-card, where every line so far becomes the tracklist. Now and then a phone
// lying by the stereo buzzes and the lyric arrives as a text. Beside the
// stack sits a crate of records, flipped through as the song goes: every
// sleeve's title is a lyric. A remote on the sideboard clicks the stereo
// over, the tuner's needle sweeps the dial at each new stretch, and the tape
// deck's counter ticks round.
//
// The sideboard: a record player sitting on top of a stereo unit.
// Each lyric is pressed into a groove ring on the record; the ring turns under
// the needle and the letters light up as the needle "plays" them, and the arm
// tracks inward over the song. Below it, the graphic equalizer's LED bars
// dance between two swinging VU needles, and the deck's VFD scrolls the line.
// The words move between the two: some lines are set big in the liner notes
// beside the stack, others are spelt out word by word in bright segments
// across the equalizer bars while the notes go quiet. The chorus does both,
// with the bars running peak-red.
import { el, css, svg, anim, out, rand, pick, chance, measure, fontReady, useFonts, clamp, sequencer, lyric, canvas, noise, write, fitRows, tornPath, cutPath, tape } from './lib.js';
import { artCycler, artFrame } from './art.js';


// the collage: the room, the furniture and the gear are cut from card and paper
// (grain, torn and scissor edges, tape, soft paper shadows). Dials and screens stay crisp.
const TGRAIN = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .25  0 0 0 .55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
const TSH = '0 .4vmin .8vmin rgba(10,6,2,.42), 0 1.6vmin 3vmin rgba(10,6,2,.28)';
const PAPER = (c) => `background: ${c}; background-image: ${TGRAIN}; background-blend-mode: multiply;`;

css('turntable', `
/* two stations in one room, the camera pans between them */
.sc-turntable { background: #1a1210; overflow: hidden; }
.sc-turntable .cam { position: absolute; top: 0; left: 0; height: 100%; width: 200%; will-change: transform; }
.sc-turntable .stn { position: absolute; top: 0; height: 100%; width: 50%; overflow: hidden; box-sizing: border-box; }
.sc-turntable .dk { left: 0; }
.sc-turntable .wkst { left: 50%; }

.sc-turntable .dk { background:
  radial-gradient(ellipse at 30% 20%, rgba(255,220,170,.22), transparent 55%),
  repeating-linear-gradient(92deg, rgba(0,0,0,.08) 0 3px, transparent 3px 11px),
  linear-gradient(160deg, #5a3a22, #3a2414 60%, #24150b);
  display: flex; align-items: center; justify-content: center; gap: 4vw; padding: 4vh 5vw 12vh; }
/* the room: a plaster wall with a lamp on it above the wooden sideboard */
.sc-turntable .dk::before { content: ''; position: absolute; inset: 0 0 38% 0; pointer-events: none;
  background: radial-gradient(ellipse 50% 70% at 78% 0%, rgba(255,214,150,.28), transparent 70%), linear-gradient(#2b2019, #1f1712);
  box-shadow: 0 1px 0 rgba(255,220,170,.16), 0 18px 40px rgba(0,0,0,.45); }
.sc-turntable.tall .dk::before { inset: 0 0 52% 0; }
.sc-turntable .dk .mote { position: absolute; width: 2px; height: 2px; border-radius: 50%; background: rgba(255,236,200,.75); pointer-events: none; animation: tt-mote linear infinite; }
@keyframes tt-mote { 0% { transform: translate(0,0); opacity: 0; } 15% { opacity: .9; } 85% { opacity: .6; } 100% { transform: translate(var(--mx), var(--my)); opacity: 0; } }
.sc-turntable .dk .rig { position: relative; flex: none; }
.sc-turntable .dk .sleeve { position: absolute; width: 58%; aspect-ratio: 1; left: -13%; top: -11%; rotate: -7deg; z-index: 0; overflow: hidden; border-radius: 2px;
  background: #1a1410; box-shadow: 0 30px 50px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.08); transition: rotate .9s cubic-bezier(.2,.8,.2,1), translate .9s cubic-bezier(.2,.8,.2,1); }
.sc-turntable .dk .sleeve::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(115deg, rgba(255,255,255,.14), transparent 40%), linear-gradient(transparent 70%, rgba(0,0,0,.35)); }
.sc-turntable.tall .dk .sleeve { width: 46%; left: -6%; top: -14%; }
.sc-turntable .dk .rig .deck { z-index: 1; }
.sc-turntable .dk .liner .txt.f-caps .lw { letter-spacing: .02em; }
.sc-turntable .dk .liner .txt.f-mono { text-shadow: none; }
.sc-turntable .dk .liner .side b { display: inline; margin-right: .6em; color: #ffd38a; font-weight: 500; }
.sc-turntable.tall .dk { flex-direction: column; gap: 3vh; padding: 9vh 5vw 12vh; }
.sc-turntable .dk .deck { position: relative; flex: none; width: var(--dw); aspect-ratio: 1.12; border-radius: 22px;
  background: linear-gradient(145deg, #2a1a10, #1a0f08); padding: 2.2%;
  box-shadow: 0 50px 90px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.12); }
.sc-turntable .dk .plate { position: relative; width: 100%; height: 100%; border-radius: 14px;
  background: repeating-linear-gradient(90deg, #b9b6b0 0 1px, #c9c6c0 1px 3px), #c3c0ba;
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.3), inset 0 10px 30px rgba(255,255,255,.3); overflow: hidden; }
.sc-turntable .dk svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-turntable .dk svg.front, .sc-turntable .dk svg.spin { will-change: transform; }
.sc-turntable .dk .door .sp, .sc-turntable .dk .vu, .sc-turntable .dk .scene-canvas { will-change: transform; } /* redrawn every frame: kept on their own layers */
.sc-turntable .dk .lyr { font-family: 'Playfair Display', serif; font-style: italic; font-weight: 700; }
.sc-turntable .dk .lyr tspan { fill: #5d4e40; fill-opacity: .16; transition: fill .15s, fill-opacity .15s; }
.sc-turntable .dk .lyr tspan.on { fill: #fff3dc; fill-opacity: 1; }
.sc-turntable .dk .lyr.chorus tspan.on { fill: var(--accent); filter: brightness(1.8); }
.sc-turntable .dk .btn33 { font: 700 15px 'DM Mono', monospace; fill: #333; }
.sc-turntable .dk .speck { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: rgba(255,240,210,.7);
  animation: tt-speck linear infinite; pointer-events: none; }
@keyframes tt-speck { from { transform: translate(0,0); opacity: 0; } 20% { opacity: .8; } to { transform: translate(60px,-220px); opacity: 0; } }
.sc-turntable .dk .liner { position: relative; flex: 1; align-self: stretch; min-width: 0; display: flex; flex-direction: column; justify-content: center; color: #f6e6c8; }
.sc-turntable.tall .dk .liner { flex: 1; width: 100%; }
.sc-turntable .dk .liner .side { font: 500 clamp(10px, 1.5vmin, 14px) / 1 'DM Mono', monospace; letter-spacing: .2em; text-transform: uppercase; color: rgba(246,230,200,.55); padding-bottom: 1.6em; border-bottom: 1px solid rgba(246,230,200,.2); margin-bottom: 1.4em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-turntable .dk .liner .txt { min-height: 0; --ljust: flex-start; --lalign: left; --ghost: .22; text-shadow: 0 2px 18px rgba(0,0,0,.45); }

.sc-turntable .dk .liner .txt.chorus .lw:not(.wait) { color: #ffd38a; }
.sc-turntable .dk .notefly { font: 700 30px serif; fill: #fff3dc; }
.sc-turntable .dk .liner .txt { transition: opacity .5s; }
.sc-turntable .dk .liner { transition: opacity .5s, filter .5s; }

/* words still to be sung sit in their rows: no entrance offset nudging them into the row above */
.sc-turntable .dk .liner .txt .lw.wait { transform: none !important; }
/* the hero word is bold from the start, so the fit measures the width it will have when lit (no re-wrap past the edge) */
.sc-turntable .dk .liner .txt .lw.hero { font-weight: bolder; }
.sc-turntable .dk .liner { transition: opacity .35s; } .sc-turntable .dk .liner.leaning { opacity: 0; }
.sc-turntable .dk .liner .txt { transition: opacity .5s, filter .5s; }
.sc-turntable .dk .liner .txt { padding: 0; }
/* the record jacket: a square of printed card standing in front of the crate, its vinyl half out */
.sc-turntable .dk .liner { align-items: center; justify-content: flex-start; }
.sc-turntable .dk .liner .side { display: none; }
.sc-turntable .dk .jk { position: relative; flex: none; height: 54%; aspect-ratio: 1; max-width: 66%; margin-top: -3%; align-self: center; translate: -8% 0;
  color: var(--jink, #17140f); will-change: transform; transform-origin: 50% 100%; }
.sc-turntable .dk .jk .card { position: absolute; inset: 0; ${PAPER('var(--jbg, #e9e3d4)')} clip-path: var(--jcut, none); filter: drop-shadow(0 6px 0 rgba(0,0,0,.28)); }
.sc-turntable .dk .jk .vin { position: absolute; top: 4%; bottom: 4%; right: 2%; aspect-ratio: 1; border-radius: 50%; translate: var(--vx, 0) 0; transition: translate .7s cubic-bezier(.2,.8,.2,1);
  background: radial-gradient(circle, var(--jlab, #e8452b) 0 16%, #0c0c0c 16.5% 18%, transparent 18.5%), repeating-radial-gradient(circle, #141414 0 2px, #1f1f1f 2px 4px); }
.sc-turntable.tall .dk .jk .vin { display: none; }
.sc-turntable .dk .jk .txt { position: absolute; left: 9%; right: 9%; top: 8%; bottom: 17%; text-shadow: none !important; --ghost: .2; transition: opacity .3s; }
.sc-turntable .dk .jk .txt.chorus .lw:not(.wait) { color: inherit; }
.sc-turntable .dk .jk .m { position: absolute; left: 9%; right: 9%; bottom: 6%; display: flex; justify-content: space-between; gap: 1em; font: 500 clamp(8px, 1.3vmin, 12px)/1 'DM Mono', monospace; letter-spacing: .14em; text-transform: uppercase; opacity: .75; white-space: nowrap; overflow: hidden; }
.sc-turntable .dk .jk .m span:last-child { overflow: hidden; text-overflow: ellipsis; }
.sc-turntable .dk .jk .big { position: absolute; left: 9%; right: 9%; top: 8%; bottom: 17%; display: flex; flex-direction: column; justify-content: flex-end; opacity: 0; transition: opacity .3s; line-height: .95; overflow: hidden; }
.sc-turntable .dk .jk .big b { display: block; font-size: 1em; }
.sc-turntable .dk .jk .big i { display: block; font: 500 .26em/1.3 'DM Mono', monospace; letter-spacing: .14em; text-transform: uppercase; font-style: normal; opacity: .7; margin-top: .6em; }
.sc-turntable .dk .jk.blank .txt { opacity: 0; }
.sc-turntable .dk .jk .cat { position: absolute; left: 9%; top: 3.4%; font: 500 clamp(7px, 1.1vmin, 11px)/1 'DM Mono', monospace; letter-spacing: .12em; text-transform: uppercase; opacity: .7; }
.sc-turntable .dk .jk[data-lay='rule'] .txt { border-top: 2px solid currentColor; border-bottom: 2px solid currentColor; padding: .5em 0; }
.sc-turntable .dk .jk[data-lay='band'] .txt { background: var(--jhot); color: var(--jbg) !important; padding: .4em .5em; }
.sc-turntable .dk .jk[data-lay='band'] .txt .lw.hero:not(.wait) { color: var(--jink); }
.sc-turntable .dk .jk.blank .big { opacity: 1; }
.sc-turntable .dk .jk.old { position: absolute; margin: 0; translate: none; pointer-events: none; }
.sc-turntable .dk .jk .card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(115deg, rgba(255,255,255,.14), transparent 35%), linear-gradient(transparent 75%, rgba(0,0,0,.18)); pointer-events: none; }
.sc-turntable .dk .jk .stk { position: absolute; right: 7%; top: 6%; z-index: 2; padding: .5em .7em; border-radius: 50%; aspect-ratio: 1; display: grid; place-items: center; font: 400 clamp(8px, 1.4vmin, 13px)/1 'Archivo Black', sans-serif; text-transform: uppercase; background: var(--jhot); color: var(--jbg); rotate: 12deg; }
.sc-turntable.tall .dk .jk { height: auto; flex: 1; aspect-ratio: auto; width: 90%; max-width: none; margin: 0 0 2%; translate: none; }
.sc-turntable.tall .dk .jk .txt { top: 9%; bottom: 20%; }
.sc-turntable.tall .dk .jk .stk { display: none; }
.sc-turntable .dk .col { position: relative; flex: none; width: var(--dw); display: flex; flex-direction: column; gap: calc(var(--dw) * .035); }
.sc-turntable .dk .hifi { position: relative; z-index: 1; width: 100%; border-radius: calc(var(--dw) * .02); padding: calc(var(--dw) * .025) calc(var(--dw) * .03);
  background: linear-gradient(#3d4046, #26282c 60%, #1d1f22); display: grid; grid-template-columns: 1fr 3.4fr 1fr; gap: calc(var(--dw) * .018) calc(var(--dw) * .025); align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), inset 0 -2px 0 rgba(0,0,0,.4), 0 calc(var(--dw) * .03) calc(var(--dw) * .06) rgba(0,0,0,.55); }
.sc-turntable .dk .hifi::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: repeating-linear-gradient(90deg, rgba(255,255,255,.03) 0 1px, transparent 1px 3px); pointer-events: none; }
.sc-turntable .dk .vu { position: relative; aspect-ratio: 1.3; border-radius: calc(var(--dw) * .008); background: radial-gradient(ellipse at 50% 120%, #fff4c9, #e8c97a 70%, #b8923e); box-shadow: inset 0 0 calc(var(--dw) * .015) rgba(80,40,0,.6), 0 0 0 calc(var(--dw) * .005) #111; overflow: hidden; }
.sc-turntable .dk .vu svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sc-turntable .dk .vu .pk { position: absolute; right: 7%; top: 10%; width: calc(var(--dw) * .014); aspect-ratio: 1; border-radius: 50%; background: #5a1a12; }
.sc-turntable .dk .vu .pk.on { background: #ff3b2f; box-shadow: 0 0 8px #ff3b2f; }
.sc-turntable .dk .glass { position: relative; aspect-ratio: 3.1; border-radius: calc(var(--dw) * .008); background: #050607; overflow: hidden; box-shadow: inset 0 0 0 calc(var(--dw) * .005) #0c0d0f, inset 0 calc(var(--dw) * .012) calc(var(--dw) * .025) rgba(0,0,0,.8); }
.sc-turntable .dk .glass canvas { position: absolute; inset: 0; }
.sc-turntable .dk .glass::after { content: ''; position: absolute; inset: 0; background: linear-gradient(160deg, rgba(255,255,255,.07), transparent 35%); pointer-events: none; }
.sc-turntable .dk .vfd { grid-column: 1 / -1; position: relative; height: calc(var(--dw) * .065); border-radius: calc(var(--dw) * .006); background: #04100e; overflow: hidden; box-shadow: inset 0 0 0 calc(var(--dw) * .004) #0c0d0f; }
.sc-turntable .dk .vfd span { position: absolute; top: 50%; left: 0; translate: 0 -50%; white-space: nowrap; color: #6ff7e0; font: 400 calc(var(--dw) * .052)/1 'VT323', monospace; letter-spacing: .08em; text-shadow: 0 0 .3em currentColor; }

.sc-turntable .wk { overflow: hidden; background: #1c1a22; }
.sc-turntable .wk .bed { position: absolute; inset: -6%;
  background:
    radial-gradient(ellipse at var(--lx, 35%) 20%, rgba(255,236,205,.28), transparent 55%),
    repeating-linear-gradient(32deg, rgba(255,255,255,.035) 0 2px, transparent 2px 7px),
    repeating-linear-gradient(-58deg, rgba(0,0,0,.08) 0 1px, transparent 1px 5px),
    linear-gradient(160deg, color-mix(in srgb, var(--accent) 35%, #3b4a63), color-mix(in srgb, var(--accent) 18%, #151820)); }
.sc-turntable .wk .bed::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,.6)); }
.sc-turntable .wk .rig { position: absolute; left: 50%; top: 50%; width: var(--pw); translate: -50% -50%; perspective: 1600px; }
.sc-turntable .wk .tilt { position: relative; transform: rotateX(14deg) rotateZ(var(--rz, -3deg)); transition: transform 1.6s cubic-bezier(.22,1,.36,1); }

/* the player */
.sc-turntable .wk .body { position: relative; width: 100%; aspect-ratio: 1.42; border-radius: calc(var(--pw) * .045);
  background:
    linear-gradient(105deg, rgba(255,255,255,.0) 30%, rgba(255,255,255,.22) 42%, rgba(255,255,255,0) 52%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, rgba(0,0,0,.04) 1px 3px),
    linear-gradient(175deg, color-mix(in srgb, var(--accent) 22%, #d9dadf), color-mix(in srgb, var(--accent) 30%, #8b8e98));
  box-shadow: 0 calc(var(--pw) * .05) calc(var(--pw) * .09) rgba(0,0,0,.55), 0 calc(var(--pw) * .012) calc(var(--pw) * .02) rgba(0,0,0,.4),
    inset 0 2px 0 rgba(255,255,255,.7), inset 0 -3px 0 rgba(0,0,0,.25), inset 0 0 0 1px rgba(0,0,0,.2); }
.sc-turntable .wk .trim { position: absolute; left: 3.5%; right: 3.5%; bottom: 4.5%; height: 9%; border-radius: calc(var(--pw) * .012);
  background: linear-gradient(#26272c, #121216); box-shadow: inset 0 1px 0 rgba(255,255,255,.15); display: flex; align-items: center; justify-content: space-between; padding: 0 3%;
  font: 600 calc(var(--pw) * .016) / 1 'Inter Tight', sans-serif; letter-spacing: .28em; color: #d9d6cf; text-transform: uppercase; }
.sc-turntable .wk .trim b { font: 800 calc(var(--pw) * .026) / 1 'Inter Tight', sans-serif; letter-spacing: -.02em; color: #f1ede4; text-transform: none; font-style: italic; }
.sc-turntable .wk .trim i { font-style: normal; color: #e0503a; }
.sc-turntable .wk .led { position: absolute; right: 6%; top: 6%; width: 1.4%; aspect-ratio: 1; border-radius: 50%; background: #4a1410; box-shadow: inset 0 1px 1px rgba(0,0,0,.6); }
.sc-turntable .wk.playing .led { background: #ff4a2a; box-shadow: 0 0 8px #ff4a2a, 0 0 2px #fff inset; }
.sc-turntable .wk .grip { position: absolute; left: -1.6%; top: 18%; height: 62%; width: 2.6%; border-radius: 40% 0 0 40%;
  background: linear-gradient(90deg, #6f727a, #b9bcc4 60%, #8a8d95); box-shadow: -3px 4px 8px rgba(0,0,0,.4); }
.sc-turntable .wk .wheel { position: absolute; right: -2.2%; top: 30%; height: 26%; width: 3.4%; border-radius: 30%;
  background: repeating-linear-gradient(0deg, #2a2b30 0 3px, #55575e 3px 5px); box-shadow: 3px 4px 8px rgba(0,0,0,.45); background-position: 0 var(--vol, 0px); }

/* keys along the top edge */
.sc-turntable .wk .keys { position: absolute; left: 12%; width: 58%; bottom: 100%; height: calc(var(--pw) * .055); display: flex; gap: 1.2%; }
.sc-turntable .wk .key { flex: 1; position: relative; border-radius: calc(var(--pw) * .008) calc(var(--pw) * .008) 0 0; top: 0;
  background: linear-gradient(#e9eaee, #b9bbc3); box-shadow: inset 0 1px 0 #fff, inset 0 -2px 0 rgba(0,0,0,.2), 0 -2px 6px rgba(0,0,0,.25); transition: top .12s, filter .12s; display: grid; place-items: center; }
.sc-turntable .wk .key.play { background: linear-gradient(#f06a4c, #b8361f); }
.sc-turntable .wk .key svg { width: 34%; height: 50%; fill: #2a2b30; }
.sc-turntable .wk .key.play svg { fill: #fff3ea; }
.sc-turntable .wk .key.down { top: 46%; filter: brightness(.92); }

/* the lid window and the tape inside */
.sc-turntable .wk .lid { position: absolute; left: 5.5%; right: 5.5%; top: 6%; height: 75%; border-radius: calc(var(--pw) * .028);
  background: #101014; box-shadow: inset 0 0 0 calc(var(--pw) * .006) rgba(0,0,0,.55), inset 0 calc(var(--pw) * .01) calc(var(--pw) * .03) rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.5);
  overflow: hidden; transform-origin: 50% 0; }
.sc-turntable .wk .glass { position: absolute; inset: 0; pointer-events: none; z-index: 6; border-radius: inherit;
  background: linear-gradient(118deg, transparent 18%, rgba(255,255,255,.16) 24%, transparent 31%, transparent 62%, rgba(255,255,255,.08) 66%, transparent 70%); }
.sc-turntable .wk .tape { position: absolute; left: 4%; right: 4%; top: 6%; bottom: 6%; border-radius: calc(var(--pw) * .016);
  background: linear-gradient(170deg, rgba(70,72,80,.95), rgba(32,33,38,.98)); box-shadow: 0 6px 14px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.18);
  }
.sc-turntable .wk .screw { position: absolute; width: 2.4%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #d8d8d8, #6a6a6a); }
.sc-turntable .wk .label { position: absolute; left: 5%; right: 5%; top: 5%; height: 66%; border-radius: calc(var(--pw) * .008); overflow: hidden;
  background: var(--paper); box-shadow: inset 0 0 24px rgba(120,90,40,.16); }
.sc-turntable .wk .label::before { content: ''; position: absolute; inset: 0; opacity: .5; pointer-events: none;
  background: repeating-linear-gradient(transparent 0 calc(var(--ruled) - 1px), rgba(40,70,140,.22) calc(var(--ruled) - 1px) var(--ruled)); background-position: 0 var(--rtop); }
.sc-turntable .wk .stripe { position: absolute; left: 0; right: 0; top: 0; height: 11%; background: var(--stripe); }
.sc-turntable .wk .bands { position: absolute; left: 0; right: 0; bottom: 9%; height: 14%; background: linear-gradient(var(--stripe) 0 30%, transparent 30% 50%, var(--band) 50% 80%, transparent 80%); }
.sc-turntable .wk .sideL { position: absolute; left: 2.6%; top: 15%; font: 400 calc(var(--pw) * .058) / 1 'Archivo Black', sans-serif; color: #17171c; }
.sc-turntable .wk .tmeta { position: absolute; right: 3%; top: 2.6%; font: 600 calc(var(--pw) * .0135) / 1 'Inter Tight', sans-serif; letter-spacing: .22em; color: rgba(255,255,255,.95); text-transform: uppercase; white-space: nowrap; max-width: 78%; overflow: hidden; text-overflow: ellipsis; }
.sc-turntable .wk .nr { position: absolute; left: 3%; bottom: 1.5%; font: 600 calc(var(--pw) * .012) / 1 'Inter Tight', sans-serif; letter-spacing: .2em; color: rgba(23,23,28,.55); }
.sc-turntable .wk .area { position: absolute; left: 13%; right: 3%; top: 13%; height: 34%; }
.sc-turntable .wk .ink { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; text-align: left; color: var(--ink);
  font-family: var(--hand); font-weight: var(--hw); font-size: var(--fs, 40px); line-height: var(--lh, 1.1); transform: rotate(var(--rot, -1deg)); justify-content: var(--jy, center); }
.sc-turntable .wk .pen { position: absolute; left: 0; top: 0; width: 4%; height: 30%; pointer-events: none; z-index: 3; }
.sc-turntable .wk .pen::before { content: ''; position: absolute; left: 0; bottom: 0; width: 34%; height: 100%; border-radius: 40% 40% 0 0;
  background: linear-gradient(90deg, #111, #4a4a52, #111); transform: rotate(28deg); transform-origin: bottom left; box-shadow: 4px 6px 6px rgba(0,0,0,.25); }

/* masking tape and stickers stuck over the label */
.sc-turntable .wk .mtape { position: absolute; z-index: 4; padding: .3em .6em; background: rgba(238,226,190,.94); color: var(--ink);
  box-shadow: 0 2px 4px rgba(0,0,0,.25); clip-path: polygon(1% 6%, 4% 0, 9% 5%, 15% 0, 22% 4%, 30% 0, 40% 5%, 52% 0, 63% 4%, 75% 0, 86% 5%, 95% 0, 99% 6%, 100% 50%, 99% 94%, 94% 100%, 85% 95%, 72% 100%, 60% 96%, 47% 100%, 35% 95%, 22% 100%, 10% 95%, 3% 100%, 0 92%, 1% 50%);
  font-family: var(--hand); font-weight: var(--hw); font-size: var(--fs); line-height: var(--lh); }
.sc-turntable .wk .sticker { position: absolute; z-index: 4; display: grid; place-items: center; text-align: center; padding: 6%; color: #fff; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--stripe) 70%, #fff), var(--stripe)); box-shadow: 0 3px 6px rgba(0,0,0,.35), inset 0 0 0 3px rgba(255,255,255,.35);
  font-family: var(--hand); font-weight: var(--hw); font-size: var(--fs); line-height: var(--lh); }

.sc-turntable .wk .window { position: absolute; left: 22%; width: 56%; top: 47%; height: 19%; border-radius: 999px; z-index: 2;
  background: rgba(12,8,6,.9); box-shadow: inset 0 0 0 2px rgba(0,0,0,.7), inset 0 5px 12px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.2); overflow: hidden; }
.sc-turntable .wk .window::after { content: ''; position: absolute; inset: 0; background: linear-gradient(170deg, rgba(255,255,255,.16), transparent 45%); }
.sc-turntable .wk .reel { position: absolute; top: 50%; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%;
  background: radial-gradient(circle at 40% 35%, rgba(255,215,170,.22), transparent 55%), repeating-radial-gradient(circle, #7a4622 0 1px, #5e3216 1px 2.4px); box-shadow: 0 0 0 1px #2a160a; }
.sc-turntable .wk .hub { position: absolute; top: 50%; width: 16%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%;
  background: radial-gradient(circle, #1a1a1a 0 34%, #f2f2f2 35%); box-shadow: 0 0 0 2px #bdbdbd; }
.sc-turntable .wk .hub i { position: absolute; left: 44%; top: 30%; width: 12%; height: 18%; background: #f2f2f2; transform-origin: 50% 110%; }
.sc-turntable .wk .run { position: absolute; left: 0; right: 0; bottom: 7%; height: 6%; background: #3a1f0c; }
.sc-turntable .wk .base { position: absolute; left: 20%; right: 20%; bottom: 0; height: 17%; clip-path: polygon(6% 0, 94% 0, 100% 100%, 0 100%); background: linear-gradient(#34353b, #202126); }
.sc-turntable .wk .base i { position: absolute; bottom: 26%; width: 5%; aspect-ratio: 1; border-radius: 50%; background: #050505; }

/* headphones and cable */
.sc-turntable .wk .cable { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.sc-turntable .wk .phones { position: absolute; width: calc(var(--pw) * .42); aspect-ratio: 1.3; pointer-events: none; overflow: visible; filter: drop-shadow(0 14px 16px rgba(0,0,0,.45)); }
.sc-turntable .wk .slack { position: absolute; left: 30%; width: 40%; top: 92%; height: 30%; overflow: visible; z-index: 1; opacity: 0; transition: opacity .3s; }
.sc-turntable .wk.paused .slack { opacity: 1; }
.sc-turntable .wk .doodle { position: absolute; z-index: 3; width: var(--d); height: var(--d); color: var(--stripe); pointer-events: none; }
.sc-turntable .wk .doodle path { fill: none; stroke: currentColor; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
.sc-turntable .wk .ffnote { position: absolute; right: 5%; top: 20%; font: 400 calc(var(--pw) * .04) 'Permanent Marker'; color: var(--stripe); z-index: 3; }
.sc-turntable .wk .jcard { position: absolute; left: 7%; right: 7%; top: 61%; height: 29%; display: none; border-radius: 3px; rotate: 2deg;
  background: linear-gradient(90deg, var(--stripe) 0 9%, rgba(0,0,0,.18) 9% calc(9% + 1px), transparent calc(9% + 1px)), repeating-linear-gradient(transparent 0 calc(var(--jr) - 1px), rgba(40,70,140,.22) calc(var(--jr) - 1px) var(--jr)) 0 var(--jt) / 100% 100% no-repeat, var(--paper, #f4ecd8);
  box-shadow: 0 18px 30px rgba(0,0,0,.45), 0 2px 4px rgba(0,0,0,.3); }
.sc-turntable .wk.tall .jcard { display: block; }
.sc-turntable .wk.tall .phones { display: none; }
.sc-turntable .wk .jcard .spine { position: absolute; left: 0; top: 0; bottom: 0; width: 9%; display: grid; place-items: center; }
.sc-turntable .wk .jcard .spine span { writing-mode: vertical-rl; rotate: 180deg; font: 600 11px/1 'Inter Tight', sans-serif; letter-spacing: .24em; text-transform: uppercase; color: #fff; white-space: nowrap; overflow: hidden; max-height: 92%; }
.sc-turntable .wk .jcard .head { position: absolute; left: 13%; top: 6%; font: 400 13px/1 'Archivo Black', sans-serif; letter-spacing: .04em; color: #17171c; }
.sc-turntable .wk .jcard .jarea { position: absolute; left: 13%; right: 5%; top: 18%; bottom: 6%; }
.sc-turntable .wk .jcard .pen { height: 20%; }
@media (prefers-reduced-motion: reduce) { .sc-turntable .wk .tilt { transition: none; } }

/* the tape deck in the stereo stack */
.sc-turntable .dk .tdeck { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--dw) * .02); height: calc(var(--dw) * .085); }
.sc-turntable .dk .door { position: relative; border-radius: calc(var(--dw) * .006); background: linear-gradient(#1b1c20, #0e0f11); box-shadow: inset 0 0 0 1px #000, inset 0 1px 0 rgba(255,255,255,.08); overflow: hidden; }
.sc-turntable .dk .door .win { position: absolute; left: 20%; right: 20%; top: 24%; bottom: 20%; border-radius: calc(var(--dw) * .006); background: linear-gradient(var(--tl, #e9dcc0) 0 30%, rgba(30,22,14,.95) 30%); box-shadow: inset 0 0 0 1px rgba(0,0,0,.6); }
.sc-turntable .dk .door .sp { position: absolute; top: 64%; width: calc(var(--dw) * .03); aspect-ratio: 1; border-radius: 50%; translate: -50% -50%;
  background: radial-gradient(circle, #111 0 22%, transparent 23%), repeating-conic-gradient(#eee 0 14deg, transparent 14deg 60deg), radial-gradient(circle, #6b3a18 0 70%, #3d200c 71%); }
.sc-turntable .dk .door::after { content: ''; position: absolute; left: 6%; top: 10%; width: 6%; aspect-ratio: 1; border-radius: 50%; background: #3a120d; }
.sc-turntable .dk .door.rec::after { background: #ff3b2f; box-shadow: 0 0 6px #ff3b2f; }
/* a phone face-up on the furniture, buzzing a lyric in */
.sc-turntable .buzz { position: absolute; z-index: 5; right: 2.5%; bottom: -14%; width: clamp(180px, 21vw, 250px); aspect-ratio: .5; border-radius: 13% / 6.5%; padding: 2.6%;
  background: linear-gradient(140deg, #2c2d33, #0b0b0e 40%); box-shadow: 0 34px 60px rgba(0,0,0,.65), 0 0 0 2px #1d1d22, inset 0 0 0 1px rgba(255,255,255,.14);
  transform: translateY(170%); pointer-events: none; container-type: inline-size; }
.sc-turntable.tall .buzz { right: auto; left: 15%; width: 70%; bottom: -32%; }
.sc-turntable .buzz .scr { position: relative; height: 100%; border-radius: 11% / 5.5%; overflow: hidden; color: #fff; text-align: center; font-family: 'Inter Tight', system-ui, sans-serif;
  background: radial-gradient(circle at 25% 15%, color-mix(in srgb, var(--accent) 60%, #fff 10%), transparent 55%), linear-gradient(165deg, color-mix(in srgb, var(--accent) 55%, #1b1626), #0e0b14); }
.sc-turntable .buzz .clock { margin-top: 13%; font: 250 22cqw/1 'Inter Tight', system-ui, sans-serif; letter-spacing: -.03em; }
.sc-turntable .buzz .date { margin-top: 2cqw; font: 500 5cqw/1 'Inter Tight', system-ui, sans-serif; opacity: .85; }
.sc-turntable .buzz .note { margin: 9cqw 4cqw 0; padding: 4.4cqw 5cqw 5cqw; border-radius: 6cqw; background: rgba(246,244,250,.86); color: #121216; text-align: left; box-shadow: 0 8px 24px rgba(0,0,0,.25); }
.sc-turntable .buzz .top { display: flex; align-items: center; gap: 2.4cqw; font: 600 4.2cqw/1 'Inter Tight', system-ui, sans-serif; letter-spacing: .05em; color: rgba(18,18,22,.55); }
.sc-turntable .buzz .top i { width: 6.4cqw; aspect-ratio: 1; border-radius: 1.7cqw; background: linear-gradient(#5ff27a, #20b445); }
.sc-turntable .buzz .top em { margin-left: auto; font-style: normal; letter-spacing: 0; }
.sc-turntable .buzz .note b { display: block; margin-top: 2.6cqw; font: 700 6.2cqw/1.15 'Inter Tight', system-ui, sans-serif; }
.sc-turntable .buzz .note p { margin: 1.2cqw 0 0; font: 500 7.4cqw/1.25 'Inter Tight', system-ui, sans-serif; display: -webkit-box; -webkit-line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; }
.sc-turntable .buzz .bar { position: absolute; left: 34%; right: 34%; bottom: 2.4%; height: 1.2cqw; border-radius: 1cqw; background: rgba(255,255,255,.8); }
/* the J-card as a tracklist: every lyric so far is a song title */
.sc-turntable .wk .jcard .tl { position: absolute; left: 13%; right: 5%; top: 16%; margin: 0; padding: 0; list-style: none; font: 700 clamp(11px, 1.8vmin, 15px)/1.55 'Courier Prime', monospace; color: rgba(23,23,28,.7); }
.sc-turntable .wk .jcard .tl li { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-turntable .wk .jcard .tl b { color: var(--stripe); margin-right: .55em; }
.sc-turntable .wk.carded .jcard { display: block; left: 4%; right: auto; width: 41%; top: 15%; height: 64%; rotate: -2.5deg; }
.sc-turntable .wk.carded .phones { display: none; }
.sc-turntable .wk .jcard .head { font-size: clamp(11px, 1.9vmin, 16px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; right: 5%; }
@media (prefers-reduced-motion: reduce) { .sc-turntable .cam { filter: none !important; } }

/* a crate of records beside the stack: every sleeve is titled with a lyric */
.sc-turntable .dk .crate { position: relative; flex: none; height: 34%; aspect-ratio: 1.25; align-self: flex-end; margin-bottom: 1.2em; perspective: 900px; }
.sc-turntable.tall .dk .crate { display: none; }
.sc-turntable .dk .crate .slv { position: absolute; left: 6%; bottom: 8%; height: 86%; aspect-ratio: 1; border-radius: 2px; overflow: hidden; transform-origin: 50% 100%;
  transition: translate .45s cubic-bezier(.2,.8,.2,1), scale .45s cubic-bezier(.2,.8,.2,1), filter .45s; box-shadow: 0 -2px 6px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.08);
  container-type: inline-size; background: #222 center / cover; color: #fff; }
.sc-turntable .dk .crate .slv::after { content: ''; position: absolute; inset: 0; background: linear-gradient(120deg, rgba(255,255,255,.16), transparent 40%), linear-gradient(transparent 70%, rgba(0,0,0,.3)); pointer-events: none; }
.sc-turntable .dk .crate .slv .t { position: absolute; left: 8%; right: 8%; top: 9%; height: 54%; display: flex; align-items: flex-start; overflow: hidden; line-height: 1.02; overflow-wrap: normal; word-break: normal; hyphens: none; }
.sc-turntable .dk .crate .slv .m { position: absolute; left: 8%; right: 8%; bottom: 7%; display: flex; justify-content: space-between; font: 500 5.4cqw/1 'DM Mono', monospace; letter-spacing: .12em; text-transform: uppercase; opacity: .8; }
.sc-turntable .dk .crate .slv.art .t { top: auto; bottom: 18%; height: auto; max-height: 46%; padding: 3% 5%; background: rgba(0,0,0,.62); left: 0; right: 0; }
.sc-turntable .dk .crate .slv.ring::before { content: ''; position: absolute; right: -28%; bottom: -28%; width: 80%; aspect-ratio: 1; border-radius: 50%; background: repeating-radial-gradient(circle, #111 0 2px, #1d1d1d 2px 4px); box-shadow: 0 0 0 4cqw rgba(0,0,0,.15); }
.sc-turntable .dk .crate .box { position: absolute; left: 0; right: 0; bottom: 0; height: 38%; z-index: 20; border-radius: 3px;
  background: repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 1px, transparent 1px 33%), linear-gradient(#a0703f, #7a5028 60%, #5d3b1c);
  box-shadow: 0 10px 18px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,220,170,.35); display: grid; place-items: center; }
.sc-turntable .dk .crate .box span { font: 400 clamp(9px, 1.5vmin, 14px)/1 'Black Ops One', 'Archivo Black', sans-serif; letter-spacing: .3em; color: rgba(30,16,6,.6); }
.sc-turntable .dk .crate .box::before { content: ''; position: absolute; left: 40%; right: 40%; top: 14%; height: 18%; border-radius: 999px; background: #2a170a; box-shadow: inset 0 2px 3px rgba(0,0,0,.7); }
/* the tuner: a frequency dial with a red needle */
.sc-turntable .dk .dial { grid-column: 1 / -1; position: relative; height: calc(var(--dw) * .05); border-radius: calc(var(--dw) * .006); overflow: hidden;
  background: linear-gradient(#0f1012, #1a1b1f); box-shadow: inset 0 0 0 calc(var(--dw) * .004) #0c0d0f; }
.sc-turntable .dk .dial .sc { position: absolute; left: 4%; right: 4%; top: 18%; bottom: 18%; display: flex; justify-content: space-between; align-items: center;
  font: 500 calc(var(--dw) * .021)/1 'DM Mono', monospace; color: rgba(255,226,170,.7); background: repeating-linear-gradient(90deg, rgba(255,226,170,.35) 0 1px, transparent 1px 2.5%) 0 100% / 100% 30% no-repeat; }
.sc-turntable .dk .dial .nd { position: absolute; top: 8%; bottom: 8%; width: 2px; left: 30%; background: #ff3b2f; box-shadow: 0 0 6px #ff3b2f; transition: left 1.1s cubic-bezier(.3,1.2,.5,1); }
.sc-turntable .dk .dial .st { position: absolute; right: 2%; top: 50%; translate: 0 -50%; font: 500 calc(var(--dw) * .02)/1 'DM Mono', monospace; color: #ffb35a; letter-spacing: .1em; opacity: 0; }
/* the tape counter */
.sc-turntable .dk .door .ctr { position: absolute; right: 5%; top: 8%; padding: 1px 3px; border-radius: 2px; background: #000; color: #f3efe6; font: 400 calc(var(--dw) * .022)/1 'VT323', monospace; letter-spacing: .12em; box-shadow: inset 0 0 0 1px #333; }
/* the remote on the sideboard */
.sc-turntable .dk .remote { position: absolute; z-index: 3; bottom: 3.5vh; left: calc(5vw + var(--dw) + 1.2vw); width: calc(var(--dw) * .1); aspect-ratio: .3; rotate: -68deg; transform-origin: 50% 50%;
  border-radius: 30% / 10%; background: linear-gradient(90deg, #1d1e22, #34363c 50%, #1d1e22); box-shadow: 4px 8px 12px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.18);
  display: grid; grid-template-columns: repeat(3, 1fr); grid-auto-rows: 9%; gap: 3% 10%; padding: 22% 14% 10%; box-sizing: border-box; }
.sc-turntable .dk .remote { display: none; } /* read as a stray slash over the liner lyric in the paper look */
.sc-turntable .dk .remote::before { content: ''; position: absolute; left: 40%; top: 4%; width: 20%; aspect-ratio: 1; border-radius: 50%; background: #3a120d; }
.sc-turntable .dk .remote.ir::before { background: #ff6040; box-shadow: 0 0 10px #ff6040; }
.sc-turntable .dk .remote i { border-radius: 40%; background: #55585f; box-shadow: inset 0 -1px 0 rgba(0,0,0,.4); transition: background .1s; }
.sc-turntable .dk .remote i:nth-child(1) { background: #b8361f; }
.sc-turntable .dk .remote i.on { background: #ffe2a8; box-shadow: 0 0 6px #ffd38a; }
`);
css('turntable-collage', `
.sc-turntable .dk { ${PAPER('#6b4a2e')} background-image: ${TGRAIN}, repeating-linear-gradient(92deg, rgba(0,0,0,.1) 0 2px, transparent 2px 14px); }
.sc-turntable .dk::before { ${PAPER('#2c2e3a')} box-shadow: none; clip-path: var(--torn, none); }
.sc-turntable .tt-scraps { position: absolute; inset: 0 0 38% 0; pointer-events: none; }
.sc-turntable.tall .tt-scraps { inset: 0 0 52% 0; }
.sc-turntable .tt-scraps i { position: absolute; ${PAPER('var(--c)')} opacity: .8; }
.sc-turntable .tt-scraps i.pic { background: var(--img) center / cover; filter: grayscale(1) contrast(1.3); opacity: .55; }
.sc-turntable .tt-scraps b { position: absolute; font: 400 clamp(14px, 2.6vmin, 28px) / 1 'Permanent Marker', cursive; color: #efe6d2; rotate: -6deg; opacity: .8; }
.sc-turntable .dk .mote { display: none; }
.sc-turntable .dk .sleeve { box-shadow: none; border-radius: 0; clip-path: var(--cut); }
.sc-turntable .dk .sleeve::after, .sc-turntable .dk .crate .slv::after { background: none; }
.sc-turntable .dk .deck { ${PAPER('#3a2516')} box-shadow: ${TSH}; border-radius: 6% 5% 6.5% 5.5% / 6% 6.4% 5.5% 6%; }
.sc-turntable .dk .deck::after { content: ''; position: absolute; inset: 1%; border-radius: inherit; border: 1px dashed rgba(240,220,190,.2); pointer-events: none; }
.sc-turntable .dk .plate { ${PAPER('#c4c0b8')} box-shadow: none; }
.sc-turntable .dk .hifi { ${PAPER('#30333a')} box-shadow: ${TSH}; border-radius: 2.4% 1.8% 2.6% 2% / 6% 5% 7% 6%; }
.sc-turntable .dk .hifi::before { background: none; border: 1px dashed rgba(255,255,255,.14); inset: 1.5%; }
.sc-turntable .dk .vu { ${PAPER('#f0dca0')} box-shadow: inset 0 0 0 2px #1d1e22; }
.sc-turntable .dk .vu .pk.on, .sc-turntable .dk .door.rec::after, .sc-turntable .dk .dial .nd, .sc-turntable .dk .remote.ir::before, .sc-turntable .dk .remote i.on, .sc-turntable .wk.playing .led { box-shadow: none; }
.sc-turntable .dk .glass::after { background: none; }
.sc-turntable .dk .door { ${PAPER('#17181b')} box-shadow: inset 0 0 0 1px #000; }
.sc-turntable .dk .crate .slv { box-shadow: 0 -1px 3px rgba(0,0,0,.35); border-radius: 0; }
.sc-turntable .dk .crate .box { ${PAPER('#9a6a3a')} background-image: ${TGRAIN}, repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 1px, transparent 1px 33%); box-shadow: none; clip-path: var(--torn, none); }
.sc-turntable .dk .crate .box::before { box-shadow: none; }
.sc-turntable .dk .remote { ${PAPER('#25262b')} box-shadow: ${TSH}; }
.sc-turntable .dk .remote i { box-shadow: none; }
.sc-turntable .buzz { ${PAPER('#141416')} box-shadow: ${TSH}; border-radius: 14% 12% 13% 13% / 7% 6.4% 7% 6.6%; }
.sc-turntable .buzz .note { box-shadow: none; }
.sc-turntable .buzz .top i { background: #30c85a; }
.sc-turntable .wk .bed { ${PAPER('color-mix(in srgb, var(--accent) 30%, #3b4a63)')} background-image: ${TGRAIN}, repeating-linear-gradient(32deg, rgba(255,255,255,.05) 0 3px, transparent 3px 11px); }
.sc-turntable .wk .bed::after { background: none; }
.sc-turntable .wk .body { ${PAPER('color-mix(in srgb, var(--accent) 24%, #c9cad0)')} box-shadow: ${TSH}; border-radius: 5% 4% 5.5% 4.4% / 7% 6% 7.6% 6.4%; }
.sc-turntable .wk .body::after { content: ''; position: absolute; inset: 1.6%; border-radius: inherit; border: 1px dashed rgba(0,0,0,.18); pointer-events: none; }
.sc-turntable .wk .trim { ${PAPER('#1e1f24')} box-shadow: none; font-family: 'Special Elite', 'Courier Prime', monospace; }
.sc-turntable .wk .trim b { font-family: 'Permanent Marker', cursive; font-style: normal; font-weight: 400; }
.sc-turntable .wk .grip { ${PAPER('#9a9da5')} box-shadow: none; }
.sc-turntable .wk .wheel { box-shadow: none; }
.sc-turntable .wk .key { ${PAPER('#e4e2dc')} box-shadow: 0 -1px 2px rgba(0,0,0,.25); }
.sc-turntable .wk .key.play { ${PAPER('#e0553a')} }
.sc-turntable .wk .screw { background: #8a8a8a; }
.sc-turntable .wk .window::after { background: none; }
.sc-turntable .wk .base { ${PAPER('#26272c')} }
/* new hands on the liner notes: marker, ransom-note scraps, typed label strips, a stencil */
.sc-turntable .dk .liner .txt.f-marker .lw:not(.wait) { color: var(--mk, #ffe08a); }
.sc-turntable .dk .liner .txt.f-ransom, .sc-turntable .dk .liner .txt.f-strip { text-shadow: none; }
.sc-turntable .dk .liner .txt.f-ransom .lw { display: inline-block; padding: .04em .16em 0; margin: .03em .04em; color: #1a1714; background: #efe6d2; background-image: ${TGRAIN}; background-blend-mode: multiply; rotate: -2deg; clip-path: polygon(2% 6%, 98% 0, 100% 92%, 0 100%); }
.sc-turntable .dk .liner .txt.f-ransom .lw:nth-child(5n+2) { background-color: #d6336c; color: #fbf3e4; rotate: 3deg; font-family: 'Abril Fatface', serif; }
.sc-turntable .dk .liner .txt.f-ransom .lw:nth-child(5n+3) { background-color: #1f8a86; color: #fbf3e4; rotate: -4deg; font-family: 'Black Ops One', sans-serif; }
.sc-turntable .dk .liner .txt.f-ransom .lw:nth-child(5n+4) { background-color: #e8b73a; rotate: 1.5deg; font-family: 'Shrikhand', serif; }
.sc-turntable .dk .liner .txt.f-ransom .lw:nth-child(5n) { background-color: #141414; color: #efe6d2; rotate: -1deg; font-family: 'Rubik Mono One', sans-serif; font-size: .82em; }
.sc-turntable .dk .liner .txt.f-ransom .lw.wait, .sc-turntable .dk .liner .txt.f-strip .lw.wait { opacity: .2; }
.sc-turntable .dk .liner .txt.f-strip .lw { display: inline-block; padding: .1em .32em 0; margin: .1em .03em; color: #1a1714; background: #f4efe2; background-image: ${TGRAIN}; background-blend-mode: multiply; clip-path: polygon(0 0, 100% 4%, 99% 100%, 1% 96%); }
.sc-turntable .dk .liner .txt.f-strip .lw.hero { background-color: #fbe57d; }
.sc-turntable .dk .liner .txt.f-sten .lw:not(.wait) { color: var(--mk, #f6e6c8); }
`);

const HANDS = [
  { fam: "'Permanent Marker'", w: 400, lh: 1.08 },
  { fam: "'Gochi Hand'", w: 400, lh: 1.05 },
  { fam: "'Kalam'", w: 700, lh: 1.05 },
  { fam: "'Rock Salt'", w: 400, lh: 1.35, small: 0.75 },
  { fam: "'Caveat'", w: 700, lh: 1 },
  { fam: "'Nanum Pen Script'", w: 400, lh: 0.95, big: 1.25 },
];
const INKS = ['#1f2c78', '#17171c', '#1f2c78', '#0f5a3a'];
const LABELS = [
  { paper: '#f4ecd8', stripe: '#d8452b', band: '#f0a43a' },
  { paper: '#eef0ea', stripe: '#2c6fb0', band: '#7cc0d8' },
  { paper: '#f6e7e1', stripe: '#b2346b', band: '#f19bb5' },
];

const PLAY = 'M6 4l14 8-14 8z', STOP = 'M5 5h14v14H5z', FF = 'M3 5l9 7-9 7zM12 5l9 7-9 7z', REW = 'M21 5l-9 7 9 7zM12 5l-9 7 9 7z';
const DOODLES = [
  'M50 12 L61 38 L90 40 L67 58 L75 88 L50 71 L25 88 L33 58 L10 40 L39 38 Z', // star
  'M50 85 C 10 55, 12 20, 35 20 C 45 20, 50 30, 50 36 C 50 30, 55 20, 65 20 C 88 20, 90 55, 50 85 Z', // heart
  'M35 75 L35 20 L80 12 L80 65 M35 75 a10 8 0 1 1 -1 0 M80 65 a10 8 0 1 1 -1 0', // note
  'M15 50 Q 30 20, 45 50 T 75 50 T 95 50', // squiggle
  'M20 30 L45 30 M30 15 L32 45 M60 60 L85 85 M85 60 L60 85', // sparks
];

const SENDERS = ['mum', 'Jess', 'unknown number', 'Dani ✿', 'the group chat', 'him', 'Bea', 'work (ignore)', 'little sis'];

/** A phone lying face-up by the stereo: it buzzes, and the lyric is the message. */
function makePhone(root, ctx, kit) {
  const ph = el('div', 'buzz', root);
  ph.innerHTML = '<div class="scr"><div class="clock"></div><div class="date"></div><div class="note"><div class="top"><i></i><span>MESSAGES</span><em>now</em></div><b></b><p></p></div><div class="bar"></div></div>';
  const clock = ph.querySelector('.clock'), date = ph.querySelector('.date'), note = ph.querySelector('.note'), who = note.querySelector('b'), body = note.querySelector('p');
  let up = false, n = 0, rot = -5, words = [];
  const at = (r, off) => `translateY(${off}%) rotate(${r}deg)`;
  return {
    show(line) {
      const d = new Date();
      clock.textContent = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
      date.textContent = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
      who.textContent = n++ % 3 === 2 && ctx.track ? ctx.track.name : pick(SENDERS);
      // the words land in the notification as they're sung
      body.textContent = '';
      words = line.text.split(/\s+/).map((w, i) => { const sp = el('span', null, body, (i ? ' ' : '') + w); if (line.wordTimes?.length) sp.style.opacity = '0'; return sp; });
      if (!up) {
        rot = root.classList.contains('tall') ? rand(-4, 4) : rand(-11, -3);
        kit.A(ph, [{ transform: at(rot + 8, 170) }, { transform: at(rot, 0) }], { duration: 650, easing: 'cubic-bezier(.2,1,.3,1)', fill: 'forwards' });
      }
      up = true;
      kit.A(note, [{ opacity: 0, transform: 'translateY(-16px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 180, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
      kit.A(ph, [{ translate: '0 0' }, { translate: '-5px 1px' }, { translate: '5px -1px' }, { translate: '-4px 0' }, { translate: '4px 1px' }, { translate: '0 0' }], { duration: 300, delay: 120, iterations: 3, composite: 'add' });
    },
    word(i) { words.forEach((w, k) => { if (k <= i) w.style.opacity = ''; }); },
    hide() {
      if (!up) return;
      up = false;
      kit.A(ph, [{ transform: at(rot, 0) }, { transform: at(rot - 6, 170) }], { duration: 520, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
    },
  };
}

const SCHEMES = {
  classic: (f) => (f > 0.8 ? '#ff4b2f' : f > 0.6 ? '#ffc23a' : '#3fe08a'),
  ice: (f) => (f > 0.8 ? '#ffffff' : f > 0.5 ? '#9fe8ff' : '#2fa8ff'),
  sunset: (f) => (f > 0.75 ? '#ffd24a' : f > 0.45 ? '#ff7a3c' : '#e8336f'),
  amber: (f) => (f > 0.85 ? '#fff0b0' : '#ffb02e'),
  violet: (f) => (f > 0.8 ? '#ffffff' : f > 0.5 ? '#ff7ae0' : '#8a5cff'),
};
const EQFONTS = [["'Archivo Black'", 400, 0.9], ["'Bebas Neue'", 400, 1.05], ["'Press Start 2P'", 400, 0.62], ["'Fredoka'", 700, 0.92]];
const LIT = ['#fffbe6', '#bff6ff', '#ffd6f0', '#e6ffd0', '#ffe2a8', '#ffffff'];
const VFD = ['#6ff7e0', '#7fd0ff', '#ffb35a', '#b6ff7a', '#ff8ad0'];
const INS = ['sweep', 'rise', 'drop', 'flash', 'scatter'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

// how long the singing of a line takes: handwriting keeps pace with it instead of racing ahead
const sungSpan = (l) => (l.wordTimes?.length ? Math.max(450, l.wordTimes[l.wordTimes.length - 1] - l.time + 320) : Math.min(2200, Math.max(450, l.duration * 0.42)));
const PIVOT = { x: 440, y: 390 };
const REF = { r: 392, deg: 100 };

export default function turntable(root, ctx) {
  root.classList.add('sc-turntable');
  // song-clock timers: they stop when the song is paused
  let timers = [];
  const later = (fn, ms) => { timers.push({ t: (ms || 0) / 1000, fn }); };
  const wait = (ms) => new Promise((r) => later(r, ms));
  function runTimers(dt) {
    if (!dt || !timers.length) return;
    const due = [];
    timers = timers.filter((x) => ((x.t -= dt) > 0 ? true : (due.push(x), false)));
    due.forEach((x) => { try { x.fn(); } catch (e) { console.error('[hifi]', e); } });
  }
  // animations that freeze with the song
  const anims = new Set();
  let paused = true;
  const A = (e, f, o) => { const a = anim(e, f, o); anims.add(a); a.finished.then(() => anims.delete(a), () => anims.delete(a)); if (paused) a.pause(); return a; };
  const cam = el('div', 'cam', root);
  const dk = el('div', 'stn dk', cam);
  const wkEl = el('div', 'stn wkst', cam);
  // the wall: torn bits of gig posters and a cover pinned up, the wall's lower edge torn
  dk.style.setProperty('--torn', tornPath('b', 1.2, 2.5));
  const scrapsEl = el('div', 'tt-scraps', dk);
  const layWall = () => {
    scrapsEl.textContent = '';
    ['#d6336c', '#e8b73a', '#1f8a86', '#efe6d2', '#2f4fa8'].forEach((c, i) => {
      const g = el('i', i === 1 && ctx.track?.artUrl ? 'pic' : '', scrapsEl);
      if (g.className === 'pic') g.style.setProperty('--img', `url("${ctx.track.artUrl}")`);
      g.style.cssText += `--c:${c};left:${i * 20 + rand(-4, 8)}%;top:${rand(-6, 12)}%;width:${rand(9, 18)}%;height:${rand(16, 30)}%;rotate:${rand(-9, 9).toFixed(1)}deg;clip-path:${tornPath('trbl', 3, 7)}`;
    });
    el('b', null, scrapsEl, pick(['side A ♡', 'play it loud', 'track 4!!', 'no skips', 'for the drive'])).style.cssText = `left:${rand(50, 80)}%;top:${rand(6, 22)}%`;
    tape(scrapsEl, { x: rand(20, 80), y: rand(10, 40), w: '10vmin' });
  };
  layWall();
  const col = el('div', 'col', dk);
  const rig = el('div', 'rig', col);
  const sleeve = el('div', 'sleeve', rig);
  sleeve.style.setProperty('--cut', cutPath(1));
  const sleeveShow = artFrame(sleeve, { ms: 900 });
  const deck = el('div', 'deck', rig);
  useFonts('Permanent+Marker', 'Special+Elite', 'Archivo+Black', 'Stardos+Stencil:wght@700', 'Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900', 'Shrikhand', 'Rubik+Mono+One', 'Black+Ops+One', 'Abril+Fatface', 'Syne:wght@800', 'Unbounded:wght@800');
  // dust turning in the lamp light
  for (let i = 0; i < 0; i++) { // motes are hidden in the paper look: none made
    const m = el('div', 'mote', dk);
    Object.assign(m.style, { left: `${rand(40, 98)}%`, top: `${rand(2, 60)}%`, animationDuration: `${rand(9, 20)}s`, animationDelay: `${-rand(0, 20)}s` });
    m.style.setProperty('--mx', `${rand(-80, 40)}px`); m.style.setProperty('--my', `${rand(40, 160)}px`);
  }
  const liner = el('div', 'liner', dk);
  const crate = el('div', 'crate', liner);
  const crateBox = el('div', 'box', crate);
  crateBox.style.setProperty('--torn', tornPath('t', 3, 6));
  el('span', null, crateBox, 'KOPI RECORDS');
  const side = el('div', 'side', liner);
  // each line is pressed on its own record: the jacket stands by the crate with the line as its cover
  const jk = el('div', 'jk', liner);
  const jkVin = el('div', 'vin', jk);
  el('div', 'card', jk);
  const jkBig = el('div', 'big', jk);
  const txt = el('div', 'txt', jk);
  const jkMeta = el('div', 'm', jk);
  // the remote lying on the sideboard
  const remote = el('div', 'remote', dk);
  const rkeys = Array.from({ length: 12 }, () => el('i', null, remote));
  function click() {
    const k = pick(rkeys);
    k.classList.add('on'); remote.classList.add('ir');
    later(() => { k.classList.remove('on'); remote.classList.remove('ir'); }, 220);
    if (!reduce.matches) A(remote, [{ translate: '0 0' }, { translate: '0 2px' }, { translate: '0 0' }], { duration: 200 });
  }
  // ---- the record crate: sleeves titled with lyrics, flipped through
  const SLEEVE_FACES = [
    ["'Shrikhand', serif", 400, 1], ["'Rubik Mono One', sans-serif", 400, 0.8], ["'Bebas Neue', sans-serif", 400, 1.25], ["'Fraunces', serif", 900, 1],
    ["'Abril Fatface', serif", 400, 1], ["'Courier Prime', monospace", 700, 0.85], ["'Syne', sans-serif", 800, 0.95], ["'Unbounded', sans-serif", 800, 0.8],
  ];
  const SLEEVE_BGS = [['#e8452b', '#fff3dc'], ['#f2d04a', '#1a1410'], ['#1f3c88', '#ffd38a'], ['#e9e3d4', '#17140f'], ['#0f5a3a', '#f6e6c8'], ['#ff7ac0', '#1d0f20'], ['#111', '#f3efe6'], ['#7d4ab0', '#fff']];
  const sleeves = [];
  let artUrl = null, crateTitles = [];
  function dressSleeve(sv, title) {
    sv.className = 'slv';
    sv.textContent = '';
    sv.style.backgroundImage = '';
    const [fam, wt, k] = pick(SLEEVE_FACES);
    const t = el('div', 't', sv);
    t.textContent = title || pick(['side two', 'b-sides', 'live at the hall', 'greatest hits', 'demos']);
    t.style.fontFamily = fam; t.style.fontWeight = wt;
    const useArt = artUrl && chance(0.3);
    if (useArt) { sv.classList.add('art'); sv.style.backgroundImage = `url("${artUrl}")`; sv.style.color = '#fff'; }
    else {
      const [bg, ink] = pick(SLEEVE_BGS);
      sv.style.background = chance(0.35) ? `linear-gradient(${pick([0, 90, 135])}deg, ${bg} 0 50%, color-mix(in srgb, ${bg} 60%, #000) 50%)` : bg;
      sv.style.color = ink;
      if (chance(0.4)) sv.classList.add('ring');
    }
    t.style.textTransform = chance(0.4) ? 'uppercase' : 'none';
    const m = el('div', 'm', sv);
    el('span', null, m, pick(['LP', '12"', '33⅓', 'STEREO', 'EP']));
    el('span', null, m, ctx.track?.artists?.split(',')[0] || 'side a');
    sv._k = k;
    return sv;
  }
  function placeSleeves() {
    sleeves.forEach((sv, i) => {
      const back = sleeves.length - 1 - i; // 0 = the front one
      sv.style.zIndex = String(10 - back);
      sv.style.translate = `${(back * 9).toFixed(0)}% ${(-back * 7).toFixed(0)}%`;
      sv.style.scale = String((1 - back * 0.035).toFixed(3));
      sv.style.filter = `brightness(${(1 - back * 0.14).toFixed(2)})`;
    });
  }
  function fitSleeve(sv) {
    const t = sv.querySelector('.t');
    if (!t || !t.clientWidth) return;
    let fs = t.clientWidth * 0.3 * (sv._k || 1);
    t.style.fontSize = fs + 'px';
    while (fs > 8 && (t.scrollHeight > t.clientHeight + 1 || t.scrollWidth > t.clientWidth + 1)) { fs *= 0.9; t.style.fontSize = fs + 'px'; }
  }
  for (let i = 0; i < 5; i++) { const sv = el('div', 'slv', crate); dressSleeve(sv); sleeves.unshift(sv); }
  sleeves.reverse();
  sleeves.forEach((sv) => crate.insertBefore(sv, crate.firstChild));
  placeSleeves();
  /** Flips the front sleeve forward; the one behind it carries this title. */
  function flipCrate(title) {
    if (root.classList.contains('tall')) return;
    const front = sleeves[sleeves.length - 1], next = sleeves[sleeves.length - 2];
    dressSleeve(next, title);
    fitSleeve(next);
    const done = () => {
      sleeves.pop();
      front.getAnimations().forEach((a) => a.cancel());
      dressSleeve(front, crateTitles.length ? pick(crateTitles) : '');
      sleeves.unshift(front);
      crate.insertBefore(front, crate.firstChild);
      placeSleeves();
      fitSleeve(front);
    };
    if (reduce.matches) return done();
    A(front, [{ transform: 'rotateX(0)', opacity: 1 }, { transform: 'rotateX(-78deg) translateY(6%)', opacity: 1, offset: 0.7 }, { transform: 'rotateX(-88deg) translateY(10%)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' })
      .finished.then(done, () => {});
  }
  const lseq = sequencer();
  let lyr = null, said = -1;
  const size = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H * 1.05;
    root.classList.toggle('tall', tall);
    rig.style.width = 'var(--dw)';
    // the record player (1 : 1.12) stacked on the stereo unit (about 0.4 of its width)
    const K = 1 / 1.12 + 0.035 + 0.56;
    root.style.setProperty('--dw', Math.round(tall ? Math.min(W * 0.86, (H * 0.6) / K) : Math.min((H * 0.78) / K, W * 0.44)) + 'px');
  };
  size();
  const ro = new ResizeObserver(() => { size(); sleeves.forEach(fitSleeve); spinOrigin(); });
  ro.observe(root);
  document.fonts?.ready.then(() => sleeves.forEach(fitSleeve));
  // the liner notes change hands each section: italic serif, condensed caps,
  // typed notes, a soft heavy serif; the chorus is always the caps
  const FACES = {
    ital: { family: "'Playfair Display', Georgia, serif", weight: 700, style: 'italic', lh: 1.1, gap: 0.24, max: 110 },
    caps: { family: "'Bebas Neue', sans-serif", weight: 400, style: 'normal', lh: 1.06, gap: 0.22, max: 150, upper: true, cls: 'f-caps' },
    mono: { family: "'Courier Prime', monospace", weight: 700, style: 'normal', lh: 1.3, gap: 0.5, max: 60, cls: 'f-mono' },
    soft: { family: "'Fraunces', 'Playfair Display', serif", weight: 800, style: 'normal', lh: 1.02, gap: 0.22, max: 120 },
    marker: { family: "'Permanent Marker', cursive", weight: 400, style: 'normal', lh: 1.08, gap: 0.26, max: 120, cls: 'f-marker' },
    ransom: { family: "'Archivo Black', sans-serif", weight: 400, style: 'normal', lh: 1.38, gap: 0.34, max: 96, cls: 'f-ransom' },
    strip: { family: "'Special Elite', 'Courier Prime', monospace", weight: 400, style: 'normal', lh: 1.62, gap: 0.42, max: 62, cls: 'f-strip' },
    sten: { family: "'Stardos Stencil', 'Black Ops One', sans-serif", weight: 700, style: 'normal', lh: 1, gap: 0.36, max: 140, upper: true, cls: 'f-sten' },
    // display faces only a record cover would print
    shrik: { family: "'Shrikhand', serif", weight: 400, style: 'normal', lh: 1.06, gap: 0.22, max: 120 },
    abril: { family: "'Abril Fatface', serif", weight: 400, style: 'normal', lh: 1.0, gap: 0.24, max: 130 },
    syne: { family: "'Syne', sans-serif", weight: 800, style: 'normal', lh: 0.98, gap: 0.24, max: 120, upper: true },
    unb: { family: "'Unbounded', sans-serif", weight: 800, style: 'normal', lh: 1.02, gap: 0.26, max: 90, upper: true },
  };
  let chorusFace = 'caps';
  let face = 'ital', since = 0, lastChorus = null, trackNo = 1;
  const pickFace = (line) => {
    const chorus = !!line.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus;
    if (!line.isGap) lastChorus = chorus;
    // the chorus keeps one hand each time round: caps, a stencil or ransom scraps
    if (chorus) { if (turn || lastChorus === null) chorusFace = pick(['caps', 'caps', 'sten', 'ransom'].filter((f) => f !== chorusFace)); face = chorusFace; return; }
    if (turn || since >= 3) { since = 0; face = pick(['ital', 'mono', 'soft', 'marker', 'ransom', 'strip', 'sten', 'shrik', 'abril', 'syne', 'unb'].filter((f) => f !== face)); }
  };
  const sideText = () => {
    side.textContent = '';
    const b = el('b', null, side, `A${trackNo}`);
    side.append(ctx.track ? `  ${ctx.track.artists} — ${ctx.track.name}` : '  Side A');
    void b;
  };
  sideText();
  // after layout, the whole block must sit inside the notes and inside the frame, with room to spare:
  // every row counted, in whatever face and slant, measured untransformed (camera moves and drift ignored)
  const layoutAt = (n) => { let x = 0, y = 0; while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; };
  function fitLiner(l) {
    if (!l?.spans.length || !txt.clientWidth) return;
    let size = l.size;
    const tall = root.classList.contains('tall');
    for (let i = 0; i < 24; i++) {
      const [tx, ty] = layoutAt(txt);
      // spans may hug the box edge (bottom/right alignment), so compare raw edges
      // against the box, and keep the safety margin only against the frame edge
      const boxB = ty + txt.clientHeight + 1, boxR = tx + txt.clientWidth + 1;
      const frameB = root.clientHeight * (tall ? 0.9 : 0.95), frameR = root.clientWidth * 0.97;
      let b = 0, r = 0, t = Infinity;
      for (const sp of l.spans) { const [x, y] = layoutAt(sp); b = Math.max(b, y + sp.offsetHeight); r = Math.max(r, x + sp.offsetWidth); t = Math.min(t, y); }
      if (b <= boxB && r <= boxR && b <= frameB && r <= frameR && t >= ty - 1) break;
      size *= 0.92;
      txt.style.fontSize = size + 'px';
    }
  }
  // ink, paper, highlight, label: every jacket is a different pressing
  const JACKETS = [
    ['#e8452b', '#fff3dc', '#1a1410', '#f2d04a'], ['#f2d04a', '#1a1410', '#c81e4f', '#1f3c88'], ['#1f3c88', '#ffd38a', '#fff3dc', '#e8452b'],
    ['#e9e3d4', '#17140f', '#d6336c', '#0e7f7c'], ['#0f5a3a', '#f6e6c8', '#f2d04a', '#ff7ac0'], ['#ff7ac0', '#1d0f20', '#1f3c88', '#f2d04a'],
    ['#141414', '#f3efe6', '#ffd38a', '#e8452b'], ['#7d4ab0', '#fff', '#f2d04a', '#f6e6c8'], ['#0e7f7c', '#fbf3e4', '#ffd38a', '#d6336c'],
  ];
  let jkLast = -1;
  const STICKERS = ['new!', 'hit', '45', 'ltd', 'live', 'b-side'];
  function pressJacket(f, chorus) {
    const tallNow = root.classList.contains('tall');
    // the old pressing slides back down into the crate as the new one is pulled up
    if (jk.dataset.pressed && !reduce.matches) {
      const old = jk.cloneNode(true);
      old.classList.add('old');
      // the words go with the moment they were sung: the sleeve leaves as bare printed card
      old.querySelectorAll('.txt, .big, .stk').forEach((n) => n.remove());
      Object.assign(old.style, { left: jk.offsetLeft + 'px', top: jk.offsetTop + 'px', width: jk.offsetWidth + 'px', height: jk.offsetHeight + 'px', rotate: jk.style.rotate, translate: 'none' });
      liner.insertBefore(old, jk);
      const t = old.animate([{ transform: 'none', opacity: 1 }, { transform: tallNow ? 'translateY(30%) scale(.92)' : 'translate(14%, -38%) rotate(5deg) scale(.86)', opacity: 0 }],
        { duration: 380, easing: 'cubic-bezier(.5,0,.75,.2)', fill: 'forwards' });
      t.finished.then(() => old.remove(), () => old.remove());
      later(() => old.remove(), 900);
    }
    jk.dataset.pressed = '1';
    let i;
    do i = Math.floor(Math.random() * JACKETS.length); while (i === jkLast && JACKETS.length > 1);
    jkLast = i;
    const [bg, ink, hot, lab] = JACKETS[i];
    jk.style.setProperty('--jbg', bg); jk.style.setProperty('--jink', ink); jk.style.setProperty('--jhot', hot); jk.style.setProperty('--jlab', lab);
    jk.style.setProperty('--jcut', cutPath(0.9));
    txt.style.color = ink;
    txt.style.setProperty('--hero', hot);
    txt.style.setProperty('--mk', chance(0.5) ? ink : hot);
    jk.querySelector('.stk')?.remove();
    if (!tallNow && chance(chorus ? 0.5 : 0.25)) el('div', 'stk', jk, pick(STICKERS));
    jk.dataset.lay = pick(['plain', 'plain', 'rule', 'band', 'cat']);
    jk.querySelector('.cat')?.remove();
    if (jk.dataset.lay === 'cat' || chance(0.3)) el('div', 'cat', jk, `KR-${String(Math.floor(rand(100, 990)))}${pick(['', ' · stereo', ' · mono'])}`);
    jkMeta.textContent = '';
    el('span', null, jkMeta, pick(['stereo', '33⅓ rpm', 'side ' + pick(['a', 'b']), 'lp', '12" single']));
    el('span', null, jkMeta, ctx.track?.artists?.split(',')[0] || 'kopi records');
    // the cover with no line on it: the song's own title, set in this pressing's face
    jkBig.textContent = '';
    const b = el('b', null, jkBig, ctx.track?.name || 'side a');
    b.style.fontFamily = f.family; b.style.fontWeight = f.weight; b.style.textTransform = f.upper ? 'uppercase' : 'none';
    el('i', null, jkBig, `A${trackNo} · ${ctx.track?.artists?.split(',')[0] || ''}`);
    later(() => { let fs = Math.min(jkBig.clientWidth * 0.13, Math.min(innerWidth, innerHeight) * 0.05); /* a cover title, quieter than any lyric */ b.style.fontSize = fs + 'px'; while (fs > 10 && (jkBig.scrollHeight > jkBig.clientHeight + 1 || b.scrollWidth > jkBig.clientWidth + 1)) { fs *= 0.9; b.style.fontSize = fs + 'px'; } }, 0);
    // the record inside is tucked in, then slides half out once the jacket lands
    jkVin.style.transition = 'none'; jkVin.style.setProperty('--vx', '0%'); void jkVin.offsetWidth; jkVin.style.transition = '';
    later(() => jkVin.style.setProperty('--vx', chorus ? '46%' : rand(22, 38).toFixed(0) + '%'), 260);
    if (!reduce.matches) jk.animate([{ transform: tallNow ? 'translateY(16%)' : 'translate(10%, -30%) rotate(-4deg) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: 'cubic-bezier(.2,.9,.25,1)' });
  }
  async function showLyric(line) {
    const alive = lseq.next();
    said = -1;
    if (line.isGap) { jk.classList.add('blank'); return; }
    pickFace(line);
    const f = FACES[face];
    await fontReady(f.family, f.weight);
    if (!alive()) return;
    txt.className = 'txt' + (f.cls ? ' ' + f.cls : '');
    pressJacket(f, !!line.isChorus);
    const tallNow = root.classList.contains('tall');
    const al = pick(['flex-start', 'flex-start', 'center', 'flex-end']);
    txt.style.setProperty('--ljust', al);
    txt.style.setProperty('--lalign', al === 'center' ? 'center' : al === 'flex-end' ? 'right' : 'left');
    txt.style.alignContent = 'center';
    const vAlign = pick(['flex-start', 'center', 'flex-end']);
    const style = face === 'ital' && chance(0.3) ? 'normal' : f.style;
    const weight = face === 'mono' || face === 'sten' ? 700 : face === 'caps' || f.weight === 400 ? 400 : Math.round(f.weight - pick([0, 0, 200]));
    // the cover's type: as big as the jacket allows, in the corner this pressing puts it
    const lopts = { family: f.family, weight, lineHeight: f.lh, maxSize: Math.min(f.max, txt.clientHeight * (tallNow ? 0.34 : 0.3)), gap: f.gap, upper: f.upper, fill: 0.92 };
    txt.style.fontStyle = style;
    lyr = lyric(txt, line, lopts);
    txt.style.alignContent = vAlign;
    fitLiner(lyr);
    // set again from scratch once the face has loaded: a fit made in the stand-in font only ever shrinks
    {
      const mine = lyr;
      const refit = () => { if (lyr !== mine || !alive()) return; lyr = lyric(txt, line, { ...lopts, entrance: false }); txt.style.alignContent = vAlign; fitLiner(lyr); if (said >= 0) lyr.light(said); };
      if (!document.fonts?.check(`${weight} 40px ${f.family}`)) document.fonts?.load(`${weight} 40px ${f.family}`).then(refit, () => {});
    }
    held = { ang: rand(-3, 3), dx: rand(-1, 1), dy: rand(-0.6, 0.6), t0: clock };
    if (said >= 0) lyr.light(said);
  }
  let held = { ang: 0, dx: 0, dy: 0, t0: 0 }, clock = 0;
  function breathe(dt) {
    clock += dt;
    const still = reduce.matches;
    const e = still ? 0 : Math.min(clock - held.t0, 4); // a few px of drift at most: the rows never slide past the notes' edge
    jk.style.transform = `translate(${(held.dx * e).toFixed(1)}px, ${(held.dy * e).toFixed(1)}px) rotate(${(held.ang + (still ? 0 : Math.sin(clock * 0.8) * 0.25)).toFixed(2)}deg)`;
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
  // two stacked layers: the still parts (platter, vinyl, grooves) are drawn
  // once at the back; only the front layer, with what turns, repaints
  const back = svg('g', { transform: 'translate(-70 0)' }, s);
  // what spins (strobe dots, the label) sits on its own layer, turned as a whole by CSS
  const sSpin = svg('svg', { viewBox: '-560 -500 1120 1000', class: 'spin' }, plate);
  const spinG = svg('g', { transform: 'translate(-70 0)' }, sSpin);
  const s2 = svg('svg', { viewBox: '-560 -500 1120 1000', class: 'front' }, plate);
  const world = svg('g', { transform: 'translate(-70 0)' }, s2);
  // spin about the record's centre, wherever the viewBox lands in the box
  const spinOrigin = () => { const m = back.getCTM(); if (m) sSpin.style.transformOrigin = `${m.e.toFixed(1)}px ${m.f.toFixed(1)}px`; };

  // platter + strobe dots
  svg('circle', { r: 446, fill: '#2b2b2b' }, back);
  svg('circle', { r: 440, fill: '#9a9a9a' }, back);
  const platter = svg('g', {}, spinG);
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    svg('rect', { x: Math.cos(a) * 428 - 2, y: Math.sin(a) * 428 - 4, width: 4, height: 8, fill: '#444', transform: `rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 428} ${Math.sin(a) * 428})` }, platter);
  }
  // record
  svg('circle', { r: 412, fill: 'url(#tt-vinyl)' }, back);
  for (let r = 160; r < 405; r += 4) svg('circle', { r, fill: 'none', stroke: r % 12 ? '#1b1b1b' : '#0b0b0b', 'stroke-width': 1.2 }, back);
  const glowRing = svg('circle', { r: 300, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 30, opacity: 0 }, world);
  const rings = svg('g', {}, world);
  // label
  const label = svg('g', {}, spinG);
  svg('circle', { r: 142, fill: 'var(--accent)' }, label);
  const art = svg('image', { x: -138, y: -138, width: 276, height: 276, 'clip-path': 'url(#tt-label)', preserveAspectRatio: 'xMidYMid slice' }, label);
  svg('circle', { r: 138, fill: 'none', stroke: 'rgba(0,0,0,.35)', 'stroke-width': 3 }, label);
  // a new stretch of the song puts a different pressing on: another of the
  // artist's covers on the label, tinted its own way
  let glassHolder = null;
  const pics = artCycler(ctx, (url, look, info) => {
    const swap = () => { art.setAttribute('href', url); art.style.filter = look.filter; };
    sleeveShow(url, { ...look, rotate: 0 });
    artUrl = url;
    if (!info.first) { sleeve.style.rotate = rand(-11, -3).toFixed(1) + 'deg'; sleeve.style.translate = `${rand(-3, 3).toFixed(1)}% ${rand(-3, 2).toFixed(1)}%`; }
    if (info.first) return swap();
    label.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 600, easing: 'ease-in-out' });
    later(swap, 300);
  }, { every: 4 });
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
  svg('defs', {}, s).innerHTML = '<filter id="tt-ashadow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>';
  const armShadow = svg('g', { opacity: 0.32 }, world); // a hard cut-paper shadow: no blur to re-run as the record turns
  svg('rect', { x: -95, y: -22, width: 60, height: 44, rx: 8, fill: '#000' }, armShadow);
  const Lsh = Math.hypot(Math.cos((REF.deg * Math.PI) / 180) * REF.r - PIVOT.x, Math.sin((REF.deg * Math.PI) / 180) * REF.r - PIVOT.y);
  svg('rect', { x: -10, y: -7, width: Lsh - 50, height: 14, rx: 7, fill: '#000' }, armShadow);
  svg('rect', { x: Lsh - 60, y: -16, width: 80, height: 32, rx: 4, fill: '#000', transform: `rotate(-22 ${Lsh - 60} 0)` }, armShadow);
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

  for (let i = 0; i < 6; i++) {
    const sp = el('div', 'speck', plate);
    Object.assign(sp.style, { left: `${rand(5, 90)}%`, top: `${rand(30, 100)}%`, animationDuration: `${rand(6, 14)}s`, animationDelay: `${-rand(0, 14)}s` });
  }

  // ---- the stereo unit under the record player
  const hifi = el('div', 'hifi', col);
  const vus = [0, 1].map((i) => {
    const v = el('div', 'vu', hifi);
    const vs = svg('svg', { viewBox: '0 0 100 76', preserveAspectRatio: 'none' }, v);
    for (let k = 0; k <= 10; k++) {
      const a = ((-50 + k * 10) * Math.PI) / 180;
      svg('line', { x1: 50 + Math.sin(a) * 44, y1: 80 - Math.cos(a) * 44, x2: 50 + Math.sin(a) * (k % 5 ? 49 : 53), y2: 80 - Math.cos(a) * (k % 5 ? 49 : 53), stroke: k > 7 ? '#b3261e' : '#2a1d0c', 'stroke-width': k % 5 ? 0.8 : 1.4 }, vs);
    }
    const tx = svg('text', { x: 50, y: 64, 'text-anchor': 'middle', 'font-size': 9, 'font-family': 'DM Mono, monospace', fill: '#2a1d0c' }, vs);
    tx.textContent = i ? 'R  VU' : 'L  VU';
    const needle = svg('line', { x1: 50, y1: 80, x2: 50, y2: 30, stroke: '#1a1208', 'stroke-width': 1.2, 'stroke-linecap': 'round' }, vs);
    const pk = el('div', 'pk', v);
    if (i === 0) glassHolder = el('div', 'glass', hifi);
    return { needle, pk, a: -50, va: 0 };
  });
  const cv = canvas(glassHolder);
  const vfd = el('div', 'vfd', hifi);
  const vtxt = el('span', '', vfd);
  const dial = el('div', 'dial', hifi);
  const dsc = el('div', 'sc', dial);
  [88, 92, 96, 100, 104, 108].forEach((f) => el('span', null, dsc, String(f)));
  const needleEl = el('div', 'nd', dial);
  const stTxt = el('div', 'st', dial);
  function tune() {
    const f = rand(88, 108);
    needleEl.style.left = (4 + ((f - 88) / 20) * 92).toFixed(1) + '%';
    stTxt.textContent = 'FM ' + f.toFixed(1);
    A(stTxt, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2600 });
    click();
  }
  const tdeck = el('div', 'tdeck', hifi);
  const doors = [0, 1].map(() => el('div', 'door', tdeck));
  const ctrEl = el('div', 'ctr', doors[0], '000');
  let ctrN = 0;
  const spools = [];
  doors.forEach((d) => { const w = el('div', 'win', d); [32, 68].forEach((x) => { const s = el('div', 'sp', w); s.style.left = x + '%'; spools.push(s); }); });
  const mask = document.createElement('canvas');
  const mg = mask.getContext('2d', { willReadFrequently: true });
  let COLS = 31, ROWS = 12, lit = null, levels = new Array(64).fill(0), peaks = new Array(64).fill(0), eqT = 0, kick = 0, vAnim = null, eqChorus = false;
  let eqFont = EQFONTS[0], scheme = SCHEMES.classic, eqLook = { lit: LIT[0], glow: 0.8, dim: 0.3, ang: 0, xc: 0.5, inn: 'sweep' }, reveal = 1, ghost = null, ghostAge = 0, scat = null, eqMode = false, sinceScheme = 0;

  function grid() {
    const { w, h } = cv;
    COLS = w < 260 ? 21 : 31;
    ROWS = clamp(Math.round(COLS * (h / (w || 1)) * 1.6), 10, 20);
  }
  /** Writes a word into the bar grid's mask. */
  function setMask(word) {
    grid();
    mask.width = COLS; mask.height = ROWS;
    mg.clearRect(0, 0, COLS, ROWS);
    if (lit) { ghost = lit; ghostAge = 0; }
    if (!word) { lit = null; return; }
    const [fam, wt, k] = eqFont;
    let fs = ROWS * 0.92 * k;
    mg.font = `${wt} ${fs}px ${fam}`;
    const w0 = mg.measureText(word).width;
    if (w0 > COLS * 0.96) fs *= (COLS * 0.96) / w0;
    mg.font = `${wt} ${fs}px ${fam}`;
    mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillStyle = '#fff';
    const ww = Math.min(COLS * 0.96, mg.measureText(word).width);
    const cx = clamp(COLS * eqLook.xc, ww / 2 + 0.5, COLS - ww / 2 - 0.5);
    mg.save();
    mg.translate(cx, ROWS / 2 + fs * 0.06);
    mg.rotate((eqLook.ang * Math.PI) / 180);
    mg.fillText(word, 0, 0);
    mg.restore();
    const d = mg.getImageData(0, 0, COLS, ROWS).data;
    lit = new Uint8Array(COLS * ROWS);
    for (let i = 0; i < COLS * ROWS; i++) lit[i] = d[i * 4 + 3] > 90 ? 1 : 0;
    reveal = reduce.matches ? 1 : 0;
    scat = eqLook.inn === 'scatter' ? Array.from({ length: COLS }, () => Math.random()) : null;
  }
  const clean = (w) => (w || '').toUpperCase().replace(/[^A-Z0-9'!?&]/g, '');
  let vWords = [];
  // the display spells the line out word by word as it's sung, keeping the newest word in view
  function vfdWord(i) {
    if (lineHome !== 'bars') return;
    if (!vWords.length) return;
    vAnim?.cancel();
    vtxt.textContent = vWords.slice(0, i + 1).join(' ').toUpperCase();
    const W = vfd.clientWidth, tw = vtxt.scrollWidth;
    vtxt.style.transform = `translateX(${(tw > W * 0.92 ? W * 0.96 - tw : (W - tw) / 2).toFixed(0)}px)`;
  }
  function vfdShow(text) {
    vtxt.textContent = text.toUpperCase();
    vAnim?.cancel();
    const W = vfd.clientWidth, tw = vtxt.scrollWidth;
    if (tw > W * 0.96) vAnim = vtxt.animate([{ transform: `translateX(${W * 0.25}px)` }, { transform: `translateX(${W * 0.95 - tw}px)` }], { duration: Math.max(2000, tw * 12), fill: 'forwards', easing: 'linear' });
    else vtxt.style.transform = `translateX(${((W - tw) / 2).toFixed(0)}px)`;
  }
  /** This line on the stereo: bars only, or the words spelt across them. */
  // the display when the line is somewhere else: track number, title, a running clock
  const vfdIdle = () => `A${trackNo}  ${(ctx.track?.name || 'side a').toUpperCase()}`;
  function eqLine(line, spell) {
    eqChorus = !!line.isChorus;
    eqMode = spell;
    eqLook = { lit: eqChorus ? '#ffe9d6' : pick(LIT), glow: rand(0.5, 1.3), dim: rand(0.08, 0.22), ang: eqChorus || chance(0.6) ? 0 : rand(-8, 8), xc: pick([0.5, 0.5, 0.4, 0.6]), inn: pick(INS) };
    vtxt.style.color = pick(VFD);
    if (line.isGap) { setMask(''); vfdShow('— instrumental —'); scheme = pick(Object.values(SCHEMES)); return; }
    vWords = line.words || [];
    vfdShow(lineHome === 'bars' ? '' : vfdIdle());
    if (++sinceScheme >= 3 || eqChorus) { sinceScheme = 0; scheme = eqChorus ? SCHEMES.classic : pick(Object.values(SCHEMES)); }
    eqFont = eqChorus ? EQFONTS[0] : pick(EQFONTS);
    const words = line.words || [];
    if (!spell) { setMask(''); return; }
    const timed = !!line.wordTimes?.length;
    setMask(timed ? '' : clean(words[0]));
    if (!timed) words.forEach((w, i) => i && later(() => eqMode && setMask(clean(w)), i * clamp(line.duration / words.length, 120, 600)));
  }
  function drawEq(dt, beat, playing) {
    eqT += dt;
    kick *= Math.pow(0.02, dt);
    if (playing) { reveal = Math.min(1, reveal + dt / 0.32); ghostAge += dt; }
    if (ghostAge > 0.45) ghost = null;
    const re = 1 - (1 - reveal) ** 3;
    const { g, w, h } = cv;
    if (!w) return;
    if (!mask.width) grid();
    const energy = beat?.energy ?? 0.5;
    g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
    const cw = w / COLS, rh = h / ROWS;
    let sumL = 0, sumR = 0;
    for (let c = 0; c < COLS; c++) {
      const f = c / COLS;
      const target = playing ? clamp((0.85 - f * 0.45) * (0.45 + energy * 0.5) + noise(eqT * 2.2 + c * 0.7, c) * 0.22 + kick * (1 - f) * 0.35, 0.04, 1) : 0.03;
      if (dt) levels[c] += (target - levels[c]) * Math.min(1, dt * 14);
      peaks[c] = Math.max(peaks[c] - dt * 0.5, levels[c]);
      if (c < COLS / 2) sumL += levels[c]; else sumR += levels[c];
      const n = Math.round(levels[c] * ROWS), pk = Math.min(ROWS - 1, Math.round(peaks[c] * ROWS));
      for (let r = 0; r < ROWS; r++) {
        const fromBottom = ROWS - 1 - r;
        const on = fromBottom < n;
        let isLit = 0;
        if (lit) {
          if (eqLook.inn === 'drop') { const sr = r + Math.round((1 - re) * ROWS * 0.6); isLit = sr < ROWS ? lit[sr * COLS + c] : 0; }
          else {
            isLit = lit[r * COLS + c];
            if (isLit && eqLook.inn === 'sweep' && c / COLS > re) isLit = 0;
            if (isLit && eqLook.inn === 'rise' && fromBottom / ROWS > re) isLit = 0;
            if (isLit && eqLook.inn === 'scatter' && scat && scat[c] > re) isLit = 0;
          }
        }
        const gsrc = ghost && r - Math.round(ghostAge * ROWS * 1.6);
        const isGhost = !isLit && ghost && gsrc >= 0 && ghost[gsrc * COLS + c];
        let colr;
        if (isLit || isGhost) colr = eqLook.lit;
        else if (on) colr = eqChorus ? (fromBottom > ROWS * 0.6 ? '#ff3b2f' : '#ff7a3c') : scheme(fromBottom / ROWS);
        else if (fromBottom === pk) colr = '#ffc23a';
        else colr = 'rgba(80,90,100,.16)';
        g.fillStyle = colr;
        g.globalAlpha = isGhost ? 0.5 * (1 - ghostAge / 0.45) : lit && !isLit ? eqLook.dim : 1;
        const flashK = eqLook.inn === 'flash' ? 1 + (1 - re) * 3 : 1;
        if (isLit) {
          // a halo drawn as a bigger, faint rect: same glow, none of the per-cell blur cost
          const gr = cw * 0.35 * eqLook.glow * flashK, a0 = g.globalAlpha;
          g.globalAlpha = a0 * 0.22; g.fillRect(c * cw - gr * 0.5, r * rh - gr * 0.5, cw + gr, rh + gr);
          g.globalAlpha = a0;
        }
        g.fillRect(c * cw + cw * 0.1, r * rh + rh * 0.14, cw * 0.8, rh * 0.72);
      }
    }
    g.globalAlpha = 1;
    if (!dt) return;
    [sumL / (COLS / 2), sumR / (COLS / 2)].forEach((lv, i) => {
      const m = vus[i];
      const target = -50 + clamp(lv * 1.4 + kick * 0.15, 0, 1) * 100;
      m.va += (target - m.a) * 60 * dt; m.va *= Math.pow(0.002, dt); m.a += m.va * dt;
      m.a = clamp(m.a, -52, 52);
      m.needle.setAttribute('transform', `rotate(${m.a.toFixed(1)} 50 80)`);
      m.pk.classList.toggle('on', m.a > 34);
    });
  }

  let spin = 0, omega = 0, armDeg = null, playing = false, current = null, songP = 0, lift = 0;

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

  let lineHome = 'sleeve';
  async function deckLine(line, phoneLine) {
    // where this line goes: the liner notes, the equalizer, or (chorus) both
    const spell = !phoneLine && !line.isGap && (line.isChorus || chance(0.35));
    // a line lives in one place: the bars and display (spell), the groove (record), or the sleeve
    const onRecord = !phoneLine && !line.isGap && !spell && chance(0.3);
    lineHome = phoneLine ? 'phone' : line.isGap ? 'gap' : spell && !line.isChorus ? 'bars' : onRecord ? 'record' : 'sleeve';
    lineSeq++;
    liner.classList.toggle('quiet', phoneLine || (spell && !line.isChorus));
    liner.classList.toggle('hush', !!phoneLine); // the phone has the line: nothing readable under it
    jk.classList.toggle('blank', lineHome !== 'sleeve');
    // the crate gets flipped: when the words are up on the bars, the front
    // sleeve carries this line; otherwise now and then an older one
    if (!line.isGap) {
      // the sleeves only ever carry lines already sung: a title never gives the next words away
      // the crate holds other records, never the lyrics: the line lives on the one jacket
      if (spell || chance(0.3)) flipCrate(pick(['side two', 'b-sides', 'live at the hall', 'greatest hits', 'demos', 'the slow ones', 'remixes', 'vol. 2', 'late night', ctx.track?.name || 'kopi records']));
    }
    if (spell || chance(0.2)) click();
    // the camera leans in on the stereo when the words go up on its bars
    const tallNow = root.classList.contains('tall');
    const leanTo = lineHome === 'bars' ? (tallNow ? 1.08 : 1.3) : lineHome === 'record' ? (tallNow ? 1.08 : 1.25) : 1;
    const leanFn = lineHome === 'record' ? originAtDeck : originAtHifi;
    if (leanTo > 1 && dkZoomT === 1 && dkZoom < 1.12) { leanFn(); leanKind = lineHome; dkZoomT = leanTo; } // lean in toward the stereo, or the record
    else if (leanTo > 1 && leanKind !== lineHome) {
      // leaned on the record and now the stereo (or back): pull out first, then lean on the new one
      const want = lineHome, mine = lineSeq;
      dkZoomT = 1;
      later(() => { if (mine !== lineSeq) return; leanFn(); leanKind = want; dkZoomT = leanTo; }, 380);
    } else dkZoomT = leanTo;
    doors[1].classList.toggle('rec', !!line.isChorus);
    eqLine(line, lineHome === 'bars'); // the bars spell only a line that lives on the stereo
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
    if (lineHome !== 'record') {
      [...rings.children].forEach((o) => { o.style.transition = 'opacity .25s'; o.style.opacity = '0'; later(() => o.remove(), 300); });
      return;
    }
    await fontReady("'Playfair Display'", 700);
    const r = clamp(385 - 190 * songP, 190, 385);
    let fs = 54;
    let font = `italic 700 ${fs}px 'Playfair Display'`;
    const maxLen = 2 * Math.PI * r * 0.78;
    let w = measure(line.text, font);
    if (w > maxLen) { fs *= maxLen / w; font = `italic 700 ${fs}px 'Playfair Display'`; w = measure(line.text, font); }

    // the last line's groove fades as this one is cut: two lines at one radius would print over each other
    [...rings.children].forEach((o) => { o.style.transition = 'opacity .25s'; o.style.opacity = '0'; later(() => o.remove(), 300); });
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
    // where each word ends along the groove, so the needle lights the line word by word as it's sung
    const ends = []; { const re = /\S+/g; let m; while ((m = re.exec(line.text))) ends.push(measure(line.text.slice(0, m.index + m[0].length), font)); }
    current = { g, r, w, offsets, spans, line, ends, s: 0 };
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

  let armLast = '';
  function deckTick({ dt, pos, p, beat, playing: on }) {
    if (dt > 0) breathe(dt);
    drawEq(dt, beat, on ?? playing);
    songP = ctx.track ? clamp(pos / ctx.track.durationMs, 0, 1) : 0;
    omega += ((playing ? 200 : 0) - omega) * Math.min(1, dt * (playing ? 2.5 : 1.4));
    spin = (spin + omega * dt) % 360;
    sSpin.style.transform = `rotate(${spin.toFixed(2)}deg)`;

    const r = current ? current.r : clamp(385 - 190 * songP, 190, 385);
    const target = playing ? armAngleFor(r) : armAngleFor(REF.r) - 24;
    const prev = armDeg ?? target;
    armDeg = armDeg == null ? target : armDeg + (target - armDeg) * Math.min(1, dt * 2.2);
    // the arm lifts while it swings, and drops onto the record when it settles
    const moving = Math.abs(target - armDeg) > 0.8 || (dt > 0 && Math.abs(armDeg - prev) / dt > 2);
    if (dt > 0) lift += ((moving || !playing ? 1 : 0) - lift) * Math.min(1, dt * (moving ? 6 : 3.5));
    const sc = 1 + lift * 0.035;
    // only touch the arm when it has actually moved: a resting arm costs no repaint
    const armT = `translate(${PIVOT.x} ${PIVOT.y}) rotate(${armDeg.toFixed(2)}) scale(${sc.toFixed(4)})`;
    if (armT !== armLast) {
      armLast = armT;
      arm.setAttribute('transform', armT);
      armShadow.setAttribute('transform', `translate(${(PIVOT.x + 6 + lift * 26).toFixed(1)} ${(PIVOT.y + 10 + lift * 34).toFixed(1)}) rotate(${armDeg.toFixed(2)})`);
      armShadow.setAttribute('opacity', (0.34 - lift * 0.14).toFixed(3));
    }

    if (current) {
      const phi = needleAngle(current.r);
      // sung words are lit; the needle eases along to the end of the newest one
      const goal = current.line.wordTimes?.length ? (said >= 0 ? current.ends[Math.min(said, current.ends.length - 1)] ?? current.w : 0) : Math.min(1, p / 0.85) * current.w;
      current.s += (goal - current.s) * Math.min(1, dt * 14);
      const sNow = current.s;
      const theta = ((phi + sNow / current.r) * 180) / Math.PI;
      current.g.style.transform = `rotate(${theta}deg)`;
      current.spans.forEach((sp, k) => sp.classList.toggle('on', current.offsets[k] <= sNow));
    }
    spools.forEach((s, k) => { s.style.rotate = `${(-spin * (k % 2 ? 1.3 : 0.8)).toFixed(1)}deg`; });
    if (dt > 0 && playing) { ctrN += dt * 1.6; const c = String(Math.floor(ctrN) % 1000).padStart(3, '0'); if (ctrEl.textContent !== c) ctrEl.textContent = c; }
  }

  // ---- the second station: the Walkman on the bed, and the phone by the stereo
  const wkApi = makeWalkman(wkEl, ctx, { later, wait });
  const phone = makePhone(root, ctx, { A });
  let station = 'dk', sinceStn = 0, stay = 5, lastTurn = null, sincePhone = 9, firstWk = true;
  let camX = 0, camV = 0, dkZoom = 1, dkZoomT = 1; let leanKind = null, lineSeq = 0;
  function originAtHifi() {
    const x = col.offsetLeft + hifi.offsetLeft + hifi.offsetWidth / 2, y = col.offsetTop + hifi.offsetTop + hifi.offsetHeight / 2;
    dk.style.transformOrigin = `${x}px ${y}px`;
    leanBox = [dk.clientWidth, dk.clientHeight, x, y];
    // and the stereo slides to the middle as the camera leans in
    leanOff = [dk.clientWidth / 2 - x, dk.clientHeight * 0.46 - y];
  }
  // the record's line: the camera leans over the platter
  function originAtDeck() {
    const x = col.offsetLeft + rig.offsetLeft + deck.offsetLeft + deck.offsetWidth / 2, y = col.offsetTop + rig.offsetTop + deck.offsetTop + deck.offsetHeight / 2;
    dk.style.transformOrigin = `${x}px ${y}px`;
    leanBox = [dk.clientWidth, dk.clientHeight, x, y];
    leanOff = [dk.clientWidth / 2 - x, dk.clientHeight * 0.5 - y];
  }
  let leanOff = null, leanBox = [0, 0, 0, 0], linerLean = false;
  function go(to) {
    if (to === station) return;
    station = to; sinceStn = 0; stay = 4 + Math.floor(Math.random() * 3);
    if (to === 'wk') { wkApi.enter(firstWk); firstWk = false; } else { dkZoom = 1.07; dkZoomT = 1; }
  }

  return {
    meta: 'light',
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.6; if (current?.line.isChorus) glowRing.animate([{ opacity: 0.15 + b.kick * 0.35 }, { opacity: 0.05 }], { duration: 300 }); wkApi.onBeat(b); },
    onWord({ index, word }) { said = index; lyr?.light(index); phone.word?.(index); vfdWord(index); if (eqMode && station === 'dk') setMask(clean(word)); },
    destroy() { lseq.cancel(); ro.disconnect(); cv.destroy(); vAnim?.cancel(); wkApi.destroy(); timers = []; for (const a of anims) a.cancel(); },
    onTrack(track) {
      layWall();
      trackNo = (trackNo % 6) + 1;
      armDeg = armAngleFor(REF.r) - 26; // back to the rest, then cue the new record
      sideText();
      pics.track();
      rings.innerHTML = '';
      current = null;
      setMask(''); eqMode = false; liner.classList.remove('quiet', 'hush');
      wkApi.onTrack(track);
    },
    onLine(line) {
      pics.line(line);
      const chorus = !!line.isChorus;
      // the camera crosses the room at the seams: into or out of the chorus,
      // an instrumental gap, or a verse that's stayed put long enough
      const turn = lastTurn !== null && !line.isGap && chorus !== lastTurn;
      if (!line.isGap) lastTurn = chorus;
      sinceStn += 1;
      const nextTurns = line.nextLine && !line.nextLine.isGap && !!line.nextLine.isChorus !== chorus;
      if (turn || (line.isGap && sinceStn > 2) || (!chorus && sinceStn > stay && !nextTurns)) go(station === 'dk' ? 'wk' : 'dk');
      if ((turn || line.isGap) && station === 'dk') tune();
      // now and then a verse line comes in as a text on the phone instead
      sincePhone += 1;
      const usePhone = !line.isGap && !chorus && sincePhone >= 3 && line.text.length < 120 && chance(0.22);
      if (usePhone) { sincePhone = 0; phone.show(line); } else phone.hide();
      if (station === 'dk') deckLine(line, usePhone);
      else wkApi.onLine(line, usePhone);
    },
    onReset() { rings.innerHTML = ''; current = null; txt.textContent = ''; lyr = null; wkApi.onReset(); phone.hide(); },
    onPause(p) {
      playing = !p; paused = p;
      power.setAttribute('fill', playing ? '#ff3b1f' : '#550');
      for (const a of anims) p ? a.pause() : a.play();
      wkApi.onPause(p);
    },
    onTick(t) {
      const { dt } = t;
      runTimers(dt);
      // only the station in view (or both while the camera crosses) is animated
      if (camX < 0.98) deckTick(t);
      if (camX > 0.02 || station === 'wk') wkApi.onTick(t);
      const target = station === 'wk' ? 1 : 0;
      if (reduce.matches) { camX = target; camV = 0; }
      else if (dt > 0) { const prev = camX; camX += (target - camX) * Math.min(1, dt * 2.6); camV = (camX - prev) / dt; }
      const dip = Math.sin(Math.PI * clamp(camX, 0, 1));
      cam.style.transform = `translateX(${(-camX * 50).toFixed(3)}%)`;
      const sp = Math.abs(camV);
      void sp;
      if (dt > 0) dkZoom += (dkZoomT - dkZoom) * Math.min(1, dt * (dkZoomT < dkZoom ? 4 : 2.2));
      // leaned in on the stereo, the notes are pushed off the edge: they step back until the camera returns
      const leaning = dkZoom > 1.4; // only a deep lean pushes the notes away: at a gentle lean the sleeve stays in the shot
      if (leaning !== linerLean) { linerLean = leaning; liner.classList.toggle('leaning', leaning); }
      dk.style.scale = (dkZoom * (1 - 0.1 * dip)).toFixed(4);
      if (leanOff) {
        const k = dkZoomT > 1 || dkZoom > 1.01 ? clamp((dkZoom - 1) / 0.25, 0, 1) : 0;
        // slide toward the middle, but never so far that an edge of the room shows
        const sc = dkZoom * (1 - 0.1 * dip), Wd = leanBox[0], Hd = leanBox[1];
        const [ox, oy] = leanBox.slice(2);
        const tx = clamp(leanOff[0] * k, Wd - ox - (Wd - ox) * sc, ox * (sc - 1));
        const ty = clamp(leanOff[1] * k, Hd - oy - (Hd - oy) * sc, oy * (sc - 1));
        dk.style.translate = k ? `${tx.toFixed(1)}px ${ty.toFixed(1)}px` : '';
        if (!k && dkZoomT === 1) leanOff = null;
      }
      wkEl.style.scale = (1 - 0.1 * dip).toFixed(4);
    },
  };
}

function makeWalkman(wk, ctx, kit) {
  wk.classList.add('wk');
  useFonts('Gochi+Hand', 'Kalam:wght@700', 'Nanum+Pen+Script');
  el('div', 'bed', wk);
  const rig = el('div', 'rig', wk);
  const tilt = el('div', 'tilt', rig);
  // foam headphones: a thin sprung steel band, two little housings, orange foam
  const phones = svg('svg', { class: 'phones', viewBox: '0 0 260 200' }, rig);
  phones.innerHTML = `
    <defs>
      <radialGradient id="cs-foam" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffb866"/><stop offset=".55" stop-color="#f27d1f"/><stop offset="1" stop-color="#a94306"/></radialGradient>
      <pattern id="cs-pore" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="rgba(90,30,0,.35)"/></pattern>
      <linearGradient id="cs-steel" x1="0" x2="1"><stop offset="0" stop-color="#6b6e76"/><stop offset=".5" stop-color="#e3e5ea"/><stop offset="1" stop-color="#5d6068"/></linearGradient>
    </defs>
    <path d="M52 120 C 40 20, 220 20, 208 120" fill="none" stroke="#2a2b30" stroke-width="9" stroke-linecap="round"/>
    <path d="M52 120 C 40 20, 220 20, 208 120" fill="none" stroke="url(#cs-steel)" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="40" y="96" width="24" height="30" rx="6" fill="#222327"/><rect x="196" y="96" width="24" height="30" rx="6" fill="#222327"/>
    <g><circle cx="52" cy="146" r="44" fill="url(#cs-foam)"/><circle cx="52" cy="146" r="44" fill="url(#cs-pore)"/><circle cx="52" cy="146" r="14" fill="rgba(120,40,0,.25)"/></g>
    <g><circle cx="208" cy="146" r="44" fill="url(#cs-foam)"/><circle cx="208" cy="146" r="44" fill="url(#cs-pore)"/><circle cx="208" cy="146" r="14" fill="rgba(120,40,0,.25)"/></g>`;
  const cable = svg('svg', { class: 'cable', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, rig);
  const cord = svg('path', { fill: 'none', stroke: '#1b1b20', 'stroke-width': 0.7, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' }, cable);
  cord.style.strokeWidth = '3px';

  const body = el('div', 'body', tilt);
  const keys = el('div', 'keys', body);
  const key = {};
  [['rew', REW], ['play', PLAY], ['ff', FF], ['stop', STOP]].forEach(([k, d]) => {
    const b = el('div', 'key ' + k, keys);
    svg('path', { d }, svg('svg', { viewBox: '0 0 24 24' }, b));
    key[k] = b;
  });
  el('div', 'grip', body);
  const wheel = el('div', 'wheel', body);
  el('div', 'led', body);
  const trim = el('div', 'trim', body);
  trim.innerHTML = '<b>Stereo&nbsp;Walk</b><span>Auto&nbsp;Reverse <i>●</i> Metal</span>';

  const lid = el('div', 'lid', body);
  const tape = el('div', 'tape', lid);
  el('div', 'glass', lid);
  [[1.5, 3], [96, 3], [1.5, 91], [96, 91], [48.8, 86]].forEach(([x, y]) => Object.assign(el('div', 'screw', tape).style, { left: x + '%', top: y + '%' }));
  const label = el('div', 'label', tape);
  el('div', 'stripe', label);
  el('div', 'bands', label);
  const sideL = el('div', 'sideL', label, 'A');
  const meta = el('div', 'tmeta', label);
  el('div', 'nr', label, 'C-90 · TYPE II');
  const area = el('div', 'area', label);
  const pen = el('div', 'pen', label);
  const win = el('div', 'window', tape);
  const reelL = el('div', 'reel', win), reelR = el('div', 'reel', win);
  reelL.style.left = '22%'; reelR.style.left = '78%'; reelL.style.height = reelR.style.height = '90%';
  const hubs = [22, 78].map((x) => {
    const h = el('div', 'hub', win);
    h.style.left = x + '%';
    for (let i = 0; i < 6; i++) el('i', null, h).style.transform = `rotate(${i * 60}deg) translateY(-160%)`;
    return h;
  });
  el('div', 'run', win);
  const base = el('div', 'base', tape);
  [12, 30, 65, 83].forEach((x) => (el('i', null, base).style.left = x + '%'));
  const slack = svg('svg', { class: 'slack', viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, tape);
  const slackPath = svg('path', { d: 'M10 0 C 30 0, 70 0, 90 0', stroke: '#3a1f0c', 'stroke-width': 2.2, fill: 'none' }, slack);

  const card = el('div', 'jcard', wk);
  const spine = el('span', null, el('div', 'spine', card));
  const head = el('div', 'head', card, 'SIDE A');
  const jarea = el('div', 'jarea', card);
  const jpen = el('div', 'pen', card);
  const tl = el('ol', 'tl', card);
  let carded = false, pendingFlip = false, lastCard = null, trackN = 0;
  function addTrack(text) {
    trackN += 1;
    const li = el('li', null, tl);
    el('b', null, li, String(trackN).padStart(2, '0'));
    li.append(text);
    anim(li, [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
    while (tl.children.length > (tall ? 2 : 4)) tl.firstElementChild.remove();
  }
  function clearList() { tl.textContent = ''; trackN = 0; lastCard = null; }

  const seq = sequencer();
  let angle = 0, speed = 1, playing = false, current = null, songP = 0, kick = 0, side = 'A', flipping = null, lastChorus = false, labelIx = 0, tall = false;
  const anims = new Set();
  const track = (a) => { anims.add(a); a.finished.then(() => anims.delete(a), () => anims.delete(a)); if (!playing) a.pause(); return a; };
  const A = (e, f, o) => track(anim(e, f, o));

  function dress(i) {
    const L = LABELS[i % LABELS.length];
    label.style.setProperty('--paper', L.paper);
    label.style.setProperty('--stripe', L.stripe);
    label.style.setProperty('--band', L.band);
    wk.style.setProperty('--stripe', L.stripe);
    card.style.setProperty('--paper', L.paper);
  }
  dress(0);

  function size() {
    const W = wk.clientWidth, H = wk.clientHeight;
    tall = W < H * 1.05;
    wk.classList.toggle('carded', carded && !tall);
    wk.classList.toggle('tall', tall);
    // on a phone the player sits up top and the words go on the J-card from the case
    const pw = tall ? Math.min(W * 1.05, H * 0.4 * 1.42) : carded ? Math.min(W * 0.5, H * 0.6 * 1.42) : Math.min(W * 0.72, H * 0.68 * 1.42);
    wk.style.setProperty('--pw', Math.round(pw) + 'px');
    rig.style.top = tall ? '29%' : '52%';
    rig.style.left = tall ? '50%' : carded ? '71%' : '47%';
    const jh = card.clientHeight;
    card.style.setProperty('--jr', Math.round(jh * 0.16) + 'px');
    card.style.setProperty('--jt', Math.round(jh * 0.2) + 'px');
    tilt.style.setProperty('--rz', tall ? '-6deg' : '-3deg');
    // headphones lie off to one side, the cord running from the jack
    Object.assign(phones.style, tall ? { left: '58%', top: '-38%', rotate: '160deg' } : { left: '96%', top: '-22%', rotate: '28deg' });
    cord.setAttribute('d', tall ? 'M84 -1 C 88 -20, 96 -30, 86 -40' : 'M84 -1 C 88 -18, 100 -16, 106 -8 S 112 4, 114 6');
    const rh = label.clientHeight;
    label.style.setProperty('--ruled', Math.round(rh * 0.115) + 'px');
    label.style.setProperty('--rtop', Math.round(rh * 0.13) + 'px');
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(wk);

  function clearCurrent() {
    const c = current;
    current = null;
    if (!c) return;
    if (jarea.contains(c)) { out(c, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-10%)' }], 220); return; }
    const style = c.classList.contains('mtape') || c.classList.contains('sticker') ? 'peel' : pick(['cross', 'smudge', 'cross']);
    if (style === 'cross') {
      const sv = svg('svg', { viewBox: '0 0 100 30', preserveAspectRatio: 'none', style: 'position:absolute;inset:0;width:100%;height:100%' }, c);
      const d = Array.from({ length: 7 }, (_, i) => `${i ? 'L' : 'M'} ${5 + i * 15} ${i % 2 ? 22 : 8}`).join(' ');
      const p = svg('path', { d, stroke: getComputedStyle(c).color, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': 200, 'stroke-dashoffset': 200 }, sv);
      A(p, [{ strokeDashoffset: 200 }, { strokeDashoffset: 0 }], 320);
      kit.later(() => out(c, [{ opacity: 1 }, { opacity: 0 }], 260), 380);
    } else if (style === 'peel') {
      c.style.transformOrigin = '100% 0';
      out(c, [{ transform: c.style.transform }, { transform: c.style.transform + ' rotate(-14deg) translate(6%, -14%)', offset: 0.3 }, { transform: c.style.transform + ' rotate(-40deg) translate(30%, 90%)', opacity: 0 }], { duration: 650, easing: 'ease-in' });
    } else {
      out(c, [{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(6px)', transform: 'translateX(10%) scaleX(1.25)', opacity: 0 }], 420);
    }
  }

  // tape flips to the other side: lid pops, cassette lifts, turns over, drops in
  function flip() {
    if (flipping || matchMedia('(prefers-reduced-motion: reduce)').matches) { side = side === 'A' ? 'B' : 'A'; sideL.textContent = side; dress(side === 'A' ? 0 : 1 + (labelIx++ % 2)); return; }
    const opts = { duration: 1100, easing: 'cubic-bezier(.5,0,.3,1)' };
    A(lid, [{ transform: 'none' }, { transform: 'rotateX(-24deg)', offset: 0.25 }, { transform: 'rotateX(-24deg)', offset: 0.75 }, { transform: 'none' }], opts);
    flipping = A(tape, [
      { transform: 'none' },
      { transform: 'translateY(-6%) scale(1.04)', offset: 0.25 },
      { transform: 'translateY(-6%) scale(1.04) rotateY(90deg)', offset: 0.45 },
      { transform: 'translateY(-6%) scale(1.04) rotateY(0deg)', offset: 0.65 },
      { transform: 'none', offset: 0.85 }, { transform: 'translateY(1%)', offset: 0.92 }, { transform: 'none' },
    ], opts);
    kit.later(() => { side = side === 'A' ? 'B' : 'A'; sideL.textContent = side; dress(side === 'A' ? 0 : 1 + (labelIx++ % 2)); area.textContent = ''; current = null; clearList(); head.textContent = 'SIDE ' + side + (ctx.track ? ' · ' + ctx.track.name : ''); }, 500);
    flipping.finished.then(() => { flipping = null; }, () => { flipping = null; });
  }

  function press(k, ms = 160) {
    key[k].classList.add('down');
    if (k !== 'play') kit.later(() => key[k].classList.remove('down'), ms);
  }

  // the camera arrives at the bed: a new tape goes in, maybe with its J-card out
  function enter(first) {
    carded = chance(0.5);
    size();
    head.textContent = 'SIDE ' + side + (ctx.track ? ' · ' + ctx.track.name : '');
    pendingFlip = !first;
  }
  async function onLine(line, skip) {
    const alive = seq.next();
    clearCurrent();
    wk.querySelectorAll('.ffnote').forEach((f) => f.remove());
    key.ff.classList.remove('down');
    if (line.isGap) {
      speed = 5;
      key.ff.classList.add('down');
      const ff = el('div', 'ffnote', label, '>> FF');
      A(ff, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, iterations: 12, direction: 'alternate' });
      return;
    }
    speed = 1;
    const chorus = !!line.isChorus;
    if (pendingFlip || (chorus !== lastChorus && line.prevLine)) { pendingFlip = false; lastChorus = chorus; flip(); await kit.wait(650); if (!alive()) return; }
    if (skip) {
      // this one came in on the phone; it still goes down on the tracklist
      if (tall || carded) { if (lastCard) addTrack(lastCard); lastCard = line.text; }
      return;
    }
    lastChorus = chorus;
    // the camera drifts to a new angle on the player each line
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tilt.style.setProperty('--rz', (tall ? rand(-8, -2) : rand(-6, 2)).toFixed(1) + 'deg');
      rig.style.transition = 'scale 1.6s cubic-bezier(.22,1,.36,1), translate 1.6s cubic-bezier(.22,1,.36,1)';
      rig.style.scale = (chorus ? rand(1.04, 1.1) : rand(0.95, 1.03)).toFixed(3);
      rig.style.translate = `calc(-50% + ${rand(-3, 3).toFixed(1)}%) calc(-50% + ${rand(-2, 2).toFixed(1)}%)`;
    }
    const hand = chorus ? HANDS[0] : pick(HANDS);
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const ink = chorus ? '#c4262b' : pick(INKS);
    const rot = rand(-2.5, 1.5).toFixed(1) + 'deg';
    // where on the tape this line goes
    const spot = tall || carded ? 'card' : chorus || line.words.length > 9 ? 'label' : pick(['label', 'label', 'strip', ...(line.words.length <= 4 ? ['sticker'] : [])]); // the round sticker only takes a few words, so they stay big
    const lw = label.clientWidth, lh = label.clientHeight;
    const set = (e, fs) => { e.style.setProperty('--hand', hand.fam); e.style.setProperty('--hw', hand.w); e.style.setProperty('--lh', hand.lh); e.style.setProperty('--ink', ink); e.style.setProperty('--fs', fs + 'px'); };
    if (spot === 'card') {
      head.textContent = 'SIDE ' + side + (ctx.track ? ' · ' + ctx.track.name : '');
      if (lastCard) addTrack(lastCard);
      lastCard = line.text;
      jarea.style.top = (tl.offsetTop + tl.offsetHeight + 6) + 'px';
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: jarea.clientWidth * 0.95, maxHeight: jarea.clientHeight * 0.92, maxSize: jarea.clientHeight * 0.36 * (hand.big || 1) * (hand.small || 1), lineHeight: hand.lh });
      jarea.textContent = '';
      set(jarea, fs);
      jarea.style.setProperty('--rot', rot);
      const w = write(jarea, line.text, { cls: 'ink', duration: sungSpan(line), maxWidth: jarea.clientWidth * 0.97, pen: jpen, alive });
      current = w.el;
      jpen.style.opacity = 1;
      w.done.then(() => { if (alive()) jpen.style.opacity = 0; });
    } else if (spot === 'label') {
      const big = hand.big || 1, small = hand.small || 1;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: area.clientWidth * 0.95, maxHeight: area.clientHeight * 0.95, maxSize: area.clientHeight * 0.52 * big * small, lineHeight: hand.lh });
      set(area, fs);
      area.style.setProperty('--rot', rot);
      area.style.setProperty('--jy', pick(['flex-start', 'center', 'center', 'flex-end']));
      if (chance(0.3)) {
        // sometimes it's already there, coming up through the paper like a felt tip soaking in
        const ink = el('div', 'ink', area);
        line.text.split(/\s+/).forEach((w, i) => { const sp = el('span', null, ink, (i ? ' ' : '') + w); anim(sp, [{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 500, delay: i * 90, fill: 'backwards' }); });
        ink.style.display = 'block'; ink.style.paddingTop = '2%';
        current = ink;
      } else {
        const w = write(area, line.text, { cls: 'ink', duration: sungSpan(line), maxWidth: area.clientWidth * 0.97, pen, alive });
        current = w.el;
        pen.style.opacity = 1;
        w.done.then(() => { if (alive()) pen.style.opacity = 0; });
      }
    } else if (spot === 'strip') {
      const maxW = lw * 0.62;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: maxW, maxHeight: lh * 0.36, maxSize: lh * 0.2, lineHeight: hand.lh });
      const s = el('div', 'mtape', label, line.text);
      set(s, fs);
      s.style.maxWidth = maxW + 'px';
      const r = rand(-9, 9);
      Object.assign(s.style, { left: rand(14, 34) + '%', top: rand(12, 24) + '%', transform: `rotate(${r}deg)` });
      A(s, [{ opacity: 0, transform: `rotate(${r}deg) translateY(-30%) scale(1.15)` }, { opacity: 1, transform: `rotate(${r}deg)` }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      current = s;
    } else {
      const d = lh * 0.62;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: d * 0.72, maxHeight: d * 0.6, maxSize: d * 0.3, lineHeight: hand.lh });
      const s = el('div', 'sticker', label, line.text);
      set(s, fs);
      s.style.color = '#fff';
      s.style.width = s.style.height = d + 'px';
      const r = rand(-18, 18);
      Object.assign(s.style, { left: rand(55, 72) + '%', top: rand(6, 16) + '%', transform: `rotate(${r}deg)` });
      A(s, [{ opacity: 0, transform: `rotate(${r - 30}deg) scale(.3)` }, { opacity: 1, transform: `rotate(${r}deg)` }], { duration: 420, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      current = s;
    }
    if (chorus && chance(0.6)) {
      for (let i = 0; i < 2; i++) {
        const sv = svg('svg', { class: 'doodle', viewBox: '0 0 100 100' }, label);
        const p = svg('path', { d: pick(DOODLES), pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, sv);
        sv.style.setProperty('--d', lh * rand(0.1, 0.16) + 'px');
        Object.assign(sv.style, { left: rand(70, 92) + '%', top: rand(48, 62) + '%', rotate: rand(-25, 25) + 'deg' });
        A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 500, delay: 400 + i * 250, fill: 'both' });
        kit.later(() => out(sv, [{ opacity: 1 }, { opacity: 0 }], 400), Math.max(1500, line.duration));
      }
    }
  }

  return {
    meta: 'light',
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.55; },
    onTrack(t) { meta.textContent = `${t.name} · ${t.artists}`; spine.textContent = `${t.artists} · ${t.name}`; area.textContent = ''; current = null; clearList(); label.querySelectorAll('.mtape,.sticker').forEach((e) => e.remove()); },
    onLine,
    enter,
    onWord() {},
    onReset() { area.textContent = ''; jarea.textContent = ''; current = null; clearList(); label.querySelectorAll('.mtape,.sticker,.doodle').forEach((e) => e.remove()); },
    onPause(p) {
      playing = !p;
      wk.classList.toggle('paused', p);
      wk.classList.toggle('playing', !p);
      key.play.classList.toggle('down', !p);
      if (p) press('stop');
      for (const a of anims) p ? a.pause() : a.play();
      anim(slackPath, [{ d: slackPath.getAttribute('d') }, { d: p ? 'path("M10 0 C 20 70, 80 70, 90 0")' : 'path("M10 0 C 30 0, 70 0, 90 0")' }], { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      slackPath.setAttribute('d', p ? 'M10 0 C 20 70, 80 70, 90 0' : 'M10 0 C 30 0, 70 0, 90 0');
    },
    onTick({ dt, pos, beat }) {
      songP = ctx.track ? clamp(pos / ctx.track.durationMs, 0, 1) : 0;
      const rL = 34 + 56 * (1 - songP), rR = 34 + 56 * songP;
      reelL.style.scale = (rL / 90).toFixed(3); reelR.style.scale = (rR / 90).toFixed(3); // sized once at 90%, scaled: no layout per frame
      kick *= Math.pow(0.02, dt);
      if (playing) angle += dt * 200 * speed * (1 + kick * 0.9);
      hubs[0].style.transform = `rotate(${-angle * (60 / rL)}deg)`;
      hubs[1].style.transform = `rotate(${-angle * (60 / rR)}deg)`;
      wheel.style.setProperty('--vol', ((beat?.level || 0) * 10).toFixed(1) + 'px');
      if (playing && !flipping) body.style.translate = `0 ${(-kick * 0.35).toFixed(2)}%`;
    },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
