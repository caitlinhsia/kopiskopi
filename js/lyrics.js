// Lyrics lookup via LRCLIB (https://lrclib.net), a free, open database of
// time-synced lyrics. Spotify's public API doesn't expose lyrics.

const LRCLIB = 'https://lrclib.net/api';
const cache = new Map();

// Lookalike letters from other alphabets that turn up in some lyric files ("nеver" with a Cyrillic е):
// in a Latin line they render in a fallback font, so they become the Latin letter they look like.
const LOOKALIKE = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'һ': 'h', 'ӏ': 'l',
  'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'І': 'I', 'Ј': 'J', 'Ѕ': 'S',
  'ο': 'o', 'α': 'a', 'ν': 'v', 'ρ': 'p', 'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Χ': 'X', 'Υ': 'Y', 'Ζ': 'Z' };
const LOOK_RE = new RegExp('[' + Object.keys(LOOKALIKE).join('') + ']', 'g');

/** One tidy line: Latin lookalikes swapped in, one apostrophe (’), no stray spaces. */
export function tidyLine(text) {
  let t = text.normalize('NFC');
  // only in a line that's mostly Latin: a real Russian or Greek lyric keeps its letters
  const latin = (t.match(/[A-Za-z]/g) || []).length, other = (t.match(/[\u0370-\u03ff\u0400-\u04ff]/g) || []).length;
  if (other && latin > other) t = t.replace(LOOK_RE, (c) => LOOKALIKE[c]);
  return t.replace(/[\u2018\u02bc\u0060\u00b4']/g, '\u2019').replace(/\s+/g, ' ').trim();
}

/**
 * Parses LRC text into [{ time: ms, text }], sorted by time.
 * Handles multiple timestamps per line and the [offset:] tag.
 */
export function parseLrc(lrc) {
  const lines = [];
  let offset = 0;
  const tagRe = /\[(\d+):(\d+(?:[.:]\d+)?)\]/g;
  for (const raw of lrc.split(/\r?\n/)) {
    const off = raw.match(/^\[offset:\s*([+-]?\d+)\]/i);
    if (off) { offset = Number(off[1]); continue; }
    const stamps = [...raw.matchAll(tagRe)];
    if (!stamps.length) continue;
    const text = tidyLine(raw.replace(tagRe, ''));
    for (const [, m, s] of stamps) {
      const time = (Number(m) * 60 + Number(s.replace(':', '.'))) * 1000 - offset;
      lines.push({ time: Math.max(0, time), text });
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) }); // a stalled lookup gives up instead of leaving the screen waiting
  if (res.status === 404) return null;
  if (!res.ok) throw Object.assign(new Error(`Lyrics service error ${res.status}`), { answered: true });
  return res.json();
}

function toResult(rec) {
  if (!rec) return null;
  if (rec.instrumental) return { kind: 'instrumental', lines: [] };
  if (rec.syncedLyrics) return { kind: 'synced', lines: parseLrc(rec.syncedLyrics) };
  if (rec.plainLyrics) {
    return { kind: 'plain', lines: rec.plainLyrics.split(/\r?\n/).map((text) => ({ time: null, text: tidyLine(text) })) };
  }
  return null;
}

/** Names to look a song up under: the main artist alone, else the full credit, then its first name. */
function artistNames(track) {
  if (track.artist) return [track.artist];
  const all = track.artists || '';
  return [...new Set([all, all.split(',')[0].trim()])].filter(Boolean); // "Tyler, The Creator" is one name, "A, B" is two
}

/**
 * Finds lyrics for a track. Returns { kind: 'synced'|'plain'|'instrumental'|'none', lines }.
 * Throws when the service can't be reached, so "no lyrics" always means it looked and found none.
 */
export async function findLyrics(track) {
  const key = track.id || `${track.artists}|${track.name}`;
  if (cache.has(key)) return cache.get(key);

  let result = null, failed = null;
  const ask = async (path, query) => {
    try {
      return await getJson(`${LRCLIB}/${path}?${new URLSearchParams(query)}`);
    } catch (e) {
      if (!e.answered) throw e; // stalled or offline: asking again right away would only double the wait
      failed = e;
      return null;
    }
  };
  const good = () => result && result.kind !== 'plain';

  // 1) Exact match on title/artist/album/duration.
  for (const artist of artistNames(track)) {
    if (good()) break;
    result = toResult(await ask('get', {
      track_name: track.name, artist_name: artist, album_name: track.album || '', duration: String(Math.round(track.durationMs / 1000)),
    })) || result;
    if (failed) break;
  }

  // 2) Fuzzy search, preferring synced results with a close duration.
  for (const artist of artistNames(track)) {
    if (good()) break;
    const hits = (await ask('search', { track_name: track.name, artist_name: artist })) || [];
    const secs = track.durationMs / 1000;
    const best = hits
      .filter((h) => h.syncedLyrics && Math.abs((h.duration || secs) - secs) < 8)
      .sort((a, b) => Math.abs(a.duration - secs) - Math.abs(b.duration - secs))[0];
    result = toResult(best) || result || toResult(hits.find((h) => h.plainLyrics));
  }

  if (!result && failed) throw failed;
  result ||= { kind: 'none', lines: [] };
  if (!failed || result.kind === 'synced') cache.set(key, result);
  return result;
}
