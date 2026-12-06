// Poster: each line is typeset as a poster. Heavy grotesque, set as big as
// each row allows, on bars of the cover's colour, paper and ink that run off
// the edge of the screen. A short word at the start of a line can turn on
// its side and run up a column. Words not sung yet wait in a faint ghost and
// snap solid as they're sung. Chorus inverts the sheet; gaps set the song
// title instead.
import { el, css, anim, sequencer, measure, fontReady, clamp, chance, pick, palette } from './lib.js';

const FAM = "'Inter Tight', 'Schibsted Grotesk', system-ui, sans-serif";
const FONT = (s) => `900 ${s}px ${FAM}`;
const TRACK = -0.04; // letter-spacing in em
const BH = 1.06; // bar height in em: room for descenders

css('poster', `
.sc-poster { background: var(--bg); overflow: hidden; transition: background-color .25s; }
.sc-poster .sheet { position: absolute; inset: 0; }
.sc-poster .bar { position: absolute; display: flex; align-items: center; overflow: hidden; white-space: nowrap;
  font: 900 var(--fs) / 1 ${FAM}; letter-spacing: ${TRACK}em; }
.sc-poster .bar .row { display: block; white-space: pre; line-height: 1.12; }
.sc-poster .bar .w { display: inline-block; transition: opacity .14s ease-out, transform .2s cubic-bezier(.2,.8,.2,1); }
.sc-poster .bar .w.ghost { opacity: .2; transform: translateY(.03em); }
.sc-poster .bar.vert { writing-mode: vertical-rl; transform: rotate(180deg); justify-content: flex-start; }
.sc-poster .tag { position: absolute; font: 600 clamp(10px, 1.5vmin, 14px) / 1 ${FAM}; letter-spacing: .02em; color: var(--tagc); opacity: .7; }
`);

export default function poster(root, ctx) {
  root.classList.add('sc-poster');
  const seq = sequencer();
  let pal = palette(ctx);
  let sheet = null, spans = [], said = -1, line = null, n = 0;

  const paint = () => {
    pal = palette(ctx);
    root.style.setProperty('--bg', line?.isChorus ? pal.accent : pal.ink);
    root.style.setProperty('--tagc', line?.isChorus ? pal.ink : pal.paper);
  };
  paint();

  /** Splits words into k rows of about equal length. */
  function rows(words, k) {
    const chars = words.join(' ').length;
    const per = chars / k;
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

  const widthAt100 = (t) => measure(t, FONT(100)) + t.length * TRACK * 100;

  function build(words, opts = {}) {
    const W = root.clientWidth, H = root.clientHeight;
    const m = Math.round(Math.min(W, H) * 0.045);
    const top = m, availH = H - m * 2 - (W < 640 ? 70 : 40); // keep clear of the controls
    let left = m;
    const s = el('div', 'sheet', root);
    const cols = line?.isChorus ? [pal.ink, pal.paper, pal.ink] : [pal.accent, pal.paper, pal.accent, pal.ink];
    const textOn = (bg) => (bg === pal.ink ? pal.paper : pal.ink);
    let ci = n % cols.length;
    const bars = [];
    const made = [];

    // a short first word can run up a side column
    let body = words;
    if (opts.vertical && words.length >= 3 && words[0].length >= 3 && words[0].length <= 5) {
      const v = words[0];
      let size = (100 * availH * 0.98) / Math.max(1, widthAt100(v));
      size = Math.min(size, W * 0.24);
      const bg = cols[ci++ % cols.length];
      const b = el('div', 'bar vert', s);
      b.style.cssText = `--fs:${size}px; left:${left}px; top:${top}px; width:${size * 0.96}px; height:${availH}px; background:${bg}; color:${textOn(bg)}; padding:${size * 0.02}px 0;`;
      made.push([b, v]);
      bars.push(b);
      left += size * 0.96 + m * 0.35;
      body = words.slice(1);
    }

    const availW = W - left; // bars bleed off the right edge
    const gap = m * 0.3;
    // try every row count and keep whichever sets the type biggest in this frame
    const setRows = (rs) => {
      let sz = rs.map((r) => Math.min((100 * (availW - m) * 0.97) / Math.max(1, widthAt100(r.join(' '))), availH * 0.42));
      const sum = sz.reduce((a, b) => a + b * BH, 0);
      if (sum + gap * (rs.length - 1) > availH) { const k = (availH - gap * (rs.length - 1)) / sum; sz = sz.map((x) => x * k); }
      return sz;
    };
    let rs = [body], sizes = setRows(rs), best = -1;
    for (let k = 1; k <= Math.min(6, body.length); k++) {
      const r = rows(body, k), sz = setRows(r);
      const score = sz.reduce((a, b) => a + b, 0) / sz.length * Math.min(1, 2.4 / (Math.max(...sz) / Math.min(...sz))); // big, and not too uneven
      if (score > best) { best = score; rs = r; sizes = sz; }
    }
    // centre the stack in the space when it doesn't fill it
    const used = sizes.reduce((a, b) => a + b * BH, 0) + gap * (rs.length - 1);
    let y = top + (opts.vertical && bars.length ? 0 : Math.max(0, (availH - used) / 2));
    rs.forEach((r, i) => {
      const size = sizes[i];
      const bg = cols[ci++ % cols.length];
      const b = el('div', 'bar', s);
      b.style.cssText = `--fs:${size}px; left:${left}px; top:${y}px; right:-2px; height:${size * BH}px; background:${bg}; color:${textOn(bg)}; padding-left:${size * 0.06}px;`;
      made.push([b, r.join(' ')]);
      bars.push(b);
      y += size * BH + gap;
    });

    // words into spans, in reading order
    const sp = [];
    for (const [b, text] of made) {
      const row = el('span', 'row', b); // a plain inline run, so the spaces between words survive
      text.split(' ').forEach((w, j) => { if (j) row.append(' '); sp.push(el('span', 'w' + (opts.ghost ? ' ghost' : ''), row, w)); });
    }
    // bars wipe in from the left, one after another
    bars.forEach((b, i) => anim(b, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 360, delay: 40 + i * 70, easing: 'cubic-bezier(.7,0,.2,1)' }));
    return { s, sp, bars };
  }

  function clear() {
    if (!sheet) return;
    const old = sheet;
    sheet = null;
    old.bars.forEach((b, i) => anim(b, [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: 240, delay: i * 35, easing: 'cubic-bezier(.6,0,.4,1)' }));
    setTimeout(() => old.s.remove(), 240 + old.bars.length * 35 + 30);
  }

  async function show(l) {
    const alive = seq.next();
    line = l; said = -1; n++;
    paint();
    clear();
    await fontReady(FAM, 900);
    if (!alive()) return;
    if (l.isGap) {
      // between verses the sheet sets the song itself
      const t = ctx.track;
      const words = t ? `${t.name}`.split(/\s+/) : ['♪'];
      sheet = build(words, { vertical: false });
      sheet.bars.forEach((b) => { b.style.opacity = 0.9; });
      return;
    }
    const timed = !!l.wordTimes?.length;
    sheet = build(l.words, { vertical: l.words.length >= 3 && chance(0.5), ghost: timed });
    spans = sheet.sp;
    if (timed) for (let i = 0; i <= said; i++) spans[i]?.classList.remove('ghost');
  }

  let ro = new ResizeObserver(() => { if (line && sheet) { const keep = said; show(line).then(() => { said = keep; spans.forEach((s, i) => i <= keep && s.classList.remove('ghost')); }); } });
  ro.observe(root);

  return {
    meta: 'light',
    onLine: show,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) spans[i]?.classList.remove('ghost'); },
    onColors() { paint(); if (line) show(line); },
    onBeat(b) {
      if (b.bar === 0 && sheet && !line?.isGap) {
        const bar = pick(sheet.bars);
        anim(bar, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.12)' }, { filter: 'brightness(1)' }], 260);
      }
    },
    onTrack() { if (line?.isGap) show(line); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
