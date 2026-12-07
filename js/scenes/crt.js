// Late-Night TV: an old set glowing in a dark room. The album art is the
// show; the words come up as closed captions, word by word. The chorus is a
// channel change (static, the picture rolls); gaps cut to a test card.
import { el, css, anim, rand, pick, chance, sequencer, canvas } from './lib.js';
import { artCycler, artFrame } from './art.js';

css('crt', `
.sc-crt { background: radial-gradient(ellipse at 50% 45%, #2a1d16, #0a0706 70%); display: grid; place-items: center; }
.sc-crt .set { position: relative; width: min(88vw, 132vh); aspect-ratio: 4 / 3.15; max-height: 88vh; padding: 3.2% 3.2% 9%; border-radius: 4% / 5%;
  background: linear-gradient(#5b4433, #3b2a1f); box-shadow: inset 0 .4vmin 0 rgba(255,255,255,.15), 0 4vmin 8vmin -2vmin rgba(0,0,0,.9); }
.sc-crt .screen { position: relative; width: 100%; height: 100%; border-radius: 9% / 11%; overflow: hidden; background: #0c0d0c;
  box-shadow: 0 0 0 .8vmin #1a1410, inset 0 0 6vmin rgba(0,0,0,.9); }
.sc-crt .show { position: absolute; inset: -4%; background-size: cover; background-position: center; filter: saturate(1.3) contrast(1.1) blur(.6px); transform-origin: 50% 50%; overflow: hidden; }
.sc-crt .show.noart .kk-art { display: none; }
.sc-crt .show.noart { background: radial-gradient(circle at 30% 40%, var(--a1, #c46d2b), transparent 50%), radial-gradient(circle at 70% 60%, var(--a2, #2b6dc4), transparent 55%), #111; }
.sc-crt .scan { position: absolute; inset: 0; background: repeating-linear-gradient(rgba(0,0,0,.28) 0 2px, transparent 2px 4px); pointer-events: none; mix-blend-mode: multiply; }
.sc-crt .glass { position: absolute; inset: 0; background: radial-gradient(ellipse at 35% 25%, rgba(255,255,255,.14), transparent 40%), radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.7)); pointer-events: none; }
.sc-crt canvas.static { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; image-rendering: pixelated; }
.sc-crt .cc { position: absolute; left: 8%; right: 8%; bottom: 10%; display: flex; flex-direction: column; align-items: center; gap: .25em;
  font: 500 var(--cs, 30px)/1.2 'DM Mono', monospace; color: #f4f4f0; letter-spacing: -.02em; }
.sc-crt .cc .row { max-width: 100%; white-space: pre; }
.sc-crt .cc .row.chorus { color: #ffe14a; }
.sc-crt .cc .wd { opacity: 0; padding: .05em 0; } .sc-crt .cc .wd.on { opacity: 1; background: rgba(0,0,0,.86); }
.sc-crt .cc .wd:first-child { padding-left: .4em; } .sc-crt .cc .wd:last-child { padding-right: .4em; }
.sc-crt .bars { position: absolute; inset: 0; display: grid; grid-template-rows: 66% 9% 25%; }
.sc-crt .bars .top { display: grid; grid-template-columns: repeat(7, 1fr); }
.sc-crt .bars .mid { display: grid; grid-template-columns: repeat(7, 1fr); }
.sc-crt .bars .bot { background: linear-gradient(90deg, #0d2a6b 0 18%, #fff 18% 36%, #2b0a5c 36% 54%, #111 54% 100%); }
.sc-crt .bars .card { position: absolute; left: 50%; top: 40%; translate: -50% -50%; padding: .4em .9em; background: #111; color: #fff; border: 3px solid #fff;
  font: 400 var(--cs, 30px) 'VT323', monospace; letter-spacing: .08em; text-transform: uppercase; white-space: nowrap; }
.sc-crt .chan { position: absolute; right: 7%; top: 7%; font: 400 calc(var(--cs) * 1.6) 'VT323', monospace; color: #7dff6a; text-shadow: 0 0 6px #7dff6a; }
.sc-crt .knobs { position: absolute; left: 0; right: 0; bottom: 2.4%; height: 5%; display: flex; justify-content: flex-end; gap: 3%; padding-right: 6%; }
.sc-crt .knob { aspect-ratio: 1; height: 100%; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #d8c3a5, #6b5440); box-shadow: 0 .3vmin .5vmin rgba(0,0,0,.5); }
.sc-crt .led { position: absolute; left: 6%; bottom: 4.5%; width: 1vmin; height: 1vmin; border-radius: 50%; background: #ff3b2f; box-shadow: 0 0 1vmin #ff3b2f; }
`);

const BARS = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];

export default function crt(root, ctx) {
  root.classList.add('sc-crt');
  const set = el('div', 'set', root);
  const screen = el('div', 'screen', set);
  const show = el('div', 'show noart', screen);
  const stat = canvas(screen, 'static');
  const cc = el('div', 'cc', screen);
  el('div', 'scan', screen);
  el('div', 'glass', screen);
  const knobs = el('div', 'knobs', set);
  el('div', 'knob', knobs); el('div', 'knob', knobs);
  const led = el('div', 'led', set);
  const seq = sequencer();
  let bars = null, words = [], staticAmt = 0, chan = 3, roll = 0, kick = 0;

  function sizes() {
    const h = screen.clientHeight;
    screen.style.setProperty('--cs', Math.max(16, Math.round(h * 0.1)) + 'px');
  }
  new ResizeObserver(sizes).observe(screen);
  const fit = () => { const W = root.clientWidth, H = root.clientHeight; set.style.width = Math.round(W < H ? W * 0.96 : Math.min(W * 0.88, H * 0.88 * 4 / 3.15)) + 'px'; };
  fit();
  const ro = new ResizeObserver(fit);
  ro.observe(root);

  // each new stretch of the song is a new channel: another cover, another look
  const frame = artFrame(show, { ms: 250 });
  const pics = artCycler(ctx, (url, l, info) => {
    if (!info.first && !info.chorus) channelChange();
    frame(url, l);
  }, { tilt: 3 });
  function setArt() {
    show.classList.toggle('noart', !ctx.track?.artUrl);
    show.style.setProperty('--a1', `rgb(${ctx.accent})`);
  }
  setArt(); pics.track();

  function channelChange() {
    chan = (chan % 12) + 1;
    staticAmt = 1;
    roll = 1;
    const c = el('div', 'chan', screen, String(chan).padStart(2, '0'));
    setTimeout(() => c.remove(), 1600);
  }

  return {
    meta: 'none',
    onLine(line) {
      const alive = seq.next();
      pics.line(line);
      cc.textContent = '';
      words = [];
      if (bars) { bars.remove(); bars = null; }
      if (line.isGap) {
        bars = el('div', 'bars', screen);
        const top = el('div', 'top', bars), mid = el('div', 'mid', bars);
        BARS.forEach((c) => (el('div', '', top).style.background = c));
        [...BARS].reverse().forEach((c, i) => (el('div', '', mid).style.background = i % 2 ? '#111' : c));
        el('div', 'bot', bars);
        el('div', 'card', bars, pick(['Please stand by', 'We’ll be right back', 'Intermission']));
        staticAmt = 0.5;
        screen.insertBefore(bars, cc);
        return;
      }
      if (line.isChorus) channelChange(); else if (chance(0.15)) staticAmt = 0.35;
      // captions in rows of ~32 characters, words appear as they're sung
      // big captions: shrink only if the line would need more than three rows
      const base = Math.max(16, Math.round(screen.clientHeight * 0.1));
      const total = line.words.join(' ').length;
      let cs = base, maxChars = 0;
      for (; cs > 14; cs -= 1) {
        maxChars = Math.max(10, Math.floor((screen.clientWidth * 0.84) / (cs * 0.62 + cs * 0.8 / 40)));
        if (Math.ceil(total * 1.15 / maxChars) <= 3) break;
      }
      cc.style.setProperty('--cs', cs + 'px');
      let row = el('div', 'row' + (line.isChorus ? ' chorus' : ''), cc), len = 0;
      line.words.forEach((w, i) => {
        if (len && len + w.length + 1 > maxChars) { row = el('div', 'row' + (line.isChorus ? ' chorus' : ''), cc); len = 0; }
        const s = el('span', 'wd', row, (len ? ' ' : '') + w);
        len += w.length + 1;
        words[i] = s;
      });
      if (!line.wordTimes?.length) words.forEach((s) => s.classList.add('on'));
      else words[0]?.classList.add('on');
      void alive;
    },
    onWord({ index }) { for (let i = 0; i <= index; i++) words[i]?.classList.add('on'); },
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.4; led.style.opacity = b.bar === 0 ? 1 : 0.6; },
    onTick({ dt: dtS, now, beat, playing }) {
      const dt = dtS * 1000; // engine gives seconds
      kick *= Math.pow(0.04, dt / 1000);
      staticAmt = Math.max(0, staticAmt - dt / 700);
      roll = Math.max(0, roll - dt / 600);
      const flick = 0.92 + Math.random() * 0.06 + kick * 0.08 * beat.level;
      screen.style.filter = `brightness(${flick.toFixed(3)})`;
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
      void now;
    },
    onTrack() { setArt(); pics.track(); channelChange(); },
    onColors() { setArt(); },
    destroy() { seq.cancel(); stat.destroy(); ro.disconnect(); },
  };
}
