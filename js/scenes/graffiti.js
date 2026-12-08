// Graffiti Wall: a brick wall down an alley at night, a lamp over it, wet
// ground underneath that catches the colour. Every line goes up in a
// different style somewhere new on the wall: a quick marker tag, spray
// paint with drips, a stencil that's lifted away, a pasted-up poster, or (on
// the chorus) fat outlined throw-up letters with a 3D drop and sparkles. The
// can follows the words as they're sung, spitting mist. Old pieces fade into
// the wall and the oldest get buffed over with a roller of wall paint.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, fitRows, fontReady, useFonts, clamp } from './lib.js';

const COLORS = ['#ff3d7f', '#2ee6d6', '#ffe14a', '#8cff3d', '#ff8c1a', '#b26bff', '#ffffff', '#3da5ff'];
const STYLES = {
  tag:     { fam: "'Sedgwick Ave Display'", w: 400, lh: 1.0 },
  spray:   { fam: "'Rubik Spray Paint'", w: 400, lh: 1.0 },
  drip:    { fam: "'Rubik Wet Paint'", w: 400, lh: 1.05 },
  stencil: { fam: "'Stardos Stencil'", w: 700, lh: 1.0, upper: true },
  paste:   { fam: "'Anton'", w: 400, lh: 1.0, upper: true },
  throw:   { fam: "'Knewave'", w: 400, lh: 1.0 },
};
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('graffiti', `
.sc-graffiti { overflow: hidden; background: #2a140e; }
.sc-graffiti .wall { position: absolute; left: 0; right: 0; top: 0; bottom: 14%; background-color: #7a3b2a;
  background-image:
    linear-gradient(rgba(0,0,0,.28) 2px, transparent 2px),
    linear-gradient(90deg, rgba(0,0,0,.28) 2px, transparent 2px),
    radial-gradient(ellipse at 30% 20%, rgba(255,200,150,.18), transparent 60%),
    radial-gradient(rgba(0,0,0,.2) 1px, transparent 1.5px);
  background-size: 100% var(--bh), calc(var(--bh) * 2.7) var(--bh), 100% 100%, 5px 5px; }
.sc-graffiti .wall::before { content: ''; position: absolute; inset: 0; background-image: linear-gradient(90deg, rgba(0,0,0,.28) 2px, transparent 2px);
  background-size: calc(var(--bh) * 2.7) calc(var(--bh) * 2); background-position: calc(var(--bh) * 1.35) var(--bh); mask: repeating-linear-gradient(transparent 0 var(--bh), #000 var(--bh) calc(var(--bh) * 2)); }
.sc-graffiti .wall::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 70%, rgba(0,0,0,.35)), radial-gradient(ellipse 18% 30% at 12% 70%, rgba(0,0,0,.25), transparent), radial-gradient(ellipse 22% 26% at 85% 30%, rgba(255,255,255,.04), transparent); }
.sc-graffiti .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 14%; background: linear-gradient(#141010, #070606); box-shadow: 0 -2px 0 #3a2a22; overflow: hidden; }
.sc-graffiti .ground i { position: absolute; border-radius: 50%; background: radial-gradient(ellipse, rgba(255,210,150,.18), rgba(120,140,170,.08) 50%, transparent 70%); }
.sc-graffiti .pipe { position: absolute; top: 0; bottom: 14%; width: 2.4vmin; background: linear-gradient(90deg, #2b2b2e, #7d7f84 40%, #3a3b3e); box-shadow: 1vmin 0 1.5vmin rgba(0,0,0,.45); z-index: 4; }
.sc-graffiti .pipe::before, .sc-graffiti .pipe::after { content: ''; position: absolute; left: -.5vmin; right: -.5vmin; height: 1.4vmin; background: #46474b; border-radius: 2px; }
.sc-graffiti .pipe::before { top: 22%; } .sc-graffiti .pipe::after { top: 64%; }
.sc-graffiti .lamp { position: absolute; top: 0; width: 12vmin; height: 3vmin; translate: -50% 0; background: linear-gradient(#2a2a2a, #111); border-radius: 0 0 50% 50% / 0 0 100% 100%; z-index: 6; }
.sc-graffiti .lamp::after { content: ''; position: absolute; left: 30%; right: 30%; bottom: -.6vmin; height: 1vmin; border-radius: 50%; background: #fff4cf; box-shadow: 0 0 2vmin 1vmin rgba(255,230,160,.8); }
.sc-graffiti .cone { position: absolute; top: 2vmin; width: 140vmin; height: 110vh; translate: -50% 0; pointer-events: none; z-index: 1; mix-blend-mode: soft-light;
  background: radial-gradient(ellipse 30% 70% at 50% 0%, rgba(255,230,170,.9), rgba(255,230,170,.25) 50%, transparent 75%); filter: brightness(var(--glow, 1)); }
.sc-graffiti .shade { position: absolute; inset: 0; pointer-events: none; z-index: 1; background: radial-gradient(ellipse 60% 70% at var(--lampx, 50%) 0%, transparent 40%, rgba(0,0,0,.45) 100%); }
.sc-graffiti .vig { position: absolute; inset: 0; pointer-events: none; z-index: 5; background: radial-gradient(ellipse 80% 90% at 50% 30%, transparent 60%, rgba(0,0,0,.35)); }
.sc-graffiti .sweep { position: absolute; top: 0; bottom: 0; width: 30%; pointer-events: none; z-index: 5; background: linear-gradient(90deg, transparent, rgba(255,250,230,.14), transparent); mix-blend-mode: screen; opacity: 0; }
.sc-graffiti .piece { position: absolute; z-index: 2; --ghost: 1; transform-origin: 50% 50%; }
.sc-graffiti .piece .lw { color: var(--col); filter: blur(.35px); }
.sc-graffiti .piece .lw.wait { clip-path: inset(-30% 100% -30% -10%); opacity: 1; transform: none; filter: blur(.35px); }
.sc-graffiti .piece .lw.on { clip-path: inset(-30% -10% -30% -10%); transition: clip-path var(--wd, .3s) linear; }
.sc-graffiti .piece.tag .lw { text-shadow: 0 0 .05em var(--col), .03em .04em 0 rgba(0,0,0,.4); }
.sc-graffiti .piece.spray .lw { text-shadow: 0 0 .08em var(--col), 0 0 .3em color-mix(in srgb, var(--col) 40%, transparent); }
.sc-graffiti .piece.drip .lw { text-shadow: .03em .05em 0 rgba(0,0,0,.45); }
.sc-graffiti .piece.stencil .lw { color: var(--col); text-shadow: 0 0 .04em var(--col); filter: blur(.5px); letter-spacing: .04em; }
.sc-graffiti .piece.throw .lw { -webkit-text-stroke: .06em #111; paint-order: stroke fill; letter-spacing: .02em;
  text-shadow: .05em .05em 0 #111, .09em .09em 0 #111, .12em .12em 0 var(--col2), 0 0 .3em color-mix(in srgb, var(--col) 50%, transparent); }
.sc-graffiti .piece.paste { padding: .4em .5em; background: #efe7d2; box-shadow: .04em .08em .2em rgba(0,0,0,.5);
  background-image: linear-gradient(170deg, rgba(255,255,255,.4), transparent 40%), repeating-linear-gradient(95deg, rgba(0,0,0,.035) 0 1px, transparent 1px 6px); }
.sc-graffiti .piece.paste .lw { color: #141414; filter: none; }
.sc-graffiti .piece.paste .lw:nth-child(3n) { color: var(--col); }
.sc-graffiti .board { position: absolute; z-index: 1; background: var(--col); opacity: 0; filter: blur(14px); border-radius: 6px; }
.sc-graffiti .drp { position: absolute; width: var(--dw, 5px); border-radius: 0 0 4px 4px; background: var(--col); height: 0; opacity: .9; }
.sc-graffiti .drp::after { content: ''; position: absolute; bottom: -3px; left: -1px; right: -1px; height: 7px; border-radius: 50%; background: var(--col); }
.sc-graffiti .mist { position: absolute; width: 5px; height: 5px; border-radius: 50%; background: var(--col); filter: blur(1.5px); pointer-events: none; z-index: 2; }
.sc-graffiti .can { position: absolute; width: 4vmin; height: 10vmin; min-width: 26px; min-height: 64px; z-index: 7; pointer-events: none; transform-origin: 50% 0; transition: left .14s linear, top .14s linear, opacity .3s;
  background: linear-gradient(90deg, #555, #eee 38%, #9a9a9a 60%, #555); border-radius: 18% 18% 10% 10% / 10% 10% 5% 5%; box-shadow: 1vmin 1.6vmin 2vmin rgba(0,0,0,.55); }
.sc-graffiti .can::before { content: ''; position: absolute; left: 32%; top: -14%; width: 36%; height: 15%; background: linear-gradient(90deg, #111, #444, #111); border-radius: 30% 30% 0 0; }
.sc-graffiti .can::after { content: ''; position: absolute; left: 0; right: 0; top: 28%; height: 34%; background: var(--col); box-shadow: inset 0 0 0 2px rgba(0,0,0,.15); }
.sc-graffiti .spark { position: absolute; width: .5em; height: .5em; background: #fff; clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); filter: drop-shadow(0 0 .15em #fff); pointer-events: none; }
.sc-graffiti .buff { position: absolute; background: #6f3626; box-shadow: 0 0 10px #6f3626; pointer-events: none; z-index: 2; }
`);

export default function graffiti(root, ctx) {
  root.classList.add('sc-graffiti');
  useFonts('Sedgwick+Ave+Display', 'Rubik+Spray+Paint', 'Rubik+Wet+Paint', 'Stardos+Stencil:wght@700', 'Anton', 'Knewave');
  const wall = el('div', 'wall', root);
  const ground = el('div', 'ground', root);
  for (let i = 0; i < 4; i++) Object.assign(el('i', null, ground).style, { left: rand(-5, 85) + '%', top: rand(20, 70) + '%', width: rand(12, 30) + '%', height: rand(20, 45) + '%' });
  const pipe = el('div', 'pipe', root);
  const lamp = el('div', 'lamp', root);
  const cone = el('div', 'cone', root);
  const shade = el('div', 'shade', root);
  const sweep = el('div', 'sweep', root);
  el('div', 'vig', root);
  const can = el('div', 'can', root);
  can.style.opacity = 0;
  const seq = sequencer();
  let pieces = [], cur = null, said = -1, t = 0, lastStyle = '', W = 1, H = 1, mistOn = false;

  function layout() {
    W = root.clientWidth; H = root.clientHeight;
    wall.style.setProperty('--bh', Math.round(clamp(H * 0.055, 22, 48)) + 'px');
    const lx = W < H ? 50 : 38;
    pipe.style.left = (W < H ? 92 : 88) + '%';
    lamp.style.left = cone.style.left = lx + '%';
    shade.style.setProperty('--lampx', lx + '%');
  }
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(root);

  function buff(p) {
    if (!p.isConnected) return;
    const r = p.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const b = el('div', 'buff', null);
    p.after(b);
    Object.assign(b.style, { left: r.left - rr.left - 12 + 'px', top: r.top - rr.top - 12 + 'px', width: r.width + 24 + 'px', height: r.height + 24 + 'px' });
    anim(b, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: still.matches ? 1 : 700, easing: 'ease-in-out' }).finished.then(() => {
      p.remove();
      out(b, [{ opacity: 0.9 }, { opacity: 0 }], { duration: 1600, delay: 300 });
    }, () => {});
  }

  function spot(w, h) {
    const taken = pieces.filter((p) => p.isConnected).map((p) => ({ x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight }));
    let best = null, bestScore = -Infinity;
    const wallH = H * 0.86;
    for (let i = 0; i < 30; i++) {
      const x = rand(W * 0.03, Math.max(W * 0.03, W * 0.97 - w));
      const y = rand(H * 0.06, Math.max(H * 0.06, wallH - h - H * 0.02));
      const ov = taken.slice(-2).reduce((a, r) => a + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
      const sc = -ov + rand(0, 30);
      if (sc > bestScore) { bestScore = sc; best = { x, y }; }
    }
    return best;
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    pieces = pieces.filter((p) => p.isConnected);
    pieces.forEach((p, i) => {
      p.style.transition = 'opacity .6s, filter .6s';
      if (p.classList.contains('board')) { p.getAnimations().forEach((x) => x.cancel()); p.style.opacity = '.06'; return; }
      p.style.filter = 'saturate(.55) brightness(.75)';
      const paste = p.classList.contains('paste');
      p.style.opacity = paste ? (i >= pieces.length - 2 ? '.28' : '.14') : i >= pieces.length - 2 ? '.42' : '.22';
    });
    while (pieces.length > 5) buff(pieces.shift());
    if (line.isGap) { cur = null; burstSweep(); return; }
    const big = !!line.isChorus;
    const style = big ? 'throw' : pick(['tag', 'spray', 'drip', 'stencil', 'paste', 'spray', 'tag'].filter((s) => s !== lastStyle));
    lastStyle = style;
    const S = STYLES[style];
    await fontReady(S.fam, S.w);
    if (!alive()) return;
    const col = pick(COLORS);
    const words = S.upper ? line.words.map((w) => w.toUpperCase()) : line.words;
    const tall = W < H;
    const maxW = W * (tall ? 0.88 : big ? 0.84 : style === 'paste' ? rand(0.36, 0.5) : rand(0.46, 0.7));
    const maxH = H * (big ? 0.46 : 0.3);
    const { size, rows } = fitRows(words.join(' '), { family: S.fam, weight: S.w, maxWidth: maxW * (style === 'paste' ? 0.85 : 1), maxHeight: maxH, maxSize: H * (big ? 0.22 : 0.15), lineHeight: S.lh });
    const hgt = rows.length * size * S.lh + (style === 'paste' ? size * 0.8 : 0);
    const pos = big ? { x: (W - maxW) / 2, y: H * 0.22 } : spot(maxW, hgt);
    const p = el('div', 'piece kk-lyric ' + style, root);
    Object.assign(p.style, { left: pos.x + 'px', top: pos.y + 'px', width: maxW + 'px', height: hgt * 1.1 + 'px', font: `${S.w} ${size}px / ${S.lh} ${S.fam}`, overflow: 'visible', alignContent: 'center' });
    p.style.setProperty('--col', col);
    p.style.setProperty('--col2', pick(COLORS.filter((c) => c !== col)));
    p.style.setProperty('--ljust', big ? 'center' : pick(['flex-start', 'center', 'flex-end']));
    p.style.rotate = (big ? rand(-4, 4) : style === 'paste' ? rand(-3, 3) : rand(-10, 8)).toFixed(1) + 'deg';
    const spans = words.map((w, i) => {
      const kw = line.kw?.[i];
      const s = el('span', 'lw wait' + (kw ? ` kw kw-${kw}` : ''), p, w);
      if (i < words.length - 1) s.style.marginRight = style === 'tag' ? '0.2em' : '0.3em';
      return s;
    });
    let f = size;
    for (let i = 0; i < 12 && (p.scrollHeight > p.clientHeight + 2 || p.scrollWidth > p.clientWidth + 2); i++) { f *= 0.92; p.style.fontSize = f + 'px'; }
    pieces.push(p);
    cur = { line, p, spans, style, col, lit: -1, size: f };
    if (style === 'paste') {
      // a poster slapped up: the whole sheet goes on, then the words print in
      if (!still.matches) anim(p, [{ transform: 'scale(1.15) rotate(4deg)', opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out', fill: 'none' });
    } else if (style === 'stencil') {
      // the cardboard stencil goes up first, then is pulled away at the end
      const b = el('div', 'board', root);
      // stencil art leaves a faint box of overspray round the letters
      Object.assign(b.style, { left: pos.x - maxW * 0.03 + 'px', top: pos.y - hgt * 0.1 + 'px', width: maxW * 1.06 + 'px', height: hgt * 1.3 + 'px', rotate: p.style.rotate });
      b.style.setProperty('--col', col);
      anim(b, [{ opacity: 0 }, { opacity: 0.16 }], { duration: 900 });
      pieces.push(b);
    }
    can.style.setProperty('--col', col);
    if (style !== 'paste') can.style.opacity = 1;
    if (!line.wordTimes?.length) {
      const per = clamp((line.duration * 0.55) / Math.max(1, words.length), 90, 500);
      for (let i = 0; i < words.length; i++) { if (!alive()) return; reveal(i, per); await sleep(per); }
    } else if (said >= 0) reveal(said, 120);
  }

  function reveal(i, ms) {
    if (!cur || i <= cur.lit) return;
    const rr = root.getBoundingClientRect();
    for (let k = cur.lit + 1; k <= i && k < cur.spans.length; k++) {
      const s = cur.spans[k];
      s.style.setProperty('--wd', clamp(ms, 80, 520) + 'ms');
      s.classList.remove('wait');
      s.classList.add('on');
      const r = s.getBoundingClientRect();
      if (cur.style !== 'paste') {
        can.style.left = r.right - rr.left + 'px';
        can.style.top = r.top - rr.top + r.height * 0.1 + 'px';
        can.style.transform = `rotate(${rand(14, 26)}deg)`;
        mist(r.left - rr.left, r.top - rr.top, r.width, r.height, cur.col);
      }
      if ((cur.style === 'drip' || cur.style === 'spray' || cur.style === 'throw') && chance(cur.style === 'drip' ? 0.9 : 0.5)) drips(s, cur);
    }
    cur.lit = i;
    if (i >= cur.spans.length - 1) {
      const hold = cur;
      setTimeout(() => {
        if (cur === hold) can.style.opacity = 0;
        if (hold.style === 'throw') sparks(hold.p);
      }, ms + 150);
    }
  }

  function mist(x, y, w, h, col) {
    if (still.matches) return;
    for (let k = 0; k < 10; k++) {
      const m = el('div', 'mist', root);
      m.style.setProperty('--col', col);
      const o = rand(0.15, 0.5);
      Object.assign(m.style, { left: x + rand(-10, w + 10) + 'px', top: y + rand(-h * 0.2, h * 1.1) + 'px', opacity: o });
      out(m, [{ opacity: o }, { opacity: 0 }], { duration: rand(500, 1400), delay: rand(0, 200) });
    }
  }

  function drips(span, c) {
    if (still.matches) return;
    const n = Math.round(rand(1, 3));
    for (let i = 0; i < n; i++) {
      const d = el('div', 'drp', span);
      d.style.position = 'absolute';
      span.style.position = 'relative';
      d.style.left = rand(8, 92) + '%';
      d.style.top = rand(55, 85) + '%';
      d.style.setProperty('--dw', rand(2.5, 6) + 'px');
      d.style.setProperty('--col', c.col);
      anim(d, [{ height: '0px' }, { height: rand(12, c.size * 1.2) + 'px' }], { duration: rand(1500, 5000), delay: rand(100, 900), easing: 'cubic-bezier(.2,.6,.4,1)' });
    }
  }

  function sparks(p) {
    if (still.matches) return;
    for (let i = 0; i < 6; i++) {
      const sp = el('div', 'spark', p);
      Object.assign(sp.style, { position: 'absolute', left: rand(-4, 100) + '%', top: rand(-15, 95) + '%' });
      anim(sp, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.3) rotate(90deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0) rotate(180deg)', opacity: 0 }], { duration: 900, delay: i * 160, iterations: 2 });
    }
  }

  // a car goes by at the end of the alley: headlights sweep the wall
  function burstSweep() {
    if (still.matches) return;
    const dir = pick([1, -1]);
    anim(sweep, [{ left: dir > 0 ? '-30%' : '100%', opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { left: dir > 0 ? '100%' : '-30%', opacity: 0 }], { duration: 1800, easing: 'ease-in-out' });
  }

  return {
    meta: 'light',
    onTick({ dt, beat }) {
      t += dt;
      const flick = Math.random() < 0.004 ? 0.55 : 1;
      cone.style.setProperty('--glow', ((0.8 + beat.energy * 0.3) * flick).toFixed(3));
      void mistOn;
    },
    onBeat(b) { if (b.bar === 0 && cur && can.style.opacity === '1' && !still.matches) anim(can, [{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }], { duration: 160, fill: 'none' }); },
    onWord({ index, line }) {
      said = index;
      const next = line?.wordTimes?.[index + 1], now = line?.wordTimes?.[index];
      reveal(index, next && now ? (next - now) * 0.8 : 280);
    },
    onTrack() { pieces.splice(0).forEach((p) => p.remove()); cur = null; },
    onReset() { pieces.splice(0).forEach((p) => p.remove()); cur = null; },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
