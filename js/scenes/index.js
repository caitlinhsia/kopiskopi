// Every scene, grouped into jukebox rows. Each id maps to ./<id>.js, whose
// default export is (root, ctx) => { onLine, onTick, onPause, onTrack, onReset, destroy, meta }.

export const GROUPS = [
  { code: 'A', name: 'Things you know', scenes: [
    ['chat', 'Group Chat'], ['turntable', 'Record Player'], ['cassette', 'Walkman'], ['voicemail', 'Answering Machine'],
    ['typewriter', 'Typewriter'], ['receipt', 'Receipt Printer'], ['sticky', 'Sticky Notes'], ['polaroid', 'Polaroids'],
  ] },
  { code: 'B', name: 'Smash & make a mess', scenes: [
    ['shatter', 'Glass Shatter'], ['graffiti', 'Graffiti Wall'], ['ransom', 'Ransom Note'], ['magnets', 'Fridge Magnets'],
    ['chalkboard', 'Chalkboard'], ['burn', 'Burning Paper'], ['stamps', 'Rubber Stamps'], ['dominoes', 'Dominoes'],
  ] },
  { code: 'C', name: 'Lights, camera', scenes: [
    ['filmcards', 'Silent Film'], ['splitflap', 'Departure Board'], ['neonsign', 'Neon Sign'], ['subway', 'Night Train'],
    ['crt', 'Late-Night TV'], ['ticker', 'Breaking News'], ['billboard', 'City Billboards'], ['karaokebar', 'Karaoke Bar'],
  ] },
  { code: 'D', name: 'Dreamy', scenes: [
    ['steam', 'Kopi Steam'], ['stars', 'Constellations'], ['rain', 'Rainy Window'], ['scrapbook', 'Mixtape Scrapbook'],
    ['ink', 'Ink in Water'], ['sand', 'Beach Writing'], ['bottle', 'Message in a Bottle'], ['skywriting', 'Skywriting'],
  ] },
  { code: 'E', name: 'Around the house', scenes: [
    ['fortune', 'Fortune Cookie'], ['latte', 'Latte Art'], ['mirror', 'Foggy Mirror'], ['labelmaker', 'Label Maker'],
    ['tickets', 'Order Up'], ['embroidery', 'Embroidery'], ['ice', 'Frozen'], ['plane', 'Paper Planes'],
  ] },
  { code: 'F', name: 'Old tech', scenes: [
    ['t9', 'Brick Phone'], ['popups', 'System Error'], ['pager', 'Pager'], ['blocks', 'Falling Blocks'],
    ['search', 'Search Bar'], ['equalizer', 'Equalizer'], ['speaker', 'Subwoofer'], ['waveform', 'Waveform'],
  ] },
  { code: 'G', name: 'Big nights', scenes: [
    ['fireworks', 'Fireworks'], ['stadium', 'Stadium Screen'], ['drones', 'Drone Show'], ['comic', 'Comic Book'],
    ['diary', 'Diary'], ['loveletter', 'Love Letter'], ['tattoo', 'Tattoo Parlour'],
  ] },
];

export const SCENES = GROUPS.flatMap((g) =>
  g.scenes.map(([id, name], i) => ({ id, name, code: `${g.code}${i + 1}`, group: g.name })));

export const sceneById = (id) => SCENES.find((s) => s.id === id);

const cache = new Map();
export async function loadScene(id) {
  if (!cache.has(id)) cache.set(id, import(`./${id}.js`).then((m) => m.default));
  try {
    return await cache.get(id);
  } catch (e) {
    console.error(`Scene "${id}" failed to load`, e);
    cache.delete(id);
    return (root) => { root.textContent = `Scene "${id}" isn't available yet.`; return {}; };
  }
}
