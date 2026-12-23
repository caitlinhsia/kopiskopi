// Album art that doesn't sit still. A scene that shows the cover asks for an
// art cycler; at each new section of the song (into or out of the chorus,
// after a gap, or every few lines of a long verse) it hands back a fresh
// picture: sometimes the song's own cover, sometimes another of the artist's
// album covers, each with its own look (a crop, a tilt, a flip, a colour
// treatment) so four minutes of one square never gets dull.
//
// The chorus always comes back to the song's own cover, so the picture
// returns when the hook does.

import { pick, chance, rand } from './lib.js';

const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const byArtist = new Map();

const BAD_ALBUM = /soundtrack|original (motion picture|cast|score)|music from|karaoke|tribute|lullaby|piano versions/i;
const bare = (t) => norm((t || '').replace(/\s*[([](feat|with|ft)\.?[^)\]]*[)\]]/gi, ''));

/**
 * The store's id for the track's artist. Two artists can share a name (the guitarist Steve Lacy and the
 * jazz saxophonist), so it's found through the song itself: the hit whose title matches is by the right one.
 */
async function artistIdFor(track, artist) {
  if (track.itunesArtistId) return track.itunesArtistId;
  const q = new URLSearchParams({ term: `${artist} ${track.name || ''}`.replace(/[?!#&]/g, ' '), entity: 'song', limit: '15' });
  const r = await fetch(`https://itunes.apple.com/search?${q}`);
  if (!r.ok) return null;
  const { results = [] } = await r.json();
  // "Tyler, The Creator" has a comma in it, so the full artists string is matched from its start, not split
  const all = norm(track.artists);
  const byName = results.filter((x) => norm(x.artistName) === norm(artist) || (norm(x.artistName).length > 3 && all.startsWith(norm(x.artistName))));
  const hit = byName.find((x) => bare(x.trackName) === bare(track.name)) || byName.find((x) => track.album && norm(x.collectionName) === norm(track.album));
  return hit?.artistId || null;
}

/** Other album covers by the track's main artist, 600px, the track's own first. */
export function coversFor(track) {
  if (!track) return Promise.resolve([]);
  const own = track.artUrl ? [track.artUrl] : [];
  const artist = (track.artists || '').split(/,|&| feat\.? | x /i)[0].trim();
  if (!artist) return Promise.resolve(own);
  if (track.original) return Promise.resolve(own); // kopiskopi's own songs: there are no other records to show
  const key = artist + '|' + (track.itunesArtistId || track.name || '');
  if (!byArtist.has(key)) {
    byArtist.set(key, artistIdFor(track, artist)
      .then((id) => {
        // no sure match: only the song's own cover, never a stranger's records
        if (!id) return [];
        const q = new URLSearchParams({ id: String(id), entity: 'album', limit: '40' });
        return fetch(`https://itunes.apple.com/lookup?${q}`)
          .then((r) => (r.ok ? r.json() : { results: [] }))
          .then(({ results = [] }) => results
            .filter((r) => r.wrapperType === 'collection' && r.artistId === id && r.artworkUrl100 && (r.trackCount || 0) >= 4
              // the artist's own records only: no soundtracks, cast albums or compilations
              && !/various artists/i.test(r.collectionArtistName || '') && !BAD_ALBUM.test(r.collectionName || ''))
            .map((r) => r.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.')));
      })
      .catch(() => []));
  }
  return byArtist.get(key).then((list) => {
    const seen = new Set(own.map((u) => u.replace(/\/\d+x\d+bb\./, '/')));
    const rest = list.filter((u) => { const k = u.replace(/\/\d+x\d+bb\./, '/'); if (seen.has(k)) return false; seen.add(k); return true; });
    return [...own, ...rest.slice(0, 8)];
  });
}

// Colour treatments. All plain CSS filters, so they work on <img>, a
// background and an SVG <image> alike.
export const GRADES = {
  plain: 'none',
  mono: 'grayscale(1) contrast(1.15)',
  ink: 'grayscale(1) contrast(1.8) brightness(1.05)',
  sepia: 'sepia(0.75) contrast(1.05) brightness(0.95)',
  faded: 'saturate(0.55) contrast(0.85) brightness(1.1)',
  punchy: 'saturate(1.7) contrast(1.15)',
  cold: 'grayscale(0.4) hue-rotate(185deg) saturate(1.4) brightness(0.9)',
  warm: 'sepia(0.35) saturate(1.5) hue-rotate(-12deg)',
  night: 'grayscale(0.3) brightness(0.7) contrast(1.2) hue-rotate(200deg) saturate(1.3)',
  duo: 'grayscale(1) sepia(1) hue-rotate(300deg) saturate(3) contrast(1.1)',
};
const MOOD_GRADES = {
  sad: ['mono', 'faded', 'cold', 'night', 'sepia'],
  love: ['warm', 'faded', 'duo', 'sepia', 'plain'],
  heat: ['punchy', 'warm', 'ink', 'duo', 'plain'],
  party: ['punchy', 'duo', 'plain', 'ink', 'warm'],
};
const ALL = Object.keys(GRADES);

/**
 * One look: { grade, filter, rotate (deg), scale, x, y (crop focus, %), flip }.
 * `tilt` caps the rotation for scenes where a big angle would look broken.
 */
export function look({ mood, tilt = 4, plain = false } = {}) {
  if (plain) return { grade: 'plain', filter: 'none', rotate: 0, scale: 1, x: 50, y: 50, flip: false };
  const grade = pick(mood && MOOD_GRADES[mood] && chance(0.75) ? MOOD_GRADES[mood] : ALL);
  const zoom = chance(0.45);
  return {
    grade,
    filter: GRADES[grade],
    rotate: chance(0.6) ? +rand(-tilt, tilt).toFixed(1) : 0,
    scale: zoom ? +rand(1.25, 1.8).toFixed(2) : +rand(1.02, 1.1).toFixed(2),
    x: zoom ? Math.round(rand(20, 80)) : 50,
    y: zoom ? Math.round(rand(20, 80)) : 50,
    flip: false, // mirrored covers read backwards, so never
  };
}

/** The transform string for a look, for an element whose box clips it. */
export const lookTransform = (l) => `rotate(${l.rotate}deg) scale(${l.flip ? -l.scale : l.scale}, ${l.scale})`;

/** Applies a look to an element inside an overflow:hidden frame. */
export function applyLook(e, l, { ms = 900 } = {}) {
  e.style.transition = `filter ${ms}ms ease, transform ${ms * 1.4}ms cubic-bezier(.22,1,.36,1), transform-origin ${ms}ms ease`;
  e.style.filter = l.filter;
  e.style.transformOrigin = `${l.x}% ${l.y}%`;
  e.style.transform = lookTransform(l);
}

/**
 * A cycler for one scene. `show(url, look, info)` is called with the picture
 * and look to put up. Call .track() from onTrack (and once at start) and
 * .line(line) from onLine. Options:
 *   every: lines in one stretch before a change (default 4)
 *   tilt:  biggest rotation in degrees
 *   alts:  false to stay on the song's own cover and only change the look
 */
export function artCycler(ctx, show, { every = 4, tilt = 4, alts = true } = {}) {
  let urls = [], i = 0, since = 0, lastChorus = null, token = 0;
  const mood = () => ctx.song?.mood;
  const put = (url, l, info = {}) => { if (url) show(url, l, info); };
  const self = {
    get urls() { return urls; },
    track() {
      const mine = ++token;
      const t = ctx.track;
      urls = t?.artUrl ? [t.artUrl] : [];
      i = 0; since = 0; lastChorus = null;
      put(urls[0], look({ plain: true }), { first: true });
      if (alts && t) coversFor(t).then((list) => { if (mine === token && list.length) urls = list; });
    },
    line(line) {
      // the cover can arrive after the track starts: pick it up on the next line instead of staying blank
      if (!urls.length && ctx.track?.artUrl) {
        const mine = token, t = ctx.track;
        urls = [t.artUrl];
        put(urls[0], look({ plain: true }), { first: true });
        if (alts) coversFor(t).then((list) => { if (mine === token && list.length) urls = list; });
        return;
      }
      if (!urls.length || !line) return;
      const chorus = !!line.isChorus;
      since += 1;
      const turn = lastChorus !== null && chorus !== lastChorus && !line.isGap;
      const seam = turn || (line.isGap && since > 1) || since >= every;
      if (!line.isGap) lastChorus = chorus;
      if (!seam) return;
      since = 0;
      if (chorus || urls.length < 2) {
        // the hook brings the real cover back, with a new look
        i = 0;
        put(urls[0], look({ mood: mood(), tilt }), { chorus });
      } else {
        // otherwise any other picture than the one up now
        let n = i;
        while (n === i) n = Math.floor(Math.random() * urls.length);
        i = n;
        put(urls[i], look({ mood: mood(), tilt }), { alt: i > 0 });
      }
    },
  };
  return self;
}

/** Warms the browser cache so a swap doesn't flash empty. */
export function preload(url) {
  return new Promise((ok) => { const im = new Image(); im.onload = im.onerror = () => ok(url); im.src = url; });
}

/**
 * Two stacked layers inside `box` (which should clip: overflow hidden) that
 * crossfade from one picture and look to the next. Returns show(url, look).
 */
export function artFrame(box, { ms = 1100, cls = 'kk-art' } = {}) {
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  const layer = () => {
    const d = document.createElement('div');
    d.className = cls;
    Object.assign(d.style, { position: 'absolute', inset: '0', background: 'center / cover no-repeat', opacity: '0', willChange: 'transform, opacity' });
    box.prepend(d);
    return d;
  };
  const a = layer(), b = layer();
  let top = a, n = 0;
  return async (url, l) => {
    const mine = ++n;
    await preload(url);
    if (mine !== n) return;
    const next = top === a ? b : a;
    next.style.transition = 'none';
    next.style.backgroundImage = `url("${url}")`;
    next.style.filter = l.filter;
    next.style.transformOrigin = `${l.x}% ${l.y}%`;
    // start a touch off the final look, so the new picture settles in
    next.style.transform = `rotate(${l.rotate * 0.5}deg) scale(${(l.flip ? -1 : 1) * l.scale * 1.06}, ${l.scale * 1.06})`;
    next.style.zIndex = '1'; top.style.zIndex = '0';
    void next.offsetWidth;
    next.style.transition = `opacity ${ms}ms ease, transform ${ms * 2.2}ms cubic-bezier(.22,1,.36,1)`;
    next.style.opacity = '1';
    next.style.transform = lookTransform(l);
    const old = top;
    top = next;
    setTimeout(() => { if (top !== old) old.style.opacity = '0'; }, ms);
  };
}
