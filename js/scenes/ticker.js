// Breaking News: the song is the late bulletin, live from a studio. A
// curved anchor desk with the presenter in silhouette, a video wall behind
// (the album art and the artist's others, each screen its own grade), lights
// rigged overhead, the floor glossy. The director cuts between shots line
// by line: the wide, a close-up with the over-the-shoulder box, a
// full-screen graphic. Each line is the headline in a lower third, words
// lighting as they're sung; past lines join the crawl, with a market strip,
// the clock and the weather. Between studio shots the bulletin cuts away:
// a reporter live in the rain, a weather map whose towns are the words, a
// split-screen interview, tomorrow's front page spinning in, the website
// with a cursor clicking through to the story, and the posts reacting.
// The chorus fires the BREAKING NEWS sting; gaps go to the weather map.
import { el, css, anim, rand, randi, pick, chance, shuffle, sequencer, fontReady, clamp, lyric, useFonts, tornPath, cutPath, tape, heroRect, emerge } from './lib.js';
import { artCycler, artFrame } from './art.js';

const HEAD = "'Schibsted Grotesk', 'Inter Tight', sans-serif";
const STRAP = "'Oswald', 'Archivo Black', sans-serif";
const TAGS = ['DEVELOPING', 'LIVE', 'NOW', 'UPDATE', 'EXCLUSIVE', 'ON THE GROUND'];
const SUBS = ['Sources close to the band', 'Live from the corner kopitiam', 'Witnesses describe the scene', 'More to follow', 'Our reporter is on the way', 'Officials decline to comment', 'Fans gather outside', 'Story still developing'];
const STOCKS = [['KOPI', 2.4], ['TEH', -0.8], ['MILO', 1.1], ['KAYA', 0.6], ['ROTI', -1.9], ['SAMBAL', 3.2], ['BEATS', 4.7], ['FEELS', -2.6]];
const SHOTS = ['wide', 'close', 'wide', 'graphic', 'close'];
const SERIF = "'Playfair Display', Georgia, serif";
const BLACK = "'UnifrakturMaguntia', 'Playfair Display', serif";
const COND = "'IBM Plex Sans Condensed', 'Oswald', sans-serif";
const STYLES = ['', 's-slant', 's-glass', 's-tab', 's-serif', 's-cut', 's-tape', 's-cut'];
const SLIPS = ['#f6f1e6', '#ffcf2e', '#14a3a0', '#ff2e88', '#ffffff', '#e0242e', '#1d4fd8'];
const SEGS = ['field', 'wxmap', 'split', 'paper', 'web', 'social', 'archive', 'stadium'];
const REACTS = ['not me crying on the bus', 'this line 😭😭😭', 'who hurt her', 'replaying this all night', 'the way i screamed', 'i am not ok', 'why is this so real', '3am and here i am again', 'literally me', 'ok but the bridge??', 'need a minute', 'sending this to my ex', 'chills. actual chills'];
const HANDLES = [['kopi_kid', '#e0242e'], ['mei.writes', '#1d4fd8'], ['aunty_lin', '#2e9d5b'], ['nightowl', '#8c3fb0'], ['juniper', '#f08a24'], ['teh_tarik', '#0f8f96'], ['lou', '#c2125f']];
const NAV = ['Home', 'World', 'Music', 'Feels', 'Weather', 'Opinion'];
const CURSOR = '<svg viewBox="0 0 24 24"><path d="M4 2l15 11.5-6.4.9 3.9 7.4-2.9 1.5-3.9-7.5L4 20.5z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>';

css('ticker', `
.sc-ticker { background: #050913; overflow: hidden; font-family: ${HEAD}; }
.sc-ticker .cam { position: absolute; inset: 0; overflow: hidden; }
.sc-ticker .set { position: absolute; inset: 0; transform-origin: 50% 50%; will-change: transform; }
.sc-ticker .studio { position: absolute; inset: 0; background: radial-gradient(ellipse 80% 60% at 50% 30%, #12305e, #071226 60%, #040810); }
.sc-ticker .studio::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(120,170,255,.05) 0 1px, transparent 1px 7%); -webkit-mask: linear-gradient(transparent, #000 30%, transparent 70%); mask: linear-gradient(transparent, #000 30%, transparent 70%); }
.sc-ticker .rig { position: absolute; left: 0; right: 0; top: 0; height: 6%; background: linear-gradient(#0b0f18, #151b28); box-shadow: 0 .6vmin 1.4vmin rgba(0,0,0,.6); }
.sc-ticker .spot { position: absolute; top: 4%; width: 3vmin; height: 2vmin; border-radius: 0 0 40% 40%; background: #1c2333; }
.sc-ticker .spot::after { content: ''; position: absolute; left: 50%; top: 100%; width: 34vmin; height: 70vh; translate: -50% 0; background: linear-gradient(rgba(170,205,255,.13), transparent 80%); clip-path: polygon(46% 0, 54% 0, 100% 100%, 0 100%); mix-blend-mode: screen; pointer-events: none; }
.sc-ticker .wall { position: absolute; left: 8%; right: 8%; top: 10%; height: 42%; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: .5vmin; padding: .5vmin; background: #02040a; z-index: 0;
  box-shadow: 0 0 0 .4vmin #1a2234, 0 2vmin 6vmin rgba(0,0,0,.6), 0 0 12vmin rgba(60,120,255,.18); }
.sc-ticker .tv { position: relative; isolation: isolate; overflow: hidden; background: #0d1a33; }
.sc-ticker .tv.big { grid-column: 2 / 4; grid-row: 1 / 3; }
.sc-ticker .tv::after { content: ''; position: absolute; inset: 0; z-index: 3; background: repeating-linear-gradient(rgba(0,0,0,.1) 0 1px, transparent 1px 3px), linear-gradient(120deg, rgba(255,255,255,.08), transparent 40%); pointer-events: none; }
.sc-ticker .tv .logo { position: absolute; inset: 0; z-index: 2; display: grid; place-items: center; font: 700 3vmin ${STRAP}; color: rgba(255,255,255,.85); letter-spacing: .1em; background: linear-gradient(135deg, #b0141d, #6b0a10); }
.sc-ticker .floor { position: absolute; left: -10%; right: -10%; bottom: 0; height: 36%; background: linear-gradient(#0a1120, #03060c); }
.sc-ticker .floor::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse 50% 40% at 50% 0, rgba(80,140,255,.22), transparent 70%); }
.sc-ticker .desk { position: absolute; z-index: 2; left: 48%; right: 4%; bottom: 20%; height: 20%; }
.sc-ticker .desk .top { position: absolute; left: -4%; right: -4%; top: 0; height: 22%; border-radius: 50%; background: linear-gradient(#dfe6f2, #9aa7bd); box-shadow: 0 .6vmin 1.2vmin rgba(0,0,0,.4); }
.sc-ticker .desk .front { position: absolute; left: 0; right: 0; top: 11%; bottom: 0; border-radius: 0 0 50% 50% / 0 0 30% 30%; background: linear-gradient(90deg, #0b1630, #1d3566 50%, #0b1630); box-shadow: inset 0 0 0 .3vmin rgba(150,190,255,.25); overflow: hidden; }
.sc-ticker .desk .front::before { content: ''; position: absolute; left: 0; right: 0; top: 34%; height: 9%; background: linear-gradient(90deg, transparent, #d6202a 20%, #ff4a4a 50%, #d6202a 80%, transparent); box-shadow: 0 0 2vmin #d6202a; }
.sc-ticker .desk .front b { position: absolute; left: 50%; top: 55%; translate: -50% 0; font: 700 3.6vmin ${STRAP}; color: #e8eef9; letter-spacing: .14em; white-space: nowrap; }
.sc-ticker .anchor { position: absolute; z-index: 1; left: 72%; bottom: 35%; width: 15%; height: 30%; translate: -50% 0; }
.sc-ticker .ots { position: absolute; z-index: 3; isolation: isolate; left: 6%; top: 12%; width: 34%; aspect-ratio: 16 / 10; overflow: hidden; opacity: 0; transition: opacity .2s; box-shadow: 0 0 0 .3vmin #fff, 0 1.4vmin 3vmin rgba(0,0,0,.5); background: #0d1a33; }
.sc-ticker .ots .cap { position: absolute; left: 0; bottom: 0; z-index: 3; padding: .3em .7em; background: #d6202a; color: #fff; font: 700 clamp(12px, 2.4vmin, 24px) ${STRAP}; letter-spacing: .06em; }
.sc-ticker .full { position: absolute; z-index: 4; isolation: isolate; inset: 0; opacity: 0; overflow: hidden; background: #071226; }
.sc-ticker .full .pic { position: absolute; inset: 0; overflow: hidden; }
.sc-ticker .full::after { content: ''; position: absolute; inset: 0; z-index: 2; background: linear-gradient(90deg, rgba(5,12,28,.85), rgba(5,12,28,.1) 60%), repeating-linear-gradient(rgba(0,0,0,.12) 0 1px, transparent 1px 3px); }
.sc-ticker .full .big { position: absolute; left: 5%; top: 14%; z-index: 3; max-width: 50%; font: 700 clamp(28px, 8vmin, 96px) / .95 ${STRAP}; color: #fff; text-transform: uppercase; letter-spacing: .01em; }
.sc-ticker .full .big small { display: block; margin-bottom: .3em; font-size: .28em; color: #ffcf2e; letter-spacing: .14em; }
.sc-ticker .cam.close .ots { opacity: 1; }
.sc-ticker .cam.graphic .full { opacity: 1; }
.sc-ticker .bug { position: absolute; left: 4%; top: 5%; z-index: 6; display: flex; gap: .4em; align-items: stretch; font: 700 clamp(12px, 2vmin, 20px) ${STRAP}; color: #fff; letter-spacing: .08em; }
.sc-ticker .bug .live { background: #d6202a; padding: .25em .6em; display: flex; align-items: center; gap: .45em; }
.sc-ticker .bug .live i { width: .55em; height: .55em; border-radius: 50%; background: #fff; }
.sc-ticker .bug .chan { background: rgba(4,10,24,.75); padding: .25em .6em; font-family: ${HEAD}; letter-spacing: 0; max-width: 42vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-ticker .logo-bug { position: absolute; right: 4%; top: 5%; z-index: 6; display: grid; place-items: center; width: clamp(40px, 7vmin, 76px); aspect-ratio: 1; background: linear-gradient(135deg, #e0242e, #8e0c13); color: #fff; font: 700 clamp(14px, 2.6vmin, 28px) ${STRAP}; letter-spacing: .02em; box-shadow: 0 .4vmin 1vmin rgba(0,0,0,.4); opacity: .92; }
.sc-ticker .third { position: absolute; left: 4%; right: 4%; bottom: 15%; z-index: 6; }
.sc-ticker .third.left { right: 40%; }
.sc-ticker .third.up { bottom: auto; top: 40%; right: 30%; }
.sc-ticker .third.up .head { transform: skewX(-6deg); }
.sc-ticker .head.navy { background: linear-gradient(#10244a, #0b1a38); color: #fff; }
.sc-ticker .head.gold { background: linear-gradient(#ffd23f, #f4c400); color: #0b1220; }
.sc-ticker .head.red { background: linear-gradient(#e0242e, #b0141d); color: #fff; }
.sc-ticker .tagrow { display: flex; align-items: stretch; }
.sc-ticker .tag { display: inline-block; padding: .3em .8em; background: #d6202a; color: #fff; font: 700 clamp(13px, 2.4vmin, 24px) ${STRAP}; letter-spacing: .1em; }
.sc-ticker .tag.blue { background: #1d4fd8; }
.sc-ticker .loc { display: inline-block; padding: .3em .8em; background: #0b1220; color: #fff; font: 500 clamp(12px, 2vmin, 20px) ${STRAP}; letter-spacing: .08em; }
.sc-ticker .lw.hero:not(.wait) { font-weight: inherit; }
.sc-ticker .head { position: relative; height: var(--hh, 18vh); padding: .3em .6em; background: linear-gradient(#ffffff, #e6ebf3); color: #0b1220; --ljust: flex-start; --lalign: left; --ghost: .28; letter-spacing: -.01em; box-shadow: 0 1.2vmin 3vmin rgba(0,0,0,.45); }
.sc-ticker .head::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: .5vmin; background: #d6202a; display: none; }
.sc-ticker .sub { display: flex; gap: 1em; align-items: center; padding: .4em .8em; background: #0b1220; color: #cfd8e6; font: 500 clamp(12px, 1.9vmin, 18px) ${HEAD}; }
.sc-ticker .sub b { color: #ffcf2e; font-weight: 700; }
.sc-ticker .strip { position: absolute; left: 0; right: 0; bottom: calc(4% + max(7%, 34px)); height: 4.4%; min-height: 22px; z-index: 6; display: flex; align-items: center; background: rgba(4,10,24,.88); color: #dbe4f2; font: 500 clamp(11px, 1.8vmin, 18px) ${STRAP}; letter-spacing: .04em; overflow: hidden; }
.sc-ticker .strip .clock, .sc-ticker .strip .wx { flex: none; padding: 0 1em; height: 100%; display: flex; align-items: center; gap: .5em; background: #1d4fd8; color: #fff; z-index: 1; }
.sc-ticker .strip .wx { background: #0d1a33; }
.sc-ticker .strip .wx svg { width: 1.2em; height: 1.2em; fill: none; stroke: #ffcf2e; stroke-width: 2; }
.sc-ticker .strip .mk { flex: 1; white-space: nowrap; overflow: hidden; }
.sc-ticker .strip .mk span { display: inline-block; margin-right: 2em; }
.sc-ticker .strip .mk .up { color: #5bd58a; } .sc-ticker .strip .mk .dn { color: #ff6b6b; }
.sc-ticker .crawl { position: absolute; left: 0; right: 0; bottom: 4%; height: 7%; min-height: 34px; z-index: 6; background: #f4c400; color: #0b1220; display: flex; align-items: center; overflow: hidden; }
.sc-ticker .crawl .lab { flex: none; height: 100%; display: grid; place-items: center; padding: 0 1em; background: #0b1220; color: #f4c400; font: 700 clamp(13px, 2.2vmin, 22px) ${STRAP}; letter-spacing: .08em; z-index: 1; }
.sc-ticker .crawl .belt { white-space: nowrap; font: 700 clamp(14px, 2.6vmin, 26px) ${HEAD}; padding-left: 1.2em; }
.sc-ticker .crawl .belt span::after { content: ''; display: inline-block; width: .45em; height: .45em; margin: 0 1.2em; background: #d6202a; rotate: 45deg; vertical-align: middle; }
.sc-ticker .sting { position: absolute; inset: 0; z-index: 8; overflow: hidden; pointer-events: none; }
.sc-ticker .sting .sw { position: absolute; left: -20%; right: -20%; height: 34%; top: 33%; background: linear-gradient(90deg, #8e0c13, #e0242e 40%, #ff5a5a 50%, #e0242e 60%, #8e0c13); transform: skewY(-6deg); box-shadow: 0 0 6vmin rgba(224,36,46,.6); }
.sc-ticker .sting .sw.w2 { top: 29%; height: 3%; background: #fff; box-shadow: none; }
.sc-ticker .sting .sw.w3 { top: 68%; height: 2%; background: #ffcf2e; box-shadow: none; }
.sc-ticker .sting .ring { position: absolute; left: 50%; top: 50%; width: 60vmin; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; border: .6vmin solid rgba(255,255,255,.7);
  background: repeating-linear-gradient(90deg, transparent 0 16%, rgba(255,255,255,.25) 16% 17%), repeating-linear-gradient(transparent 0 16%, rgba(255,255,255,.25) 16% 17%); }
.sc-ticker .sting .word { position: absolute; left: 0; right: 0; top: 50%; translate: 0 -50%; text-align: center; color: #fff; font: 700 clamp(40px, 13vmin, 160px) / 1 ${STRAP}; letter-spacing: .04em; text-shadow: 0 .6vmin 2vmin rgba(0,0,0,.4); transform: skewY(-6deg); white-space: nowrap; }
.sc-ticker .map { position: absolute; inset: 0; z-index: 5; background: radial-gradient(ellipse at 50% 40%, #1d4f8a, #0a2246 70%); overflow: hidden; }
.sc-ticker .map svg.land { position: absolute; left: 10%; top: 10%; width: 80%; height: 66%; }
.sc-ticker .map svg.land path { fill: #3f8a52; stroke: #a8d8a0; stroke-width: 1.5; }
.sc-ticker .map .cloud { position: absolute; width: 30vmin; height: 14vmin; border-radius: 50%; background: radial-gradient(ellipse, rgba(255,255,255,.6), transparent 70%); filter: blur(4px); }
.sc-ticker .map .temp { position: absolute; padding: .2em .5em; border-radius: .25em; background: #fff; color: #0b1220; font: 700 clamp(18px, 4.4vmin, 48px) ${STRAP}; box-shadow: 0 .4vmin 1vmin rgba(0,0,0,.4); }
.sc-ticker .map .temp small { display: block; font: 600 .38em ${HEAD}; color: #3a4a66; }
.sc-ticker .map .ttl { position: absolute; left: 5%; top: 13%; color: #fff; font: 700 clamp(22px, 5vmin, 54px) ${STRAP}; letter-spacing: .04em; }
.sc-ticker.tall .wall { left: -10%; right: -10%; top: 14%; height: 34%; }
.sc-ticker.tall .desk { left: 2%; right: 2%; bottom: 34%; }
.sc-ticker.tall .anchor { left: 64%; width: 30%; bottom: 48%; }
.sc-ticker.tall .ots { left: 3%; width: 38%; top: 13%; }
.sc-ticker.tall .third, .sc-ticker.tall .third.left { left: 3%; right: 3%; }
.sc-ticker.tall .full .big { max-width: 90%; top: 16%; }
.sc-ticker.tall .strip .wx { display: none; }
`);

css('ticker-seg', `
.sc-ticker .seg { position: absolute; inset: 0; z-index: 5; overflow: hidden; }
.sc-ticker .third.s-slant .head { background: #0b0b0b; color: #ffcf2e; transform: skewX(-8deg); --hero: #fff !important; }
.sc-ticker .third.s-slant .tag { background: #ffcf2e; color: #0b0b0b; transform: skewX(-8deg); }
.sc-ticker .third.s-glass .head { background: #0e1d3d var(--gr); background-blend-mode: multiply; color: #fff; border-left: .7vmin solid #d6202a; --hero: #ffcf2e !important; }
.sc-ticker .third.s-glass .tag { background: rgba(255,255,255,.9); color: #b0141d; }
.sc-ticker .third.s-tab .tagrow .tag { font-size: clamp(16px, 3.4vmin, 34px); padding: .2em .9em; }
.sc-ticker .third.s-tab .head { border-top: .8vmin solid #d6202a; background: #fff; }
.sc-ticker .third.s-serif .head { background: #f6f1e6; color: #1a1712; border-bottom: .4vmin solid #1a1712; --hero: #b0141d !important; }
.sc-ticker .third.s-serif .tag { background: #1a1712; }
.sc-ticker .third.quote .head::after { content: '”'; position: absolute; right: .2em; top: -.25em; font: 900 2.4em/1 ${SERIF}; opacity: .18; }
.sc-ticker .name { display: inline-block; padding: .3em .8em; background: #fff; color: #0b1220; font: 700 clamp(12px, 2.1vmin, 21px) ${COND}; letter-spacing: .04em; text-transform: uppercase; }

/* the reporter, live in the rain */
.sc-ticker .field { background: linear-gradient(#0a0f1c, #1a2238 55%, #0b0d14 56%, #06070b); }
.sc-ticker .field .inner { position: absolute; inset: -4%; will-change: transform; }
.sc-ticker .field .bld { position: absolute; bottom: 44%; background: #0d1222; box-shadow: inset 0 0 0 1px rgba(255,255,255,.03); }
.sc-ticker .field .bld::after { content: ''; position: absolute; inset: 8% 10%; background: radial-gradient(circle, rgba(255,205,130,.55) 30%, transparent 36%) 0 0 / 18% 9%; opacity: .55; }
.sc-ticker .field .lamp { position: absolute; bottom: 44%; width: .6vmin; height: 34%; background: #222838; }
.sc-ticker .field .lamp::before { content: ''; position: absolute; left: -2.5vmin; top: -1vmin; width: 6vmin; height: 6vmin; border-radius: 50%; background: radial-gradient(circle, rgba(255,214,150,.95), rgba(255,180,90,.25) 40%, transparent 70%); }
.sc-ticker .field .glow { position: absolute; left: 0; right: 0; bottom: 0; height: 44%; background: linear-gradient(rgba(255,190,110,.18), transparent 60%); }
.sc-ticker .field .car { position: absolute; bottom: 40%; width: 18%; height: 7%; border-radius: 40% 40% 10% 10%; background: #10141f; }
.sc-ticker .field .car i { position: absolute; bottom: 20%; width: 14%; height: 24%; border-radius: 50%; background: #ff3b30; box-shadow: 0 0 2vmin #ff3b30; }
.sc-ticker .field .rain { position: absolute; inset: -20%; background: repeating-linear-gradient(105deg, transparent 0 9px, rgba(190,210,255,.18) 9px 10px, transparent 10px 23px); will-change: transform; }
.sc-ticker .field .rain.r2 { opacity: .5; background-size: 140% 140%; }
.sc-ticker .field .rep { position: absolute; left: 62%; bottom: 17%; width: 22%; height: 52%; translate: -50% 0; }
.sc-ticker .field .rep .coat { position: absolute; left: 10%; right: 10%; bottom: 0; height: 66%; border-radius: 42% 42% 0 0 / 30% 30% 0 0; background: linear-gradient(#3b2a1c, #1d150e); box-shadow: inset .8vmin .8vmin 1.6vmin rgba(255,200,140,.18); }
.sc-ticker .field .rep .hd { position: absolute; left: 36%; right: 36%; top: 12%; height: 22%; border-radius: 46%; background: radial-gradient(ellipse at 40% 35%, #4a3528, #1e1510 70%); }
.sc-ticker .field .rep .umb { position: absolute; left: -12%; right: -12%; top: 0; height: 18%; border-radius: 50% 50% 0 0 / 100% 100% 0 0; background: linear-gradient(#1b1d24, #0c0d11); box-shadow: inset 0 -.4vmin 0 #2b2e38; }
.sc-ticker .field .rep .mic { position: absolute; left: 28%; top: 36%; width: 3%; height: 16%; background: #111; rotate: -24deg; }
.sc-ticker .field .rep .flag { position: absolute; left: 14%; top: 31%; width: 15%; aspect-ratio: 1; display: grid; place-items: center; background: #d6202a; color: #fff; font: 700 clamp(8px, 1.6vmin, 16px) ${STRAP}; rotate: -24deg; box-shadow: 0 .3vmin .6vmin rgba(0,0,0,.5); }
.sc-ticker .field .stamp, .sc-ticker .archive .stamp, .sc-ticker .stadium .stamp { position: absolute; z-index: 3; left: 4%; top: 13%; padding: .2em .6em; background: rgba(0,0,0,.55); color: #fff; font: 500 clamp(11px, 1.8vmin, 18px) ${COND}; letter-spacing: .08em; }
.sc-ticker.tall .field .rep { left: 50%; width: 46%; height: 40%; bottom: 30%; }

/* weather map: the towns are the words */
.sc-ticker .wxmap { background: radial-gradient(ellipse at 40% 30%, #2167a8, #0b2a52 70%); }
.sc-ticker .wxmap svg.land { position: absolute; left: 4%; top: 12%; width: 92%; height: 66%; }
.sc-ticker .wxmap svg.land path { stroke: #c4ecb8; stroke-width: 1.4; }
.sc-ticker .wxmap .front { position: absolute; height: .5vmin; background: repeating-linear-gradient(90deg, #3a8cff 0 8%, #e0242e 8% 16%); transform-origin: 0 50%; }
.sc-ticker .wxmap .ttl { position: absolute; left: 4%; top: 12%; display: flex; gap: .5em; align-items: center; color: #fff; font: 700 clamp(16px, 3.4vmin, 36px) ${STRAP}; letter-spacing: .05em; }
.sc-ticker .wxmap .ttl i { font-style: normal; background: #ffcf2e; color: #0b1220; padding: 0 .4em; }
.sc-ticker .wxmap .pin { position: absolute; z-index: 2; translate: -50% -100%; display: flex; flex-direction: column; align-items: center; transition: opacity .3s, transform .35s cubic-bezier(.2,.9,.3,1.3); opacity: .35; transform: scale(.85); }
.sc-ticker .wxmap .pin.on { opacity: 1; transform: scale(1); }
.sc-ticker .wxmap .pin .lab { padding: .15em .45em; background: #fff; color: #0b1220; border-radius: .2em; white-space: nowrap; box-shadow: 0 .4vmin 1vmin rgba(0,0,0,.4); font: 700 var(--ps, 26px) / 1.05 ${STRAP}; }
.sc-ticker .wxmap .pin.hero .lab { background: #ffcf2e; }
.sc-ticker .wxmap .pin .deg { margin-top: .2em; font: 700 calc(var(--ps, 26px) * .62) ${COND}; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.6); }
.sc-ticker .wxmap .pin::after { content: ''; width: .9vmin; height: .9vmin; margin-top: .2em; border-radius: 50%; background: #fff; box-shadow: 0 0 0 .3vmin rgba(255,255,255,.35); }
.sc-ticker .wxmap .icon { position: absolute; font-size: 6vmin; filter: drop-shadow(0 .4vmin .6vmin rgba(0,0,0,.4)); }

/* split screen interview */
.sc-ticker .split { background: #061020; display: grid; grid-template-columns: 1fr 1fr; gap: .8vmin; padding: 12% 4% 30%; }
.sc-ticker.tall .split { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; padding: 15% 4% 50%; }
.sc-ticker .split .pane { position: relative; overflow: hidden; background: radial-gradient(ellipse at 50% 30%, #1a3a70, #081430); box-shadow: 0 0 0 .3vmin rgba(255,255,255,.6); }
.sc-ticker .split .pane .pic { position: absolute; inset: 0; }
.sc-ticker .split .mwall { position: absolute; inset: 8% 6% 30%; display: grid; grid-template-columns: repeat(3, 1fr); gap: .5vmin; filter: blur(.35vmin) saturate(.75) brightness(.8); }
.sc-ticker .split .mwall .mon { position: relative; overflow: hidden; background: #05070c; box-shadow: 0 0 0 .3vmin #05070c, 0 0 2.4vmin rgba(110,150,255,.25); }
.sc-ticker .split .mdesk { position: absolute; left: -4%; right: -4%; bottom: 0; height: 32%; background: linear-gradient(180deg, rgba(255,255,255,.22) 0, rgba(255,255,255,0) 1.5%, #1c2433 2%, #0c1019 60%, #07090e); box-shadow: 0 -1.4vmin 2.4vmin rgba(0,0,0,.55); }
.sc-ticker .split .mdesk::after { content: ''; position: absolute; left: 20%; right: 20%; top: 2%; height: 30%; background: radial-gradient(50% 100% at 50% 0, rgba(140,180,255,.22), transparent); }
.sc-ticker .split .pane .who { position: absolute; left: 0; bottom: 0; z-index: 3; padding: .25em .7em; background: #d6202a; color: #fff; font: 700 clamp(11px, 2vmin, 20px) ${COND}; letter-spacing: .05em; text-transform: uppercase; max-width: 90%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-ticker .split .pane .who.sat { background: #1d4fd8; }
.sc-ticker .split .pane.talk { box-shadow: 0 0 0 .5vmin #ffcf2e; }
.sc-ticker .split .mini { position: absolute; left: 50%; bottom: 0; width: 46%; height: 70%; translate: -50% 0; }
.sc-ticker .split .mini::before { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 58%; border-radius: 45% 45% 0 0 / 60% 60% 0 0; background: linear-gradient(#141c2c, #0a0f19); }
.sc-ticker .split .mini::after { content: ''; position: absolute; left: 31%; right: 31%; top: 6%; height: 38%; border-radius: 46%; background: radial-gradient(ellipse at 40% 35%, #3a2c26, #1a1310 70%); }
.sc-ticker .split .delay { position: absolute; right: 3%; top: 4%; z-index: 3; color: #fff; font: 500 clamp(10px, 1.6vmin, 15px) ${COND}; background: rgba(0,0,0,.5); padding: .1em .5em; letter-spacing: .1em; }

/* tomorrow's front page */
.sc-ticker .paper { background: radial-gradient(ellipse at 50% 40%, #3a2a1e, #120b07 75%); }
.sc-ticker .paper .sheet { position: absolute; left: 50%; top: 8%; width: min(64%, 92vh); height: 72%; translate: -50% 0; padding: 2.2% 2.6%; display: flex; flex-direction: column; gap: .6vmin;
  background: linear-gradient(#f2ecdc, #e5dcc4); color: #1a1712; box-shadow: 0 3vmin 6vmin rgba(0,0,0,.6), inset 0 0 6vmin rgba(120,90,40,.15); }
.sc-ticker.tall .paper .sheet { width: 88%; top: 12%; height: 62%; }
.sc-ticker .paper .mast { text-align: center; font: 400 clamp(22px, 6.4vmin, 74px) / 1 ${BLACK}; border-bottom: .35vmin double #1a1712; padding-bottom: .1em; }
.sc-ticker .paper .dl { display: flex; justify-content: space-between; font: 600 clamp(8px, 1.4vmin, 14px) ${COND}; letter-spacing: .12em; text-transform: uppercase; border-bottom: 1px solid #1a1712; padding-bottom: .3em; }
.sc-ticker .paper .kick { font: 700 clamp(9px, 1.7vmin, 16px) ${COND}; letter-spacing: .2em; color: #b0141d; text-transform: uppercase; }
.sc-ticker .paper .hl { position: relative; flex: 0 0 34%; --ghost: .25; }
.sc-ticker .paper .body { flex: 1; display: grid; grid-template-columns: 1.1fr 1fr 1fr; gap: 1.6vmin; min-height: 0; }
.sc-ticker.tall .paper .body { grid-template-columns: 1.3fr 1fr; }
.sc-ticker.tall .paper .body .col:last-child { display: none; }
.sc-ticker .paper .ph { position: relative; overflow: hidden; background: #888; filter: grayscale(1) contrast(1.2); }
.sc-ticker .paper .ph .pic { position: absolute; inset: 0; }
.sc-ticker .paper .col { position: relative; z-index: 1; overflow: hidden; padding-top: .3em; color: #2a251d; font: 400 clamp(6px, 1.12vmin, 11px) / 1.32 ${SERIF}; text-align: justify; hyphens: auto; -webkit-mask: linear-gradient(#000 82%, transparent); mask: linear-gradient(#000 82%, transparent); }
.sc-ticker .paper .col b { display: block; font: 900 clamp(9px, 1.7vmin, 16px) / 1.05 ${SERIF}; color: #16130e; margin-bottom: .25em; text-align: left; }
.sc-ticker .paper .col i { display: block; font: 600 clamp(6px, 1vmin, 10px) ${COND}; letter-spacing: .1em; text-transform: uppercase; color: #6b6253; margin-bottom: .45em; font-style: normal; }
.sc-ticker .paper .col p { margin: 0 0 .5em; text-indent: 1em; }

/* the website */
.sc-ticker .web { background: linear-gradient(#0d1424, #05080f); }
.sc-ticker .web .win { position: absolute; left: 7%; right: 7%; top: 11%; bottom: 24%; border-radius: 1vmin; overflow: hidden; background: #fff; box-shadow: 0 3vmin 6vmin rgba(0,0,0,.6); display: flex; flex-direction: column; }
.sc-ticker.tall .web .win { left: 8%; right: 8%; top: 12%; bottom: 26%; border-radius: 3vmin; }
.sc-ticker .web .bar { flex: none; display: flex; align-items: center; gap: .6em; padding: .5em .8em; background: #e9ecf1; font: 500 clamp(10px, 1.6vmin, 15px) ${HEAD}; color: #556; }
.sc-ticker .web .bar i { width: .8em; height: .8em; border-radius: 50%; background: #ff5f57; } .sc-ticker .web .bar i:nth-child(2) { background: #febc2e; } .sc-ticker .web .bar i:nth-child(3) { background: #28c840; }
.sc-ticker .web .bar span { flex: 1; padding: .25em .8em; border-radius: 99px; background: #fff; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.sc-ticker.tall .web .bar i { display: none; }
.sc-ticker .web .site { position: relative; flex: 1; overflow: hidden; }
.sc-ticker .web .page { position: absolute; inset: 0; z-index: 1; padding: 2% 3%; display: flex; flex-direction: column; gap: 1.2vmin; background: #fff; color: #10141c; }
.sc-ticker .web .top { display: flex; align-items: center; gap: 1.4em; border-bottom: .5vmin solid #d6202a; padding-bottom: .5em; font: 600 clamp(10px, 1.7vmin, 16px) ${HEAD}; color: #333; }
.sc-ticker .web .top b { font: 700 clamp(16px, 3vmin, 30px) ${STRAP}; color: #d6202a; letter-spacing: .02em; margin-right: auto; }
.sc-ticker.tall .web .top span { display: none; }
.sc-ticker .web .grid { flex: 1; display: grid; grid-template-columns: 1.6fr 1fr; grid-template-rows: 1fr 1fr; gap: 1.2vmin; min-height: 0; }
.sc-ticker.tall .web .grid { grid-template-columns: 1fr; grid-template-rows: 2fr 1fr; }
.sc-ticker.tall .web .grid .card:nth-child(3) { display: none; }
.sc-ticker .web .card { position: relative; overflow: hidden; border-radius: .6vmin; background: #f1f3f6; display: flex; flex-direction: column; justify-content: flex-end; padding: 3%; font: 700 clamp(11px, 2vmin, 20px) / 1.15 ${HEAD}; }
.sc-ticker .web .card.lead { grid-row: 1 / 3; color: #fff; font-size: clamp(14px, 3.2vmin, 34px); }
.sc-ticker.tall .web .card.lead { grid-row: auto; }
.sc-ticker .web .card.lead .pic { position: absolute; inset: 0; }
.sc-ticker .web .card.lead::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 30%, rgba(0,0,0,.8)); }
.sc-ticker .web .card.lead span { position: relative; z-index: 2; }
.sc-ticker .web .card small { display: block; margin-bottom: .3em; font: 700 .6em ${COND}; letter-spacing: .12em; color: #d6202a; text-transform: uppercase; position: relative; z-index: 2; }
.sc-ticker .web .card.hover { outline: .5vmin solid #ffcf2e; }
.sc-ticker .web .art { transform: translateX(100%); }
.sc-ticker .web .crumb { font: 600 clamp(10px, 1.6vmin, 15px) ${COND}; letter-spacing: .1em; color: #d6202a; text-transform: uppercase; }
.sc-ticker .web .ahl { position: relative; flex: 0 0 30%; --ghost: .22; --hero: #d6202a; --hero-scale: 1; }
.sc-ticker .web .by { display: flex; align-items: center; gap: .8em; font: 500 clamp(10px, 1.6vmin, 15px) ${HEAD}; color: #667; }
.sc-ticker .web .by i { width: 2.2em; height: 2.2em; border-radius: 50%; background: #c9d0db; }
.sc-ticker .web .acts { margin-left: auto; display: flex; gap: .6em; }
.sc-ticker .web .acts b { display: grid; place-items: center; width: 2.3em; height: 2.3em; border-radius: 50%; background: #eef1f5; color: #445; font: 700 1em ${HEAD}; transition: background .2s, color .2s, transform .2s; }
.sc-ticker .web .acts b.on { background: #d6202a; color: #fff; transform: scale(1.15); }
.sc-ticker .web .hero { position: relative; flex: 1; min-height: 0; overflow: hidden; border-radius: .6vmin; }
.sc-ticker .web .hero .pic { position: absolute; inset: 0; }
.sc-ticker .web .cursor { position: absolute; z-index: 9; width: clamp(18px, 3.4vmin, 34px); left: 0; top: 0; pointer-events: none; filter: drop-shadow(0 .3vmin .4vmin rgba(0,0,0,.4)); }
.sc-ticker .web .ripple { position: absolute; z-index: 8; width: 6vmin; height: 6vmin; margin: -3vmin 0 0 -3vmin; border-radius: 50%; border: .4vmin solid #ffcf2e; pointer-events: none; }

/* the posts */
.sc-ticker .social { background: #0b0f17; }
.sc-ticker .social .bgpic { position: absolute; left: -10%; top: -10%; width: 12%; height: 12%; transform: scale(10); transform-origin: 0 0; opacity: .3; will-change: transform; } /* blurred small and scaled up: the same soft wash for a hundredth of the work */
.sc-ticker .social .feed { position: absolute; left: 50%; top: 10%; bottom: 24%; width: min(58%, 86vh); translate: -50% 0; display: flex; flex-direction: column; gap: 1.2vmin; }
.sc-ticker.tall .social .feed { width: 90%; top: 12%; bottom: 26%; }
.sc-ticker .social .post { position: relative; flex: none; display: grid; grid-template-columns: auto 1fr; gap: .2em .8em; padding: 1.4vmin 1.8vmin; border-radius: 1.4vmin; background: rgba(255,255,255,.96); color: #10141c; box-shadow: 0 1.2vmin 3vmin rgba(0,0,0,.4); font: 400 clamp(12px, 2vmin, 19px) / 1.3 ${HEAD}; }
.sc-ticker .social .post.main { flex: 1; min-height: 0; grid-template-rows: auto 1fr auto; }
.sc-ticker .social .av { grid-row: 1 / 3; width: 2.6em; height: 2.6em; border-radius: 50%; display: grid; place-items: center; color: #fff; font-weight: 700; }
.sc-ticker .social .post.main .av { grid-row: 1; }
.sc-ticker .social .who { font-weight: 700; } .sc-ticker .social .who span { color: #778; font-weight: 400; margin-left: .3em; }
.sc-ticker .social .who .tick { display: inline-grid; place-items: center; width: 1.1em; height: 1.1em; margin-left: .3em; border-radius: 50%; background: #1d9bf0; color: #fff; font-size: .7em; vertical-align: .05em; }
.sc-ticker .social .txt { grid-column: 1 / 3; position: relative; min-height: 0; --ghost: .2; --hero: #d6202a; }
.sc-ticker .social .stats { grid-column: 1 / 3; display: flex; gap: 2em; color: #667; font-size: .85em; border-top: 1px solid #e3e6ea; padding-top: .5em; }
.sc-ticker .social .stats b { font-weight: 700; color: #10141c; }
.sc-ticker .social .stats .hrt.on { color: #e0245e; }
.sc-ticker .social .stats .hrt.on b { color: #e0245e; }
.sc-ticker .social .rx { font-size: clamp(11px, 1.8vmin, 17px); }
.sc-ticker .social .typ { display: flex; gap: .3em; align-items: center; height: 1.3em; }
.sc-ticker .social .typ i { width: .45em; height: .45em; border-radius: 50%; background: #99a; animation: kk-tk-typ 1s infinite; }
.sc-ticker .social .typ i:nth-child(2) { animation-delay: .15s; } .sc-ticker .social .typ i:nth-child(3) { animation-delay: .3s; }
@keyframes kk-tk-typ { 0%, 60%, 100% { opacity: .3; transform: none; } 30% { opacity: 1; transform: translateY(-25%); } }
.sc-ticker .social .trend { position: absolute; left: 3%; top: 10%; width: min(17%, 30vh); padding: 1.6vmin 1.8vmin; border-radius: 1.4vmin; background: rgba(16,22,44,.78); color: #fff; font: 400 clamp(10px, 1.5vmin, 15px) / 1.25 ${HEAD}; box-shadow: inset 0 0 0 1px rgba(255,255,255,.15); }
.sc-ticker .social .trend h4 { margin: 0 0 .8em; font: 700 1.25em ${HEAD}; }
.sc-ticker .social .trend .tr { margin-bottom: .9em; } .sc-ticker .social .trend small { display: block; color: rgba(255,255,255,.55); font-size: .82em; }
.sc-ticker .social .trend b { display: block; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .sc-ticker .social .trend .hot b { color: #ff6b74; }
@media (prefers-reduced-motion: reduce) { .sc-ticker .social .typ i { animation: none; } }

/* ---- from the archive: an old newsreel, the line on a silent-film title card ---- */
.sc-ticker .seg.archive { background: #120d07; overflow: hidden; }
.sc-ticker .archive .reel { position: absolute; inset: 0; filter: sepia(1) contrast(1.15) brightness(.62); opacity: .55; will-change: transform; }
.sc-ticker .archive .reel .pic { position: absolute; inset: -4%; }
.sc-ticker .archive .card { position: absolute; left: 9%; right: 9%; top: 12%; bottom: 24%; background: #0d0a06; color: #efe3c8; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3% 7%;
  box-shadow: 0 0 0 .5vmin #0d0a06, 0 0 0 .8vmin #b9a27a, 0 0 0 1.4vmin #0d0a06, 0 0 0 1.6vmin #6e5c3e, 0 2vmin 4vmin rgba(0,0,0,.7); }
.sc-ticker .archive .card::before, .sc-ticker .archive .card::after { content: '❦'; position: absolute; color: #b9a27a; font: 400 3.4vmin ${SERIF}; }
.sc-ticker .archive .card::before { top: 3%; } .sc-ticker .archive .card::after { bottom: 3%; transform: rotate(180deg); }
.sc-ticker .archive .card small { font: italic 700 clamp(10px, 1.9vmin, 18px) ${SERIF}; letter-spacing: .3em; text-transform: uppercase; color: #b9a27a; margin-bottom: 1.2em; }
.sc-ticker .archive .card .tc { position: relative; width: 100%; flex: 1; min-height: 0; --ghost: 0; --gblur: 3px; --hero: #f6c96b; }
.sc-ticker .archive .grain { position: absolute; inset: -50%; pointer-events: none; opacity: .45; background: radial-gradient(circle at 30% 40%, rgba(255,240,210,.4) 0 .6px, transparent 1px) 0 0 / 7px 11px, radial-gradient(circle at 70% 20%, rgba(0,0,0,.5) 0 .7px, transparent 1.1px) 0 0 / 13px 9px, radial-gradient(circle at 50% 80%, rgba(255,240,210,.25) 0 1px, transparent 1.5px) 0 0 / 23px 17px; animation: kk-tk-grain .18s steps(3) infinite; }
@keyframes kk-tk-grain { 33% { transform: translate(-3%, 2%); } 66% { transform: translate(2%, -3%); } }
.sc-ticker .archive .scratch { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(255,240,210,.5); animation: kk-tk-scr 1.7s steps(6) infinite; }
@keyframes kk-tk-scr { 0% { left: 22%; opacity: .7; } 40% { left: 61%; opacity: 0; } 60% { left: 37%; opacity: .5; } 100% { left: 78%; opacity: .2; } }
.sc-ticker .archive .vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.75)); animation: kk-tk-flick .12s steps(2) infinite; }
@keyframes kk-tk-flick { 50% { opacity: .82; } }
.sc-ticker .archive .stamp { background: #b9a27a; color: #120d07; }
@media (prefers-reduced-motion: reduce) { .sc-ticker .archive .grain, .sc-ticker .archive .scratch, .sc-ticker .archive .vig { animation: none; } }

/* ---- live from the stadium: the line on the big screen over a sea of phone lights ---- */
.sc-ticker .seg.stadium { background: linear-gradient(#05060f, #0e1030 55%, #1a1230); overflow: hidden; }
.sc-ticker .stadium .tier { position: absolute; left: -5%; right: -5%; height: 30%; bottom: 0; border-radius: 50% 50% 0 0 / 30% 30% 0 0; background: #07070d; z-index: 0; }
.sc-ticker .stadium .tier.t2 { bottom: 18%; height: 30%; background: #0b0b16; left: -15%; right: -15%; }
.sc-ticker .stadium .lights { position: absolute; inset: 0; }
.sc-ticker .stadium .lights { z-index: 1; }
.sc-ticker .stadium .lights .lg { position: absolute; inset: 0; will-change: transform; }
.sc-ticker .stadium .lights i { position: absolute; width: 1.6vmin; height: 1.6vmin; margin: -.45vmin; border-radius: 50%; background: radial-gradient(circle, #fff6d8 0 22%, rgba(255,233,168,.35) 32%, transparent 62%); }
.sc-ticker .stadium .lights i.c { background: radial-gradient(circle, var(--accent, #ff5a8a) 0 22%, color-mix(in srgb, var(--accent, #ff5a8a) 35%, transparent) 32%, transparent 62%); }
.sc-ticker .stadium .beam { position: absolute; bottom: 30%; width: 40%; height: 120%; transform-origin: 50% 100%; background: conic-gradient(from -8deg at 50% 100%, transparent, rgba(190,210,255,.16) 4deg, rgba(190,210,255,.16) 12deg, transparent 16deg); pointer-events: none; }
.sc-ticker .stadium .screen { position: absolute; left: 50%; top: 9%; width: min(58%, 92vh); aspect-ratio: 16 / 8; translate: -50% 0; background: #02030a; border: .7vmin solid #23263a; box-shadow: 0 0 6vmin rgba(120,140,255,.25); display: flex; align-items: center; padding: 3% 4%; }
.sc-ticker .stadium .screen .st { position: relative; width: 100%; height: 100%; color: #fff; --ghost: .08; --hero: var(--accent, #ffd23f); text-shadow: 0 0 .25em rgba(255,255,255,.35); }
.sc-ticker .stadium .screen::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(rgba(0,0,0,.25) 0 1px, transparent 1px 3px); pointer-events: none; }
.sc-ticker .stadium .truss { position: absolute; left: 50%; top: 0; width: .6vmin; height: 9%; background: #2c2f42; }
.sc-ticker .stadium .burst { position: absolute; width: 1px; height: 1px; pointer-events: none; }
.sc-ticker .stadium .burst i { position: absolute; left: 0; top: 0; width: .55vmin; height: .55vmin; border-radius: 50%; background: var(--c); box-shadow: 0 0 1vmin var(--c); }
.sc-ticker.tall .stadium .screen { width: 88%; top: 14%; }
.sc-ticker .stadium .haze { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: radial-gradient(70% 40% at 50% 50%, color-mix(in srgb, var(--accent, #7f8cff) 34%, transparent), transparent 72%), linear-gradient(transparent 45%, rgba(140,130,220,.2) 68%, transparent 88%); }
.sc-ticker .stadium .crowd { position: absolute; left: 0; right: 0; bottom: 10.5%; width: 100%; height: 30%; z-index: 2; pointer-events: none; overflow: visible; }
.sc-ticker.tall .stadium .crowd { height: 24%; }
.sc-ticker .stadium::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 11%; z-index: 2; background: #020206; }
.sc-ticker .stadium .crowd .bd { fill: #020206; }
.sc-ticker .stadium .crowd .bd.r0 { fill: #141629; }
.sc-ticker .stadium .crowd .bd.r1 { fill: #08081a; }
.sc-ticker .stadium .screen { background-size: cover; background-position: center; }
.sc-ticker .stadium .crowd .rim { fill: none; stroke: color-mix(in srgb, var(--accent, #9aa8ff) 60%, #fff); stroke-width: 1.6; stroke-linecap: round; opacity: .32; }
.sc-ticker .stadium .crowd .ph rect { fill: #eaf2ff; stroke: rgba(220,235,255,.28); stroke-width: 7; paint-order: stroke; }
.sc-ticker .stadium .crowd .cg { transform-box: view-box; transform-origin: 50% 100%; }
`);



// ---- the collage layer: the studio rebuilt from cut paper, card and newsprint
const KK_GR = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .26  0 0 0 0 .2  0 0 0 .6 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>')}")`;
const KK_DOT = 'radial-gradient(circle, rgba(0,0,0,.5) 0 30%, transparent 34%) 0 0 / 4px 4px';
css('ticker-collage', `
.sc-ticker .strip { display: none; } /* decluttered: one crawl at the bottom, not two bars */
.sc-ticker { --gr: ${KK_GR}; }
.sc-ticker .tv { box-shadow: 0 .2vmin .4vmin rgba(0,0,0,.5); }
.sc-ticker .desk { }
.sc-ticker .desk .front b { font-family: ${STRAP}; color: #f6f1e6; }
.sc-ticker .anchor .pp, .sc-ticker .rep .pp, .sc-ticker .mini .pp { position: absolute; inset: 0; }
.sc-ticker .field .feed { position: absolute; inset: 0; }
.sc-ticker .field .feed .kk-art { animation: tk-feed 14s ease-in-out infinite alternate; will-change: transform; }
@keyframes tk-feed { from { transform: scale(1.06) translate(-1%, 0); } to { transform: scale(1.12) translate(1.5%, -1%); } }
.sc-ticker .field .bokeh { position: absolute; inset: 0; background: radial-gradient(circle at 12% 22%, rgba(255,190,120,.35) 0 1.4%, transparent 3.2%), radial-gradient(circle at 78% 14%, rgba(140,190,255,.3) 0 1.8%, transparent 3.8%), radial-gradient(circle at 64% 30%, rgba(255,120,90,.28) 0 1.1%, transparent 2.6%), radial-gradient(circle at 30% 10%, rgba(255,230,180,.25) 0 2%, transparent 4.4%), linear-gradient(180deg, rgba(10,14,24,.25), rgba(6,8,14,.55)); filter: blur(.6vmin); mix-blend-mode: screen; }
.pp.sil > * { background-image: none !important; clip-path: none !important; }
.pp.sil .sh { position: absolute; left: 4%; right: 4%; bottom: 0; height: 46%; border-radius: 46% 46% 6% 6% / 62% 62% 6% 6%; background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, var(--suit) 70%, #6b7590) 0%, var(--suit) 38%, #07080a 100%) !important; box-shadow: inset 0 .5vmin .6vmin -.2vmin rgba(200,215,255,.35); }
.pp.sil .nk { position: absolute; left: 41%; width: 18%; bottom: 40%; height: 12%; background: linear-gradient(#15161a, #0b0c0e) !important; }
.pp.sil .hd { position: absolute; left: 31%; width: 38%; bottom: 49%; height: 40%; border-radius: 47% 47% 44% 44% / 52% 52% 48% 48%; background: radial-gradient(80% 70% at 50% 35%, #2a2b30, #0d0e11 75%) !important; box-shadow: inset .4vmin .3vmin .5vmin -.25vmin rgba(220,230,255,.4), inset -.3vmin .2vmin .5vmin -.25vmin rgba(255,210,170,.25); }
.pp.sil::after { content: ''; position: absolute; inset: -10% -20%; background: radial-gradient(closest-side, rgba(150,170,220,.18), transparent); z-index: -1; }
.pp > * { position: absolute; background-color: var(--c); background-image: ${KK_GR}; background-blend-mode: multiply; }
.pp .torso { left: 4%; right: 4%; bottom: 0; height: 58%; --c: var(--suit, #23262e); clip-path: polygon(14% 6%, 38% 0, 50% 22%, 62% 0, 86% 6%, 100% 30%, 100% 100%, 0 100%, 0 30%); }
.pp .shirt { left: 38%; right: 38%; bottom: 36%; height: 21%; --c: var(--shirt, #f2ede2); clip-path: polygon(0 0, 100% 0, 50% 100%); }
.pp .tie { left: 46%; right: 46%; bottom: 30%; height: 22%; --c: var(--tie, #e0242e); clip-path: polygon(20% 0, 80% 0, 100% 70%, 50% 100%, 0 70%); }
.pp .lap { bottom: 22%; height: 34%; width: 16%; --c: var(--suit2, #343844); }
.pp .lap.l { left: 30%; clip-path: polygon(30% 0, 100% 60%, 70% 100%, 0 40%); }
.pp .lap.r { right: 30%; clip-path: polygon(70% 0, 100% 40%, 30% 100%, 0 60%); }
.pp .neck { left: 43%; right: 43%; top: 34%; height: 12%; --c: var(--skin2, #a36f4f); }
.pp .noggin { left: 31%; right: 31%; top: 2%; height: 38%; transform-origin: 50% 90%; background: none; filter: none; }
.pp .noggin > * { position: absolute; background-color: var(--c); background-image: ${KK_GR}; background-blend-mode: multiply; }
.pp .noggin .skin { inset: 8% 6% 0; --c: var(--skin, #c48a63); clip-path: polygon(20% 2%, 80% 2%, 98% 30%, 94% 70%, 66% 98%, 34% 98%, 6% 70%, 2% 30%); }
.pp .noggin .skin::after { content: ''; position: absolute; inset: 0; background: ${KK_DOT}; opacity: .35; mix-blend-mode: multiply; }
.pp .noggin .hair { inset: -4% -4% 46%; --c: var(--hair, #191512); clip-path: var(--hcut, polygon(4% 100%, 0 40%, 18% 6%, 52% 0, 86% 8%, 100% 44%, 96% 100%, 80% 52%, 30% 44%, 14% 70%)); }
.pp .noggin .ear { top: 40%; width: 12%; height: 22%; --c: var(--skin2, #a36f4f); border-radius: 50% 40% 40% 50%; }
.pp .noggin .face { inset: 8% 6% 0; background: none !important; }
.pp .noggin .face i { position: absolute; display: block; background: var(--k, #17120f); }
.pp .noggin .face .eye { top: 44%; width: 13%; height: 7%; border-radius: 50% 50% 45% 45%; }
.pp .noggin .face .eye.l { left: 25%; } .pp .noggin .face .eye.r { right: 25%; }
.pp .noggin .face .brow { top: 35%; width: 20%; height: 4%; clip-path: polygon(0 70%, 30% 0, 100% 30%, 100% 100%, 20% 100%); }
.pp .noggin .face .brow.l { left: 20%; } .pp .noggin .face .brow.r { right: 20%; transform: scaleX(-1); }
.pp .noggin .face .nose { left: 45%; top: 52%; width: 12%; height: 17%; --k: var(--skin2, #a36f4f); clip-path: polygon(40% 0, 100% 100%, 0 100%); }
.pp .noggin .face .mouth { left: 34%; top: 77%; width: 32%; height: 6%; --k: #7a2a26; clip-path: polygon(0 20%, 50% 0, 100% 20%, 86% 100%, 14% 100%); }
.pp .noggin .ear.l { left: -2%; } .pp .noggin .ear.r { right: -2%; }
.pp .arm { bottom: 2%; width: 20%; height: 40%; --c: var(--suit2, #343844); transform-origin: 50% 8%; clip-path: polygon(20% 0, 80% 0, 100% 100%, 0 100%); }
.pp .arm.l { left: 0; rotate: 10deg; } .pp .arm.r { right: 0; rotate: -10deg; }
/* a broadcast map: deep sea, muted terrain with relief, soft radar echoes drifting over it */
.sc-ticker .wxmap { background: radial-gradient(ellipse at 45% 40%, #17324f, #071526 75%); }
.sc-ticker .wxmap svg.land { filter: drop-shadow(0 0 .25vmin rgba(180,210,230,.35)) drop-shadow(0 .6vmin 1.2vmin rgba(0,0,0,.5)); }
.sc-ticker .wxmap svg.land path { stroke: rgba(220,230,235,.5); stroke-width: .6; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.sc-ticker .wxmap svg.land path.sh { fill: rgba(0,0,0,.4); stroke: none; }
.sc-ticker .wxmap::before { content: ''; position: absolute; inset: 0; z-index: 1; pointer-events: none; mix-blend-mode: screen; opacity: .75; filter: blur(1.4vmin);
  background: radial-gradient(14% 18% at 30% 48%, rgba(70,200,90,.65), rgba(70,200,90,0)), radial-gradient(9% 12% at 34% 46%, rgba(240,210,60,.6), rgba(240,210,60,0)), radial-gradient(4% 6% at 35% 45%, rgba(230,70,50,.55), transparent),
  radial-gradient(18% 14% at 66% 56%, rgba(70,200,90,.5), rgba(70,200,90,0)), radial-gradient(8% 7% at 68% 55%, rgba(240,210,60,.45), transparent);
  animation: tk-radar 9s linear infinite; }
@keyframes tk-radar { from { transform: translateX(-4%); } to { transform: translateX(4%); } }
.sc-ticker .wxmap::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(transparent 55%, rgba(0,0,0,.45)); }
.sc-ticker .social .post, .sc-ticker .web .win { box-shadow: 0 .5vmin .8vmin rgba(0,0,0,.3), 0 2vmin 3vmin rgba(0,0,0,.25); }
.sc-ticker .split .mini::before, .sc-ticker .split .mini::after { display: none; }
.sc-ticker .third .head { box-shadow: 0 .5vmin .8vmin rgba(0,0,0,.3), 0 2vmin 3vmin rgba(0,0,0,.22); }
/* headline as words cut from different papers */
/* headline on a torn strip of newsprint taped up */
`);

// a presenter shot against the studio lights: a backlit silhouette with a rim of light,
// no drawn face (a drawn person reads as a cartoon)
function paperPerson(parent, o = {}) {
  const p = el('div', 'pp sil', parent);
  p.style.setProperty('--suit', o.suit || '#1b1d22');
  el('div', 'sh', p);
  const head = el('div', 'hd', p);
  el('div', 'nk', p);
  p.head = head;
  return p;
}

const WX = '<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="4"/><path d="M9 1.5v2M9 14.5v2M1.5 9h2M14.5 9h2M3.8 3.8l1.4 1.4M12.8 12.8l1.4 1.4"/><path d="M10 20h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.4 1.6A2.8 2.8 0 0 0 10 20z"/></svg>';
// a coastline, not a blob: an island traced with layered noise, a couple of small islands off it, terrain shaded high to low
function coast(cx, cy, rx, ry, n, rough) {
  const ph = [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28];
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const r = 1 + rough * (0.5 * Math.sin(a * 3 + ph[0]) + 0.28 * Math.sin(a * 7 + ph[1]) + 0.16 * Math.sin(a * 17 + ph[2]) + 0.08 * (Math.random() - 0.5));
    pts.push(`${(cx + Math.cos(a) * rx * r).toFixed(1)} ${(cy + Math.sin(a) * ry * r).toFixed(1)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}
function landSVG() {
  const main = coast(200, 116, 158, 64, 140, 0.22);
  const isl = [coast(322, 36, 22, 11, 40, 0.3), coast(70, 196, 14, 7, 30, 0.3), coast(352, 182, 10, 6, 26, 0.3)];
  return `<svg class="land" viewBox="0 0 400 220" preserveAspectRatio="none"><defs>
<radialGradient id="tk-terr" cx="48%" cy="44%" r="62%"><stop offset="0" stop-color="#7a6a46"/><stop offset=".35" stop-color="#5f6a3f"/><stop offset=".75" stop-color="#46593a"/><stop offset="1" stop-color="#3a5236"/></radialGradient></defs>
<path class="sh" d="${main}" transform="translate(0 2)"/>${[main, ...isl].map((d) => `<path d="${d}" fill="url(#tk-terr)"/>`).join('')}</svg>`;
}
const LAND = landSVG();

export default function ticker(root, ctx) {
  root.classList.add('sc-ticker');
  const cam = el('div', 'cam wide', root);
  const set = el('div', 'set', cam);
  el('div', 'studio', set);
  const wall = el('div', 'wall', set);
  const tvs = [];
  for (let i = 0; i < 6; i++) {
    const tv = el('div', 'tv' + (i === 1 ? ' big' : ''), wall);
    tvs.push({ tv, show: artFrame(tv, { ms: 700 }) });
  }
  wall.insertBefore(tvs[1].tv, tvs[0].tv.nextSibling);
  const logoTv = el('div', 'logo', tvs[5].tv, 'KOPI NEWS');
  el('div', 'floor', set);
  const rig = el('div', 'rig', set);
  [18, 38, 62, 82].forEach((x) => { const s = el('div', 'spot', rig); s.style.left = x + '%'; });
  const anchor = el('div', 'anchor', set);
  const head = paperPerson(anchor, { suit: pick(['#23262e', '#1e2a48', '#3a2530']), suit2: '#2f3a5c' }).head;
  const desk = el('div', 'desk', set);
  el('div', 'top', desk);
  el('b', '', el('div', 'front', desk), 'KOPI NEWS 24');
  const ots = el('div', 'ots', cam);
  const otsShow = artFrame(ots, { ms: 500 });
  const otsCap = el('div', 'cap', ots);
  const full = el('div', 'full', cam);
  const fullShow = artFrame(el('div', 'pic', full), { ms: 600 });
  const fullBig = el('div', 'big', full);

  const bug = el('div', 'bug', root);
  const live = el('span', 'live', bug); el('i', '', live); live.append('LIVE');
  const chanEl = el('span', 'chan', bug);
  el('div', 'logo-bug', root, 'KN');
  const strip = el('div', 'strip', root);
  const clockEl = el('div', 'clock', strip);
  const mk = el('div', 'mk', strip);
  const wx = el('div', 'wx', strip);
  wx.innerHTML = WX;
  wx.append(`${Math.round(rand(26, 33))}° Partly cloudy`);
  const crawl = el('div', 'crawl', root);
  el('div', 'lab', crawl, 'ALSO TONIGHT');
  const belt = el('div', 'belt', crawl);
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastStyle = null, third = null, map = null, beltAnim = null, mkAnim = null, lyr = null, said = -1, shotI = 0, camT = 0, camFrom = null, camTo = null, nod = 0, urlNow = null, lookNow = null;
  const past = [];
  const fontsIn = useFonts('Oswald:wght@500;700');

  // the video wall: each screen a different picture and grade
  const pics = artCycler(ctx, (url, look) => {
    urlNow = url; lookNow = look;
    tvs[1].show(url, look);
    try { seg?.showFeed?.(url, { ...look, filter: 'saturate(.8) contrast(1.1) brightness(.72)', rotate: 0 }); } catch { /* before the segments exist */ }
    const small = [0, 2, 3, 4].filter(() => chance(0.6));
    small.forEach((i) => tvs[i].show(pick(pics.urls) || url, { ...look, filter: pick(['grayscale(1) contrast(1.2)', 'saturate(1.6)', 'hue-rotate(190deg) saturate(1.3)', 'sepia(.6)', look.filter]), scale: rand(1.2, 1.8), x: rand(20, 80), y: rand(20, 80) }));
    otsShow(url, { ...look, rotate: 0 });
    fullShow(url, { ...look, rotate: 0, scale: Math.max(1.1, look.scale) });
  }, { tilt: 0, every: 3 });

  function setTrack() {
    chanEl.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'KOPI NEWS';
    pics.track();
    const u = ctx.track?.artUrl;
    if (u) tvs.forEach((t, i) => i !== 5 && t.show(u, { filter: ['grayscale(1)', 'none', 'saturate(1.5)', 'sepia(.5)', 'hue-rotate(200deg)'][i] || 'none', rotate: 0, scale: 1 + i * 0.15, x: 30 + i * 10, y: 50, flip: false }));
  }

  const size = () => root.classList.toggle('tall', root.clientWidth < root.clientHeight);
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  setTrack();

  function refreshBelt() {
    belt.textContent = '';
    // the crawl carries the rest of the night's news: the lyric only ever lives in one place
    const who = ctx.track?.artists || 'The band', song = ctx.track?.name || 'the single';
    // a few of the night's stories come from the song itself: "Heartbreak expected after midnight"
    const sw = (ctx.song?.words || []).filter((w) => w.length > 3);
    const SW = (k) => sw[k % Math.max(1, sw.length)];
    const fromSong = sw.length >= 2 ? [`${SW(0)} expected after midnight, forecasters warn`, `Crowds gather on ${SW(1)} Road`, `${SW(2)} levels at an all-time high`, `Officials refuse to comment on ${SW(3).toLowerCase()}`, `Local woman reports sudden ${SW(4).toLowerCase()}`] : [];
    const heads = [`${who} fans queue round the block`, `“${song}” climbs the charts again`, 'Kopi prices steady for a third week', 'Last train running on time, officials say', 'Rain expected after midnight', 'Uncle’s Corner stays open late', `Encore confirmed for ${who}`, 'Harbour Road lanterns switched on early', 'Night bazaar breaks attendance record'];
    // two copies back to back, so the belt loops without a gap and is never empty
    const six = [...fromSong.sort(() => Math.random() - 0.5).slice(0, 2), ...heads.sort(() => Math.random() - 0.5).slice(0, fromSong.length ? 4 : 6)].sort(() => Math.random() - 0.5);
    for (let k = 0; k < 2; k++) six.forEach((t) => el('span', '', belt, t));
    beltAnim?.cancel();
    const w = belt.scrollWidth / 2;
    beltAnim = belt.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w * 9, iterations: Infinity });
    beltAnim.currentTime = Math.random() * w * 9;
  }
  function fillMarket() {
    mk.textContent = '';
    const inner = el('div', '', mk);
    inner.style.display = 'inline-block';
    for (let k = 0; k < 2; k++) STOCKS.forEach(([n, v]) => { const d = v + rand(-0.4, 0.4); const s = el('span', '', inner); s.append(n + ' '); el('b', d >= 0 ? 'up' : 'dn', s, `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)}%`); });
    mkAnim?.cancel();
    const w = inner.scrollWidth / 2;
    mkAnim = inner.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w * 22, iterations: Infinity });
  }
  fillMarket();
  const clock = () => { clockEl.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  clock();

  // the director's cut: each shot is a framing of the set
  const FRAMES = {
    wide: () => ({ s: 1, x: 0, y: 0 }),
    close: () => (root.clientWidth < root.clientHeight ? { s: 1.3, x: 0, y: 4 } : { s: 1.45, x: -12, y: -2 }),
    graphic: () => ({ s: 1, x: 0, y: 0 }),
  };
  function cut(kind) {
    cam.className = 'cam ' + kind;
    const f = FRAMES[kind]();
    camFrom = { ...f }; camTo = { ...f, s: f.s * (1.05 + rand(0, 0.04)), x: f.x + rand(-2, 2) };
    camT = 0;
  }
  cut('wide');

  // the song's own clock: every timed beat inside a line waits on it, so pause holds it
  let sc = 0, tq = [];
  const after = (sec, fn, keep = false) => { tq.push({ t: sc + sec, fn, keep }); };
  const held = new Set();
  let seg = null, segKind = 'studio', segLeft = 0, segDeck = [], likes = null, turn = 0;
  const fontsX = useFonts('Playfair+Display:ital,wght@0,700;0,900;1,700', 'UnifrakturMaguntia', 'IBM+Plex+Sans+Condensed:wght@500;700');
  const tallNow = () => root.clientWidth < root.clientHeight;
  const art = () => urlNow || ctx.track?.artUrl;
  const artIn = (box, over = {}) => { const u = art(); if (u) artFrame(box, { ms: 450 })(u, { filter: 'none', x: 50, y: 50, rotate: 0, scale: 1, flip: false, ...(lookNow || {}), rotate: 0, flip: false, ...over }); };
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42);
  const heroOf = (words) => { let h = -1; words.forEach((w, i) => { if (w.replace(/\W/g, '').length >= 4 && (h < 0 || w.length > words[h].length)) h = i; }); return h; };

  function sting() {
    const st = el('div', 'sting', root);
    const sw = el('div', 'sw', st), w2 = el('div', 'sw w2', st), w3 = el('div', 'sw w3', st);
    const ring = el('div', 'ring', st);
    const word = el('div', 'word', st, 'BREAKING NEWS');
    const D = 1700;
    [sw, w2, w3].forEach((b, i) => anim(b, [{ transform: 'skewY(-6deg) translateX(-110%)' }, { transform: 'skewY(-6deg) translateX(0)', offset: 0.22 }, { transform: 'skewY(-6deg) translateX(0)', offset: 0.78 }, { transform: 'skewY(-6deg) translateX(110%)' }], { duration: D, delay: i * 60, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }));
    anim(ring, [{ transform: 'scale(.2) rotate(0deg)', opacity: 0 }, { transform: 'scale(1) rotate(90deg)', opacity: 0.8, offset: 0.3 }, { transform: 'scale(1.6) rotate(200deg)', opacity: 0 }], { duration: D, easing: 'ease-out', fill: 'both' });
    anim(word, [{ clipPath: 'inset(0 100% 0 0)', letterSpacing: '.3em' }, { clipPath: 'inset(0 0 0 0)', letterSpacing: '.04em', offset: 0.3 }, { clipPath: 'inset(0 0 0 0)', offset: 0.75 }, { clipPath: 'inset(0 0 0 100%)' }], { duration: D, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' });
    after(D / 1000 + 0.2, () => st.remove(), true);
  }

  // ---- the cutaways: each a full-frame segment under the channel furniture
  // the studio set stops drawing while a full-screen shot covers it (its TV wall and lights cost every frame)
  let setHide = 0;
  const showSet = (on) => { clearTimeout(setHide); if (on) set.style.visibility = ''; else setHide = setTimeout(() => { if (seg) set.style.visibility = 'hidden'; }, 520); };
  function dropSeg(hold = 0) {
    if (!seg) return;
    if (!hold) showSet(true);
    const o = seg; seg = null; likes = null;
    anim(o, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: hold }).finished.then(() => o.remove(), () => o.remove());
  }
  function newSeg(kind) {
    // the next story comes out of this one: it opens out of the card, screen or headline the line was on
    // (or one of the studio's screens), over the old shot, which goes once it's covered
    let src = still ? null : heroRect(root);
    if (!src && !seg && !still) { const cells = [...wall.children].filter((c) => c.getBoundingClientRect().width > 10); const c = cells.length ? pick(cells) : ots; src = c.getBoundingClientRect(); }
    const ms = 700;
    const covered = !!seg;
    dropSeg(still ? 0 : ms);
    const e = el('div', 'seg ' + kind, cam);
    if (!still) emerge(e, src, { ms, radius: 10, easing: 'cubic-bezier(.7,0,.2,1)' });
    seg = e; segKind = kind;
    if (covered || still) showSet(false); else setTimeout(() => { if (seg === e) showSet(false); }, ms);
    return e;
  }

  function buildField() {
    const e = newSeg('field');
    const inner = el('div', 'inner', e);
    // real footage, not a drawn street: the photo graded like a night camera feed, wet bokeh over it
    const feed = el('div', 'feed', inner);
    const show = artFrame(feed, { ms: 600 });
    if (urlNow) show(urlNow, { ...lookNow, filter: 'saturate(.8) contrast(1.1) brightness(.72)', rotate: 0 });
    e.showFeed = show;
    el('div', 'bokeh', inner);
    const r1 = el('div', 'rain', e); // one rain layer: a second full-screen one doubled the drawing for little gain
    if (!still) anim(r1, [{ transform: 'translate(0,0)' }, { transform: 'translate(-5%, 22%)' }], { duration: 600, iterations: Infinity });
    el('div', 'stamp', e, `● LIVE · ${pick(['HARBOUR RD.', 'KOPITIAM SQ.', 'OUTSIDE THE VENUE', 'DOWNTOWN', 'NIGHT BAZAAR', 'BAY FRONT'])}`);
    e.inner = inner;
  }

  function buildMap(line) {
    const e = newSeg('wxmap');
    e.insertAdjacentHTML('beforeend', landSVG());
    const ttl = el('div', 'ttl', e);
    el('i', '', ttl, 'WEATHER');
    ttl.append(line.isChorus ? 'STORM WARNING' : pick(['TONIGHT', 'OVERNIGHT', 'THE WEEK AHEAD', 'YOUR FORECAST']));
    for (let k = 0; k < 2; k++) {
      const fr = el('div', 'front', e);
      Object.assign(fr.style, { left: rand(10, 40) + '%', top: rand(28, 62) + '%', width: rand(30, 50) + '%', rotate: rand(-24, 24) + 'deg' });
      if (!still) anim(fr, [{ transform: 'translateX(-8%)' }, { transform: 'translateX(16%)' }], { duration: 14000, easing: 'linear', fill: 'forwards' });
    }
    const words = (line.words?.length ? line.words : line.text.split(/\s+/)).slice(0, 12);
    const n = words.length, tall = tallNow();
    const cols = tall ? 2 : clamp(Math.ceil(n / 2), 1, 4), rowsN = Math.ceil(n / cols);
    const ps = clamp(Math.min(root.clientWidth / (cols * 5.4), root.clientHeight / (rowsN * 4.4)), 14, Math.min(window.innerWidth, window.innerHeight) * 0.05); // city labels on a weather map, not headlines
    const hero = heroOf(words);
    const pins = words.map((w, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const x = 10 + (c + 0.5) * (80 / cols) + rand(-3, 3), y = 27 + (r + 0.75) * (46 / rowsN) + rand(-2, 2);
      const p = el('div', 'pin' + (i === hero ? ' hero' : ''), e);
      p.style.setProperty('--ps', ps.toFixed(1) + 'px');
      Object.assign(p.style, { left: x + '%', top: y + '%' });
      el('div', 'lab', p, w);
      // temperatures only under the bottom row, where nothing sits beneath to collide with
      if (r === rowsN - 1 || Math.floor((words.length - 1) / cols) === r) el('div', 'deg', p, `${Math.round(rand(19, 34))}° ${pick(['☀', '☁', '☂', '⛈', '☾'])}`);
      return p;
    });
    ['☁', '☂', '⚡', '☀'].slice(0, line.isChorus ? 4 : 2).forEach((ic, i) => {
      const d = el('div', 'icon', e, ic);
      // the weather icons drift along the top of the map, clear of the city labels
      Object.assign(d.style, { left: (42 + (i * 48) / 4 + rand(0, 6)).toFixed(1) + '%', top: rand(13, 18).toFixed(1) + '%' });
      if (!still) anim(d, [{ transform: 'translate(0,0)' }, { transform: `translate(${rand(-6, 6)}vw, ${rand(-2, 2)}vh)` }], { duration: 9000, easing: 'ease-in-out', fill: 'forwards' });
    });
    lyr = { light(i) { for (let k = 0; k <= i && k < pins.length; k++) pins[k].classList.add('on'); } };
    if (!line.wordTimes?.length) lyr.light(99);
  }

  function buildSplit() {
    const e = newSeg('split');
    const a = el('div', 'pane', e);
    // the studio as a camera sees it: a soft-focus wall of monitors behind an empty anchor desk, no drawn presenter
    const wall = el('div', 'mwall', a);
    for (let k = 0; k < 6; k++) artIn(el('div', 'mon', wall), { scale: 1.4 + k * 0.15, x: 30 + (k * 17) % 50, y: 30 + (k * 23) % 40 });
    el('div', 'mdesk', a);
    el('div', 'who', a, pick(['In the studio', 'Kopi News 24', 'Anchor desk']));
    const b = el('div', 'pane', e);
    artIn(el('div', 'pic', b), { scale: 1.25 });
    el('div', 'who sat', b, (ctx.track?.artists || 'Our guest') + ' · via satellite');
    el('div', 'delay', b, 'LIVE · 2s DELAY');
    e.panes = [a, b];
  }

  function buildPaper(line) {
    const e = newSeg('paper');
    const sh = el('div', 'sheet', e);
    el('div', 'mast', sh, pick(['The Kopi Times', 'The Daily Kopi', 'Evening Kopi']));
    const dl = el('div', 'dl', sh);
    el('span', '', dl, pick(['Late City Edition', 'Final Edition', 'Night Extra']));
    el('span', '', dl, new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }));
    el('span', '', dl, '50¢');
    el('div', 'kick', sh, line.isChorus ? 'Extra! Extra!' : pick(['Exclusive', 'Front page', 'Late edition', 'Special report', 'Developing']));
    const hl = el('div', 'hl', sh);
    const body = el('div', 'body', sh);
    const ph = el('div', 'ph', body);
    artIn(el('div', 'pic', ph), { scale: 1.1 });
    // two columns of real small print: a sub-head, a byline, then copy that runs off the bottom
    const who = ctx.track?.artists?.split(',')[0] || 'The band', song = ctx.track?.name || 'the single';
    const STORIES = [
      ['Crowds gather downtown', `Fans lined Harbour Road well before dusk, many singing along to “${song}” from phones held over their heads. Stall owners said they had not seen queues like it since the night market reopened. “We ran out of kopi by nine,” one said. Police described the mood as cheerful and asked drivers to avoid the area until after midnight.`],
      ['Night train adds services', `Extra trains will run until 1am to carry people home, the operator said on Saturday. Platforms at Kopitiam Square were busy through the evening, with staff handing out maps and water. Commuters are advised to tap in early and keep to the left on escalators.`],
      [`${who} confirms encore`, `In a short statement this afternoon, a spokesperson confirmed the set would run long. Organisers have asked for patience at the gates and reminded ticket holders that re-entry is not allowed. Merchandise lines were reported to stretch around two blocks.`],
      ['Rain held off, for now', `Forecasters expect showers after midnight but say the evening should stay dry. Humidity remains high across the island, with temperatures expected to fall only slightly overnight. Umbrellas are recommended for anyone heading home late.`],
    ].sort(() => Math.random() - 0.5);
    for (let k = 0; k < 2; k++) {
      const col = el('div', 'col', body);
      el('b', null, col, STORIES[k][0]);
      el('i', null, col, `By ${pick(['M. Tan', 'R. Lim', 'S. Kaur', 'J. Ong', 'A. Rahman'])}`);
      el('p', null, col, STORIES[k][1]);
      el('p', null, col, STORIES[(k + 2) % 4][1]);
    }
    const rot = rand(-4, 4).toFixed(1);
    if (!still) anim(sh, [{ transform: 'rotate(-700deg) scale(.05)', opacity: 0 }, { transform: `rotate(${rot}deg) scale(1)`, opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'forwards' });
    else sh.style.transform = `rotate(${rot}deg)`;
    lyr = lyric(hl, line, { family: SERIF, weight: 900, lineHeight: 1, maxSize: clamp(root.clientHeight * 0.11, 22, 110), gap: 0.22, fill: 0.97, entrance: false });
  }

  function buildArchive(line) {
    const e = newSeg('archive');
    artIn(el('div', 'pic', el('div', 'reel', e)), { scale: 1.2 });
    const card = el('div', 'card', e);
    el('small', '', card, pick(['From the archive', 'Newsreel', 'As it happened', 'Kopi Pictures presents']));
    const tc = el('div', 'tc', card);
    el('div', 'grain', e); el('div', 'scratch', e); el('div', 'vig', e);
    el('div', 'stamp', e, `ARCHIVE · ${pick(['1927', '1931', '1946', '1952'])}`);
    if (!still) anim(card, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.6, offset: 0.45 }, { opacity: 1 }], { duration: 500, easing: 'steps(6)' });
    tc.style.fontStyle = 'italic';
    lyr = lyric(tc, line, { family: SERIF, weight: 700, lineHeight: 1.08, maxSize: clamp(root.clientHeight * 0.1, 20, 96), gap: 0.24, fill: 0.94, entrance: 'blur' });
  }

  function buildStadium(line) {
    let e = segKind === 'stadium' && seg ? seg : null;
    if (!e) {
      e = newSeg('stadium');
      el('div', 'truss', e);
      // two stage beams sweeping over the crowd
      [[18, -1], [82, 1]].forEach(([x, d]) => { const b = el('div', 'beam', e); b.style.left = `calc(${x}% - 20%)`; if (!still) anim(b, [{ transform: `rotate(${-22 * d}deg)` }, { transform: `rotate(${18 * d}deg)` }], { duration: rand(3200, 4600), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }); });
      el('div', 'tier t2', e); el('div', 'tier', e);
      // phone lights in the crowd: drawn once into three groups, each group sways as one layer (not 240 animations)
      const lights = el('div', 'lights', e);
      const n = still ? 100 : 170;
      const groups = [0, 1, 2].map(() => el('div', 'lg', lights));
      for (let i = 0; i < n; i++) {
        const d = el('i', chance(0.12) ? 'c' : '', groups[i % 3]);
        const y = rand(52, 98);
        Object.assign(d.style, { left: rand(0, 100) + '%', top: y + '%', opacity: (0.45 + (y - 52) / 80).toFixed(2), scale: (0.6 + (y - 52) / 60).toFixed(2) });
      }
      if (!still) groups.forEach((g, k) => anim(g, [{ transform: 'translateX(0)' }, { transform: `translateX(${[-5, 4, -3][k]}px)` }], { duration: 1100 + k * 260, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
      // haze and stage glow under the screen, then the front rows in silhouette, some with phones up
      el('div', 'haze', e);
      const NS = 'http://www.w3.org/2000/svg';
      const sv = document.createElementNS(NS, 'svg');
      sv.setAttribute('class', 'crowd'); sv.setAttribute('viewBox', '0 0 1000 220'); sv.setAttribute('preserveAspectRatio', 'xMidYMax slice');
      let body = '', rims = '', glows = '';
      // three rows of people, smaller and hazier towards the stage, so it reads as a real crowd not a row of blobs
      const rowsP = [], rowsR = [];
      for (let row = 0; row < 3; row++) {
        let body = '', rims = '';
        const base = [168, 194, 224][row], sc = [0.5, 0.72, 1][row];
        for (let x = rand(-20, 10); x < 1030; x += rand(19, 30) * sc) {
          const h = rand(0.86, 1.14) * sc, hy = base - 96 * h, hr = rand(10, 12.5) * h, sw = rand(24, 33) * h;
          body += `M${x - sw},${base + 6}C${x - sw},${hy + 44 * h} ${x - sw * 0.7},${hy + 27 * h} ${x},${hy + 24 * h}C${x + sw * 0.7},${hy + 27 * h} ${x + sw},${hy + 44 * h} ${x + sw},${base + 6}Z`;
          body += `M${x - hr},${hy}a${hr},${hr * 1.18} 0 1,0 ${hr * 2},0a${hr},${hr * 1.18} 0 1,0 ${-hr * 2},0Z`;
          if (row) rims += `M${x - hr * 0.7},${hy - hr * 0.7}a${hr},${hr} 0 0,1 ${hr * 1.4},0`;
          if (chance([0.1, 0.14, 0.18][row])) {
            const sx = x + (chance(0.5) ? 1 : -1) * 16 * h, tx = sx + rand(-12, 12) * h, ty = hy - rand(36, 60) * h;
            body += `M${sx - 4 * h},${hy + 34 * h}L${tx - 3.5 * h},${ty + 8 * h}L${tx + 3.5 * h},${ty + 8 * h}L${sx + 4 * h},${hy + 34 * h}Z`;
            body += `M${tx - 5 * h},${ty - 6 * h}h${10 * h}v${15 * h}h${-10 * h}Z`;
            glows += `<rect x="${tx - 3.8 * h}" y="${ty - 4.5 * h}" width="${7.6 * h}" height="${11 * h}" rx="${1.4 * h}"/>`;
          }
        }
        rowsP.push(`<path class="bd r${row}" d="${body}"/>`); rowsR.push(rims ? `<path class="rim" d="${rims}"/>` : '');
      }
      body = rowsP.map((p, i) => p + rowsR[i]).join('');
      sv.innerHTML = `<g class="cg">${body}<g class="ph">${glows}</g></g>`;
      e.appendChild(sv);
      e.crowd = sv.firstChild;
      e.screen = el('div', 'screen', e);
      el('div', 'stamp', e, `● LIVE · ${pick(['THE STADIUM', 'NATIONAL STADIUM', 'OUTSIDE THE ARENA', 'BAY FRONT STAGE'])}`);
    }
    e.screen.textContent = '';
    const u = art();
    e.screen.style.backgroundImage = u ? `linear-gradient(rgba(2,3,10,.62), rgba(2,3,10,.78)), url("${u}")` : '';
    const st = el('div', 'st', e.screen);
    lyr = lyric(st, line, { family: STRAP, weight: 700, lineHeight: 1, maxSize: clamp(root.clientHeight * 0.13, 24, 130), gap: 0.24, fill: 0.92, upper: true });
  }
  function firework() {
    if (still || segKind !== 'stadium' || !seg) return;
    const b = el('div', 'burst', seg);
    Object.assign(b.style, { left: rand(8, 92) + '%', top: rand(6, 40) + '%' });
    const c = pick(['#ffd23f', '#ff5a8a', '#7df7ff', '#ffffff', '#a8ff7d']);
    const n = 18, R = rand(6, 11);
    for (let i = 0; i < n; i++) {
      const p = el('i', '', b); p.style.setProperty('--c', c);
      const a = (i / n) * Math.PI * 2;
      anim(p, [{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * R}vmin, ${Math.sin(a) * R + 2}vmin) scale(.4)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' });
    }
    setTimeout(() => b.remove(), 1200);
  }

  function buildWeb(line) {
    const e = newSeg('web');
    const win = el('div', 'win', e);
    const bar = el('div', 'bar', win);
    el('i', '', bar); el('i', '', bar); el('i', '', bar);
    const url = el('span', '', bar, 'kopinews.com');
    const site = el('div', 'site', win);
    const home = el('div', 'page', site);
    const top = el('div', 'top', home);
    el('b', '', top, 'KOPI NEWS');
    NAV.slice(0, 5).forEach((n) => el('span', '', top, n));
    const grid = el('div', 'grid', home);
    const lead = el('div', 'card lead', grid);
    artIn(el('div', 'pic', lead), { scale: 1.1 });
    el('small', '', lead, line.isChorus ? 'Breaking' : pick(['Just in', 'Live', 'Trending']));
    // the homepage only teases the story; the article then spells the line out as it's sung
    el('span', '', lead, (line.words || line.text.split(' ')).slice(0, 2).join(' ') + '…');
    for (let i = 0; i < 2; i++) { const c = el('div', 'card', grid); el('small', '', c, pick(['Music', 'Feels', 'Opinion', 'Weather'])); el('span', '', c, pick(SUBS)); }
    const cur = el('div', 'cursor', e);
    cur.innerHTML = CURSOR;
    let at = [e.clientWidth * 0.92, e.clientHeight * 0.86], ca = null;
    const put = () => { cur.style.transform = `translate(${at[0]}px, ${at[1]}px)`; };
    put();
    const centre = (n) => { const r = n.getBoundingClientRect(), o = e.getBoundingClientRect(); return [r.left - o.left + r.width * 0.5, r.top - o.top + r.height * 0.55]; };
    const glide = (to, ms) => {
      const from = `translate(${at[0]}px, ${at[1]}px)`;
      at = to; put();
      if (!still) { ca?.cancel(); ca = cur.animate([{ transform: from }, { transform: `translate(${to[0]}px, ${to[1]}px)` }], { duration: ms, easing: 'cubic-bezier(.5,0,.2,1)' }); }
    };
    const click = (pt) => {
      const r = el('div', 'ripple', e);
      Object.assign(r.style, { left: pt[0] + 'px', top: pt[1] + 'px' });
      anim(r, [{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 450 }).finished.then(() => r.remove(), () => r.remove());
    };
    const dur = clamp((line.duration || 3000) / 1000, 1.6, 6);
    after(0.1, () => { lead.classList.add('hover'); glide(centre(lead), 600); });
    after(Math.min(0.85, dur * 0.3), () => {
      click(centre(lead));
      url.textContent = 'kopinews.com/' + pick(['music', 'feels', 'live']) + '/' + slug(line.text.split(/\s+/).slice(0, 3).join(' ')) + '-' + Math.random().toString(36).slice(2, 7);
      const pg = el('div', 'page art', site);
      pg.style.transform = 'none';
      el('div', 'crumb', pg, `${pick(NAV.slice(1))} › ${line.isChorus ? 'Breaking' : 'Latest'}`);
      const ahl = el('div', 'ahl', pg);
      const by = el('div', 'by', pg);
      el('i', '', by);
      el('span', '', by, `By ${pick(['Staff Reporter', 'Mei Tan', 'Our Music Desk', 'J. Lim'])} · ${randi(2, 6)} min read`);
      const acts = el('div', 'acts', by);
      const heart = el('b', '', acts, '♥'); el('b', '', acts, '↗'); el('b', '', acts, '…');
      const hero = el('div', 'hero', pg);
      artIn(el('div', 'pic', hero), { scale: 1.15 });
      if (!still) anim(pg, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 420, easing: 'cubic-bezier(.6,0,.2,1)' });
      lyr = lyric(ahl, line, { family: HEAD, weight: 800, lineHeight: 1.02, maxSize: clamp(root.clientHeight * 0.1, 20, 90), gap: 0.24, fill: 0.97, entrance: false });
      if (said >= 0) lyr.light(said);
      after(Math.max(0.5, dur * 0.4), () => {
        const pt = centre(heart);
        glide(pt, 500);
        after(0.55, () => { click(pt); heart.classList.add('on'); });
      });
    });
  }

  function buildSocial(line) {
    const e = newSeg('social');
    artIn(el('div', 'bgpic', e), { scale: 1.3 });
    const feed = el('div', 'feed', e);
    const main = el('div', 'post main', feed);
    const official = line.isChorus || chance(0.3);
    const [h, c] = official ? ['kopinews', '#d6202a'] : pick(HANDLES);
    const av = el('div', 'av', main, official ? 'KN' : h[0].toUpperCase());
    av.style.background = c;
    const who = el('div', 'who', main, official ? 'Kopi News 24' : h);
    if (official) el('i', 'tick', who, '✓');
    el('span', '', who, `@${h} · now`);
    const txt = el('div', 'txt', main);
    const meta = el('div', 'stats', main);
    const rp = el('span', '', meta); el('b', '', rp, String(randi(10, 90))); rp.append(' reposts');
    const hr = el('span', 'hrt', meta); const hN = el('b', '', hr, String(randi(100, 900))); hr.append(' ♥');
    likes = { n: +hN.textContent, e: hN, rate: line.isChorus ? 500 : 80 };
    // the replies are laid out from the start (hidden), so the main post's text keeps its size
    const nR = tallNow() ? 2 : 2;
    const rx = Array.from({ length: nR }, () => {
      const [hh, cc] = pick(HANDLES);
      const p = el('div', 'post rx', feed);
      const a = el('div', 'av', p, hh[0].toUpperCase()); a.style.background = cc;
      const w = el('div', 'who', p, hh); el('span', '', w, '· replying');
      // typing dots until the reply lands
      const t = el('div', 'typ', p); t.style.gridColumn = '2';
      el('i', '', t); el('i', '', t); el('i', '', t);
      p.react = pick(REACTS); p.typ = t;
      return p;
    });
    // on wide screens, what's trending runs down the side, so the feed never sits alone
    if (!tallNow()) {
      const tr = el('div', 'trend', e);
      el('h4', '', tr, 'Trending');
      const ws = (line.words || line.text.split(/\s+/)).map((w) => String(w.text ?? w).replace(/[^\p{L}\p{N}']/gu, '')).filter((w) => w.length > 3);
      const top = ws.sort((a, b) => b.length - a.length)[0] || 'kopi';
      const items = [[`#${top}`, `${randi(12, 98)}.${randi(1, 9)}K posts`], [ctx.track?.artists || 'Music', 'Trending in Music'], [pick(['#NightShift', '#KopiO', '#LastTrain', '#Encore']), `${randi(2, 40)}K posts`], [ctx.track?.name || 'New release', 'Music · Trending']];
      items.forEach(([a, b], i) => { const r = el('div', 'tr' + (i ? '' : ' hot'), tr); el('small', '', r, `${i + 1} · ${b}`); el('b', '', r, a); });
    }
    const face = pick([[HEAD, 700], [HEAD, 500], [SERIF, 700]]);
    lyr = lyric(txt, line, { family: face[0], weight: face[1], lineHeight: 1.1, maxSize: clamp(root.clientHeight * 0.085, 18, 76), gap: 0.24, fill: 0.95 });
    const dur = clamp((line.duration || 3000) / 1000, 1.5, 6);
    rx.forEach((p, i) => after(dur * (0.3 + i * 0.25), () => { p.typ.replaceWith(Object.assign(document.createElement('div'), { textContent: p.react, style: 'grid-column:2' })); if (!still) anim(p, [{ transform: 'scale(.98)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); }));
    after(dur * 0.6, () => { hr.classList.add('on'); anim(hr, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 300); likes && (likes.rate *= 3); });
  }

  // the lower-third line must always fit its bar: if a sung word ever pushes it wider, step the size down
  function keepIn() {
    const hd = third?.querySelector('.head .kk-lyric') || third?.querySelector('.head');
    if (!hd) return;
    let fs = parseFloat(hd.style.fontSize) || 0;
    for (let i = 0; i < 8 && fs > 12 && (hd.scrollWidth > hd.clientWidth + 1 || hd.scrollHeight > hd.clientHeight + 1); i++) { fs *= 0.93; hd.style.fontSize = fs + 'px'; }
  }
  // ---- a lower third, in one of several house styles
  async function makeThird(line, kind, o = {}) {
    const tall = tallNow();
    let st = o.style ?? pick(STYLES);
    if (o.style === undefined) while (st === lastStyle) st = pick(STYLES);
    lastStyle = st;
    const pos = o.pos ?? (kind === 'graphic' && chance(0.6) ? 'up' : kind !== 'graphic' && !tall ? 'left' : '');
    const t = el('div', `third ${pos} ${st}${o.quote ? ' quote' : ''}`, root);
    const row = el('div', 'tagrow', t);
    const tagText = o.tag ?? (line.isChorus ? 'BREAKING' : line.isLast ? 'JUST IN' : pick(TAGS));
    el('span', 'tag' + (line.isChorus ? '' : ' blue'), row, tagText);
    if (o.name) el('span', 'name', row, o.name);
    else el('span', 'loc', row, o.loc ?? pick(['LIVE', 'KOPITIAM SQ.', 'DOWNTOWN', 'STUDIO 4', 'HARBOUR RD.']));
    const hd = el('div', 'head ' + (st ? '' : line.isChorus ? pick(['red', '', 'red']) : pick(['', '', 'navy', 'gold'])), t);
    hd.style.setProperty('--hero', hd.classList.contains('red') || hd.classList.contains('navy') ? '#ffcf2e' : '#d6202a');
    hd.style.setProperty('--hh', Math.round(clamp(root.clientHeight * (tall ? 0.2 : 0.17), 70, 200)) + 'px');
    const sub = el('div', 'sub', t);
    el('b', '', sub, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    el('span', '', sub, o.sub ?? (line.isChorus ? 'Reports say it’s happening again' : pick(SUBS)));
    third = t;
    const face = st === 's-cut' ? pick([[STRAP, 700, true, false], [SERIF, 900, false, false], [HEAD, 800, false, false], [COND, 700, true, false]])
      : st === 's-tape' ? pick([[SERIF, 900, false, true], [STRAP, 700, true, false]])
      : st === 's-slant' || st === 's-tab' ? [STRAP, 700, true, false]
      : st === 's-glass' ? [COND, 700, false, false]
        : st === 's-serif' ? [SERIF, 700, false, true]
          : pick([[HEAD, 800, false, false], [HEAD, 800, false, false], [STRAP, 700, true, false], [SERIF, 900, false, false]]);
    await fontReady(face[0], face[1]);
    if (third !== t) { t.remove(); return; }
    // fill leaves room for the sung keyword's pop, so the line never runs past the bar
    lyr = lyric(hd, line, { family: face[0], weight: face[1], upper: face[2], lineHeight: 1.04, maxSize: clamp(root.clientHeight * 0.09, 24, 86) * rand(0.85, 1), gap: 0.28, fill: 0.82 });
    if (face[3]) hd.style.fontStyle = 'italic';
    if (st === 's-cut') hd.querySelectorAll('.lw').forEach((w) => {
      const slip = pick(SLIPS), dark = ['#14a3a0', '#ff2e88', '#e0242e', '#1d4fd8'].includes(slip);
      w.style.cssText += `;--slip:${slip};--ink:${dark ? '#fff' : '#111014'};--rot:${rand(-4, 4).toFixed(1)}deg;--cut:${cutPath(4)}`;
    });
    if (st === 's-tape') { tape(t, { x: rand(8, 20), y: 30, w: '8vmin' }); tape(t, { x: rand(80, 92), y: 32, w: '8vmin' }); }
    if (said >= 0) lyr.light(said);
    keepIn(); setTimeout(keepIn, 400);
    anim(hd, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
    anim(row, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    anim(sub, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 450, fill: 'backwards' });
  }

  function pickSeg(line, chorusStart) {
    if (chorusStart) { segLeft = randi(0, 1); return 'studio'; }
    if (segLeft > 0 && !(line.isChorus && segKind === 'field')) { segLeft--; return segKind; }
    let k;
    if (line.isChorus) k = pick(['studio', 'studio', 'stadium', 'social', 'split', 'paper', 'wxmap']);
    else {
      if (!segDeck.length) segDeck = shuffle([...SEGS, 'studio', 'studio']);
      k = segDeck.pop();
      if (k === segKind && segDeck.length) k = segDeck.pop();
    }
    segLeft = k === 'field' || k === 'split' || k === 'stadium' || k === 'archive' ? randi(1, 2) : k === 'studio' ? randi(0, 2) : randi(0, 1);
    return k;
  }

  async function onLine(line) {
    pics.line(line);
    const alive = seq.next();
    tq = tq.filter((q) => q.keep);
    clock();
    if (third) { const t = third; anim(t, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(30%)', opacity: 0 }], 260).finished.then(() => t.remove(), () => t.remove()); third = null; }
    lyr = null;
    if (map) { const m = map; anim(m, [{ opacity: 1 }, { opacity: 0 }], 300).finished.then(() => m.remove(), () => m.remove()); map = null; }
    const pl = line.prevLine;
    if (pl && !pl.isGap && !past.includes(pl.text)) { past.push(pl.text); refreshBelt(); }
    if (line.isGap) {
      dropSeg(); segKind = 'studio'; segLeft = 0;
      map = el('div', 'map', root);
      map.innerHTML = LAND;
      el('div', 'ttl', map, 'WEATHER TONIGHT');
      const cl = el('div', 'cloud', map);
      Object.assign(cl.style, { left: '10%', top: '20%' });
      anim(cl, [{ transform: 'translateX(0)' }, { transform: 'translateX(40vw)' }], { duration: 9000, easing: 'linear' });
      [['32°', 'Sunny', 22, 40], ['27°', 'Cloudy', 50, 26], ['24°', 'Showers', 66, 52], ['29°', 'Storms', 38, 60]].forEach(([tt, d, x, y], i) => {
        const ic = el('div', 'temp', map, tt);
        el('small', '', ic, d);
        Object.assign(ic.style, { left: x + '%', top: y + '%' });
        anim(ic, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 400, delay: 200 + i * 180, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' });
      });
      return;
    }
    const chorusStart = line.isChorus && !pl?.isChorus;
    if (chorusStart && !still) sting();
    const kind = pickSeg(line, chorusStart);
    await fontsIn; await fontsX;
    await Promise.all([fontReady(HEAD, 800), fontReady(STRAP, 700), fontReady(COND, 700), fontReady(SERIF, 900), fontReady(BLACK)]);
    if (!alive()) return;

    if (kind === 'studio') {
      dropSeg(); segKind = 'studio';
      const shot = line.isChorus ? (chorusStart ? 'wide' : pick(['close', 'graphic'])) : SHOTS[shotI++ % SHOTS.length];
      if (chorusStart) after(0.7, () => alive() && cut(shot)); else cut(shot);
      const tagText = line.isChorus ? 'BREAKING' : line.isLast ? 'JUST IN' : pick(TAGS);
      otsCap.textContent = tagText;
      if (shot === 'graphic' || line.isChorus) {
        fullBig.textContent = '';
        el('small', '', fullBig, line.isChorus ? 'BREAKING NEWS' : 'SPECIAL REPORT');
        fullBig.append(ctx.track?.name || 'Tonight');
      }
      return makeThird(line, shot, { tag: tagText });
    }
    if (kind === 'field') {
      if (segKind !== 'field' || !seg) buildField();
      return makeThird(line, 'field', { style: pick(['s-slant', 's-glass', '']), tag: pick(['ON THE GROUND', 'LIVE', 'DEVELOPING']), loc: pick(['REPORTING LIVE', 'IN THE RAIN', 'OUTSIDE NOW']), pos: '' });
    }
    if (kind === 'split') {
      if (segKind !== 'split' || !seg) buildSplit();
      const who = turn++ % 2;
      seg.panes?.forEach((p, i) => p.classList.toggle('talk', i === who));
      return makeThird(line, 'split', { style: pick(['s-glass', 's-serif', '']), quote: true, tag: who ? 'INTERVIEW' : 'Q', name: who ? (ctx.track?.artists || 'Our guest') : 'Anchor', sub: who ? 'Speaking to Kopi News' : 'Asked tonight', pos: '' });
    }
    if (kind === 'wxmap') return buildMap(line);
    if (kind === 'paper') { buildPaper(line); if (said >= 0) lyr.light(said); return; }
    if (kind === 'web') return buildWeb(line);
    if (kind === 'social') { buildSocial(line); if (said >= 0) lyr.light(said); return; }
    if (kind === 'archive') { buildArchive(line); if (said >= 0) lyr.light(said); return; }
    if (kind === 'stadium') { buildStadium(line); if (said >= 0) lyr.light(said); if (line.isChorus) firework(); }
  }

  return {
    meta: 'none',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); nod = 1; keepIn(); },
    onBeat(b) { if (b.bar === 0) anim(live, [{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], 300); if (segKind === 'stadium' && seg?.crowd && !still) anim(seg.crowd, [{ transform: 'translateY(0)' }, { transform: `translateY(${b.bar === 0 ? -9 : -4}px)`, offset: 0.3 }, { transform: 'translateY(0)' }], { duration: 320, easing: 'ease-out' }); if (segKind === 'stadium' && (b.bar === 0 || (b.level > 0.7 && chance(0.4)))) firework(); },
    onTick({ dt }) {
      if (!dt) return;
      sc += dt;
      if (tq.length) { const due = tq.filter((q) => q.t <= sc); if (due.length) { tq = tq.filter((q) => q.t > sc); due.forEach((q) => { try { q.fn(); } catch (e) { console.error(e); } }); } }
      camT += dt;
      nod *= Math.pow(0.05, dt);
      head.style.transform = `rotate(${(Math.sin(camT * 1.7) * 2 + nod * 3).toFixed(2)}deg)`;
      if (camFrom && !still) {
        const k = Math.min(1, camT / 9);
        const e = 1 - Math.pow(1 - k, 2);
        const s = camFrom.s + (camTo.s - camFrom.s) * e, x = camFrom.x + (camTo.x - camFrom.x) * e, y = camFrom.y;
        set.style.transform = `scale(${s.toFixed(4)}) translate(${x.toFixed(2)}%, ${y.toFixed(2)}%)`;
      }
      // the field camera is handheld
      if (seg?.inner && !still) seg.inner.style.transform = `translate(${(Math.sin(sc * 1.3) * 0.5 + Math.sin(sc * 3.1) * 0.25).toFixed(2)}%, ${(Math.sin(sc * 1.7) * 0.4 + Math.cos(sc * 2.6) * 0.2).toFixed(2)}%) rotate(${(Math.sin(sc * 0.9) * 0.4).toFixed(2)}deg)`;
      if (likes) { likes.n += likes.rate * dt * rand(0.5, 1.5); likes.e.textContent = likes.n >= 1000 ? (likes.n / 1000).toFixed(1) + 'K' : String(Math.round(likes.n)); }
      void logoTv;
    },
    onPause(p) {
      if (p) root.getAnimations({ subtree: true }).forEach((a) => { if (a.playState === 'running') { a.pause(); held.add(a); } });
      else { held.forEach((a) => { try { a.play(); } catch {} }); held.clear(); }
    },
    onTrack() { setTrack(); past.length = 0; refreshBelt(); dropSeg(); segKind = 'studio'; segLeft = 0; segDeck = []; },
    onColors() { chanEl.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'KOPI NEWS'; },
    destroy() { seq.cancel(); beltAnim?.cancel(); mkAnim?.cancel(); ro.disconnect(); tq = []; held.clear(); },
  };
}
