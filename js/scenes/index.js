// Every scene, grouped into jukebox rows. Each id maps to ./<id>.js, whose
// default export is (root, ctx) => { onLine, onTick, onPause, onTrack, onReset, destroy, meta }.
// [id, name, blurb (unused)]

export const GROUPS = [
  { code: 'A', name: 'Things you know', scenes: [
    ['turntable', 'Hi-Fi', ''],
    ['home', 'At Home', ''],
    ['popups', "Back in ’99", ''],
  ] },
  { code: 'B', name: 'On screen', scenes: [
    ['ticker', 'Breaking News', ''],
    ['subway', 'Night Train', ''],
  ] },
  { code: 'M', name: 'All of it', scenes: [
    ['mashup', 'Mashup', ''],
  ] },
];

// Scenes that live inside others (At Home's rooms, Hi-Fi's group chat): not in
// the jukebox on their own, but Mashup cuts to them one at a time, and
// ?scene= still opens each one.
export const PARTS = ['typewriter', 'sticky', 'magnets', 'chat'];

// Every scene listed above is built.
export const READY = new Set([...GROUPS.flatMap((g) => g.scenes.map(([id]) => id)), ...PARTS]);

// numbered as the jukebox bar shows them: Mashup first, then every scene in order (01, 02, ...)
const ALL = GROUPS.flatMap((g) => g.scenes.map(([id, name, blurb]) => ({ id, name, blurb, group: g.name, ready: READY.has(id) })));
export const SCENES = [...ALL.filter((s) => s.id === 'mashup'), ...ALL.filter((s) => s.id !== 'mashup')]
  .map((s, i) => ({ ...s, code: String(i + 1).padStart(2, '0') }));
export const READY_SCENES = SCENES.filter((s) => s.ready);

export const sceneById = (id) => SCENES.find((s) => s.id === id);

const cache = new Map();
export async function loadScene(id) {
  if (!READY.has(id)) id = READY_SCENES[0].id;
  if (!cache.has(id)) cache.set(id, import(`./${id}.js`).then((m) => m.default));
  try {
    return await cache.get(id);
  } catch (e) {
    console.error(`Scene "${id}" failed to load`, e);
    cache.delete(id);
    if (id !== READY_SCENES[0].id) return loadScene(READY_SCENES[0].id);
    return (root) => { root.textContent = 'This scene didn’t load. Try another one from the jukebox.'; return {}; };
  }
}
