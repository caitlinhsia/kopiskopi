// Word Wall: the cover sits in the middle like a photo on a wall, and the
// line is laid over and around it in a heavy grotesque, each word its own
// size. Words wait thin and faint, then swell to heavy in the cover's
// colour as they're sung (Inter Tight is a variable font, so the weight
// animates). The last line blurs back and away as the next one arrives.
import { el, css, anim, sequencer, measure, fontReady, useFonts, clamp, rand, pick, chance, palette } from './lib.js';
import { artCycler, artFrame } from './art.js';

const FAM = "'Inter Tight', 'Schibsted Grotesk', system-ui, sans-serif";
// each spread layout has its own face: a grotesque, a fat italic serif, a soft serif
const FACES = {
  grot: { fam: FAM, lo: 250, hi: 800, style: 'normal', track: -0.035 },
  ital: { fam: "'Playfair Display', serif", lo: 400, hi: 900, style: 'italic', track: -0.02 },
  soft: { fam: "'Fraunces', 'Playfair Display', serif", lo: 200, hi: 900, style: 'normal', track: -0.03 },
};
const LAYOUT_FACE = { left: 'grot', right: 'soft', top: 'grot', bottom: 'soft', bleed: 'ital', inset: 'grot' };

css('wordwall', `
.sc-wordwall { background: radial-gradient(ellipse at 50% 40%, var(--bg1), var(--bg2) 75%); overflow: hidden; }
.sc-wordwall .amb { position: absolute; inset: -20%; background: center / cover no-repeat; filter: blur(70px) saturate(1.3); opacity: .38; transform: scale(1.1); transition: background-image .6s; }
.sc-wordwall .card { position: absolute; left: var(--cx, 50%); top: var(--cy, 46%); translate: -50% -50%; padding: calc(var(--cs) * .045); border-radius: calc(var(--cs) * .03);
  background: #eceae6; box-shadow: 0 2px 0 rgba(255,255,255,.4) inset, 0 calc(var(--cs) * .08) calc(var(--cs) * .2) rgba(0,0,0,.45); transition: transform .5s cubic-bezier(.2,.8,.2,1); }
.sc-wordwall .card .pic { position: relative; overflow: hidden; }
.sc-wordwall .card .pic, .sc-wordwall .card .blank { display: block; width: var(--cs); height: var(--cs); object-fit: cover; border-radius: 2px; background: var(--acc); }
.sc-wordwall .wall { position: absolute; inset: 0; pointer-events: none; }
.sc-wordwall { perspective: 1600px; }
.sc-wordwall .spread { position: absolute; inset: 0; transform-style: preserve-3d; }
.sc-wordwall.bleed .card { opacity: 0; }
.sc-wordwall.bleed .w.on { text-shadow: 0 .04em .3em rgba(0,0,0,.55); }
.sc-wordwall.bleed .amb { inset: 0; filter: brightness(.42) saturate(1.15) contrast(1.05); opacity: 1; transform: scale(1.04); }
.sc-wordwall .amb { transition: background-image .6s, filter .6s, opacity .6s, inset .6s; }
.sc-wordwall .folio { position: absolute; font: 600 clamp(10px, 1.4vmin, 13px) / 1 ${FAM}; letter-spacing: .08em; text-transform: uppercase; color: var(--lit); opacity: .65; font-variant-numeric: tabular-nums; }
.sc-wordwall .w { position: absolute; white-space: nowrap; font: var(--fst, normal) 800 var(--fs) / 1 var(--fam, ${FAM}); letter-spacing: var(--trk, -0.035em); color: rgba(255,255,255,.16);
  font-weight: var(--lo, 250); transition: color .22s ease-out, font-weight .45s cubic-bezier(.2,.8,.2,1), opacity .3s, filter .3s, transform .3s cubic-bezier(.2,.8,.2,1); transform-origin: 0 80%; }
.sc-wordwall .w.on { color: var(--lit); font-weight: var(--hi, 800); }
.sc-wordwall .w.now { transform: scale(1.04); }
`);

export default function wordwall(root, ctx) {
  root.classList.add('sc-wordwall');
  const amb = el('div', 'amb', root);
  const spread = el('div', 'spread', root);
  const card = el('div', 'card', spread);
  const folio = el('div', 'folio', spread);
  useFonts('Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900');
  let layout = null, turnNext = false, page = 1;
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
        if (!info.first) turnNext = true;
      }, { tilt: 3 });
      pics.track();
    } else { pics = null; el('div', 'blank', card); amb.style.backgroundImage = 'none'; }
  }
  // magazine spreads: the cover on one side, the words in the space beside
  // it; or the cover across the whole page with the words over it; or a
  // small print pinned in a corner and the words taking the page
  let box = { x: 0, y: 0, w: 1, h: 1 };
  const POOL = { wide: ['left', 'right', 'bleed', 'inset'], tall: ['top', 'bottom', 'bleed', 'inset'] };
  function size() {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H * 1.1;
    if (!layout || !POOL[tall ? 'tall' : 'wide'].includes(layout)) layout = tall ? 'top' : 'left';
    root.classList.toggle('bleed', layout === 'bleed');
    const set = (cs, cx, cy) => { root.style.setProperty('--cs', Math.round(cs) + 'px'); root.style.setProperty('--cx', Math.round(cx) + 'px'); root.style.setProperty('--cy', Math.round(cy) + 'px'); };
    const bottom = W < 640 ? 100 : 70;
    if (layout === 'top' || layout === 'bottom') {
      const cs = Math.min(W * 0.56, H * 0.3);
      if (layout === 'top') {
        set(cs, W / 2, H * 0.1 + cs * 0.55);
        const top = H * 0.1 + cs * 1.15 + H * 0.04;
        box = { x: W * 0.07, y: top, w: W * 0.86, h: H - bottom - top };
      } else {
        set(cs, W / 2, H - bottom - cs * 0.62);
        box = { x: W * 0.07, y: H * 0.08, w: W * 0.86, h: H - bottom - cs * 1.25 - H * 0.12 };
      }
    } else if (layout === 'left' || layout === 'right') {
      const cs = Math.min(W * 0.32, H * 0.56);
      const L = layout === 'left';
      set(cs, L ? W * 0.07 + cs * 0.55 : W * 0.93 - cs * 0.55, H * 0.46);
      const inner = W * 0.07 + cs * 1.1 + W * 0.05;
      box = L ? { x: inner, y: H * 0.12, w: W * 0.94 - inner, h: H * 0.68 } : { x: W * 0.06, y: H * 0.12, w: W - inner - W * 0.06, h: H * 0.68 };
    } else if (layout === 'inset') {
      const cs = Math.min(W, H) * (tall ? 0.3 : 0.24);
      set(cs, W - cs * 0.7 - W * 0.04, cs * 0.7 + H * 0.05);
      box = tall ? { x: W * 0.07, y: cs * 1.35 + H * 0.06, w: W * 0.86, h: H - bottom - cs * 1.35 - H * 0.08 } : { x: W * 0.06, y: H * 0.1, w: W * 0.94 - cs * 1.45 - W * 0.06, h: H - bottom - H * 0.12 };
    } else { // bleed
      set(Math.min(W, H) * 0.3, W / 2, H / 2);
      box = { x: W * 0.08, y: H * 0.1, w: W * 0.84, h: H - bottom - H * 0.12 };
    }
    const f = FACES[LAYOUT_FACE[layout]];
    root.style.setProperty('--fam', f.fam); root.style.setProperty('--fst', f.style);
    root.style.setProperty('--lo', f.lo); root.style.setProperty('--hi', f.hi); root.style.setProperty('--trk', f.track + 'em');
    folio.textContent = `${String(page).padStart(2, '0')}  ${ctx.track?.name || ''}`;
    folio.style.cssText = layout === 'right' || layout === 'inset' ? `left:${W * 0.06}px; top:${H * 0.05}px;` : `right:${W * 0.06}px; top:${H * 0.05}px; text-align:right;`;
    if (layout === 'inset' && !tall) folio.style.cssText = `left:${W * 0.06}px; bottom:${bottom - 30}px;`;
  }

  /** Turns the page: the spread swings away on its spine and the next swings in. */
  async function turn() {
    const W = root.clientWidth, H = root.clientHeight;
    const pool = POOL[W < H * 1.1 ? 'tall' : 'wide'].filter((x) => x !== layout);
    page += 1;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { layout = pick(pool); size(); return; }
    spread.style.transformOrigin = '0% 50%';
    await anim(spread, [{ transform: 'rotateY(0deg)', opacity: 1, filter: 'brightness(1)' }, { transform: 'rotateY(-80deg)', opacity: 0, filter: 'brightness(.4)' }], { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished.catch(() => {});
    layout = pick(pool);
    size();
    spread.style.transformOrigin = '100% 50%';
    anim(spread, [{ transform: 'rotateY(70deg)', opacity: 0, filter: 'brightness(.5)' }, { transform: 'rotateY(0deg)', opacity: 1, filter: 'brightness(1)' }], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  }
  paint(); cover(); size();

  /** Flows the words into ragged rows, each word its own size; returns placements at a given base size. */
  function flow(words, weights, base, maxW, face) {
    const out = [];
    let x = 0, y = 0, rowH = 0, row = [], widest = 0;
    const flush = () => {
      row.forEach((p) => { p.y = y + rowH - p.h; });
      widest = Math.max(widest, x);
      y += rowH * 0.98; x = 0; rowH = 0; row = [];
    };
    words.forEach((w, i) => {
      const s = base * weights[i];
      const wd = measure(w, `${face.style} ${face.hi} ${s}px ${face.fam}`) * 0.965;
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
    const turning = turnNext; turnNext = false;
    line = l; said = -1;
    paint();
    folio.textContent = `${String(page + (turning ? 1 : 0)).padStart(2, '0')}  ${ctx.track?.name || ''}`;
    if (wall && turning) { wall.remove(); wall = null; }
    if (turning) { await turn(); if (!alive()) return; }
    if (wall) {
      const old = wall; wall = null;
      // each line leaves its own way: blurs back, slides off, or drops away
      const exits = [
        [{ filter: 'blur(0px)', opacity: 1, transform: old.style.transform }, { filter: 'blur(14px)', opacity: 0, transform: old.style.transform + ' scale(.94)' }],
        [{ opacity: 1, transform: old.style.transform }, { opacity: 0, transform: old.style.transform + ` translateX(${pick([-1, 1]) * 12}%)` }],
        [{ opacity: 1, transform: old.style.transform }, { opacity: 0, filter: 'blur(4px)', transform: old.style.transform + ' translateY(10%) rotate(3deg)' }],
      ];
      anim(old, pick(exits), { duration: 520, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => old.remove(), () => old.remove());
    }
    anim(card, [{ transform: 'scale(1)' }, { transform: 'scale(.985)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
    if (l.isGap) return;
    const face = FACES[LAYOUT_FACE[layout]];
    await fontReady(face.fam, face.hi);
    if (!alive()) return;
    const H = root.clientHeight;
    const maxW = box.w, availH = box.h;
    // longer words tend to get set bigger, so the line has a shape
    const weights = l.words.map((w) => {
      const long = w.replace(/\W/g, '').length;
      const r = long >= 6 ? pick([1, 1.2, 1.35]) : long >= 4 ? pick([0.8, 1, 1.2]) : pick([0.62, 0.75, 0.9]);
      return r * (l.isChorus ? 1.1 : 1);
    });
    // this line's own spot inside the text area: a size, a corner, a tilt
    const k = rand(0.7, 1);
    const bw = maxW * k, bh = availH * (0.75 + k * 0.25);
    let base = Math.min(H * 0.2, box.w * 0.3) * rand(0.8, 1.05), f;
    for (let i = 0; i < 40; i++) {
      f = flow(l.words, weights, base, bw, face);
      if (f.height <= bh && f.widest <= bw * 1.02) break;
      base *= 0.93;
    }
    const ax = pick([0, 0.5, 1]), ay = pick([0, 0.35, 0.5, 0.7, 1]);
    const ox = box.x + (box.w - f.widest) * ax, oy = box.y + (box.h - f.height) * ay;
    const timed = !!l.wordTimes?.length;
    const wl = el('div', 'wall', spread);
    // colour and weight of the lit words change from line to line
    const lits = l.isChorus ? [pal.accent, '#fff4e6'] : [pal.soft, pal.accent, '#f3ece2', `hsl(${(pal.h + 30) % 360} 70% 72%)`];
    wl.style.setProperty('--lit', pick(lits));
    wl.style.setProperty('--hi', Math.round(face.hi - rand(0, 200)));
    if (face.style === 'italic' && chance(0.35)) wl.style.setProperty('--fst', 'normal');
    hold = { ang: rand(-5, 5), dx: rand(-5, 5), dy: rand(-3, 3), t0: clock, ox: ox + f.widest / 2, oy: oy + f.height / 2 };
    wl.style.transformOrigin = `${hold.ox}px ${hold.oy}px`;
    breathe(0, wl);
    const ent = pick(['blur', 'drop', 'side', 'scale']);
    spans = f.out.map((p, i) => {
      const s = el('span', 'w' + (timed ? '' : ' on'), wl, p.w);
      s.style.cssText = `--fs:${p.s}px; left:${ox + p.x}px; top:${oy + p.y}px;`;
      const from = ent === 'blur' ? { opacity: 0, filter: 'blur(10px)', translate: '0 .12em' } : ent === 'drop' ? { opacity: 0, translate: '0 -.6em', rotate: `${rand(-12, 12)}deg` } : ent === 'side' ? { opacity: 0, translate: `${ax > 0.5 ? '' : '-'}.8em 0` } : { opacity: 0, scale: '.4' };
      anim(s, [from, { opacity: 1, filter: 'blur(0px)', translate: '0 0', rotate: '0deg', scale: '1' }], { duration: ent === 'drop' ? 560 : 420, delay: i * (ent === 'scale' ? 45 : 28), easing: ent === 'drop' ? 'cubic-bezier(.2,1.4,.4,1)' : 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      return s;
    });
    wall = wl;
    if (timed) for (let i = 0; i <= said; i++) spans[i]?.classList.add('on');
  }

  /** The line drifts and breathes while it's held. */
  let hold = null, clock = 0;
  function breathe(dt, target = wall) {
    clock += dt;
    if (!target || !hold) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const e = still ? 0 : Math.min(clock - hold.t0, 8);
    target.style.transform = `translate(${(hold.dx * e).toFixed(1)}px, ${(hold.dy * e).toFixed(1)}px) rotate(${(hold.ang + (still ? 0 : Math.sin(clock * 0.7) * 0.4)).toFixed(2)}deg) scale(${(1 + (still ? 0 : Math.sin(clock * 1.2) * 0.008 + e * 0.003)).toFixed(4)})`;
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
    onTick({ dt }) { if (dt > 0) breathe(dt); },
    onTrack() { cover(); paint(); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
