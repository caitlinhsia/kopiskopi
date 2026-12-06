// Every scene, grouped into jukebox rows. Each id maps to ./<id>.js, whose
// default export is (root, ctx) => { onLine, onTick, onPause, onTrack, onReset, destroy, meta }.
// [id, name, one-line description shown in the jukebox]

export const GROUPS = [
  { code: 'A', name: 'Things you know', scenes: [
    ['chat', 'Group Chat', 'Lines arrive as texts, typing dots and all'],
    ['turntable', 'Record Player', 'The words circle the record under the needle'],
    ['cassette', 'Walkman', 'Each line written on the tape label in marker'],
    ['voicemail', 'Answering Machine', 'A voicemail transcribing itself as it plays'],
    ['typewriter', 'Typewriter', 'Hammered out key by key, ding, carriage return'],
    ['receipt', 'Receipt Printer', 'Every line printed and torn off like an order'],
    ['sticky', 'Sticky Notes', 'Post-its slapped on a corkboard and scribbled on'],
    ['polaroid', 'Polaroids', 'Flash, develop, shake it, hang it on the line'],
  ] },
  { code: 'B', name: 'Smash & make a mess', scenes: [
    ['shatter', 'Glass Shatter', 'Each line on a pane of glass that cracks and breaks'],
    ['graffiti', 'Graffiti Wall', 'Spray-painted on brick, drips and all'],
    ['ransom', 'Ransom Note', 'Letters cut out of magazines and glued down'],
    ['magnets', 'Fridge Magnets', 'Word magnets shuffled into place on the fridge'],
    ['chalkboard', 'Chalkboard', 'Chalked up, then wiped with the duster'],
    ['burn', 'Burning Paper', 'The page catches and burns away to the next'],
    ['stamps', 'Rubber Stamps', 'Thumped down word by word in red ink'],
    ['dominoes', 'Dominoes', 'Words stand up, then topple on the beat'],
  ] },
  { code: 'C', name: 'Lights, camera', scenes: [
    ['filmcards', 'Silent Film', 'Flickering title cards between scratchy film'],
    ['splitflap', 'Departure Board', 'Letters clatter round on a station board'],
    ['neonsign', 'Neon Sign', 'Tubes buzz on letter by letter in the rain'],
    ['subway', 'Night Train', 'Lines go by on the platform signs and windows'],
    ['crt', 'Late-Night TV', 'Subtitles on a fuzzy old television'],
    ['ticker', 'Breaking News', 'Each line is the headline, crawl and all'],
    ['billboard', 'City Billboards', 'Lit-up signs along a city street at night'],
    ['karaokebar', 'Karaoke Bar', 'The bouncing-ball karaoke screen, mic stand ready'],
  ] },
  { code: 'D', name: 'Dreamy', scenes: [
    ['steam', 'Kopi Steam', 'Words rise and curl out of a cup of kopi'],
    ['stars', 'Constellations', 'Stars join up into each line'],
    ['rain', 'Rainy Window', 'Written with a finger on a fogged-up window'],
    ['scrapbook', 'Mixtape Scrapbook', 'Cut, taped and doodled into a scrapbook'],
    ['ink', 'Ink in Water', 'Ink drops bloom into words and drift apart'],
    ['sand', 'Beach Writing', 'Written in the sand until a wave washes it'],
    ['bottle', 'Message in a Bottle', 'Notes rolled up and bobbing in on the tide'],
    ['skywriting', 'Skywriting', 'A little plane writes each line in smoke'],
  ] },
  { code: 'E', name: 'Around the house', scenes: [
    ['fortune', 'Fortune Cookie', 'Crack a cookie, unroll the line'],
    ['latte', 'Latte Art', 'Poured into the milk foam'],
    ['mirror', 'Foggy Mirror', 'Written in the steam on a bathroom mirror'],
    ['labelmaker', 'Label Maker', 'Clicked out on embossed tape and stuck down'],
    ['tickets', 'Order Up', 'Order tickets clipped to the kitchen rail'],
    ['embroidery', 'Embroidery', 'Stitched in thread on a hoop'],
    ['ice', 'Frozen', 'Frost creeps over the words, then cracks'],
    ['plane', 'Paper Planes', 'Each line folded into a plane and thrown'],
  ] },
  { code: 'F', name: 'Old tech', scenes: [
    ['t9', 'Brick Phone', 'Thumbed out on an old keypad phone'],
    ['popups', 'System Error', 'Error boxes pile up on an old desktop'],
    ['pager', 'Pager', 'Beeps in on a tiny green screen'],
    ['blocks', 'Falling Blocks', 'Letters drop in like falling blocks'],
    ['search', 'Search Bar', 'Typed into a search box, suggestions and all'],
    ['equalizer', 'Equalizer', 'Words lit on the bars of a hi-fi equalizer'],
    ['speaker', 'Subwoofer', 'The cone thumps the words out on the beat'],
    ['waveform', 'Waveform', 'Words ride along a scrolling sound wave'],
  ] },
  { code: 'G', name: 'Big nights', scenes: [
    ['fireworks', 'Fireworks', 'Lines burst out of fireworks'],
    ['stadium', 'Stadium Screen', 'Up on the big screen with the crowd'],
    ['drones', 'Drone Show', 'A swarm of lights spells each line in the sky'],
    ['comic', 'Comic Book', 'Speech bubbles across comic panels'],
    ['diary', 'Diary', 'Written in a diary, with doodles in the margin'],
    ['loveletter', 'Love Letter', 'Written in ink, folded and sealed with wax'],
    ['tattoo', 'Tattoo Parlour', 'Inked on skin, needle buzzing'],
  ] },
  { code: 'H', name: 'All of it', scenes: [
    ['mashup', 'Mashup', 'Every scene in one song, changing at each new section'],
  ] },
];

// Scenes that have been built. The rest show as "coming soon" in the jukebox
// and are never picked by shuffle or next/previous.
export const READY = new Set([
  'chat', 'turntable', 'cassette', 'voicemail', 'typewriter', 'receipt', 'sticky', 'polaroid',
  'shatter', 'graffiti', 'ransom', 'magnets', 'chalkboard', 'burn', 'stamps', 'dominoes',
  'filmcards', 'splitflap', 'neonsign', 'subway', 'crt', 'ticker', 'billboard', 'karaokebar',
  'steam', 'stars', 'rain', 'scrapbook', 'ink', 'sand', 'bottle', 'skywriting',
  'fortune', 'latte', 'mirror', 'labelmaker', 'tickets', 'embroidery', 'ice', 'plane',
  't9', 'popups', 'pager', 'blocks', 'search', 'equalizer', 'speaker', 'waveform',
  'fireworks', 'stadium', 'drones', 'comic', 'diary', 'loveletter', 'tattoo',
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
