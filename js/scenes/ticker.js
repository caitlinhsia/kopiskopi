// Breaking News: the song is the late bulletin. Each line is the headline
// in a lower-third that wipes in; past lines join the crawl along the
// bottom. The chorus slams in a full-width BREAKING banner; gaps go to a
// weather map. The LIVE bug pulses on the beat.
import { el, css, anim, rand, pick, sequencer, fitRows, fontReady, clamp } from './lib.js';
import { artCycler, artFrame } from './art.js';

css('ticker', `
.sc-ticker { background: #0b1220; overflow: hidden; }
.sc-ticker .bg { position: absolute; inset: -5%; background-size: cover; background-position: center; filter: blur(14px) brightness(.55) saturate(1.2); transform: scale(1.1); }
.sc-ticker .grid { position: absolute; inset: 0; background:
  radial-gradient(circle at 70% 40%, rgba(80,140,255,.25), transparent 50%),
  repeating-linear-gradient(90deg, rgba(120,170,255,.07) 0 1px, transparent 1px 60px),
  repeating-linear-gradient(rgba(120,170,255,.07) 0 1px, transparent 1px 60px); }
.sc-ticker .globe { position: absolute; right: 8%; top: 12%; width: 34vmin; aspect-ratio: 1; border-radius: 50%; border: 2px solid rgba(140,190,255,.35);
  background: repeating-linear-gradient(90deg, transparent 0 18%, rgba(140,190,255,.18) 18% 19%), repeating-linear-gradient(transparent 0 18%, rgba(140,190,255,.18) 18% 19%); }
.sc-ticker .bug { position: absolute; left: 4%; top: 6%; display: flex; gap: .5em; align-items: center; font: 700 clamp(13px, 2vmin, 20px) 'Archivo Black', sans-serif; color: #fff; letter-spacing: .06em; }
.sc-ticker .bug .live { background: #d6202a; padding: .25em .6em; display: flex; align-items: center; gap: .45em; }
.sc-ticker .bug .live i { width: .55em; height: .55em; border-radius: 50%; background: #fff; }
.sc-ticker .bug .chan { background: rgba(0,0,0,.55); padding: .25em .6em; font-family: 'Schibsted Grotesk', sans-serif; font-weight: 700; max-width: 40vw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-ticker .third { position: absolute; left: 4%; right: 4%; bottom: 15%; }
.sc-ticker .tag { display: inline-block; padding: .3em .8em; background: #d6202a; color: #fff; font: 400 clamp(14px, 2.4vmin, 24px) 'Archivo Black', sans-serif; letter-spacing: .08em; }
.sc-ticker .tag.blue { background: #1d4fd8; }
.sc-ticker .head { margin-top: 0; padding: .35em .6em .4em; background: linear-gradient(#ffffff, #e9edf3); color: #0b1220;
  font: 800 var(--hs, 54px)/1.08 'Schibsted Grotesk', sans-serif; letter-spacing: -.01em; text-wrap: balance; box-shadow: 0 1.2vmin 3vmin rgba(0,0,0,.45); }
.sc-ticker .sub { display: flex; gap: 1em; align-items: center; padding: .4em .8em; background: #0b1220; color: #cfd8e6; font: 500 clamp(12px, 1.9vmin, 18px) 'Schibsted Grotesk', sans-serif; }
.sc-ticker .crawl { position: absolute; left: 0; right: 0; bottom: 4%; height: 7%; min-height: 34px; background: #f4c400; color: #0b1220; display: flex; align-items: center; overflow: hidden; }
.sc-ticker .crawl .lab { flex: none; height: 100%; display: grid; place-items: center; padding: 0 1em; background: #0b1220; color: #f4c400; font: 400 clamp(13px, 2.2vmin, 22px) 'Archivo Black', sans-serif; z-index: 1; }
.sc-ticker .crawl .belt { white-space: nowrap; font: 700 clamp(14px, 2.6vmin, 26px) 'Schibsted Grotesk', sans-serif; padding-left: 100%; }
.sc-ticker .crawl .belt span::after { content: '\\25C6'; margin: 0 1.2em; color: #d6202a; font-size: .7em; vertical-align: middle; }
.sc-ticker .banner { position: absolute; left: 0; right: 0; top: 36%; height: 16%; display: grid; place-items: center; overflow: hidden;
  background: repeating-linear-gradient(-45deg, #d6202a 0 30px, #b0141d 30px 60px); color: #fff; font: 400 clamp(36px, 11vmin, 130px)/1 'Archivo Black', sans-serif; letter-spacing: .06em; }
.sc-ticker .map { position: absolute; left: 10%; right: 10%; top: 12%; bottom: 30%; background: #2e6d3f; border-radius: 2vmin; overflow: hidden;
  background: radial-gradient(ellipse at 30% 50%, #3e8a4f 0 30%, transparent 31%), radial-gradient(ellipse at 70% 40%, #3e8a4f 0 25%, transparent 26%), #1f4f8a; }
.sc-ticker .map .ic { position: absolute; font: 400 clamp(30px, 8vmin, 80px) 'Archivo Black', sans-serif; color: #fff; text-shadow: 0 .3vmin .8vmin rgba(0,0,0,.5); }
.sc-ticker .map .ic b { display: block; font: 700 .35em 'Schibsted Grotesk', sans-serif; }
`);

export default function ticker(root, ctx) {
  root.classList.add('sc-ticker');
  const bg = el('div', 'bg', root);
  bg.style.overflow = 'hidden';
  const pics = artCycler(ctx, artFrame(bg, { ms: 1200 }), { tilt: 4, every: 3 });
  el('div', 'grid', root);
  el('div', 'globe', root);
  const bug = el('div', 'bug', root);
  const live = el('span', 'live', bug); el('i', '', live); live.append('LIVE');
  const chanEl = el('span', 'chan', bug);
  const crawl = el('div', 'crawl', root);
  el('div', 'lab', crawl, 'EARLIER');
  const belt = el('div', 'belt', crawl);
  const seq = sequencer();
  let third = null, map = null, beltAnim = null;
  const past = [];

  function setTrack() {
    chanEl.textContent = ctx.track ? `${ctx.track.artists} · ${ctx.track.name}` : 'KOPI NEWS';
    pics.track();
  }
  setTrack();

  function refreshBelt() {
    belt.textContent = '';
    past.slice(-8).forEach((t) => el('span', '', belt, t));
    beltAnim?.cancel();
    const w = belt.scrollWidth;
    beltAnim = belt.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-w}px)` }], { duration: w * 9, iterations: Infinity });
  }

  async function onLine(line) {
    pics.line(line);
    const alive = seq.next();
    if (third) { const t = third; anim(t, [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(40%)', opacity: 0 }], 260).finished.then(() => t.remove()); third = null; }
    if (map) { map.remove(); map = null; }
    if (line.isGap) {
      map = el('div', 'map', root);
      [['☀', '32°', 20, 30], ['☁', '27°', 55, 20], ['☂', '24°', 70, 55], ['⚡', 'storms', 35, 60]].forEach(([g, t, x, y], i) => {
        const ic = el('div', 'ic', map, g);
        el('b', '', ic, t);
        Object.assign(ic.style, { left: x + '%', top: y + '%' });
        anim(ic, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 400, delay: i * 180, easing: 'cubic-bezier(.2,.9,.3,1)' });
      });
      return;
    }
    if (line.isChorus && !line.repeat) {
      const b = el('div', 'banner', root, 'BREAKING');
      anim(b, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', offset: 0.25 }, { clipPath: 'inset(0 0 0 0)', offset: 0.8 }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 1500, easing: 'ease-in-out' }).finished.then(() => b.remove());
    }
    await fontReady("'Schibsted Grotesk'", 800);
    if (!alive()) return;
    const t = el('div', 'third', root);
    el('span', 'tag' + (line.isChorus ? '' : ' blue'), t, line.isChorus ? 'BREAKING' : line.isLast ? 'JUST IN' : pick(['DEVELOPING', 'LIVE', 'NOW', 'UPDATE']));
    const head = el('div', 'head', t);
    const W = root.clientWidth * 0.92 - 20, H = root.clientHeight * 0.26;
    const { size } = fitRows(line.text, { family: "'Schibsted Grotesk'", weight: 800, maxWidth: W, maxHeight: H, maxSize: clamp(root.clientHeight * 0.085, 24, 84), lineHeight: 1.08 });
    head.style.setProperty('--hs', size + 'px');
    head.textContent = line.text;
    const sub = el('div', 'sub', t);
    el('span', '', sub, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    el('span', '', sub, line.isChorus ? 'Reports say it’s happening again' : pick(['More to follow', 'Sources close to the band', 'Live from the corner kopitiam', 'Developing story']));
    third = t;
    anim(head, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 420, delay: 120, easing: 'cubic-bezier(.6,0,.2,1)' });
    anim(t.firstChild, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(0)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    anim(sub, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 450 });
    const pl = line.prevLine;
    if (pl && !pl.isGap && !past.includes(pl.text)) { past.push(pl.text); refreshBelt(); }
  }

  return {
    meta: 'none',
    onLine,
    onBeat(b) { if (b.bar === 0) anim(live, [{ filter: 'brightness(1.6)' }, { filter: 'brightness(1)' }], 300); },
    onTrack() { setTrack(); past.length = 0; refreshBelt(); },
    onColors() { setTrack(); },
    destroy() { seq.cancel(); beltAnim?.cancel(); },
  };
}
