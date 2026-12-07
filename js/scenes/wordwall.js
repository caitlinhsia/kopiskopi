// Word Wall: the cover sits in the middle like a photo on a wall, and the
// line is laid over and around it in a heavy grotesque, each word its own
// size. Words wait thin and faint, then swell to heavy in the cover's
// colour as they're sung (Inter Tight is a variable font, so the weight
// animates). The last line blurs back and away as the next one arrives.
import { el, css, anim, sequencer, measure, fontReady, clamp, rand, pick, palette } from './lib.js';
import { artCycler, artFrame } from './art.js';

const FAM = "'Inter Tight', 'Schibsted Grotesk', system-ui, sans-serif";

css('wordwall', `
.sc-wordwall { background: radial-gradient(ellipse at 50% 40%, var(--bg1), var(--bg2) 75%); overflow: hidden; }
.sc-wordwall .amb { position: absolute; inset: -20%; background: center / cover no-repeat; filter: blur(70px) saturate(1.3); opacity: .38; transform: scale(1.1); transition: background-image .6s; }
.sc-wordwall .card { position: absolute; left: var(--cx, 50%); top: var(--cy, 46%); translate: -50% -50%; padding: calc(var(--cs) * .045); border-radius: calc(var(--cs) * .03);
  background: #eceae6; box-shadow: 0 2px 0 rgba(255,255,255,.4) inset, 0 calc(var(--cs) * .08) calc(var(--cs) * .2) rgba(0,0,0,.45); transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.sc-wordwall .card .pic { position: relative; overflow: hidden; }
.sc-wordwall .card .pic, .sc-wordwall .card .blank { display: block; width: var(--cs); height: var(--cs); object-fit: cover; border-radius: 2px; background: var(--acc); }
.sc-wordwall .wall { position: absolute; inset: 0; pointer-events: none; }
.sc-wordwall .w { position: absolute; white-space: nowrap; font: 800 var(--fs) / 1 ${FAM}; letter-spacing: -0.035em; color: rgba(255,255,255,.16);
  font-weight: 250; transition: color .22s ease-out, font-weight .45s cubic-bezier(.2,.8,.2,1), opacity .3s, filter .3s, transform .3s cubic-bezier(.2,.8,.2,1); transform-origin: 0 80%; }
.sc-wordwall .w.on { color: var(--lit); font-weight: 800; }
.sc-wordwall .w.now { transform: scale(1.04); }
`);

export default function wordwall(root, ctx) {
  root.classList.add('sc-wordwall');
  const amb = el('div', 'amb', root);
  const card = el('div', 'card', root);
  let img = null, pics = null;
  const seq = sequencer();
  let pal = palette(ctx), wall = null, spans = [], said = -1, line = null;

  function paint() {
    pal = palette(ctx);
    root.style.setProperty('--bg1', `hsl(${pal.h.toFixed(0)} 6% 30%)`);
    root.style.setProperty('--bg2', `hsl(${pal.h.toFixed(0)} 8% 9%)`);
    root.style.setProperty('--acc', pal.accent);
    root.style.setProperty('--lit', line?.isChorus ? pal.accent : pal.soft);
  }
  function cover() {
    const url = ctx.track?.artUrl;
    card.textContent = '';
    if (url) {
      img = el('div', 'pic', card);
      const frame = artFrame(img);
      // a new spread every few lines: another cover, another crop and grade,
      // and the print itself sits at a new angle
      pics = artCycler(ctx, (u, l, info) => {
        frame(u, l);
        amb.style.backgroundImage = `url("${u}")`;
        card.style.rotate = info.first ? '0deg' : rand(-4, 4).toFixed(1) + 'deg';
      }, { tilt: 3 });
      pics.track();
    } else { pics = null; el('div', 'blank', card); amb.style.backgroundImage = 'none'; }
  }
  // magazine spread: the cover on one side, the words in the space beside it
  let box = { x: 0, y: 0, w: 1, h: 1 };
  function size() {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H * 1.1;
    if (tall) {
      const cs = Math.round(Math.min(W * 0.56, H * 0.3));
      root.style.setProperty('--cs', cs + 'px');
      root.style.setProperty('--cx', '50%');
      root.style.setProperty('--cy', Math.round(H * 0.1 + cs * 0.55) + 'px');
      const top = H * 0.1 + cs * 1.15 + H * 0.04;
      box = { x: W * 0.07, y: top, w: W * 0.86, h: H * 0.88 - top };
    } else {
      const cs = Math.round(Math.min(W * 0.32, H * 0.56));
      root.style.setProperty('--cs', cs + 'px');
      root.style.setProperty('--cx', Math.round(W * 0.07 + cs * 0.55) + 'px');
      root.style.setProperty('--cy', '46%');
      const left = W * 0.07 + cs * 1.1 + W * 0.05;
      box = { x: left, y: H * 0.12, w: W * 0.94 - left, h: H * 0.68 };
    }
  }
  paint(); cover(); size();

  /** Flows the words into ragged rows, each word its own size; returns placements at a given base size. */
  function flow(words, weights, base, maxW) {
    const out = [];
    let x = 0, y = 0, rowH = 0, row = [], widest = 0;
    const flush = () => {
      row.forEach((p) => { p.y = y + rowH - p.h; });
      widest = Math.max(widest, x);
      y += rowH * 0.98; x = 0; rowH = 0; row = [];
    };
    words.forEach((w, i) => {
      const s = base * weights[i];
      const wd = measure(w, `800 ${s}px ${FAM}`) * 0.965;
      const gap = base * 0.24;
      if (row.length && x + wd > maxW) flush();
      const p = { w, s, x, y: 0, h: s * 0.92, wd };
      out.push(p); row.push(p);
      x += wd + gap; rowH = Math.max(rowH, s * 0.92);
    });
    flush();
    return { out, height: y, widest };
  }

  async function show(l) {
    const alive = seq.next();
    if (l !== line) pics?.line(l);
    line = l; said = -1;
    paint();
    if (wall) {
      const old = wall; wall = null;
      anim(old, [{ filter: 'blur(0px)', opacity: 1, transform: 'scale(1)' }, { filter: 'blur(14px)', opacity: 0, transform: 'scale(.96) translateY(-2%)' }], { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => old.remove());
    }
    anim(card, [{ transform: 'scale(1)' }, { transform: 'scale(.985)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
    if (l.isGap) return;
    await fontReady(FAM, 800);
    if (!alive()) return;
    const H = root.clientHeight;
    const maxW = box.w, availH = box.h;
    // longer words tend to get set bigger, so the line has a shape
    const weights = l.words.map((w) => {
      const long = w.replace(/\W/g, '').length;
      const r = long >= 6 ? pick([1, 1.2, 1.35]) : long >= 4 ? pick([0.8, 1, 1.2]) : pick([0.62, 0.75, 0.9]);
      return r * (l.isChorus ? 1.1 : 1);
    });
    let base = Math.min(H * 0.2, box.w * 0.3), f;
    for (let i = 0; i < 40; i++) {
      f = flow(l.words, weights, base, maxW);
      if (f.height <= availH && f.widest <= maxW * 1.02) break;
      base *= 0.93;
    }
    const ox = box.x, oy = box.y + (box.h - f.height) / 2;
    const timed = !!l.wordTimes?.length;
    const wl = el('div', 'wall', root);
    spans = f.out.map((p, i) => {
      const s = el('span', 'w' + (timed ? '' : ' on'), wl, p.w);
      s.style.cssText = `--fs:${p.s}px; left:${ox + p.x}px; top:${oy + p.y}px;`;
      anim(s, [{ opacity: 0, filter: 'blur(10px)', translate: '0 .12em' }, { opacity: 1, filter: 'blur(0px)', translate: '0 0' }], { duration: 420, delay: i * 28, easing: 'cubic-bezier(.2,.8,.2,1)' });
      return s;
    });
    wall = wl;
    if (timed) for (let i = 0; i <= said; i++) spans[i]?.classList.add('on');
  }

  const ro = new ResizeObserver(() => { size(); if (line && wall) { const keep = said; show(line).then(() => { said = keep; spans.forEach((s, i) => i <= keep && s.classList.add('on')); }); } });
  ro.observe(root);

  return {
    meta: 'light',
    onLine: show,
    onWord({ index }) {
      said = index;
      spans.forEach((s, i) => { s.classList.toggle('on', i <= index); s.classList.toggle('now', i === index); });
    },
    onBeat(b) { if (b.bar === 0) anim(card, [{ transform: 'scale(1)' }, { transform: 'scale(1.012)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); },
    onColors() { paint(); },
    onTrack() { cover(); paint(); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
