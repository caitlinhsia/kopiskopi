# kopiskopi ☕

Synced lyrics for whatever you're playing on Spotify, acted out as little
animated scenes instead of scrolling text: texts arriving in a group chat,
a voicemail transcribing itself, words circling a record, a pane of glass
breaking, fireworks spelling the line.

There are 49 scenes in the jukebox, in groups A to H, plus **Mashup**,
which moves through the scenes as the song goes, changing at each new
section (into and out of the chorus, at instrumental breaks).

Colours come from the current album cover. Spotify's API gives no tempo
or loudness, so the beat is inferred from the lyric timings and the words
are lined up with it.

## Try it

Open the site and press **Watch the demo song**, or add `?demo` to the
address. The demo plays real songs (Laufey, Steve Lacy, Olivia Rodrigo,
Dominic Fike, Malcolm Todd, Tyler, The Creator and SZA) on a silent clock: the cover comes from Apple's
public iTunes search and the synced words from LRCLIB, both looked up in
the browser, so no lyrics are stored in this repo.

## Mac app

[Download kopiskopi for Mac](https://github.com/caitlinhsia/kopiskopi/releases/latest/download/kopiskopi-mac.dmg).
It follows whatever's playing in Spotify or Apple Music on the Mac, with no
login: it asks the apps directly (AppleScript), so there's no Spotify
developer app or user list involved. It only sees music playing on that Mac.

Click the menu bar icon (two little bars) for a dropdown with just the line
being sung. Right-click it for **Lyrics on the desktop**, which puts the
scenes behind your desktop icons like a wallpaper, a new scene every song.
Closing the big window keeps kopiskopi in the menu bar; quit from its menu.

Scenes update on their own: the app loads them from the website each time
(keeping a copy for when you're offline), so new scenes and fixes show up
without a new download. A new download is only needed when the desktop side
itself changes; the app then shows a notification and a **Download the new
version** item in the menu bar menu. To announce one, bump `version` in
`desktop/package.json` and `mac` in `app-version.json` together.

The app isn't signed with a paid Apple developer account, so the first time,
macOS says it can't check it: go to System Settings → Privacy & Security and
press **Open Anyway**. macOS then asks whether kopiskopi may see what Spotify
or Music is playing; say OK.

The app lives in `desktop/` (Electron). `.github/workflows/desktop.yml`
builds it on a Mac and publishes it as the *kopiskopi for Mac* release on
every push. To run it from source on a Mac: `cd desktop && npm install && npm start`
(from source it always uses the files on disk, not the website).

## Libraries

Bundled in `vendor/` and loaded only by the scenes that use them (see
`vendor/README.md`): GSAP, three.js (the Night Drive scene), lottie-web and
Rive. Fonts come from Google Fonts as variable fonts where available, so
weights can animate (the Word Wall's words swell as they're sung).

## Use it with your Spotify

1. Create an app at <https://developer.spotify.com/dashboard>, add the
   Redirect URI the welcome screen shows, and tick **Web API**. While the
   app is in Development mode, add each Spotify account that will use it
   under *User Management*.
2. Paste the app's **Client ID** on the welcome screen and press
   **Connect Spotify**. You can share a link that fills the ID in for
   friends.

Locally: run `python3 -m http.server 8000` and open `http://127.0.0.1:8000/`
(Spotify doesn't accept `localhost` redirect URIs).

## Keys

| Key | Action |
|---|---|
| `S` | Open the jukebox |
| `N` / `P` | Next / previous scene |
| `[` / `]` | Previous / next song (demo) |
| `R` | Shuffle: a new scene every song |
| `←` / `→` | Words earlier / later, if they're out of sync |
| `F` | Fullscreen |
| `?` | Shortcuts |

## How it's built

Plain HTML, CSS and ES modules, no build step.

```
index.html          welcome screen, stage, controls, jukebox
style.css           page and controls
js/app.js           playback clock, welcome, controls, demo playlist
js/engine.js        drives the current scene: lines, words, beat, ticks
js/beat.js          fakes a beat grid from the lyric timings
js/spotify.js       Spotify login (PKCE) and what's playing
js/lyrics.js        LRCLIB lookup and LRC parser
js/demo.js          demo playlist and lookups
js/scenes/index.js  the jukebox: every scene, grouped
js/scenes/lib.js    shared helpers (fitting text, writing, canvases)
js/scenes/*.js      one file per scene
```

A scene is `(root, ctx) => ({ onLine, onWord, onBeat, onTick, onPause,
onTrack, onColors, destroy, meta })`. The engine calls `onLine` as each
lyric line starts, `onWord` as each word lands on the beat, and `onTick`
every frame (`dt` in seconds).
