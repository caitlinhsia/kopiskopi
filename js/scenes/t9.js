// Brick Phone: the bedside table at night. A chunky keypad phone, close up,
// and a pager lying beside it on the wood. Most lines get thumbed out on the
// phone (keys glow, letters cycle through the multi-tap before they land,
// old messages scroll up the green screen, every sent line gets a progress
// bar). Short lines and the start of each chorus beep in on the pager
// instead: it buzzes and creeps across the table, throws green light on the
// wood, flashes a numeric code first when it's urgent. Whichever one is
// talking leans forward; the other dims. In the instrumental gaps you play
// snake.
import { el, css, anim, rand, pick, chance, sequencer, clamp, svg, useFonts } from './lib.js';

css('t9', `
.sc-t9 { overflow: hidden; background: repeating-linear-gradient(92deg, #4a2c1a 0 9px, #53321e 9px 16px, #432717 16px 30px); }
.sc-t9 .grain { position: absolute; inset: 0; background: radial-gradient(ellipse at 30% 25%, rgba(255,200,140,.2), rgba(0,0,0,.6) 78%); }
.sc-t9 .lamp { position: absolute; left: -12vmin; top: -12vmin; width: 62vmin; height: 62vmin; border-radius: 50%; background: radial-gradient(circle, rgba(255,210,140,.22), transparent 65%); pointer-events: none; }
.sc-t9 .rig { position: absolute; left: var(--px, 50%); top: var(--top, 3%); width: var(--pw); translate: -50% 0; rotate: var(--rz, -4deg); z-index: 2; }
.sc-t9 .rig, .sc-t9 .pgr { transition: rotate 1.4s cubic-bezier(.22,1,.36,1), translate 1.4s cubic-bezier(.22,1,.36,1), scale 1.4s cubic-bezier(.22,1,.36,1), filter .8s; }
.sc-t9 .dim { filter: brightness(.55) saturate(.8); }
.sc-t9 .clock { position: absolute; z-index: 1; font: 400 var(--cs) / 1 'VT323', monospace; color: #ff3b2a; text-shadow: 0 0 .25em rgba(255,60,40,.7); padding: .12em .25em; background: #110807; border-radius: .12em; box-shadow: 0 1.5vmin 3vmin rgba(0,0,0,.6), inset 0 0 0 .05em #2a1210; letter-spacing: .04em; }
/* the pager */
.sc-t9 .pgr { position: absolute; left: var(--gx); top: var(--gy); width: var(--dw); z-index: 3; rotate: var(--gr, 6deg); }
.sc-t9 .pool { position: absolute; left: 50%; top: 50%; width: 160%; aspect-ratio: 1.6; translate: -50% -50%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(ellipse, rgba(170,255,110,.4), transparent 62%); opacity: 0; transition: opacity .35s; mix-blend-mode: screen; }
.sc-t9 .pgr.lit .pool { opacity: 1; }
.sc-t9 .pgr.amber .pool { background: radial-gradient(ellipse, rgba(255,200,90,.4), transparent 62%); } .sc-t9 .pgr.ice .pool { background: radial-gradient(ellipse, rgba(140,220,255,.4), transparent 62%); }
.sc-t9 .dev { position: relative; width: 100%; aspect-ratio: var(--da, 2.3); border-radius: calc(var(--dw) * .07);
  background: linear-gradient(170deg, #3a3e44, #1c1e22 45%, #121316); box-shadow: 0 calc(var(--dw) * .06) calc(var(--dw) * .1) rgba(0,0,0,.65), 0 2px 4px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.14), inset 0 -3px 0 rgba(0,0,0,.4);
  transition: translate 1.4s cubic-bezier(.2,.8,.2,1), rotate 1.4s cubic-bezier(.2,.8,.2,1); }
.sc-t9 .dev::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(circle, rgba(255,255,255,.05) 1px, transparent 1.4px) 0 0 / 5px 5px; pointer-events: none; }
.sc-t9 .clip { position: absolute; left: 26%; right: 26%; top: -5%; height: 11%; border-radius: 6px 6px 2px 2px; background: linear-gradient(#26282c, #0b0c0e); }
.sc-t9 .win { position: absolute; left: 6%; right: 6%; top: 12%; height: 58%; border-radius: calc(var(--dw) * .03); background: #0d0f0d; padding: 2.2% 3%; box-shadow: inset 0 0 0 3px #050505; }
.sc-t9 .plcd { position: relative; width: 100%; height: 100%; border-radius: 4px; overflow: hidden; background: #7fae5a; color: #142410;
  box-shadow: inset 0 0 calc(var(--dw) * .05) rgba(20,40,10,.55); transition: background .25s, box-shadow .25s; font: 400 var(--pfs, 40px)/1 'VT323', monospace; }
.sc-t9 .plcd.urgent { animation: t9-flash .5s steps(1) 4; }
@keyframes t9-flash { 50% { background: #e2ffb8; } }
.sc-t9 .plcd.lit { background: #b6f27a; box-shadow: inset 0 0 calc(var(--dw) * .05) rgba(20,40,10,.3), 0 0 calc(var(--dw) * .08) rgba(160,255,100,.6); }
.sc-t9 .plcd.amber { --lit: #ffc95a; color: #3a2004; } .sc-t9 .plcd.ice { --lit: #9fe6ff; color: #062a3a; }
.sc-t9 .plcd.amber.lit, .sc-t9 .plcd.ice.lit { background: var(--lit); box-shadow: inset 0 0 calc(var(--dw) * .05) rgba(0,0,0,.25), 0 0 calc(var(--dw) * .08) var(--lit); }
.sc-t9 .plcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(20,40,10,.14) 56%) 0 0 / 4px 4px; pointer-events: none; }
.sc-t9 .prows { position: absolute; inset: 14% 3% 12%; display: flex; flex-direction: column; justify-content: center; gap: .08em; white-space: pre; letter-spacing: .04em; }
.sc-t9 .prows.f-px { font-family: 'Silkscreen', monospace; font-size: .62em; letter-spacing: .02em; }
.sc-t9 .prows.f-big { font-size: 1.2em; }
.sc-t9 .prows.a-c { align-items: center; } .sc-t9 .prows.a-r { align-items: flex-end; }
.sc-t9 .prows .code { font-size: 1.4em; letter-spacing: .18em; }
.sc-t9 .ptop, .sc-t9 .pbot { position: absolute; left: 3%; right: 3%; display: flex; justify-content: space-between; align-items: center; font-size: .4em; opacity: .85; gap: .6em; }
.sc-t9 .ptop { top: 4%; } .sc-t9 .pbot { bottom: 3%; font-size: .34em; opacity: .7; }
.sc-t9 .ptop span { display: flex; align-items: center; gap: .35em; }
.sc-t9 .ptop svg { height: .8em; fill: none; stroke: currentColor; stroke-width: 2.4; }
.sc-t9 .pbtn { position: absolute; bottom: 9%; width: 11%; height: 12%; border-radius: calc(var(--dw) * .02); background: linear-gradient(#5b6168, #2c3035); box-shadow: 0 2px 0 #0c0d0f, inset 0 1px 0 rgba(255,255,255,.2); transition: translate .08s, box-shadow .08s; }
.sc-t9 .pbtn.down { translate: 0 2px; box-shadow: 0 0 0 #0c0d0f; }
.sc-t9 .led { position: absolute; right: 7%; bottom: 13%; width: 2.2%; aspect-ratio: 1; border-radius: 50%; background: #3a0b08; }
.sc-t9 .led.on { background: #ff3a24; box-shadow: 0 0 10px #ff3a24; }
.sc-t9 .pbrand { position: absolute; left: 7%; bottom: 12%; color: #6b7178; font: 700 calc(var(--dw) * .028) 'Schibsted Grotesk', sans-serif; letter-spacing: .3em; }
.sc-t9 .phone { position: relative; width: 100%; aspect-ratio: 1 / 2.15; border-radius: 22% 22% 17% 17% / 10% 10% 8% 8%;
  background: linear-gradient(90deg, #1d2226, #4a535b 14%, #3b434a 55%, #262c31 85%, #15191c);
  box-shadow: calc(var(--pw) * -.04) calc(var(--pw) * .1) calc(var(--pw) * .14) rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.18), inset 0 -3px 0 rgba(0,0,0,.4); }
.sc-t9 .phone::before { content: ''; position: absolute; left: 6%; top: 2%; width: 20%; height: 60%; border-radius: 50%; background: linear-gradient(90deg, rgba(255,255,255,.1), transparent); filter: blur(4px); pointer-events: none; }
.sc-t9 .ant { position: absolute; right: 12%; bottom: 99%; width: 11%; height: calc(var(--pw) * .2); border-radius: 40% 40% 10% 10% / 20% 20% 5% 5%; background: linear-gradient(90deg, #15181b, #3a4147, #15181b); box-shadow: inset 0 3px 0 rgba(255,255,255,.12); }
.sc-t9 .ear { position: absolute; left: 50%; top: 3.2%; width: 26%; height: 1.4%; translate: -50% 0; border-radius: 99px; background: repeating-linear-gradient(90deg, #0b0d0f 0 3px, #22272b 3px 5px); box-shadow: inset 0 1px 2px #000; }
.sc-t9 .brand { position: absolute; left: 0; right: 0; top: 5.2%; text-align: center; font: 700 calc(var(--pw) * .032) / 1 'Inter Tight', sans-serif; letter-spacing: .35em; color: #8c97a0; }
.sc-t9 .bezel { position: absolute; left: 9%; right: 9%; top: 8%; height: 33%; border-radius: 9%; background: linear-gradient(#0f1214, #1c2125); padding: 5.5%; box-shadow: inset 0 2px 6px #000, 0 1px 0 rgba(255,255,255,.12); }
.sc-t9 .lcd { position: relative; width: 100%; height: 100%; border-radius: 3%; overflow: hidden; color: #17220f; font: 400 var(--fs, 28px)/1.02 'VT323', monospace;
  background: #87a067; box-shadow: inset 0 0 calc(var(--pw) * .05) rgba(30,45,15,.7); transition: background .5s, box-shadow .5s; }
.sc-t9 .lcd.lit { background: #b6dc7a; box-shadow: inset 0 0 calc(var(--pw) * .04) rgba(40,70,10,.45), 0 0 calc(var(--pw) * .06) rgba(170,255,90,.35); }
.sc-t9 .lcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(30,45,15,.14) 56%) 0 0 / 3px 3px, linear-gradient(160deg, rgba(255,255,255,.18), transparent 40%); pointer-events: none; z-index: 5; }
.sc-t9 .bar { display: flex; justify-content: space-between; align-items: center; padding: .08em .3em 0; height: 1.05em; font-size: .7em; }
.sc-t9 .sig, .sc-t9 .bat { display: flex; gap: 2px; align-items: flex-end; height: .75em; }
.sc-t9 .sig i { width: .2em; background: #17220f; transition: opacity .3s; }
.sc-t9 .bat { align-items: stretch; width: 1.5em; padding: 2px; border: 2px solid #17220f; border-radius: 2px; position: relative; gap: 1px; }
.sc-t9 .bat::after { content: ''; position: absolute; right: -5px; top: 25%; height: 50%; width: 3px; background: #17220f; }
.sc-t9 .bat i { flex: 1; background: #17220f; }
.sc-t9 .ttl { font-family: 'VT323', monospace; letter-spacing: .02em; }
.sc-t9 .msgs { position: absolute; left: .32em; right: .32em; top: 1.25em; bottom: 1.15em; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
.sc-t9 .msg { margin-top: .25em; word-wrap: break-word; }
.sc-t9 .msg.old { opacity: .4; font-size: .8em; }
.sc-t9 .msg.in { padding: .05em .25em; background: #17220f; color: #b6dc7a; border-radius: 2px; }
.sc-t9 .msg.old.in { background: none; color: inherit; border-left: 3px solid #17220f; }
.sc-t9 .msg.f-px { font-family: 'Silkscreen', monospace; font-size: .78em; line-height: 1.2; letter-spacing: .02em; }
.sc-t9 .msg.f-8b { font-family: 'Press Start 2P', monospace; font-size: .5em; line-height: 1.5; }
.sc-t9 .msg.f-big { font-size: 1.35em; line-height: .95; }
.sc-t9 .msg.c-r { text-align: right; } .sc-t9 .msg.c-c { text-align: center; }
.sc-t9 .msg.old[class] { font-size: .7em; line-height: 1.05; }
.sc-t9 .cur { display: inline-block; width: .45em; height: .95em; vertical-align: -.1em; background: #17220f; animation: t9-blink 1s steps(1) infinite; }
@keyframes t9-blink { 50% { opacity: 0; } }
.sc-t9 .soft { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; padding: 0 .32em; height: 1.05em; align-items: center; border-top: 2px solid #17220f; font-size: .7em; background: inherit; z-index: 2; }
.sc-t9 .card { position: absolute; inset: 1.15em 0 1.05em; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .15em; background: inherit; z-index: 3; text-align: center; }
.sc-t9 .card .big { font-size: 2.3em; line-height: .9; }
.sc-t9 .card svg { width: 2.6em; fill: none; stroke: #17220f; stroke-width: 2.2; }
.sc-t9 .prog { width: 70%; height: .45em; border: 2px solid #17220f; padding: 1px; }
.sc-t9 .prog i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #17220f 0 .3em, transparent .3em .4em); }
.sc-t9 canvas.snake { position: absolute; left: 0; top: 1.15em; width: 100%; height: calc(100% - 2.2em); z-index: 3; image-rendering: pixelated; }
.sc-t9 .nav { position: absolute; left: 50%; top: 44.5%; width: 46%; height: 7%; translate: -50% 0; border-radius: 50% / 60%;
  background: radial-gradient(ellipse at 50% 30%, #6c7680, #2b3136 70%); box-shadow: 0 3px 5px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.2); }
.sc-t9 .nav::after { content: ''; position: absolute; left: 30%; right: 30%; top: 30%; bottom: 30%; border-radius: 50%; background: linear-gradient(#4b545c, #2a3035); }
.sc-t9 .sk { position: absolute; top: 45%; width: 14%; height: 4.5%; border-radius: 40%; background: linear-gradient(#5b646c, #30363b); box-shadow: 0 3px 4px rgba(0,0,0,.45); }
.sc-t9 .keys { position: absolute; left: 11%; right: 11%; top: 55%; bottom: 5%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4.5% 7%; }
.sc-t9 .key { border-radius: 42% 42% 50% 50% / 55% 55% 45% 45%; color: #24292d; display: flex; flex-direction: column; align-items: center; justify-content: center;
  font: 700 calc(var(--kw) * .3)/1 'Schibsted Grotesk', sans-serif; background: linear-gradient(#eef0f1, #b4babf);
  box-shadow: 0 calc(var(--kw) * .05) 0 #646b70, 0 calc(var(--kw) * .09) calc(var(--kw) * .1) rgba(0,0,0,.45), inset 0 2px 0 #fff; transition: background .12s, transform .07s, box-shadow .07s, color .3s; }
.sc-t9 .key small { font-size: .42em; letter-spacing: .12em; color: #59616a; margin-top: .1em; }
.sc-t9 .phone.lit .key { color: #2c5e10; box-shadow: 0 calc(var(--kw) * .05) 0 #646b70, 0 calc(var(--kw) * .09) calc(var(--kw) * .1) rgba(0,0,0,.45), inset 0 2px 0 #fff, 0 0 calc(var(--kw) * .12) rgba(150,255,80,.35); }
.sc-t9 .key.on { background: linear-gradient(#e2ffb4, #9fdc5e); transform: translateY(calc(var(--kw) * .045)); box-shadow: 0 calc(var(--kw) * .008) 0 #646b70, 0 0 calc(var(--kw) * .25) #b7ff6a; }
.sc-t9 .ring { position: absolute; right: 2%; top: 4%; width: 34%; aspect-ratio: 1; pointer-events: none; overflow: visible; }
.sc-t9 .ring path { fill: none; stroke: rgba(210,255,170,.85); stroke-width: 5; stroke-linecap: round; opacity: 0; }
@media (prefers-reduced-motion: reduce) { .sc-t9 .cur { animation: none; } }
`);

const KEYS = [['1', '.,!?\'1'], ['2', 'abc2'], ['3', 'def3'], ['4', 'ghi4'], ['5', 'jkl5'], ['6', 'mno6'], ['7', 'pqrs7'], ['8', 'tuv8'], ['9', 'wxyz9'], ['*', '+*'], ['0', ' 0'], ['#', '#']];
const ENV = 'M4 8h40v26H4zM4 8l20 15 20-15';

export default function t9(root, ctx) {
  root.classList.add('sc-t9');
  useFonts('Silkscreen');
  el('div', 'grain', root);
  el('div', 'lamp', root);
  const clock = el('div', 'clock', root);
  const rig = el('div', 'rig', root);
  const phone = el('div', 'phone', rig);
  el('div', 'ant', phone);
  el('div', 'ear', phone);
  el('div', 'brand', phone, 'KOPITEL');
  const bezel = el('div', 'bezel', phone);
  const lcd = el('div', 'lcd', bezel);
  const bar = el('div', 'bar', lcd);
  const sig = el('span', 'sig', bar);
  const sigBars = [3, 5, 7, 9].map((h) => { const i = el('i', '', sig); i.style.height = h * 10 + '%'; return i; });
  const title = el('span', 'ttl', bar, 'KOPI TEL');
  const bat = el('span', 'bat', bar);
  const batBars = [0, 1, 2, 3].map(() => el('i', '', bat));
  const msgs = el('div', 'msgs', lcd);
  const soft = el('div', 'soft', lcd);
  const softL = el('span', '', soft, 'Options'), softR = el('span', '', soft, 'Back');
  el('div', 'nav', phone);
  el('div', 'sk', phone).style.left = '12%';
  el('div', 'sk', phone).style.right = '12%';
  const keys = el('div', 'keys', phone);
  const keyEls = {};
  KEYS.forEach(([n, l]) => { const k = el('div', 'key', keys); k.append(n); el('small', '', k, l.replace(/\d|[*#]/g, '').trim().toUpperCase().slice(0, 4) || (n === '0' ? '␣' : ' ')); keyEls[n] = k; for (const c of l) keyEls[c] = keyEls[c] || k; });
  const ring = svg('svg', { class: 'ring', viewBox: '0 0 100 100' }, rig);
  const arcs = [20, 34, 48].map((r) => svg('path', { d: `M${50 - r * 0.2} ${50 - r} A ${r} ${r} 0 0 1 ${50 + r} ${50 + r * 0.2}` }, ring));

  // the pager on the table
  const pgr = el('div', 'pgr', root);
  el('div', 'pool', pgr);
  const dev = el('div', 'dev', pgr);
  el('div', 'clip', dev);
  const plcd = el('div', 'plcd', el('div', 'win', dev));
  const ptop = el('div', 'ptop', plcd);
  const pl = el('span', '', ptop), pm = el('span', '', ptop), pr = el('span', '', ptop);
  const prows = el('div', 'prows', plcd);
  const pbot = el('div', 'pbot', plcd);
  const pbl = el('span', '', pbot), pbr = el('span', '', pbot);
  const pbtns = [38, 52].map((x) => { const b = el('div', 'pbtn', dev); b.style.left = x + '%'; return b; });
  el('div', 'pbrand', dev, 'BEEP·2');
  const led = el('div', 'led', dev);
  const BELL = '<svg viewBox="0 0 24 24"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5zM10 20h4"/></svg>';
  const PENV = '<svg viewBox="0 0 24 24"><path d="M3 6h18v12H3zM3 6l9 7 9-7"/></svg>';
  const CODES = ['143', '07734', '911', '1-4-3', '831', '520'];
  let cols = 16, perPage = 2, drift = 0, pages = 0, phoneT = 0;
  pshow(['', 'NO NEW MSG']);

  const seq = sequencer();
  let card = null, timers = [], last = null, litT = 0, snake = null, playing = true, tall = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function size() {
    const W = root.clientWidth, H = root.clientHeight;
    tall = W < H;
    // a close-up: the keypad runs off the bottom so the screen is big; the pager lies beside it
    const pw = tall ? Math.min(W * 0.8, H * 0.44) : Math.min(W * 0.34, H * 0.62);
    const dw = tall ? W * 0.9 : Math.min(W * 0.5, H * 1.05);
    root.style.setProperty('--pw', pw + 'px');
    root.style.setProperty('--px', tall ? '50%' : '29%');
    root.style.setProperty('--top', tall ? '4%' : '6%');
    root.style.setProperty('--rz', tall ? '-2deg' : '-5deg');
    root.style.setProperty('--dw', dw + 'px');
    root.style.setProperty('--da', tall ? '2' : '2.3');
    root.style.setProperty('--gx', tall ? (W - dw) / 2 + 'px' : W * 0.47 + 'px');
    root.style.setProperty('--gy', tall ? H - dw / 2 - H * 0.05 + 'px' : H * 0.44 + 'px');
    root.style.setProperty('--gr', tall ? '-3deg' : '5deg');
    root.style.setProperty('--cs', (tall ? W * 0.09 : Math.min(W, H) * 0.075) + 'px');
    Object.assign(clock.style, { right: '5%', top: '7%', display: tall ? 'none' : '' });
    requestAnimationFrame(() => {
      lcd.style.setProperty('--fs', clamp(lcd.clientWidth / 9.5, 16, 64) + 'px');
      keys.style.setProperty('--kw', keys.clientWidth / 3 + 'px');
      const w = plcd.clientWidth, h = plcd.clientHeight;
      perPage = 2;
      const fs = Math.min(h * 0.3, (w * 0.94) / ((tall ? 13 : 16) * 0.55));
      plcd.style.setProperty('--pfs', fs + 'px');
      cols = Math.max(9, Math.floor((w * 0.94) / (fs * 0.52)));
    });
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function wake() { litT = 2.2; lcd.classList.add('lit'); phone.classList.add('lit'); }
  function press(ch) {
    wake();
    const k = keyEls[ch.toLowerCase()] || keyEls['1'];
    k.classList.add('on');
    later(() => k.classList.remove('on'), 95);
  }
  // timers that run on the song's clock, so pausing freezes typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const runDue = (dt) => { tq.t += dt; let guard = 0; while (guard++ < 64) { let i = -1; for (let k = 0; k < tq.q.length; k++) if (tq.q[k].at <= tq.t && (i < 0 || tq.q[k].at < tq.q[i].at)) i = k; if (i < 0) break; const [j] = tq.q.splice(i, 1); try { j.fn(); } catch (e) { console.error(e); } } };
  function clearTimers() { tq.q.length = 0; }
  function showCard(build, ms) {
    card?.remove();
    card = el('div', 'card', lcd);
    build(card);
    if (ms) { const c = card; later(() => { if (card === c) { c.remove(); card = null; } }, ms); }
    return card;
  }

  // the phone buzzes across the desk and the screen says a text came in
  function buzz() {
    wake();
    title.textContent = '1 Message';
    showCard((c) => { const s = svg('svg', { viewBox: '0 0 48 42' }, c); svg('path', { d: ENV }, s); el('div', '', c, 'Message received'); }, 900);
    if (reduce) return;
    const jit = [...Array(14)].map((_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * rand(0.4, 1.2)}%, ${rand(-0.3, 0.3)}%) rotate(${(i % 2 ? 1 : -1) * 0.8}deg)` }));
    anim(phone, [...jit, { transform: 'none' }], { duration: 700, easing: 'linear' });
    arcs.forEach((a, i) => anim(a, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 500, delay: i * 90, iterations: 2 }));
  }

  // snake, for the instrumental: a little grid game on the LCD
  function startSnake() {
    const cv = el('canvas', 'snake', lcd);
    const cols = 22, rows = 11;
    cv.width = cols; cv.height = rows;
    const g = cv.getContext('2d');
    const body = [[5, 5], [4, 5], [3, 5], [2, 5]];
    let dir = [1, 0], food = [14, 4], acc = 0, score = 0;
    const draw = () => {
      g.clearRect(0, 0, cols, rows);
      g.fillStyle = '#17220f';
      body.forEach(([x, y]) => g.fillRect(x, y, 1, 1));
      if ((performance.now() / 250 | 0) % 2) g.fillRect(food[0], food[1], 1, 1);
    };
    snake = {
      cv,
      step(dt) {
        acc += dt;
        if (acc < 0.12) return draw();
        acc = 0;
        const [hx, hy] = body[0];
        // steer toward the food, the way you would with 2 4 6 8
        const want = Math.abs(food[0] - hx) > Math.abs(food[1] - hy) ? [Math.sign(food[0] - hx), 0] : [0, Math.sign(food[1] - hy)];
        if (want[0] !== -dir[0] || want[1] !== -dir[1]) { if (want[0] !== dir[0] || want[1] !== dir[1]) press(want[0] > 0 ? '6' : want[0] < 0 ? '4' : want[1] > 0 ? '8' : '2'); dir = want; }
        const nh = [(hx + dir[0] + cols) % cols, (hy + dir[1] + rows) % rows];
        body.unshift(nh);
        if (nh[0] === food[0] && nh[1] === food[1]) { score += 9; title.textContent = `Score ${score}`; food = [Math.floor(rand(1, cols - 1)), Math.floor(rand(1, rows - 1))]; }
        else body.pop();
        draw();
      },
    };
    title.textContent = 'Score 0';
    softL.textContent = 'Pause'; softR.textContent = 'Exit';
    draw();
  }
  function stopSnake() { snake?.cv.remove(); snake = null; softL.textContent = 'Options'; softR.textContent = 'Back'; }

  // ---- the pager
  const hhmm = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  function wrapCols(text, c) {
    const out = [''];
    for (const w of text.toUpperCase().split(/\s+/).filter(Boolean)) {
      const cur = out[out.length - 1];
      if (!cur) out[out.length - 1] = w.slice(0, c);
      else if (cur.length + 1 + w.length <= c) out[out.length - 1] = cur + ' ' + w;
      else out.push(w.slice(0, c));
    }
    return out;
  }
  function pshow(rows) { prows.textContent = ''; rows.forEach((r) => el('div', '', prows, r || ' ')); }
  function pbuzz(strong) {
    led.classList.add('on');
    later(() => led.classList.remove('on'), strong ? 900 : 400);
    if (reduce) return;
    const dx = rand(-1, 1) * (strong ? 2.5 : 1.2);
    anim(dev, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ transform: `translate(${i === 8 ? dx : (i % 2 ? 1 : -1) * (strong ? 6 : 3)}px, ${(i % 3) - 1}px) rotate(${(i % 2 ? 0.6 : -0.6) * (strong ? 1.5 : 1)}deg)` })), { duration: strong ? 520 : 320 });
    // each buzz walks it a little further across the table, until a hand nudges it back
    drift = drift > 3 ? 0 : drift + 1;
    dev.style.translate = `${drift * 1.4}% ${drift * (tall ? -1 : 0.6)}%`;
    dev.style.rotate = `${drift * (strong ? -1.4 : -0.9)}deg`;
  }
  function focus(which) {
    rig.classList.toggle('dim', which === 'pager');
    pgr.classList.toggle('dim', which === 'phone');
    if (reduce) return;
    pgr.style.scale = which === 'pager' ? (tall ? '1.04' : '1.1') : '1';
    pgr.style.translate = which === 'pager' ? (tall ? '0 -2%' : '-6% -4%') : '0 0';
  }
  function toPager(l, alive) {
    focus('pager');
    pages++;
    pl.textContent = hhmm();
    pr.innerHTML = `${PENV}${String(pages).padStart(2, '0')}`;
    pm.innerHTML = l.isChorus ? BELL : '';
    pbl.textContent = l.isChorus ? 'URGENT' : `555-${Math.floor(rand(1000, 9999))}`;
    pbr.textContent = `${pages}/${Math.max(pages, 20)}`;
    const b = pbtns[pages % 2]; b.classList.add('down'); later(() => b.classList.remove('down'), 140);
    const face = l.text.length < 16 ? pick(['', 'f-big', 'f-px']) : l.text.length < 30 ? pick(['', '', 'f-px']) : '';
    prows.className = 'prows ' + face + ' ' + pick(['', '', 'a-c', 'a-r']);
    const tint = l.isChorus ? '' : pick(['', '', 'amber', 'ice']);
    ['amber', 'ice'].forEach((t) => { plcd.classList.toggle(t, t === tint); pgr.classList.toggle(t, t === tint); });
    const c = Math.max(7, Math.floor(cols * (face === 'f-big' ? 0.8 : face === 'f-px' ? 0.82 : 1)));
    const rows = wrapCols(l.isChorus ? '* ' + l.text + ' *' : l.text, c);
    const pg = [];
    for (let i = 0; i < rows.length; i += perPage) pg.push(rows.slice(i, i + perPage));
    pbuzz(l.isChorus);
    plcd.classList.add('lit'); pgr.classList.add('lit');
    later(() => { if (alive()) { plcd.classList.toggle('lit', !!l.isChorus); pgr.classList.toggle('lit', !!l.isChorus); } }, l.isChorus ? 2400 : 1500);
    let lead = 0;
    if (l.isChorus && !l.prevLine?.isChorus) {
      // urgent: the numeric code comes first, flashing
      plcd.classList.remove('urgent'); void plcd.offsetWidth; plcd.classList.add('urgent');
      prows.textContent = '';
      el('div', 'code', prows, pick(CODES) + ' ' + pick(CODES));
      lead = Math.min(1100, l.duration * 0.3);
    } else if (!reduce) anim(prows, [{ opacity: 0, filter: 'blur(4px)', transform: `translateX(${pick([-6, 6])}%)` }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 260, easing: 'steps(5)' });
    const per = Math.max(700, (l.duration * 0.92 - lead) / pg.length);
    pg.forEach((p, i) => later(() => {
      if (!alive()) return;
      const full = p.join('\n');
      let k = 0;
      const step = () => { if (!alive()) return; k = Math.min(full.length, k + 3); pshow(full.slice(0, k).split('\n')); if (k < full.length) later(step, 16); };
      step();
    }, lead + i * per));
  }

  // which device says this line: the pager takes chorus openers and some short lines,
  // never more than two in a row so the phone keeps the story
  let pagerRun = 0;
  function route(l) {
    let p = (l.isChorus && !l.prevLine?.isChorus) || (l.text.length <= 26 && chance(0.55)) || (!l.isChorus && chance(0.15));
    if (pagerRun >= 2) p = false;
    if (!p && phoneT >= 4) p = l.text.length <= 48;
    pagerRun = p ? pagerRun + 1 : 0;
    phoneT = p ? 0 : phoneT + 1;
    return p;
  }

  function onLine(l) {
    const alive = seq.next();
    clearTimers();
    stopSnake();
    if (last) { last.el.textContent = last.text; last = null; }
    card?.remove(); card = null;
    msgs.querySelectorAll('.cur').forEach((c) => c.remove());
    msgs.querySelectorAll('.msg').forEach((m) => m.classList.add('old'));
    while (msgs.children.length > 3) msgs.firstChild.remove();
    title.textContent = 'KOPI TEL';
    clock.textContent = hhmm();
    if (l.isGap) {
      focus('phone');
      pshow([hhmm(), 'NO NEW MSG']); plcd.classList.remove('lit'); pgr.classList.remove('lit');
      if (l.duration > 3500) startSnake();
      else showCard((c) => { const d = new Date(); el('div', 'big', c, `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`); }, 0);
      return;
    }
    if (route(l)) { toPager(l, alive); return; }
    focus('phone');
    const incoming = l.isChorus && l.prevLine?.isChorus && !l.prevLine?.prevLine?.isChorus && chance(0.5);
    let delay = 0;
    if (incoming) { buzz(); delay = 950; }
    const fromThem = incoming || (l.isChorus && l.index % 3 === 0);
    later(() => {
      if (!alive()) return;
      // each message its own look: font, size, alignment; the phone at a new angle
      const face = l.isChorus && l.text.length < 26 ? ' f-big' : l.text.length < 22 ? pick(['', ' f-big', ' f-px']) : l.text.length < 40 ? pick(['', '', ' f-px', ' f-8b']) : '';
      const align = fromThem ? '' : pick(['', '', ' c-c', ' c-r']);
      const m = el('div', 'msg' + (fromThem ? ' in' : '') + face + align, msgs);
      if (!reduce) {
        rig.style.rotate = (tall ? rand(-4, 1) : rand(-9, -1)).toFixed(1) + 'deg';
        rig.style.translate = `calc(-50% + ${rand(-4, 4).toFixed(1)}%) ${rand(-2, 2).toFixed(1)}%`;
        rig.style.scale = (l.isChorus ? rand(1.03, 1.08) : rand(0.97, 1.02)).toFixed(3);
        anim(m, [{ opacity: 0, filter: 'blur(3px)', transform: 'translateY(40%)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: fromThem ? 380 : 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      const txt = el('span', '', m);
      last = { el: txt, text: l.text };
      if (fromThem) {
        // a received text appears whole, the screen lit
        txt.textContent = l.text;
        wake();
        title.textContent = 'Inbox';
        return;
      }
      el('span', 'cur', m);
      const chars = [...l.text];
      const span = clamp(l.duration * 0.55 - delay, 400, 3000);
      const per = span / Math.max(1, chars.length);
      title.textContent = '160';
      chars.forEach((ch, i) => later(() => {
        if (!alive()) return;
        press(ch);
        // multi-tap: the earlier letters on the same key flash up first
        const k = KEYS.find(([, ls]) => ls.includes(ch.toLowerCase()));
        const pos = k ? k[1].indexOf(ch.toLowerCase()) : 0;
        if (pos > 0 && per > 60) {
          const prev = k[1][pos - 1];
          const at = txt.textContent.length;
          txt.textContent += ch === ch.toUpperCase() ? prev.toUpperCase() : prev;
          later(() => { if (alive()) { const t = txt.textContent; txt.textContent = t.slice(0, at) + ch + t.slice(at + 1); press(ch); } }, per * 0.45);
        } else txt.textContent += ch;
        title.textContent = String(160 - txt.textContent.length);
      }, i * per));
      // then it sends
      if (l.duration - delay > span + 1100) later(() => {
        if (!alive()) return;
        m.querySelector('.cur')?.remove();
        const c = showCard((c) => { el('div', '', c, 'Sending'); el('i', '', el('div', 'prog', c)); }, 0);
        const bar = c.querySelector('.prog i');
        anim(bar, [{ width: '0%' }, { width: '100%' }], { duration: 650, easing: 'steps(8)', fill: 'forwards' }).finished.then(() => {
          if (!alive() || card !== c) return;
          c.textContent = '';
          const s = svg('svg', { viewBox: '0 0 48 42' }, c); svg('path', { d: ENV }, s);
          el('div', '', c, 'Message sent');
          later(() => { if (card === c) { c.remove(); card = null; } }, 600);
        }, () => {});
      }, span + 250);
    }, delay);
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { if (b.bar === 0 && b.level > 0.8) { led.classList.add('on'); later(() => led.classList.remove('on'), 80); }
      if (b.bar === 0 && !snake) sigBars.forEach((s, i) => (s.style.opacity = i < 2 + Math.floor(rand(0, 3)) ? 1 : 0.2)); },
    onTick({ dt }) {
      runDue(dt);
      if (litT > 0) { litT -= dt; if (litT <= 0) { lcd.classList.remove('lit'); phone.classList.remove('lit'); } }
      snake?.step(dt);
    },
    onPause(paused) { playing = !paused; },
    onTrack() { clearTimers(); stopSnake(); msgs.textContent = ''; card?.remove(); card = null; pages = 0; pshow(['', 'NO NEW MSG']); clock.textContent = hhmm(); focus('phone'); batBars.forEach((b, i) => (b.style.opacity = i < pick([3, 4, 4]) ? 1 : 0.15)); },
    onReset() { clearTimers(); stopSnake(); msgs.textContent = ''; },
    destroy() { seq.cancel(); clearTimers(); ro.disconnect(); },
  };
}
