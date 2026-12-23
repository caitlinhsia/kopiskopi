// The demo: real songs, played on a silent clock so the app can be tried
// without a Spotify account. Nothing about the songs is stored here except
// what to look up: the cover and length come from Apple's public iTunes
// search and the synced words from LRCLIB, both fetched in the browser.
// If either is out of reach, a made-up song stands in.
import { findLyrics } from './lyrics.js';

export const PLAYLIST = [
  { name: 'Lover Girl', artists: 'Laufey', album: 'A Matter of Time', durationMs: 164400 },
  { name: 'Good Luck, Babe!', artists: 'Chappell Roan', album: 'Good Luck, Babe!', durationMs: 218000 },
  { name: 'drop dead', artists: 'Olivia Rodrigo', album: 'you seem pretty sad for a girl so in love', durationMs: 224999 },
  { name: 'White Keys', artists: 'Dominic Fike', album: 'White Keys', durationMs: 144101 },
  { name: 'Earrings', artists: 'Malcolm Todd', album: 'Sweet Boy', durationMs: 151500 },
  // from: the demo skips the spoken intro (mostly swearing) and opens where the singing does
  { name: 'Passionfruit', artists: 'Drake', album: 'More Life', durationMs: 299000, from: 75000 },
  { name: 'Nobody Gets Me', artists: 'SZA', album: 'SOS', durationMs: 180853 },
  // kopiskopi's own songs: words and timing written here, so they play with nothing to look up
  { name: 'Read at 2:14', artists: 'kopiskopi', album: 'Kopi Hours', original: 'read' },
  { name: 'Last Train Home', artists: 'kopiskopi', album: 'Kopi Hours', original: 'train' },
  { name: 'Evening News', artists: 'kopiskopi', album: 'Kopi Hours', original: 'news' },
];

// Each original: a tempo, then its lines in order. A number is a pause of that many beats;
// a line can end with |n to hold it n beats (the default is 4, one bar).
const ORIGINALS = {
  read: { bpm: 92, lines: [
    4,
    'I typed it out and then I let it sit', 'Thumb on the button, couldn\'t send it yet',
    'You\'re online, then you\'re not, then you are again', 'Three little dots and then nothing again',
    'I keep the phone face up on the bed', 'Every buzz is somebody else instead|6', 2,
    'Read at 2:14, and still no reply', 'I watched it say delivered all night',
    'Read at 2:14, I know that you saw', 'Say something, say anything at all|6', 4,
    'I scrolled back up to where we used to laugh', 'Screenshots of a summer I can\'t get back',
    'You liked a photo from a year ago', 'Was that an accident? I\'ll never know',
    'I keep the phone face up on the bed', 'Every buzz is somebody else instead|6', 2,
    'Read at 2:14, and still no reply', 'I watched it say delivered all night',
    'Read at 2:14, I know that you saw', 'Say something, say anything at all|6', 2,
    'Maybe you\'re asleep, maybe you\'re out', 'Maybe you\'re typing it all out right now',
    'Maybe it\'s nothing, maybe it\'s me', 'Maybe I\'ll just put the phone on the sheets|6', 2,
    'Read at 2:14, and still no reply', 'I watched it say delivered all night',
    'Read at 2:14, I know that you saw', 'Say something, say anything at all|8', 4,
  ] },
  train: { bpm: 84, lines: [
    4,
    'Platform four, the board says ten past one', 'Rain on the tracks, the last of everyone',
    'I count the stops, I know them all by heart', 'Same seat, same window, same old start',
    'The doors slide shut, the city slides away', 'And all the things I didn\'t get to say|6', 2,
    'Take the last train home, through the rain tonight', 'Every station that we pass is a different light',
    'Take the last train home, I\'ll be fine alone', 'Wake me up when we get to the end of the line|6', 4,
    'A stranger\'s headphones playing our old song', 'The carriage hums, the tunnel runs too long',
    'Your stop goes by, I don\'t look up this time', 'I let it go, I let it go by',
    'The doors slide shut, the city slides away', 'And all the things I didn\'t get to say|6', 2,
    'Take the last train home, through the rain tonight', 'Every station that we pass is a different light',
    'Take the last train home, I\'ll be fine alone', 'Wake me up when we get to the end of the line|6', 2,
    'Mind the gap, mind the gap between', 'Who I was and who I\'ve been|6', 2,
    'Take the last train home, through the rain tonight', 'Every station that we pass is a different light',
    'Take the last train home, I\'ll be fine alone', 'Wake me up when we get to the end of the line|8', 4,
  ] },
  news: { bpm: 100, lines: [
    4,
    'Breaking news, the weatherman was wrong', 'Clear skies, he said, it\'s been raining all along',
    'Turn the volume down, the kettle\'s on', 'The headline scrolls, and you\'re already gone',
    'Live at six, the traffic and the scores', 'Nobody\'s reporting you walked out the door|6', 2,
    'And it\'s all over the evening news', 'Sports and the weather and the stocks too',
    'Everybody\'s talking, but not about you', 'There\'s nothing about us on the evening news|6', 4,
    'Channel nine is showing reruns of the rain', 'I fall asleep with the lights on again',
    'The anchor smiles like she knows how I feel', 'Tomorrow\'s forecast says it\'s no big deal',
    'Live at six, the traffic and the scores', 'Nobody\'s reporting you walked out the door|6', 2,
    'And it\'s all over the evening news', 'Sports and the weather and the stocks too',
    'Everybody\'s talking, but not about you', 'There\'s nothing about us on the evening news|6', 2,
    'This just in, this just in', 'I miss you more than I did|6', 2,
    'And it\'s all over the evening news', 'Sports and the weather and the stocks too',
    'Everybody\'s talking, but not about you', 'There\'s nothing about us on the evening news|8', 4,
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
  await Promise.all(['700 40px "Barlow Semi Condensed"', '400 20px "Michroma"'].map((f) => document.fonts?.load(f).catch(() => {})));
  const S = 600, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  let seed = [...song.original].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); };
  if (song.original === 'read') {
    // a dark bedroom, lit only by a phone face up on the sheets
    g.fillStyle = '#120d16'; g.fillRect(0, 0, S, S);
    glow(360, 270, 330, 'rgba(120,150,255,.38)');
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(160,170,220,${0.05 + rnd() * 0.05})`; g.lineWidth = 30 + rnd() * 40; g.beginPath(); g.moveTo(-50, 120 + k * 70 + rnd() * 30); g.bezierCurveTo(200, 80 + k * 70, 400, 200 + k * 60, 700, 140 + k * 70); g.stroke(); }
    g.save(); g.translate(370, 260); g.rotate(-0.22); g.scale(0.9, 0.9);
    g.fillStyle = '#0b0c10'; g.beginPath(); g.roundRect(-78, -150, 156, 300, 22); g.fill();
    const sc = g.createLinearGradient(0, -140, 0, 140); sc.addColorStop(0, '#dfe7ff'); sc.addColorStop(1, '#a9b8f0');
    g.fillStyle = sc; g.beginPath(); g.roundRect(-70, -142, 140, 284, 16); g.fill();
    g.fillStyle = '#2f7cf6'; g.beginPath(); g.roundRect(-8, -40, 66, 26, 13); g.fill();
    g.fillStyle = '#c9d2ee'; g.beginPath(); g.roundRect(-58, -2, 80, 26, 13); g.fill();
    g.fillStyle = 'rgba(40,50,80,.7)'; g.font = '600 11px "Barlow Semi Condensed", sans-serif'; g.textAlign = 'right'; g.fillText('Read 2:14 AM', 58, 40);
    g.restore();
  } else if (song.original === 'train') {
    // a carriage window at night: rain on the glass, the city streaking past
    const sky = g.createLinearGradient(0, 0, 0, S); sky.addColorStop(0, '#0a1222'); sky.addColorStop(1, '#03060c'); g.fillStyle = sky; g.fillRect(0, 0, S, S);
    // the city outside, smeared by speed and soft through wet glass
    g.filter = 'blur(6px)';
    for (let k = 0; k < 55; k++) { const y = 150 + rnd() * 320, hue = [40, 28, 205, 345][k % 4], w = 80 + rnd() * 300, h = 3 + rnd() * 8, x = rnd() * S - 120;
      const gr = g.createLinearGradient(x, 0, x + w, 0); const col = `hsla(${hue},85%,${62 + rnd() * 18}%,`; const a = 0.25 + rnd() * 0.45;
      gr.addColorStop(0, col + '0)'); gr.addColorStop(0.3, col + a + ')'); gr.addColorStop(1, col + '0)'); g.fillStyle = gr; g.fillRect(x, y, w, h); }
    g.filter = 'blur(28px)';
    for (let k = 0; k < 6; k++) { g.fillStyle = `hsla(${[40, 205, 345][k % 3]},80%,60%,.16)`; g.beginPath(); g.ellipse(rnd() * S, 220 + rnd() * 200, 90, 40, 0, 0, 7); g.fill(); }
    g.filter = 'none';
    glow(420, 300, 260, 'rgba(255,170,90,.14)');
    for (let k = 0; k < 260; k++) { const x = rnd() * S, y = rnd() * S, r = 1 + rnd() * 3.5; g.fillStyle = `rgba(200,220,255,${0.1 + rnd() * 0.3})`; g.beginPath(); g.ellipse(x, y, r * 0.8, r, 0, 0, 7); g.fill(); if (rnd() < 0.12) { g.fillStyle = 'rgba(200,220,255,.12)'; g.fillRect(x - 0.6, y, 1.2, 20 + rnd() * 60); } }
    g.strokeStyle = '#1a1f29'; g.lineWidth = 34; g.strokeRect(-10, -10, S + 20, S + 20);
  } else {
    // a television left on in a dark living room
    g.fillStyle = '#140c08'; g.fillRect(0, 0, S, S);
    glow(300, 270, 360, 'rgba(255,140,60,.18)');
    glow(300, 270, 220, 'rgba(90,200,220,.22)');
    g.fillStyle = '#1c1612'; g.beginPath(); g.roundRect(130, 140, 340, 260, 26); g.fill();
    const tv = g.createRadialGradient(300, 260, 10, 300, 270, 190); tv.addColorStop(0, '#bfeef2'); tv.addColorStop(0.6, '#4fa3b4'); tv.addColorStop(1, '#183843');
    g.fillStyle = tv; g.beginPath(); g.roundRect(152, 160, 296, 210, 30); g.fill();
    for (let y = 160; y < 370; y += 4) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(152, y, 296, 2); }
    g.fillStyle = 'rgba(190,20,30,.9)'; g.fillRect(152, 318, 296, 22);
    g.fillStyle = '#fff'; g.font = '700 13px "Barlow Semi Condensed", sans-serif'; g.textAlign = 'left'; g.fillText('THIS JUST IN', 162, 334);
    g.fillStyle = '#0d0907'; g.fillRect(0, 470, S, 130);
  }
  // grain, and the sleeve's small type
  const img = g.getImageData(0, 0, S, S), d = img.data;
  for (let k = 0; k < d.length; k += 4) { const n = (rnd() - 0.5) * 18; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
  g.putImageData(img, 0, 0);
  g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.92)';
  g.font = '700 34px "Barlow Semi Condensed", sans-serif'; g.fillText(song.name.toUpperCase(), 36, S - 58);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '400 13px "Michroma", sans-serif'; g.fillText('k o p i s k o p i', 38, S - 32);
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
