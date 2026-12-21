// Mashup: the whole jukebox in one song. Every scene gets one or two
// lines, then the next one takes over, and the next scene opens through the last one with an iris, a wipe or a push,
// so the words never stop. Choruses go to the big, loud scenes; verses to
// the close-up, handwritten ones.
import { el, css, anim, pick, clamp } from './lib.js';
import { loadScene, READY_SCENES, PARTS } from './index.js';

css('mashup', `
.sc-mashup { background: #0b0a09; }
.sc-mashup > .layer { position: absolute; inset: 0; overflow: hidden; }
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

const TRANSITIONS = [
  // iris: the next scene opens from the middle of the screen
  (n, o) => [anim(n, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)' }),
    anim(o, [{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(1.06)', filter: 'brightness(.5)' }], { duration: 750, easing: 'ease-in' })],
  // wipe: a hard diagonal edge sweeps across
  (n, o) => [anim(n, [{ clipPath: 'polygon(-30% 0, -30% 0, -60% 100%, -60% 100%)' }, { clipPath: 'polygon(-30% 0, 160% 0, 130% 100%, -60% 100%)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.25,1)' })],
  // push: the old scene slides off, the new one follows it in
  (n, o) => [anim(n, [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.25,1)' }),
    anim(o, [{ transform: 'translateX(0)' }, { transform: 'translateX(-35%)', filter: 'brightness(.4)' }], { duration: 700, easing: 'cubic-bezier(.65,0,.25,1)' })],
  // rise: the new scene lifts up from below like a curtain
  (n, o) => [anim(n, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)' }),
    anim(o, [{ transform: 'translateY(0)' }, { transform: 'translateY(-8%)', filter: 'brightness(.5)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)' })],
];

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
    if (hidden) layer.style.visibility = 'hidden';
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
      : pick(TRANSITIONS)(layer, old.layer);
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
      dead = true;
      for (const o of [cur, warm, ...leaving]) if (o) { safe(o.inst, 'destroy'); o.layer.remove(); }
    },
  };
}
