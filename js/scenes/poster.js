// Poster: each line is typeset as a poster, and the poster changes style at
// each new section of the song, so a long song walks through a print shop:
//   bars   heavy grotesque on bars of the cover's colour that bleed off the edge
//   swiss  flush-left on a grid, a big disc, the cover in black and white
//   gig    condensed caps stacked over a halftone of the cover
//   riso   two fluorescent inks printed slightly out of register
//   press  wood type in mixed faces, black and red, on cream stock
// Words not sung yet wait in a faint ghost and print solid as they're sung.
// Gaps set the song title instead.
import { el, css, anim, sequencer, measure, fontReady, useFonts, chance, pick, palette, rand } from './lib.js';
import { artCycler } from './art.js';

const FAM = "'Inter Tight', 'Schibsted Grotesk', system-ui, sans-serif";
const ANTON = "'Anton', 'Bebas Neue', sans-serif";
const BEBAS = "'Bebas Neue', sans-serif";
const SLAB = "'Alfa Slab One', serif";
const FAT = "'Abril Fatface', serif";
const PLAY = "'Playfair Display', serif";
const ARCH = "'Archivo Black', 'Inter Tight', sans-serif";
const BH = 1.14; // bar height in em: room for descenders
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const RISO = [['#ff48b0', '#0078bf'], ['#ff6c2f', '#00838a'], ['#ffb511', '#3255a4'], ['#ff48b0', '#00a95c']];

css('poster', `
.sc-poster { background: var(--bg); overflow: hidden; transition: background-color .35s; }
.sc-poster .sheet { position: absolute; inset: 0; overflow: hidden; }
.sc-poster .row { position: absolute; white-space: pre; line-height: 1; }
.sc-poster .row.kk-lyric { display: block; overflow: visible; }
.sc-poster .row .lw { --ghost: .18; }
.sc-poster .bar { position: absolute; display: flex; align-items: center; overflow: hidden; white-space: nowrap; font: 900 var(--fs) / 1 ${FAM}; letter-spacing: -0.04em; }
.sc-poster .bar .row { position: static; }
.sc-poster .bar.vert { writing-mode: vertical-rl; transform: rotate(180deg); justify-content: flex-start; }
.sc-poster .grain { position: absolute; inset: 0; background-image: ${GRAIN}; mix-blend-mode: multiply; opacity: .35; pointer-events: none; }
.sc-poster .pmeta { position: absolute; font: 600 clamp(10px, 1.45vmin, 14px) / 1.35 ${FAM}; letter-spacing: .01em; font-variant-numeric: tabular-nums; }
.sc-poster .pic { position: absolute; background: center / cover no-repeat; }
.sc-poster .disc { position: absolute; border-radius: 50%; mix-blend-mode: multiply; }
.sc-poster .rule { position: absolute; height: 0; }
.sc-poster .dots { position: absolute; inset: 0; pointer-events: none; }
.sc-poster .clip { position: absolute; overflow: hidden; }
`);

const STYLES = ['bars', 'swiss', 'gig', 'riso', 'press'];

export default function poster(root, ctx) {
  root.classList.add('sc-poster');
  const seq = sequencer();
  useFonts('Anton', 'Alfa+Slab+One', 'Abril+Fatface', 'Archivo+Black');
  let pal = palette(ctx);
  let sheet = null, spans = [], said = -1, line = null, n = 0;
  let style = pick(['bars', 'swiss', 'gig']), since = 0, lastChorus = null, riso = 0;
  let pic = null;
  // every line sits, sizes, tilts, drifts and colours itself differently
  let v = { k: 1, ay: 0.5, flip: false, alt: false, ang: 0, dx: 0, dy: 0, sc: 1, blur: 0, t0: 0 }, clock = 0;
  const pics = artCycler(ctx, (url, look) => { pic = { url, look }; }, { every: 3 });
  pics.track();

  const paint = (bg) => { pal = palette(ctx); root.style.setProperty('--bg', bg || pal.ink); };
  paint();

  /** Splits words into k rows of about equal length. */
  function rows(words, k) {
    const per = words.join(' ').length / k;
    const out = [];
    let cur = [];
    for (const w of words) {
      const len = cur.join(' ').length;
      if (cur.length && len + 1 + w.length > per * 1.15 && out.length < k - 1) { out.push(cur); cur = []; }
      cur.push(w);
    }
    if (cur.length) out.push(cur);
    return out;
  }

  /**
   * Breaks words into rows and sizes them to a box. font(i, size) gives the
   * CSS font of row i; track is letter-spacing in em. uniform: one size for
   * every row (else each row fills the width). Returns { rs, sizes }.
   */
  function stack(words, { font, track = 0, W, H, maxRows = 6, uniform = false, lh = 1, upper = false }) {
    const w100 = (t, i) => { const s = upper ? t.toUpperCase() : t; return measure(s, font(i, 100)) + s.length * track * 100; };
    let best = -1, out = null;
    for (let k = 1; k <= Math.min(maxRows, words.length); k++) {
      const rs = rows(words, k);
      let sizes;
      if (uniform) {
        const s = Math.min(...rs.map((r, i) => (100 * W) / Math.max(1, w100(r.join(' '), i))), H / (k * lh));
        sizes = rs.map(() => s);
      } else {
        sizes = rs.map((r, i) => Math.min((100 * W) / Math.max(1, w100(r.join(' '), i)), H * 0.42));
        const sum = sizes.reduce((a, b) => a + b * lh, 0);
        if (sum > H) sizes = sizes.map((x) => (x * H) / sum);
      }
      const mean = sizes.reduce((a, b) => a + b, 0) / sizes.length;
      const score = mean * Math.min(1, 2.4 / (Math.max(...sizes) / Math.min(...sizes)));
      if (score > best) { best = score; out = { rs, sizes }; }
    }
    return out;
  }

  /** Puts the words of one row into spans (lyric words, so word reactions work). */
  function fill(rowEl, words, startIndex, ghost, list) {
    rowEl.classList.add('kk-lyric');
    words.forEach((w, j) => {
      if (j) rowEl.append(' ');
      const k = line?.kw?.[startIndex + j];
      const s = el('span', 'lw' + (ghost ? ' wait' : '') + (k ? ` kw kw-${k}` : ''), rowEl, w);
      (list[startIndex + j] ||= []).push(s);
    });
  }

  const safe = () => {
    const W = root.clientWidth, H = root.clientHeight;
    const m = Math.round(Math.min(W, H) * 0.05);
    return { W, H, m, bottom: W < 640 ? 96 : 62, tall: W < H };
  };

  /* ---------- the five presses ---------- */

  function bars(words, ghost) {
    const { W, H, m, bottom } = safe();
    paint(line?.isChorus ? pal.accent : pal.ink);
    const top = m, availH = H - m - bottom;
    let left = m;
    const s = el('div', 'sheet', root);
    let cols = line?.isChorus ? [pal.ink, pal.paper, pal.ink] : [pal.accent, pal.paper, pal.accent, pal.ink];
    if (v.flip) cols = [...cols].reverse();
    const textOn = (bg) => (bg === pal.ink ? pal.paper : pal.ink);
    let ci = n % cols.length;
    const parts = [], list = [];
    let body = words, offset = 0;
    if (words.length >= 3 && words[0].length >= 3 && words[0].length <= 5 && chance(0.5)) {
      const v = words[0];
      let size = (100 * availH * 0.98) / Math.max(1, measure(v, `900 100px ${FAM}`) - v.length * 4);
      size = Math.min(size, W * 0.24);
      const bg = cols[ci++ % cols.length];
      const b = el('div', 'bar vert', s);
      b.style.cssText = `--fs:${size}px; left:${left}px; top:${top}px; width:${size * 0.96}px; height:${availH}px; background:${bg}; color:${textOn(bg)}; padding:${size * 0.02}px 0;`;
      fill(el('span', 'row', b), [v], 0, ghost, list);
      parts.push(b);
      left += size * 0.96 + m * 0.35;
      body = words.slice(1); offset = 1;
    }
    const gap = m * 0.3;
    const fit = stack(body, { font: (i, z) => `900 ${z}px ${FAM}`, track: -0.04, W: (W - left - m) * 0.97 * v.k, H: (availH - gap * 5) * (0.8 + v.k * 0.2), lh: BH });
    const used = fit.sizes.reduce((a, b) => a + b * BH, 0) + gap * (fit.rs.length - 1);
    let y = top + (offset ? 0 : Math.max(0, (availH - used) * v.ay)), idx = offset;
    fit.rs.forEach((r, i) => {
      const size = fit.sizes[i];
      const bg = cols[ci++ % cols.length];
      const b = el('div', 'bar', s);
      b.style.cssText = `--fs:${size}px; left:${left}px; top:${y}px; right:-8vw; height:${size * BH}px; background:${bg}; color:${textOn(bg)}; padding-left:${size * 0.06}px;`;
      fill(el('span', 'row', b), r, idx, ghost, list);
      idx += r.length;
      parts.push(b);
      y += size * BH + gap;
    });
    parts.forEach((b, i) => anim(b, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, delay: 40 + i * 70, easing: 'cubic-bezier(.7,0,.2,1)' }));
    return { s, list, parts, out: (p, i) => anim(p, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 260, delay: i * 35, easing: 'cubic-bezier(.6,0,.4,1)' }) };
  }

  function swiss(words, ghost) {
    const { W, H, m, bottom, tall } = safe();
    paint(pal.paper);
    const s = el('div', 'sheet', root);
    const ink = pal.ink;
    // the disc, half off the sheet
    const d = el('div', 'disc', s);
    const D = Math.min(W, H) * rand(0.62, 0.9);
    const corner = pick([[1, 0], [1, 1], [0, 1], [0.5, 1]]);
    d.style.cssText = `width:${D}px; height:${D}px; left:${corner[0] * W - D * rand(0.35, 0.65)}px; top:${corner[1] * H - D * rand(0.35, 0.65)}px; background:${v.flip ? pal.soft : pal.accent};`;
    // the masthead: a heavy rule and three columns of small type
    const r = el('div', 'rule', s);
    r.style.cssText = `left:${m}px; right:${m}px; top:${m}px; border-top:${Math.max(4, m * 0.16)}px solid ${ink};`;
    const t = ctx.track;
    const cols = [t?.name || '', t?.artists || '', `No. ${String((line?.index ?? 0) + 1).padStart(2, '0')}`];
    const colW = (W - m * 2) / (tall ? 2 : 4);
    cols.slice(0, tall ? 2 : 3).forEach((c, i) => {
      const e = el('div', 'pmeta', s, c);
      e.style.cssText += `left:${m + colW * i}px; top:${m * 1.45}px; width:${colW - 12}px; color:${ink};`;
    });
    const textTop = m * 1.45 + 44;
    // the cover, in black and white, on the grid
    let picBox = null;
    if (pic) {
      const P = tall ? Math.min(W * 0.4, H * 0.22) : Math.min(H * 0.36, W * 0.22);
      picBox = tall ? { x: W - m - P, y: H - bottom - P, w: P } : { x: W - m - P, y: H - bottom - P, w: P };
      const p = el('div', 'pic', s);
      p.style.cssText = `left:${picBox.x}px; top:${picBox.y}px; width:${P}px; height:${P}px; background-image:url("${pic.url}"); filter:grayscale(1) contrast(1.25); mix-blend-mode:multiply; background-position:${pic.look.x}% ${pic.look.y}%; background-size:${pic.look.scale * 100}%;`;
      anim(p, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 700, delay: 200, easing: 'cubic-bezier(.7,0,.2,1)' });
    }
    const boxW = (tall ? W - m * 2 : W * 0.74 - m) * (0.7 + v.k * 0.3);
    const boxH = H - textTop - bottom - (tall && picBox ? picBox.w + m * 0.5 : 0) - m * 0.4;
    const lh = 0.92;
    const sw = v.alt ? 650 : 800;
    const fit = stack(words, { font: (i, z) => `${sw} ${z}px ${FAM}`, track: -0.045, W: boxW * 0.98, H: boxH, uniform: true, lh, maxRows: 7 });
    const list = [], parts = [];
    let y = textTop + Math.max(0, boxH - fit.sizes[0] * lh * fit.rs.length) * v.ay, idx = 0;
    const sx = m + (tall ? 0 : (W * 0.74 - m - boxW) * (v.flip ? 1 : 0));
    fit.rs.forEach((rw, i) => {
      const z = fit.sizes[i];
      const c = el('div', 'clip', s);
      c.style.cssText = `left:${sx}px; top:${y}px; width:${boxW + 40}px; height:${z * lh + z * 0.12}px;`;
      const row = el('div', 'row', c);
      row.style.cssText = `left:0; top:0; font:${sw} ${z}px/${lh} ${FAM}; letter-spacing:-0.045em; color:${i === fit.rs.length - 1 && v.flip ? pal.accent : ink};`;
      fill(row, rw, idx, ghost, list);
      idx += rw.length;
      anim(row, [{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 620, delay: 60 + i * 80, easing: 'cubic-bezier(.16,1,.3,1)' });
      parts.push(c);
      y += z * lh;
    });
    anim(d, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' });
    return { s, list, parts: [...parts, d], out: (p, i) => anim(p, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-3%)' }], { duration: 260, delay: i * 25, easing: 'ease-in' }) };
  }

  function gig(words, ghost) {
    const { W, H, m, bottom } = safe();
    paint(pal.ink);
    const s = el('div', 'sheet', root);
    if (pic) {
      const p = el('div', 'pic', s);
      p.style.cssText = `inset:0; background-image:url("${pic.url}"); background-position:${pic.look.x}% ${pic.look.y}%; filter:grayscale(1) contrast(1.5) brightness(.75); opacity:.5;`;
      const tint = el('div', 'dots', s);
      tint.style.cssText = `background:${pal.accent}; mix-blend-mode:multiply; opacity:.85;`;
      const dots = el('div', 'dots', s);
      dots.style.background = `radial-gradient(circle, transparent 38%, ${pal.ink} 40%) 0 0 / 7px 7px`;
      anim(p, [{ transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 6000, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    const frame = el('div', 'rule', s);
    frame.style.cssText = `left:${m * 0.6}px; right:${m * 0.6}px; top:${m * 0.6}px; bottom:${bottom - m * 0.3}px; height:auto; border:3px double ${pal.paper}; opacity:.55;`;
    const t = ctx.track;
    const topLine = el('div', 'pmeta', s, (t?.artists || '').toUpperCase());
    topLine.style.cssText += `left:0; right:0; top:${m * 1.2}px; text-align:center; font:400 ${Math.max(16, Math.min(W, H) * 0.045)}px/1 ${BEBAS}; letter-spacing:.3em; color:${pal.paper};`;
    const foot = el('div', 'pmeta', s, (t?.name || '').toUpperCase());
    foot.style.cssText += `left:0; right:0; bottom:${bottom + m * 0.3}px; text-align:center; font:400 ${Math.max(13, Math.min(W, H) * 0.03)}px/1 ${BEBAS}; letter-spacing:.4em; color:${pal.soft};`;
    const top = m * 1.2 + Math.min(W, H) * 0.08, avail = H - top - bottom - m * 1.6 - Math.min(W, H) * 0.04;
    const GF = v.alt ? BEBAS : ANTON;
    const fit = stack(words, { font: (i, z) => `400 ${z}px ${GF}`, track: 0.01, W: (W - m * 3) * 0.96 * v.k, H: avail * (0.75 + v.k * 0.25), lh: 1.02, upper: true });
    const used = fit.sizes.reduce((a, b) => a + b * 1.02, 0);
    let y = top + (avail - used) * v.ay, idx = 0;
    const list = [], parts = [];
    fit.rs.forEach((rw, i) => {
      const z = fit.sizes[i];
      const row = el('div', 'row', s);
      row.style.cssText = `left:0; right:0; top:${y}px; text-align:center; font:400 ${z}px/1.02 ${GF}; text-transform:uppercase; letter-spacing:.01em; color:${(i + (v.flip ? 1 : 0)) % 2 ? pal.accent : pal.paper};`;
      if (i % 2 && line?.isChorus) row.style.color = pal.soft;
      fill(row, rw, idx, ghost, list);
      idx += rw.length;
      anim(row, [{ transform: 'scale(1.35)', opacity: 0, filter: 'blur(8px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 520, delay: i * 110, easing: 'cubic-bezier(.16,1,.3,1)' });
      parts.push(row);
      y += z * 1.02;
    });
    return { s, list, parts: [...parts, topLine, foot, frame], out: (p, i) => anim(p, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 240, delay: i * 20, easing: 'ease-in' }) };
  }

  function risoPrint(words, ghost) {
    const { W, H, m, bottom, tall } = safe();
    const [a, b] = RISO[riso % RISO.length];
    paint('#f1ebdf');
    const s = el('div', 'sheet', root);
    if (pic) {
      // the cover printed in the second ink, a hair off register
      const P = tall ? W * 0.78 : Math.min(H * 0.7, W * 0.42);
      const x = tall ? (W - P) / 2 + rand(-m, m) : W - m - P, y = tall ? H - bottom - P * 0.92 : m * 1.2;
      const blk = el('div', 'pic', s);
      blk.style.cssText = `left:${x}px; top:${y}px; width:${P}px; height:${P}px; background:${b}; mix-blend-mode:multiply; opacity:.9; rotate:${rand(-3, 3)}deg;`;
      const p = el('div', 'pic', s);
      p.style.cssText = `left:${x + P * 0.015}px; top:${y - P * 0.012}px; width:${P}px; height:${P}px; background-image:url("${pic.url}"); background-position:${pic.look.x}% ${pic.look.y}%; filter:grayscale(1) contrast(1.6) brightness(1.1); mix-blend-mode:multiply; rotate:${blk.style.rotate};`;
      const dots = el('div', 'pic', s);
      dots.style.cssText = `left:${x}px; top:${y}px; width:${P}px; height:${P}px; background:radial-gradient(circle, transparent 45%, #f1ebdf 52%) 0 0 / 5px 5px; opacity:.35; rotate:${blk.style.rotate};`;
      anim(blk, [{ transform: 'translate(3%, -2%)' }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    const boxW = (tall ? W - m * 2 : W * 0.62) * (0.72 + v.k * 0.28);
    const boxH = (tall ? H * 0.5 : H - m * 2.4 - bottom) * (0.8 + v.k * 0.2);
    const fit = stack(words, { font: (i, z) => `400 ${z}px ${ARCH}`, track: -0.02, W: boxW, H: boxH, lh: 1, maxRows: 6 });
    const used = fit.sizes.reduce((x, z) => x + z, 0);
    const list = [], parts = [];
    for (const [layer, ink] of [[0, a], [1, b]]) {
      let y = m * 1.4 + Math.max(0, boxH - used) * v.ay, idx = 0;
      fit.rs.forEach((rw, i) => {
        const z = fit.sizes[i];
        const row = el('div', 'row', s);
        const off = layer ? z * 0.055 : 0;
        row.style.cssText = `left:${m + off}px; top:${y - off * 0.6}px; font:400 ${z}px/1 ${ARCH}; letter-spacing:-0.02em; color:${ink}; mix-blend-mode:multiply;`;
        fill(row, rw, idx, ghost, list);
        idx += rw.length;
        if (layer) anim(row, [{ transform: `translate(${z * 0.25}px, ${-z * 0.12}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: 120 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)' });
        else anim(row, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: i * 60 });
        parts.push(row);
        y += z;
      });
    }
    el('div', 'grain', s);
    return { s, list, parts, out: (p) => anim(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 220 }) };
  }

  function press(words, ghost) {
    const { W, H, m, bottom } = safe();
    paint('#eee3c9');
    const s = el('div', 'sheet', root);
    const FACES = [[SLAB, 400, 0.01, true], [BEBAS, 400, 0.04, true], [FAT, 400, 0, false], [`${PLAY}`, 900, -0.01, false, 'italic']];
    const start = n % FACES.length;
    const face = (i) => FACES[(start + i) % FACES.length];
    const font = (i, z) => { const f = face(i); return `${f[4] || ''} ${f[1]} ${z}px ${f[0]}`; };
    const avail = H - m * 2 - bottom, ruleGap = Math.min(W, H) * 0.035;
    // the stack is measured upper-cased where the face is set in caps
    const upperWords = words.map((w) => w);
    const fit = stack(upperWords, { font, track: 0.01, W: (W - m * 3) * 0.95 * v.k, H: (avail - ruleGap * 5) * (0.8 + v.k * 0.2), lh: 1.04, maxRows: 5, upper: true });
    const used = fit.sizes.reduce((x, z) => x + z * 1.04, 0) + ruleGap * (fit.rs.length - 1);
    let y = m + Math.max(0, avail - used) * v.ay, idx = 0;
    const list = [], parts = [];
    const red = '#b3271e', black = '#1d1a17';
    fit.rs.forEach((rw, i) => {
      const z = fit.sizes[i], f = face(i);
      if (i) {
        const r = el('div', 'rule', s);
        r.style.cssText = `left:35%; right:35%; top:${y + ruleGap * 0.6}px; border-top:2px solid ${black}; border-bottom:1px solid ${black}; height:3px; opacity:.8;`;
        parts.push(r);
        y += ruleGap;
      }
      const row = el('div', 'row', s);
      row.style.cssText = `left:0; right:0; top:${y}px; text-align:center; font:${font(i, z)}; line-height:1.04; letter-spacing:${f[2]}em; color:${(i + (v.flip ? 1 : 0)) % 2 ? red : black}; ${f[3] ? 'text-transform:uppercase;' : ''} text-shadow: 0 1px 0 rgba(255,255,255,.35);`;
      fill(row, rw, idx, ghost, list);
      idx += rw.length;
      anim(row, [{ transform: 'scale(1.08)', opacity: 0 }, { transform: 'scale(.995)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 80 + i * 150, easing: 'cubic-bezier(.5,0,.75,0)' });
      parts.push(row);
      y += z * 1.04;
    });
    // worn ink: specks of paper over everything
    const wear = el('div', 'grain', s);
    wear.style.cssText = `mix-blend-mode:screen; opacity:.25; filter:invert(1);`;
    el('div', 'grain', s);
    anim(s, [{ transform: 'none' }, { transform: 'translateY(2px)', offset: 0.5 }, { transform: 'none' }], { duration: 160, delay: 80 });
    return { s, list, parts, out: (p, i) => anim(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: i * 15 }) };
  }

  const PRESS = { bars, swiss, gig, riso: risoPrint, press };

  function clear() {
    if (!sheet) return;
    const old = sheet;
    sheet = null;
    old.parts.forEach((p, i) => old.out(p, i));
    anim(old.s, [{ filter: 'blur(0px)' }, { filter: `blur(${rand(0, 6).toFixed(1)}px)` }], { duration: 380, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => old.s.remove(), 420 + old.parts.length * 35);
  }

  /** A new section gets a new press. */
  function nextStyle(l) {
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !l.isGap;
    if (!l.isGap) lastChorus = chorus;
    if (!(turn || since >= 4 || (l.isGap && since > 1))) return;
    since = 0;
    const pool = (chorus ? ['bars', 'gig', 'riso', 'press'] : STYLES).filter((x) => x !== style);
    style = pick(pool);
  }

  async function show(l, again = false) {
    const alive = seq.next();
    if (!again) {
      pics.line(l); nextStyle(l); n++;
      if (style === 'riso') riso += 1;
      const tilt = { bars: 1.6, swiss: 3, gig: 4, riso: 7, press: 2.5 }[style];
      v = { k: rand(0.74, 1), ay: pick([0, 0.2, 0.5, 0.8, 1]), flip: chance(0.5), alt: chance(0.4), ang: rand(-tilt, tilt), dx: rand(-6, 6), dy: rand(-4, 4), sc: 1 + Math.abs(rand(-tilt, tilt)) * 0.012, blur: pick([0, 0, 4, 10]), t0: clock };
    }
    line = l; said = -1;
    clear();
    await Promise.all([fontReady(FAM, 900), fontReady(ANTON), fontReady(SLAB), fontReady(FAT), fontReady(ARCH), fontReady(BEBAS), fontReady(PLAY, 900)]);
    if (!alive()) return;
    let words = l.words, ghost = !!l.wordTimes?.length;
    if (l.isGap) { words = (ctx.track?.name || '♪').split(/\s+/); ghost = false; }
    if (!words.length) return;
    sheet = PRESS[style](words, ghost);
    spans = l.isGap ? [] : sheet.list;
    hold(0);
    if (v.blur) anim(sheet.s, [{ filter: `blur(${v.blur}px)`, opacity: 0.3 }, { filter: 'blur(0px)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
  }

  /** The sheet drifts and breathes while the line holds. */
  function hold(dt) {
    clock += dt;
    if (!sheet || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (sheet) sheet.s.style.transform = `rotate(${v.ang}deg) scale(${v.sc})`; return; }
    const e = Math.min(clock - v.t0, 8);
    sheet.s.style.transform = `translate(${(v.dx * e).toFixed(1)}px, ${(v.dy * e).toFixed(1)}px) rotate(${(v.ang + Math.sin(clock * 0.6) * 0.25).toFixed(2)}deg) scale(${(v.sc + Math.sin(clock * 1.1) * 0.006 + e * 0.002).toFixed(4)})`;
  }
  const light = (i) => { for (let k = 0; k <= i; k++) spans[k]?.forEach((s) => s.classList.remove('wait')); };
  let ro = new ResizeObserver(() => { if (line && sheet) { const keep = said; show(line, true).then(() => { said = keep; light(keep); }); } });
  ro.observe(root);

  return {
    meta: 'light',
    onLine: (l) => show(l),
    onWord({ index }) { said = index; light(index); },
    onColors() { pal = palette(ctx); if (line) show(line, true); },
    onBeat(b) {
      if (b.bar === 0 && sheet && !line?.isGap && style === 'bars') {
        const bar = pick(sheet.parts);
        anim(bar, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.12)' }, { filter: 'brightness(1)' }], 260);
      }
    },
    onTick({ dt }) { if (dt > 0) hold(dt); },
    onTrack() { pics.track(); if (line?.isGap) show(line, true); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
