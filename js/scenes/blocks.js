// Falling Blocks: a tall well. Each word drops in as a row of letter tiles
// that lands on the stack with a thud; when the next line starts the
// stack flashes and clears. Chorus = bright tiles and a COMBO banner;
// gaps = loose blocks tumble down.
import { el, css, anim, rand, pick, sequencer, clamp } from './lib.js';

css('blocks', `
.sc-blocks { background: #12122a; overflow: hidden; }
.sc-blocks::before { content: ''; position: absolute; inset: 0; background: radial-gradient(circle at 20% 20%, rgba(90,80,200,.25), transparent 40%), radial-gradient(circle at 80% 80%, rgba(200,60,140,.2), transparent 40%); }
.sc-blocks .well { position: absolute; left: 50%; top: 3%; bottom: 4%; translate: -50% 0; width: var(--ww); background: rgba(0,0,0,.45);
  box-shadow: 0 0 0 .6vmin #3d3d7a, 0 0 0 1.2vmin #22224a; background-image: linear-gradient(rgba(255,255,255,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px); background-size: var(--c) var(--c); }
.sc-blocks .t { position: absolute; width: var(--c); height: var(--c); display: grid; place-items: center; color: #fff; font: 400 calc(var(--c) * .62)/1 'Press Start 2P', monospace;
  background: var(--bg); box-shadow: inset calc(var(--c) * -.1) calc(var(--c) * -.1) 0 rgba(0,0,0,.3), inset calc(var(--c) * .1) calc(var(--c) * .1) 0 rgba(255,255,255,.35); text-shadow: 0 2px 0 rgba(0,0,0,.4); }
.sc-blocks .t.flash { background: #fff; color: #fff; }
.sc-blocks .side { position: absolute; top: 8%; color: #b9b9ff; font: 400 clamp(9px, 1.6vmin, 14px)/2 'Press Start 2P', monospace; }
.sc-blocks .side b { display: block; color: #fff; font-size: 1.4em; }
.sc-blocks .combo { position: absolute; left: 50%; top: 40%; translate: -50% -50%; z-index: 5; color: #ffe14a; font: 400 clamp(20px, 6vmin, 60px) 'Press Start 2P', monospace; text-shadow: .1em .1em 0 #c2185b; white-space: nowrap; }
`);

const COLS = ['#e23b4b', '#f08a24', '#f2c21b', '#2bb673', '#1fa6d8', '#5b5bd6', '#b54bd6'];

export default function blocks(root, ctx) {
  root.classList.add('sc-blocks');
  const well = el('div', 'well', root);
  const left = el('div', 'side', root);
  const right = el('div', 'side', root);
  const seq = sequencer();
  let cols = 12, rowsN = 14, c = 30, tiles = [], plan = [], said = -1, lines = 0, score = 0;

  function sizes() {
    const H = root.clientHeight * 0.8, W = root.clientWidth;
    cols = W < 600 ? 10 : W < 1000 ? 14 : 18;
    c = Math.floor(Math.min(H / 12, (W * 0.84) / cols));
    rowsN = Math.floor(H / c);
    well.style.setProperty('--c', c + 'px');
    root.style.setProperty('--c', c + 'px');
    well.style.setProperty('--ww', cols * c + 'px');
    well.style.height = rowsN * c + 'px';
    well.style.bottom = 'auto';
    const narrow = W - cols * c < 260;
    [left, right].forEach((e) => (e.style.display = narrow ? 'none' : ''));
    left.style.left = `calc(50% - ${(cols * c) / 2}px - 15vmin)`;
    right.style.left = `calc(50% + ${(cols * c) / 2}px + 3vmin)`;
  }
  sizes();
  new ResizeObserver(sizes).observe(root);
  function hud() { left.innerHTML = `LINES<b>${lines}</b>`; right.innerHTML = `SCORE<b>${String(score).padStart(6, '0')}</b>`; }
  hud();

  // lay the line out in rows of the well, bottom row first
  function layout(text) {
    const words = text.toUpperCase().replace(/[^A-Z0-9'!?.,&\- ]/g, '').split(/\s+/).filter(Boolean).map((w) => w.slice(0, cols));
    const rows = [[]];
    let len = 0;
    words.forEach((w, i) => {
      if (len && len + 1 + w.length > cols) { rows.push([]); len = 0; }
      rows[rows.length - 1].push({ w, i, x: len ? len + 1 : 0 });
      len += (len ? 1 : 0) + w.length;
    });
    const out = [];
    const n = rows.length;
    rows.forEach((r, ri) => {
      const width = r.reduce((a, o) => Math.max(a, o.x + o.w.length), 0);
      const off = Math.floor((cols - width) / 2);
      // visual row: first row of text sits highest
      const y = rowsN - n + ri;
      r.forEach((o) => out[o.i] = { word: o.w, x: off + o.x, y });
    });
    return out;
  }

  function drop(i, chorus) {
    const p = plan[i];
    if (!p || p.done) return;
    p.done = true;
    const col = chorus ? pick(['#ff4fa3', '#ffe14a', '#4ff0ff']) : pick(COLS);
    [...p.word].forEach((ch, k) => {
      const t = el('div', 't', well, ch);
      t.style.setProperty('--bg', col);
      const x = (p.x + k) * c, y = p.y * c;
      Object.assign(t.style, { left: x + 'px', top: y + 'px' });
      anim(t, [{ transform: `translateY(${-y - c}px)` }, { transform: 'translateY(0)', offset: 0.85 }, { transform: `translateY(${c * 0.08}px)` }, { transform: 'translateY(0)' }], { duration: 300 + p.y * 8, easing: 'cubic-bezier(.5,0,1,.6)' });
      tiles.push(t);
    });
    score += p.word.length * 10;
    hud();
  }

  function clearAll() {
    const old = tiles; tiles = [];
    old.forEach((t) => t.classList.add('flash'));
    setTimeout(() => old.forEach((t) => anim(t, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(0)', opacity: 0 }], 160).finished.then(() => t.remove())), 120);
  }

  function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (tiles.length) { clearAll(); lines++; score += 100; hud(); }
    plan = [];
    if (l.isGap) {
      for (let i = 0; i < 6; i++) setTimeout(() => {
        if (!alive()) return;
        const t = el('div', 't', well, '');
        t.style.setProperty('--bg', pick(COLS));
        const x = Math.floor(rand(cols)) * c;
        Object.assign(t.style, { left: x + 'px', top: '0px' });
        anim(t, [{ transform: 'translateY(-100%) rotate(0)' }, { transform: `translateY(${rowsN * c}px) rotate(${rand(-90, 90)}deg)` }], { duration: 1400, easing: 'cubic-bezier(.5,0,1,1)' }).finished.then(() => t.remove());
      }, i * 250);
      return;
    }
    plan = layout(l.text);
    if (l.isChorus && !l.repeat) {
      const b = el('div', 'combo', root, 'COMBO!');
      anim(b, [{ transform: 'scale(0)' }, { transform: 'scale(1.2)', offset: 0.2 }, { transform: 'scale(1)', offset: 0.8 }, { transform: 'scale(1)', opacity: 0 }], { duration: 1300 }).finished.then(() => b.remove());
    }
    if (l.wordTimes?.length) for (let i = 0; i <= Math.max(0, said); i++) drop(i, l.isChorus);
    else plan.forEach((_, i) => setTimeout(() => alive() && drop(i, l.isChorus), i * clamp(l.duration / plan.length * 0.6, 80, 300)));
    l._chorus = l.isChorus;
    cur = l;
  }
  let cur = null;

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; for (let i = 0; i <= index; i++) drop(i, cur?.isChorus); },
    onBeat(b) { if (b.bar === 0) anim(well, [{ transform: 'translateY(0)' }, { transform: `translateY(${(2 * b.level).toFixed(1)}px)` }, { transform: 'translateY(0)' }], 160); },
    onTrack() { tiles.forEach((t) => t.remove()); tiles = []; lines = score = 0; hud(); },
    destroy() { seq.cancel(); },
  };
}
