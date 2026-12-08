// Big Night: one night out, one continuous journey. The verses are a drive
// through a rainy neon city, the lines going up on neon tube signs and on a
// rooftop billboard down the street. The build-up into a chorus is the
// highway, the line on the gantry sign ahead. The chorus is the stadium: the
// big screen over the crowd, phone lights up, fireworks bursting over the
// stands with the hook words in the sky. After it, back out into the city.
// The stops change only at the song's seams, each with a camera move that
// belongs to the journey (pulling onto the highway, the floodlights coming up
// as we arrive, backing out of the stadium into the street). While we're on
// the road the windscreen stays put in front of us: the pillars, the dash,
// rain beading on the glass and a wiper that clears it, and the sat-nav
// counting down to the stadium.
import { el, css, anim, rand, pick, canvas, clamp } from './lib.js';
import city from './neonsign.js';
import road from './nightdrive.js';
import arena from './stadium.js';

css('bignight', `
.sc-bignight { background: #050409; overflow: hidden; }
.sc-bignight > .stop { position: absolute; inset: 0; overflow: hidden; visibility: hidden; z-index: 0; }
.sc-bignight > .stop.on { visibility: visible; }
.sc-bignight .car { position: absolute; inset: 0; z-index: 5; pointer-events: none; transition: opacity 1.2s ease; }
.sc-bignight .car.off { opacity: 0; }
.sc-bignight .car canvas { position: absolute; inset: 0; }
.sc-bignight .pillar { position: absolute; top: -2%; bottom: 0; width: 9%; background: linear-gradient(90deg, #030305, #0b0a10 70%, rgba(11,10,16,0)); }
.sc-bignight .pillar.l { left: 0; clip-path: polygon(0 0, 55% 0, 100% 100%, 0 100%); }
.sc-bignight .pillar.r { right: 0; transform: scaleX(-1); clip-path: polygon(0 0, 55% 0, 100% 100%, 0 100%); }
.sc-bignight .roof { position: absolute; left: 0; right: 0; top: 0; height: 4.5%; background: linear-gradient(#030305, rgba(3,3,5,.85) 60%, transparent); }
.sc-bignight .mirror { position: absolute; left: 50%; top: 2.5%; width: min(17vw, 26vh); aspect-ratio: 3.4; translate: -50% 0; border-radius: 40% 40% 46% 46% / 50% 50% 50% 50%;
  background: linear-gradient(#1a1824, #0b0a10); box-shadow: inset 0 0 0 .35vmin #050508, 0 .6vmin 1.4vmin rgba(0,0,0,.6); overflow: hidden; }
.sc-bignight .mirror::after { content: ''; position: absolute; inset: 18% 8%; border-radius: inherit; background: linear-gradient(100deg, rgba(255,90,140,.18), rgba(80,170,255,.12) 50%, rgba(255,190,90,.14)); }
.sc-bignight .dash { position: absolute; left: -6%; right: -6%; bottom: -1px; height: 11%; background: radial-gradient(120% 160% at 50% 135%, #040406 62%, rgba(4,4,6,0) 63%); transition: opacity .8s; }
.sc-bignight .dash::before { content: ''; position: absolute; left: 50%; bottom: 22%; width: 14%; height: 34%; translate: -50% 0; border-radius: 50% 50% 0 0;
  background: radial-gradient(ellipse at 50% 100%, rgba(110,190,255,.22), transparent 70%); }
.sc-bignight .car.road .dash { opacity: 0; }
.sc-bignight .wiper { position: absolute; left: 30%; bottom: 4%; width: 62%; height: .7vmin; min-height: 3px; transform-origin: 0 50%; rotate: 178deg; border-radius: 99px;
  background: linear-gradient(90deg, #0a0a0e, #1d1c24 40%, #0a0a0e); box-shadow: 0 .3vmin .8vmin rgba(0,0,0,.6); }
.sc-bignight .nav { position: absolute; left: 50%; top: calc(4% + min(17vw, 26vh) / 3.4 + 1vmin); translate: -50% 0; display: flex; align-items: center; gap: .6em; padding: .45em .8em;
  border-radius: .5em; background: rgba(8,10,18,.72); box-shadow: inset 0 0 0 1px rgba(120,190,255,.25); color: #cfe6ff;
  font: 500 clamp(10px, 1.6vmin, 15px) / 1 'DM Mono', monospace; letter-spacing: .06em; white-space: nowrap; backdrop-filter: blur(3px); }
.sc-bignight .nav i { width: 0; height: 0; border: .4em solid transparent; border-bottom: .75em solid #5fd0ff; border-top: 0; translate: 0 -.1em; }
.sc-bignight .nav b { font-weight: 500; color: #fff; }
.sc-bignight .streak { position: absolute; z-index: 4; height: .4vmin; min-height: 2px; border-radius: 99px; pointer-events: none; filter: blur(1px); }
.sc-bignight .white { position: absolute; inset: 0; z-index: 6; pointer-events: none; background: radial-gradient(ellipse at 50% 30%, #fffdf2, rgba(255,240,210,.85) 40%, rgba(255,230,190,.4)); opacity: 0; }
`);

const STOPS = { city, road, arena };

export default function bignight(root, ctx) {
  root.classList.add('sc-bignight');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safe = (inst, fn, ...a) => { try { return inst?.[fn]?.(...a); } catch (e) { console.error('[bignight]', e); } };

  // every stop is built once and kept, so going back to the city finds it as we left it
  const stops = {};
  for (const id of Object.keys(STOPS)) {
    const layer = el('div', 'stop', root);
    let inst;
    try { inst = STOPS[id](layer, ctx) || {}; } catch (e) { console.error('[bignight]', e); inst = {}; }
    stops[id] = { id, layer, inst };
  }

  // the windscreen we look through while driving
  const car = el('div', 'car', root);
  const beads = canvas(car);
  el('div', 'roof', car);
  el('div', 'pillar l', car); el('div', 'pillar r', car);
  el('div', 'mirror', car);
  el('div', 'dash', car);
  const wiper = el('div', 'wiper', car);
  const nav = el('div', 'nav', car);
  const white = el('div', 'white', root);
  const drops = [];
  let km = rand(3, 6), wipeIn = rand(4, 7), t = 0;

  let cur = null, since = 0, said = -1, paused = false;
  const running = new Set(); // camera moves and wipes in flight, so pause can hold them
  const track = (a) => { if (!a) return a; running.add(a); if (paused) a.pause(); a.finished.catch(() => {}).then(() => running.delete(a)); return a; };
  let leaving = [];

  function setNav(where) {
    if (where === 'arena') return;
    nav.innerHTML = '';
    el('i', '', nav);
    if (where === 'road') nav.append('Exit 4 · ', el('b', '', null, 'Stadium'), ` · ${km.toFixed(1)} km`);
    else nav.append(el('b', '', null, 'Stadium'), ` · ${km.toFixed(1)} km`);
  }

  /** The way the camera gets from one stop to the next. Returns [in, out] animations. */
  function move(from, to) {
    const n = stops[to].layer, o = stops[from].layer;
    const ease = 'cubic-bezier(.6,0,.2,1)';
    if (still) return [anim(n, [{ opacity: 0 }, { opacity: 1 }], 450), anim(o, [{ opacity: 1 }, { opacity: 0 }], 450)];
    if (to === 'road') {
      // pulling out onto the highway: the street rushes past, the road opens up ahead
      streaks(from === 'arena' ? 6 : 14);
      return [
        anim(n, [{ transform: 'scale(.72)', opacity: 0, filter: 'blur(4px)' }, { transform: 'scale(1)', opacity: 1, filter: 'blur(0)' }], { duration: 1000, easing: 'cubic-bezier(.2,.7,.2,1)' }),
        anim(o, [{ transform: 'scale(1)', opacity: 1, filter: 'blur(0)' }, { transform: from === 'arena' ? 'translateY(22%) scale(.9)' : 'scale(2.3)', opacity: 0, filter: 'blur(7px)' }], { duration: 900, easing: 'cubic-bezier(.5,0,.8,.4)' }),
      ];
    }
    if (to === 'arena') {
      // arriving: drive at the lights, the floodlights flare, and the stadium's there when they settle
      track(anim(white, [{ opacity: 0 }, { opacity: 0.85, offset: 0.45 }, { opacity: 0 }], { duration: 1200, easing: 'ease-in-out' }));
      return [
        anim(n, [{ transform: 'translateY(-14%) scale(1.25)', filter: 'brightness(2)', opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', filter: 'brightness(1)', opacity: 1 }], { duration: 1500, easing: ease }),
        anim(o, [{ transform: 'scale(1)' }, { transform: 'scale(2.6)', opacity: 0.4 }], { duration: 650, easing: 'cubic-bezier(.6,0,1,.6)', fill: 'forwards' }),
      ];
    }
    // into the city: off the highway and round the corner, or backing out of the stadium
    if (from === 'arena') {
      return [
        anim(n, [{ transform: 'translateX(28%) scale(1.12)', opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 1300, easing: ease }),
        anim(o, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translate(-12%, 18%) scale(.88)', filter: 'brightness(.25)', opacity: 0 }], { duration: 1000, easing: ease }),
      ];
    }
    return [
      anim(n, [{ transform: 'translateX(-22%) rotate(-2deg) scale(1.15)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 1200, easing: ease }),
      anim(o, [{ transform: 'none' }, { transform: 'translateX(30%) rotate(3deg) scale(1.5)', opacity: 0, filter: 'blur(5px)' }], { duration: 1000, easing: ease }),
    ];
  }

  // headlights and street lamps smearing past the windscreen
  function streaks(n) {
    for (let i = 0; i < n; i++) {
      const s = el('div', 'streak', root);
      const left = Math.random() < 0.5, y = rand(15, 80);
      s.style.top = y + '%';
      s.style.width = rand(10, 30) + '%';
      s.style.left = left ? '-30%' : '100%';
      s.style.background = `linear-gradient(90deg, transparent, ${pick(['#ffe6b0', '#ff5a7a', '#7fd4ff', '#ffb45a'])}, transparent)`;
      const dx = (left ? -1 : 1) * root.clientWidth * rand(0.6, 1.1);
      track(anim(s, [{ transform: `translateX(${left ? root.clientWidth * 0.75 : -root.clientWidth * 0.75}px)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: `translateX(${dx * 0.2}px)`, opacity: 0 }], { duration: rand(500, 900), delay: rand(0, 350), easing: 'cubic-bezier(.4,0,1,1)' }))?.finished.catch(() => {}).then(() => s.remove());
    }
  }

  function go(to, line, info) {
    const from = cur;
    cur = to;
    since = 0;
    const s = stops[to];
    s.layer.classList.add('on');
    s.layer.style.zIndex = 2;
    if (line) {
      safe(s.inst, 'onLine', line, info);
      for (let i = 0; i <= said; i++) safe(s.inst, 'onWord', { line, index: i, word: line.words[i] });
    }
    car.classList.toggle('off', to === 'arena');
    car.classList.toggle('road', to === 'road');
    if (to !== 'arena' && from === 'arena') km = rand(3, 6);
    setNav(to);
    if (!from) return;
    const o = stops[from];
    o.layer.style.zIndex = 1;
    leaving.push(o);
    const anims = move(from, to).map(track);
    Promise.all(anims.map((a) => a.finished)).catch(() => {}).then(() => {
      leaving = leaving.filter((x) => x !== o);
      if (cur !== from) { o.layer.classList.remove('on'); o.layer.getAnimations().forEach((a) => a.cancel()); }
      s.layer.getAnimations().forEach((a) => a.cancel());
    });
  }

  /** Where this line belongs on the night out. */
  function where(l) {
    if (l.isGap) return cur || 'city';
    if (l.isChorus) return 'arena';
    const next = l.nextLine && !l.nextLine.isGap ? l.nextLine : null;
    if (next?.isChorus) return 'road';                    // the build-up: on the highway, the stadium ahead
    if (cur === 'city' && since >= 5) return 'road';      // a long verse gets out onto the open road for a bit
    if (cur === 'road' && since < 2 && !next?.isChorus && cur) return 'road';
    return 'city';
  }

  function wipe() {
    if (still) { drops.length = 0; return; }
    const a = track(anim(wiper, [{ rotate: '178deg' }, { rotate: '112deg', offset: 0.5 }, { rotate: '178deg' }], { duration: 900, easing: 'ease-in-out' }));
    setTimeout(() => { drops.length = Math.floor(drops.length * 0.15); }, 420);
    return a;
  }

  function drawBeads(dt) {
    const { g, w, h } = beads;
    g.clearRect(0, 0, w, h);
    if (cur === 'arena') return;
    if (drops.length < 140 && Math.random() < dt * 14) drops.push({ x: rand(w), y: rand(h * 0.85), r: rand(1.2, 3.6), v: 0 });
    for (const d of drops) {
      if (d.r > 3 && Math.random() < dt * 0.4) d.v = rand(10, 40);
      d.y += d.v * dt;
      g.fillStyle = 'rgba(0,0,0,.18)';
      g.beginPath(); g.arc(d.x, d.y + d.r * 0.3, d.r, 0, 7); g.fill();
      g.fillStyle = 'rgba(210,225,255,.22)';
      g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)';
      g.fillRect(d.x - d.r * 0.35, d.y - d.r * 0.45, Math.max(1, d.r * 0.4), Math.max(1, d.r * 0.4));
    }
    for (let i = drops.length - 1; i >= 0; i--) if (drops[i].y > h) drops.splice(i, 1);
  }

  // the night starts out in the city, before the first line
  go('city');
  const all = () => Object.values(stops);
  return {
    meta: 'light',
    onTrack(tr) { all().forEach((s) => safe(s.inst, 'onTrack', tr)); },
    onColors(c) { all().forEach((s) => safe(s.inst, 'onColors', c)); },
    onLine(line, info) {
      said = -1;
      const to = where(line);
      if (to !== cur) return go(to, line, info);
      since++;
      safe(stops[cur].inst, 'onLine', line, info);
    },
    onWord(w) { said = w.index; safe(stops[cur]?.inst, 'onWord', w); },
    onBeat(b) { safe(stops[cur]?.inst, 'onBeat', b); },
    onTick(tk) {
      if (cur) safe(stops[cur].inst, 'onTick', tk);
      for (const o of leaving) if (o.id !== cur) safe(o.inst, 'onTick', tk);
      const dt = tk.dt;
      if (!dt) return;
      t += dt;
      drawBeads(dt);
      if (cur && cur !== 'arena') {
        km = Math.max(0.2, km - dt * (cur === 'road' ? 0.06 : 0.025));
        if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) setNav(cur);
        wipeIn -= dt;
        if (wipeIn <= 0) { wipeIn = rand(5, 9); wipe(); }
      }
    },
    onPause(p) {
      paused = p;
      running.forEach((a) => (p ? a.pause() : a.play()));
      all().forEach((s) => safe(s.inst, 'onPause', p));
    },
    onReset() { all().forEach((s) => safe(s.inst, 'onReset')); },
    destroy() {
      running.forEach((a) => a.cancel());
      all().forEach((s) => { safe(s.inst, 'destroy'); s.layer.remove(); });
      beads.destroy();
    },
  };
}
