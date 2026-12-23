import * as spotify from './spotify.js';
import { findLyrics, parseLrc } from './lyrics.js';
import { demoTrack, demoLrc, loadSong, PLAYLIST, coverFor } from './demo.js';
import { store } from './store.js';
import { sounds } from './camfx.js';

// Inside the Mac app, the page is told what's playing on the Mac (no login).
const NATIVE = window.kopiNative || null;
import { createEngine, prepareLines } from './engine.js';
import { GROUPS, SCENES, READY_SCENES, sceneById } from './scenes/index.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const ctx = {
  track: null,
  accent: [224, 164, 88],
  dark: [40, 26, 14],
  lyricsKind: 'none',
  speed: Number(params.get('speed') || 1), // demo playback speed (testing)
};

const state = {
  mode: null,
  track: null,
  clock: { baseMs: 0, at: 0, playing: false },
  offsetMs: Number(store.get('offset') || 0), // speaker/Bluetooth delay is per device, so it's kept
  sceneId: params.get('scene') || store.get('scene') || (params.has('demo') ? 'mashup' : 'turntable'), // the demo opens on the Mashup: every scene in a minute
  shuffle: params.has('wall') || store.get('shuffle') === '1',
  pollTimer: null,
  note: '',
};
if (!sceneById(state.sceneId)?.ready) state.sceneId = 'turntable';

const engine = createEngine($('scene'), ctx);

// ?preview runs inside the welcome screen's little telly: demo song, no
// chrome, a new scene every few lines, and it never touches saved settings.
const PREVIEW = params.has('preview');
// Mac app: lyrics as the desktop wallpaper, behind the icons. No controls, a new scene every song.
if (params.has('wall')) document.body.classList.add('wall');
const PREVIEW_SCENES = ['home', 'subway', 'ticker', 'turntable', 'popups'];
const CLEAN_SONGS = [0, 1, 4, 7, 8, 9]; // demo songs with no word to star out (Lover Girl, Good Luck Babe!, Earrings and kopiskopi's own three kopi songs): the preview's songs
if (PREVIEW) { document.body.classList.add('preview'); state.shuffle = false; }

// Scene faces are only fetched once a scene is about to play, so the welcome
// screen paints with its own three fonts.
const SCENE_FONTS = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=DM+Mono:wght@400;500&family=Schibsted+Grotesk:wght@400;500;700&family=Bangers&family=Bebas+Neue&family=Caveat:wght@400..700&family=Courier+Prime:wght@400;700&family=Fredoka:wght@300..700&family=Homemade+Apple&family=Inter+Tight:ital,wght@0,100..900;1,100..900&family=Libre+Barcode+39&family=Monoton&family=Overpass:wght@400..900&family=Pacifico&family=Permanent+Marker&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Press+Start+2P&family=Rock+Salt&family=Special+Elite&family=VT323&display=swap';
// The telly preview only plays a few scenes, so it fetches only their faces.
const PREVIEW_FONTS = 'https://fonts.googleapis.com/css2?family=Archivo+Black&family=DM+Mono:wght@400;500&family=Schibsted+Grotesk:wght@400;500;700&family=Bangers&family=Caveat:wght@400..700&family=Courier+Prime:wght@400;700&family=Inter+Tight:ital,wght@0,100..900;1,100..900&family=Permanent+Marker&family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Rock+Salt&display=swap';
let sceneFonts;
function loadSceneFonts() {
  sceneFonts ||= new Promise((resolve) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = PREVIEW ? PREVIEW_FONTS : SCENE_FONTS;
    l.onload = l.onerror = resolve;
    document.head.appendChild(l);
    setTimeout(resolve, 3000);
  });
  return sceneFonts;
}

/* ---------- clock ---------- */

function positionMs() {
  const { baseMs, at, playing } = state.clock;
  let pos = baseMs + (playing ? (performance.now() - at) * (state.mode === 'demo' ? ctx.speed : 1) : 0);
  return pos;
}

let sleeping = false; // the welcome preview sleeps while scrolled out of view
let wasPaused = null;
function loop() {
  requestAnimationFrame(loop);
  if (!state.track || sleeping) return;
  const playing = state.clock.playing;
  if (playing !== !wasPaused) {
    wasPaused = !playing;
    const live = state.mode === 'spotify' || state.mode === 'local';
    const shown = live || state.mode === 'demo';
    document.body.classList.toggle('paused', !playing && shown);
    $('track-note').textContent = !playing && shown ? (live ? `Paused in ${state.track?.source === 'music' ? 'Music' : 'Spotify'}` : 'Paused') : state.note;
    const pb = $('play-btn');
    pb.setAttribute('aria-label', playing ? 'Pause (space)' : 'Play (space)');
    keepAwake();
  }
  const pos = positionMs();
  // the demo plays the playlist through, one song after another
  if (state.mode === 'demo' && !demo.busy && pos >= state.track.durationMs) {
    if (demo.fallback) state.clock = { baseMs: 0, at: performance.now(), playing: true };
    else playSong(demo.i + 1);
  }
  engine.frame(pos - state.offsetMs, playing);
  if (state.mode === 'demo') drawScrub(pos);
}

/* ---------- the screen stays on while a song plays (nobody touches the page while watching) ---------- */
let wakeLock = null;
async function keepAwake() {
  const want = !!state.mode && state.clock.playing && !PREVIEW && !document.hidden;
  if (!want) { wakeLock?.release().catch(() => {}); wakeLock = null; return; }
  if (wakeLock || !navigator.wakeLock) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
    wakeLock = lock;
    if (!state.mode || !state.clock.playing) keepAwake(); // paused while we were asking
  } catch { /* low battery or not allowed: the screen dims as usual */ }
}
document.addEventListener('visibilitychange', () => {
  keepAwake();
  if (!document.hidden && state.mode === 'spotify') poll(); // back on the tab: catch up at once
});

/* ---------- ui bits ---------- */

// Status ticket. Transient messages clear themselves; `stay` keeps one up
// until something replaces it (e.g. nothing is playing).
let statusTimer;
function setStatus(text, { stay = false } = {}) {
  clearTimeout(statusTimer);
  $('status').textContent = text || '';
  $('status').classList.toggle('hidden', !text);
  $('status').classList.toggle('soft', !stay);
  if (text && !stay) statusTimer = setTimeout(() => setStatus(''), 4500);
}

/** A quiet second line under the song in the caption ("No lyrics for this one"). */
function setNote(text) {
  state.note = text || '';
  $('track-note').textContent = state.note;
}

function applyColors(img) {
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 24;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data;
    let tr = 0, tg = 0, tb = 0, tw = 0;
    for (let i = 0; i < d.length; i += 4) {
      const w = (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255 + 0.05;
      tr += d[i] * w; tg += d[i + 1] * w; tb += d[i + 2] * w; tw += w;
    }
    ctx.accent = [tr / tw, tg / tw, tb / tw].map(Math.round);
    ctx.dark = ctx.accent.map((v) => Math.round(v * 0.22));
    const root = document.documentElement.style;
    root.setProperty('--accent', `rgb(${ctx.accent})`);
    root.setProperty('--accent-dark', `rgb(${ctx.dark})`);
  } catch { /* art not readable: keep defaults */ }
}

function updateSceneLabel() {
  const s = sceneById(state.sceneId);
  $('scene-code').textContent = s.code;
  $('scene-name').textContent = s.name;
  $('shuffle-btn').setAttribute('aria-pressed', String(state.shuffle));
  document.querySelectorAll('.strip[data-id]').forEach((b) => {
    const cur = b.dataset.id === state.sceneId;
    b.classList.toggle('current', cur);
    b.querySelector('em').textContent = cur ? 'On now' : b.getAttribute('aria-disabled') ? 'Soon' : '';
  });
  $('picker-shuffle-note').classList.toggle('hidden', !state.shuffle);
}

async function setScene(id) {
  if (!sceneById(id)?.ready) return;
  state.sceneId = id;
  if (PREVIEW) parent.postMessage({ kkPreview: sceneById(id).name }, location.origin);
  else { store.set('scene', id); demoUrl(); }
  updateSceneLabel();
  // changing mode on a running stage: the screen blinks black and names the new mode, the way a camera does
  const blink = !PREVIEW && state.mode && state.shownScene && state.shownScene !== id && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  state.shownScene = id;
  if (blink) {
    const m = $('mode-blink'), i = READY_SCENES.findIndex((s) => s.id === id);
    $('mode-blink-code').textContent = String(i + 1).padStart(2, '0');
    $('mode-blink-name').textContent = sceneById(id).name;
    m.classList.remove('go'); void m.offsetWidth; m.classList.add('go');
    await new Promise((ok) => setTimeout(ok, 110));
  }
  await engine.setScene(id);
}

function randomScene() {
  const others = READY_SCENES.filter((s) => s.id !== state.sceneId);
  return others[Math.floor(Math.random() * others.length)].id;
}

function stepScene(dir) {
  const i = READY_SCENES.findIndex((s) => s.id === state.sceneId);
  return READY_SCENES[(i + dir + READY_SCENES.length) % READY_SCENES.length].id;
}

/* ---------- tracks ---------- */

async function loadTrack(track, lrcOverride, found, attempt = 0) {
  state.track = track;
  ctx.track = track;
  $('track-name').textContent = track.name;
  $('track-artist').textContent = track.artists;
  setNote('');
  $('meta').classList.remove('hidden');
  watchChip();
  document.title = `${track.name} · ${track.artists}`;
  if (track.artUrl) { $('meta-art').crossOrigin = 'anonymous'; $('meta-art').src = track.artUrl; }
  else $('meta-art').removeAttribute('src'); // never the last song's cover beside this one's name
  if (state.mode === 'demo' && !PREVIEW && !attempt) nowPlaying(track);

  if (state.shuffle && state.mode && !attempt) await setScene(randomScene());

  engine.setLyrics([]);
  setStatus('Finding the words…', { stay: true });
  let lyr;
  try {
    lyr = found || (lrcOverride ? { kind: 'synced', lines: parseLrc(lrcOverride) } : await findLyrics(track));
  } catch (e) {
    console.warn(e);
    lyr = { kind: 'unreachable', lines: [] };
  }
  if (state.track !== track) return;
  if (lyr.kind === 'unreachable' && attempt < 3) {
    // the lookup failed, which isn't the same as the song having no words: try again while it's still on
    setTimeout(async () => {
      if (state.track !== track || !state.mode) return;
      const again = await findLyrics(track).catch(() => null);
      if (again && state.track === track) loadTrack(track, null, again, 3);
      else if (state.track === track) loadTrack(track, null, { kind: 'unreachable', lines: [] }, attempt + 1);
    }, 6000 * (attempt + 1));
  }
  ctx.lyricsKind = lyr.kind;

  let lines = lyr.lines;
  if (lyr.kind === 'plain') {
    // No timings: spread lines evenly across the song so every scene still plays.
    const real = lines.filter((l) => l.text.trim());
    const start = track.durationMs * 0.06, span = track.durationMs * 0.9;
    lines = real.map((l, i) => ({ text: l.text, time: start + (span * i) / real.length }));
  }
  const notes = { none: 'No lyrics found for this one', unreachable: 'Lyrics service isn’t answering', instrumental: 'Instrumental', plain: 'Lyrics without timings, so they’re spread out evenly' };
  setStatus(lyr.kind === 'none' ? 'Couldn’t find lyrics for this song.' : lyr.kind === 'unreachable' ? (attempt < 3 ? 'The lyrics service isn’t answering. Trying again…' : 'Couldn’t reach the lyrics service. The next song will try again.') : lyr.kind === 'instrumental' ? 'This one’s instrumental.' : '');
  setNote(notes[lyr.kind] || '');
  engine.setLyrics(prepareLines(lines, track.durationMs));
  buildScrub(lines, track.durationMs);
  nowPlayingGo();
}

/* ---------- demo: every song opens with a pasted "now playing" card, and the chip flips over ---------- */
let npTimer, npWait = false;
// the card comes in once the scene is built and running (building it can hold the page up a moment), stays a beat, then peels off
function nowPlayingGo() {
  if (!npWait) return;
  npWait = false;
  const c = $('np-card');
  // timed in frames actually drawn, so a page still busy building doesn't eat the card's moment
  let shown = 0, last = 0;
  const tick = (now) => {
    if (!c.classList.contains('in')) c.classList.add('in');
    if (last) shown += Math.min(250, now - last); // a slow frame still counts, just not a frozen one
    last = now;
    if (shown < 1500) return void (npTimer = requestAnimationFrame(tick));
    c.classList.add('leaving');
    npTimer = setTimeout(() => c.classList.add('hidden'), 600);
  };
  npTimer = requestAnimationFrame(tick);
}
let npCount = 0;
function nowPlaying(track) {
  if (npCount++) document.dispatchEvent(new Event('kk-song')); // a change of song (not the first one)
  const c = $('np-card');
  c.querySelector('b').textContent = track.name;
  c.querySelector('span').textContent = track.artists;
  const img = c.querySelector('img');
  if (track.artUrl) img.src = track.artUrl; else img.removeAttribute('src');
  c.classList.remove('hidden', 'leaving', 'in');
  clearTimeout(npTimer); cancelAnimationFrame(npTimer);
  npWait = true;
  const m = $('meta');
  m.classList.remove('flip'); void m.offsetWidth; m.classList.add('flip');
}

/* ---------- demo scrubber: where we are in the song, a tick per line, click to jump ---------- */
const fmtTime = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function buildScrub(lines, dur) {
  const sc = $('scrub');
  sc.classList.toggle('hidden', state.mode !== 'demo' || !dur);
  if (state.mode !== 'demo' || !dur) return;
  const marks = sc.querySelector('.scrub-marks');
  marks.textContent = '';
  for (const l of lines) {
    if (!l.text?.trim()) continue;
    const i = document.createElement('i');
    i.style.left = `${(100 * l.time) / dur}%`;
    marks.append(i);
  }
}
function seekTo(ms) {
  if (state.mode !== 'demo' || !state.track) return;
  const dur = state.track.durationMs;
  state.clock = { baseMs: Math.max(0, Math.min(dur - 500, ms)), at: performance.now(), playing: state.clock.playing };
}
function drawScrub(pos) {
  const sc = $('scrub');
  if (sc.classList.contains('hidden')) return;
  const dur = state.track.durationMs, f = Math.max(0, Math.min(1, pos / dur));
  sc.style.setProperty('--p', f.toFixed(4));
  const pct = Math.round(f * 100);
  if (sc.getAttribute('aria-valuenow') !== String(pct)) { sc.setAttribute('aria-valuenow', String(pct)); sc.setAttribute('aria-valuetext', `${fmtTime(pos)} of ${fmtTime(dur)}`); }
}

let polling = false;
async function poll() {
  clearTimeout(state.pollTimer);
  if (polling) return; // one at a time: coming back to the tab can ask while a check is still out
  polling = true;
  let delay = 3000;
  try {
    const now = await spotify.currentlyPlaying();
    if (state.mode !== 'spotify') return;
    if (!now) {
      state.clock.playing = false;
      setStatus('Nothing’s playing. Put a song on in Spotify, on any device.', { stay: true });
      delay = 5000;
    } else {
      // only re-sync when we've drifted, play/pause changed or the song changed, so the words don't jitter
      const est = state.clock.baseMs + (state.clock.playing ? now.fetchedAt - state.clock.at : 0);
      if (now.id !== state.track?.id || now.isPlaying !== state.clock.playing || Math.abs(est - now.progressMs) > 350)
        state.clock = { baseMs: now.progressMs, at: now.fetchedAt, playing: now.isPlaying };
      if (now.id !== state.track?.id) loadTrack(now); // not awaited: a slow lyrics lookup never holds up following the song
      else if (/^Nothing/.test($('status').textContent)) setStatus('');
      const remaining = now.durationMs - now.progressMs;
      if (now.isPlaying && remaining < delay) delay = remaining + 400;
    }
  } catch (e) {
    console.warn(e);
    if (e.auth) {
      // Signed out, revoked, or not on the app's user list: back to the front door.
      spotify.logout();
      leaveStage();
      return showWelcome(e.message);
    }
    setStatus(e.message);
    delay = e.retryMs || 10000;
  } finally { polling = false; }
  // Spotify limits how often an app may ask, so a tab nobody can see asks far less
  if (document.hidden) delay = Math.max(delay, 20000);
  state.pollTimer = setTimeout(poll, delay);
}

/* ---------- controls ---------- */

function updateOffset(announce) {
  const ms = state.offsetMs;
  // offsetMs is subtracted from the position: negative = words appear sooner.
  const label = ms === 0 ? 'on time' : `${(Math.abs(ms) / 1000).toFixed(2).replace(/0$/, '')}s ${ms < 0 ? 'earlier' : 'later'}`;
  $('offset-label').textContent = label;
  store.set('offset', String(ms));
  if (announce) setStatus(ms === 0 ? 'Words back on time' : `Words ${label}`);
}

let pickerOpener = null;
// demo: every song on the playlist, with its cover, to jump straight to one
let songsBuilt = false;
function buildSongs() {
  const row = $('picker-songs');
  row.classList.toggle('hidden', state.mode !== 'demo');
  if (state.mode !== 'demo') return;
  if (!songsBuilt) {
    songsBuilt = true;
    PLAYLIST.forEach((song, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'song-chip'; b.dataset.i = String(i);
      b.innerHTML = '<img alt="" width="34" height="34"><span><b></b><small></small></span>';
      b.querySelector('b').textContent = song.name;
      b.querySelector('small').textContent = song.artists;
      b.setAttribute('aria-label', `Play ${song.name} by ${song.artists}`);
      coverFor(song).then((c) => { if (c?.artUrl) b.querySelector('img').src = c.artUrl.replace('600x600', '100x100'); }).catch(() => {});
      b.addEventListener('click', () => { if (!demo.busy && i !== demo.i) playSong(i, undefined, { manual: true }); closePicker(); });
      row.append(b);
    });
  }
  row.querySelectorAll('.song-chip').forEach((b) => { const on = Number(b.dataset.i) === demo.i; b.classList.toggle('current', on); b.setAttribute('aria-current', on ? 'true' : 'false'); });
}

function openPicker() {
  const d = $('picker');
  if (d.open) return;
  buildSongs();
  closeMenu();
  pickerOpener = document.activeElement;
  d.showModal();
  document.body.classList.add('picking');
  history.pushState({ kkPicker: true }, '');
  const cur = d.querySelector('.strip.current') || d.querySelector('.strip:not([aria-disabled])');
  cur?.focus();
  cur?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function closePicker(fromHistory) {
  const d = $('picker');
  if (!d.open) return;
  d.close();
  document.body.classList.remove('picking');
  if (!fromHistory && history.state?.kkPicker) history.back();
  // opened with S from nowhere in particular: give focus back to nowhere, so
  // Space goes on meaning pause rather than pressing the jukebox button
  if (!pickerOpener || pickerOpener === document.body) { document.activeElement?.blur(); return; }
  const back = pickerOpener.isConnected ? pickerOpener : document.querySelector('[data-action=picker]');
  back?.focus({ preventScroll: true });
}
function openMenu(open = $('menu').classList.contains('hidden')) {
  $('menu').classList.toggle('hidden', !open);
  $('controls').classList.toggle('open', open);
  $('menu-btn').setAttribute('aria-expanded', String(open));
  if (open) $('menu').querySelector('button').focus();
  else resetLogout();
}
function closeMenu() { if (!$('menu').classList.contains('hidden')) openMenu(false); }

let logoutTimer;
function resetLogout() {
  clearTimeout(logoutTimer);
  $('logout-btn').classList.remove('confirm');
  $('logout-label').textContent = state.mode === 'local' ? 'Watch the demo' : state.mode === 'demo' ? (NATIVE ? 'Back to my music' : 'Exit demo') : 'Disconnect Spotify';
}

function toggleFullscreen() {
  if (!document.fullscreenEnabled) return;
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}

const actions = {
  picker: () => ($('picker').open ? closePicker() : openPicker()),
  'picker-close': () => closePicker(),
  next: () => setScene(stepScene(1)),
  prev: () => setScene(stepScene(-1)),
  shuffle: () => {
    state.shuffle = !state.shuffle;
    store.set('shuffle', state.shuffle ? '1' : '0');
    updateSceneLabel();
    setStatus(state.shuffle ? 'Shuffle on: a new scene every song' : 'Shuffle off');
  },
  menu: () => openMenu(),
  mashup: () => setScene('mashup'),
  speed: (btn) => {
    const v = Number(btn?.dataset.speed || 1);
    // keep the song where it is: restart the clock from here at the new rate
    if (state.clock) state.clock = { baseMs: positionMs(), at: performance.now(), playing: state.clock.playing };
    ctx.speed = v;
    document.querySelectorAll('[data-action="speed"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === v)));
    setStatus(v === 1 ? 'Normal speed' : `Speed ${v}×`);
  },
  help: () => {
    closeMenu();
    // the demo waits while the shortcuts are up, and carries on when they close
    const wasPlaying = state.mode === 'demo' && state.clock?.playing;
    if (wasPlaying) actions.playpause();
    $('help').addEventListener('close', () => { if (wasPlaying && state.mode === 'demo' && !state.clock.playing) actions.playpause(); }, { once: true });
    $('help').showModal();
  },
  'offset-up': () => { state.offsetMs += 250; updateOffset(true); },
  'offset-down': () => { state.offsetMs -= 250; updateOffset(true); },
  fullscreen: () => { closeMenu(); toggleFullscreen(); },
  sounds: (b) => { sounds.enabled = !sounds.enabled; b.setAttribute('aria-pressed', String(sounds.enabled)); if (sounds.enabled) sounds.beep(); },
  // a demo started from the welcome page sits on the same URL: a hash alone wouldn't reload, so leave a note and load the page fresh
  spotify: () => { try { sessionStorage.setItem('kk_connect', '1'); } catch {} location.href = spotify.redirectUri(); },
  playpause: () => {
    if (state.mode !== 'demo' || !state.track) return;
    const c = state.clock;
    state.clock = c.playing ? { baseMs: positionMs(), at: performance.now(), playing: false } : { baseMs: c.baseMs, at: performance.now(), playing: true };
  },
  'song-next': () => { if (state.mode === 'demo' && !demo.busy) playSong(demo.i + 1, undefined, { manual: true }); },
  'song-prev': () => { if (state.mode === 'demo' && !demo.busy) playSong(demo.i - 1, undefined, { manual: true }); },
  logout: () => {
    if (state.mode === 'local') return (location.href = spotify.redirectUri() + '?demo');
    if (state.mode === 'demo') return (location.href = spotify.redirectUri());
    const b = $('logout-btn');
    if (!b.classList.contains('confirm')) {
      // Two steps, so a stray tap never signs anyone out mid-song.
      b.classList.add('confirm');
      $('logout-label').textContent = 'Tap again to disconnect';
      logoutTimer = setTimeout(resetLogout, 3500);
      return;
    }
    spotify.logout();
    location.href = spotify.redirectUri();
  },
};

function buildPicker() {
  const grid = $('picker-grid');
  const strip = (s) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'strip';
    b.dataset.id = s.id;
    b.innerHTML = `<i>${s.code}</i><span><b></b><em></em></span>`;
    b.querySelector('b').textContent = s.name;
    b.querySelector('b').style.fontWeight = '400';
    if (!s.ready) { b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-label', `${s.code} ${s.name}, coming soon`); }
    b.addEventListener('click', () => {
      if (!s.ready) return;
      if (state.shuffle) {
        // Picking a scene means "this one": shuffle would replace it at the next song.
        state.shuffle = false;
        store.set('shuffle', '0');
        setStatus(`Shuffle off, staying on ${s.name}`);
      }
      setScene(s.id);
      closePicker();
    });
    return b;
  };
  // one bar: the Mashup, then every scene in jukebox order (numbered to match the scene's own label)
  SCENES.forEach((s) => grid.appendChild(strip(s)));
  $('picker-count').textContent = `${READY_SCENES.length - 1} scenes + Mashup`;
  $('picker').addEventListener('cancel', (e) => { e.preventDefault(); closePicker(); });
  // the bar sits over the scene: a click anywhere above it puts it away
  $('picker').addEventListener('click', (e) => {
    const r = $('picker').getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) closePicker();
  });
  addEventListener('popstate', () => {
    // Back out of a demo that was started from the welcome page: return to it
    if (state.mode === 'demo' && !new URLSearchParams(location.search).has('demo')) return location.reload();
    closePicker(true);
    demoUrl(); // the entry under the jukebox still holds the scene and song from before the pick
  });
}

// Arrow keys move to the nearest strip in that direction, by where the strips
// actually sit on screen, so it matches the layout at any width.
function pickerNav(e) {
  const dirs = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] };
  const d = dirs[e.key];
  const cur = document.activeElement;
  if (!d || !cur?.classList.contains('strip')) return false;
  const c = (r) => [r.left + r.width / 2, r.top + r.height / 2];
  const [cx, cy] = c(cur.getBoundingClientRect());
  let best = null, bestScore = Infinity;
  for (const el of document.querySelectorAll('#picker .strip')) {
    if (el === cur) continue;
    const [x, y] = c(el.getBoundingClientRect());
    const along = (x - cx) * d[0] + (y - cy) * d[1];
    if (along <= 4) continue;
    const across = Math.abs((x - cx) * d[1] + (y - cy) * d[0]);
    const score = along + across * 2.5;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest' }); }
  return true;
}

function bindControls() {
  if (!document.fullscreenEnabled) $('fs-btn').classList.add('hidden'); // e.g. iPhone Safari
  // On phones the caption lifts above the remote while it's showing.
  $('sounds-btn').setAttribute('aria-pressed', String(sounds.enabled));
  new ResizeObserver(() => document.body.style.setProperty('--remote-h', $('controls').offsetHeight + 'px')).observe($('controls'));

  // A tap that only wakes the hidden remote must not also press the button
  // that happens to be under the thumb.
  let swallow = false;
  document.addEventListener('pointerdown', (e) => {
    // While idle the remote ignores the pointer, so this press lands on the scene;
    // the click that follows may land on the now-visible remote.
    swallow = document.body.classList.contains('idle') && !$('controls').matches(':focus-within');
  }, true);
  document.addEventListener('click', (e) => {
    if (swallow) { swallow = false; if (e.target.closest('#controls')) { e.preventDefault(); e.stopPropagation(); return; } }
    if (!e.target.closest('#controls')) closeMenu();
    const btn = e.target.closest('[data-action]');
    const a = btn?.dataset.action;
    if (e.target.closest('#controls button, #picker button, .keys a, .sticker-x, #setup summary, #connect-btn')) sounds.beep();
    if (a) actions[a](btn);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || !state.mode || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($('help').open) return;
    if ($('picker').open) {
      if (pickerNav(e)) e.preventDefault();
      else if (e.key === 's') { e.preventDefault(); closePicker(); }
      return;
    }
    if (e.key === 'Escape') return closeMenu();
    const map = { s: 'picker', n: 'next', p: 'prev', m: 'mashup', r: 'shuffle', f: 'fullscreen', '?': 'help', ArrowLeft: 'offset-down', ArrowRight: 'offset-up', ']': 'song-next', '[': 'song-prev', ' ': 'playpause', k: 'playpause' };
    if (e.key === ' ' && e.target.closest?.('button, summary, a')) return; // space on a focused button presses that button
    if (map[e.key]) { e.preventDefault(); actions[map[e.key]](); }
  });

  // touch: swipe sideways across the scene for the next or previous one
  let sx = null, sy = 0, st0 = 0;
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('#controls, dialog, #demo-sticker, .welcome')) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; st0 = performance.now();
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (sx === null || !state.mode) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * 0.5 && performance.now() - st0 < 700) actions[dx < 0 ? 'next' : 'prev']();
  }, { passive: true });

  // screen readers hear each line whole, once, instead of the scene's letters and props
  document.addEventListener('kk-line', (e) => { const t = e.detail?.text; if (t) $('sr-line').textContent = t; });
  let idle;
  // the bar only steps away when nothing needs it: not while paused (it's the only sign of it),
  // not while a hint or the sticker points at it, not while a menu or the jukebox is open
  const needed = () => (state.clock && !state.clock.playing) || !$('demo-sticker').classList.contains('hidden')
    || !$('key-hint').classList.contains('hidden') || $('controls').matches(':focus-within, :hover')
    || !$('menu').classList.contains('hidden') || $('picker').open;
  const rest = () => { if (needed()) idle = setTimeout(rest, 1000); else document.body.classList.add('idle'); };
  const wake = () => {
    document.body.classList.remove('idle');
    clearTimeout(idle);
    idle = setTimeout(rest, 4000);
  };
  ['pointermove', 'pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));
  wake();
  $('meta-art').addEventListener('error', (e) => {
    // a cover host that won't allow colour sampling still gets shown
    const img = e.currentTarget;
    if (img.crossOrigin && img.src) { const src = img.src; img.removeAttribute('crossorigin'); img.src = src; }
    else img.removeAttribute('src');
  });
  $('meta-art').addEventListener('load', () => { applyColors($('meta-art')); if (engine.scene) engine.scene.onColors?.(ctx); });
}

/* ---------- screens ---------- */

async function showStage(mode, ready) {
  state.mode = mode;
  $('welcome').classList.add('hidden');
  // replaced, not unset: unloading a frame the ordinary way leaves a dead step for the Back button
  try { if ($('preview-frame').getAttribute('src')) $('preview-frame').contentWindow.location.replace('about:blank'); } catch {}
  if (!PREVIEW) $('controls').classList.remove('hidden');
  $('use-spotify').classList.toggle('hidden', mode !== 'demo' || !!NATIVE);
  $('use-spotify-item').classList.toggle('hidden', mode !== 'demo' || !!NATIVE);
  $('songs').classList.toggle('hidden', mode !== 'demo');
  // with no audio in the demo there's nothing to line the words up with: a speed control instead
  $('sync').classList.toggle('hidden', mode === 'demo');
  $('speed').classList.toggle('hidden', mode !== 'demo');
  resetLogout();
  updateOffset();
  await Promise.all([loadSceneFonts(), ready]);
  await setScene(state.sceneId);
}

function leaveStage() {
  clearTimeout(state.pollTimer);
  state.mode = null;
  state.track = null;
  $('controls').classList.add('hidden');
  $('meta').classList.add('hidden');
  setStatus('');
}

/* ---------- welcome ---------- */

const welcome = { wired: false };

function showWelcome(error) {
  document.title = 'kopiskopi: every song, acted out';
  $('welcome').classList.remove('hidden');
  // On a Mac (not inside the app), the download is the easy way in
  const mac = !NATIVE && /Macintosh|Mac OS X/.test(navigator.userAgent) && !('ontouchend' in document);
  document.body.classList.toggle('on-mac', mac);
  $('mac-get').classList.toggle('hidden', !mac);
  if (!welcome.wired) wireWelcome();
  const fromLink = spotify.storedFromLink();
  const own = fromLink ? '' : spotify.storedClientId();
  // "Shared" = there's already an app to sign in with (built in, or from a friend's link).
  welcome.shared = !!spotify.builtinClientId() || fromLink;
  $('client-id').value = own;
  setView(welcome.shared && !own ? 'invite' : 'own');
  setFieldError('');
  $('welcome-error').textContent = error || '';
  resetConnect();
  startPreview();
  // Arrived from "Use my Spotify" in the demo: go straight to the slip.
  let toConnect = location.hash === '#connect';
  try { if (sessionStorage.getItem('kk_connect')) { toConnect = true; sessionStorage.removeItem('kk_connect'); } } catch {}
  if (toConnect) {
    history.replaceState(null, '', spotify.redirectUri());
    $('connect-form').scrollIntoView({ block: 'center' });
    ($('own-app').classList.contains('hidden') ? $('connect-btn') : $('client-id')).focus({ preventScroll: true });
  }
}

/** 'invite': just press Connect (shared app). 'own': bring your own Client ID. */
function setView(view) {
  welcome.view = view;
  const own = view === 'own';
  $('invite-note').classList.toggle('hidden', own);
  $('own-app').classList.toggle('hidden', !own);
  $('setup').classList.toggle('hidden', !own);
  $('setup').open = false;
  $('byo-toggle').classList.toggle('hidden', !welcome.shared);
  $('byo-toggle').textContent = own ? 'Use the shared app instead' : 'Use your own Spotify app instead';
  syncOwnId();
}

function syncOwnId() {
  const own = !spotify.storedFromLink() && spotify.storedClientId();
  $('forget-id').classList.toggle('hidden', !own);
  $('share-row').classList.toggle('hidden', !own);
}

function setFieldError(msg) {
  $('client-id-error').textContent = msg;
  $('client-id').setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function resetConnect() {
  $('connect-btn').disabled = false;
  $('connect-btn').textContent = 'Connect Spotify';
}

async function copyText(text, statusEl, done) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = done;
  } catch {
    // No clipboard access (e.g. not on https): show the text so it can be copied by hand.
    statusEl.textContent = 'Couldn’t copy automatically. Select this and copy it:';
    const c = document.createElement('code');
    c.className = 'copy-fallback';
    c.textContent = text;
    statusEl.appendChild(c);
    getSelection().selectAllChildren(c);
  }
}

function setupWarning() {
  const { protocol, hostname, port, pathname } = location;
  if (protocol === 'file:') return 'Spotify can’t send you back to a file on your computer. Open kopiskopi from a web address instead (or http://127.0.0.1 on your own computer).';
  if (hostname === 'localhost') return `Spotify doesn’t accept “localhost”. Open this page at http://127.0.0.1${port ? ':' + port : ''}${pathname} instead, then set up.`;
  if (protocol === 'http:' && hostname !== '127.0.0.1' && hostname !== '[::1]') return 'Spotify only accepts https:// addresses (or http://127.0.0.1 on your own computer). Open kopiskopi over https before setting up.';
  return '';
}

function wireWelcome() {
  welcome.wired = true;
  const input = $('client-id');

  // The Redirect URI may only break after a slash or dot, never inside "https".
  const uri = spotify.redirectUri();
  const code = $('redirect-uri');
  code.textContent = '';
  uri.split(/(?<=[/.])/).forEach((part, i) => {
    if (i) code.appendChild(document.createElement('wbr'));
    code.appendChild(document.createTextNode(part));
  });
  const warn = setupWarning();
  $('setup-warning').textContent = warn;
  $('setup-warning').classList.toggle('hidden', !warn);

  $('copy-uri').addEventListener('click', () => copyText(uri, $('copy-status'), 'Copied. Paste it under Redirect URIs, then press Add.'));
  $('share-link').addEventListener('click', () => {
    const link = `${uri}?client_id=${encodeURIComponent(spotify.storedClientId())}`;
    copyText(link, $('share-status'), 'Link copied. Friends who open it skip setup, once you’ve added their Spotify email under User Management.');
  });
  $('forget-id').addEventListener('click', () => {
    spotify.forgetClientId();
    input.value = '';
    syncOwnId();
    $('setup').open = true;
    input.focus();
  });
  input.addEventListener('input', () => { setFieldError(''); $('welcome-error').textContent = ''; });
  input.addEventListener('blur', () => {
    const v = spotify.cleanClientId(input.value);
    if (v && !spotify.looksLikeClientId(v)) setFieldError('That doesn’t look like a setup code. It’s the long string of letters and numbers called Client ID on your Spotify app’s Settings page.');
  });

  $('connect-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('welcome-error').textContent = '';
    const typed = spotify.cleanClientId(input.value);
    const needsOwn = welcome.view === 'own';
    if (typed && !spotify.looksLikeClientId(typed)) {
      setFieldError('That doesn’t look like a setup code. It’s the long string of letters and numbers called Client ID on your Spotify app’s Settings page (not the Client secret).');
      return input.focus();
    }
    if (!typed && needsOwn) {
      setFieldError('Paste your setup code first. The steps below show where to find it.');
      $('setup').open = true;
      return input.focus();
    }
    if (typed) spotify.setClientId(typed, 'typed');
    else if (!spotify.storedFromLink()) spotify.forgetClientId(); // shared view: use the shared app
    syncOwnId();
    $('connect-btn').disabled = true;
    $('connect-btn').textContent = 'Opening Spotify…';
    try { await spotify.login(); } catch (err) { resetConnect(); $('welcome-error').textContent = err.message; }
  });
  // Coming back with the browser's Back button restores a frozen page.
  addEventListener('pageshow', (e) => e.persisted && resetConnect());

  $('byo-toggle').addEventListener('click', () => {
    if (welcome.view === 'own') { input.value = ''; spotify.storedFromLink() || spotify.forgetClientId(); setView('invite'); $('connect-btn').focus(); }
    else { setView('own'); input.focus(); }
  });

  // The telly: the screen and the caption button both open the full demo.
  // the shutter: the screen flashes white and freezes, then the demo opens full size
  const shoot = (id) => {
    if (!welcome.shooting) sounds.shutter();
    if (welcome.shooting) return;
    welcome.shooting = true;
    $('welcome').classList.add('shot');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { welcome.shooting = false; startDemo(id); return; }
    // the flash: the whole window goes white, the demo is built behind it, and the
    // white fades off it the way a flash's afterglow does once the scene is drawn
    const f = $('flash');
    f.classList.remove('off');
    f.classList.add('on');
    setTimeout(() => {
      welcome.shooting = false;
      startDemo(id);
      const t0 = performance.now();
      const wait = () => {
        const drawn = $('scene').childElementCount > 0 && !$('welcome').checkVisibility?.();
        if (drawn || performance.now() - t0 > 2600) setTimeout(() => { f.classList.add('off'); f.classList.remove('on'); }, 120);
        else requestAnimationFrame(wait);
      };
      requestAnimationFrame(wait);
    }, 140);
  };
  welcome.shoot = shoot;
  addEventListener('pageshow', () => $('welcome').classList.remove('shot'));
  $('demo-btn').addEventListener('click', () => shoot());
  $('screen-hit').addEventListener('click', () => shoot(welcome.previewScene));
  $('preview-play').addEventListener('click', () => { $('preview-play').classList.add('hidden'); loadPreview(); });
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data?.kkPreview) return;
    $('preview-name').textContent = e.data.kkPreview;
    welcome.previewScene = SCENES.find((s) => s.name === e.data.kkPreview)?.id;
  });
  const screen = $('preview');
  new ResizeObserver(() => { $('preview-frame').style.transform = `scale(${screen.clientWidth / welcome.vw})`; }).observe(screen);
  // Sleep the preview while it's scrolled out of view.
  new IntersectionObserver(([en]) => {
    $('preview-frame').contentWindow?.postMessage({ kkSleep: !en.isIntersecting }, location.origin);
  }).observe(screen);

  // What's in the jukebox: each built scene starts the demo in that scene.
  // every scene, plus a lucky dip
  welcome.count = 'Turn the dial: each mode opens the demo';
  // the camera's read-out: today's date stamp and a REC timer that runs while the page is open
  const d = new Date(), two = (n) => String(n).padStart(2, '0');
  $('osd-date').textContent = `'${two(d.getFullYear() % 100)}  ${two(d.getMonth() + 1)}  ${two(d.getDate())}`;
  const t0 = Date.now();
  const tick = () => {
    if ($('welcome').classList.contains('hidden')) return;
    const s = Math.floor((Date.now() - t0) / 1000);
    $('osd-clock').textContent = `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
  };
  setInterval(tick, 1000);
  $('teaser-count').textContent = welcome.count;
    const chip = (code, name, title, go) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<i></i><span></span>';
    b.querySelector('i').textContent = code;
    b.querySelector('span').textContent = name;
    b.addEventListener('click', go);
    li.appendChild(b);
    $('teaser-list').appendChild(li);
  };
  // the mode dial: one numbered stop per scene; pointing at a mode turns the dial to it
  const face = document.querySelector('.dial-face');
  const stops = READY_SCENES.length, step = 300 / stops;
  READY_SCENES.forEach((sc, i) => {
    const n = document.createElement('b');
    n.textContent = String(i + 1);
    n.style.setProperty('--a', `${-150 + i * step + step / 2}deg`);
    face.appendChild(n);
  });
  const turn = (i) => face.style.setProperty('--turn', `${150 - i * step - step / 2}deg`);
  turn(0);
  READY_SCENES.forEach((sc, i) => chip(String(i + 1), sc.name, sc.blurb, () => shoot(sc.id)));
  document.querySelectorAll('#teaser-list button').forEach((b, i) => {
    let last = -1;
    const go = () => { if (last !== i) sounds.tick(); last = i; turn(i); };
    b.addEventListener('pointerenter', go);
    b.addEventListener('focus', go);
  });
}

welcome.vw = 720;
function loadPreview() {
  // A narrower virtual screen on phones, so the words in the telly stay readable.
  const w = $('preview').clientWidth || 600;
  welcome.vw = Math.round(Math.max(460, Math.min(720, w * 1.4)));
  const f = $('preview-frame');
  f.style.width = welcome.vw + 'px';
  const h = $('preview').clientHeight || w * 0.625;
  f.style.height = Math.round(welcome.vw * h / w) + 'px';
  f.style.transform = `scale(${w / welcome.vw})`;
  // a song with nothing to censor, and the demo opens on the same one the preview showed
  if (welcome.previewSong == null) welcome.previewSong = CLEAN_SONGS[Math.floor(Math.random() * CLEAN_SONGS.length)];
  f.src = `${spotify.redirectUri()}?demo&preview&t=3&song=${welcome.previewSong}&scene=${PREVIEW_SCENES[0]}`;
}

function startPreview() {
  // The preview is decoration: with reduced motion it waits to be asked.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('preview-play').classList.remove('hidden');
  else loadPreview();
}

const demo = { i: 0, busy: false, fallback: false };

/** Plays playlist song i on the silent clock, skipping ahead past the intro. */
/** In the demo the address keeps the song and scene, so a refresh comes back to the same place. */
function demoUrl() {
  if (state.mode !== 'demo' || PREVIEW) return;
  history.replaceState(history.state, '', `${spotify.redirectUri()}?demo&song=${demo.i}&scene=${encodeURIComponent(state.sceneId)}`);
}

async function playSong(i, startMs, { manual = false } = {}) {
  demo.busy = true;
  // a song picked while paused stays paused: skipping isn't pressing play
  const run = !(manual && state.clock && !state.clock.playing);
  const n = PLAYLIST.length;
  let got = null, tries = 0;
  // a song whose words can't be found is skipped; give up after a full lap, or at once if the lookup itself is down
  while (!got && tries < n) {
    let down = false;
    got = await loadSong(i).catch(() => { down = true; return null; });
    if (down) break;
    if (!got) { i += 1; tries += 1; }
  }
  if (state.mode !== 'demo') return;
  demo.i = ((i % n) + n) % n;
  demo.busy = false;
  if (!got) {
    // offline, or the lookups are blocked: the made-up song stands in
    demo.fallback = true;
    state.clock = { baseMs: startMs ?? 0, at: performance.now(), playing: run };
    return loadTrack(demoTrack(), demoLrc);
  }
  demo.fallback = false;
  const first = got.lyrics.lines.find((l) => l.text)?.time || 0;
  state.clock = { baseMs: startMs ?? Math.max(0, first - 1200), at: performance.now(), playing: run };
  loadTrack(got.track, null, got.lyrics);
  demoUrl();
  loadSong(demo.i + 1).catch(() => {}); // warm the next one up
}

function demoHelpers() {
  // the scrubber: click or drag along it, or arrow keys when it has focus
  const sc = $('scrub');
  const at = (e) => { const r = sc.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * state.track.durationMs; };
  sc.addEventListener('pointerdown', (e) => {
    if (!state.track) return;
    e.preventDefault(); e.stopPropagation();
    sc.setPointerCapture(e.pointerId);
    seekTo(at(e));
    const move = (ev) => seekTo(at(ev));
    sc.addEventListener('pointermove', move);
    sc.addEventListener('pointerup', () => sc.removeEventListener('pointermove', move), { once: true });
  });
  sc.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: -5000, ArrowRight: 5000, ArrowDown: -5000, ArrowUp: 5000, PageDown: -15000, PageUp: 15000 }[e.key];
    if (e.key === 'Home') seekTo(0); else if (e.key === 'End') seekTo(state.track.durationMs);
    else if (step) seekTo(positionMs() + step); else return;
    e.preventDefault(); e.stopPropagation();
  });

  // the no-sound sticker stays until the first interaction (or ×)
  const st = $('demo-sticker');
  let seen = false;
  try { seen = !!sessionStorage.getItem('kk_sticker_gone'); } catch {}
  if (!seen) {
    st.classList.remove('hidden');
    const gone = () => {
      if (st.contains(document.activeElement)) document.activeElement.blur(); // a hidden button keeping focus would swallow Space
      if (st.classList.contains('hidden')) return;
      st.classList.add('leaving');
      setTimeout(() => st.classList.add('hidden'), 350);
      try { sessionStorage.setItem('kk_sticker_gone', '1'); } catch {}
      ['keydown', 'pointerdown'].forEach((ev) => removeEventListener(ev, first, true));
    };
    const first = (e) => { if (e.target.closest?.('#demo-sticker') && !e.target.closest('.sticker-x')) return; setTimeout(gone, 0); };
    // give people a few seconds to read it before a stray move or key takes it away
    setTimeout(() => ['keydown', 'pointerdown'].forEach((ev) => addEventListener(ev, first, true)), 2500);
    st.querySelector('.sticker-x').addEventListener('click', gone);
    st.querySelector('.sticker-go')?.addEventListener('click', () => actions.spotify());
    // and it never sits over the scene for long: gone after 20s, or at the first change of song
    setTimeout(gone, 20000);
    document.addEventListener('kk-song', gone, { once: true });
  }

  // first visit only: the keys, for five seconds
  const hinted = !!store.get('hint');
  store.set('hint', '1');
  if (!hinted && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const h = $('key-hint');
    h.classList.remove('hidden');
    setTimeout(() => h.classList.add('leaving'), 5000);
    setTimeout(() => h.classList.add('hidden'), 5600);
  }
}

async function startDemo(sceneId) {
  if (sceneById(sceneId)?.ready) state.sceneId = sceneId;
  const asked = params.has('song') ? Math.trunc(Number(params.get('song'))) || 0 : PREVIEW ? CLEAN_SONGS[Math.floor(Math.random() * CLEAN_SONGS.length)] : (welcome.previewSong ?? 0);
  const song = ((asked % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
  demo.i = song; // the address and the jukebox name the right song from the start
  // started from the welcome page: a step in the history, so Back returns to it
  if (welcome.wired && !params.has('demo')) history.pushState({ kkDemo: true }, '', `${spotify.redirectUri()}?demo&song=${song}&scene=${encodeURIComponent(state.sceneId)}`);
  if (!PREVIEW) setStatus('Finding the words…', { stay: true });
  // the scene is built once it knows the song, so its signs and names never start as placeholders
  const known = loadSong(song).then((r) => { if (r) ctx.track = r.track; }).catch(() => {});
  await showStage('demo', Promise.race([known, new Promise((ok) => setTimeout(ok, 3000))]));
  await playSong(song, params.has('t') && !PREVIEW ? Number(params.get('t')) * 1000 : undefined);
  if (!PREVIEW) demoHelpers();
  if (PREVIEW) {
    addEventListener('message', (e) => { if (e.origin === location.origin && 'kkSleep' in (e.data || {})) sleeping = e.data.kkSleep; });
    let i = 0;
    setInterval(() => setScene(PREVIEW_SCENES[++i % PREVIEW_SCENES.length]), 14000);
  }
}

/* ---------- Mac app: follow what's playing on this Mac ---------- */

const local = { lastId: null, artFor: new Map() };

async function startLocal() {
  await showStage('local');
  setStatus('Looking for Spotify or Apple Music on this Mac…', { stay: true });
  NATIVE.onNowPlaying(onLocal);
}

function onLocal(d) {
  if (state.mode !== 'local') return;
  if (!d || d.state === 'stopped' || d.state === 'none' || d.error) {
    state.clock.playing = false;
    const app = d?.app || (d?.source === 'music' ? 'Music' : 'Spotify');
    setStatus(
      d?.error === 'permission' ? `kopiskopi needs your OK to see what ${app} is playing: System Settings → Privacy & Security → Automation → kopiskopi → turn on ${app}.`
      : d?.error ? `kopiskopi couldn’t read ${app}: ${d.detail || 'no reason given'}`
      : d?.state === 'stopped' ? `${app} is open but nothing’s playing. Press play.`
      : d?.state === 'none' ? 'Open Spotify or Apple Music on this Mac and play a song.'
      : 'Play a song in Spotify or Apple Music on this Mac.', { stay: true });
    return;
  }
  const playing = d.state === 'playing';
  if (d.id !== local.lastId) {
    local.lastId = d.id;
    state.clock = { baseMs: d.positionMs, at: performance.now(), playing };
    const track = { id: d.id, source: d.source, name: d.name, artists: d.artist, album: d.album, durationMs: d.durationMs, artUrl: d.artUrl || local.artFor.get(d.id) || '' };
    setStatus('');
    loadTrack(track);
    // Apple Music doesn't share a cover link: look one up
    if (!track.artUrl) coverFor({ name: d.name, artists: d.artist }).then((c) => {
      if (!c?.artUrl || state.track !== track) return;
      local.artFor.set(d.id, c.artUrl);
      track.artUrl = c.artUrl;
      $('meta-art').crossOrigin = 'anonymous';
      $('meta-art').src = c.artUrl;
      engine.scene?.onTrack?.(track);
    }).catch(() => {});
    return;
  }
  if (/^Play a song|^Looking for|^Open Spotify|^kopiskopi (needs|couldn)|is open but/.test($('status').textContent)) setStatus('');
  // only re-sync when we've drifted or play/pause changed, so the words don't jitter
  const drift = Math.abs(positionMs() - d.positionMs);
  if (playing !== state.clock.playing || drift > 350) state.clock = { baseMs: d.positionMs, at: performance.now(), playing };
}

async function start() {
  buildPicker();
  bindControls();
  updateSceneLabel();
  requestAnimationFrame(loop);

  // A friend's share link: ?client_id=… fills in the owner's app for them.
  const shared = spotify.cleanClientId(params.get('client_id'));
  if (params.has('client_id')) {
    if (spotify.looksLikeClientId(shared) && (spotify.storedFromLink() || !spotify.storedClientId())) spotify.setClientId(shared, 'link');
    params.delete('client_id');
    history.replaceState(null, '', spotify.redirectUri() + (params.size ? `?${params}` : ''));
  }

  try { await spotify.handleRedirect(); } catch (e) { return showWelcome(e.message); }

  if (params.has('demo')) return startDemo();
  if (NATIVE) return startLocal();
  if (spotify.isLoggedIn()) { await showStage('spotify'); poll(); } else showWelcome();
}

start();

// Exposed for testing in the console.
window.kopiskopi = { setScene, state, ctx, engine };

// the now-playing chip steps back whenever a sung word lands under it, so it never covers the lyric
let chipTimer = 0;
function watchChip() {
  if (chipTimer) return;
  const chip = $('meta'), scene = $('scene');
  chipTimer = setInterval(() => {
    if (chip.classList.contains('hidden') || document.hidden) return;
    const c = chip.getBoundingClientRect();
    let hit = false;
    for (const w of scene.querySelectorAll('.kk-lyric .lw:not(.wait)')) {
      const r = w.getBoundingClientRect();
      if (r.width && r.right > c.left - 6 && r.left < c.right + 6 && r.bottom > c.top - 6 && r.top < c.bottom + 6) { hit = true; break; }
    }
    chip.classList.toggle('dodge', hit);
  }, 350);
}
