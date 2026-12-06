// Fridge Magnets: word magnets slide in from the pile and snap into a
// sentence; the last sentence gets shoved aside into the messy pile.
// Chorus uses chunky plastic alphabet letters. The album art is pinned
// up like a takeout menu, and the door rattles on instrumentals.
import { el, css, anim, out, rand, pick, chance, sequencer, clamp, measure, fontReady } from './lib.js';

css('magnets', `
.sc-magnets { background: linear-gradient(100deg, #e9eef0, #fdfefe 40%, #dfe6e9 80%, #cfd8dc); }
.sc-magnets::before { content: ''; position: absolute; right: 3%; top: 15%; width: 16px; height: 45%; border-radius: 8px;
  background: linear-gradient(90deg, #b0bec5, #eceff1, #90a4ae); box-shadow: -4px 6px 10px rgba(0,0,0,.2); }
.sc-magnets::after { content: ''; position: absolute; left: 0; right: 0; top: 64%; height: 6px; background: linear-gradient(#c5cfd4, #f5f8f9); box-shadow: 0 1px 2px rgba(0,0,0,.15); }
.sc-magnets .m { position: absolute; left: 0; top: 0; padding: .18em .42em; background: #fff; color: #111; font: 500 var(--fs, 28px)/1 'DM Mono', monospace;
  box-shadow: 0 2px 0 #ddd, 2px 5px 8px rgba(0,0,0,.22); transition: transform .7s cubic-bezier(.3,1.4,.5,1); white-space: nowrap; }
.sc-magnets .m.serif { font-family: 'Playfair Display', serif; font-weight: 700; }
.sc-magnets .m.pile { opacity: .9; }
.sc-magnets .m.alpha { background: none; box-shadow: none; padding: 0 .02em; font: 700 calc(var(--fs) * 1.8)/1 'Fredoka', sans-serif;
  color: var(--c); text-shadow: 0 2px 0 rgba(0,0,0,.25), 3px 6px 8px rgba(0,0,0,.25); -webkit-text-stroke: 1px rgba(0,0,0,.15); }
.sc-magnets .menu { position: absolute; left: 4%; top: 6%; width: min(20vw, 26vh); aspect-ratio: .8; background: #fff center 30% / 100% auto no-repeat;
  box-shadow: 2px 6px 12px rgba(0,0,0,.25); transform: rotate(-6deg); padding: 6px; }
.sc-magnets .menu span { position: absolute; left: 6%; right: 6%; bottom: 4%; font: 400 min(1.8vw, 2.2vh) 'Caveat', cursive; color: #333; text-align: center; }
.sc-magnets .menu .dot { position: absolute; left: 50%; top: -10px; width: 26px; height: 26px; margin-left: -13px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #ff9a7a, #e24a2b); box-shadow: 1px 3px 4px rgba(0,0,0,.3); }
`);

const PLASTIC = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00', '#8e24aa'];

export default function magnets(root, ctx) {
  root.classList.add('sc-magnets');
  const menu = el('div', 'menu', root);
  el('div', 'dot', menu);
  const menuTxt = el('span', null, menu);
  const seq = sequencer();
  let current = [], pile = [];

  const W = () => root.clientWidth, H = () => root.clientHeight;
  const place = (m, x, y, r) => { m._x = x; m._y = y; m._r = r; m.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`; };

  function toPile(m) {
    m.classList.add('pile');
    const side = chance(0.5);
    const x = side ? rand(W() * 0.02, W() * 0.3) : rand(W() * 0.6, W() * 0.88);
    const y = rand(H() * 0.68, H() * 0.92);
    place(m, x, y, rand(-35, 35));
    pile.push(m);
    if (pile.length > 40) { const g = pile.shift(); out(g, [{ opacity: 1 }, { opacity: 0 }], 400); }
  }

  async function onLine(line) {
    seq.next();
    current.forEach(toPile);
    current = [];
    if (line.isGap) {
      anim(root, [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }], { duration: 350, iterations: 3, fill: 'none' });
      pile.forEach((m) => place(m, m._x + rand(-8, 8), m._y + rand(-4, 4), m._r + rand(-10, 10)));
      return;
    }
    await fontReady("'Fredoka'", 700);
    const alpha = line.isChorus;
    // a "word" is a group of magnets that must stay on one row
    const groups = line.words.map((w) => (alpha ? [...w] : [w]));
    const area = W() * 0.62, cx = W() * 0.6, top = H() * 0.12, bottom = H() * 0.6;
    let fs = clamp(W() / 28, 16, 42);
    const fontFor = () => (alpha ? `700 ${fs * 1.8}px 'Fredoka'` : `500 ${fs}px 'DM Mono'`);
    const tileW = (t) => (alpha ? measure(t, fontFor()) + fs * 0.06 : measure(t, fontFor()) + fs * 0.84);
    const gap = () => (alpha ? fs * 0.8 : fs * 0.4);
    let rows, rowH;
    for (let tries = 0; tries < 14; tries++) {
      rows = [[]];
      let x = 0;
      for (const g of groups) {
        const gw = g.reduce((s2, t) => s2 + tileW(t), 0);
        if (x + gw > area && rows[rows.length - 1].length) { rows.push([]); x = 0; }
        rows[rows.length - 1].push(g);
        x += gw + gap();
      }
      rowH = alpha ? fs * 2 : fs * 1.9;
      if (rows.length * rowH <= bottom - top) break;
      fs *= 0.88;
    }
    root.style.setProperty('--fs', fs + 'px');
    let y = top + ((bottom - top) - rows.length * rowH) / 2;
    let delay = 0;
    const count = groups.flat().length;
    rows.forEach((row) => {
      const total = row.reduce((s2, g) => s2 + g.reduce((a, t) => a + tileW(t), 0), 0) + gap() * (row.length - 1);
      let x = cx - total / 2;
      row.forEach((g) => {
        g.forEach((t) => {
          const m = el('div', 'm' + (alpha ? ' alpha' : chance(0.15) ? ' serif' : ''), root, t);
          if (alpha) m.style.setProperty('--c', pick(PLASTIC));
          const from = pile.length && chance(0.4) ? pick(pile) : null;
          place(m, from ? from._x : pick([-200, W() + 100]), from ? from._y : rand(0, H()), rand(-60, 60));
          m.style.transitionDelay = delay + 'ms';
          m.offsetWidth;
          place(m, x, y + rand(-3, 3), rand(-4, 4));
          delay += clamp((line.duration * 0.5) / count, 25, 180);
          current.push(m);
          x += tileW(t);
        });
        x += gap();
      });
      y += rowH;
    });
  }

  return {
    meta: 'dark',
    onBeat(b) {
      if (b.bar !== 0 || b.level < 0.6) return;
      pile.forEach((m) => m.animate([{ translate: '0 0' }, { translate: `0 ${-2 - b.level * 3}px` }, { translate: '0 0' }], { duration: 200, delay: Math.random() * 60 }));
    },
    onTrack(track) {
      if (track.artUrl) menu.style.backgroundImage = `url("${track.artUrl}")`;
      menuTxt.textContent = track.name;
    },
    onLine,
    destroy() { seq.cancel(); },
  };
}
