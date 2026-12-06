import * as spotify from './spotify.js';
import { findLyrics, parseLrc } from './lyrics.js';
import { demoTrack, demoLrc } from './demo.js';
import { createEngine, prepareLines } from './engine.js';
import { GROUPS, SCENES, sceneById } from './scenes/index.js';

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
  offsetMs: 0,
  sceneId: params.get('scene') || localStorage.getItem('kk_scene') || 'chat',
  shuffle: localStorage.getItem('kk_shuffle') === '1',
  pollTimer: null,
};
if (!sceneById(state.sceneId)) state.sceneId = 'chat';

const engine = createEngine($('scene'), ctx);

// ?preview runs inside the welcome screen's little telly: demo song, no
// chrome, a new scene every few lines, and it never touches saved settings.
const PREVIEW = params.has('preview');
const PREVIEW_SCENES = ['chat', 'turntable', 'sticky', 'graffiti', 'typewriter', 'polaroid', 'shatter', 'cassette'];
if (PREVIEW) { document.body.classList.add('preview'); state.shuffle = false; }

// Scene faces are only fetched once a scene is about to play, so the welcome
// screen paints with its own three fonts.
const SCENE_FONTS = 'https://fonts.googleapis.com/css2?family=Bangers&family=Bebas+Neue&family=Caveat:wght@500;700&family=Courier+Prime:wght@400;700&family=Fredoka:wght@500;700&family=Homemade+Apple&family=Libre+Barcode+39&family=Monoton&family=Pacifico&family=Permanent+Marker&family=Playfair+Display:ital,wght@0,700;0,900;1,400&family=Press+Start+2P&family=Rock+Salt&family=Special+Elite&family=VT323&display=swap';
let sceneFonts;
function loadSceneFonts() {
  sceneFonts ||= new Promise((resolve) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = SCENE_FONTS;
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
  if (state.mode === 'demo' && state.track) pos %= state.track.durationMs;
  return pos;
}

function loop() {
  requestAnimationFrame(loop);
  if (!state.track) return;
  engine.frame(positionMs() - state.offsetMs, state.clock.playing);
}

/* ---------- ui bits ---------- */

function setStatus(text) {
  $('status').textContent = text || '';
  $('status').classList.toggle('hidden', !text);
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
  $('shuffle-btn').classList.toggle('on', state.shuffle);
  document.querySelectorAll('.strip').forEach((b) => b.classList.toggle('current', b.dataset.id === state.sceneId));
}

async function setScene(id) {
  state.sceneId = id;
  if (PREVIEW) parent.postMessage({ kkPreview: sceneById(id).name }, location.origin);
  else localStorage.setItem('kk_scene', id);
  updateSceneLabel();
  await engine.setScene(id);
}

function randomScene() {
  const others = SCENES.filter((s) => s.id !== state.sceneId);
  return others[Math.floor(Math.random() * others.length)].id;
}

/* ---------- tracks ---------- */

async function loadTrack(track, lrcOverride) {
  state.track = track;
  ctx.track = track;
  state.offsetMs = 0;
  updateOffset();
  $('track-name').textContent = track.name;
  $('track-artist').textContent = track.artists;
  $('meta').classList.remove('hidden');
  document.title = `${track.name} · ${track.artists}`;
  if (track.artUrl) $('meta-art').src = track.artUrl;

  if (state.shuffle && state.mode) await setScene(randomScene());

  engine.setLyrics([]);
  setStatus('finding the words…');
  let lyr;
  try {
    lyr = lrcOverride ? { kind: 'synced', lines: parseLrc(lrcOverride) } : await findLyrics(track);
  } catch (e) {
    console.error(e);
    lyr = { kind: 'none', lines: [] };
  }
  if (state.track !== track) return;
  ctx.lyricsKind = lyr.kind;

  let lines = lyr.lines;
  if (lyr.kind === 'plain') {
    // No timings: spread lines evenly across the song so every scene still plays.
    const real = lines.filter((l) => l.text.trim());
    const start = track.durationMs * 0.06, span = track.durationMs * 0.9;
    lines = real.map((l, i) => ({ text: l.text, time: start + (span * i) / real.length }));
  }
  setStatus(lyr.kind === 'none' ? 'no lyrics found for this one' : lyr.kind === 'instrumental' ? '♪ instrumental ♪' : '');
  engine.setLyrics(prepareLines(lines, track.durationMs));
}

async function poll() {
  clearTimeout(state.pollTimer);
  let delay = 3000;
  try {
    const now = await spotify.currentlyPlaying();
    if (!now) {
      state.clock.playing = false;
      setStatus('nothing playing. put something on in Spotify');
      delay = 5000;
    } else {
      state.clock = { baseMs: now.progressMs, at: now.fetchedAt, playing: now.isPlaying };
      if (now.id !== state.track?.id) await loadTrack(now);
      else if (/^nothing playing/.test($('status').textContent)) setStatus('');
      const remaining = now.durationMs - now.progressMs;
      if (now.isPlaying && remaining < delay) delay = remaining + 400;
    }
  } catch (e) {
    console.warn(e);
    setStatus(e.message);
    delay = 10000;
  }
  state.pollTimer = setTimeout(poll, delay);
}

/* ---------- controls ---------- */

function updateOffset() {
  const s = state.offsetMs / 1000;
  $('offset-label').textContent = `${s > 0 ? '+' : ''}${s.toFixed(1)}s`;
}

function togglePicker(force) {
  const open = force ?? $('picker').classList.contains('hidden');
  $('picker').classList.toggle('hidden', !open);
  if (open) document.querySelector('.strip.current')?.focus();
}

const actions = {
  picker: () => togglePicker(),
  next: () => setScene(SCENES[(SCENES.findIndex((s) => s.id === state.sceneId) + 1) % SCENES.length].id),
  prev: () => setScene(SCENES[(SCENES.findIndex((s) => s.id === state.sceneId) - 1 + SCENES.length) % SCENES.length].id),
  shuffle: () => { state.shuffle = !state.shuffle; localStorage.setItem('kk_shuffle', state.shuffle ? '1' : '0'); updateSceneLabel(); },
  'offset-up': () => { state.offsetMs += 250; updateOffset(); },
  'offset-down': () => { state.offsetMs -= 250; updateOffset(); },
  fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
  logout: () => { if (state.mode === 'spotify') spotify.logout(); location.href = spotify.redirectUri(); },
};

function buildPicker() {
  const grid = $('picker-grid');
  for (const g of GROUPS) {
    const col = document.createElement('div');
    col.className = 'picker-col';
    col.innerHTML = `<h3>${g.code} · ${g.name}</h3>`;
    g.scenes.forEach(([id]) => {
      const s = sceneById(id);
      const b = document.createElement('button');
      b.className = 'strip';
      b.dataset.id = id;
      b.innerHTML = `<i>${s.code}</i><span>${s.name}</span>`;
      b.addEventListener('click', () => { setScene(id); togglePicker(false); });
      col.appendChild(b);
    });
    grid.appendChild(col);
  }
}

function bindControls() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]')?.dataset.action;
    if (a) actions[a]();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || !state.mode) return;
    if (e.key === 'Escape') return togglePicker(false);
    const map = { s: 'picker', n: 'next', p: 'prev', r: 'shuffle', f: 'fullscreen', ArrowLeft: 'offset-down', ArrowRight: 'offset-up' };
    if (map[e.key]) { e.preventDefault(); actions[map[e.key]](); }
  });
  let idle;
  const wake = () => {
    document.body.classList.remove('idle');
    clearTimeout(idle);
    idle = setTimeout(() => document.body.classList.add('idle'), 2500);
  };
  ['mousemove', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));
  wake();
  $('meta-art').addEventListener('load', () => { applyColors($('meta-art')); if (engine.scene) engine.scene.onColors?.(ctx); });
}

/* ---------- screens ---------- */

async function showStage(mode) {
  state.mode = mode;
  $('welcome').classList.add('hidden');
  $('preview-frame').removeAttribute('src');
  if (!PREVIEW) $('controls').classList.remove('hidden');
  await loadSceneFonts();
  await setScene(state.sceneId);
}

/* ---------- welcome ---------- */

const welcome = { wired: false };

function showWelcome(error) {
  $('welcome').classList.remove('hidden');
  if (!welcome.wired) wireWelcome();
  const builtin = spotify.builtinClientId();
  const fromLink = spotify.storedFromLink();
  const own = fromLink ? '' : spotify.storedClientId();
  // "Simple" = there's already an app to sign in with (built in, or from a friend's link).
  const simple = !!builtin || fromLink;
  $('invite-note').classList.toggle('hidden', !simple);
  $('byo').classList.toggle('solo', !simple);
  $('byo').open = !simple || !!own;
  $('setup').open = !simple && !own;
  $('client-id').value = own;
  syncOwnId();
  setFieldError('');
  $('welcome-error').textContent = error || '';
  resetConnect();
  startPreview();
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
    if ($('byo').classList.contains('solo')) $('setup').open = true;
    input.focus();
  });
  input.addEventListener('input', () => { setFieldError(''); $('welcome-error').textContent = ''; });
  input.addEventListener('blur', () => {
    const v = spotify.cleanClientId(input.value);
    if (v && !spotify.looksLikeClientId(v)) setFieldError('That doesn’t look like a Client ID. It’s 32 letters and numbers, on your app’s Settings page.');
  });

  $('connect-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('welcome-error').textContent = '';
    const typed = spotify.cleanClientId(input.value);
    const needsOwn = $('byo').classList.contains('solo');
    if (typed && !spotify.looksLikeClientId(typed)) {
      setFieldError('That doesn’t look like a Client ID. It’s 32 letters and numbers, on your app’s Settings page (not the Client secret).');
      return input.focus();
    }
    if (!typed && needsOwn) {
      setFieldError('Paste your Client ID first. The steps above show where to find it.');
      $('setup').open = true;
      return input.focus();
    }
    if (typed) spotify.setClientId(typed, 'typed');
    else if (!spotify.storedFromLink()) spotify.forgetClientId(); // cleared the box: use the built-in app
    syncOwnId();
    $('connect-btn').disabled = true;
    $('connect-btn').textContent = 'Opening Spotify…';
    try { await spotify.login(); } catch (err) { resetConnect(); $('welcome-error').textContent = err.message; }
  });
  // Coming back with the browser's Back button restores a frozen page.
  addEventListener('pageshow', (e) => e.persisted && resetConnect());

  $('demo-btn').addEventListener('click', startDemo);
  $('preview-play').addEventListener('click', () => { $('preview-play').classList.add('hidden'); loadPreview(); });
  addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data?.kkPreview) $('preview-name').textContent = e.data.kkPreview;
  });
  const screen = $('preview');
  new ResizeObserver(() => { $('preview-frame').style.transform = `scale(${screen.clientWidth / 720})`; }).observe(screen);
}

function loadPreview() {
  $('preview-frame').src = `${spotify.redirectUri()}?demo&preview&t=3&scene=${PREVIEW_SCENES[0]}`;
}

function startPreview() {
  // The preview is decoration: with reduced motion it waits to be asked.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) $('preview-play').classList.remove('hidden');
  else loadPreview();
}

async function startDemo() {
  await showStage('demo');
  state.clock = { baseMs: Number(params.get('t') || 0) * 1000, at: performance.now(), playing: true };
  loadTrack(demoTrack(), demoLrc);
  if (PREVIEW) {
    let i = 0;
    setInterval(() => setScene(PREVIEW_SCENES[++i % PREVIEW_SCENES.length]), 14000);
  }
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
  if (spotify.isLoggedIn()) { await showStage('spotify'); poll(); } else showWelcome();
}

start();

// Exposed for testing in the console.
window.kopiskopi = { setScene, state, ctx, engine };
