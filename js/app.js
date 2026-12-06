import * as spotify from './spotify.js';
import { findLyrics, parseLrc } from './lyrics.js';
import { demoTrack, demoLrc } from './demo.js';

const THEMES = [
  { id: 'glow', name: 'Glow' },
  { id: 'karaoke', name: 'Karaoke' },
  { id: 'minimal', name: 'Minimal' },
  { id: 'vinyl', name: 'Vinyl' },
  { id: 'neon', name: 'Neon' },
  { id: 'paper', name: 'Paper' },
];

const $ = (id) => document.getElementById(id);
const els = {
  welcome: $('welcome'), stage: $('stage'), controls: $('controls'),
  clientId: $('client-id'), redirectUri: $('redirect-uri'), welcomeError: $('welcome-error'),
  art: $('art'), trackName: $('track-name'), trackArtist: $('track-artist'),
  progress: $('progress-bar'), lyrics: $('lyrics'), status: $('status'),
  themePicker: $('theme-picker'), offsetLabel: $('offset-label'),
};

const state = {
  mode: null,            // 'spotify' | 'demo'
  track: null,
  lyrics: { kind: 'none', lines: [] },
  clock: { baseMs: 0, at: 0, playing: false },
  activeIdx: -2,
  offsetMs: 0,
  fontScale: Number(localStorage.getItem('kk_font') || 1),
  theme: localStorage.getItem('kk_theme') || 'glow',
  pollTimer: null,
};

/* ---------- playback clock ---------- */

function positionMs() {
  const { baseMs, at, playing } = state.clock;
  let pos = baseMs + (playing ? performance.now() - at : 0);
  if (state.mode === 'demo' && state.track) {
    pos %= state.track.durationMs; // loop the demo song
  }
  return pos;
}

function setClock(ms, playing) {
  state.clock = { baseMs: ms, at: performance.now(), playing };
}

/* ---------- rendering ---------- */

function setStatus(text) {
  els.status.textContent = text || '';
  els.status.classList.toggle('hidden', !text);
}

function renderLyrics() {
  const { kind, lines } = state.lyrics;
  els.lyrics.innerHTML = '';
  els.lyrics.style.transform = '';
  els.lyrics.classList.toggle('unsynced', kind === 'plain');
  state.activeIdx = -2;

  if (kind === 'instrumental') return setStatus('♪ Instrumental ♪');
  if (kind === 'none') return setStatus('No lyrics found for this one.');
  setStatus('');

  const frag = document.createDocumentFragment();
  lines.forEach((line, i) => {
    const div = document.createElement('div');
    div.className = 'line';
    div.dataset.i = i;
    const text = line.text || '♪';
    const span = document.createElement('span');
    span.className = 't';          // inline, so fills flow across wrapped rows
    span.textContent = text;
    div.appendChild(span);
    if (!line.text) div.classList.add('gap');
    frag.appendChild(div);
  });
  els.lyrics.appendChild(frag);
  if (kind === 'plain') {
    const note = document.createElement('div');
    note.className = 'unsynced-note';
    note.textContent = 'These lyrics aren’t time-synced, so scroll along.';
    els.lyrics.prepend(note);
  }
}

function findActive(pos) {
  const lines = state.lyrics.lines;
  let lo = 0, hi = lines.length - 1, ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].time <= pos) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

function centerOn(idx) {
  const target = els.lyrics.children[Math.max(idx, 0)];
  if (!target) return;
  const wrap = els.lyrics.parentElement;
  const y = wrap.clientHeight * 0.42 - (target.offsetTop + target.offsetHeight / 2);
  els.lyrics.style.transform = `translateY(${y}px)`;
}

function updateActive(idx) {
  const children = els.lyrics.children;
  for (let i = 0; i < children.length; i++) {
    const el = children[i];
    const d = i - idx;
    el.classList.toggle('active', d === 0);
    el.classList.toggle('past', d < 0);
    el.classList.toggle('next', d === 1);
    el.style.setProperty('--d', Math.min(Math.abs(d), 6));
    if (d !== 0) el.style.setProperty('--p', d < 0 ? 1 : 0);
  }
  centerOn(idx);
}

function frame() {
  requestAnimationFrame(frame);
  if (!state.track) return;
  const pos = positionMs();
  if (document.body.classList.contains('paused') === state.clock.playing) {
    document.body.classList.toggle('paused', !state.clock.playing);
  }
  els.progress.style.width = `${Math.min(100, (pos / state.track.durationMs) * 100)}%`;

  if (state.lyrics.kind !== 'synced') return;
  const lines = state.lyrics.lines;
  const lyricPos = pos - state.offsetMs;
  const idx = findActive(lyricPos);
  if (idx !== state.activeIdx) {
    state.activeIdx = idx;
    updateActive(idx);
  }
  // Progress through the active line (0 → 1), used by the karaoke fill.
  if (idx >= 0) {
    const start = lines[idx].time;
    const end = lines[idx + 1]?.time ?? state.track.durationMs;
    const p = Math.min(1, Math.max(0, (lyricPos - start) / Math.max(1, Math.min(end - start, 8000))));
    els.lyrics.children[idx]?.style.setProperty('--p', p.toFixed(3));
  }
}

/* ---------- album colours ---------- */

function applyColors(img) {
  let r = 120, g = 90, b = 200;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 24;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 24, 24);
    const data = ctx.getImageData(0, 0, 24, 24).data;
    let tr = 0, tg = 0, tb = 0, tw = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [pr, pg, pb] = [data[i], data[i + 1], data[i + 2]];
      const max = Math.max(pr, pg, pb), min = Math.min(pr, pg, pb);
      const w = (max - min) / 255 + 0.05; // favour colourful pixels
      tr += pr * w; tg += pg * w; tb += pb * w; tw += w;
    }
    [r, g, b] = [tr / tw, tg / tw, tb / tw].map(Math.round);
  } catch { /* image not CORS-readable: keep defaults */ }
  const root = document.documentElement.style;
  root.setProperty('--accent', `rgb(${r}, ${g}, ${b})`);
  root.setProperty('--accent-dark', `rgb(${r * 0.25 | 0}, ${g * 0.25 | 0}, ${b * 0.25 | 0})`);
}

/* ---------- track loading ---------- */

async function loadTrack(track, lrcOverride) {
  state.track = track;
  state.offsetMs = 0;
  updateOffsetLabel();
  els.trackName.textContent = track.name;
  els.trackArtist.textContent = track.artists;
  document.title = `${track.name} · ${track.artists} — kopiskopi`;

  if (track.artUrl) {
    els.art.src = track.artUrl;
    document.documentElement.style.setProperty('--art', `url("${track.artUrl}")`);
  }

  state.lyrics = { kind: 'none', lines: [] };
  els.lyrics.innerHTML = '';
  setStatus('Looking for lyrics…');
  try {
    state.lyrics = lrcOverride
      ? { kind: 'synced', lines: parseLrc(lrcOverride) }
      : await findLyrics(track);
  } catch (err) {
    console.error(err);
    state.lyrics = { kind: 'none', lines: [] };
  }
  if (state.track !== track) return; // song changed while we were fetching
  renderLyrics();
}

/* ---------- spotify polling ---------- */

async function poll() {
  clearTimeout(state.pollTimer);
  let delay = 3000;
  try {
    const now = await spotify.currentlyPlaying();
    if (!now) {
      if (state.track) { state.track = null; state.lyrics = { kind: 'none', lines: [] }; els.lyrics.innerHTML = ''; }
      els.trackName.textContent = 'Nothing playing';
      els.trackArtist.textContent = 'Start something on Spotify';
      els.progress.style.width = '0';
      setStatus('Waiting for music…');
      delay = 5000;
    } else {
      // Compensate for request latency by anchoring to when the response arrived.
      state.clock = { baseMs: now.progressMs, at: now.fetchedAt, playing: now.isPlaying };
      if (now.id !== state.track?.id) await loadTrack(now);
      const remaining = now.durationMs - now.progressMs;
      if (now.isPlaying && remaining < delay) delay = remaining + 400;
    }
  } catch (err) {
    console.warn(err);
    setStatus(err.message);
    delay = 10000;
  }
  state.pollTimer = setTimeout(poll, delay);
}

/* ---------- controls ---------- */

function applyTheme(id) {
  if (!THEMES.some((t) => t.id === id)) id = 'glow';
  state.theme = id;
  localStorage.setItem('kk_theme', id);
  document.body.className = document.body.className.replace(/\btheme-\S+/g, '').trim();
  document.body.classList.add(`theme-${id}`);
  els.themePicker.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', b.dataset.theme === id));
  requestAnimationFrame(() => centerOn(state.activeIdx)); // layouts differ per theme
}

function applyFont() {
  state.fontScale = Math.min(2, Math.max(0.6, state.fontScale));
  localStorage.setItem('kk_font', state.fontScale);
  document.documentElement.style.setProperty('--font-scale', state.fontScale);
  requestAnimationFrame(() => centerOn(state.activeIdx));
}

function updateOffsetLabel() {
  const s = state.offsetMs / 1000;
  els.offsetLabel.textContent = `${s > 0 ? '+' : ''}${s.toFixed(1)}s`;
}

const actions = {
  'font-up': () => { state.fontScale += 0.1; applyFont(); },
  'font-down': () => { state.fontScale -= 0.1; applyFont(); },
  'offset-up': () => { state.offsetMs += 250; updateOffsetLabel(); },
  'offset-down': () => { state.offsetMs -= 250; updateOffsetLabel(); },
  fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
  logout: () => { spotify.logout(); location.reload(); },
  'theme-next': () => applyTheme(THEMES[(THEMES.findIndex((t) => t.id === state.theme) + 1) % THEMES.length].id),
};

function buildControls() {
  for (const t of THEMES) {
    const b = document.createElement('button');
    b.className = 'theme-chip';
    b.dataset.theme = t.id;
    b.role = 'radio';
    b.textContent = t.name;
    b.addEventListener('click', () => applyTheme(t.id));
    els.themePicker.appendChild(b);
  }
  els.controls.addEventListener('click', (e) => {
    const a = e.target.closest('[data-action]')?.dataset.action;
    if (a) actions[a]();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return;
    const map = { t: 'theme-next', f: 'fullscreen', ArrowLeft: 'offset-down', ArrowRight: 'offset-up', '+': 'font-up', '=': 'font-up', '-': 'font-down' };
    if (map[e.key] && state.mode) { e.preventDefault(); actions[map[e.key]](); }
  });

  // Hide the controls and cursor when the mouse is idle.
  let idleTimer;
  const wake = () => {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
  };
  ['mousemove', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, wake, { passive: true }));
  wake();

  window.addEventListener('resize', () => centerOn(state.activeIdx));
  els.art.addEventListener('load', () => applyColors(els.art));
}

/* ---------- screens ---------- */

function showStage(mode) {
  state.mode = mode;
  els.welcome.classList.add('hidden');
  els.stage.classList.remove('hidden');
  els.controls.classList.remove('hidden');
  document.querySelector('[data-action="logout"]').title = mode === 'demo' ? 'Back' : 'Disconnect';
}

function showWelcome(error) {
  els.welcome.classList.remove('hidden');
  els.stage.classList.add('hidden');
  els.controls.classList.add('hidden');
  els.clientId.value = spotify.getClientId();
  els.redirectUri.textContent = spotify.redirectUri();
  els.welcomeError.textContent = error || '';
  els.welcomeError.classList.toggle('hidden', !error);
}

async function start() {
  buildControls();
  applyTheme(state.theme);
  applyFont();
  requestAnimationFrame(frame);

  $('connect-btn').addEventListener('click', async () => {
    spotify.setClientId(els.clientId.value);
    try { await spotify.login(); } catch (e) { showWelcome(e.message); }
  });
  $('demo-btn').addEventListener('click', () => {
    showStage('demo');
    setClock(0, true);
    loadTrack(demoTrack(), demoLrc);
  });

  try {
    await spotify.handleRedirect();
  } catch (e) {
    return showWelcome(e.message);
  }

  if (new URLSearchParams(location.search).has('demo')) return $('demo-btn').click();
  if (spotify.isLoggedIn()) {
    showStage('spotify');
    poll();
  } else {
    showWelcome();
  }
}

start();
