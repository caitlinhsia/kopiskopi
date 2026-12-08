// Fridge Magnets: a fridge in the kitchen at night. On the verses each word
// is a magnet snapping onto the door: word tiles, plastic alphabet letters,
// label-maker tape or black poetry tiles, a different spot on the door every
// line. When the chorus lands the door swings open: the light flicks on, cold
// air spills out and the food floats up off the shelves, each thing with a
// word of the line on its label, spinning round as its word is sung. When the
// chorus is over the door thunks shut again.
import { el, css, anim, rand, pick, sequencer, fontReady, useFonts, measure, clamp, lyric } from './lib.js';
import { artCycler, applyLook } from './art.js';

const SERIF = "'Playfair Display', Georgia, serif";
const TOY = "'Fredoka', 'Inter Tight', sans-serif";
const DYMO = "'Courier Prime', monospace";
const SANS = "'Inter Tight', sans-serif";
const TOYS = ['#e63a2e', '#f5b400', '#1f7ae0', '#22a356', '#9b3fd1', '#ff7a1a'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

// what's in the fridge: each kind is drawn in CSS and has its own label face
const FOOD = {
  milk:   { fam: "'Bebas Neue', sans-serif", w: 1.25, h: 2.2, min: 4 },
  juice:  { fam: "'Bebas Neue', sans-serif", w: 1.25, h: 2.1, min: 4 },
  jar:    { fam: "'Caveat', cursive", w: 1.15, h: 1.5, min: 2 },
  can:    { fam: "'Archivo Black', 'Inter Tight', sans-serif", w: 1.0, h: 1.75, min: 1, max: 5 },
  bottle: { fam: "'Pacifico', cursive", w: 0.95, h: 2.4, min: 2, max: 6 },
  box:    { fam: "'Fredoka', sans-serif", w: 1.2, h: 1.25, min: 2 },
  apple:  { fam: "'Fredoka', sans-serif", w: 1.0, h: 1.0, max: 4 },
  egg:    { fam: "'Caveat', cursive", w: 0.8, h: 1.05, max: 3 },
  cheese: { fam: "'Playfair Display', serif", w: 1.25, h: 1.5, min: 2, max: 6 },
};

css('magnets', `
.sc-magnets { background: #1a1512; overflow: hidden; }
.sc-magnets .kitchen { position: absolute; inset: 0; perspective: 2600px; perspective-origin: 50% 40%;
  background: radial-gradient(ellipse 60% 50% at 50% 0%, rgba(255,226,180,.28), transparent 70%),
    repeating-linear-gradient(0deg, transparent 0 calc(var(--tile) - 2px), rgba(0,0,0,.28) calc(var(--tile) - 2px) var(--tile)),
    repeating-linear-gradient(90deg, transparent 0 calc(var(--tile) * 2 - 2px), rgba(0,0,0,.22) calc(var(--tile) * 2 - 2px) calc(var(--tile) * 2)),
    linear-gradient(#5b4c40, #3a2f27); }
.sc-magnets .spill { position: absolute; inset: 0; pointer-events: none; opacity: 0; mix-blend-mode: screen;
  background: radial-gradient(ellipse 40% 60% at var(--sx, 50%) 60%, rgba(200,230,255,.55), transparent 70%); }
.sc-magnets .floor { position: absolute; left: 0; right: 0; bottom: 0; height: 9%; background: linear-gradient(#2a211b, #15100d); box-shadow: 0 -1px 0 rgba(255,255,255,.06); }
.sc-magnets .fridge { position: absolute; left: var(--fx); top: var(--fy); width: var(--fw); height: var(--fh); transform-style: preserve-3d; }
.sc-magnets .shadow { position: absolute; left: -4%; right: -4%; bottom: -2%; height: 6%; background: radial-gradient(ellipse at 50% 50%, rgba(0,0,0,.6), transparent 70%); filter: blur(6px); }
.sc-magnets .body { position: absolute; inset: 0; border-radius: calc(var(--fw) * .03); background: linear-gradient(90deg, #aab3b6, #e3e8e9 8%, #eef1f1 50%, #d3d9db 92%, #9da7aa);
  box-shadow: 0 30px 60px -20px rgba(0,0,0,.7), inset 0 0 0 1px rgba(0,0,0,.15); }
/* the inside of the fridge, behind the main door */
.sc-magnets .inside { position: absolute; left: 3.5%; right: 3.5%; top: 29.5%; bottom: 2.5%; overflow: hidden; border-radius: 6px;
  background: radial-gradient(ellipse 70% 40% at 50% 0%, #ffffff, #e6f1f7 50%, #c5d8e2), #dfe9ee;
  box-shadow: inset 0 0 0 calc(var(--fw) * .012) #e9eef0, inset 0 20px 50px rgba(60,90,110,.35), inset 0 -30px 40px rgba(40,60,80,.25); }
.sc-magnets .inside::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 8%; background: linear-gradient(#fff, rgba(255,255,255,0)); }
.sc-magnets .inside .lamp { position: absolute; left: 50%; top: 2%; width: 22%; height: 3%; translate: -50% 0; border-radius: 99px; background: #fffbe8; box-shadow: 0 0 30px 10px rgba(255,250,220,.7); opacity: 0; }
.sc-magnets .shelf { position: absolute; left: 0; right: 0; height: 1.6%; background: linear-gradient(rgba(255,255,255,.8), rgba(170,205,220,.6)); box-shadow: 0 10px 18px -6px rgba(40,70,90,.45); }
.sc-magnets .crisper { position: absolute; left: 4%; right: 4%; bottom: 3%; height: 15%; border-radius: 4px; background: linear-gradient(rgba(220,240,250,.55), rgba(180,210,225,.75)); box-shadow: inset 0 2px 0 rgba(255,255,255,.8); }
.sc-magnets .mist { position: absolute; width: 40%; aspect-ratio: 2; border-radius: 50%; background: radial-gradient(rgba(255,255,255,.75), transparent 70%); filter: blur(10px); pointer-events: none; }
/* freezer door on top, main door below */
.sc-magnets .freezer, .sc-magnets .door { position: absolute; left: 1.5%; right: 1.5%; border-radius: calc(var(--fw) * .025); transform-style: preserve-3d; transform-origin: 0 50%; }
.sc-magnets .freezer { top: 1%; height: 27%; }
.sc-magnets .door { top: 29%; bottom: 1.5%; }
.sc-magnets .face, .sc-magnets .back { position: absolute; inset: 0; border-radius: inherit; backface-visibility: hidden; }
.sc-magnets .face { background:
  linear-gradient(100deg, rgba(255,255,255,0) 25%, rgba(255,255,255,.5) 40%, rgba(255,255,255,0) 58%),
  repeating-linear-gradient(90deg, rgba(0,0,0,.014) 0 1px, transparent 1px 3px),
  linear-gradient(180deg, #f6f8f8, #e2e7e8 60%, #cdd4d6);
  box-shadow: inset 0 0 0 1px rgba(0,0,0,.12), inset 0 -6px 12px rgba(0,0,0,.08), 0 4px 10px rgba(0,0,0,.18); }
.sc-magnets .back { transform: rotateY(180deg); background: linear-gradient(90deg, #d5dde0, #f1f4f5 50%, #cfd8db);
  box-shadow: inset 0 0 0 calc(var(--fw) * .02) #e8edef, inset 0 0 30px rgba(0,0,0,.2); overflow: hidden; }
.sc-magnets .back .rack { position: absolute; left: 8%; right: 8%; height: 18%; border-bottom: 4px solid rgba(255,255,255,.9); background: linear-gradient(transparent 60%, rgba(160,190,205,.35)); }
.sc-magnets .back .rack i { position: absolute; bottom: 0; width: 13%; border-radius: 30% 30% 4px 4px / 12% 12% 4px 4px; }
.sc-magnets .handle { position: absolute; right: 4%; width: 2.6%; min-width: 10px; border-radius: 99px; transform: translateZ(14px);
  background: linear-gradient(90deg, #8a969c, #f8fafa 45%, #7d8a91); box-shadow: -8px 12px 16px rgba(0,0,0,.28); }
.sc-magnets .freezer .handle { bottom: 8%; height: 60%; }
.sc-magnets .door .handle { top: 4%; height: 40%; }
.sc-magnets .menu { position: absolute; left: 6%; top: 12%; width: 24%; max-width: 160px; padding: 3% 3% 9%; background: #fbfbf7; rotate: -4deg; box-shadow: 0 6px 14px rgba(0,0,0,.28); transform: translateZ(2px); }
.sc-magnets .menu .ph { overflow: hidden; }
.sc-magnets .menu img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; }
.sc-magnets .menu i { position: absolute; left: 50%; top: -6%; width: 18%; aspect-ratio: 1; translate: -50% 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffd166, #e09a00 60%, #9a6500); box-shadow: 0 3px 5px rgba(0,0,0,.35); }
.sc-magnets .deco { position: absolute; transform: translateZ(2px); box-shadow: 0 4px 8px rgba(0,0,0,.25); }
.sc-magnets .note { padding: 2% 3%; background: #fff7b8; font: 600 calc(var(--fw) * .03) / 1.1 'Caveat', cursive; color: #3a3a7a; rotate: 5deg; }
/* the verse: magnets on the door */
.sc-magnets .txt { position: absolute; --ghost: 0; transform: translateZ(3px); }
.sc-magnets .txt .lw { color: #121212; }
.sc-magnets .txt .lw.wait { opacity: 0; transform: translateY(-.6em) scale(1.15) rotate(var(--r, 0deg)); filter: none; }
.sc-magnets .txt .lw:not(.wait) { transform: rotate(var(--r, 0deg)); transition: opacity .1s, transform .3s cubic-bezier(.3,1.7,.5,1); }
.sc-magnets .txt.tiles .lw { padding: .1em .32em .14em; margin-bottom: .32em; background: linear-gradient(#fff, #f0eee8); box-shadow: 0 .04em 0 rgba(0,0,0,.2), 0 .12em .2em rgba(0,0,0,.26); }
.sc-magnets .txt.poetry .lw.hero:not(.wait), .sc-magnets .txt.dymo .lw.hero:not(.wait) { color: #fff; }
.sc-magnets .txt.poetry .lw { padding: .12em .34em .16em; margin-bottom: .3em; color: #f4f1ea; background: linear-gradient(#262626, #111); box-shadow: 0 .05em 0 #000, 0 .14em .22em rgba(0,0,0,.35); }
.sc-magnets .txt.dymo .lw { padding: .16em .4em; margin-bottom: .34em; color: #fff; letter-spacing: .08em; background: var(--tape, #c4161c); border-radius: .08em;
  text-shadow: 0 -1px 0 rgba(0,0,0,.45), 0 1px 0 rgba(255,255,255,.35); box-shadow: 0 .06em .14em rgba(0,0,0,.35), inset 0 .05em 0 rgba(255,255,255,.25); }
.sc-magnets .txt.toy .lw { padding: 0 .05em; letter-spacing: .02em; }
.sc-magnets .txt.toy .lw b { display: inline-block; font-weight: 700; color: var(--c); rotate: var(--lr, 0deg);
  text-shadow: 0 .045em 0 color-mix(in srgb, var(--c) 55%, #000), 0 .12em .14em rgba(0,0,0,.3); }
/* the chorus: food floating in the open fridge */
.sc-magnets .float { position: absolute; inset: 0; transform-style: preserve-3d; perspective: 900px; }
.sc-magnets .item { position: absolute; transform-style: preserve-3d; will-change: transform; }
.sc-magnets .item .sh { position: absolute; left: 10%; right: 10%; bottom: -10%; height: 14%; border-radius: 50%; background: rgba(30,60,80,.35); filter: blur(4px); }
.sc-magnets .item .bd { position: absolute; inset: 0; display: grid; place-items: center; }
.sc-magnets .item .lw { position: relative; z-index: 2; white-space: nowrap; transition: transform .25s, filter .25s, opacity .2s; }
.sc-magnets .item.wait { filter: saturate(.6) brightness(.92); }
.sc-magnets .item.wait .lw { opacity: .5; }
.sc-magnets .item.lit .lw { opacity: 1; }
.sc-magnets .milk .bd, .sc-magnets .juice .bd { top: 18%; background: linear-gradient(90deg, #dfe6ea, #fff 40%, #e6ecef); border-radius: 2px; box-shadow: inset -8px 0 14px rgba(0,0,0,.1); }
.sc-magnets .milk .bd::before, .sc-magnets .juice .bd::before { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 22%; background: inherit; clip-path: polygon(0 100%, 12% 0, 88% 0, 100% 100%); filter: brightness(.95); }
.sc-magnets .milk .lw { color: #1d5fbf; }
.sc-magnets .milk .bd::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 26%; background: #2f74d4; }
.sc-magnets .juice .bd { background: linear-gradient(90deg, #ef8a12, #ffb03b 40%, #f08a1a); }
.sc-magnets .juice .lw { color: #fff; text-shadow: 0 1px 0 rgba(0,0,0,.25); }
.sc-magnets .jar .bd { top: 14%; border-radius: 14% 14% 18% 18%; background: linear-gradient(90deg, rgba(120,10,30,.95), rgba(200,40,60,.95) 40%, rgba(110,10,30,.95)); box-shadow: inset 6px 0 10px rgba(255,255,255,.25); }
.sc-magnets .jar .bd::before { content: ''; position: absolute; left: 6%; right: 6%; top: -14%; height: 16%; border-radius: 4px 4px 2px 2px; background: repeating-linear-gradient(90deg, #c9a24a 0 3px, #e6c56c 3px 6px); }
.sc-magnets .jar .lw { padding: .05em .4em; background: #fdf4e0; color: #5a2a14; border-radius: 3px; }
.sc-magnets .can .bd { border-radius: 8% / 5%; background: linear-gradient(90deg, #8f0f12, #e3262b 35%, #ff7a7a 45%, #c41c20 60%, #7e0c0f); }
.sc-magnets .can .bd::before { content: ''; position: absolute; left: 4%; right: 4%; top: -3%; height: 6%; border-radius: 50%; background: linear-gradient(90deg, #8a9196, #e9eef1, #8a9196); }
.sc-magnets .can .lw { color: #fff; text-shadow: 0 2px 3px rgba(0,0,0,.35); }
.sc-magnets .bottle .bd::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #0e4f2c, #2fa860 40%, #0d4a2a); clip-path: polygon(40% 0, 60% 0, 60% 16%, 92% 34%, 92% 100%, 8% 100%, 8% 34%, 40% 16%); }
.sc-magnets .bottle .lw { margin-top: 34%; padding: .05em .3em; background: #f6ecd2; color: #3b2a12; border-radius: 3px; }
.sc-magnets .box .bd::before { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #ece6da, #fffaf0 50%, #e5ddcf); clip-path: polygon(0 18%, 100% 18%, 88% 100%, 12% 100%); }
.sc-magnets .box .bd::after { content: ''; position: absolute; left: 30%; right: 30%; top: 0; height: 26%; border: 2px solid #9aa0a4; border-bottom: 0; border-radius: 50% 50% 0 0; }
.sc-magnets .box .lw { margin-top: 18%; color: #b4141c; }
.sc-magnets .apple .bd { border-radius: 48% 48% 46% 46% / 52% 52% 44% 44%; background: radial-gradient(circle at 34% 32%, #ff8f7a, #d61f1f 45%, #8a0d10); }
.sc-magnets .apple .bd::before { content: ''; position: absolute; left: 50%; top: -12%; width: 26%; height: 22%; border-radius: 0 80% 0 80%; background: #3e9a3a; }
.sc-magnets .apple .lw { padding: .05em .3em; background: #fff; color: #222; border-radius: 50px; }
.sc-magnets .egg .bd { border-radius: 50% 50% 48% 48% / 60% 60% 40% 40%; background: radial-gradient(circle at 38% 30%, #fffdf6, #efe2c8 60%, #cdb894); }
.sc-magnets .egg .lw { color: #6b4a2a; }
.sc-magnets .cheese .bd::before { content: ''; position: absolute; inset: 0; clip-path: polygon(0 100%, 100% 100%, 100% 30%, 0 0);
  background: radial-gradient(circle at 18% 78%, #d99a1e 5%, transparent 6%), radial-gradient(circle at 88% 50%, #d99a1e 4%, transparent 5%), radial-gradient(circle at 92% 88%, #d99a1e 3%, transparent 4%), linear-gradient(160deg, #ffe07a, #f2b632); }
.sc-magnets .cheese .lw { margin-top: 30%; color: #6a3b00; font-style: italic; }
`);

export default function magnets(root, ctx) {
  root.classList.add('sc-magnets');
  const kitchen = el('div', 'kitchen', root);
  const spill = el('div', 'spill', kitchen);
  el('div', 'floor', kitchen);
  const fridge = el('div', 'fridge', kitchen);
  el('div', 'shadow', fridge);
  el('div', 'body', fridge);
  const inside = el('div', 'inside', fridge);
  const lamp = el('div', 'lamp', inside);
  [0.33, 0.62].forEach((y) => { el('div', 'shelf', inside).style.top = y * 100 + '%'; });
  el('div', 'crisper', inside);
  const float = el('div', 'float', inside);
  const freezer = el('div', 'freezer', fridge);
  const fface = el('div', 'face', freezer);
  el('div', 'handle', fface);
  const door = el('div', 'door', fridge);
  const face = el('div', 'face', door);
  const back = el('div', 'back', door);
  el('div', 'handle', face);
  // the inside of the door: racks of bottles and jars
  [0.08, 0.38, 0.68].forEach((y, r) => {
    const rack = el('div', 'rack', back);
    rack.style.top = y * 100 + '%';
    for (let i = 0; i < 6; i++) {
      const b = el('i', null, rack);
      b.style.left = 4 + i * 15.5 + '%';
      b.style.height = rand(55, 95) + '%';
      b.style.background = pick(['linear-gradient(90deg,#a3342a,#e0604c,#9c2e25)', 'linear-gradient(90deg,#e8e2c9,#fffbea,#ddd5b8)', 'linear-gradient(90deg,#2d6b38,#58a862,#2a6233)', 'linear-gradient(90deg,#c48a1a,#f0c04a,#b97e14)']);
      if (r === 2) b.style.borderRadius = '6px';
    }
  });
  // on the freezer: the cover pinned like a takeout menu, and a shopping list
  const menu = el('div', 'menu', fface);
  const art = el('img', null, el('div', 'ph', menu));
  art.alt = '';
  el('i', null, menu);
  const note = el('div', 'deco note', fface, pick(['milk!!', 'eggs, bread, kopi', 'call mum', 'dont eat my cake']));
  note.style.right = '14%'; note.style.top = '22%';
  const pics = artCycler(ctx, (url, look, info) => {
    const swap = () => { art.src = url; applyLook(art, look); };
    if (info.first) return swap();
    menu.animate([{ transform: 'translateZ(2px)' }, { transform: 'translateZ(2px) translateY(-8%) rotate(4deg)', opacity: 0.4 }, { transform: 'translateZ(2px)' }], { duration: 700, easing: 'ease-in-out' });
    setTimeout(() => { swap(); menu.style.rotate = rand(-7, 4).toFixed(1) + 'deg'; }, 350);
  }, { tilt: 3, every: 4 });

  let txt = null, lyr = null, items = [], mists = [];
  const seq = sequencer();
  let said = -1, isOpen = false, since = 0, t = 0, W = 1, H = 1, lastStyle = '';
  // a few verses in with no chorus yet? open it anyway now and then
  let untilPeek = 7;

  function size() {
    W = root.clientWidth; H = root.clientHeight;
    const tall = W < H;
    const fw = tall ? W * 0.9 : Math.min(W * 0.7, H * 1.25);
    const fh = H * 1.06;
    kitchen.style.setProperty('--tile', Math.round(Math.max(18, W * 0.035)) + 'px');
    fridge.style.setProperty('--fx', (W - fw) / 2 + 'px');
    fridge.style.setProperty('--fy', -H * 0.04 + 'px');
    fridge.style.setProperty('--fw', fw + 'px');
    fridge.style.setProperty('--fh', fh + 'px');
    fridge.style.width = fw + 'px'; fridge.style.height = fh + 'px';
    fridge.style.left = (W - fw) / 2 + 'px'; fridge.style.top = -H * 0.04 + 'px';
    spill.style.setProperty('--sx', '50%');
  }
  size();
  const ro = new ResizeObserver(() => { size(); });
  ro.observe(root);

  const cover = () => { menu.style.display = ctx.track?.artUrl ? '' : 'none'; pics.track(); };
  cover();

  /* ---------- the door ---------- */
  function setOpen(open) {
    if (open === isOpen) return;
    isOpen = open;
    const ms = still.matches ? 1 : open ? 1100 : 800;
    const from = open ? 0 : -96, to = open ? -96 : 0;
    anim(door, [{ transform: `rotateY(${from}deg)` }, ...(open ? [{ transform: `rotateY(${to + 6}deg)`, offset: 0.8 }] : []), { transform: `rotateY(${to}deg)` }],
      { duration: ms, easing: open ? 'cubic-bezier(.3,.7,.3,1)' : 'cubic-bezier(.6,0,.9,.6)' });
    if (open) {
      anim(lamp, [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.3, offset: 0.16 }, { opacity: 1 }], { duration: 500, delay: 200 });
      anim(spill, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 150 });
      puff();
    } else {
      anim(lamp, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: ms - 150 });
      anim(spill, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: ms - 250 });
      // the thunk: the whole fridge jolts when the door hits
      setTimeout(() => !still.matches && anim(fridge, [{ transform: 'none' }, { transform: 'translateX(-0.4%) rotate(-0.2deg)' }, { transform: 'translateX(0.3%)' }, { transform: 'none' }], { duration: 260, fill: 'none' }), ms - 40);
      items.forEach((it) => drop(it));
      items = [];
    }
  }

  function puff() {
    if (still.matches) return;
    for (let i = 0; i < 6; i++) {
      const m = el('div', 'mist', inside);
      m.style.left = rand(-10, 70) + '%'; m.style.top = rand(10, 80) + '%';
      anim(m, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 0.9, offset: 0.3 }, { opacity: 0, transform: `translate(${rand(-30, 10)}%, ${rand(30, 80)}%) scale(1.6)` }], { duration: rand(2200, 3600), delay: i * 120, easing: 'ease-out' })
        .finished.then(() => m.remove(), () => m.remove());
    }
  }

  /* ---------- verses: magnets ---------- */
  async function magnetsFor(l) {
    const styles = ['tiles', 'tiles', 'poetry', 'dymo', 'toy'].filter((s) => s !== lastStyle);
    const style = l.words.join(' ').length > 46 ? pick(['tiles', 'poetry']) : pick(styles);
    lastStyle = style;
    const fam = { tiles: SERIF, poetry: SANS, dymo: DYMO, toy: TOY }[style];
    await fontReady(fam, 700);
    return { style, fam };
  }

  async function verse(l, alive) {
    const { style, fam } = await magnetsFor(l);
    if (!alive()) return;
    if (txt) { const o = txt; anim(o, [{ opacity: 1 }, { opacity: 0, transform: 'translateZ(3px) translateY(4%)' }], 260).finished.then(() => o.remove(), () => o.remove()); }
    txt = el('div', 'txt ' + style, face);
    // a different patch of the door every line
    const wPct = rand(70, 88), hPct = rand(36, 52);
    txt.style.left = rand(6, 94 - wPct - 6) + '%';
    txt.style.width = wPct + '%';
    txt.style.top = rand(8, 92 - hPct - 6) + '%';
    txt.style.height = hPct + '%';
    txt.style.rotate = rand(-3, 3).toFixed(1) + 'deg';
    txt.style.setProperty('--ljust', pick(['flex-start', 'center', 'flex-start', 'flex-end']));
    if (style === 'dymo') txt.style.setProperty('--tape', pick(['#c4161c', '#1b1b1b', '#1d4fa8', '#1e7a3c']));
    txt.style.setProperty('--hero', pick(['#c4161c', '#1d4fa8', '#121212']));
    lyr = lyric(txt, l, { entrance: false, family: fam, weight: 700, lineHeight: 1.35, maxSize: 140, gap: style === 'toy' ? 0.5 : 0.34, fill: 0.9, upper: style === 'dymo' });
    lyr.spans.forEach((s) => {
      s.style.setProperty('--r', rand(-5, 5).toFixed(1) + 'deg');
      if (style === 'toy') {
        const word = s.textContent;
        s.textContent = '';
        [...word].forEach((ch) => { const b = el('b', null, s, ch); b.style.setProperty('--c', pick(TOYS)); b.style.setProperty('--lr', rand(-9, 9).toFixed(1) + 'deg'); });
      }
    });
    if (said >= 0) lyr.light(said);
  }

  /* ---------- chorus: things floating in the fridge ---------- */
  function kindFor(word) {
    const n = word.length;
    const ok = Object.entries(FOOD).filter(([, f]) => (f.min ? n >= f.min : true) && (f.max ? n <= f.max : true)).map(([k]) => k);
    return pick(ok);
  }

  function drop(it) {
    const e = it.e;
    anim(e, [{ opacity: 1 }, { opacity: 0, transform: `${e.style.transform} translateY(40%) scale(.8)` }], { duration: 400, easing: 'ease-in' }).finished.then(() => e.remove(), () => e.remove());
  }

  async function chorus(l, alive) {
    const words = l.words;
    const fams = [...new Set(Object.values(FOOD).map((f) => f.fam))];
    await Promise.all(fams.map((f) => fontReady(f, 700)));
    if (!alive()) return;
    items.forEach((it) => drop(it));
    items = [];
    const IW = inside.clientWidth, IH = inside.clientHeight;
    const kinds = words.map(kindFor);
    // three shelves; find the biggest label size that fits the words in three rows
    const shelves = [0.33, 0.62, 0.95];
    const dims = (i, fs) => {
      const f = FOOD[kinds[i]];
      const lw = measure(words[i], `700 ${fs}px ${f.fam}`) + fs * 0.9;
      return { iw: Math.max(lw, fs * 1.7 * f.w), ih: fs * f.h * 1.05 };
    };
    let fs = IH * 0.2, rows;
    for (let tries = 0; tries < 40; tries++) {
      rows = [[]]; let x = 0;
      const pad = fs * 0.35;
      words.forEach((w, i) => {
        const { iw } = dims(i, fs);
        if (x + iw > IW * 0.94 && rows[rows.length - 1].length) { rows.push([]); x = 0; }
        rows[rows.length - 1].push({ i, iw });
        x += iw + pad;
      });
      const tallest = Math.max(...words.map((w, i) => dims(i, fs).ih));
      if (rows.length <= 3 && tallest < IH * 0.27) break;
      fs *= 0.94;
    }
    const pad = fs * 0.35;
    rows.forEach((row, r) => {
      const total = row.reduce((a, b) => a + b.iw, 0) + pad * (row.length - 1);
      let x = (IW - total) / 2;
      const base = shelves[r + (rows.length < 3 ? 1 : 0)] ?? shelves[r];
      row.forEach(({ i, iw }) => {
        const k = kinds[i], f = FOOD[k];
        const { ih } = dims(i, fs);
        const e = el('div', 'item wait ' + k, float);
        e.style.width = iw + 'px';
        e.style.height = ih + 'px';
        e.style.left = x + 'px';
        e.style.top = base * IH - ih - IH * 0.012 + 'px';
        el('div', 'sh', e);
        const bd = el('div', 'bd', e);
        const kw = l.kw?.[i];
        const lab = el('span', 'lw' + (kw ? ` kw kw-${kw}` : ''), bd, words[i]);
        lab.style.font = `700 ${fs}px/1 ${f.fam}`;
        const it = { e, i, x, phase: rand(0, 6.28), spin: 0, lift: 0, lit: false, born: t };
        items.push(it);
        x += iw + pad;
      });
    });
    float.classList.add('kk-lyric');
    if (said >= 0) for (let k = 0; k <= said; k++) light(k);
    if (!l.wordTimes?.length) words.forEach((_, k) => light(k));
  }

  function light(index) {
    const it = items.find((x) => x.i === index);
    if (!it || it.lit) return;
    it.lit = true;
    it.spin = 1;
    it.e.classList.remove('wait');
    it.e.classList.add('lit');
    it.e.querySelector('.lw')?.classList.remove('wait');
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) {
      setOpen(false);
      if (!still.matches) anim(fridge, [{ transform: 'none' }, { transform: 'translateX(-.3%)' }, { transform: 'translateX(.3%)' }, { transform: 'none' }], { duration: 240, iterations: 2, fill: 'none' });
      return;
    }
    since += 1; untilPeek -= 1;
    const open = !!l.isChorus || (untilPeek <= 0 && untilPeek > -3);
    if (untilPeek <= -3) untilPeek = 8;
    if (l.isChorus) untilPeek = 8;
    if (open) {
      setOpen(true);
      lyr = null;
      if (txt) { const o = txt; anim(o, [{ opacity: 1 }, { opacity: 0 }], 300).finished.then(() => o.remove(), () => o.remove()); txt = null; }
      await chorus(l, alive);
    } else {
      setOpen(false);
      await verse(l, alive);
    }
  }

  return {
    meta: 'dark',
    onLine(l) { said = -1; pics.line(l); return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); if (isOpen) for (let k = 0; k <= index; k++) light(k); },
    onBeat(b) {
      if (!isOpen || still.matches) return;
      items.forEach((it) => { if (it.lit) it.kick = b.bar === 0 ? 1 : 0.5; });
    },
    onTick({ dt }) {
      t += dt;
      if (!items.length) return;
      for (const it of items) {
        // drift up off the shelf, bob, turn a little; a sung word spins right round
        it.lift = Math.min(1, it.lift + dt * 1.4);
        it.spin = Math.max(0, it.spin - dt * 2.2);
        it.kick = Math.max(0, (it.kick || 0) - dt * 4);
        const ease = 1 - Math.pow(1 - it.lift, 3);
        const bob = Math.sin(t * 1.6 + it.phase) * 6 * ease;
        const yaw = Math.sin(t * 0.9 + it.phase) * 12 + (1 - Math.pow(it.spin, 0.6)) * (it.spin > 0 ? 360 : 0);
        const roll = Math.sin(t * 0.7 + it.phase * 2) * 5 * ease;
        const z = it.lit ? 40 + (it.kick || 0) * 30 : 0;
        const sc = 1 + (it.spin > 0 ? Math.sin(it.spin * Math.PI) * 0.12 : 0);
        it.e.style.transform = `translate3d(0, ${(-ease * 14 + bob).toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${yaw.toFixed(1)}deg) rotateZ(${roll.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        const sh = it.e.firstChild;
        if (sh) sh.style.opacity = (0.9 - ease * 0.5).toFixed(2);
      }
    },
    onTrack: cover,
    onReset() { if (txt) txt.remove(); txt = null; lyr = null; items.forEach((it) => it.e.remove()); items = []; setOpen(false); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
