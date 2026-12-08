// Love Letter: a desk at night, a candle burning beside the ink bottle. The
// letter is written line by line down the page in a fine script, the
// fountain pen moving along each word as it's sung, the camera leaning over
// the line being written. Chorus lines go in red ink, centred and larger;
// a word of love gets a little heart drawn after it. When the page is full
// (or the song takes a breath) the letter is signed, folded in three, slipped
// into its envelope, sealed with wax and set on the pile, and a fresh sheet
// of different stationery, in a different hand, slides in.
import { el, css, anim, rand, pick, chance, clamp, sequencer, fontReady, lyric, useFonts, noise } from './lib.js';

const SW = 640, SH = 860; // a sheet, in world units
const HANDS = [
  { fam: "'Pinyon Script', cursive", w: 400, lh: 1.25, size: 60 },
  { fam: "'Great Vibes', cursive", w: 400, lh: 1.2, size: 66 },
  { fam: "'Dancing Script', cursive", w: 600, lh: 1.15, size: 58 },
  { fam: "'La Belle Aurore', cursive", w: 400, lh: 1.25, size: 56 },
  { fam: "'Playfair Display', Georgia, serif", w: 400, lh: 1.2, size: 50, italic: true },
];
const PAPERS = ['s-cream', 's-air', 's-pink', 's-parch', 's-blue'];
const OPEN = ['My dearest,', 'Darling,', 'To you,', 'Dear heart,', 'My love,'];
const CLOSE = ['Yours, always', 'Forever yours', 'With all my love', 'Always,', 'Only yours'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('loveletter', `
.sc-loveletter { overflow: hidden; background: #160b05; }
.sc-loveletter .world { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; will-change: transform; }
.sc-loveletter .desk { position: absolute; left: -2400px; top: -2000px; width: 4800px; height: 4000px; background:
  repeating-linear-gradient(88deg, rgba(0,0,0,.09) 0 3px, transparent 3px 18px, rgba(255,255,255,.03) 18px 20px, transparent 20px 52px),
  linear-gradient(170deg, #4f2c17, #2c170a 60%, #1e0f06); }
.sc-loveletter .glow { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light;
  background: radial-gradient(ellipse 60% 55% at var(--cx, 78%) var(--cy, 12%), rgba(255,190,110,var(--ga, .9)), transparent 70%); }
.sc-loveletter .shade { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(circle 140vmax at var(--cx, 78%) var(--cy, 12%), transparent 18%, rgba(10,4,0,.35) 45%, rgba(10,4,0,.72) 80%); }
.sc-loveletter .sheet { position: absolute; left: ${-SW / 2}px; top: ${-SH / 2}px; width: ${SW}px; height: ${SH}px; color: var(--ink, #1d2547); transform-origin: 50% 50%;
  box-shadow: 0 3px 3px rgba(0,0,0,.25), 18px 40px 60px rgba(0,0,0,.55); }
.sc-loveletter .sheet::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 30% 15%, rgba(255,255,255,.25), transparent 60%), linear-gradient(transparent 70%, rgba(80,50,10,.08)); }
.sc-loveletter .s-cream { background: repeating-linear-gradient(90deg, rgba(150,120,70,.05) 0 1px, transparent 1px 5px), radial-gradient(ellipse at 30% 15%, #fffbf2, #f6ecd6 70%, #ecdcbb); }
.sc-loveletter .s-parch { background: radial-gradient(ellipse at 20% 80%, rgba(150,100,40,.18), transparent 40%), radial-gradient(ellipse at 85% 10%, rgba(150,100,40,.14), transparent 35%), linear-gradient(#f1e0b9, #e6cf9d); }
.sc-loveletter .s-pink { background: radial-gradient(ellipse at 30% 15%, #fff4f4, #fbe1e3 70%, #f3cdd2); }
.sc-loveletter .s-blue { background: repeating-linear-gradient(transparent 0 69px, rgba(90,120,180,.18) 69px 70px) 0 120px, linear-gradient(#f2f5fb, #e2e9f5); }
.sc-loveletter .s-air { background: radial-gradient(ellipse at 30% 15%, #fbfcff, #eef1f8); border: 18px solid transparent; box-sizing: border-box;
  border-image: repeating-linear-gradient(-45deg, #c8102e 0 22px, #fbfcff 22px 34px, #1f3b8c 34px 56px, #fbfcff 56px 68px) 18; }
.sc-loveletter .frame { position: absolute; inset: 22px; border: 1px solid rgba(160,118,60,.4); pointer-events: none; }
.sc-loveletter .rose { position: absolute; right: 26px; bottom: 30px; width: 120px; opacity: .75; rotate: -20deg; }
.sc-loveletter .salute { position: absolute; left: 70px; top: 70px; white-space: nowrap; opacity: .85; }
.sc-loveletter .ln { position: absolute; left: 70px; right: 70px; display: flex; }
.sc-loveletter .ln .txt { flex: 1; --ljust: flex-start; --lalign: left; --ghost: .08; --gblur: 1px; }
.sc-loveletter .ln.chorus .txt { --ljust: center; --lalign: center; color: #9d1027; }
.sc-loveletter .ln .txt { --hero: #9d1027; }
.sc-loveletter .ln.chorus .txt { --hero: #1d2547; }
.sc-loveletter .ln .txt .lw:not(.wait) { animation: kk-ll-ink .4s ease-out; text-shadow: 0 0 .5px currentColor; }
@keyframes kk-ll-ink { from { clip-path: inset(-30% 100% -30% 0); filter: brightness(.5); } to { clip-path: inset(-30% -6% -30% 0); filter: none; } }
.sc-loveletter .ln.dry .txt { opacity: .78; transition: opacity 3s; }
.sc-loveletter .heart { position: absolute; width: 34px; height: 30px; overflow: visible; }
.sc-loveletter .heart path, .sc-loveletter .flour path { fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-dasharray: 300; stroke-dashoffset: 300; animation: kk-ll-draw 1s ease-out forwards; }
@keyframes kk-ll-draw { to { stroke-dashoffset: 0; } }
.sc-loveletter .flour { position: absolute; left: 50%; width: 260px; height: 40px; translate: -50% 0; overflow: visible; color: #9d1027; opacity: .8; }
.sc-loveletter .sign { position: absolute; right: 80px; text-align: right; white-space: nowrap; }
.sc-loveletter .pen { position: absolute; left: 0; top: 0; width: 300px; height: 26px; transform-origin: 0 50%; pointer-events: none; z-index: 30;
  transition: translate .24s cubic-bezier(.3,.8,.3,1); rotate: -36deg; filter: drop-shadow(30px 46px 14px rgba(0,0,0,.45)); }
.sc-loveletter .pen i { position: absolute; inset: 0; border-radius: 0 40% 40% 0; background: linear-gradient(#3a2b3a, #120b12 60%, #2c202c); }
.sc-loveletter .pen b { position: absolute; left: -12%; top: 18%; width: 14%; height: 64%; background: linear-gradient(#f0d27f, #a87b26); clip-path: polygon(0 50%, 100% 0, 100% 100%); }
.sc-loveletter .pen u { position: absolute; left: 40%; top: -12%; width: 3%; height: 124%; background: #d8b562; }
.sc-loveletter .prop { position: absolute; }
.sc-loveletter .bottle { width: 150px; height: 150px; border-radius: 30% 30% 40% 40%; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.5), transparent 25%), radial-gradient(circle at 50% 60%, #1b2350, #070a1c 70%); box-shadow: 20px 40px 40px rgba(0,0,0,.6); }
.sc-loveletter .bottle::after { content: ''; position: absolute; left: 35%; top: -26px; width: 30%; height: 34px; border-radius: 6px; background: linear-gradient(90deg, #222, #555, #222); }
.sc-loveletter .candle { width: 90px; height: 90px; border-radius: 50%; background: radial-gradient(circle at 40% 40%, #fff8e6, #f1e2bf 60%, #c8b48a); box-shadow: 20px 40px 40px rgba(0,0,0,.6), 0 0 0 16px #8a6a32, 0 0 0 20px #5a4320; }
.sc-loveletter .flame { position: absolute; left: 50%; top: 50%; width: 26px; height: 52px; translate: -50% -88%; border-radius: 50% 50% 50% 50% / 70% 70% 30% 30%;
  background: radial-gradient(ellipse at 50% 75%, #fff, #ffe08a 35%, #ff9b2e 70%, transparent 72%); filter: blur(1px) drop-shadow(0 0 30px rgba(255,170,60,.9)); transform-origin: 50% 100%; }
.sc-loveletter .env { position: absolute; width: ${SW * 0.82}px; height: ${SW * 0.5}px; background: linear-gradient(#efe2c4, #e3d1aa); box-shadow: 14px 30px 40px rgba(0,0,0,.5); }
.sc-loveletter .env::before { content: ''; position: absolute; inset: 0; background: linear-gradient(to top right, transparent 49.5%, rgba(0,0,0,.08) 50%, transparent 50.5%), linear-gradient(to top left, transparent 49.5%, rgba(0,0,0,.08) 50%, transparent 50.5%); }
.sc-loveletter .env .flap { position: absolute; left: 0; right: 0; top: 0; height: 60%; background: linear-gradient(#e8d8b4, #d9c497); clip-path: polygon(0 0, 100% 0, 50% 100%); transform-origin: 50% 0; }
.sc-loveletter .seal { position: absolute; left: 50%; top: 52%; width: 100px; height: 100px; translate: -50% -50%; border-radius: 47% 53% 50% 50%; display: grid; place-items: center; z-index: 2;
  background: radial-gradient(circle at 38% 32%, #e0474c, #9e1420 55%, #6b0a12); box-shadow: 0 4px 8px rgba(0,0,0,.45), inset 0 0 0 9px rgba(0,0,0,.14);
  color: rgba(60,0,8,.6); font: italic 900 50px / 1 'Playfair Display', serif; }
`);

export default function loveletter(root, ctx) {
  root.classList.add('sc-loveletter');
  useFonts('Pinyon+Script', 'Great+Vibes', 'Dancing+Script:wght@600', 'La+Belle+Aurore');
  const world = el('div', 'world', root);
  el('div', 'desk', world);
  const bottle = el('div', 'prop bottle', world);
  const candle = el('div', 'prop candle', world);
  const flame = el('div', 'flame', candle);
  const pile = el('div', 'prop', world);
  const glow = el('div', 'glow', root);
  const shade = el('div', 'shade', root);
  const pen = el('div', 'pen', world);
  el('i', null, pen); el('b', null, pen); el('u', null, pen);
  const seq = sequencer();
  let sheet = null, lines = null, y = 0, hand = HANDS[0], cur = null, said = -1, t = 0, cam = null, focusY = 0, letters = 0, written = 0;

  const view = () => ({ W: root.clientWidth || innerWidth, H: root.clientHeight || innerHeight });
  const scale = () => { const { W, H } = view(); return W < H ? (W * 0.94) / SW : Math.min((W * 0.56) / SW, (H * 1.05) / SH); };

  function layoutProps() {
    Object.assign(bottle.style, { left: SW / 2 + 90 + 'px', top: -SH / 2 + 380 + 'px' });
    Object.assign(candle.style, { left: SW / 2 + 120 + 'px', top: -SH / 2 + 60 + 'px' });
    Object.assign(pile.style, { left: -SW / 2 - 700 + 'px', top: -SH / 2 + 120 + 'px' });
  }
  layoutProps();

  /** A fresh sheet slides in; the old one (if any) is folded and put away. */
  function newSheet() {
    if (sheet) fold(sheet);
    letters++;
    hand = letters === 1 ? HANDS[0] : pick(HANDS.filter((h) => h !== hand));
    const paper = letters === 1 ? 's-cream' : pick(PAPERS);
    sheet = el('div', 'sheet ' + paper, world);
    sheet.style.setProperty('--ink', pick(['#1d2547', '#14213d', '#2b1d3a', '#1b1b1b', '#24304f']));
    sheet.style.rotate = rand(-2, 2) + 'deg';
    if (paper !== 's-air') el('div', 'frame', sheet);
    if (paper === 's-pink' || paper === 's-parch') {
      const r = el('div', 'rose', sheet);
      r.innerHTML = '<svg viewBox="0 0 100 160"><path d="M50 160 C 48 120, 54 90, 50 60" stroke="#4a6b3a" stroke-width="4" fill="none"/><path d="M50 100 c -20 -6 -26 -20 -18 -26 c 8 6 16 14 18 26z" fill="#5d7d45"/><path d="M50 62 c -22 -4 -26 -30 -10 -40 c 6 -6 16 -6 20 2 c 6 -8 18 -4 18 6 c 8 14 -6 32 -28 32z" fill="#a0263a"/><path d="M44 30 c 6 6 14 6 18 -2" stroke="#6b0f1f" stroke-width="2" fill="none"/></svg>';
    }
    const sal = el('div', 'salute', sheet, pick(OPEN));
    sal.style.font = `${hand.italic ? 'italic ' : ''}${hand.w} ${hand.size * 0.8}px/1 ${hand.fam}`;
    lines = el('div', null, sheet);
    y = 70 + hand.size * 1.3;
    written = 0;
    if (letters > 1 && !still.matches) anim(sheet, [{ transform: `translate(${rand(-1, 1) > 0 ? 900 : -900}px, 120px) rotate(${rand(-14, 14)}deg)` }, { transform: 'none' }], { duration: 900, delay: 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    focusY = -SH / 2 + y;
  }

  /** Sign, fold in three, envelope, wax, onto the pile. */
  function fold(s) {
    const sg = el('div', 'sign', s, `${pick(CLOSE)},\n${ctx.track?.artists?.split(',')[0] || 'me'}`);
    sg.style.whiteSpace = 'pre';
    sg.style.bottom = '70px';
    sg.style.font = `${hand.italic ? 'italic ' : ''}${hand.w} ${hand.size * 0.75}px/1.3 ${hand.fam}`;
    if (still.matches) { s.remove(); return; }
    const env = el('div', 'env', world);
    Object.assign(env.style, { left: -SW * 0.41 + 'px', top: SH / 2 + 60 + 'px', opacity: '0' });
    const flap = el('div', 'flap', env);
    flap.style.transform = 'rotateX(180deg)';
    const steps = [
      [s, [{ transform: 'none' }, { transform: 'perspective(1400px) rotateX(55deg) scaleY(.66)', offset: 0.45 }, { transform: 'perspective(1400px) rotateX(0deg) scaleY(.34) translateY(-30px)' }], { duration: 900, delay: 500, easing: 'ease-in-out', fill: 'forwards' }],
      [env, [{ opacity: 0, transform: 'translateY(120px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: 900, fill: 'forwards' }],
      [s, [{ transform: 'perspective(1400px) scaleY(.34) translateY(-30px)' }, { transform: `perspective(1400px) scaleY(.3) scaleX(.8) translateY(${SH * 1.7}px)`, opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 1450, easing: 'ease-in', fill: 'forwards', composite: 'replace' }],
      [flap, [{ transform: 'rotateX(180deg)' }, { transform: 'rotateX(0deg)' }], { duration: 400, delay: 2050, fill: 'forwards' }],
    ];
    for (const [e, k, o] of steps) anim(e, k, o);
    setTimeout(() => {
      const seal = el('div', 'seal', env, 'k');
      anim(seal, [{ transform: 'scale(1.8)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.9,.3,1)' });
    }, 2450);
    const a = anim(env, [{ transform: 'none' }, { transform: `translate(${-SW * 1.3 + rand(-40, 40)}px, ${-SH * 0.55 + pile.childElementCount * -10}px) rotate(${rand(-12, 12)}deg) scale(.7)` }], { duration: 800, delay: 3000, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    a.finished.then(() => {
      s.remove();
      // leave a copy on the pile
      env.style.opacity = '1';
      const keep = env.cloneNode(true);
      keep.getAnimations?.().forEach((x) => x.cancel());
      Object.assign(keep.style, { left: rand(-20, 20) + 'px', top: -pile.childElementCount * 10 + 'px', rotate: rand(-12, 12) + 'deg', scale: '.7', transform: 'none' });
      keep.querySelector('.flap').style.transform = 'none';
      pile.appendChild(keep);
      while (pile.childElementCount > 6) pile.firstChild.remove();
      env.remove();
    }, () => { s.remove(); env.remove(); });
  }

  function movePen(span) {
    if (!span || !cur) return;
    const box = cur.box;
    const x = -SW / 2 + box.offsetLeft + span.offsetLeft + span.offsetWidth;
    const yy = -SH / 2 + box.offsetTop + span.offsetTop + span.offsetHeight * 0.82;
    pen.style.translate = `${x}px ${yy}px`;
  }

  async function onLine(line) {
    const alive = seq.next();
    said = -1;
    if (line.isGap) {
      // a breath in the song: sign this one off once there's something on it
      if (written >= 3) newSheet();
      return;
    }
    const chorus = !!line.isChorus;
    const rows = chorus ? 2 : line.text.length > 34 ? 2 : 1;
    const lh = hand.size * hand.lh * (chorus ? 1.25 : 1);
    const h = rows * lh + 8;
    if (y + h > SH - 170) { newSheet(); }
    if (cur) cur.box.classList.add('dry');
    const box = el('div', 'ln' + (chorus ? ' chorus' : ''), lines);
    Object.assign(box.style, { top: y + 'px', height: h + 'px' });
    if (chorus) box.style.left = box.style.right = '50px';
    const txt = el('div', 'txt', box);
    cur = { box, txt, lyr: null, line, hearts: new Set() };
    focusY = -SH / 2 + y + h / 2;
    y += h + (chorus ? 26 : 10);
    written++;
    if (chorus && chance(0.5)) {
      const f = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      f.setAttribute('class', 'flour'); f.setAttribute('viewBox', '0 0 260 40');
      f.innerHTML = '<path d="M10 20 C 60 0, 90 40, 130 20 S 200 0, 250 20 M120 22 c 6 -14 14 -14 20 0"/>';
      f.style.top = y - 20 + 'px';
      lines.appendChild(f);
      y += 22;
    }
    await Promise.race([fontReady(hand.fam.split(',')[0], hand.w), new Promise((r) => setTimeout(r, 1200))]);
    if (!alive()) return;
    if (hand.italic) txt.style.fontStyle = 'italic';
    cur.lyr = lyric(txt, line, { family: hand.fam, weight: hand.w, lineHeight: hand.lh, maxSize: hand.size * (chorus ? 1.25 : 1), fill: 1, gap: 0.24 });
    if (hand.italic) txt.style.fontStyle = 'italic';
    if (said >= 0) { cur.lyr.light(said); movePen(cur.lyr.spans[said]); }
    else if (cur.lyr.spans[0]) { const s = cur.lyr.spans[0]; pen.style.translate = `${-SW / 2 + box.offsetLeft + s.offsetLeft}px ${-SH / 2 + box.offsetTop + s.offsetTop + s.offsetHeight * 0.82}px`; }
  }

  function onWord({ index, line }) {
    said = index;
    if (!cur?.lyr) return;
    cur.lyr.light(index);
    const span = cur.lyr.spans[index];
    movePen(span);
    // a word of love gets a little heart drawn after it
    if (span && line.kw?.[index] === 'love' && !cur.hearts.has(index)) {
      cur.hearts.add(index);
      const hsvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      hsvg.setAttribute('class', 'heart'); hsvg.setAttribute('viewBox', '0 0 34 30');
      hsvg.innerHTML = '<path d="M17 27C7 20 2 14 3 8 4 2 11 0 17 6c6-6 13-4 14 2 1 6-4 12-14 19z"/>';
      Object.assign(hsvg.style, { left: span.offsetLeft + span.offsetWidth - 6 + 'px', top: span.offsetTop - 18 + 'px', color: '#c2185b' });
      cur.txt.style.position = 'relative';
      cur.txt.appendChild(hsvg);
    }
  }

  function frame(dt) {
    const { W, H } = view();
    const s = scale() * (cur?.line?.isChorus ? 1.05 : 1);
    const vh = H / s;
    const fy = clamp(focusY, -SH / 2 + vh * 0.42 - 40, SH / 2 - vh * 0.5 + 60);
    const wob = still.matches ? 0 : 1;
    const want = { x: noise(t * 0.1, 2) * 14 * wob, y: (vh >= SH + 80 ? 0 : fy) + noise(t * 0.12, 6) * 10 * wob, s };
    if (!cam || dt == null) cam = want;
    else { const k = 1 - Math.exp(-dt * 1.8); for (const key in want) cam[key] += (want[key] - cam[key]) * k; }
    world.style.transform = `translate(${W / 2}px, ${H / 2}px) scale(${cam.s.toFixed(4)}) translate(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px)`;
    // the candle: its light follows it across the screen and flickers
    const cx = W / 2 + (SW / 2 + 165 - cam.x) * cam.s, cy = H / 2 + (-SH / 2 + 105 - cam.y) * cam.s;
    const fl = 0.85 + noise(t * 7, 1) * 0.12 * wob;
    for (const e of [glow, shade]) { e.style.setProperty('--cx', cx.toFixed(0) + 'px'); e.style.setProperty('--cy', cy.toFixed(0) + 'px'); }
    glow.style.setProperty('--ga', fl.toFixed(3));
    flame.style.transform = `scaleY(${(1 + noise(t * 9, 3) * 0.12 * wob).toFixed(3)}) rotate(${(noise(t * 5, 8) * 5 * wob).toFixed(2)}deg)`;
  }

  newSheet();
  const ro = new ResizeObserver(() => frame(null));
  ro.observe(root);
  frame(null);

  return {
    meta: 'light',
    onLine,
    onWord,
    onTick({ dt }) { if (!dt) return; t += dt; frame(dt); },
    onTrack() { if (written) newSheet(); },
    onReset() { cur = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
