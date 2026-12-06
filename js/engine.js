// Drives the active scene from the playback clock: tells it when each lyric
// line starts, how far through the line we are, and when playback pauses.

import { loadScene } from './scenes/index.js';

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();

/** Adds per-line info that scenes use: chorus detection, durations, gaps. */
export function prepareLines(raw, durationMs) {
  const counts = new Map();
  raw.forEach((l) => { const k = norm(l.text || ''); if (k) counts.set(k, (counts.get(k) || 0) + 1); });
  const firstReal = raw.findIndex((l) => norm(l.text || ''));
  return raw.map((l, i) => {
    const text = (l.text || '').trim();
    const k = norm(text);
    const nextTime = raw[i + 1]?.time ?? durationMs ?? l.time + 4000;
    return {
      text,
      index: i,
      time: l.time,
      duration: Math.max(600, Math.min(nextTime - l.time, 12000)),
      isGap: !k,
      isChorus: !!k && counts.get(k) >= 2,
      isFirst: i === firstReal,
      isLast: i === raw.length - 1,
      repeat: raw.slice(0, i).filter((p) => norm(p.text || '') === k).length, // how many times seen before
      next: raw[i + 1]?.text?.trim() || '',
      prev: raw[i - 1]?.text?.trim() || '',
      words: text.split(/\s+/).filter(Boolean),
    };
  });
}

export function createEngine(root, ctx) {
  let inst = null;
  let lines = [];
  let lastIdx = -2;
  let paused = null;
  let loadToken = 0;
  let lastNow = performance.now();
  let notified = null; // track last passed to onTrack
  const notifyTrack = () => { if (inst && ctx.track && notified !== ctx.track) { notified = ctx.track; safe(inst.onTrack, ctx.track); } };

  const safe = (fn, ...args) => {
    try { return fn?.apply(inst, args); } catch (e) { console.error('[scene]', e); }
  };

  async function setScene(id) {
    const token = ++loadToken;
    const factory = await loadScene(id);
    if (token !== loadToken) return;
    if (inst) safe(inst.destroy);
    inst = null;
    // Fresh root element so no listeners, classes or styles leak between scenes.
    const fresh = root.cloneNode(false);
    fresh.className = 'scene';
    fresh.removeAttribute('style');
    root.replaceWith(fresh);
    root = fresh;
    try { inst = factory(root, ctx) || {}; } catch (e) { console.error('[scene]', e); inst = {}; }
    document.body.dataset.meta = inst.meta || 'light';
    lastIdx = -2;
    paused = null;
    notified = null;
    notifyTrack();
  }

  function setLyrics(prepared) {
    lines = prepared;
    lastIdx = -2;
    notifyTrack();
  }

  function findIdx(pos) {
    let lo = 0, hi = lines.length - 1, ans = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (lines[mid].time <= pos) { ans = mid; lo = mid + 1; } else hi = mid - 1;
    }
    return ans;
  }

  function frame(pos, playing) {
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    if (!inst) return;
    if (playing !== paused) { paused = playing; safe(inst.onPause, !playing); }
    const idx = lines.length ? findIdx(pos) : -1;
    if (idx !== lastIdx) {
      const jump = lastIdx !== -2 && idx !== lastIdx + 1;
      lastIdx = idx;
      if (idx >= 0) safe(inst.onLine, lines[idx], { jump });
      else if (jump) safe(inst.onReset);
    }
    const line = idx >= 0 ? lines[idx] : null;
    const p = line ? Math.min(1, Math.max(0, (pos - line.time) / line.duration)) : 0;
    safe(inst.onTick, { dt, now, pos, p, line, playing });
  }

  return {
    setScene,
    setLyrics,
    frame,
    get root() { return root; },
    get scene() { return inst; },
  };
}
