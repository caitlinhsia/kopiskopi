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
import { el, css, anim, rand, pick, canvas, clamp, useFonts, fitRows, chance, tornPath } from './lib.js';
import city from './neonsign.js';
import road from './nightdrive.js';
import arena from './stadium.js';

css('bignight', `
.sc-bignight { background: #050409; overflow: hidden; }
.sc-bignight > .stop { position: absolute; inset: 0; overflow: hidden; visibility: hidden; z-index: 0; }
.sc-bignight > .stop.on { visibility: visible; }
.sc-bignight > .stop:not(.on) { content-visibility: hidden; } /* stops we're not at skip style and paint entirely */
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
  font: 500 clamp(10px, 1.6vmin, 15px) / 1 'DM Mono', monospace; letter-spacing: .06em; white-space: nowrap; }
.sc-bignight .nav i { width: 0; height: 0; border: .4em solid transparent; border-bottom: .75em solid #5fd0ff; border-top: 0; translate: 0 -.1em; }
.sc-bignight .nav b { font-weight: 500; color: #fff; }
.sc-bignight:not(.tall) .nav { top: auto; left: auto; right: 3%; bottom: 3%; translate: 0 0; z-index: 2; }
.sc-bignight .streak { position: absolute; z-index: 4; height: .4vmin; min-height: 2px; border-radius: 99px; pointer-events: none; opacity: .8; }
.sc-bignight .radio { position: absolute; left: 50%; bottom: 1.2%; translate: -50% 0; width: min(30vw, 44vh); padding: .5em .8em; border-radius: .4em; background: #06080a; box-shadow: inset 0 0 0 1px #1f262b, 0 0 1.4vmin rgba(80,220,200,.18);
  font: 400 clamp(11px, 1.9vmin, 17px) / 1.15 'VT323', monospace; color: #7ff5dc; text-shadow: 0 0 .3em rgba(80,240,210,.7); overflow: hidden; z-index: 2; }
.sc-bignight .radio .st { display: flex; justify-content: space-between; color: #ffb547; text-shadow: 0 0 .3em rgba(255,170,60,.7); font-size: .8em; letter-spacing: .08em; }
.sc-bignight .radio .rds { white-space: nowrap; display: inline-block; padding-left: 100%; animation: kk-bn-rds var(--rd, 9s) linear infinite; letter-spacing: .06em; }
@keyframes kk-bn-rds { to { transform: translateX(-100%); } }
.sc-bignight.paused .radio .rds, .sc-bignight.paused .tunnel i, .sc-bignight.paused * { animation-play-state: paused !important; }
.sc-bignight .car.road .radio { bottom: 2%; }
/* the phone in its vent mount, lighting up with a text */
.sc-bignight .mount { position: absolute; right: 50%; bottom: 3%; width: min(25vw, 42vh); transition: translate .5s cubic-bezier(.2,.8,.2,1); translate: 50% 118%; aspect-ratio: .5; border-radius: 1.6vmin; background: #0b0b0f; box-shadow: 0 0 0 .35vmin #26252c, 0 1.4vmin 3vmin rgba(0,0,0,.7); z-index: 3;
  --mw: min(25vw, 42vh); padding: calc(var(--mw) * .14) calc(var(--mw) * .06); display: flex; flex-direction: column; gap: .5em; transform-origin: 50% 100%; rotate: -4deg; overflow: hidden; }
.sc-bignight .mount.lit { translate: 0 0; }
.sc-bignight .dim { position: absolute; inset: 0; background: rgba(4,3,8,.72); opacity: 0; transition: opacity .45s ease; z-index: 3; pointer-events: none; }
.sc-bignight .dim.on { opacity: 1; }
.sc-bignight .mount.lit { translate: 50% 0; rotate: -2deg; z-index: 4; }
.sc-bignight .mount .scr { position: absolute; inset: 3%; border-radius: 1.2vmin; background: linear-gradient(160deg, #233a5c, #4b2a55 55%, #13101e); opacity: 0; transition: opacity .4s; }
.sc-bignight .mount.lit .scr { opacity: 1; }
.sc-bignight .mount .clock { position: relative; font: 600 clamp(14px, 3.6vmin, 34px) / 1 'Inter Tight', sans-serif; color: #fff; text-align: center; margin-top: 6%; opacity: 0; transition: opacity .4s; }
.sc-bignight .mount.lit .clock { opacity: .9; }
.sc-bignight .mount .note { position: relative; box-sizing: border-box; width: 88%; margin: 0 auto; align-self: center; padding: 4% 5%; border-radius: 1.4vmin; overflow-wrap: normal; word-break: keep-all; background: rgba(245,245,250,.86); color: #121218; font: 400 var(--pf, 15px) / 1.2 'Inter Tight', sans-serif; opacity: 0; translate: 0 -40%; }
.sc-bignight .mount .note small { display: flex; justify-content: space-between; gap: .6em; white-space: nowrap; font: 600 clamp(9px, 2.2vmin, 13px) / 1 'Inter Tight', sans-serif; letter-spacing: .04em; color: #5a5a66; margin-bottom: .35em; text-transform: uppercase; }
.sc-bignight .mount .note .lw.wait { opacity: .28; }
.sc-bignight .mount .clip { position: absolute; left: 50%; bottom: -14%; width: 30%; height: 16%; translate: -50% 0; background: #1a1a20; border-radius: .4vmin; }
.sc-bignight.tall .mount { width: 62vw; --mw: 62vw; bottom: 14%; aspect-ratio: .62; translate: 50% 160%; }
.sc-bignight.tall .mount.lit { translate: 50% 0; }
/* on phones the song card sits bottom left, so the radio moves to the right */
.sc-bignight.tall .radio { left: auto; right: 3%; translate: 0 0; width: 46vw; }
/* driving through a tunnel: sodium lamps rush overhead */
.sc-bignight .tunnel { position: absolute; inset: 0; z-index: 4; pointer-events: none; background: radial-gradient(ellipse at 50% 55%, rgba(255,150,60,.1), rgba(10,5,0,.75) 75%); }
.sc-bignight .tunnel i { position: absolute; left: 50%; top: 32%; width: 2vmin; height: .6vmin; border-radius: 99px; background: #ffb347; box-shadow: 0 0 2vmin 1vmin rgba(255,170,70,.6); animation: kk-bn-lamp .55s cubic-bezier(.5,0,1,.6) infinite; }
@keyframes kk-bn-lamp { from { transform: translate(-50%, 0) scale(.3); opacity: 0; } 30% { opacity: 1; } to { transform: translate(var(--tx), -46vh) scale(5); opacity: 0; } }
/* the toll plaza: canopy sign, lane lights and the barrier arm going up */
.sc-bignight .toll { position: absolute; inset: 0; z-index: 4; pointer-events: none; }
.sc-bignight .toll .canopy { position: absolute; left: 6%; right: 6%; top: 8%; height: 13%; background: linear-gradient(#1c2a3a, #0e1620); box-shadow: 0 1vmin 2vmin rgba(0,0,0,.6); display: flex; justify-content: space-around; align-items: center;
  font: 700 clamp(12px, 3vmin, 30px) / 1 'Barlow Condensed', 'Inter Tight', sans-serif; letter-spacing: .12em; color: #ffe27a; }
.sc-bignight .toll .canopy span:nth-child(2n) { color: #5cff8a; }
.sc-bignight .toll .booth { position: absolute; left: 4%; bottom: 14%; width: 16%; height: 34%; background: linear-gradient(90deg, #2c3a44, #46525c); box-shadow: inset 0 0 0 .6vmin #1a2228; }
.sc-bignight .toll .booth::after { content: ''; position: absolute; inset: 14% 12% 46%; background: rgba(255,230,170,.6); }
.sc-bignight .toll .disp { position: absolute; left: 22%; bottom: 40%; padding: .3em .6em; background: #050505; color: #ff9b3a; font: 400 clamp(14px, 3.4vmin, 32px) / 1 'VT323', monospace; letter-spacing: .1em; box-shadow: 0 0 0 .4vmin #222; text-shadow: 0 0 .3em #ff8a20; }
.sc-bignight .toll .arm { position: absolute; left: 20%; bottom: 30%; width: 48%; height: 1.4vmin; transform-origin: 0 50%; background: repeating-linear-gradient(90deg, #e33 0 8%, #fff 8% 16%); border-radius: 99px; box-shadow: 0 .4vmin .8vmin rgba(0,0,0,.5); }
/* the ticket at the gate */
.sc-bignight .ticket { position: absolute; left: 4%; top: 6%; z-index: 7; width: min(28vw, 42vh); aspect-ratio: 2.5; display: grid; grid-template-columns: 1fr 28%; border-radius: 1vmin; overflow: hidden; background: #f4efe2;
  box-shadow: 0 1.4vmin 3vmin rgba(0,0,0,.6); font-size: calc(min(28vw, 42vh) * .045); color: #1b1a20; rotate: -3deg; pointer-events: none; }
.sc-bignight.tall .ticket { width: 64vw; font-size: 2.9vw; left: 4%; top: 4%; }
.sc-bignight .ticket .main { padding: 6% 7%; display: flex; flex-direction: column; gap: .25em; background: linear-gradient(120deg, var(--acc2, #ff3b7a) 0 12%, transparent 12%), #f4efe2; }
.sc-bignight .ticket .main b { font: 400 2.1em / .95 'Bebas Neue', sans-serif; letter-spacing: .02em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-left: 10%; }
.sc-bignight .ticket .main small { font: 500 .8em / 1.2 'DM Mono', monospace; letter-spacing: .06em; padding-left: 10%; }
.sc-bignight .ticket .stub { position: relative; border-left: .25em dashed #b9b2a2; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .3em; font: 500 .75em / 1 'DM Mono', monospace; }
.sc-bignight .ticket .bars { width: 70%; height: 46%; background: repeating-linear-gradient(90deg, #111 0 2px, transparent 2px 4px, #111 4px 5px, transparent 5px 8px, #111 8px 11px, transparent 11px 12px); }
.sc-bignight .ticket .beam { position: absolute; left: 6%; right: 6%; top: 20%; height: .25em; background: #ff2b2b; box-shadow: 0 0 1em #ff2b2b; }
.sc-bignight .ticket .ok { position: absolute; inset: 0; display: grid; place-items: center; background: rgba(40,200,110,.92); color: #fff; font: 400 2em / 1 'Bebas Neue', sans-serif; letter-spacing: .08em; opacity: 0; }
.sc-bignight .grainy { position: absolute; inset: 0; z-index: 8; pointer-events: none; mix-blend-mode: multiply; opacity: .4; --c: #fff; }
.sc-bignight .pillar, .sc-bignight .mirror, .sc-bignight .dash > .kk-paper { filter: none; }
.sc-bignight .pillar.l { box-shadow: none; }
.sc-bignight .dash { background: none !important; filter: drop-shadow(0 -.5vmin .8vmin rgba(0,0,0,.6)); }
.sc-bignight .white { position: absolute; inset: 0; z-index: 6; pointer-events: none; background: radial-gradient(ellipse at 50% 30%, #fffdf2, rgba(255,240,210,.85) 40%, rgba(255,230,190,.4)); opacity: 0; }
`);

const STOPS = { city, road, arena };

export default function bignight(root, ctx) {
  root.classList.add('sc-bignight');
  const sizeUp = () => root.classList.toggle('tall', root.clientWidth < root.clientHeight);
  const ro = new ResizeObserver(sizeUp); ro.observe(root); sizeUp();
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
  // the car's inside is black card: torn pillars and dash with a soft cut-paper shadow
  for (const side of ['l', 'r']) { const pw = el('div', 'pillar ' + side, car); pw.classList.add('kk-paper'); pw.style.setProperty('--c', '#0b0a10'); }
  el('div', 'mirror kk-paper', car).style.setProperty('--c', '#1a1824');
  const dashEl = el('div', 'dash', car);
  const dashCard = el('div', 'kk-paper', dashEl); Object.assign(dashCard.style, { position: 'absolute', inset: '30% 0 0', clipPath: tornPath('t', 8, 2.5) }); dashCard.style.setProperty('--c', '#070709');
  const wiper = el('div', 'wiper', car);
  const nav = el('div', 'nav', car);
  useFonts('VT323', 'Barlow+Condensed:wght@700', 'Bebas+Neue');
  const radio = el('div', 'radio', car);
  const rst = el('div', 'st', radio);
  const rds = el('span', 'rds', el('div', '', radio));
  const FM = pick(['98.7 KOPI FM', '101.3 NITE', '94.1 THE CITY', '88.8 LATE']);
  rst.innerHTML = `<span>${FM}</span><span>ST ▮▮▮▯</span>`;
  const dim = el('div', 'dim', car); // darkens the road while the phone has the line (an overlay, not a filter on the whole stop)
  const mount = el('div', 'mount', car);
  el('div', 'scr', mount);
  const clock = el('div', 'clock', mount);
  el('i', 'clip', mount);
  let note = null, phoneLine = false, sinceText = 9, street = 'Main St';
  const PEOPLE = ['mei', 'jun 🚗', 'aunty lin', 'sis', 'the group 🎟️', 'unknown', 'him'];
  const white = el('div', 'white', root);
  const drops = [];
  let km = rand(3, 6), wipeIn = rand(4, 7), t = 0;

  let cur = null, since = 0, said = -1, paused = false;
  const running = new Set(); // camera moves and wipes in flight, so pause can hold them
  const track = (a) => { if (!a) return a; running.add(a); if (paused) a.pause(); a.finished.catch(() => {}).then(() => running.delete(a)); return a; };
  let leaving = [];
  // delays on the song clock, so pause holds them
  let timers = [];
  const later = (sec, fn) => timers.push({ at: sec, fn });

  function setNav(where) {
    if (where === 'arena') return;
    nav.innerHTML = '';
    el('i', '', nav);
    if (where === 'road') nav.append(`↱ Exit 4 · `, el('b', '', null, street), ` · ${km.toFixed(1)} km`);
    else nav.append(`on `, el('b', '', null, street), ` · Stadium ${km.toFixed(1)} km`);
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
        anim(n, [{ transform: 'scale(.72)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1000, easing: 'cubic-bezier(.2,.7,.2,1)' }),
        anim(o, [{ transform: 'scale(1)', opacity: 1 }, { transform: from === 'arena' ? 'translateY(22%) scale(.9)' : 'scale(2.3)', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.5,0,.8,.4)' }),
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
      anim(o, [{ transform: 'none' }, { transform: 'translateX(30%) rotate(3deg) scale(1.5)', opacity: 0 }], { duration: 1000, easing: ease }),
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

  // the sat-nav names the road after the line; the radio scrolls it
  function onRoad(line) {
    if (!line || line.isGap) return;
    const ws = line.text.replace(/[^\w' ]/g, '').split(/\s+/).filter((w) => w.length >= 4);
    if (ws.length) {
      const w = ws.sort((a, b) => b.length - a.length)[0];
      street = w[0].toUpperCase() + w.slice(1).toLowerCase() + ' ' + pick(['St', 'Ave', 'Rd', 'Lane', 'Blvd', 'Way']);
    }
    rds.textContent = `♪ ${line.text.toUpperCase()}   ·   ${(ctx.track?.artists || '').toUpperCase()}`;
    rds.style.setProperty('--rd', clamp(line.text.length * 0.22, 6, 14) + 's');
    setNav(cur);
  }
  // now and then the line comes in as a text on the phone on the dash instead
  function text(line) {
    note?.remove(); note = null;
    sinceText++;
    const want = !line.isGap && !line.isChorus && cur !== 'arena' && sinceText >= 3 && line.words.length <= 12 && chance(0.33);
    mount.classList.toggle('lit', want);
    phoneLine = want;
    dim.classList.toggle('on', want);
    if (!want) return;
    sinceText = 0;
    const d = new Date();
    clock.textContent = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;
    note = el('div', 'note', mount);
    const sm = el('small', '', note); sm.append(pick(PEOPLE)); el('span', '', sm, 'now');
    const body = el('div', '', note);
    // phone padding 6% a side leaves 88%; the card is 88% of that with 5% padding a side, so the text gets ~69% of the phone; fit to a bit less
    const mw = mount.clientWidth * 0.66;
    const { size } = fitRows(line.text, { family: "'Inter Tight', sans-serif", weight: 400, maxWidth: mw, maxHeight: mount.clientHeight * 0.48, maxSize: mw * 0.17, lineHeight: 1.2 });
    note.style.setProperty('--pf', size + 'px');
    line.words.forEach((w, i) => { if (i) body.append(' '); el('span', 'lw' + (line.wordTimes?.length ? ' wait' : ''), body, w); });
    // visible by default, so a cancelled entrance never leaves the phone blank
    Object.assign(note.style, { opacity: 1, translate: '0 0' });
    track(anim(note, [{ opacity: 0, translate: '0 -40%' }, { opacity: 1, translate: '0 0' }], { duration: still ? 1 : 420, easing: 'cubic-bezier(.2,.8,.2,1)' }));
    if (!still) track(anim(mount, [{ transform: 'translateX(0)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(-2px)' }, { transform: 'translateX(0)' }], { duration: 300, iterations: 2 }));
  }
  function overlay(cls, ms, build) {
    const o = el('div', cls, root);
    build?.(o);
    const a = track(anim(o, [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: still ? 600 : ms, fill: 'forwards' }));
    a.finished.catch(() => {}).then(() => o.remove());
    return o;
  }
  function tunnel() {
    overlay('tunnel', 1900, (o) => { for (let i = 0; i < 6; i++) { const l = el('i', '', o); l.style.setProperty('--tx', `${(i % 2 ? 1 : -1) * rand(20, 46)}vw`); l.style.animationDelay = (i * 0.09).toFixed(2) + 's'; } });
  }
  function toll() {
    overlay('toll', 2200, (o) => {
      const c = el('div', 'canopy', o);
      ['TOLL', '✓', 'EXACT CHANGE', '✓', 'TAG ONLY'].forEach((x) => el('span', '', c, x));
      el('div', 'booth', o);
      const d = el('div', 'disp', o, '$2.40');
      const arm = el('div', 'arm', o);
      track(anim(arm, [{ rotate: '0deg' }, { rotate: '0deg', offset: 0.35 }, { rotate: '-78deg' }], { duration: 1100, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }));
      later(0.5, () => { d.textContent = 'THANK YOU'; });
    });
  }
  // at the gate: the ticket gets scanned, then the floodlights
  function ticket() {
    const tk = el('div', 'ticket', root);
    tk.style.setProperty('--acc2', pick(['#ff3b7a', '#3b8bff', '#ffb000', '#19c37d']));
    const m = el('div', 'main', tk);
    el('b', '', m, ctx.track?.name || 'Tonight');
    el('small', '', m, (ctx.track?.artists || 'Live').split(',')[0].toUpperCase());
    el('small', '', m, `GATE ${Math.ceil(rand(9))} · SEC ${100 + Math.ceil(rand(40))} · ROW ${pick('ABCDEFGH'.split(''))} · SEAT ${Math.ceil(rand(30))}`);
    const st = el('div', 'stub', tk);
    el('div', 'bars', st); el('span', '', st, 'ADMIT ONE');
    const beam = el('i', 'beam', tk);
    const ok = el('div', 'ok', tk, '✓ Enjoy the show');
    if (still) { ok.style.opacity = 1; }
    else {
      track(anim(tk, [{ transform: 'translateY(40%) rotate(6deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }));
      track(anim(beam, [{ top: '15%' }, { top: '80%' }, { top: '15%' }], { duration: 700, delay: 300 }));
      track(anim(ok, [{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 1000, fill: 'forwards' }));
    }
    const a = track(anim(tk, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-20%)' }], { duration: 400, delay: still ? 1500 : 1900, fill: 'forwards' }));
    a.finished.catch(() => {}).then(() => tk.remove());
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
    if (from && !still) {
      if (to === 'road' && from === 'city') (chance(0.5) ? tunnel : toll)();
      if (to === 'arena') later(0.35, () => cur === 'arena' && ticket());
    } else if (from && to === 'arena') ticket();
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
    later(0.42, () => { drops.length = Math.floor(drops.length * 0.15); });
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
      onRoad(line);
      const moved = to !== cur;
      if (moved) go(to, line, info);
      text(line);
      if (moved) return;
      since++;
      safe(stops[cur].inst, 'onLine', line, info);
    },
    onWord(w) { said = w.index; safe(stops[cur]?.inst, 'onWord', w); if (note) [...note.querySelectorAll('.lw')].forEach((s, i) => i <= w.index && s.classList.remove('wait')); },
    onBeat(b) { safe(stops[cur]?.inst, 'onBeat', b); },
    onTick(tk) {
      if (cur) safe(stops[cur].inst, 'onTick', tk);
      for (const o of leaving) if (o.id !== cur) safe(o.inst, 'onTick', tk);
      const dt = tk.dt;
      if (!dt) return;
      t += dt;
      if (timers.length) {
        const due = [];
        timers = timers.filter((x) => ((x.at -= dt) > 0 ? true : (due.push(x), false)));
        due.forEach((x) => safe(x, 'fn'));
      }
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
      root.classList.toggle('paused', !!p);
      running.forEach((a) => (p ? a.pause() : a.play()));
      all().forEach((s) => safe(s.inst, 'onPause', p));
    },
    onReset() { all().forEach((s) => safe(s.inst, 'onReset')); },
    destroy() {
      running.forEach((a) => a.cancel());
      all().forEach((s) => { safe(s.inst, 'destroy'); s.layer.remove(); });
      beads.destroy();
      ro.disconnect();
    },
  };
}
