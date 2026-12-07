// What's playing on this Mac, without any login: asks the Spotify and Apple
// Music apps directly over AppleScript. Each app is only asked if it's
// already running (checked with pgrep), so nothing gets launched and Macs
// without one of the apps never see a "Where is Spotify?" dialog.
const { execFile } = require('child_process');

const run = (cmd, args, timeout = 3000) => new Promise((resolve) => {
  execFile(cmd, args, { timeout }, (err, stdout, stderr) => resolve({ err, out: String(stdout || '').trim(), errOut: String(stderr || '') }));
});
const isRunning = async (name) => !(await run('pgrep', ['-x', name], 1500)).err;

// Fields come back one per line; song titles don't contain line breaks.
const SPOTIFY = `
tell application "Spotify"
  set pState to player state as string
  if pState is "stopped" then return "stopped"
  set t to current track
  return pState & linefeed & (id of t) & linefeed & (name of t) & linefeed & (artist of t) & linefeed & (album of t) & linefeed & (duration of t) & linefeed & (player position as string) & linefeed & (artwork url of t)
end tell`;

const MUSIC = `
tell application "Music"
  set pState to player state as string
  if pState is "stopped" then return "stopped"
  set t to current track
  return pState & linefeed & (persistent ID of t) & linefeed & (name of t) & linefeed & (artist of t) & linefeed & (album of t) & linefeed & ((duration of t) as string) & linefeed & (player position as string) & linefeed & ""
end tell`;

// Some regions write decimals with a comma ("12,5"); AppleScript follows that.
const num = (s) => Number(String(s).replace(',', '.')) || 0;

async function ask(source, appName, script) {
  if (!(await isRunning(appName))) return null;
  const t0 = Date.now();
  const { err, out, errOut } = await run('osascript', ['-e', script]);
  if (err) {
    // -1743: the user hasn't allowed kopiskopi to ask this app yet
    if (/-1743|not authori[sz]ed/i.test(errOut)) return { source, error: 'permission', app: appName };
    // anything else: pass the reason along so the window can show it
    return { source, error: 'other', app: appName, detail: (errOut || err.message || '').trim().slice(0, 240) };
  }
  if (!out || out === 'stopped') return { source, state: 'stopped' };
  const [state, id, name, artist, album, dur, pos, art] = out.split('\n');
  return {
    source,
    state, // 'playing' | 'paused'
    id: `${source}:${id}`,
    name, artist, album,
    durationMs: source === 'spotify' ? num(dur) : num(dur) * 1000, // Spotify gives ms, Music seconds
    positionMs: num(pos) * 1000 + (Date.now() - t0) / 2, // half the round trip: about when it was read
    artUrl: art || '',
  };
}

/** Whatever is playing now, preferring a playing app over a paused one. */
async function nowPlaying() {
  const [s, m] = await Promise.all([ask('spotify', 'Spotify', SPOTIFY), ask('music', 'Music', MUSIC)]);
  const all = [s, m].filter(Boolean);
  return all.find((x) => x.state === 'playing') || all.find((x) => x.state === 'paused') || all.find((x) => x.error) || all[0] || { state: 'none' };
}

module.exports = { nowPlaying };
