# Overnight log: making the demo unforgettable

Everything below is live on https://kopiskopi.vercel.app/ (the working branch deploys on push).
One change per commit. Screenshots: `screenshots/before/` and `screenshots/after/`, every scene at
1440×900, 1040×992, 768×1024 and 390×844, each at two moments of "drop dead" (30 s and 62 s).
File names match, e.g. `before/subway-1040x992-t62.jpg` ↔ `after/subway-1040x992-t62.jpg`.

Note: Night Train's rebuild (ticket machine, station and train shots, no stacked half-faded panels)
and Breaking News moving back onto a TV in a studio landed just before this run, so the "before"
shots already show them.

## What changed

### P0: framing and clipping
| Change | Commit | Compare |
|---|---|---|
| Breaking News: whole graphic in frame on phones, closer on squarish screens | 2e6a16b | `ticker-390x844-*`, `ticker-1040x992-*` |
| Hi-Fi: the radio text wraps instead of scrolling off, more margin on phones | 44af28b | `turntable-390x844-t62` |
| Fridge (At Home): the object carrying the line is the hero of the shot, the camera closes in on the leftovers tub | 4896c28, b7e06c4 | `home-768x1024-*`, `home-1440x900-*` |

### P0: readability
| Change | Commit | Compare |
|---|---|---|
| Hearts keep out of the lyric's column; the big heart is half as strong | f71f2bb | `*-t62` (the love line) |
| Upcoming (unsung) words never fall below 42% opacity, so they stay legible | 9f3e74a | `home-*`, `turntable-*` |
| Stacked phone notifications no longer overlap each other | 9f3e74a | `turntable-1440x900-t62` |
| Lines land on the vocal: each line reaches the scene a moment early (per-scene lead) | 2c0e030 | timing, not visible in stills |
| Dev-only lyric check: on localhost, or with `?lyriccheck`, the console warns when the sung line is off-screen, under 0.6 opacity or covered | 2c0e030 | `js/lyriccheck.js` |
| Jukebox: the current scene's pill stays dark with light text in every state | e9c649a | press S in the demo, hover the current pill |
| Word pops (love, shake, shine) grow less, so a word never runs into the next | 933703c | `subway-1040x992-t62` |
| Corkboard camera flash: half as bright and shorter, no white-out | 8d5ef36 | `mashup-1440x900-t30` (caught mid-flash before the fix) |
| Controls auto-hide after 2.5 s and come back on move, tap or Tab | 45b6aea | |

### P0: consistency
| Change | Commit |
|---|---|
| Writing desk: the diary and the postmark take their date from the calendar on the same desk | fad7cca |
| Phone: believable earlier timestamps (never the current minute again), no repeated contacts, a bigger pool of filler previews | 0fb7eae |
| Demo: Speed (0.75× / 1× / 1.25×) replaces "Sync the words", which only makes sense with real audio | 45b6aea |

### P1: demo polish
| Change | Commit |
|---|---|
| The demo opens on Mashup | dab29d2 |
| Cold open: every song starts with a pasted-on Now Playing card; the song chip flips to the new song | 489509f, c968770 |
| "No sound in the demo" sticker stays until the first interaction, with the call to action | d1418f2 |
| First-visit keyboard hint (S, N/P, Space), shown once (remembered in localStorage) | d1418f2 |
| Song scrubber on top of the toolbar: a tick per line; click, drag or arrow keys to seek | d1418f2 |
| Song list in the jukebox: every demo song with its cover | dab29d2 |
| Swipe sideways on touch to change scene | dab29d2 |
| Shortcuts list adds M (Mashup) and Esc; the demo pauses while it's open | 45b6aea |
| Emphasis picks the word that carries the line, never a filler ("the", "in", "about"…) | aa069ef |
| No word left alone on a line's last row; a late-loading font never makes a line spill | aa069ef |
| Repeated lines vary: a different word carries each repeat, and it never enters the same way twice in a row | 7f9e4a0 |
| Keyboard: after picking a scene with S, Space still pauses (focus used to land on the jukebox button) | d0e161e |

### P3: landing
| Change | Commit |
|---|---|
| The preview reads through its halftone (lighter dots, less grey); the tagline is no longer covered | c55fa37 |
| Real title, description, Open Graph/Twitter card with a scene still (`og.jpg`), brand favicon (`favicon.svg`) | 6eeb2aa |

## Quality gates
- **Console:** no errors or warnings on the landing page or the demo (the dev-only lyric check aside, which is off in production).
- **Lighthouse, landing page** (local server, no compression, so production should score higher): Performance 90, Accessibility 100, Best Practices 100, SEO 100.
- **Keyboard only:** Tab to "Try the demo" → Enter → S → arrows → Enter → N → ] → Space (pauses) → ? (shortcuts open, demo pauses) → Esc (closes, resumes). Tab while the toolbar is hidden brings it back with focus in it.
- **Reduced motion:** all six scenes show the sung line (on the record ring, the Nokia, the departures board, etc.) with entrances, flashes and camera swoops turned off.
- **10-minute run:** Mashup over 4 songs: JS heap 1.4 → 4.0 MB after garbage collection, event listeners flat at 151, page nodes moving with the scene (2,200–3,600) rather than climbing, no page errors and no stuck animations. The small heap creep is worth watching on longer runs.
- **Spotify mode:** tested with mocked Spotify "now playing" and LRCLIB lyrics through the real code path (stored token, poll, lyric lookup): lines play in the scene, Sync shows and Speed is hidden.

## Skipped, and why
- **New scenes (Kopitiam, Karaoke, a separate group chat, a separate corkboard).** Earlier this project you asked to cut and merge scenes ("quality over quantity"), so the jukebox went from 56 scenes to 6. Adding four more would undo that. The corkboard the landing page promises lives inside At Home (red string, pinned cards), so the copy stays true. The group chat lives inside Hi-Fi.
- **Renaming Hi-Fi.** The radio and record player are its anchors after the rebuild, so the name fits.
- **Share PNG button, Nokia easter egg, end-of-track beats per scene.** Lower value than the fixes above; listed under next steps.
- **Mashup "channel flip" between every scene.** Mashup already cuts between scenes every 1–2 lines with its own wipes; a separate flip effect felt like clutter.
- **One fixed type system per scene.** Mixed faces inside a line are a deliberate part of the look you asked for ("differing fonts"). Each scene keeps its own display face; the mix is limited to the emphasised word.

## Known rough edges
- Night Train: on some cameras the train's LED sign is cropped at the edge (scenery, never the sung line).
- Back in '99's web-search path shows its line a little later than the other scenes (the cursor types and clicks first).
- At Home builds a lot at the start of a song; slow phones may stutter for the first second.

## What I'd do next
1. A short end-of-song beat in each scene (record lifts, train departs, TV cuts to static, phone locks).
2. A "Share this moment" button that saves the current frame as a PNG with a small watermark.
3. Turn the dev lyric check into an automated test that sweeps every scene at the four sizes on each push.
4. Lazy-build At Home's rooms so the first second is lighter on phones.
5. Make the landing preview cycle through all six scenes with their names, so people see the range before clicking.


---

# Quality pass, night 2: the six scenes, director's cut

No new scenes, props or features tonight: every change re-frames, re-lights,
re-times or fixes something that was already there.

## The shot audit (`tools/audit.js` → `audit-report.html`)
- Run: `node tools/audit.js` (env: `SCENES`, `SONGS` 0–6, `SIZES`, `SPEED`, `SECS`, `WORKERS`).
  It serves the repo locally, plays each demo song through each scene, and every
  500 ms checks the line being sung: on screen (≥90% of its words in view),
  opaque (≥0.85), not covered (a 5×3 grid of `elementsFromPoint`), and contrast
  ≥4.5:1 measured from screenshot pixels. For Hi-Fi it also checks staging: at
  most one prop over 5% of the screen, and the hero at ≥70% of the area or ≥85%
  of the shorter side (a phone counts by its long side).
- The report groups failing thumbnails by scene, size and failure type.
  It, its frames and the tool are kept out of the Vercel deploy (`.vercelignore`).
- **It runs at 2×, not 4×.** At 4× most lines end before a scene's entrance
  move has landed, so nearly every sample was "line still arriving" and nothing
  got checked. 2× still covers the whole playlist in about two hours.
- A line counts from 600 ms after it starts (it's allowed to arrive), and a
  cut in progress skips the Hi-Fi staging checks.

## What changed (one commit each, newest last)
| Change | Commit |
|---|---|
| Audit tool, report, engine hook (`?audit`) | 5df1a98 and earlier |
| Particles keep out of the lyric (tears and embers fall in side columns, glints avoid it); a scene can host them behind its hero | af28ea8 |
| Line breaks balanced: no lonely one-word rows | 3c318c9 |
| **Hi-Fi rebuilt: one component per shot, full screen.** Record (line round the top), receiver (display + volume knob turning on the beat), sleeve, phone (the group chat), album art (chorus). Picked by line type, never the same twice running, clean pushed cuts, no props peeking in | 1335ba3 |
| Night Train: closer on the LED signs; the door shot keeps the line on the train's sign; dot-font apostrophes kerned; on tall screens the board sits nearer the middle | 4dbb061 |
| Word reactions never hide the sung word (the "dark" reaction faded "night" in from invisible) | 91f89e0 |
| Hi-Fi record fills a phone screen, no plinth band | f5bf8b3 |
| Hi-Fi contact sheets: `screenshots/hifi/contact-1440x900.png`, `contact-500x900.png` | b3a4710 |
| At Home fridge: camera measures centred boxes (the tub was cropped off the left on phones), never crops the subject, centres the freezer on tall screens, frames the door magnets themselves, spreads shelf words over two shelves on wide screens; darker label and red-note ink | 4b88252 |
| Writing desk: the camera eases in on the diary entry being written (it was a corner of a blank spread) | bb61d8c |
| Corkboard closes in on Polaroid captions; bigger writing on eggs and oranges | b5182bf |
| Back in '99: an incoming text's words wait faint (the inbox was blank while the line was sung); camera in on the Nokia screen; Solitaire cascade behind the line; darker pink | 0b0878d |
| Fridge: the resize observer's first callback reset the camera to the wide door just after the line framed its words: fixed | 5550bff |
| Mashup: a cut every two lines (three for quick runs, one now and then on a chorus); the standalone chat leaves the pool (it plays inside Hi-Fi) | d95dfcf |
| At Home: no door-frame strip on the edge of the room in shot | ff30c06 |
| Night Train: dark glass behind the window reflection, darker line-colour card, door walk half a second quicker | 5480736 |
| Hi-Fi record fills a tablet held upright (768×1024) | a53fe17 |
| Earlier tonight: "No sound" sticker leaves after 20 s or the first song change; Use my Spotify first in the phone menu, in pink; landing jukebox list on a cream card; landing copy names scenes in the list; Night Train station names fit their sign | bd3b715 and before |

## Quality gates
- **Console:** no errors. The only messages are images this sandbox can't download (connection reset) and the dev-only lyric check.
- **Keyboard only:** passes (Tab → Try the demo → S → pick → N → ] → Space → ? → Esc).
- **Reduced motion:** every scene shows the sung line, still and calm.
- **10-minute soak (Mashup):** heap 3.5 → 4.1 MB, listeners flat at 149, no page errors.
- **Audit:** see the table below.

### Audit, before and after (7 songs × 6 scenes × 4 sizes, about 8,500 samples each)
| Scene | Start of night | End of night |
|---|---|---|
| At Home | 54% of samples failing | 17% |
| Hi-Fi | 24% | 19% in the full run, of which 251 were one staging check at 768×1024 (the record 83% of the short side, under the 85% bar), fixed after the run: about 3% |
| Mashup | 25% | 17% |
| Back in '99 | 24% | 13% |
| Night Train | 10% | 7% |
| Breaking News | 0% | 0% |
| **All** | **23%** (1,857 of 8,210) | **12%** (1,086 of 8,748), about 10% with the Hi-Fi fix |

Reports: `screenshots/night2/audit-before/audit-report.html` and `screenshots/night2/audit-after/audit-report.html`
(thumbnails shrunk to keep the repo small; `node tools/audit.js` regenerates a full one at the repo root).
The goal was zero; it isn't there. What's left, by type: contrast (mostly At Home's paper
treatments and Mashup's scenes over busy photos), lines still being typed (missing for the first second),
and frames caught mid camera move (offscreen/covered). The end-of-night run also lost three
Breaking News runs and one Night Train run at 500×900 when the browser crashed under load.


## Couldn't fix tonight
- **Breaking News on a phone:** the TV stays 16:9, so on a portrait screen it's a band with dark above and below. A real fix re-lays the broadcast graphics for portrait. That's a bigger job than a polish pass.
- **Hi-Fi inside Mashup:** in one capture a faint copy of the previous line sat over the record for a couple of seconds. I couldn't reproduce it in four runs, so it isn't fixed.
- **Typed lines** (the typewriter, the Nokia compose screen, the search box) build up letter by letter, so the audit sees part of the line for the first second. That's the point of those shots, so I left them as they are.

## Top 5 things still bugging me
1. Breaking News in portrait (above).
2. Fridge shelf shots with many short words: on a tall phone the jars stack into a column and each word is small.
3. Night Train's camera is mid-move in some samples, so a board or sign is briefly cut at the edge.
4. Back in '99 opens on a wide desk for the intro of some songs, with the monitor small and nothing to read yet.
5. The "before" and "after" audits used slightly different measuring (the after counts a line's box as its words, not their holder), so compare the per-scene percentages loosely.

## Round 3: intentional text, held words, morphs, map, fridge

| Change | Commit |
|---|---|
| Held words: drawn-out words get more time; while held, the word swells a little and a bar fills under it for exactly as long as it's sung | Held words show how long they're sung |
| Every name and message comes from the song (title, artist, album, words, lines): chat contacts and messages, '99 screen names, windows and emails, news headlines and handles, train posters and line, corkboard clippings, desk memos, radio stations. Rude words and ad-libs never become names; the playlist's album name wins over the store's guess | Every name and message comes from the song |
| Back in '99: pager cut; windows come off a shuffled deck so none repeats until every kind has had a turn; the error pile only on the first chorus line | Back in '99: cut the pager, stop repeating itself |
| Hi-Fi: shape-morph cuts (knob → record, label ↔ cover, label → sleeve's little cover, rectangle ↔ rectangle) and a walking map on the phone (song-named streets, walking to the title) | Hi-Fi: pieces turn into each other, and the phone walks a map |
| Fridge: magnets start jumbled and slide into the line as it's sung; chorus = magnets → door opens on a tidy fridge, the drawer slides out with the line on an angled note → drawer shuts, the line on eggs that turn round word by word. Drawing, menu, freezer tub, leftovers and floating food cut | Fridge: rearranging magnets, then open up: drawer, then eggs |

Audit (Hi-Fi, At Home, Back in '99 × songs 2 and 4 × 1440×900 and 500×900): 19 failing samples of about 200 (10%), no console errors. At Home is down from 17% to 11%; the rest are mid-cut frames and the group chat's bubble fade-in.

## Round 4

- The last made-up lines (contact notes, playlists, calendar, weather place, '99 monitor note, mixtape, forum posts, banner ads, chat rooms, Nokia texts, corkboard tags, map labels, ticket venue) now come from the song.
- Breaking News on phones: the camera fills a tall screen with a full-height vertical slice of the TV, and every graphic is laid out inside it. Words are several times bigger; wide screens unchanged.
- Writing desk: closer on the page; the margin pen adds ♡ or !! and never rewrites a word of the lyric.
- Still open: a typed line counts as "missing" for the moment before its first letter is struck; Hi-Fi's group chat bubble is briefly faint while it fades in.
