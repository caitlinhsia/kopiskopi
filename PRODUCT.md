# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- The owner, listening on their own laptop.
- Friends they share it with, each connecting their own Spotify account.
- Eventually anyone, publicly. (Undecided: Spotify apps in Development mode only allow listed users, so public use needs Spotify's extended quota approval or another sign-in arrangement.)

Their situation: music is already playing in Spotify, and they want to watch the words to the song as it plays.

## Product Purpose

kopiskopi shows the lyrics of whatever is playing on Spotify, timed to the song. Each design is its own small animated scene (a group chat, a record player, burning paper, and so on), not just a different text style. Success is people leaving it open because watching the song play out is fun.

## Positioning

Other lyrics apps change fonts and colours. In kopiskopi, each song becomes a little scene: lyrics arrive the way they would in that world, such as texts with typing dots, letters falling as dominoes, or a pane of glass shattering.

## Operating Context

- Spotify plays elsewhere (phone, desktop app, speaker). kopiskopi reads the current track and position through the Spotify Web API (PKCE sign-in, no server) and polls every few seconds.
- Timed lyrics come from LRCLIB (lrclib.net). Some songs only have untimed lyrics, which are spread evenly across the song; some have none, or are instrumental.
- Spotify no longer gives apps tempo or loudness data. A beat grid and an "energy" level are inferred from the lyric timestamps, and word timings are placed on that grid.
- A demo mode plays an original song without Spotify.
- Plain static HTML/CSS/JS, no build step; deployable to GitHub Pages.

## Capabilities and Constraints

- 55 planned scenes in jukebox groups, picked from a jukebox-style menu or shuffled to a new scene every song. Scenes get line, word, beat, energy and pause events.
- Repeated lines are treated as the chorus and get bigger moments; instrumental gaps get their own animation.
- Sync offset, fullscreen and keyboard controls.
- Users must bring their own Spotify app Client ID (Development mode).
- Lyrics are fetched live and never stored or redistributed.

## Brand Commitments

- Name: kopiskopi (from kopi, Southeast Asian coffee-shop coffee). The demo song is an original kopitiam song.
- Scenes must not recreate a specific existing app, game or brand, and Spotify's branding is not used beyond naming the service.

## Evidence on Hand

- Original demo song and lyrics: `js/demo.js`.
- No users, testimonials, press or usage numbers exist yet; none may be invented.

## Product Principles

1. The words always stay readable, however wild the scene.
2. Every scene is a world, not a font: lyrics arrive the way things happen in that world.
3. Movement is timed to the song: lines, words and the inferred beat drive the animation, so it never feels random.
4. Never repetitive: varied entrances and exits, bigger chorus moments, something to watch in instrumentals, and a new scene every song on shuffle.
5. It works on phones as well as laptops.

## Accessibility & Inclusion

- Lyrics must stay legible against every scene's background (contrast, size, time on screen).
- Phone layouts must be supported.
- Respect reduced-motion preferences where a scene's motion is not the lyric itself.
