// Late-Night TV: two in the morning, the only light in the living room is
// the old set. It sits on a low cabinet with the VCR blinking 12:00 under
// it, rabbit ears on top, a lamp and a plant in the shadows, the arm of the
// couch soft in the foreground. The screen's glow washes the wall and
// flickers with the picture. The album art (and the artist's others) is
// whatever's on; each stretch of the song is a channel change, and each
// channel dresses the words its own way: closed captions, a music-video
// credit, a teletext page, a shopping channel's yellow flash, a late movie's
// subtitles. Words appear as they're sung. The chorus pulls the camera in;
// gaps cut to the test card.
import { el, css, anim, rand, pick, chance, sequencer, canvas, lyric, fontReady, useFonts } from './lib.js';
import { artCycler, artFrame } from './art.js';

const BARS = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
const MONO = "'DM Mono', ui-monospace, monospace";
const VT = "'VT323', ui-monospace, monospace";
const VIDEO = "'Inter Tight', system-ui, sans-serif";
const SHOP = "'Bangers', 'Archivo Black', sans-serif";
const MOVIE = "'Courier Prime', 'Courier New', monospace";
const PROGRAMMES = ['cc', 'video', 'teletext', 'movie', 'cc', 'shop'];

css('crt', `
.sc-crt { background: #070506; overflow: hidden; }
.sc-crt .room { position: absolute; inset: -4%; transform-origin: 50% 45%; will-change: transform; }
.sc-crt .wallp { position: absolute; inset: 0 0 24% 0; background: linear-gradient(#17110f, #0e0a09);
  background-image: repeating-linear-gradient(90deg, rgba(255,255,255,.018) 0 2px, transparent 2px 5.5vmin), linear-gradient(#1a1311, #0d0a09); }
.sc-crt .glowwall { position: absolute; inset: 0; mix-blend-mode: screen; pointer-events: none; background: radial-gradient(ellipse 60% 55% at 50% 42%, var(--glow, rgba(120,150,220,.3)), transparent 72%); opacity: calc(var(--gl, .7) * 1.4); }
.sc-crt .floorp { position: absolute; left: 0; right: 0; bottom: 0; height: 24%; background: linear-gradient(#1b130e, #0b0806); }
.sc-crt .floorp::after { content: ''; position: absolute; left: 25%; right: 25%; top: 0; height: 70%; background: radial-gradient(ellipse at 50% 0, var(--glow, rgba(120,150,220,.3)), transparent 70%); opacity: calc(var(--gl, .7) * .6); mix-blend-mode: screen; }
.sc-crt .cab { position: absolute; left: 50%; bottom: 8%; width: calc(var(--tw) * 1.25); height: 14%; translate: -50% 0; background: linear-gradient(#3a2618, #24170f); border-radius: .6vmin;
  box-shadow: inset 0 .4vmin 0 rgba(255,220,180,.12), 0 2vmin 4vmin rgba(0,0,0,.7); }
.sc-crt .cab::before { content: ''; position: absolute; left: 4%; right: 4%; top: 22%; bottom: 18%; background: repeating-linear-gradient(90deg, #1d120b 0 49.6%, #120b07 49.6% 50.4%); border-radius: .3vmin; }
.sc-crt .vcr { position: absolute; left: 50%; top: -38%; width: 58%; height: 38%; translate: -50% 0; background: linear-gradient(#2b2b2e, #18181a); border-radius: .4vmin; box-shadow: 0 .6vmin 1vmin rgba(0,0,0,.5); }
.sc-crt .vcr i { position: absolute; left: 6%; top: 30%; width: 40%; height: 18%; background: #070707; border-radius: .2vmin; }
.sc-crt .vcr b { position: absolute; right: 6%; top: 20%; padding: 0 .3em; background: #0a0a0a; color: #42ff7a; font: 400 calc(var(--tw) * .035) / 1.1 ${VT}; text-shadow: 0 0 4px #42ff7a; }
.sc-crt .set { position: absolute; left: 50%; bottom: calc(8% + 14% + var(--tw) * .045); width: var(--tw); aspect-ratio: 4 / 3.15; translate: -50% 0; padding: 3.2% 3.2% 9%; border-radius: 4% / 5%;
  background: linear-gradient(#5b4433, #3b2a1f); box-shadow: inset 0 .4vmin 0 rgba(255,255,255,.15), 0 4vmin 8vmin -2vmin rgba(0,0,0,.9); }
.sc-crt .ears { position: absolute; left: 50%; bottom: 100%; width: 20%; height: 50%; translate: -50% 0; pointer-events: none; }
.sc-crt .ears::before { content: ''; position: absolute; left: 25%; right: 25%; bottom: 0; height: 12%; border-radius: 50% 50% 0 0; background: #222; }
.sc-crt .ears i { position: absolute; left: 50%; bottom: 8%; width: .45vmin; height: 100%; background: linear-gradient(#bbb, #555); transform-origin: 50% 100%; }
.sc-crt .screen { position: relative; width: 100%; height: 100%; border-radius: 9% / 11%; overflow: hidden; background: #0c0d0c;
  box-shadow: 0 0 0 .8vmin #1a1410, inset 0 0 6vmin rgba(0,0,0,.9); }
.sc-crt .show { position: absolute; inset: -4%; filter: saturate(1.3) contrast(1.1) blur(.6px); transform-origin: 50% 50%; overflow: hidden; isolation: isolate; }
.sc-crt .show.noart .kk-art { display: none; }
.sc-crt .show.noart { background: radial-gradient(circle at 30% 40%, var(--a1, #c46d2b), transparent 50%), radial-gradient(circle at 70% 60%, var(--a2, #2b6dc4), transparent 55%), #111; }
.sc-crt .scan { position: absolute; inset: 0; z-index: 4; background: repeating-linear-gradient(rgba(0,0,0,.28) 0 2px, transparent 2px 4px); pointer-events: none; mix-blend-mode: multiply; }
.sc-crt .glass { position: absolute; inset: 0; z-index: 5; background: radial-gradient(ellipse at 35% 25%, rgba(255,255,255,.14), transparent 40%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.7)); pointer-events: none; }
.sc-crt canvas.static { position: absolute; inset: 0; z-index: 3; width: 100%; height: 100%; opacity: 0; image-rendering: pixelated; }
.sc-crt .prog { position: absolute; inset: 0; z-index: 2; will-change: transform; }
.sc-crt .cc { position: absolute; left: 8%; right: 8%; bottom: 10%; display: flex; flex-direction: column; align-items: center; gap: .25em;
  font: 500 var(--cs, 30px)/1.2 ${MONO}; color: #f4f4f0; letter-spacing: -.02em; }
.sc-crt .cc.top { bottom: auto; top: 10%; }
.sc-crt .cc .row { max-width: 100%; white-space: pre; }
.sc-crt .cc .row.chorus { color: #ffe14a; }
.sc-crt .cc .wd { opacity: 0; padding: .05em 0; } .sc-crt .cc .wd.on { opacity: 1; background: rgba(0,0,0,.86); }
.sc-crt .cc .wd:first-child { padding-left: .4em; } .sc-crt .cc .wd:last-child { padding-right: .4em; }
.sc-crt .video { position: absolute; left: 7%; bottom: 11%; width: 78%; }
.sc-crt .video.r { left: auto; right: 7%; text-align: right; }
.sc-crt .video.r .txt { --ljust: flex-end; --lalign: right; }
.sc-crt .video.t { bottom: auto; top: 10%; }
.sc-crt .video .who { font: 600 calc(var(--cs) * .55) / 1.2 ${VIDEO}; color: #fff; text-shadow: 0 2px 6px rgba(0,0,0,.8); }
.sc-crt .video .who b { display: block; font-weight: 800; }
.sc-crt .video .txt { position: relative; height: calc(var(--cs) * 4.2); margin-top: .4em; color: #fff; --ljust: flex-start; --lalign: left; --ghost: 0; text-shadow: 0 2px 8px rgba(0,0,0,.85), 0 0 2px rgba(0,0,0,.9); font-style: italic; }
.sc-crt .tt { position: absolute; inset: 6% 6%; display: grid; grid-template-rows: auto auto 1fr auto; gap: .3em; font: 400 var(--cs) / 1 ${VT}; color: #fff; background: rgba(0,0,0,.82); padding: .3em .5em; }
.sc-crt .tt .hdr { display: flex; justify-content: space-between; color: #fff; }
.sc-crt .tt .hdr b { font-weight: 400; color: #ffe14a; }
.sc-crt .tt .band { padding: .1em .3em; background: #0033cc; color: #ffe14a; font-size: 1.3em; }
.sc-crt .tt .txt { position: relative; min-height: 0; color: #00ffff; --ljust: flex-start; --lalign: left; --ghost: .15; text-transform: uppercase; }
.sc-crt .tt .foot { display: flex; gap: .4em; font-size: .8em; }
.sc-crt .tt .foot span { flex: 1; padding: 0 .3em; color: #000; }
.sc-crt .movie { position: absolute; left: 8%; right: 8%; bottom: 8%; height: 28%; color: #fdfdf2; --ghost: 0; text-shadow: 0 0 3px #000, 0 2px 4px #000; }
.sc-crt .movie.bars::before, .sc-crt .movie.bars::after { content: none; }
.sc-crt .lb { position: absolute; left: 0; right: 0; height: 12%; z-index: 1; background: #000; }
.sc-crt .shop { position: absolute; left: 6%; right: 6%; top: 10%; height: 54%; color: #ffe14a; --ghost: .15; -webkit-text-stroke: .04em #b5131b; paint-order: stroke fill; text-shadow: .06em .06em 0 #b5131b, .1em .12em .2em rgba(0,0,0,.6); transform: rotate(-4deg); }
.sc-crt .call { position: absolute; right: 6%; bottom: 8%; padding: .2em .6em; background: #b5131b; color: #fff; font: 400 calc(var(--cs) * .9) / 1 ${SHOP}; letter-spacing: .04em; transform: rotate(-4deg); box-shadow: 0 .2em .4em rgba(0,0,0,.5); }
.sc-crt .bars { position: absolute; inset: 0; z-index: 2; display: grid; grid-template-rows: 66% 9% 25%; }
.sc-crt .bars .top { display: grid; grid-template-columns: repeat(7, 1fr); }
.sc-crt .bars .mid { display: grid; grid-template-columns: repeat(7, 1fr); }
.sc-crt .bars .bot { background: linear-gradient(90deg, #0d2a6b 0 18%, #fff 18% 36%, #2b0a5c 36% 54%, #111 54% 100%); }
.sc-crt .bars .card { position: absolute; left: 50%; top: 40%; translate: -50% -50%; padding: .4em .9em; background: #111; color: #fff; border: 3px solid #fff;
  font: 400 var(--cs, 30px) ${VT}; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
.sc-crt .chan { position: absolute; right: 7%; top: 7%; z-index: 6; font: 400 calc(var(--cs) * 1.6) ${VT}; color: #7dff6a; text-shadow: 0 0 6px #7dff6a; }
.sc-crt .vol { position: absolute; left: 10%; right: 10%; bottom: 8%; z-index: 6; display: flex; align-items: center; gap: .4em; font: 400 calc(var(--cs) * .9) ${VT}; color: #7dff6a; text-shadow: 0 0 6px #7dff6a; }
.sc-crt .vol i { flex: 1; height: .5em; background: repeating-linear-gradient(90deg, #7dff6a 0 .4em, transparent .4em .6em); -webkit-mask: linear-gradient(90deg, #000 var(--v), transparent var(--v)); mask: linear-gradient(90deg, #000 var(--v), transparent var(--v)); }
.sc-crt .knobs { position: absolute; left: 0; right: 0; bottom: 2.4%; height: 5%; display: flex; justify-content: flex-end; gap: 3%; padding-right: 6%; }
.sc-crt .knob { aspect-ratio: 1; height: 100%; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #d8c3a5, #6b5440); box-shadow: 0 .3vmin .5vmin rgba(0,0,0,.5); }
.sc-crt .led { position: absolute; left: 6%; bottom: 4.5%; width: 1vmin; height: 1vmin; border-radius: 50%; background: #ff3b2f; box-shadow: 0 0 1vmin #ff3b2f; }
.sc-crt .lampx { position: absolute; left: 7%; bottom: 13%; width: 12vmin; height: 46%; }
.sc-crt .lampx::before { content: ''; position: absolute; left: 50%; bottom: 0; width: .8vmin; height: 70%; translate: -50% 0; background: #120d0b; }
.sc-crt .lampx::after { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 30%; background: #1a1210; clip-path: polygon(20% 0, 80% 0, 100% 100%, 0 100%); box-shadow: inset 0 -1vmin 2vmin rgba(120,150,220,.2); }
.sc-crt .plant { position: absolute; right: 6%; bottom: 13%; width: 16vmin; height: 34%; }
.sc-crt .plant i { position: absolute; left: 50%; bottom: 18%; width: 4vmin; height: 70%; border-radius: 50% 50% 50% 50% / 80% 80% 20% 20%; background: #0d120c; transform-origin: 50% 100%; box-shadow: inset .6vmin 0 1vmin rgba(120,150,220,.15); }
.sc-crt .plant::after { content: ''; position: absolute; left: 25%; right: 25%; bottom: 0; height: 22%; background: #1c130e; clip-path: polygon(0 0, 100% 0, 85% 100%, 15% 100%); }
.sc-crt .couch { position: absolute; left: -6%; bottom: -10%; width: 34%; height: 30%; border-radius: 40% 40% 0 0 / 50% 50% 0 0; background: linear-gradient(#20160f, #0b0806); filter: blur(5px); box-shadow: inset 0 2vmin 3vmin rgba(120,150,220,.12); }
.sc-crt.tall .lampx, .sc-crt.tall .plant { display: none; }
.sc-crt.tall .cab { bottom: 22%; }
.sc-crt.tall .set { bottom: calc(22% + 14% + var(--tw) * .045); }
`);

export default function crt(root, ctx) {
  root.classList.add('sc-crt');
  const room = el('div', 'room', root);
  el('div', 'wallp', room);
  el('div', 'floorp', room);
  el('div', 'glowwall', room);
  el('div', 'lampx', room);
  const plant = el('div', 'plant', room);
  [-34, -12, 8, 28, 46].forEach((a) => { const l = el('i', '', plant); l.style.rotate = a + 'deg'; l.style.height = rand(55, 80) + '%'; });
  const cab = el('div', 'cab', room);
  const vcr = el('div', 'vcr', cab);
  el('i', '', vcr);
  const vcrClock = el('b', '', vcr, '12:00');
  const set = el('div', 'set', room);
  const ears = el('div', 'ears', set);
  const earL = el('i', '', ears), earR = el('i', '', ears);
  earL.style.rotate = '-28deg'; earR.style.rotate = '24deg';
  const screen = el('div', 'screen', set);
  const show = el('div', 'show noart', screen);
  let prog = el('div', 'prog', screen);
  const stat = canvas(screen, 'static');
  el('div', 'scan', screen);
  el('div', 'glass', screen);
  const knobs = el('div', 'knobs', set);
  el('div', 'knob', knobs); el('div', 'knob', knobs);
  const led = el('div', 'led', set);
  el('div', 'couch', root);
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let words = [], lyr = null, said = -1, staticAmt = 0, chan = 3, roll = 0, kick = 0, progI = 0, programme = 'cc', camT = 0, push = 0, pushTo = 0, blink = 0, lum = 0.6;
  const fontsIn = useFonts('Bangers', 'Courier+Prime:wght@400;700');

  function sizes() {
    const h = screen.clientHeight;
    screen.style.setProperty('--cs', Math.max(14, Math.round(h * 0.09)) + 'px');
  }
  new ResizeObserver(sizes).observe(screen);
  const fit = () => {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--tw', Math.round(tall ? W * 0.94 : Math.min(W * 0.66, H * 0.66 * 4 / 3.15)) + 'px');
  };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(root);

  // each new stretch of the song is a new channel: another cover, another look, another programme
  const frame = artFrame(show, { ms: 250 });
  const pics = artCycler(ctx, (url, l, info) => {
    if (!info.first && !info.chorus) channelChange();
    frame(url, l);
  }, { tilt: 3 });
  function setArt() {
    show.classList.toggle('noart', !ctx.track?.artUrl);
    show.style.setProperty('--a1', `rgb(${ctx.accent})`);
    const a = ctx.accent || [120, 150, 220];
    room.style.setProperty('--glow', `rgba(${Math.round(a[0] * 0.5 + 60)},${Math.round(a[1] * 0.5 + 75)},${Math.round(a[2] * 0.5 + 110)},.5)`);
  }
  setArt(); pics.track();

  function channelChange() {
    chan = (chan % 12) + 1;
    staticAmt = 1;
    roll = 1;
    programme = PROGRAMMES[progI++ % PROGRAMMES.length];
    const c = el('div', 'chan', screen, String(chan).padStart(2, '0'));
    setTimeout(() => c.remove(), 1600);
    if (chance(0.35)) {
      const v = el('div', 'vol', screen, 'VOL');
      el('i', '', v).style.setProperty('--v', Math.round(rand(40, 90)) + '%');
      setTimeout(() => v.remove(), 1400);
    }
  }

  function captions(line, top) {
    const cc = el('div', 'cc' + (top ? ' top' : ''), prog);
    const base = Math.max(14, Math.round(screen.clientHeight * 0.09));
    const total = line.words.join(' ').length;
    let cs = base, maxChars = 0;
    for (; cs > 12; cs -= 1) {
      maxChars = Math.max(10, Math.floor((screen.clientWidth * 0.84) / (cs * 0.62 + cs * 0.8 / 40)));
      if (Math.ceil(total * 1.15 / maxChars) <= 3) break;
    }
    cc.style.setProperty('--cs', cs + 'px');
    let row = el('div', 'row' + (line.isChorus ? ' chorus' : ''), cc), len = 0;
    line.words.forEach((w, i) => {
      if (len && len + w.length + 1 > maxChars) { row = el('div', 'row' + (line.isChorus ? ' chorus' : ''), cc); len = 0; }
      const kw = line.kw?.[i];
      const s = el('span', 'wd' + (kw ? ` kw kw-${kw}` : ''), row, (len ? ' ' : '') + w);
      len += w.length + 1;
      words[i] = s;
    });
    if (!line.wordTimes?.length) words.forEach((s) => s.classList.add('on'));
    else words[0]?.classList.add('on');
  }

  async function onLine(line) {
    const alive = seq.next();
    pics.line(line);
    // the old programme blurs away; a fresh layer takes its place, drifting its own way
    const old = prog;
    prog = el('div', 'prog', screen);
    screen.insertBefore(prog, old.nextSibling);
    anim(old, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(5px)' }], { duration: 260, easing: 'ease-in' }).finished.then(() => old.remove(), () => old.remove());
    prog.dx = rand(-1, 1); prog.dy = rand(-0.6, 0.6); prog.t = 0;
    words = []; lyr = null;
    if (line.isGap) {
      const bars = el('div', 'bars', prog);
      const top = el('div', 'top', bars), mid = el('div', 'mid', bars);
      BARS.forEach((c) => (el('div', '', top).style.background = c));
      [...BARS].reverse().forEach((c, i) => (el('div', '', mid).style.background = i % 2 ? '#111' : c));
      el('div', 'bot', bars);
      el('div', 'card', bars, pick(['Please stand by', 'We’ll be right back', 'Intermission']));
      staticAmt = 0.5;
      pushTo = 0;
      return;
    }
    if (line.isChorus) { if (!line.prevLine?.isChorus) channelChange(); else if (chance(0.3)) staticAmt = 0.35; }
    else if (chance(0.15)) staticAmt = 0.35;
    pushTo = line.isChorus ? 1 : 0;
    const pr = line.isChorus ? 'video' : programme;
    if (pr === 'cc') { captions(line, chance(0.3)); const cc = prog.querySelector('.cc'); cc.style.alignItems = pick(['center', 'center', 'flex-start', 'flex-end']); return; }
    await fontsIn;
    const fam = { video: VIDEO, teletext: VT, movie: MOVIE, shop: SHOP }[pr];
    await fontReady(fam, pr === 'video' ? 800 : 400);
    if (!alive()) return;
    const cs = parseFloat(getComputedStyle(screen).getPropertyValue('--cs')) || 30;
    let box, opts;
    if (pr === 'video') {
      const v = el('div', 'video' + (chance(0.4) ? ' r' : '') + (chance(0.3) ? ' t' : ''), prog);
      const who = el('div', 'who', v);
      el('b', '', who, `"${ctx.track?.name || 'Untitled'}"`);
      who.append(ctx.track?.artists || '');
      box = el('div', 'txt', v);
      const vf = pick([VIDEO, VIDEO, "'Playfair Display', serif"]);
      await fontReady(vf, 800);
      opts = { family: vf, weight: 800, lineHeight: 1.05, maxSize: cs * rand(1.8, 2.4), gap: 0.24 };
      box.style.setProperty('--hero', pick(['#ffe14a', '#7fe3ff', '#ff8fb8']));
      anim(v, [{ opacity: 0, transform: 'translateX(-4%)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
    } else if (pr === 'teletext') {
      const tt = el('div', 'tt', prog);
      const hdr = el('div', 'hdr', tt);
      el('span', '', hdr, `P${100 + chan * 7}`);
      el('b', '', hdr, 'KOPIFAX');
      el('span', '', hdr, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      const band = el('div', 'band', tt, pick(['MUSIC', 'NEWS', 'LYRICS', 'TONIGHT']) + ' ' + (ctx.track?.artists || '').toUpperCase().slice(0, 14));
      box = el('div', 'txt', tt);
      const [bb, tc] = pick([['#0033cc', '#00ffff'], ['#cc0000', '#ffff30'], ['#008800', '#ffffff'], ['#aa00aa', '#30ff30']]);
      band.style.background = bb; box.style.color = tc;
      const foot = el('div', 'foot', tt);
      [['#ff3030', 'NEWS'], ['#30ff30', 'SPORT'], ['#ffff30', 'TV'], ['#30ffff', 'INDEX']].forEach(([c, t]) => { const s = el('span', '', foot, t); s.style.background = c; });
      opts = { family: fam, weight: 400, lineHeight: 1, maxSize: cs * 1.6, gap: 0.5, upper: true };
    } else if (pr === 'movie') {
      el('div', 'lb', prog).style.top = '0';
      el('div', 'lb', prog).style.bottom = '0';
      box = el('div', 'movie', prog);
      box.style.color = pick(['#fdfdf2', '#fff27a']);
      opts = { family: fam, weight: 700, lineHeight: 1.15, maxSize: cs * rand(0.9, 1.2), gap: 0.3 };
    } else {
      box = el('div', 'shop', prog);
      box.style.transform = `rotate(${rand(-9, 5).toFixed(1)}deg)`;
      box.style.color = pick(['#ffe14a', '#7fffef', '#ff9ad5']);
      box.style.top = rand(6, 22) + '%';
      el('div', 'call', prog, pick(['CALL NOW!', 'ONLY $19.99', 'LIMITED TIME!', 'ORDER TODAY']));
      opts = { family: fam, weight: 400, lineHeight: 1, maxSize: cs * rand(2, 2.8), gap: 0.22, upper: true };
    }
    lyr = lyric(box, line, opts);
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'none',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) words[i]?.classList.add('on'); lyr?.light(index); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; led.style.opacity = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt: dtS, beat, playing }) {
      const dt = dtS * 1000;
      if (dtS) {
        camT += dtS;
        push += (pushTo - push) * Math.min(1, dtS * 0.8);
        if (!still) room.style.transform = `translate(${(Math.sin(camT * 0.11) * 0.6).toFixed(2)}%, ${(push * 2).toFixed(2)}%) scale(${(1 + push * 0.12 + Math.sin(camT * 0.07) * 0.01).toFixed(4)})`;
        blink += dtS;
        if (!still && prog.dx != null) { prog.t += dtS; prog.style.transform = `translate(${(prog.dx * prog.t * 0.6).toFixed(2)}%, ${(prog.dy * prog.t * 0.6).toFixed(2)}%)`; }
        vcrClock.style.opacity = Math.floor(blink * 1.2) % 2 ? '1' : '0.15';
      }
      kick *= Math.pow(0.04, dt / 1000);
      staticAmt = Math.max(0, staticAmt - dt / 700);
      roll = Math.max(0, roll - dt / 600);
      const flick = 0.92 + Math.random() * 0.06 + kick * 0.08 * beat.level;
      screen.style.filter = `brightness(${flick.toFixed(3)})`;
      // the room breathes with the picture's light
      lum += ((0.55 + flick * 0.2 + staticAmt * 0.4 + (prog.querySelector('.bars') ? 0.3 : 0)) - lum) * Math.min(1, dt / 120);
      room.style.setProperty('--gl', lum.toFixed(3));
      show.style.transform = `translateY(${(roll * 100).toFixed(1)}%) scale(${1 + beat.energy * 0.02})`;
      stat.cv.style.opacity = (staticAmt * 0.95 + (playing ? 0 : 0.25)).toFixed(3);
      if (staticAmt > 0.01 || !playing) {
        const { g, w, h } = stat;
        const s = 4;
        for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
          const v = Math.random() * 255 | 0;
          g.fillStyle = `rgb(${v},${v},${v})`;
          g.fillRect(x, y, s, s);
        }
      }
    },
    onTrack() { setArt(); pics.track(); channelChange(); },
    onColors() { setArt(); },
    destroy() { seq.cancel(); stat.destroy(); ro.disconnect(); },
  };
}
