// At Home: the writing desk, the corkboard and the fridge as three rooms of one
// house, side by side. The camera pans between them on the beat: verses go to
// the desk or the board (they take turns each section), the chorus goes to the
// fridge door. The pan starts just ahead of the line, so the words land as the
// camera does.
import { el, css, clamp, cutPath } from './lib.js';
import { loadScene } from './index.js';

css('home', `
.sc-home { background: #1b140e; overflow: hidden; }
.sc-home > .track { position: absolute; inset: 0; will-change: transform; }
.sc-home .room { position: absolute; top: -1%; width: 102%; height: 102%; overflow: hidden; }
.sc-home .room.off { visibility: hidden; }
/* the door frame between two rooms: only seen as the camera passes it */
.sc-home .jamb { position: absolute; top: -2%; bottom: -2%; width: clamp(18px, 3.4vmin, 34px); translate: -50% 0; z-index: 5; pointer-events: none;
  background: linear-gradient(90deg, #4a2f1b, #7a5233 30%, #8c6140 55%, #5a3a22); clip-path: var(--cut); filter: drop-shadow(4px 0 0 rgba(0,0,0,.35)); }
.sc-home:not(.walking) .jamb { visibility: hidden; } /* half of it would sit on the edge of the room in shot */
.sc-home .jamb::after { content: ''; position: absolute; inset: 0 30%; background: rgba(0,0,0,.18); }
`);

const ORDER = ['typewriter', 'sticky', 'magnets']; // desk | corkboard | fridge, left to right

export default function home(root, ctx) {
  root.classList.add('sc-home');
  const track = el('div', 'track', root);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rooms = ORDER.map((id, i) => {
    const layer = el('div', 'room off', track);
    // each room runs a little past its neighbours' edges: no seam of page shows between rooms or at the end of the house
    layer.style.left = `calc(${i * 100}% - 1%)`;
    return { id, i, layer, inst: null };
  });
  [1, 2].forEach((i) => { const j = el('div', 'jamb', track); j.style.left = i * 100 + '%'; j.style.setProperty('--cut', cutPath(0.6)); });

  let dead = false, paused = false, active = 0, panning = null, latest = null, said = -1;
  let early = null; // the next line, already handed to the room the camera is panning to
  const safe = (inst, fn, ...a) => { try { return inst?.[fn]?.(...a); } catch (e) { console.error('[home]', e); } };

  // every room is built once, up front, and keeps what was last written in it
  const built = Promise.all(rooms.map(async (r) => {
    const factory = await loadScene(r.id);
    if (dead) return;
    try { r.inst = factory(r.layer, Object.create(ctx)) || {}; } catch (e) { console.error('[home]', r.id, e); r.inst = {}; }
    if (ctx.track) safe(r.inst, 'onTrack', ctx.track);
    safe(r.inst, 'onColors', ctx);
    if (paused) safe(r.inst, 'onPause', true);
  }));
  rooms[0].layer.classList.remove('off');

  // which room each line plays in, decided once per line, in order
  let gapT = 0;
  const plan = new Map();
  let verseRoom = 0, chorusRoom = 2, run = 0, lastWasChorus = null;
  function roomFor(line) {
    if (!line) return active;
    if (plan.has(line.index)) return plan.get(line.index);
    let k;
    if (line.isGap) k = plan.get(line.index - 1) ?? active;
    else if (line.isChorus) {
      // the chorus opens at the fridge, but a long chorus walks off to another room and back, never one shot for the whole chorus
      if (!lastWasChorus) { chorusRoom = 2; run = 0; }
      else if (run >= (chorusRoom === 2 ? 3 : 2)) { chorusRoom = chorusRoom === 2 ? (verseRoom === 0 ? 1 : 0) : 2; run = 0; }
      run++; lastWasChorus = true; k = chorusRoom;
    }
    else {
      // a new verse goes to the other verse room; a long one moves across halfway
      if (lastWasChorus) { verseRoom = verseRoom === 0 ? 1 : 0; run = 0; }
      if (run >= 2) { verseRoom = verseRoom === 0 ? 1 : 0; run = 0; } // two lines, then across the hall: the house is seen, not one room
      run++; lastWasChorus = false;
      k = verseRoom;
    }
    plan.set(line.index, k);
    return k;
  }

  const setOff = () => { root.classList.toggle('walking', !!panning); rooms.forEach((r) => r.layer.classList.toggle('off', r.i !== active && !(panning && panning.through.includes(r.i)))); };
  function panTo(k, ms) {
    if (k === active) return;
    const from = active;
    active = k;
    document.body.dataset.meta = rooms[k].inst?.meta || 'light';
    panning?.a?.cancel();
    const toX = `translateX(${-k * 100}%)`;
    if (reduce) { track.style.transform = toX; panning = null; setOff(); return; }
    // walking through the house: the camera pans along, every room on the way stays lit
    const lo = Math.min(from, k), hi = Math.max(from, k);
    panning = { through: Array.from({ length: hi - lo + 1 }, (_, i) => lo + i) };
    setOff();
    // walking, not sliding: the camera leans in as it crosses the hall and eases into the next room. It never steps back:
    // a pulled-back camera showed the empty dark above and below the rooms
    const mid = (from + k) / 2;
    track.style.transformOrigin = `${((mid + 0.5) * root.clientWidth).toFixed(0)}px 50%`;
    const a = track.animate([
      { transform: `translateX(${-from * 100}%) scale(1)`, easing: 'cubic-bezier(.5,0,.6,1)' },
      { transform: `translateX(${-mid * 100}%) scale(${Math.abs(k - from) > 1 ? 1.1 : 1.06})`, offset: 0.5, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: `${toX} scale(1)` }], { duration: ms * 1.1 });
    track.style.transform = toX;
    panning.a = a;
    a.finished.then(() => { if (panning?.a === a) { panning = null; setOff(); } }, () => {});
  }
  const panMs = (k) => clamp((ctx.beat?.period || 500) * 2, 650, 1100) * (Math.abs(k - active) > 1 ? 1.35 : 1);

  return {
    lead: 800, // ms early to get each line: the camera pans to the next room first
    meta: 'light',
    onTrack(t) { plan.clear(); rooms.forEach((r) => safe(r.inst, 'onTrack', t)); },
    onColors(c) { rooms.forEach((r) => safe(r.inst, 'onColors', c)); },
    async onLine(line, info) {
      latest = line; said = -1;
      const k = roomFor(line);
      // the pan normally started ahead of the line; if not (a seek, a short gap), cut across quickly
      if (k !== active) panTo(k, info?.jump ? 1 : 520);
      if (early === line && k === active) { early = null; return; } // it set the line up during the pan
      early = null;
      await built;
      if (dead || latest !== line) return;
      safe(rooms[k].inst, 'onLine', line, info);
      for (let i = 0; i <= said; i++) safe(rooms[k].inst, 'onWord', { line, index: i, word: line.words?.[i] });
      // a long instrumental break: stroll to the next room halfway through, so the house is seen and nothing sits still
      clearTimeout(gapT);
      if (line.isGap && line.duration > 8000) gapT = setTimeout(() => { if (!dead && latest === line && !paused) panTo((active + 1) % rooms.length, 1600); }, Math.min(6000, line.duration * 0.45));
    },
    onWord(w) { said = w.index; safe(rooms[active].inst, 'onWord', w); },
    onBeat(b) { safe(rooms[active].inst, 'onBeat', b); },
    onTick(t) {
      // a room setting up a line that hasn't started yet sees that line, nothing sung
      safe(rooms[active].inst, 'onTick', early ? { ...t, line: early, p: 0, word: -1, wordP: 0 } : t);
      if (panning) for (const i of panning.through) if (i !== active) safe(rooms[i].inst, 'onTick', t);
      // start the pan so it lands on the next line's first word
      const next = latest?.nextLine;
      if (t.playing && next && !panning) {
        const k = roomFor(next);
        const ms = panMs(k);
        const left = next.time - t.pos;
        // never before this line's last word is sung: the camera doesn't leave words behind it
        const done = said >= (latest.words?.length || 1) - 1 || latest.isGap;
        if (k !== active && done && left <= ms + 40 && left > 0) {
          panTo(k, clamp(left, 380, ms));
          // the room gets its line as the camera sets off: the fridge opens, the page rolls in, and
          // the words wait faint, so the room is ready when the camera lands and they're sung
          if (rooms[k].inst) { early = next; said = -1; safe(rooms[k].inst, 'onLine', next, { jump: false }); }
        }
      }
    },
    onPause(p) { paused = p; rooms.forEach((r) => safe(r.inst, 'onPause', p)); },
    onReset() { plan.clear(); verseRoom = 0; run = 0; lastWasChorus = null; rooms.forEach((r) => safe(r.inst, 'onReset')); },
    destroy() { dead = true; clearTimeout(gapT); panning?.a?.cancel(); rooms.forEach((r) => safe(r.inst, 'destroy')); },
  };
}
