// Every scene, grouped into jukebox rows. Each id maps to ./<id>.js, whose
// default export is (root, ctx) => { onLine, onTick, onPause, onTrack, onReset, destroy, meta }.
// [id, name, one-line description shown in the jukebox]

export const GROUPS = [
  { code: 'A', name: 'Graphic', scenes: [
    ['poster', 'Poster', 'Each line typeset as a poster in the cover’s colours'],
    ['wordwall', 'Word Wall', 'The cover and the line set like a magazine spread'],
  ] },
  { code: 'B', name: 'Things you know', scenes: [
    ['chat', 'Group Chat', 'Lines arrive as texts, typing dots and all'],
    ['turntable', 'Record Player', 'The record spins the words round; the liner notes print them big'],
    ['cassette', 'Walkman', 'Each line written on the tape label in marker'],
    ['voicemail', 'Answering Machine', 'A voicemail transcribing itself as it plays'],
    ['typewriter', 'Typewriter', 'Hammered out key by key, ding, carriage return'],
    ['receipt', 'Receipt Printer', 'Every line printed and torn off like an order'],
    ['sticky', 'Sticky Notes', 'Post-its slapped on a corkboard and scribbled on'],
    ['polaroid', 'Polaroids', 'Flash, develop, shake it, hang it on the line'],
  ] },
  { code: 'C', name: 'Smash & make a mess', scenes: [
    ['shatter', 'Glass Shatter', 'Each line on a pane of glass that cracks and breaks'],
    ['graffiti', 'Graffiti Wall', 'Spray-painted on brick, drips and all'],
    ['ransom', 'Ransom Note', 'Letters cut out of magazines and glued down'],
    ['magnets', 'Fridge Magnets', 'Word magnets shuffled into place on the fridge'],
    ['chalkboard', 'Chalkboard', 'Chalked up, then wiped with the duster'],
    ['burn', 'Burning Paper', 'The page catches and burns away to the next'],
  ] },
  { code: 'D', name: 'Lights, camera', scenes: [
    ['filmcards', 'Silent Film', 'Flickering title cards between scratchy film'],
    ['splitflap', 'Departure Board', 'Letters clatter round on a station board'],
    ['neonsign', 'Neon Sign', 'Tubes buzz on letter by letter in the rain'],
    ['subway', 'Night Train', 'Lines go by on the platform signs and windows'],
    ['crt', 'Late-Night TV', 'Subtitles on a fuzzy old television'],
    ['ticker', 'Breaking News', 'Each line is the headline, crawl and all'],
    ['billboard', 'City Billboards', 'Lit-up signs along a city street at night'],
    ['karaokebar', 'Karaoke Bar', 'The bouncing-ball karaoke screen, mic stand ready'],
  ] },
  { code: 'E', name: 'Dreamy', scenes: [
    ['steam', 'Kopi Steam', 'Words rise and curl out of a cup of kopi'],
    ['stars', 'Constellations', 'Stars join up into each line'],
    ['rain', 'Rainy Window', 'Written with a finger on a fogged-up window'],
    ['scrapbook', 'Mixtape Scrapbook', 'Cut, taped and doodled into a scrapbook'],
    ['sand', 'Beach Writing', 'Written in the sand until a wave washes it'],
    ['bottle', 'Message in a Bottle', 'Notes rolled up and bobbing in on the tide'],
    ['skywriting', 'Skywriting', 'A little plane writes each line in smoke'],
  ] },
  { code: 'F', name: 'Around the house', scenes: [
    ['latte', 'Latte Art', 'Poured into the milk foam'],
    ['mirror', 'Foggy Mirror', 'Written in the steam on a bathroom mirror'],
    ['tickets', 'Order Up', 'Order tickets clipped to the kitchen rail'],
    ['embroidery', 'Embroidery', 'Stitched in thread on a hoop'],
    ['ice', 'Frozen', 'Frost creeps over the words, then cracks'],
    ['plane', 'Paper Planes', 'Each line folded into a plane and thrown'],
    ['diary', 'Diary', 'Written in a diary, with doodles in the margin'],
    ['loveletter', 'Love Letter', 'Written in ink, folded and sealed with wax'],
  ] },
  { code: 'G', name: 'Old tech', scenes: [
    ['t9', 'Brick Phone', 'Thumbed out on an old keypad phone'],
    ['popups', 'System Error', 'Error boxes pile up on an old desktop'],
    ['pager', 'Pager', 'Beeps in on a tiny green screen'],
    ['search', 'Search Bar', 'Typed into a search box, suggestions and all'],
    ['equalizer', 'Equalizer', 'Words lit on the bars of a hi-fi equalizer'],
    ['speaker', 'Subwoofer', 'The cone thumps the words out on the beat'],
    ['waveform', 'Oscilloscope', 'A lab scope traces the beat and writes the words in green light'],
  ] },
  { code: 'H', name: 'Big nights', scenes: [
    ['fireworks', 'Fireworks', 'Lines burst out of fireworks'],
    ['stadium', 'Stadium Screen', 'Up on the big screen with the crowd'],
    ['drones', 'Drone Show', 'A swarm of lights spells each line in the sky'],
    ['nightdrive', 'Night Drive', 'A 3D highway at night, each line up on the sign ahead'],
  ] },
  { code: 'I', name: 'All of it', scenes: [
    ['mashup', 'Mashup', 'Every scene in one song, changing at each new section'],
  ] },
];

// Scenes that have been built. The rest show as "coming soon" in the jukebox
// and are never picked by shuffle or next/previous.
export const READY = new Set([
  'poster', 'wordwall',
  'chat', 'turntable', 'cassette', 'voicemail', 'typewriter', 'receipt', 'sticky', 'polaroid',
  'shatter', 'graffiti', 'ransom', 'magnets', 'chalkboard', 'burn',
  'filmcards', 'splitflap', 'neonsign', 'subway', 'crt', 'ticker', 'billboard', 'karaokebar',
  'steam', 'stars', 'rain', 'scrapbook', 'sand', 'bottle', 'skywriting',
  'latte', 'mirror', 'tickets', 'embroidery', 'ice', 'plane',
  't9', 'popups', 'pager', 'search', 'equalizer', 'speaker', 'waveform',
  'fireworks', 'stadium', 'drones', 'nightdrive', 'diary', 'loveletter',
  'mashup',
]);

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
