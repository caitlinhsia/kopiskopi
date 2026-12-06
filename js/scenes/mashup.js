// Mashup: the whole jukebox in one song. Each section of the song gets a
// different scene. It changes at the natural seams (into and out of the
// chorus, at an instrumental gap, or every few lines in a long verse), and
// the next scene opens through the last one with an iris, a wipe or a push,
// so the words never stop. Choruses go to the big, loud scenes; verses to
// the close-up, handwritten ones.
import { el, css, anim, pick, clamp } from './lib.js';
import { loadScene, READY_SCENES } from './index.js';

css('mashup', `
.sc-mashup { background: #0b0a09; }
.sc-mashup > .layer { position: absolute; inset: 0; overflow: hidden; }
`);

// loud, wide scenes that suit a chorus
const BIG = new Set(['poster', 'neonsign', 'stadium', 'fireworks', 'splitflap', 'karaokebar', 'shatter', 'speaker', 'billboard', 'drones', 'equalizer', 'graffiti', 'subway', 'crt', 'skywriting', 'filmcards', 'turntable']);
const MAX_LINES = 5; // longest stretch before a verse changes scene anyway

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
  const pool = READY_SCENES.map((s) => s.id).filter((id) => id !== 'mashup');
  const used = new Set();
  let cur = null;      // { id, inst, layer }
  let leaving = [];    // scenes still playing out their exit
  let since = 0;       // lines shown in the current scene
  let lastChorus = null;
  let ready = new Map(); // preloaded factories, keyed by 'big' / 'small'
  let dead = false;
  let said = -1;        // words of the current line already sung

  const safe = (inst, fn, ...a) => { try { return inst?.[fn]?.(...a); } catch (e) { console.error('[mashup]', e); } };

  function choose(big) {
    let opts = pool.filter((id) => BIG.has(id) === big && !used.has(id) && id !== cur?.id);
    if (!opts.length) { pool.forEach((id) => BIG.has(id) === big && used.delete(id)); opts = pool.filter((id) => BIG.has(id) === big && id !== cur?.id); }
    const id = pick(opts);
    used.add(id);
    return id;
  }
  // load the next scene of each kind ahead of time, so the switch is instant
  function preload(kind) {
    const id = choose(kind === 'big');
    const p = loadScene(id).then((factory) => ({ id, factory }));
    ready.set(kind, p);
    return p;
  }
  preload('big'); preload('small');

  async function switchTo(kind, line) {
    const { id, factory } = await ready.get(kind);
    preload(kind);
    if (dead) return;
    const layer = el('div', 'layer', root);
    let inst;
    try { inst = factory(layer, ctx) || {}; } catch (e) { console.error('[mashup]', e); inst = {}; }
    document.body.dataset.meta = inst.meta || 'light';
    if (ctx.track) safe(inst, 'onTrack', ctx.track);
    safe(inst, 'onColors', ctx);
    if (line) {
      safe(inst, 'onLine', line, { jump: false });
      // words sung while the scene was loading
      for (let i = 0; i <= said; i++) safe(inst, 'onWord', { line, index: i, word: line.words[i] });
    }
    const old = cur;
    cur = { id, inst, layer };
    since = 0;
    if (old) {
      leaving.push(old);
      const anims = pick(TRANSITIONS)(layer, old.layer);
      Promise.all(anims.map((a) => a.finished)).catch(() => {}).then(() => {
        leaving = leaving.filter((o) => o !== old);
        safe(old.inst, 'destroy');
        old.layer.remove();
      });
    }
  }

  let pending = null; // the scene for the very first line is still loading
  return {
    meta: 'light',
    onTrack(t) { safe(cur?.inst, 'onTrack', t); },
    onColors(c) { safe(cur?.inst, 'onColors', c); },
    onLine(line, info) {
      said = -1;
      const chorus = !!line.isChorus;
      // the seams: the song moves into or out of the chorus, an
      // instrumental break, or a verse that's run long
      const turn = lastChorus !== null && chorus !== lastChorus && !line.isGap;
      // a stretch that's run long only changes if the section isn't about to turn anyway
      const nextTurns = line.nextLine && !line.nextLine.isGap && !!line.nextLine.isChorus !== chorus;
      const long = since >= (chorus ? MAX_LINES + 3 : MAX_LINES) && !nextTurns && !line.isGap;
      const seam = !cur || turn || (line.isGap && since > 1) || long;
      lastChorus = line.isGap ? lastChorus : chorus;
      if (seam && !pending) {
        pending = switchTo(chorus ? 'big' : 'small', line).finally(() => { pending = null; });
        return;
      }
      since++;
      safe(cur?.inst, 'onLine', line, info);
    },
    onWord(w) { said = w.index; if (!pending) safe(cur?.inst, 'onWord', w); },
    onBeat(b) { safe(cur?.inst, 'onBeat', b); },
    onTick(t) {
      safe(cur?.inst, 'onTick', t);
      for (const o of leaving) safe(o.inst, 'onTick', t);
    },
    onPause(p) { safe(cur?.inst, 'onPause', p); },
    onReset() { safe(cur?.inst, 'onReset'); },
    destroy() {
      dead = true;
      for (const o of [cur, ...leaving]) if (o) { safe(o.inst, 'destroy'); o.layer.remove(); }
    },
  };
}
