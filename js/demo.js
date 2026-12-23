// The demo: kopiskopi's own songs, played on a silent clock so the app can be
// tried without a Spotify account. Their words, timing and covers are all made
// here, so the demo needs nothing from outside. (A playlist entry without
// `original` would be looked up instead: its cover from Apple's public iTunes
// search, its synced words from LRCLIB.)
import { findLyrics } from './lyrics.js';

export const PLAYLIST = [
  { name: 'One More Round', artists: 'kopiskopi', album: 'Kopi Hours', original: 'round' },
  { name: 'Kopi Peng', artists: 'kopiskopi', album: 'Kopi Hours', original: 'peng' },
  { name: 'Kaya Toast', artists: 'kopiskopi', album: 'Kopi Hours', original: 'kaya' },
  { name: 'Kopi O Kosong', artists: 'kopiskopi', album: 'Kopi Hours', original: 'kosong' },
  { name: 'Uncle, One Kopi', artists: 'kopiskopi', album: 'Kopi Hours', original: 'uncle' },
  { name: 'Kopi Siew Dai', artists: 'kopiskopi', album: 'Kopi Hours', original: 'siewdai' },
  { name: 'Kopi Gao', artists: 'kopiskopi', album: 'Kopi Hours', original: 'gao' },
];

// Each original: a tempo, then its lines in order. A number is a pause of that many beats;
// a line can end with |n to hold it n beats (the default is 4, one bar).
const ORIGINALS = {
  round: { bpm: 96, lines: [
    4,
    'Steam is rising from the cup', 'Morning light is coming up',
    'Condensed milk and coffee black', 'Stir it slow, no turning back',
    'Kopi, kopi, one more round', 'Best seat\'s in the corner, sit down',
    'Uncle\'s humming, radio low', 'Nowhere else we need to go|6', 2,
    'Toast with kaya, butter thick', 'Soft-boiled eggs, a pepper flick',
    'Newspapers fold, the fans go round', 'Coffee shop\'s the best in town',
    'Kopi, kopi, one more round', 'Best seat\'s in the corner, sit down',
    'Kopi, kopi, don\'t you go', 'Stay a little, take it slow|6', 4,
    'Kopi siew dai, kopi gao', 'Say it like you mean it now',
    'Kopi, kopi, kopi, kopi', 'Pour it high and pour it slowly|6', 2,
    'Kopi, kopi, one more round', 'Best seat\'s in the corner, sit down',
    'Kopi, kopi, don\'t you go', 'Stay a little, take it slow|8', 4,
  ] },
  peng: { bpm: 104, lines: [
    4,
    'Afternoon and the sun won\'t quit', 'Plastic bag with a straw in it',
    'Kopi peng, the ice is clinking', 'You still haven\'t texted, what you thinking',
    'Condensation running down my hand', 'Phone face up like we had a plan|6', 2,
    'Kopi peng, kopi peng, cold and sweet', 'Saving you the stool across from me',
    'Kopi peng, kopi peng, ice melting slow', 'Read at two and I still don\'t know|6', 4,
    'Three little dots and then they\'re gone', 'Uncle asks if I want another one',
    'Kopi peng, I\'ll take it to go', 'If you\'re not coming, just let me know',
    'Condensation running down my hand', 'Phone face up like we had a plan|6', 2,
    'Kopi peng, kopi peng, cold and sweet', 'Saving you the stool across from me',
    'Kopi peng, kopi peng, ice melting slow', 'Read at two and I still don\'t know|6', 2,
    'Kopi, kopi, kopi, kopi', 'Kopi, kopi, come and find me|6', 2,
    'Kopi peng, kopi peng, cold and sweet', 'Saving you the stool across from me',
    'Kopi peng, kopi peng, ice melting slow', 'Read at two and I still don\'t know|8', 4,
  ] },
  kaya: { bpm: 110, lines: [
    4,
    'Two slices, butter cold and thick', 'Green kaya, spread it on quick',
    'You steal the corner piece from me', 'I let you, \'cause it\'s you, you see',
    'Soft-boiled eggs, a dash of soy', 'Every morning\'s mine to enjoy|6', 2,
    'You\'re my kaya toast, my favourite thing', 'Sweet in the middle, warm in the morning',
    'You\'re my kaya toast, with kopi on the side', 'Stay for breakfast, stay all my life|6', 4,
    'Rain outside the shophouse door', 'We order one more, then one more',
    'Your hand is sticky, so is mine', 'I don\'t mind, I don\'t mind',
    'Soft-boiled eggs, a dash of soy', 'Every morning\'s mine to enjoy|6', 2,
    'You\'re my kaya toast, my favourite thing', 'Sweet in the middle, warm in the morning',
    'You\'re my kaya toast, with kopi on the side', 'Stay for breakfast, stay all my life|6', 2,
    'Butter, kaya, kopi, you', 'That\'s my whole menu|6', 2,
    'You\'re my kaya toast, my favourite thing', 'Sweet in the middle, warm in the morning',
    'You\'re my kaya toast, with kopi on the side', 'Stay for breakfast, stay all my life|8', 4,
  ] },
  uncle: { bpm: 120, lines: [
    4,
    'Wake up, wake up, the shutters are rolling', 'Hawker centre, everybody\'s going',
    'The queue is long but the line is moving', 'Uncle\'s pouring, everybody grooving',
    'Pull it high, pull it low', 'Froth on top, and here we go|6', 2,
    'Uncle, one kopi! One kopi!', 'Uncle, one kopi! One kopi!',
    'Hot or cold, I don\'t mind', 'Uncle, one kopi, take your time|6', 4,
    'Auntie at the toast stall waving hello', 'Radio playing songs from long ago',
    'Pigeons on the table, fans on high', 'Morning in the city and the sun in my eyes',
    'Pull it high, pull it low', 'Froth on top, and here we go|6', 2,
    'Uncle, one kopi! One kopi!', 'Uncle, one kopi! One kopi!',
    'Hot or cold, I don\'t mind', 'Uncle, one kopi, take your time|6', 2,
    'Kopi, kopi, dance with me', 'Kopi, kopi, one, two, three|6', 2,
    'Uncle, one kopi! One kopi!', 'Uncle, one kopi! One kopi!',
    'Hot or cold, I don\'t mind', 'Uncle, one kopi, take your time|8', 4,
  ] },
  siewdai: { bpm: 88, lines: [
    4,
    'I used to take it sweet like you', 'Three spoons of milk, the way you\'d do',
    'Now I order something new', 'Kopi siew dai, a little less of you',
    'Same stall, same uncle, same old chair', 'I still look up like you\'d be there|6', 2,
    'Kopi siew dai, a little less sweet', 'A little less you in the cup in front of me',
    'Kopi siew dai, I\'m getting by', 'Less sugar, less crying, less asking why|6', 4,
    'Your number\'s still saved as kopi date', 'I never deleted it, it\'s getting late',
    'I scroll past your name and let it be', 'Kopi siew dai, this one\'s just for me',
    'Same stall, same uncle, same old chair', 'I still look up like you\'d be there|6', 2,
    'Kopi siew dai, a little less sweet', 'A little less you in the cup in front of me',
    'Kopi siew dai, I\'m getting by', 'Less sugar, less crying, less asking why|6', 2,
    'Less sweet, less sweet', 'Learning how to like it bitter|6', 2,
    'Kopi siew dai, a little less sweet', 'A little less you in the cup in front of me',
    'Kopi siew dai, I\'m getting by', 'Less sugar, less crying, less asking why|8', 4,
  ] },
  gao: { bpm: 78, lines: [
    4,
    'Three a.m. and the screen\'s still glowing', 'Cursor blinking, nowhere going',
    'Kopi gao, I need it strong', 'Been staring at this page too long',
    'Dial-up dreams and a flickering light', 'I type your name and delete it twice|6', 2,
    'Kopi gao, keep me awake', 'Strong enough for my heart to take',
    'Kopi gao, eyes open wide', 'Thinking about you all through the night|6', 4,
    'Inbox empty, nothing new', 'The search bar asking what to do',
    'I type how do I stop missing you', 'Press enter, and nothing comes through',
    'Dial-up dreams and a flickering light', 'I type your name and delete it twice|6', 2,
    'Kopi gao, keep me awake', 'Strong enough for my heart to take',
    'Kopi gao, eyes open wide', 'Thinking about you all through the night|6', 2,
    'Refresh, refresh, refresh', 'Kopi, kopi, nothing left|6', 2,
    'Kopi gao, keep me awake', 'Strong enough for my heart to take',
    'Kopi gao, eyes open wide', 'Thinking about you all through the night|8', 4,
  ] },
  kosong: { bpm: 84, lines: [
    4,
    'Last train\'s gone, the shutters coming down', 'One kopitiam still open in this town',
    'Kopi O kosong, no sugar, no milk', 'Bitter like the things we never fixed',
    'The TV in the corner plays the news', 'Rain on the zinc roof, and I think of you|6', 2,
    'Kopi O kosong, black as the night', 'No sugar for me, I\'ll be alright',
    'Kopi O kosong, one more cup', 'Stay till the morning, till the sun comes up|6', 4,
    'Uncle wipes the table, stacks the chairs', 'The fan keeps turning like nobody cares',
    'A taxi light goes by, it isn\'t you', 'The headline scrolls, there\'s nothing new',
    'The TV in the corner plays the news', 'Rain on the zinc roof, and I think of you|6', 2,
    'Kopi O kosong, black as the night', 'No sugar for me, I\'ll be alright',
    'Kopi O kosong, one more cup', 'Stay till the morning, till the sun comes up|6', 2,
    'Kopi, kopi, kopi O', 'Kopi, kopi, let it go|6', 2,
    'Kopi O kosong, black as the night', 'No sugar for me, I\'ll be alright',
    'Kopi O kosong, one more cup', 'Stay till the morning, till the sun comes up|8', 4,
  ] },
};

function originalLyrics(key) {
  const { bpm, lines } = ORIGINALS[key];
  const beat = 60000 / bpm;
  let t = 0;
  const out = [];
  for (const item of lines) {
    if (typeof item === 'number') { out.push({ time: Math.round(t), text: '' }); t += item * beat; continue; }
    const [text, n] = item.split('|');
    out.push({ time: Math.round(t), text });
    t += (Number(n) || 4) * beat;
  }
  out.push({ time: Math.round(t), text: '' });
  return { kind: 'synced', lines: out, durationMs: Math.round(t + 2 * beat), bpm };
}

// The covers, drawn: night photographs more than graphics, the title set small like a real sleeve
const coverCache = new Map();
async function originalCover(song) {
  if (coverCache.has(song.original)) return coverCache.get(song.original);
  await Promise.all(['600 25px "Barlow Semi Condensed"', '400 20px "Michroma"'].map((f) => document.fonts?.load(f).catch(() => {})));
  const S = 600, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  let seed = [...song.original].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); };
  // Each cover is one photograph-like image, soft and lit, with the title set small in the corner the way a
  // real sleeve is: no drawn objects with outlines, nothing cartoon.
  const blur = (px, fn) => { g.save(); g.filter = `blur(${px}px)`; fn(); g.restore(); };
  const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const lin = (stops, x0 = 0, y0 = 0, x1 = 0, y1 = S) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
  // a bead of water on glass: dark rim below, bright catch-light above, the scene behind it flipped and brighter
  const drop = (x, y, r, a = 1) => {
    blur(Math.max(0.6, r * 0.12), () => { dot(x + r * 0.12, y + r * 0.2, r, `rgba(0,0,0,${0.22 * a})`); });
    const gr = g.createRadialGradient(x, y + r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, `rgba(255,255,255,${0.32 * a})`); gr.addColorStop(0.7, `rgba(255,255,255,${0.08 * a})`); gr.addColorStop(1, `rgba(255,255,255,${0.02 * a})`);
    dot(x, y, r, gr);
    dot(x - r * 0.32, y - r * 0.36, r * 0.22, `rgba(255,255,255,${0.75 * a})`);
  };
  let ink = 'rgba(255,255,255,.94)', ink2 = 'rgba(255,255,255,.62)';
  if (song.original === 'round') {
    // morning on a marble table: the rings left by cups of kopi, one after another, in low sun
    g.fillStyle = lin([[0, '#f3eee5'], [1, '#d8d0c2']], 0, 0, S, S); g.fillRect(0, 0, S, S);
    blur(2, () => { for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(120,112,104,${0.05 + rnd() * 0.06})`; g.lineWidth = 0.8 + rnd() * 1.6; g.beginPath(); let x = rnd() * S, y = rnd() * S; g.moveTo(x, y); for (let m = 0; m < 7; m++) { x += (rnd() - 0.3) * 120; y += (rnd() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } });
    const rings = [[300, 290, 112], [372, 352, 108], [214, 360, 98], [330, 196, 70]];
    rings.forEach(([x, y, r], k) => {
      blur(10, () => dot(x, y, r * 0.98, `rgba(150,92,40,${0.05 + k * 0.01})`));
      for (let m = 0; m < 5; m++) { // a stain's edge is darker and never quite round
        blur(1.2 + m * 0.6, () => { g.strokeStyle = `rgba(118,70,28,${0.16 - m * 0.025})`; g.lineWidth = 3 + m * 2.2; g.beginPath(); g.ellipse(x + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 3, r + m * 1.4, r * (0.985 + rnd() * 0.02) + m * 1.4, rnd(), 0.15 + rnd() * 0.3, 6.1 + rnd() * 0.15); g.stroke(); });
      }
    });
    glow(90, 40, 520, 'rgba(255,214,150,.30)');
    g.fillStyle = lin([[0, 'rgba(0,0,0,0)'], [1, 'rgba(60,40,20,.18)']], 0, 0, S, S); g.fillRect(0, 0, S, S);
    ink = 'rgba(46,32,20,.88)'; ink2 = 'rgba(46,32,20,.55)';
  } else if (song.original === 'peng') {
    // iced kopi seen through a cold glass: the drink a soft blur behind, the glass beaded with water
    g.fillStyle = lin([[0, '#8fc9bd'], [0.34, '#79b2a4'], [0.6, '#a9784c'], [1, '#4e2c13']]); g.fillRect(0, 0, S, S);
    blur(30, () => { for (let k = 0; k < 9; k++) dot(80 + rnd() * 440, 300 + rnd() * 260, 30 + rnd() * 50, `rgba(255,236,210,${0.12 + rnd() * 0.12})`); dot(420, 110, 160, 'rgba(255,250,225,.45)'); });
    for (let k = 0; k < 420; k++) drop(rnd() * S, rnd() * S, 0.8 + rnd() * rnd() * rnd() * 18, 0.85);
    for (let k = 0; k < 3; k++) { // a few drops have run, wavering as they go
      const x = 80 + rnd() * 440, y0 = rnd() * 220, len = 140 + rnd() * 200;
      blur(2.2, () => { g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + 8, y0 + len * 0.3, x - 8, y0 + len * 0.7, x + (rnd() - 0.5) * 8, y0 + len); g.stroke(); });
      drop(x, y0 + len, 10 + rnd() * 5);
    }
  } else if (song.original === 'kaya') {
    // eight in the morning: sun through a shophouse window falling across a cream wall
    g.fillStyle = lin([[0, '#f2dcae'], [1, '#d9b47a']], 0, 0, S, S); g.fillRect(0, 0, S, S);
    blur(18, () => {
      g.fillStyle = 'rgba(255,246,214,.75)';
      g.save(); g.translate(300, 300); g.transform(1, 0.34, -0.42, 1, 0, 0);
      [[-230, -200], [-40, -200], [-230, 0], [-40, 0]].forEach(([x, y]) => { g.beginPath(); g.rect(x, y, 170, 180); g.fill(); });
      g.restore();
    });
    blur(26, () => { g.strokeStyle = 'rgba(90,60,20,.22)'; g.lineWidth = 34; g.beginPath(); g.moveTo(470, 0); g.bezierCurveTo(430, 160, 520, 300, 610, 380); g.stroke(); });
    g.fillStyle = lin([[0, 'rgba(255,255,255,0)'], [1, 'rgba(110,60,10,.28)']]); g.fillRect(0, 0, S, S);
    ink = 'rgba(70,44,16,.88)'; ink2 = 'rgba(70,44,16,.55)';
  } else if (song.original === 'kosong') {
    // late, through a wet window: the street's lights gone to soft circles behind the rain
    g.fillStyle = lin([[0, '#070a12'], [0.55, '#101626'], [1, '#05060a']]); g.fillRect(0, 0, S, S);
    const cols = ['255,170,90', '255,226,170', '255,96,80', '120,200,210', '255,200,120'];
    blur(14, () => { for (let k = 0; k < 26; k++) { const r = 18 + rnd() * 46; dot(rnd() * S, 300 + rnd() * 300, r, `rgba(${cols[k % cols.length]},${0.18 + rnd() * 0.3})`); } });
    blur(40, () => dot(140, 520, 200, 'rgba(255,170,90,.18)'));
    for (let k = 0; k < 260; k++) drop(rnd() * S, rnd() * S, 0.8 + rnd() * rnd() * 10, 0.5);
    for (let k = 0; k < 3; k++) { const x = rnd() * S, y = rnd() * 200, len = 160 + rnd() * 220; blur(2.4, () => { g.strokeStyle = 'rgba(200,220,255,.09)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10, y + len * 0.35, x - 10, y + len * 0.7, x + (rnd() - 0.5) * 10, y + len); g.stroke(); }); drop(x, y + len, 8, 0.6); }
  } else if (song.original === 'uncle') {
    // the stall at six: steam off a fresh pour, caught in the warm light against the dark
    g.fillStyle = lin([[0, '#1b0b07'], [1, '#3b130b']]); g.fillRect(0, 0, S, S);
    glow(330, 520, 420, 'rgba(255,128,60,.38)');
    glow(330, 600, 200, 'rgba(255,190,120,.5)');
    for (let k = 0; k < 14; k++) {
      const x0 = 260 + rnd() * 140, a = (0.03 + rnd() * 0.06);
      blur(8 + rnd() * 14, () => { g.strokeStyle = `rgba(255,238,222,${a})`; g.lineWidth = 14 + rnd() * 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, 600); let x = x0, y = 600; for (let m = 0; m < 5; m++) { const nx = x + (rnd() - 0.5) * 160, ny = y - 90 - rnd() * 60; g.quadraticCurveTo(x + (rnd() - 0.5) * 180, (y + ny) / 2, nx, ny); x = nx; y = ny; } g.stroke(); });
    }
    blur(3, () => { g.strokeStyle = 'rgba(255,214,170,.45)'; g.lineWidth = 3; g.beginPath(); g.ellipse(330, 612, 170, 36, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); });
  } else if (song.original === 'siewdai') {
    // less sweet: a little sugar spilt on a pink table, the cup just out of frame
    g.fillStyle = lin([[0, '#f3d9d6'], [1, '#d7aeb0']], 0, 0, S, S); g.fillRect(0, 0, S, S);
    blur(36, () => dot(620, -20, 300, 'rgba(90,40,50,.22)'));
    glow(160, 120, 420, 'rgba(255,248,244,.55)');
    for (let k = 0; k < 320; k++) {
      const a = rnd() * 6.283, d = Math.pow(rnd(), 1.15) * 240, x = 250 + Math.cos(a) * d * 1.3, y = 380 + Math.sin(a) * d * 0.7, sz = 1.4 + rnd() * 2.8;
      g.save(); g.translate(x, y); g.rotate(rnd() * 3);
      g.fillStyle = 'rgba(90,40,50,.18)'; g.fillRect(-sz / 2 + 1, -sz / 2 + 1.4, sz, sz);
      g.fillStyle = `rgba(255,255,255,${0.75 + rnd() * 0.25})`; g.fillRect(-sz / 2, -sz / 2, sz, sz);
      g.restore();
    }
    ink = 'rgba(80,34,44,.86)'; ink2 = 'rgba(80,34,44,.52)';
  } else {
    // three in the morning: a screen's blue glow in a dark room, out of focus, its light on the desk
    g.fillStyle = '#04050a'; g.fillRect(0, 0, S, S);
    blur(30, () => { g.fillStyle = 'rgba(70,120,255,.75)'; g.fillRect(140, 120, 340, 230); });
    blur(10, () => { g.fillStyle = 'rgba(170,200,255,.55)'; g.fillRect(170, 150, 280, 170); });
    blur(11, () => { g.fillStyle = 'rgba(235,242,255,.6)'; for (let k = 0; k < 4; k++) g.fillRect(200, 180 + k * 24, 90 + rnd() * 120, 9); });
    g.fillStyle = lin([[0, 'rgba(80,120,255,.0)'], [1, 'rgba(80,120,255,.32)']], 0, 380, 0, S); g.fillRect(0, 380, S, 220);
    blur(22, () => { g.fillStyle = 'rgba(120,160,255,.35)'; g.fillRect(150, 430, 320, 60); });
    for (let y = 0; y < S; y += 3) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, S, 1); }
  }
  // grain, then the sleeve's small type in the top corner
  const img = g.getImageData(0, 0, S, S), d = img.data;
  for (let k = 0; k < d.length; k += 4) { const n = (rnd() - 0.5) * 16; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
  g.putImageData(img, 0, 0);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = ink; g.font = '600 25px "Barlow Semi Condensed", sans-serif';
  if ('letterSpacing' in g) g.letterSpacing = '4px';
  g.fillText(song.name.toUpperCase(), 40, 62);
  g.fillStyle = ink2; g.font = '400 11px "Michroma", sans-serif';
  if ('letterSpacing' in g) g.letterSpacing = '3px';
  g.fillText('KOPISKOPI', 41, 86);
  const url = c.toDataURL('image/jpeg', 0.88);
  coverCache.set(song.original, url);
  return url;
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const loaded = new Map();

export async function coverFor(song) {
  if (song.original) return { artUrl: await originalCover(song), album: song.album };
  // the store search chokes on a '?' in the term ("oh yeah?"), so punctuation goes
  const q = new URLSearchParams({ term: `${song.artists} ${song.name}`.replace(/[?!#&]/g, ' '), entity: 'song', limit: '15' });
  const res = await fetch(`https://itunes.apple.com/search?${q}`, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const { results = [] } = await res.json();
  // the title without its "(feat. …)", by the artist, on the album the playlist names: a soundtrack or another
  // record by the same artist (Tyler's Grinch songs) never stands in for the song's own cover
  const bare = (t) => norm(t.replace(/\s*[([](feat|with|ft)\.?[^)\]]*[)\]]/gi, ''));
  const by = results.filter((r) => norm(r.artistName) === norm(song.artists));
  let mine = by.filter((r) => bare(r.trackName) === bare(song.name));
  // the title isn't listed (a single's own page): another song off the same album has the same cover
  if (!mine.length) mine = by.filter((r) => norm(r.collectionName) === norm(song.album));
  const hit = mine.find((r) => norm(r.collectionName) === norm(song.album)) || mine.find((r) => norm(r.collectionName).startsWith(norm(song.album))) || mine.find((r) => !/soundtrack|motion picture/i.test(r.collectionName)) || mine[0];
  return hit && { artUrl: hit.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.'), album: hit.collectionName, artistId: hit.artistId };
}

/**
 * Looks one playlist song up. Resolves to { track, lyrics } with lyrics in
 * findLyrics' shape, or null if the words couldn't be found. Rejects when the lyrics service can't be reached.
 */
export function loadSong(i) {
  const song = PLAYLIST[((i % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length];
  if (!loaded.has(song)) {
    loaded.set(song, (async () => {
      const id = `demo:${norm(song.artists)}:${norm(song.name)}`;
      const track = { id, name: song.name, artist: song.artists, artists: song.artists, album: song.album, durationMs: song.durationMs, artUrl: '' };
      if (song.original) {
        const lyrics = originalLyrics(song.original);
        Object.assign(track, { artUrl: await originalCover(song), durationMs: lyrics.durationMs, original: true });
        return { track, lyrics };
      }
      const [cover, found] = await Promise.all([coverFor(song).catch(() => null), findLyrics(track)]);
      const lyrics = found && song.from ? { ...found, lines: found.lines.filter((l) => l.time >= song.from) } : found;
      if (!lyrics || lyrics.kind !== 'synced' || !lyrics.lines.some((l) => l.text)) return null;
      // the playlist's own album name wins: the store search sometimes matches a different release
      if (cover) Object.assign(track, { artUrl: cover.artUrl, album: track.album || cover.album, itunesArtistId: cover.artistId });
      // the song ends a beat after its last line if the database's length runs short
      const last = lyrics.lines[lyrics.lines.length - 1].time;
      track.durationMs = Math.max(track.durationMs, last + 6000);
      return { track, lyrics };
    })());
  }
  const p = loaded.get(song);
  p.then((r) => { if (!r) loaded.delete(song); }, () => loaded.delete(song));
  return p;
}

// The stand-in song, for when the lookups can't be reached.

const LRC = `
[00:01.00]♪
[00:04.00]Steam is rising from the cup
[00:07.50]Morning light is coming up
[00:11.00]Condensed milk and coffee black
[00:14.50]Stir it slow, no turning back
[00:18.00]Kopi, kopi, one more round
[00:21.50]Best seat's in the corner, sit down
[00:25.00]Uncle's humming, radio low
[00:28.50]Nowhere else we need to go
[00:32.00]♪
[00:35.00]Toast with kaya, butter thick
[00:38.50]Soft-boiled eggs, a pepper flick
[00:42.00]Newspapers fold, the fans go round
[00:45.50]Coffee shop's the best in town
[00:49.00]Kopi, kopi, one more round
[00:52.50]Best seat's in the corner, sit down
[00:56.00]Kopi, kopi, don't you go
[00:59.50]Stay a little, take it slow
[01:04.00]♪
`;

/** Draws simple generated cover art and returns it as a data URL. */
function makeArt() {
  const c = document.createElement('canvas');
  c.width = c.height = 300;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 300, 300);
  grad.addColorStop(0, '#7a3e1d');
  grad.addColorStop(1, '#e0a458');
  g.fillStyle = grad;
  g.fillRect(0, 0, 300, 300);
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath();
  g.ellipse(150, 170, 70, 22, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(80, 110, 140, 60);
  g.beginPath();
  g.ellipse(150, 110, 70, 22, 0, 0, Math.PI * 2);
  g.fillStyle = '#3b1f0e';
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(228, 140, 22, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  return c.toDataURL('image/png');
}

export function demoTrack() {
  return {
    id: 'demo',
    name: 'One More Round',
    artists: 'The Kopitiam Band',
    album: 'Demo',
    artUrl: makeArt(),
    durationMs: 66000,
  };
}

export const demoLrc = LRC;
