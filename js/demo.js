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
];

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const loaded = new Map();

export async function coverFor(song) {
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
