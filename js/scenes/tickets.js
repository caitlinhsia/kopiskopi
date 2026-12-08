// Order Up: the kitchen pass during the rush, heat lamps glowing over the
// plates, steam coming off them. Each line is an order slapped up on the
// long steel rail: a different server's handwriting (or a printed POS
// chit), a different ticket colour, mods scribbled underneath, sometimes a
// stamp. The camera slides along the rail to each new one; when the rail's
// full the oldest is pulled down and spiked. Chorus = RUSH, and the bell.
import { el, css, anim, rand, pick, chance, clamp, sequencer, fontReady, useFonts, room, lyric } from './lib.js';

const MONO = "'DM Mono', ui-monospace, monospace";
const SERVERS = [
  { name: 'MEL', family: "'Permanent Marker', cursive", weight: 400, lh: 1.08 },
  { name: 'JO', family: "'Rock Salt', cursive", weight: 400, lh: 1.35 },
  { name: 'DEV', family: "'Caveat', cursive", weight: 700, lh: 0.95 },
  { name: 'SAM', family: "'Kalam', cursive", weight: 700, lh: 1.05 },
  { name: 'POS', family: "'Courier Prime', monospace", weight: 700, lh: 1.08, printed: true },
  { name: 'RIA', family: "'Reenie Beanie', cursive", weight: 400, lh: 0.9 },
];
const PAPER = ['#fffdf4', '#fff3a8', '#ffd9de', '#d9f2e2', '#fffdf4'];
const TABLES = ['T4', 'T12', 'BAR 3', 'T7', 'TO GO', 'T2', 'T9', 'PATIO', 'T15', 'BOOTH'];
const MODS = ['no onions', 'extra spicy', 'sauce on side', 'well done', 'no ice', 'sub fries', 'gluten free', 'make it 2', 'kids portion', 'add egg', 'light salt', 'birthday!'];
const STAMPS = [['VIP', '#1c5bb8'], ['FIRE', '#d0182b'], ['ALLERGY', '#c45a00'], ['ON HOLD', '#555'], ['86', '#d0182b']];

css('tickets', `
.sc-tickets { overflow: hidden; }
.sc-tickets .wall { position: absolute; inset: 0; background:
  linear-gradient(90deg, rgba(60,60,55,.2) 1px, transparent 1px) 0 0 / calc(var(--tw) * .2) calc(var(--tw) * .1),
  linear-gradient(rgba(60,60,55,.2) 1px, transparent 1px) 0 0 / calc(var(--tw) * .2) calc(var(--tw) * .1), linear-gradient(#ece8df, #c9c3b6); }
.sc-tickets .world { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; will-change: transform; }
.sc-tickets .rail { position: absolute; left: -400vw; width: 900vw; top: 13%; height: calc(var(--tw) * .065); z-index: 3;
  background: linear-gradient(#f5f7f8, #a9b1b6 40%, #e2e6e8 55%, #7c858b); box-shadow: 0 calc(var(--tw) * .02) calc(var(--tw) * .03) rgba(0,0,0,.35); }
.sc-tickets .rail::after { content: ''; position: absolute; left: 0; right: 0; bottom: 20%; height: 12%; background: rgba(0,0,0,.25); }
.sc-tickets .lamp { position: absolute; top: -1%; width: calc(var(--tw) * .7); height: 5.5%; z-index: 4; border-radius: 0 0 40% 40%; translate: -50% 0;
  background: linear-gradient(#444, #1b1b1b); box-shadow: 0 calc(var(--tw) * .02) calc(var(--tw) * .04) rgba(0,0,0,.4); }
.sc-tickets .lamp::before { content: ''; position: absolute; left: 12%; right: 12%; bottom: 8%; height: 18%; border-radius: 50%; background: #ffb066; box-shadow: 0 0 calc(var(--tw) * .05) #ff8a3c; opacity: var(--heat, .8); }
.sc-tickets .glow { position: absolute; top: 0; width: calc(var(--tw) * 1.6); height: 100%; translate: -50% 0; z-index: 1; pointer-events: none; mix-blend-mode: soft-light; opacity: var(--heat, .8);
  background: radial-gradient(ellipse 50% 60% at 50% 0%, rgba(255,140,60,.9), transparent 75%); }
.sc-tickets .warm { position: absolute; inset: 0; z-index: 4; pointer-events: none; mix-blend-mode: multiply; background: radial-gradient(ellipse 80% 70% at 50% 10%, rgba(255,200,150,.35), transparent 70%); }
.sc-tickets .pass { position: absolute; left: 0; right: 0; bottom: 0; height: 20%; z-index: 5; background: linear-gradient(#f2f4f5, #a7afb3 18%, #cfd5d8 60%, #8d969b); box-shadow: inset 0 3px 0 #fff, 0 -8px 18px rgba(0,0,0,.18); }
.sc-tickets .plate { position: absolute; bottom: 9%; width: calc(var(--tw) * .55); aspect-ratio: 3.2; border-radius: 50%; z-index: 6;
  background: radial-gradient(ellipse at 42% 32%, rgba(255,255,255,.4) 0 5%, transparent 7%), radial-gradient(ellipse at 58% 46%, rgba(0,0,0,.18) 0 10%, transparent 14%), radial-gradient(ellipse at 50% 40%, var(--food) 0 34%, #fbfbf8 36% 62%, #dcdedc 70%, #fff 72%); box-shadow: 0 calc(var(--tw) * .02) calc(var(--tw) * .03) rgba(0,0,0,.3); }
.sc-tickets .steam { position: absolute; z-index: 6; width: calc(var(--tw) * .25); height: calc(var(--tw) * .5); border-radius: 50%; pointer-events: none;
  background: radial-gradient(closest-side, rgba(255,255,255,.45), transparent); filter: blur(10px); }
.sc-tickets .spike { position: absolute; left: 6%; bottom: 18%; width: calc(var(--tw) * .3); height: calc(var(--tw) * .5); z-index: 6; }
.sc-tickets .spike::before { content: ''; position: absolute; left: 48%; bottom: 6%; width: 4%; height: 90%; background: linear-gradient(90deg, #888, #eee, #888); border-radius: 50% 50% 0 0 / 8% 8% 0 0; }
.sc-tickets .spike::after { content: ''; position: absolute; left: 20%; right: 20%; bottom: 0; height: 9%; border-radius: 50%; background: radial-gradient(ellipse at 50% 30%, #6b6f72, #2b2d2f); }
.sc-tickets .spiked { position: absolute; left: 50%; bottom: 20%; width: 80%; height: 34%; translate: -50% 0; background: #fffdf4; box-shadow: 0 2px 4px rgba(0,0,0,.25); }
.sc-tickets .tk { position: absolute; top: 13%; width: var(--tw); height: calc(var(--tw) * 1.18); z-index: 2; transform-origin: 50% 2%;
  padding: calc(var(--tw) * .1) calc(var(--tw) * .07) calc(var(--tw) * .05); display: grid; grid-template-rows: auto 1fr auto auto; color: var(--inkc, #1a1a2a);
  background: linear-gradient(rgba(255,255,255,.35), transparent 30%, rgba(0,0,0,.04)), var(--pc); box-shadow: 0 calc(var(--tw) * .02) calc(var(--tw) * .04) rgba(0,0,0,.3);
  clip-path: polygon(0 0, 100% 0, 100% 97%, 95% 100%, 90% 97%, 85% 100%, 80% 97%, 75% 100%, 70% 97%, 65% 100%, 60% 97%, 55% 100%, 50% 97%, 45% 100%, 40% 97%, 35% 100%, 30% 97%, 25% 100%, 20% 97%, 15% 100%, 10% 97%, 5% 100%, 0 97%);
  transition: filter .8s, opacity .8s; }
.sc-tickets .tk.far { filter: blur(2.5px) brightness(.88); }
.sc-tickets .tk header { display: flex; justify-content: space-between; border-bottom: 2px dashed rgba(0,0,0,.25); padding-bottom: 3%; font: 500 calc(var(--tw) * .045) / 1 ${MONO}; letter-spacing: .02em; }
.sc-tickets .tk .txt { margin: 4% 0 2%; --ghost: .1; }
.sc-tickets .tk .txt .lw:not(.wait) { animation: kk-tk .22s ease-out; }
@keyframes kk-tk { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
.sc-tickets .tk .mods { font: 400 calc(var(--tw) * .065) / 1.1 var(--mf); color: #b3261e; padding-left: 6%; }
.sc-tickets .tk .mods div::before { content: '— '; }
.sc-tickets .tk footer { font: 500 calc(var(--tw) * .04) / 1 ${MONO}; opacity: .6; display: flex; justify-content: space-between; margin-top: 3%; }
.sc-tickets .tk.printed { --pc: #fbfbf8; }
.sc-tickets .tk.printed .txt { text-transform: uppercase; }
.sc-tickets .stamp { position: absolute; right: 6%; bottom: 10%; padding: 1% 4%; border: calc(var(--tw) * .014) solid var(--sc); color: var(--sc); border-radius: 6px;
  font: 400 calc(var(--tw) * .12) / 1 'Bebas Neue', sans-serif; letter-spacing: .06em; rotate: -14deg; mix-blend-mode: multiply; opacity: .85; }
.sc-tickets .stamp.round { border-radius: 50%; width: 28%; aspect-ratio: 1; padding: 0; display: grid; place-items: center; rotate: 10deg; }
.sc-tickets .bell { position: absolute; right: 4%; bottom: 15%; width: calc(var(--tw) * .26); aspect-ratio: 1.5; z-index: 7; }
.sc-tickets .bell i { position: absolute; left: 0; right: 0; bottom: 0; height: 18%; border-radius: 4px; background: linear-gradient(#5a3a22, #2c1a0e); }
.sc-tickets .bell b { position: absolute; left: 12%; right: 12%; bottom: 14%; height: 74%; border-radius: 50% 50% 8% 8% / 90% 90% 8% 8%; background: radial-gradient(ellipse at 35% 30%, #fff6c9, #e1b23a 45%, #94690e); }
.sc-tickets .bell u { position: absolute; left: 46%; top: -6%; width: 8%; height: 14%; border-radius: 2px; background: #6b4c10; }
.sc-tickets .ring { position: absolute; left: 50%; top: 20%; width: 100%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; border: 3px solid rgba(255,220,120,.9); pointer-events: none; }
`);

export default function tickets(root, ctx) {
  root.classList.add('sc-tickets');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Kalam:wght@700', 'Reenie+Beanie');
  const { stage } = room(root, { floor: false, light: ['50%', '0%'], lightColor: 'rgba(255, 160, 70, .3)', grain: 0.1, vignette: 0.55 });
  el('div', 'wall', stage);
  el('div', 'rail', stage);
  // tickets slide along the rail; the lamps and the pass stay put
  const world = el('div', 'world', stage);
  world.style.zIndex = 3;
  const lamps = [-1, 0, 1].flatMap((k) => { const g = el('div', 'glow', stage); g.style.left = `calc(50% + var(--tw) * ${k * 1.3})`; const l = el('div', 'lamp', stage); l.style.left = g.style.left; return [l, g]; });
  el('div', 'warm', stage);
  el('div', 'pass', stage);
  const spike = el('div', 'spike', stage);
  const plates = [['22%', '#c9772f'], ['56%', '#7aa04a']].map(([x, food]) => { const p = el('div', 'plate', stage); p.style.left = x; p.style.setProperty('--food', food); return p; });
  if (!still) plates.forEach((p, i) => [0, 1].forEach((k) => {
    const s = el('div', 'steam', stage);
    s.style.left = `calc(${p.style.left} + var(--tw) * ${0.1 + k * 0.2})`;
    s.style.bottom = '10%';
    anim(s, [{ transform: 'translateY(0) scale(.6)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: `translateY(-30vh) translateX(${rand(-20, 20)}px) scale(1.4)`, opacity: 0 }], { duration: rand(3000, 4200), delay: (i * 2 + k) * 700, iterations: Infinity });
  }));
  const bell = el('div', 'bell', stage);
  el('i', null, bell); el('b', null, bell); el('u', null, bell);
  const seq = sequencer();
  let tks = [], lyr = null, said = -1, n = 40 + Math.floor(rand(0, 50)), slot = 0, server = Math.floor(rand(0, SERVERS.length)), camX = 0, camT = 0, tw = 300, spikedN = 0;

  const size = () => { const W = root.clientWidth, H = root.clientHeight; tw = Math.round(Math.min(W * (W < H ? 0.8 : 0.4), H * 0.62 / 1.18)); root.style.setProperty('--tw', tw + 'px'); };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const ding = () => {
    anim(bell.querySelector('b'), [{ transform: 'translateY(0)' }, { transform: 'translateY(6%) scaleY(.94)' }, { transform: 'translateY(0)' }], 200);
    if (still) return;
    for (let i = 0; i < 2; i++) { const r = el('div', 'ring', bell); anim(r, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(2.4)', opacity: 0 }], { duration: 800, delay: i * 150, fill: 'backwards' }).finished.then(() => r.remove(), () => r.remove()); }
  };

  // the oldest order is done: pulled off the rail and stabbed on the spike
  function spikeIt(t) {
    const tb = t.getBoundingClientRect(), sb = spike.getBoundingClientRect();
    const dx = sb.left + sb.width / 2 - (tb.left + tb.width / 2), dy = sb.top + sb.height * 0.5 - (tb.top + tb.height / 2);
    anim(t, [{ transform: 'none' }, { transform: `translate(${dx * 0.4}px, ${dy * 0.3 - 40}px) rotate(-20deg) scale(.7)`, offset: 0.4 }, { transform: `translate(${dx}px, ${dy}px) rotate(${rand(-30, 30)}deg) scale(.25)`, opacity: 0.6 }],
      { duration: still ? 10 : 800, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished.then(() => {
      t.remove();
      const s = el('div', 'spiked', spike);
      s.style.bottom = 20 + Math.min(40, spikedN++ * 3) + '%';
      s.style.rotate = rand(-25, 25) + 'deg';
      if (spike.children.length > 8) spike.firstElementChild.remove();
    }, () => t.remove());
  }

  async function onLine(l) {
    const alive = seq.next();
    if (l.isGap) { ding(); return; }
    const chorus = !!l.isChorus;
    tks.forEach((t) => t.classList.add('far'));
    if (tks.length > 3) spikeIt(tks.shift());
    const S = chorus ? SERVERS[0] : SERVERS[server++ % SERVERS.length];
    const t = el('div', 'tk' + (S.printed ? ' printed' : ''), world);
    t.style.setProperty('--pc', S.printed ? '#fbfbf8' : PAPER[Math.floor(rand(0, PAPER.length))]);
    t.style.setProperty('--mf', SERVERS[2].family);
    // each ticket goes up further along the rail; the camera follows
    const x = slot++ * tw * 1.25 + rand(-0.06, 0.06) * tw;
    t.style.left = `calc(50% - var(--tw) / 2 + ${x}px)`;
    t.style.rotate = rand(-3, 3) + 'deg';
    t.style.scale = rand(0.9, 1.06).toFixed(3);
    t.style.marginTop = rand(0, 0.06) * tw + 'px';
    t.style.setProperty('--hero', '#b3261e');
    camT = x;
    const h = el('header', null, t);
    el('span', null, h, `#${String(++n).padStart(4, '0')}`);
    el('span', null, h, pick(TABLES));
    el('span', null, h, S.name);
    const txt = el('div', 'txt', t);
    if (chance(0.6) || chorus) {
      const m = el('div', 'mods', t);
      const k = chorus ? 1 : Math.floor(rand(1, 3));
      for (let i = 0; i < k; i++) el('div', null, m, chorus ? (l.repeat ? `x${l.repeat + 1} again` : 'ASAP!!') : pick(MODS));
    } else el('div', null, t);
    const f = el('footer', null, t);
    el('span', null, f, new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    el('span', null, f, `${Math.floor(rand(1, 6))} cov`);
    if (chorus) {
      const s = el('div', 'stamp', t, 'RUSH');
      s.style.setProperty('--sc', '#d0182b');
      anim(s, [{ transform: 'scale(2.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.85 }], { duration: 240, delay: 400, easing: 'cubic-bezier(.4,1.6,.6,1)', fill: 'backwards' });
      ding();
    } else if (chance(0.3)) {
      const [word, c] = pick(STAMPS);
      const s = el('div', 'stamp' + (word.length <= 2 ? ' round' : ''), t, word);
      s.style.setProperty('--sc', c);
      anim(s, [{ transform: 'scale(2)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.85 }], { duration: 220, delay: 900, easing: 'cubic-bezier(.4,1.6,.6,1)', fill: 'backwards' });
    }
    // slapped up onto the rail
    anim(t, [{ transform: 'translateY(-120%) rotate(-6deg)' }, { transform: 'translateY(2%) rotate(2deg)', offset: 0.7 }, { transform: 'translateY(0) rotate(-1deg)', offset: 0.85 }, { transform: 'none' }],
      { duration: still ? 10 : 480, easing: 'cubic-bezier(.3,.8,.3,1)' });
    tks.push(t);
    await fontReady(S.family, S.weight);
    if (!alive()) return;
    lyr = lyric(txt, l, { family: S.family, weight: S.weight, lineHeight: S.lh, maxSize: tw * 0.16, gap: 0.26, upper: !!S.printed });
    if (said >= 0) lyr.light(said);
  }

  return {
    meta: 'dark',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat(b) {
      const t = tks[tks.length - 1];
      if (t && b.bar === 0) anim(t, [{ rotate: '0deg' }, { rotate: '.8deg' }, { rotate: '0deg' }], { duration: 300, composite: 'add' });
      lamps.forEach((l) => l.style.setProperty('--heat', (0.7 + b.level * 0.3).toFixed(2)));
    },
    onTick({ dt }) {
      if (!dt) return;
      camX += (camT - camX) * Math.min(1, dt * (still ? 99 : 2.4));
      world.style.transform = `translateX(${(-camX).toFixed(1)}px)`;
    },
    onReset() { tks.forEach((t) => t.remove()); tks = []; lyr = null; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
