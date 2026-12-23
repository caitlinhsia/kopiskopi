// Mashup: the whole jukebox in one song. Every scene gets one or two
// lines, then the next one takes over, and the next scene opens through the last one with an iris, a wipe or a push,
// so the words never stop. Choruses go to the big, loud scenes; verses to
// the close-up, handwritten ones.
import { el, css, anim, pick, clamp } from './lib.js';
import { loadScene, READY_SCENES, PARTS } from './index.js';

css('mashup', `
.sc-mashup { background: #0b0a09; }
.sc-mashup > .layer { position: absolute; inset: 0; overflow: hidden; }
.sc-mashup > .leak { position: absolute; inset: -20%; z-index: 9; pointer-events: none; opacity: 0; mix-blend-mode: screen; background: radial-gradient(40% 60% at 40% 50%, rgba(255,190,120,.95), rgba(255,120,60,.55) 40%, transparent 70%), radial-gradient(30% 50% at 70% 40%, rgba(255,240,210,.8), transparent 70%); }
`);

// loud, wide scenes that suit a chorus
const BIG = new Set(['subway', 'turntable', 'ticker', 'magnets']);
const AHEAD = 2; // scenes of each kind loaded ahead, so a switch every line or two never waits
// lines each scene gets before the next one takes over: two, a phrase, as a rule; a quick run of short lines
// gets three, and now and then a chorus line gets one on its own for a jolt
const stayFor = (l) => {
  if (l?.isChorus && Math.random() < 0.3) return 1;
  if (l && (l.duration || 3000) < 1800) return 3;
  return 2;
};
// scenes whose first line is a set-up shot (the departure board, the title on the board) always get two
const TWO = new Set(['subway', 'chat']);

// camera moves, not slide-show effects: the old scene and the new one are two shots of one take
const EASE = 'cubic-bezier(.6,0,.2,1)';
const TRANSITIONS = [
  // dolly through: the camera pushes on into the old scene and comes out in the new one
  (n, o) => [anim(o, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.22)', opacity: 0 }], { duration: 720, easing: 'cubic-bezier(.5,0,.75,0)' }),
    anim(n, [{ transform: 'scale(.9)', opacity: 0 }, { opacity: 0, offset: 0.3 }, { transform: 'scale(1)', opacity: 1 }], { duration: 720, easing: EASE })],
  // whip: a fast pan, the new shot catching the end of the move
  (n, o) => { const d = Math.random() < 0.5 ? 1 : -1;
    return [anim(o, [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${-18 * d}%)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.7,0,.9,.4)' }),
      anim(n, [{ transform: `translateX(${18 * d}%)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.1,.6,.3,1)' })]; },
  // pull back: the new scene was behind the old one all along
  (n, o) => [anim(o, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.94)', opacity: 0 }], { duration: 640, easing: EASE }),
    anim(n, [{ transform: 'scale(1.08)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 640, easing: EASE })],
  // iris: the new scene opens out of the word just sung, as if the camera went through it
  (n, o) => { const [x, y] = wordAt(o);
    return [anim(n, [{ clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(150% at ${x}% ${y}%)` }], { duration: 760, easing: 'cubic-bezier(.7,0,.25,1)' }),
      anim(o, [{ transform: 'scale(1)', transformOrigin: `${x}% ${y}%` }, { transform: 'scale(1.3)', transformOrigin: `${x}% ${y}%` }], { duration: 760, easing: 'cubic-bezier(.6,0,.4,1)' })]; },
  // match zoom: the camera dives into the old line and comes up out of the new one
  (n, o) => { const [x, y] = wordAt(o), [x2, y2] = wordAt(n);
    return [anim(o, [{ transform: 'scale(1)', opacity: 1, transformOrigin: `${x}% ${y}%` }, { transform: 'scale(3)', opacity: 0, transformOrigin: `${x}% ${y}%` }], { duration: 640, easing: 'cubic-bezier(.7,0,1,.6)' }),
      anim(n, [{ transform: 'scale(.35)', opacity: 0, transformOrigin: `${x2}% ${y2}%` }, { opacity: 1, offset: 0.4 }, { transform: 'scale(1)', opacity: 1, transformOrigin: `${x2}% ${y2}%` }], { duration: 760, easing: 'cubic-bezier(.15,.7,.2,1)' })]; },
  // swipe up: like flicking to the next video on a phone, the old one carried off the top
  (n, o) => [anim(o, [{ transform: 'translateY(0) scale(1)', filter: 'brightness(1)' }, { transform: 'translateY(-30%) scale(.92)', filter: 'brightness(.4)' }], { duration: 600, easing: 'cubic-bezier(.65,0,.25,1)' }),
    anim(n, [{ transform: 'translateY(100%)', borderRadius: '28px' }, { transform: 'translateY(0)', borderRadius: '0' }], { duration: 600, easing: 'cubic-bezier(.65,0,.25,1)' })],
  // flash: a warm light leak burns across on the beat and the new scene is there when it clears
  (n, o, root) => { const f = el('div', 'leak', root); setTimeout(() => f.remove(), 900);
    return [anim(f, [{ opacity: 0, transform: 'translateX(-30%)' }, { opacity: 1, offset: 0.35 }, { opacity: 0, transform: 'translateX(30%)' }], { duration: 820, easing: 'ease-out' }),
      anim(o, [{ opacity: 1 }, { opacity: 1, offset: 0.3 }, { opacity: 0, offset: 0.45 }, { opacity: 0 }], { duration: 820, easing: 'linear' }),
      anim(n, [{ opacity: 0 }, { opacity: 0, offset: 0.32 }, { opacity: 1, offset: 0.48 }, { opacity: 1 }], { duration: 820, easing: 'linear' })]; },
];
// where the word just sung sits in a layer, in % of the screen (the middle if there's none)
function wordAt(layer) {
  const r = layer.getBoundingClientRect();
  const w = [...layer.querySelectorAll('.kk-lyric .lw:not(.wait)')].pop() || layer.querySelector('.kk-lyric');
  if (!w || !r.width) return [50, 50];
  const b = w.getBoundingClientRect();
  if (!b.width) return [50, 50];
  return [clamp(((b.left + b.width / 2 - r.left) / r.width) * 100, 5, 95), clamp(((b.top + b.height / 2 - r.top) / r.height) * 100, 5, 95)];
}

export default function mashup(root, ctx) {
  root.classList.add('sc-mashup');
  // At Home's rooms come in one at a time (the whole house at once is too heavy for a cut every line or two)
  // the group chat is left out: it plays inside Hi-Fi's phone, and on its own it's a small phone on a big desk
  const pool = [...READY_SCENES.map((s) => s.id).filter((id) => id !== 'mashup' && id !== 'home'), ...PARTS.filter((id) => id !== 'chat')];
  const used = new Set();
  let cur = null;      // { id, inst, layer }
  let leaving = [];    // scenes still playing out their exit
  let since = 0;       // lines shown in the current scene
  let stay = 2;        // how many lines this scene gets (see stayFor)
  let lastChorus = null;
  const ready = { big: [], small: [] }; // preloaded factories, queued per kind
  let dead = false;
  let said = -1;        // words of the current line already sung
  let latest = null;    // the line playing now (it can move on while a scene loads)
  let paused = false;
  let lastT = -1;       // the transition used last, never twice running
  const recent = [];    // the last few scenes shown
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const safe = (inst, fn, ...a) => { try { return inst?.[fn]?.(...a); } catch (e) { console.error('[mashup]', e); } };

  function choose(big) {
    const queued = new Set([...ready.big, ...ready.small].map((x) => x.id));
    let opts = pool.filter((id) => BIG.has(id) === big && !used.has(id) && id !== cur?.id && !queued.has(id));
    if (!opts.length) {
      // a new round: start it with scenes that weren't on in the last few switches
      pool.forEach((id) => BIG.has(id) === big && used.delete(id));
      opts = pool.filter((id) => BIG.has(id) === big && id !== cur?.id && !queued.has(id));
      const fresh = opts.filter((id) => !recent.includes(id));
      if (fresh.length) opts = fresh;
    }
    if (!opts.length) opts = pool.filter((id) => BIG.has(id) === big);
    const id = pick(opts);
    used.add(id);
    return id;
  }
  // load the next scenes of each kind ahead of time, so the switch is instant
  function preload(kind) {
    while (ready[kind].length < AHEAD) {
      const id = choose(kind === 'big');
      const slot = { id, v: undefined };
      slot.p = loadScene(id).then((factory) => (slot.v = { id, factory }), (e) => { console.error('[mashup]', id, e); return (slot.v = null); });
      ready[kind].push(slot);
    }
  }
  preload('big'); preload('small');

  // a scene leaves: destroyed and removed, once
  function drop(o) {
    if (!o || o.gone) return;
    o.gone = true;
    leaving = leaving.filter((x) => x !== o);
    if (warm === o) warm = null;
    safe(o.inst, 'destroy');
    o.layer.remove();
  }

  // builds a scene in a new layer and hands it its first line
  function mount({ id, factory }, line, hidden) {
    const layer = el('div', 'layer', root);
    // hidden two ways: a scene can set visibility: visible on its own parts, which shows through a hidden
    // parent and flashes a frame of the next scene early; opacity can't be overridden from inside
    if (hidden) { layer.style.visibility = 'hidden'; layer.style.opacity = '0'; }
    let inst;
    // scenes see ctx.mashup, so their first line can open on something big and readable
    const sctx = Object.create(ctx, { mashup: { value: true } });
    try { inst = factory(layer, sctx) || {}; } catch (e) { console.error('[mashup]', e); inst = {}; }
    if (ctx.track) safe(inst, 'onTrack', ctx.track);
    safe(inst, 'onColors', ctx);
    if (paused) safe(inst, 'onPause', true);
    if (line) safe(inst, 'onLine', line, { jump: false });
    return { id, inst, layer, line };
  }

  // the new scene takes over from the old one with a transition
  function reveal(next) {
    const { layer, inst } = next;
    layer.style.visibility = '';
    layer.style.opacity = '';
    document.body.dataset.meta = inst.meta || 'light';
    recent.unshift(next.id); recent.length = Math.min(recent.length, 4);
    const old = cur;
    cur = next;
    since = 0;
    stay = TWO.has(next.id) ? Math.max(2, stayFor(next.line)) : stayFor(next.line);
    if (!old) return;
    // quick switches: never more than one old scene still playing out underneath
    leaving.slice().forEach(drop);
    leaving.push(old);
    const anims = reduce
      ? [anim(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'linear' })]
      : (() => { let k = Math.floor(Math.random() * TRANSITIONS.length); if (k === lastT) k = (k + 1) % TRANSITIONS.length; lastT = k; return TRANSITIONS[k](layer, old.layer, root); })();
    Promise.all(anims.map((a) => a.finished)).catch(() => {}).then(() => {
      drop(old);
      // the new scene is fully in: let go of its clip/transform so it composites normally
      for (const a of anims) if (a.effect?.target === layer) a.cancel();
    });
  }

  // the next queued scene of a kind (never the one on screen now)
  function take(kind, loadedOnly) {
    const q = ready[kind];
    let i = q.findIndex((x) => x.id !== cur?.id && (!loadedOnly || x.v));
    if (i < 0) { if (loadedOnly) return null; i = 0; }
    return q.splice(i, 1)[0];
  }

  async function switchTo(kind) {
    const next = await take(kind).p;
    preload(kind);
    if (dead || !next) return; // failed to load: the current scene keeps the line
    const line = latest;
    const sc = mount(next, line, false);
    // words sung while the scene was loading
    if (line) for (let i = 0; i <= said; i++) safe(sc.inst, 'onWord', { line, index: i, word: line.words[i] });
    reveal(sc);
  }

  // scenes take a moment to set up (a camera move, a train pulling in), so
  // the next one starts just before its line, hidden, and is shown on the line
  const LEAD = 2600;
  let warm = null;
  function warmUp(t) {
    if (warm || pending || !cur || dead || t.line !== latest || !latest?.nextLine) return;
    if (since + 1 < stay) return;
    const left = latest.time + latest.duration - t.pos;
    if (left > LEAD || left < 200 || t.pos - latest.time < 250) return;
    const line = latest.nextLine;
    const kind = line.isChorus ? 'big' : 'small';
    const slot = take(kind, true);
    if (!slot) return; // not loaded yet: the switch will wait for it instead
    preload(kind);
    warm = mount(slot.v, line, true);
  }
  const warmTick = (t) => ({ ...t, line: warm.line, p: 0, word: -1, wordP: 0 });

  let pending = null; // the scene for the very first line is still loading
  let gapT = 0;
  return {
    lead: 1300, // ms early to get each line: the next scene opens through the last one first
    meta: 'light',
    onTrack(t) { drop(warm); safe(cur?.inst, 'onTrack', t); },
    onColors(c) { safe(cur?.inst, 'onColors', c); },
    onLine(line, info) {
      said = -1;
      latest = line;
      const chorus = !!line.isChorus;
      // every scene gets one or two lines, then the next one takes over;
      const seam = !cur || since + 1 >= stay;
      lastChorus = line.isGap ? lastChorus : chorus;
      if (warm && (warm.line !== line || !seam)) drop(warm); // seeked away from it
      if (seam && warm) { const w = warm; warm = null; reveal(w); return; }
      if (seam && !pending) {
        pending = switchTo(chorus ? 'big' : 'small').finally(() => { pending = null; });
        return;
      }
      if (pending && !cur) return; // the first scene will pick this line up when it lands
      since++;
      safe(cur?.inst, 'onLine', line, info);
      // a long instrumental break doesn't sit on one scene: halfway through, cut to the next one, which waits for the voice
      if (line.isGap && line.duration > 8000) {
        clearTimeout(gapT);
        gapT = setTimeout(() => {
          if (dead || paused || latest !== line || pending || warm) return;
          pending = switchTo('small').finally(() => { pending = null; since = 0; });
        }, Math.min(7000, line.duration * 0.45));
      }
    },
    onWord(w) { said = w.index; if (!pending) safe(cur?.inst, 'onWord', w); },
    onBeat(b) { safe(cur?.inst, 'onBeat', b); },
    onTick(t) {
      safe(cur?.inst, 'onTick', t);
      for (const o of leaving) safe(o.inst, 'onTick', t);
      if (warm) safe(warm.inst, 'onTick', warmTick(t));
      else if (t.playing) warmUp(t);
    },
    onPause(p) { paused = p; safe(cur?.inst, 'onPause', p); for (const o of leaving) safe(o.inst, 'onPause', p); if (warm) safe(warm.inst, 'onPause', p); },
    onReset() { drop(warm); safe(cur?.inst, 'onReset'); },
    destroy() {
      dead = true; clearTimeout(gapT);
      for (const o of [cur, warm, ...leaving]) if (o) { safe(o.inst, 'destroy'); o.layer.remove(); }
    },
  };
}
