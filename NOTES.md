# kopiskopi: how it fits together

Static site, plain ES modules, no build step. Deployed by Vercel straight from the
working branch, so every push updates https://kopiskopi.vercel.app/ (and the demo).

## Pages
- `index.html` + `style.css`: landing page (welcome/connect), the stage, the toolbar
  ("bar"), the jukebox drawer (scene picker), menu, shortcuts dialog.
- `mini.html` + `js/mini.js`: the small player used by the Mac app's menu bar.
- `desktop/`: the Electron Mac app. It loads scene files from the live site (cached,
  with a bundled fallback) and reads Spotify/Apple Music locally.

## Runtime (js/)
- `app.js`: the controller. Landing page wiring, Spotify connect, demo mode
  (`startDemo`, `playSong`), the toolbar actions table, keyboard shortcuts, the
  jukebox picker, the preview on the landing page. Owns `state` and the clock
  (`positionMs`, `loop`).
- `engine.js`: drives the active scene from the clock. Prepares lines
  (`prepareLines`: censoring, chorus/repeat/gap flags, durations) and calls the
  scene hooks: `onTrack, onLine, onWord, onBeat, onTick, onPause, onReset, destroy`.
- `demo.js`: the demo playlist (iTunes cover + LRCLIB synced lyrics, fetched live)
  and a stand-in song when lookups fail.
- `store.js`: saved settings and sign-in; falls back to memory when the browser blocks storage.
- `lyrics.js`: LRCLIB lookup. Throws when the service can't be reached (the app retries); `none` means it really found nothing. `spotify.js`: PKCE auth + now-playing poll.
- `beat.js`: infers a beat grid from line timings. `moods.js`: song mood, word
  reactions (hearts, rain, …) laid over every scene, and song words for names.

## Scenes (js/scenes/)
- `index.js`: the jukebox list (`GROUPS`/`SCENES`) and `loadScene(id)`.
- `lib.js`: shared kit. `el, css, lyric(box, line, opts)` (fits and stages a line,
  word lighting, hero word), `canvas`, `coverAmbient`, `songPlaces`, `emerge`, …
- Scenes in the jukebox: `mashup` (cuts between the others), `turntable` (Hi-Fi:
  record, receiver, sleeve, phone running `chat.js`), `home` (At Home: rooms from
  `typewriter.js` writing desk, `magnets.js` fridge, `sticky.js` corkboard),
  `popups` (Back in '99), `ticker` (Breaking News, TV broadcast), `subway` (Night Train).
- Camera pattern (Night Train, Breaking News): a fixed-size "world" div scaled and
  translated to frame a rect (`frame/shoot`), so framing is computed from the viewport.

## Rules of the house
- Each lyric line lives in one place on screen; the scene leads, the words sit in it.
- `prefers-reduced-motion` respected everywhere.
- Real Spotify mode and demo share the same engine path: anything the demo does must
  come from `ctx`/engine data, not demo-only globals.

## Checking
Playwright scripts (kept outside the repo) serve the repo at `http://kk.test/` and
open `?demo&scene=<id>&song=<n>&t=<sec>`: readability (active line visible, big
enough, not covered), overlap, one-place-only, word timing, frame rate.
Screenshots for the overnight pass: `screenshots/before`, `screenshots/after`.
