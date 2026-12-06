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
  localStorage.setItem('kk_scene', id);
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
  $('controls').classList.remove('hidden');
  await setScene(state.sceneId);
}

function showWelcome(error) {
  $('welcome').classList.remove('hidden');
  $('client-id').value = spotify.getClientId();
  $('redirect-uri').textContent = spotify.redirectUri();
  $('welcome-error').textContent = error || '';
  $('welcome-error').classList.toggle('hidden', !error);
}

async function startDemo() {
  await showStage('demo');
  state.clock = { baseMs: Number(params.get('t') || 0) * 1000, at: performance.now(), playing: true };
  loadTrack(demoTrack(), demoLrc);
}

async function start() {
  buildPicker();
  bindControls();
  updateSceneLabel();
  requestAnimationFrame(loop);

  $('connect-btn').addEventListener('click', async () => {
    spotify.setClientId($('client-id').value);
    try { await spotify.login(); } catch (e) { showWelcome(e.message); }
  });
  $('demo-btn').addEventListener('click', startDemo);

  try { await spotify.handleRedirect(); } catch (e) { return showWelcome(e.message); }

  if (params.has('demo')) return startDemo();
  if (spotify.isLoggedIn()) { await showStage('spotify'); poll(); } else showWelcome();
}

start();

// Exposed for testing in the console.
window.kopiskopi = { setScene, state, ctx, engine };
