// The Mac app's menu bar dropdown: what's playing and the line being sung,
// lit word by word. Fed by the same now-playing updates as the big window.
import { findLyrics } from './lyrics.js';
import { coverFor } from './demo.js';
import { censor } from './engine.js';

const NATIVE = window.kopiNative;
const $ = (id) => document.getElementById(id);
const clock = { base: 0, at: 0, playing: false };
const pos = () => clock.base + (clock.playing ? performance.now() - clock.at : 0);
let track = null, lines = [], cur = -2, spans = [], times = [];

const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function say(msg) {
  cur = -2; spans = [];
  $('prev').textContent = ''; $('next').textContent = '';
  $('now').className = 'msg';
  $('now').textContent = msg;
}

function setArt(url) {
  $('art').src = url || '';
  $('amb').style.backgroundImage = url ? `url("${url}")` : 'none';
}

async function load(d) {
  track = { id: d.id, name: d.name, artists: d.artist, album: d.album, durationMs: d.durationMs };
  const mine = track;
  lines = [];
  $('name').textContent = d.name;
  $('artist').textContent = d.artist;
  $('t1').textContent = fmt(d.durationMs);
  setArt(d.artUrl);
  say('Finding the words…');
  if (!d.artUrl) coverFor({ name: d.name, artists: d.artist }).then((c) => { if (track === mine && c?.artUrl) setArt(c.artUrl); }).catch(() => {});
  let lyr;
  try { lyr = await findLyrics(track); } catch { lyr = { kind: 'none', lines: [] }; }
  if (track !== mine) return;
  if (lyr.kind === 'synced') lines = lyr.lines.map((l) => ({ time: l.time, text: censor(l.text || '').trim() }));
  else say(lyr.kind === 'plain' ? 'This song only has unsynced words.' : 'No words for this one. Enjoy the song.');
}

function render(i) {
  cur = i;
  const line = lines[i];
  const text = line?.text || '';
  $('prev').textContent = lines[i - 1]?.text || '';
  $('next').textContent = lines.slice(i + 1).find((l) => l.text)?.text || '';
  const now = $('now');
  now.className = 'now';
  now.textContent = '';
  if (!text) { now.textContent = '♪'; spans = []; return; }
  // spread the words across the first 85% of the line, by length
  const words = text.split(/\s+/);
  const end = lines[i + 1]?.time ?? line.time + 4000;
  const span = Math.min(end - line.time, 8000) * 0.85;
  const total = words.reduce((a, w) => a + w.length + 1, 0);
  let acc = 0;
  times = words.map((w) => { const t = line.time + (span * acc) / total; acc += w.length + 1; return t; });
  spans = words.map((w, j) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; now.append(s, j < words.length - 1 ? ' ' : ''); return s; });
  now.style.setProperty('--fs', text.length > 60 ? '19px' : text.length > 36 ? '22px' : '26px');
  void now.offsetWidth; now.classList.add('enter');
}

function frame() {
  requestAnimationFrame(frame);
  if (!track) return;
  const p = pos();
  $('t0').textContent = fmt(p);
  $('bar').style.width = `${Math.min(100, (p / Math.max(1, track.durationMs)) * 100)}%`;
  if (!lines.length) return;
  let i = -1;
  while (i + 1 < lines.length && lines[i + 1].time <= p) i++;
  if (i !== cur) {
    if (i < 0) { cur = i; say('…'); $('next').textContent = lines.find((l) => l.text)?.text || ''; return; }
    render(i);
  }
  spans.forEach((s, j) => s.classList.toggle('on', times[j] <= p));
}

NATIVE?.onNowPlaying((d) => {
  if (!d || d.error || d.state === 'stopped' || d.state === 'none') {
    clock.playing = false;
    document.body.classList.add('paused');
    if (!d || d.state === 'none') { track = null; $('name').textContent = 'kopiskopi'; $('artist').textContent = 'Nothing playing'; setArt(''); say('Play a song in Spotify or Apple Music.'); }
    else if (d.error === 'permission') say(`Allow kopiskopi to see ${d.app}: System Settings → Privacy & Security → Automation.`);
    else if (d.error) say(`Couldn’t read ${d.app}: ${d.detail || 'no reason given'}`);
    else say(`${d.source === 'music' ? 'Music' : 'Spotify'} is open but nothing’s playing.`);
    return;
  }
  const playing = d.state === 'playing';
  document.body.classList.toggle('paused', !playing);
  if (d.id !== track?.id) { clock.base = d.positionMs; clock.at = performance.now(); clock.playing = playing; load(d); return; }
  if (playing !== clock.playing || Math.abs(pos() - d.positionMs) > 350) { clock.base = d.positionMs; clock.at = performance.now(); clock.playing = playing; }
});

$('open').addEventListener('click', () => NATIVE?.openMain?.());
requestAnimationFrame(frame);
