// Every scene, grouped into jukebox rows. Each id maps to ./<id>.js, whose
// default export is (root, ctx) => { onLine, onTick, onPause, onTrack, onReset, destroy, meta }.
// [id, name, blurb (unused)]

export const GROUPS = [
  { code: 'A', name: 'Things you know', scenes: [
    ['chat', 'Group Chat', ''],
    ['turntable', 'Hi-Fi', ''],
    ['cassette', 'Walkman', ''],
    ['typewriter', 'Typewriter', ''],
    ['sticky', 'Corkboard', ''],
    ['diary', 'Diary', ''],
    ['t9', 'Brick Phone', ''],
    ['popups', 'Old Desktop', ''],
  ] },
  { code: 'B', name: 'Smash & make a mess', scenes: [
    ['graffiti', 'Back Alley', ''],
    ['magnets', 'Fridge Magnets', ''],
    ['chalkboard', 'Chalkboard', ''],
    ['burn', 'Burning Paper', ''],
  ] },
  { code: 'C', name: 'Lights, camera', scenes: [
    ['poster', 'Poster', ''],
    ['filmcards', 'Silent Film', ''],
    ['subway', 'Night Train', ''],
    ['ticker', 'Breaking News', ''],
  ] },
  { code: 'D', name: 'Out there', scenes: [
    ['stars', 'Winter Sky', ''],
    ['rain', 'Rainy Window', ''],
    ['bottle', 'Message in a Bottle', ''],
    ['plane', 'Paper Planes', ''],
  ] },
  { code: 'E', name: 'Big nights', scenes: [
    ['neonsign', 'Neon City', ''],
    ['stadium', 'Stadium Night', ''],
    ['nightdrive', 'Night Drive', ''],
  ] },
  { code: 'F', name: 'All of it', scenes: [
    ['mashup', 'Mashup', ''],
  ] },
];

// Every scene listed above is built.
export const READY = new Set(GROUPS.flatMap((g) => g.scenes.map(([id]) => id)));

export const SCENES = GROUPS.flatMap((g) =>
  g.scenes.map(([id, name, blurb], i) => ({ id, name, blurb, code: `${g.code}${i + 1}`, group: g.name, ready: READY.has(id) })));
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
