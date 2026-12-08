// Silent Film: a night at the picture house. Velvet curtains and a gilt
// proscenium, rows of heads in silhouette, and the projector's beam full of
// dust. On screen the song plays as a silent picture: the album art is the
// footage (grey, grainy, weaving in the gate), cut between intertitles that
// change their dress every line: an art deco card, a line of dialogue, a
// caption under the picture, a portrait in an iris. Each stretch of the song
// gets its own reel tint (sepia, amber, a night blue, rose). The chorus
// irises open onto a sunburst marquee; a gap runs the countdown leader.
import { el, css, anim, rand, pick, chance, sequencer, fontReady, room, lyric, useFonts, canvas } from './lib.js';
import { artCycler, artFrame } from './art.js';

const DECO = "'Limelight', 'Playfair Display', serif";
const FAT = "'Abril Fatface', 'Playfair Display', serif";
const CINZEL = "'Cinzel', 'Playfair Display', serif";
const PLAY = "'Playfair Display', Georgia, serif";
const TINTS = [
  { c: '#b48a55', name: 'sepia' },
  { c: '#d6a243', name: 'amber' },
  { c: '#5677a8', name: 'night' },
  { c: '#b56b78', name: 'rose' },
  { c: '#7d9a72', name: 'green' },
];
const GILT = '#d8b46a';
try { CSS.registerProperty({ name: '--a', syntax: '<angle>', inherits: false, initialValue: '0deg' }); } catch { /* already registered */ }

// One art deco corner: a quarter sunburst with stepped lines.
const CORNER = `<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.6">
  <path d="M2 58 V2 H58"/><path d="M8 58 V8 H58"/><path d="M14 30 V14 H30"/>
  <path d="M14 14 L34 34"/><path d="M14 14 L40 22"/><path d="M14 14 L22 40"/>
  <circle cx="14" cy="14" r="3" fill="currentColor"/></svg>`;

css('filmcards', `
.sc-filmcards .hall { position: absolute; inset: 0; transform-origin: 50% 42%; }
.sc-filmcards .proscen { position: absolute; left: 50%; top: 42%; width: calc(var(--sw) * 1.16); aspect-ratio: 1.26; translate: -50% -50%; border-radius: 48% 48% 0 0 / 22% 22% 0 0;
  background: linear-gradient(#2a1a10, #120b07); box-shadow: inset 0 0 0 calc(var(--sw) * .008) ${GILT}, inset 0 0 0 calc(var(--sw) * .016) #3a2614, inset 0 0 0 calc(var(--sw) * .02) rgba(216,180,106,.5), 0 2vmin 6vmin rgba(0,0,0,.6); }
.sc-filmcards .curtain { position: absolute; top: 0; bottom: 16%; width: 18%; z-index: 2;
  background: repeating-linear-gradient(90deg, #4f0a11 0 1.6vmin, #8e1a24 1.6vmin 3vmin, #c23440 3.2vmin, #6a0e17 3.4vmin 4.6vmin);
  box-shadow: inset 0 0 5vmin rgba(0,0,0,.65); transform-origin: 50% 0; }
.sc-filmcards .curtain::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(255,210,170,.12), transparent 40%, rgba(0,0,0,.4)); }
.sc-filmcards .curtain.l { left: 0; border-radius: 0 0 46% 0; transform-origin: 0 0; }
.sc-filmcards .curtain.r { right: 0; border-radius: 0 0 0 46%; transform-origin: 100% 0; }
.sc-filmcards .curtain.r::after { background: linear-gradient(-90deg, rgba(255,210,170,.12), transparent 40%, rgba(0,0,0,.4)); }
.sc-filmcards .tie { position: absolute; top: 58%; width: 3vmin; height: 7vmin; border-radius: 40%; background: radial-gradient(circle at 40% 35%, #f3d68e, ${GILT} 45%, #7a5a22); box-shadow: 0 .6vmin 1.2vmin rgba(0,0,0,.6); z-index: 3; }
.sc-filmcards .valance { position: absolute; left: 0; right: 0; top: 0; height: 10%; z-index: 3; background: repeating-linear-gradient(90deg, #6e1019 0 3vmin, #a8283a 3vmin 4.4vmin, #6e1019 5vmin); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.6);
  -webkit-mask: radial-gradient(60% 100% at 50% 0, #000 98%, transparent) 0 0 / 7vmin 100%; mask: radial-gradient(60% 100% at 50% 0, #000 98%, transparent) 0 0 / 7vmin 100%; }
.sc-filmcards .fringe { position: absolute; left: 0; right: 0; top: 9.2%; height: 1.2vmin; z-index: 3; background: repeating-linear-gradient(90deg, ${GILT} 0 2px, transparent 2px 5px); opacity: .7; }
.sc-filmcards .screen { position: absolute; left: 50%; top: 42%; width: var(--sw); aspect-ratio: 1.37; translate: -50% -50%; background: #0c0b09; overflow: hidden;
  box-shadow: 0 0 0 calc(var(--sw) * .006) #050403, 0 0 calc(var(--sw) * .3) rgba(255,240,200,.16); }
.sc-filmcards .film { position: absolute; inset: -1.5%; will-change: transform, filter; }
.sc-filmcards .reel { position: absolute; inset: 0; overflow: hidden; z-index: 0; }
.sc-filmcards .reel .kk-art { filter: grayscale(1) contrast(1.25) brightness(.9) !important; }
.sc-filmcards .shot { position: absolute; inset: 0; z-index: 1; }
.sc-filmcards .card { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, #1d1a15, #080706 75%); color: #f2ead6; }
.sc-filmcards .txt { position: absolute; --ghost: .08; --gblur: 2px; }
.sc-filmcards .txt .lw { transition: opacity .4s ease-out, filter .4s ease-out; }
.sc-filmcards .frame { position: absolute; inset: 6% 6.5%; border: calc(var(--sw) * .004) solid rgba(242,234,214,.85); }
.sc-filmcards .frame::before { content: ''; position: absolute; inset: calc(var(--sw) * .01); border: 1px solid rgba(242,234,214,.5); }
.sc-filmcards .cn { position: absolute; width: 9%; color: rgba(242,234,214,.9); }
.sc-filmcards .cn svg { display: block; width: 100%; }
.sc-filmcards .rule { position: absolute; left: 50%; translate: -50% 0; width: 26%; height: calc(var(--sw) * .02); color: rgba(242,234,214,.85); }
.sc-filmcards .rule::before { content: ''; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: currentColor; }
.sc-filmcards .rule::after { content: ''; position: absolute; left: 50%; top: 50%; width: calc(var(--sw) * .016); aspect-ratio: 1; translate: -50% -50%; rotate: 45deg; background: currentColor; }
.sc-filmcards .quote { position: absolute; font: 400 calc(var(--sw) * .22) / 1 ${FAT}; color: rgba(242,234,214,.18); }
.sc-filmcards .band { position: absolute; left: 0; right: 0; bottom: 0; height: 34%; background: linear-gradient(transparent, rgba(5,4,3,.92) 30%); }
.sc-filmcards .iris { position: absolute; isolation: isolate; top: 18%; height: 64%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 calc(var(--sw) * .006) rgba(242,234,214,.7), 0 0 calc(var(--sw) * .08) rgba(0,0,0,.9); }
.sc-filmcards .iris .kk-art { filter: grayscale(1) contrast(1.3) !important; }
.sc-filmcards .burst { position: absolute; inset: -40%; background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(242,234,214,.11) 0 6deg, transparent 6deg 12deg); }
.sc-filmcards .tint { position: absolute; inset: 0; mix-blend-mode: multiply; opacity: .62; transition: background-color 1.2s; pointer-events: none; }
.sc-filmcards .glow { position: absolute; inset: 0; mix-blend-mode: soft-light; opacity: .5; background: radial-gradient(ellipse at 50% 40%, rgba(255,250,235,.7), transparent 65%); pointer-events: none; }
.sc-filmcards canvas.dust { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; mix-blend-mode: screen; }
.sc-filmcards .vig { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,.75)); pointer-events: none; }
.sc-filmcards .burn { position: absolute; width: 40%; aspect-ratio: 1; border-radius: 50%; pointer-events: none; mix-blend-mode: screen;
  background: radial-gradient(circle, #fff 0 10%, #ffe2a0 22%, #ff8a2a 40%, rgba(160,40,0,.6) 58%, transparent 70%); }
.sc-filmcards .cue { position: absolute; right: 7%; top: 7%; width: 4.5%; aspect-ratio: 1; border-radius: 50%; border: 2px solid rgba(255,255,255,.75); background: rgba(255,255,255,.12); opacity: 0; }
.sc-filmcards .leader { position: absolute; inset: 0; display: grid; place-items: center; color: #e9e1cc; font: 400 calc(var(--sw) * .32) / 1 ${CINZEL}; background: #6e6a62; overflow: hidden; }
.sc-filmcards .leader .sweep { position: absolute; inset: -50%; background: conic-gradient(from 0deg, rgba(0,0,0,.45) 0 var(--a, 0deg), transparent var(--a, 0deg)); }
.sc-filmcards .leader::before, .sc-filmcards .leader::after { content: ''; position: absolute; border-radius: 50%; border: calc(var(--sw) * .006) solid rgba(240,235,220,.85); }
.sc-filmcards .leader::before { width: 64%; aspect-ratio: 1; }
.sc-filmcards .leader::after { width: 52%; aspect-ratio: 1; }
.sc-filmcards .leader .cross { position: absolute; inset: 0; background: linear-gradient(rgba(240,235,220,.7), rgba(240,235,220,.7)) 50% 0 / 2px 100% no-repeat, linear-gradient(rgba(240,235,220,.7), rgba(240,235,220,.7)) 0 50% / 100% 2px no-repeat; }
.sc-filmcards .leader b { position: relative; font-weight: 400; z-index: 1; }
.sc-filmcards .beam { position: absolute; left: 50%; bottom: -4%; width: calc(var(--sw) * 1.05); height: 68%; translate: -50% 0; pointer-events: none; z-index: 4;
  background: linear-gradient(0deg, rgba(255,240,200,.15), rgba(255,240,200,.05) 40%, transparent 62%); clip-path: polygon(48.5% 100%, 51.5% 100%, 100% 0, 0 0); mix-blend-mode: screen; }
.sc-filmcards canvas.motes { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 4; mix-blend-mode: screen; }
.sc-filmcards .seats { position: absolute; left: -4%; right: -4%; bottom: -1%; height: 22%; z-index: 5; pointer-events: none; }
.sc-filmcards .row { position: absolute; left: 0; right: 0; bottom: 0; height: 100%; }
.sc-filmcards .head { position: absolute; bottom: 0; background: #040303; border-radius: 48% 48% 10% 10% / 60% 60% 10% 10%; }
.sc-filmcards .head::after { content: ''; position: absolute; left: -45%; right: -45%; bottom: -60%; height: 80%; border-radius: 50% 50% 0 0; background: inherit; }
.sc-filmcards .head.hat::before { content: ''; position: absolute; left: -30%; right: -30%; top: 6%; height: 18%; border-radius: 40%; background: inherit; }
.sc-filmcards .head.hat { border-radius: 30% 30% 10% 10% / 40% 40% 10% 10%; }
.sc-filmcards .row.back .head { background: #0b0807; }
.sc-filmcards .row.back { bottom: 22%; }
`);

export default function filmcards(root, ctx) {
  root.classList.add('sc-filmcards');
  const { stage } = room(root, { wall: '#140d0a', floor: false, light: ['50%', '38%'], lightColor: 'rgba(255, 225, 170, .14)', vignette: 0.8 });
  const hall = el('div', 'hall', stage);
  el('div', 'proscen', hall);
  const screen = el('div', 'screen', hall);
  const film = el('div', 'film', screen);
  const reel = el('div', 'reel', film);
  const showArt = artFrame(reel, { ms: 300 });
  const shot = el('div', 'shot', film);
  const tint = el('div', 'tint', screen);
  el('div', 'glow', screen);
  const dust = canvas(screen, 'dust');
  el('div', 'vig', screen);
  const cue = el('div', 'cue', screen);
  const curtL = el('div', 'curtain l', hall), curtR = el('div', 'curtain r', hall);
  el('div', 'tie', hall).style.left = '15%';
  el('div', 'tie', hall).style.right = '15%';
  el('div', 'valance', hall);
  el('div', 'fringe', hall);
  el('div', 'beam', hall);
  const motes = canvas(hall, 'motes');
  const seats = el('div', 'seats', root);
  for (const cls of ['row back', 'row']) {
    const row = el('div', cls, seats);
    let x = rand(-2, 3);
    while (x < 104) {
      const w = rand(3.6, 5.4) * (cls === 'row' ? 1.3 : 1);
      const h = el('div', 'head' + (chance(0.18) ? ' hat' : ''), row);
      Object.assign(h.style, { left: x + '%', width: w + 'vmin', height: w * 1.2 + 'vmin' });
      x += w / 1.6 + rand(1.5, 4);
    }
  }
  // the curtains part when the picture starts
  anim(curtL, [{ transform: 'scaleX(2.8)' }, { transform: 'scaleX(1)' }], { duration: 1800, easing: 'cubic-bezier(.6,0,.2,1)' });
  anim(curtR, [{ transform: 'scaleX(2.8)' }, { transform: 'scaleX(1)' }], { duration: 1800, easing: 'cubic-bezier(.6,0,.2,1)' });
  const seq = sequencer();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lyr = null, said = -1, layoutI = 0, tintI = 0, curUrl = null, curLook = null;
  let frameT = 0, roll = 0, flick = 1, camT = 0, push = 0, pushTo = 0;
  const specks = Array.from({ length: 70 }, () => ({ x: rand(), y: rand(), z: rand(0.3, 1), v: rand(0.004, 0.02), p: rand(6) }));

  // the footage: the cover (and the artist's others) at a new crop each stretch
  const pics = artCycler(ctx, (url, look) => {
    curUrl = url; curLook = look;
    showArt(url, look);
    shot.querySelectorAll('.iris').forEach((ir) => ir._show?.(url, look));
  }, { tilt: 2, every: 3 });
  pics.track();

  const size = () => { const W = root.clientWidth, H = root.clientHeight; root.style.setProperty('--sw', Math.round(Math.min(W * (W < H ? 0.94 : 0.62), H * 0.6 * 1.37)) + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const fontsIn = useFonts('Limelight', 'Abril+Fatface', 'Cinzel:wght@500;700');

  const setTint = (i) => { tintI = i; tint.style.backgroundColor = TINTS[i].c; };
  setTint(0);

  function burn() {
    const b = el('div', 'burn', screen);
    Object.assign(b.style, { left: rand(10, 60) + '%', top: rand(5, 50) + '%' });
    anim(b, [{ transform: 'scale(.05)', opacity: 0 }, { transform: 'scale(.4)', opacity: 1, offset: 0.25 }, { transform: 'scale(3.4)', opacity: 1, offset: 0.8 }, { transform: 'scale(4)', opacity: 0 }], { duration: 900, easing: 'ease-in' }).finished.then(() => b.remove(), () => b.remove());
  }

  const box = (parent, l, t, w, h) => { const b = el('div', 'txt', parent); Object.assign(b.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' }); return b; };
  const corners = (c) => [[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].forEach(([x, y, r]) => {
    const n = el('div', 'cn', c); n.innerHTML = CORNER;
    Object.assign(n.style, { [x ? 'right' : 'left']: '4.5%', [y ? 'bottom' : 'top']: '5.5%', rotate: r + 'deg' });
  });
  function irisPic(parent, side) {
    const ir = el('div', 'iris', parent);
    ir.style[side] = '6%';
    const show = artFrame(ir, { ms: 300 });
    ir._show = show;
    if (curUrl) show(curUrl, { ...curLook, rotate: 0 });
    return ir;
  }

  // the intertitle's dress for this line: [family, weight, builder]
  const LAYOUTS = {
    deco(c) { const k = el('div', 'card', c); el('div', 'frame', k); corners(k); const r = el('div', 'rule', k); r.style.bottom = '11%'; return { t: box(k, 14, 15, 72, 66), fam: pick([DECO, PLAY]), w: 400 }; },
    dialogue(c) { const k = el('div', 'card', c); const q1 = el('div', 'quote', k, '“'); Object.assign(q1.style, { left: '5%', top: '-2%' }); const q2 = el('div', 'quote', k, '”'); Object.assign(q2.style, { right: '6%', bottom: '-18%' }); el('div', 'frame', k).style.inset = '9% 10%'; const sh = rand(-5, 5); return { t: box(k, 16 + sh, 17, 68, 64), fam: pick([FAT, PLAY]), w: pick([400, 700]), left: chance(0.7) }; },
    caption(c) { const up = chance(0.35); const b = el('div', 'band', c); if (up) { b.style.top = '0'; b.style.bottom = 'auto'; b.style.background = 'linear-gradient(rgba(5,4,3,.92) 70%, transparent)'; } return { t: box(c, 8, up ? 6 : 70, 84, 24), fam: pick([CINZEL, PLAY]), w: 700, pic: true }; },
    portrait(c) { const k = el('div', 'card', c); const side = chance(0.5) ? 'left' : 'right'; irisPic(k, side); const r = el('div', 'rule', k); r.style.bottom = '12%'; r.style.left = side === 'left' ? '75%' : '25%'; r.style.width = '18%'; return { t: box(k, side === 'left' ? 56 : 6, 16, 38, 66), fam: pick([CINZEL, PLAY]), w: 700 }; },
    marquee(c) { const k = el('div', 'card', c); el('div', 'burst', k); el('div', 'frame', k).style.inset = '5% 5%'; corners(k); return { t: box(k, 12, 14, 76, 72), fam: DECO, w: 400, chorus: true }; },
  };
  const ORDER = ['deco', 'caption', 'dialogue', 'portrait', 'deco', 'caption'];

  async function onLine(l) {
    const alive = seq.next();
    pics.line(l);
    const prev = l.prevLine;
    const seam = !prev || prev.isGap || !!prev.isChorus !== !!l.isChorus;
    if (seam && !l.isGap) {
      setTint(l.isChorus ? 1 : (tintI + 1 + Math.floor(rand(0, TINTS.length - 1))) % TINTS.length);
      roll = 1; // the frame slips between reels
      if (!still && chance(0.5)) burn();
    }
    // a cue dot flashes in the corner just before the chorus
    if (l.nextLine?.isChorus && !l.isChorus) anim(cue, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 900, delay: Math.max(0, l.duration - 1100) });
    const old = [...shot.children];
    if (l.isGap) {
      old.forEach((o) => o.remove());
      const ld = el('div', 'leader', shot);
      const sw = el('div', 'sweep', ld);
      el('div', 'cross', ld);
      const num = el('b', '', ld, '5');
      let n = 5;
      const step = Math.max(500, Math.min(1000, l.duration / 5.5));
      const tick = () => {
        if (!ld.isConnected || n <= 1) return;
        anim(sw, [{ '--a': '0deg' }, { '--a': '360deg' }], { duration: step, easing: 'linear' });
        setTimeout(() => { if (!ld.isConnected) return; n -= 1; num.textContent = String(n); tick(); }, step);
      };
      tick();
      lyr = null;
      return;
    }
    const kind = l.isChorus ? 'marquee' : ORDER[layoutI++ % ORDER.length];
    const c = el('div', 'lay', shot);
    c.style.cssText = 'position:absolute;inset:0';
    const spec = LAYOUTS[kind](c);
    if (spec.left) { spec.t.style.setProperty('--ljust', 'flex-start'); spec.t.style.setProperty('--lalign', 'left'); }
    // the cut: an iris for the chorus, a hard splice otherwise
    if (kind === 'marquee' && !prev?.isChorus) anim(c, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 800, easing: 'cubic-bezier(.5,0,.2,1)' });
    else if (kind === 'portrait') anim(c, [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.6,0,.2,1)' });
    else anim(c, [{ opacity: 0, filter: 'brightness(3)' }, { opacity: 1, filter: 'brightness(1)' }], { duration: 160, easing: 'steps(3)' });
    if (chance(0.3)) old.forEach((o) => anim(o, [{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(3px)' }], { duration: 400, fill: 'forwards' }));
    setTimeout(() => old.forEach((o) => o.remove()), 420);
    const fam = spec.fam;
    // every card sits a touch differently: tilt, size, ink
    if (!still && kind !== 'caption') spec.t.style.rotate = rand(-1.6, 1.6).toFixed(2) + 'deg';
    spec.t.style.color = kind === 'marquee' ? '#f0d48a' : pick(['#f2ead6', '#f2ead6', '#e8dcc0', '#fff8e6']);
    spec.t.style.setProperty('--hero', kind === 'marquee' ? '#fff3cf' : '#e9c97a');
    // the card creeps closer while it's up, like a slow push on a title stand
    if (!still) anim(c, [{ transform: 'scale(1)' }, { transform: `scale(${rand(1.02, 1.06).toFixed(3)}) translate(${rand(-1, 1).toFixed(2)}%, ${rand(-1, 1).toFixed(2)}%)` }], { duration: Math.max(1500, l.duration + 600), easing: 'linear', fill: 'forwards' });
    await fontsIn;
    await Promise.all([fontReady(fam, spec.w), fontReady(PLAY, 700)]);
    if (!alive()) return;
    lyr = lyric(spec.t, l, { family: fam, weight: spec.w, lineHeight: fam === DECO ? 1.15 : 1.1, maxSize: (kind === 'caption' ? 64 : 140) * rand(0.8, 1.1), gap: 0.26, upper: fam === CINZEL || (fam === DECO && chance(0.4)) });
    if (said >= 0) lyr.light(said);
    pushTo = l.isChorus ? 1 : 0;
  }

  function drawDust(dt) {
    const { g, w, h } = dust;
    g.clearRect(0, 0, w, h);
    // dirt and hairs, new every frame like real film
    g.fillStyle = 'rgba(255,255,255,.55)';
    const n = Math.floor(rand(0, 5));
    for (let i = 0; i < n; i++) { g.beginPath(); g.arc(rand(w), rand(h), rand(0.6, 2.4), 0, 7); g.fill(); }
    if (chance(0.25)) {
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1;
      const x = rand(w), y = rand(h);
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + rand(-30, 30), y + rand(-30, 30), x + rand(-30, 30), y + rand(-30, 30), x + rand(-40, 40), y + rand(-40, 40)); g.stroke();
    }
    if (chance(0.3)) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(rand(w), 0, 1, h); }
    if (chance(0.08)) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(rand(w), 0, rand(1, 3), h); }
    void dt;
  }

  function drawMotes(dt) {
    const { g, w, h } = motes;
    g.clearRect(0, 0, w, h);
    const r = { width: screen.offsetWidth };
    const top = h * 0.42 + screen.offsetHeight / 2, cx = w / 2;
    for (const s of specks) {
      s.y -= s.v * dt * 0.6; s.p += dt;
      if (s.y < 0) { s.y = 1; s.x = rand(); }
      // keep the motes inside the beam's wedge
      const yy = top + (h - top) * s.y * 0.95;
      const spread = (1 - (yy - top) / (h - top + 1)) * r.width * 0.5;
      const x = cx + (s.x - 0.5) * 2 * spread + Math.sin(s.p) * 6;
      g.fillStyle = `rgba(255,240,205,${(0.15 + 0.35 * s.z).toFixed(2)})`;
      g.beginPath(); g.arc(x, yy, s.z * 1.6, 0, 7); g.fill();
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) { if (b.bar === 0) flick = 0.86; },
    onTick({ dt }) {
      if (!dt) return;
      frameT += dt; camT += dt;
      roll = Math.max(0, roll - dt * 2.5);
      push += (pushTo - push) * Math.min(1, dt * 1.2);
      // the camera sits in the stalls: a slow drift, closer for the chorus
      if (!still) hall.style.transform = `translate(${(Math.sin(camT * 0.13) * 0.8).toFixed(2)}%, ${(Math.cos(camT * 0.09) * 0.5).toFixed(2)}%) scale(${(1 + push * 0.07).toFixed(4)})`;
      // 18 frames a second: the gate weaves, the lamp breathes
      if (frameT >= 1 / 18) {
        frameT = 0;
        flick += (1 - flick) * 0.3;
        const b = (rand(0.9, 1.04) * flick).toFixed(3);
        const jy = still ? 0 : rand(-0.25, 0.25) - roll * 100 * (roll > 0.02 ? 1 : 0);
        film.style.transform = `translate(${still ? 0 : rand(-0.15, 0.15).toFixed(2)}%, ${jy.toFixed(2)}%)`;
        film.style.filter = `brightness(${b})`;
        drawDust(dt);
      }
      drawMotes(dt);
    },
    onTrack() { pics.track(); },
    onReset() { shot.textContent = ''; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); dust.destroy?.(); motes.destroy?.(); },
  };
}
