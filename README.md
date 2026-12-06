# kopiskopi ☕

Synced lyrics for whatever you're playing on Spotify, in a design you choose.

Six designs to pick from (press **T** to cycle through them):

| Design | Look |
|---|---|
| **Glow** | Blurred, slowly drifting album art behind big bold lines, with the lines around the current one blurred for depth |
| **Karaoke** | Centred lines; the current line fills in left to right as it's sung |
| **Minimal** | Off-white page showing one serif line at a time, with the next line hinted below |
| **Vinyl** | A spinning record with the album art as its label (stops when you pause) |
| **Neon** | Synthwave grid with glowing, flickering text |
| **Paper** | Notebook paper and typewriter text, with a taped-on polaroid and a highlighter that follows the singing |

Colours come from the current album cover.

## How it works

- **Spotify Web API** (Authorization Code + PKCE, so no server or client secret) to read what's playing and how far into the song you are.
- **[LRCLIB](https://lrclib.net)**, a free, open database of time-synced lyrics. Spotify's public API doesn't provide lyrics, so they come from here. When only plain lyrics exist, they're shown unsynced; if none are found, it says so.
- Plain HTML/CSS/JS with no build step or dependencies.

## Setup

1. **Host it.** Either:
   - **GitHub Pages:** in the repo, go to *Settings → Pages → Source* and pick *GitHub Actions*. The workflow in `.github/workflows/pages.yml` publishes the site on every push to `main`.
   - **Locally:** run `python3 -m http.server 8000` in this folder and open `http://127.0.0.1:8000/`. Use `127.0.0.1`, not `localhost`, because Spotify no longer accepts `localhost` redirect URIs.
2. **Create a Spotify app** at <https://developer.spotify.com/dashboard>:
   - Add the **Redirect URI** that the app's welcome screen shows (your site's address, e.g. `https://<you>.github.io/kopiskopi/`).
   - Tick **Web API**.
   - While the app is in *Development mode*, add each Spotify account that will use it under *User Management*.
3. Open the site, paste the app's **Client ID**, and click **Connect Spotify**.

To try it without Spotify, click **Try the demo** or open the site with `?demo` on the end.

## Controls

Move the mouse to show the control bar; it hides after 3 seconds.

| Key | Action |
|---|---|
| `T` | Next design |
| `←` / `→` | Shift lyrics 0.25s earlier / later (if they're out of sync) |
| `+` / `-` | Bigger / smaller text |
| `F` | Fullscreen |

## Files

```
index.html       page structure
style.css        base layout + all six designs (body.theme-*)
js/app.js        playback clock, rendering, controls
js/spotify.js    Spotify login (PKCE) + currently-playing
js/lyrics.js     LRCLIB lookup + LRC parser
js/demo.js       demo song (original lyrics)
```

### Adding a design

1. Add `{ id: 'mytheme', name: 'My Theme' }` to `THEMES` in `js/app.js`.
2. Add `.theme-mytheme …` rules to `style.css`. Each lyric line is a `.line` containing a `.t` span, and gets these hooks:
   - classes `.active`, `.past`, `.next`
   - `--d`: distance from the active line (0–6)
   - `--p`: progress through the active line (0–1)
