// Mixtape Scrapbook: a kraft-paper spread, bigger than the screen, that
// fills up as the song plays. Each line is a new scrap taped down somewhere
// fresh: a torn notebook strip in biro, a Dymo label punched out letter by
// letter, a magazine cut-out, a ticket stub, a cassette J-card, a till
// receipt, each in its own face. Photo-booth strips of the artist's covers,
// stickers and doodles collect around them, and the camera wanders from
// scrap to scrap, pulling back on the chorus to show the whole collage,
// whose scraps are hot pink with a gold star.
import { el, css, anim, rand, pick, chance, clamp, sequencer, fontReady, lyric, useFonts, noise } from './lib.js';
import { coversFor, look, applyLook } from './art.js';

const KINDS = [
  { cls: 'note', family: "'Caveat', cursive", weight: 700, lh: 1.05, w: 560, h: 300, pad: [.07, .07, .06, .12] },
  { cls: 'dymo', family: "'Rubik Mono One', 'Courier Prime', monospace", weight: 400, lh: 1.1, upper: true, w: 640, h: 120, max: 34, pad: [.03, .05, .03, .05] },
  { cls: 'mag', family: "'Playfair Display', Georgia, serif", weight: 900, lh: 1.02, w: 540, h: 320, pad: [.07, .07, .07, .07] },
  { cls: 'stub', family: "'Bebas Neue', 'Inter Tight', sans-serif", weight: 400, lh: 0.98, upper: true, w: 600, h: 260, pad: [.06, .29, .06, .06] },
  { cls: 'jcard', family: "'Permanent Marker', cursive", weight: 400, lh: 1.05, w: 520, h: 330, pad: [.2, .07, .05, .07] },
  { cls: 'receipt', family: "'Courier Prime', monospace", weight: 700, lh: 1.15, upper: true, w: 380, h: 420, pad: [.3, .1, .12, .1] },
  { cls: 'label', family: "'Special Elite', 'Courier Prime', monospace", weight: 400, lh: 1.15, upper: true, w: 560, h: 260, pad: [.09, .08, .09, .08] },
];
const TAPES = ['rgba(255,250,230,.6)', 'rgba(255,158,199,.75)', 'rgba(158,216,255,.7)', 'rgba(255,214,102,.75)', 'rgba(180,230,160,.7)'];
const DYMO = ['#c8102e', '#1d3f9e', '#151515', '#1f7a3a'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

css('scrapbook', `
.sc-scrapbook { overflow: hidden; background: #2a1c10; }
.sc-scrapbook .world { position: absolute; left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; will-change: transform; }
.sc-scrapbook .kraft { position: absolute; left: -2600px; top: -1800px; width: 5200px; height: 3600px; background:
  radial-gradient(circle at 20% 30%, rgba(80,50,20,.2) 1px, transparent 2px) 0 0 / 7px 8px,
  radial-gradient(circle at 70% 60%, rgba(255,240,210,.16) 1px, transparent 2px) 0 0 / 11px 7px,
  linear-gradient(90deg, transparent calc(50% - 40px), rgba(60,35,10,.35) 50%, transparent calc(50% + 40px)),
  linear-gradient(160deg, #caa375, #b08656 60%, #9a7246); box-shadow: 0 0 0 30px #3b2817, 0 40px 80px rgba(0,0,0,.6); }
.sc-scrapbook .holes { position: absolute; left: -2560px; top: -1800px; width: 40px; height: 3600px; background: radial-gradient(circle 13px at 50% 50%, #2a1c10 12px, transparent 13.5px) 0 0 / 40px 140px repeat-y; }
.sc-scrapbook .lamp { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse 55% 50% at var(--lx, 32%) var(--ly, 20%), rgba(255,232,190,.32), transparent 70%), radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(30,15,5,.55)); }
.sc-scrapbook .it { position: absolute; left: 0; top: 0; translate: -50% -50%; }
.sc-scrapbook .it > .sh { position: absolute; inset: 0; z-index: -1; background: rgba(50,25,5,.5); filter: blur(calc(var(--lift, 1) * 8px)); translate: calc(var(--lift, 1) * 5px) calc(var(--lift, 1) * 12px); transition: filter .5s, translate .5s; clip-path: var(--clip, none); }
.sc-scrapbook .scrap { display: flex; padding: 5% 6%; }
.sc-scrapbook .scrap > .bg { position: absolute; inset: 0; clip-path: var(--clip, none); }
.sc-scrapbook .scrap .txt { position: relative; flex: 1; --ghost: .12; --gblur: 1px; --hero: var(--hc, #e6342c); }
.sc-scrapbook .it { transition: filter .8s; }
.sc-scrapbook .it.far { filter: blur(2px) brightness(.84); }
.sc-scrapbook .scrap .txt .lw:not(.wait) { animation: kk-sb .26s cubic-bezier(.2,.8,.2,1); }
@keyframes kk-sb { from { opacity: 0; transform: translateY(.12em) scale(1.08); } }
.sc-scrapbook .note { color: #1f3a8c; --clip: polygon(0 4%, 6% 0, 14% 5%, 22% 1%, 31% 5%, 40% 0, 50% 4%, 61% 1%, 70% 5%, 80% 0, 90% 4%, 100% 1%, 100% 96%, 92% 100%, 82% 95%, 71% 99%, 60% 95%, 49% 100%, 38% 95%, 27% 99%, 15% 95%, 6% 100%, 0 96%); }
.sc-scrapbook .note > .bg { background: repeating-linear-gradient(transparent 0 58px, rgba(90,130,210,.4) 58px 60px) 0 14px, #fdfbf2; }
.sc-scrapbook .note > .bg::after { content: ''; position: absolute; top: 0; bottom: 0; left: 9%; width: 2px; background: rgba(220,70,70,.45); }
.sc-scrapbook .dymo { padding: 2% 5%; color: #fff; }
.sc-scrapbook .dymo > .bg { background: linear-gradient(rgba(255,255,255,.18), transparent 30%, transparent 70%, rgba(0,0,0,.25)), var(--dy); border-radius: 6px; }
.sc-scrapbook .dymo .txt { text-shadow: 0 -1px 0 rgba(0,0,0,.4), 0 1px 0 rgba(255,255,255,.35); letter-spacing: .06em; }
.sc-scrapbook .dymo .txt .lw:not(.wait) { animation: kk-punch .14s steps(2); }
@keyframes kk-punch { from { transform: scale(1.3); opacity: 0; } }
.sc-scrapbook .mag { color: #121212; --clip: polygon(2% 0, 100% 3%, 98% 100%, 0 96%); }
.sc-scrapbook .mag > .bg { background: linear-gradient(135deg, #f7f3e8, #ece4d0); }
.sc-scrapbook .mag .txt .lw:nth-child(4n+2) { background: #e6342c; color: #fff; padding: 0 .1em; }
.sc-scrapbook .mag .txt .lw:nth-child(5n+4) { font-style: italic; }
.sc-scrapbook .stub { color: #2a1a06; padding-right: 24%; }
.sc-scrapbook .stub > .bg { background: repeating-linear-gradient(90deg, transparent 0 calc(76% - 2px), rgba(0,0,0,.25) calc(76% - 2px) 76%, transparent 76%), linear-gradient(90deg, var(--sc, #f2c84b) 0 76%, color-mix(in srgb, var(--sc, #f2c84b) 85%, #000) 76%);
  -webkit-mask: radial-gradient(circle at 76% 0, transparent 14px, #000 15px) top / 100% 51% no-repeat, radial-gradient(circle at 76% 100%, transparent 14px, #000 15px) bottom / 100% 51% no-repeat;
  mask: radial-gradient(circle at 76% 0, transparent 14px, #000 15px) top / 100% 51% no-repeat, radial-gradient(circle at 76% 100%, transparent 14px, #000 15px) bottom / 100% 51% no-repeat; }
.sc-scrapbook .stub::after { content: 'ADMIT ONE'; position: absolute; right: 3%; top: 50%; translate: 0 -50%; rotate: 90deg; font: 400 28px / 1 'Bebas Neue', sans-serif; letter-spacing: .14em; opacity: .7; }
.sc-scrapbook .jcard { color: #1b1b1b; padding: 20% 6% 5%; }
.sc-scrapbook .jcard > .bg { background: linear-gradient(transparent 0 15%, transparent 15%), #fbfaf4; }
.sc-scrapbook .jcard > .bg::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 15%; background: linear-gradient(90deg, #e94b3c 0 25%, #f5a623 25% 50%, #4a90d9 50% 75%, #2bb673 75%); }
.sc-scrapbook .jcard > .bg::after { content: 'SIDE A'; position: absolute; left: 6%; top: 17%; font: 700 18px/1 'Courier Prime', monospace; letter-spacing: .2em; color: #888; }
.sc-scrapbook .receipt { color: #2a2a2a; padding: 16% 9% 12%; --clip: polygon(0 0, 100% 0, 100% 97%, 95% 100%, 90% 97%, 85% 100%, 80% 97%, 75% 100%, 70% 97%, 65% 100%, 60% 97%, 55% 100%, 50% 97%, 45% 100%, 40% 97%, 35% 100%, 30% 97%, 25% 100%, 20% 97%, 15% 100%, 10% 97%, 5% 100%, 0 97%); }
.sc-scrapbook .receipt > .bg { background: linear-gradient(90deg, rgba(0,0,0,.04), transparent 10%, transparent 90%, rgba(0,0,0,.04)), #f6f4ee; }
.sc-scrapbook .receipt > .bg::before { content: 'KOPI MUSIC CO.\\A ———————'; white-space: pre; position: absolute; left: 0; right: 0; top: 4%; text-align: center; font: 700 22px/1.2 'Courier Prime', monospace; color: #555; }
.sc-scrapbook .label { color: #f4f1e8; }
.sc-scrapbook .label > .bg { background: #1b1b1b; }
.sc-scrapbook .label > .bg::before { content: ''; position: absolute; inset: 6% 2.5%; border: 2px dashed rgba(244,241,232,.25); }
.sc-scrapbook .scrap.hot > .bg { background: #ff5fa8; }
.sc-scrapbook .scrap.hot { color: #2a0418; }
.sc-scrapbook .tape { position: absolute; width: 130px; height: 44px; z-index: 3; box-shadow: 0 1px 2px rgba(0,0,0,.15); background: repeating-linear-gradient(90deg, rgba(255,255,255,.25) 0 6px, transparent 6px 12px), var(--tc);
  clip-path: polygon(0 8%, 4% 0, 8% 10%, 100% 0, 96% 92%, 100% 100%, 0 100%, 4% 90%); }
.sc-scrapbook .star { position: absolute; right: -40px; top: -60px; width: 120px; z-index: 4; filter: drop-shadow(3px 6px 4px rgba(0,0,0,.35)); }
.sc-scrapbook .booth { background: #fbfbf6; padding: 12px; display: flex; flex-direction: column; gap: 10px; }
.sc-scrapbook .booth .f { flex: 1; overflow: hidden; background: #222; }
.sc-scrapbook .booth img { display: block; width: 100%; height: 100%; object-fit: cover; }
.sc-scrapbook .doodle { position: absolute; overflow: visible; pointer-events: none; z-index: 2; }
.sc-scrapbook .doodle path { fill: none; stroke: var(--dc, #1f3a8c); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1200; stroke-dashoffset: 1200; animation: kk-sb-draw 1.2s ease-out forwards; }
@keyframes kk-sb-draw { to { stroke-dashoffset: 0; } }
`);

export default function scrapbook(root, ctx) {
  root.classList.add('sc-scrapbook');
  useFonts('Rubik+Mono+One');
  const world = el('div', 'world', root);
  el('div', 'kraft', world);
  el('div', 'holes', world);
  const lamp = el('div', 'lamp', root);
  const seq = sequencer();
  let items = [], cur = null, last = { x: 0, y: 0, w: 0, h: 0 }, said = -1, t = 0, cam = null, k = 0, z = 1, covers = [], since = 0, wide = 0;

  const view = () => ({ W: root.clientWidth || innerWidth, H: root.clientHeight || innerHeight });
  const baseScale = () => { const { W, H } = view(); return W < H ? (W * 0.86) / 600 : Math.min(W * 0.5 / 600, H * 0.62 / 330); };

  function spot(w, h) {
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < 18; i++) {
      const a = rand(0, Math.PI * 2), d = rand(0.8, 1.2) * (Math.max(w, last.w || w) + Math.max(h, last.h || h)) * 0.55;
      const x = clamp(last.x + Math.cos(a) * d, -2200, 2200), y = clamp(last.y + Math.sin(a) * d, -1400, 1400);
      let near = Infinity;
      for (const s of items.slice(-5)) near = Math.min(near, Math.hypot(s.x - x, s.y - y) - (Math.max(s.w, s.h) + Math.max(w, h)) * 0.38);
      const score = Math.min(near, 180) - Math.hypot(x, y) * 0.07 + rand(0, 40);
      if (score > bestScore) { bestScore = score; best = { x, y }; }
    }
    return best;
  }

  function put(node, w, h, pos, rot, lift = true) {
    Object.assign(node.style, { width: w + 'px', height: h + 'px', left: pos.x + 'px', top: pos.y + 'px', rotate: rot + 'deg', zIndex: String(++z) });
    node.prepend(el('div', 'sh'));
    world.appendChild(node);
    const it = { el: node, x: pos.x, y: pos.y, w, h, rot };
    items.push(it);
    while (items.length > 18) items.shift().el.remove();
    if (lift && !still.matches) {
      node.style.setProperty('--lift', '3');
      const from = pick([`translate(${rand(-200, 200)}px, -260px) rotate(${rand(-30, 30)}deg) scale(1.15)`, `translate(-420px, 40px) rotate(-18deg)`, `translate(420px, 40px) rotate(18deg)`, 'scale(1.4)']);
      anim(node, [{ transform: from, opacity: 0 }, { transform: 'scale(.98)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.25,.9,.3,1)' });
      setTimeout(() => node.style.setProperty('--lift', '1'), 250);
    }
    return it;
  }

  function tape(node, x, y, a, delay = 380) {
    const tp = el('div', 'tape', node);
    tp.style.setProperty('--tc', pick(TAPES));
    Object.assign(tp.style, { left: x, top: y, rotate: a + 'deg' });
    if (!still.matches) anim(tp, [{ transform: 'scale(1.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, delay, fill: 'backwards' });
  }

  function booth(near) {
    if (!covers.length) return;
    const node = el('div', 'it booth');
    for (let i = 0; i < 4; i++) {
      const f = el('div', 'f', node);
      const img = el('img', null, f); img.alt = ''; img.src = pick(covers);
      applyLook(img, { ...look({ mood: ctx.song?.mood, tilt: 0 }), filter: pick(['grayscale(1) contrast(1.2)', 'sepia(.5) contrast(1.1)', 'none']) }, { ms: 0 });
    }
    const pos = { x: near.x + (near.w / 2 + 130) * (chance(0.5) ? 1 : -1), y: near.y + rand(-80, 80) };
    put(node, 190, 640, pos, rand(-12, 12));
    tape(node, '30%', '-18px', rand(-10, 10));
  }

  function doodle(near) {
    const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    d.setAttribute('class', 'doodle');
    const kind = pick(['star', 'heart', 'arrow', 'zig', 'note']);
    const p = {
      star: 'M60 10l14 32 34 3-26 22 8 34-30-18-30 18 8-34-26-22 34-3z',
      heart: 'M60 108C24 84 6 62 10 38 14 16 40 8 60 30 80 8 106 16 110 38 114 62 96 84 60 108z',
      arrow: 'M10 100 C 40 40, 80 20, 110 20 M92 6 L112 20 L94 36',
      zig: 'M6 60 L26 30 L46 60 L66 30 L86 60 L106 30',
      note: 'M40 90a12 10 0 1 1 0-1V20l50-10v66a12 10 0 1 1 0-1V30L40 40',
    }[kind];
    d.setAttribute('viewBox', '0 0 120 120');
    d.innerHTML = `<path d="${p}"/>`;
    d.style.setProperty('--dc', pick(['#1f3a8c', '#c2185b', '#111', '#e94b3c']));
    Object.assign(d.style, { width: '140px', height: '140px', left: near.x + (near.w / 2 + 40) * (chance(0.5) ? 1 : -1) - 70 + 'px', top: near.y + (near.h / 2 + 30) * (chance(0.5) ? 1 : -1) - 70 + 'px', rotate: rand(-20, 20) + 'deg' });
    world.appendChild(d);
    items.push({ el: d, x: near.x, y: near.y, w: 0, h: 0 });
  }

  async function onLine(l) {
    const alive = seq.next();
    said = -1;
    if (l.isGap) { wide = 1; cur = null; return; }
    wide = 0;
    let kind = l.isChorus ? pick([KINDS[0], KINDS[2], KINDS[3]]) : KINDS[k++ % KINDS.length];
    if (kind.max && l.text.length > kind.max) kind = KINDS[2];
    const node = el('div', 'it scrap ' + kind.cls + (l.isChorus ? ' hot' : ''));
    el('div', 'bg', node);
    if (kind.cls === 'dymo') node.style.setProperty('--dy', pick(DYMO));
    if (kind.cls === 'stub') node.style.setProperty('--sc', pick(['#f2c84b', '#8fd3c7', '#f49ac1', '#b9a3ff']));
    const txt = el('div', 'txt', node);
    const sc = l.isChorus ? 1.15 : rand(0.92, 1.08);
    const w = kind.w * sc, h = kind.h * sc;
    node.style.padding = kind.pad.map((f, i) => Math.round(f * (i % 2 ? w : w * 0.6)) + 'px').join(' ');
    const it = put(node, w, h, spot(w, h), kind.cls === 'dymo' ? rand(-7, 7) : rand(-5, 5));
    if (kind.cls !== 'dymo') { tape(node, `${rand(-6, 10)}%`, '-18px', rand(-25, -5)); if (chance(0.6)) tape(node, `${rand(70, 84)}%`, `calc(100% - 26px)`, rand(5, 25), 460); }
    if (l.isChorus) { const st = el('div', 'star', node); st.innerHTML = '<svg viewBox="0 0 40 40"><path d="M20 2l5.3 11.6 12.7 1.4-9.4 8.6 2.6 12.4L20 29.6 8.8 36l2.6-12.4L2 15l12.7-1.4z" fill="#ffd400" stroke="#fff" stroke-width="2.5" paint-order="stroke"/></svg>'; }
    node.style.setProperty('--hc', pick(['#e6342c', '#1d3f9e', '#c2185b', '#111']));
    items.forEach((x, i) => x.el.classList.toggle('far', items.length - i > 4));
    cur = { ...it, txt, lyr: null, chorus: !!l.isChorus };
    last = it;
    if (++since >= 4 && !l.isChorus) { since = 0; booth(it); }
    else if (chance(0.3)) doodle(it);
    await Promise.race([fontReady(kind.family.split(',')[0], kind.weight), new Promise((r) => setTimeout(r, 1200))]);
    if (!alive()) return;
    cur.lyr = lyric(txt, l, { family: kind.family, weight: kind.weight, lineHeight: kind.lh, maxSize: 130, gap: 0.26, upper: kind.upper });
    if (said >= 0) cur.lyr.light(said);
  }

  function frame(dt) {
    const { W, H } = view();
    const f = cur || last;
    const s = baseScale() * (wide ? 0.45 : cur?.chorus ? 0.7 : 1);
    const wob = still.matches ? 0 : 1;
    const want = { x: (f?.x || 0) + noise(t * 0.14, 3) * 20 * wob, y: (f?.y || 0) + noise(t * 0.12, 9) * 16 * wob, s, r: -(f?.rot || 0) * 0.3 * wob };
    if (!cam || dt == null) cam = want;
    else { const kk = 1 - Math.exp(-dt * 2.1); for (const key in want) cam[key] += (want[key] - cam[key]) * kk; }
    world.style.transform = `translate(${W / 2}px, ${H / 2}px) rotate(${cam.r.toFixed(2)}deg) scale(${cam.s.toFixed(4)}) translate(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px)`;
    lamp.style.setProperty('--lx', (32 - cam.x / 140).toFixed(1) + '%');
    lamp.style.setProperty('--ly', (20 - cam.y / 140).toFixed(1) + '%');
  }

  function newTrack() {
    items.forEach((i) => i.el.remove());
    items = []; last = { x: 0, y: 0, w: 0, h: 0 }; cur = null; since = 0;
    const tr = ctx.track;
    covers = tr?.artUrl ? [tr.artUrl] : [];
    if (tr) coversFor(tr).then((list) => { if (ctx.track === tr && list.length) covers = list; });
  }
  newTrack();
  const ro = new ResizeObserver(() => frame(null));
  ro.observe(root);
  frame(null);

  return {
    meta: 'light',
    onLine,
    onWord({ index }) { said = index; cur?.lyr?.light(index); },
    onTick({ dt }) { if (!dt) return; t += dt; frame(dt); },
    onTrack() { newTrack(); },
    onReset() { cur = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
