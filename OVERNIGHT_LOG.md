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
