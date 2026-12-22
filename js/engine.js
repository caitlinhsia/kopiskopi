// Drives the active scene from the playback clock: tells it when each lyric
// line and word starts, where the (inferred) beat is, how loud it "is",
// how far through the line we are, and when playback pauses.
//
// Scene hooks: onTrack, onLine(line, {jump}), onWord({line, index, word}),
// onBeat(beat), onTick({dt, now, pos, p, line, word, wordP, beat, playing}),
// onPause(paused), onReset, destroy.

import { loadScene } from './scenes/index.js';
import { analyzeBeat, beatAt } from './beat.js';
import { createMoods, readSong } from './moods.js';
import { lyricCheckOn, createLyricCheck } from './lyriccheck.js';

// tools/audit.js reads what's being sung from here (?audit only)
const AUDIT = (() => { try { return new URLSearchParams(location.search).has('audit'); } catch { return false; } })();
const SHOWN = 320; // ms: a line's last word stays up at least this long before the next line is handed over
const LEAD = 450; // ms: how early a line is handed over, unless the scene asks for more (its `lead`)
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();

/** Adds per-line info that scenes use: chorus detection, durations, gaps. */
// One style everywhere, an asterisk: a swear word keeps its shape with one vowel starred (sh*t, b*tch, da*n, f*ck).
// Slurs keep only their first letter (n*****): no one needs to read those.
const SWEAR = /\b(mother ?f[u*]ck\w*|f[u]ck\w*|f[u]k\w*|sh[i]t\w*|bullsh[i]t\w*|b[i]tch\w*|c[u]nt\w*|dick(s|head|heads)?|puss(y|ies)|ass(hole|holes)?|dam(n|mit)\w*|nigg\w*|wh[o]re\w*|sl[u]t\w*|h[o]es?|fag(s|got|gots)?|cock(s|sucker)?|tits?|twats?|pricks?|bastards?)\b/gi;
const BLANK = /^(nigg\w*|fag(s|got|gots)?)$/i;
export function censor(text) {
  return String(text).replace(SWEAR, (w) => {
    if (BLANK.test(w)) return w[0] + w.slice(1).replace(/\S/g, '*');
    if (/^mother ?f/i.test(w)) return w.replace(/(f)[u*]/i, '$1*');
    if (/^dam/i.test(w)) return w.slice(0, 2) + '*' + w.slice(3); // da*n, da*mit
    const v = w.slice(1).search(/[aeiouy]/i);
    const i = v >= 0 ? v + 1 : 1;
    return w.slice(0, i) + '*' + w.slice(i + 1);
  });
}

export function prepareLines(raw, durationMs) {
  raw = raw.map((l) => ({ ...l, text: censor(l.text || '') }));
  const counts = new Map();
  raw.forEach((l) => { const k = norm(l.text || ''); if (k) counts.set(k, (counts.get(k) || 0) + 1); });
  const firstReal = raw.findIndex((l) => norm(l.text || ''));
  const out = raw.map((l, i) => {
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
  // neighbouring line objects (next/prev above are just their text)
  out.forEach((l, i) => { l.nextLine = out[i + 1] || null; l.prevLine = out[i - 1] || null; });
  return out;
}

export function createEngine(root, ctx) {
  let inst = null;
  let lines = [];
  let lastIdx = -2, reprised = -1;
  let paused = null;
  let loadToken = 0;
  let lastNow = performance.now();
  let notified = null; // track last passed to onTrack
  let lastWord = -1, lastBeat = null, level = 0.4;
  ctx.beat = { period: 500, bpm: 120, confidence: 0 };
  const moods = createMoods(); // word reactions, song mood, camera (js/moods.js)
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
    moods.attach(root);
    lastIdx = -2;
    paused = null;
    notified = null;
    notifyTrack();
  }

  function setLyrics(prepared) {
    lines = prepared;
    ctx.song = readSong(lines);
    moods.song(ctx.song);
    moods.reset();
    ctx.beat = lines.length ? analyzeBeat(lines) : { period: 500, bpm: 120, confidence: 0 };
    lastIdx = -2;
    lastWord = -1;
    lastBeat = null;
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

  const lead = () => (inst && Number.isFinite(inst.lead) ? inst.lead : LEAD);
  let frozen = []; // animations paused by the engine, resumed together
  function frame(pos, playing) {
    const now = performance.now();
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    if (!inst) return;
    if (playing !== paused) {
      paused = playing;
      // freeze the whole scene on pause: running animations stop where they are
      // and on resume only the ones we paused carry on (finished ones aren't replayed)
      try {
        if (playing) { for (const a of frozen) if (a.playState === 'paused') a.play(); frozen = []; }
        else { frozen = root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running'); frozen.forEach((a) => a.pause()); }
      } catch {}
      safe(inst.onPause, !playing);
      moods.pause(!playing);
    }
    // each line is handed over a moment before it's sung, so the scene's entrance (a card sliding
    // in, the camera settling) lands on the voice; the words still light up on the real clock
    let idx = lines.length ? findIdx(pos + lead()) : -1;
    // ...but never before the line being sung has finished: on a fast song the head start would cut off
    // its last words. The next line waits until the last word has been sung and on screen a moment.
    const cur = lines.length ? findIdx(pos) : -1;
    if (cur >= 0 && idx > cur && !lines[cur].isGap) {
      const L = lines[cur], wt = L.wordTimes;
      const lastWord = wt?.length ? wt[wt.length - 1] : L.time;
      // the head start may take at most the last fifth of the line: slow lines keep it all, fast ones get a short one
      if (pos < Math.max(lastWord + SHOWN, L.time + L.duration * 0.8)) idx = cur;
    }
    // a re-sync with the player can pull the clock back a moment: if that crosses back
    // over the start of the line we're on, stay on it (stepping back and forth replays the line)
    if (lastIdx >= 0 && idx === lastIdx - 1 && lines[lastIdx].time - (pos + lead()) < 1500) idx = lastIdx;
    if (idx !== lastIdx) {
      const jump = lastIdx !== -2 && idx !== lastIdx + 1;
      lastIdx = idx;
      lastWord = -1;
      reprised = -1;
      if (idx >= 0) { safe(inst.onLine, lines[idx], { jump }); if (!jump && playing) moods.line(lines[idx]); document.dispatchEvent(new CustomEvent('kk-line', { detail: lines[idx] })); }
      else if (jump) safe(inst.onReset);
    }
    const line = idx >= 0 ? lines[idx] : null;
    const p = line ? Math.min(1, Math.max(0, (pos - line.time) / line.duration)) : 0;

    // a long held line (sung fast, then held for many seconds) gets a second shot halfway through,
    // so the scene doesn't sit still on finished words: the same line again, every word already sung
    if (line && !line.isGap && playing && line.duration > 8000 && reprised !== idx) {
      const wt = line.wordTimes, sungAt = wt?.length ? wt[wt.length - 1] : line.time;
      const at = Math.max(sungAt + 2500, line.time + line.duration * 0.5);
      if (pos >= at && pos < line.time + line.duration - 2500) {
        reprised = idx;
        const rep = { ...line, reprise: true };
        safe(inst.onLine, rep, { jump: false });
        for (let k = 0; k < line.words.length; k++) safe(inst.onWord, { line: rep, index: k, word: line.words[k], time: wt?.[k] ?? line.time });
      }
    }

    // words (timed on the beat grid)
    let word = -1, wordP = 0;
    if (line?.wordTimes?.length) {
      const wt = line.wordTimes;
      while (word + 1 < wt.length && wt[word + 1] <= pos) word++;
      if (word >= 0) {
        const end = wt[word + 1] ?? line.time + line.duration;
        wordP = Math.min(1, Math.max(0, (pos - wt[word]) / Math.max(1, end - wt[word])));
      }
      if (word > lastWord) {
        for (let k = lastWord + 1; k <= word; k++) safe(inst.onWord, { line, index: k, word: line.words[k], time: wt[k] });
        if (playing && word - lastWord <= 2) for (let k = lastWord + 1; k <= word; k++) moods.word(line, k);
        lastWord = word;
      }
    }

    // beat + fake loudness
    const beat = beatAt(pos, line, ctx.beat, ctx.track?.durationMs);
    level += (beat.level - level) * Math.min(1, dt * 2.5); // smooth section changes
    beat.level = level;
    beat.energy = Math.min(1, level * (0.55 + 0.45 * beat.kick));
    if (!playing) { beat.kick = 0; beat.energy = level * 0.4; }
    if (playing && lastBeat !== null && beat.index > lastBeat) { safe(inst.onBeat, beat); moods.beat(beat); }
    if (lastBeat === null || beat.index > lastBeat || beat.index < lastBeat - 2) lastBeat = beat.index;
    ctx.now = beat;

    moods.tick(playing ? dt : 0);
    // while paused, time stands still for the scene too (canvases stop moving)
    safe(inst.onTick, { dt: playing ? dt : 0, now, pos, p, line, word, wordP, beat, playing });
    if (check && playing && now - lastCheck > 250) { lastCheck = now; try { check(root, line, pos, now); } catch {} }
    if (AUDIT) window.__kkAudit = { text: line?.text || '', time: line?.time ?? -1, duration: line?.duration || 0, isGap: !line || !!line.isGap, pos, playing, idx: lines.indexOf(line), n: lines.length };
  }
  const check = lyricCheckOn() ? createLyricCheck() : null;
  let lastCheck = 0;

  return {
    setScene,
    setLyrics,
    frame,
    get root() { return root; },
    get scene() { return inst; },
  };
}
