// Fake tempo + loudness. Spotify no longer gives apps tempo or loudness data,
// so we infer a beat grid from the lyric timestamps themselves: sung lines
// almost always start on a beat, so the period that best lines up all the
// line onsets is (very likely) the song's beat. Words are then placed on
// that grid, which keeps the beat and the words in step with each other.

const TAU = Math.PI * 2;

/** Rough syllable count, used to spread words across a line. */
export function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-zÀ-ɏ]/g, '');
  if (!w) return 1;
  const groups = w.replace(/e$/, '').match(/[aeiouyà-ÿ]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

/** Extra time (in syllables) for a word that's drawn out when sung. */
export function held(word, last) {
  const w = word.toLowerCase();
  let x = 0;
  if (/([a-z])\1\1/.test(w)) x += 2;                       // a letter three times: "sooo", "nooo"
  if (/[~…]/.test(w) || /-[aeiouy]/.test(w)) x += 1;         // "baby~", "yeah-eah", "oh-oh"
  if (/^(?:o+h+|a+h+|o+o+h*|whoa+|yea+h*|mm+|na+|la+|hey+)[,.!?]*$/.test(w)) x += 1; // the sung-out syllables
  if (last && /[aeiouy]h?[,.!?]*$/.test(w.replace(/[^a-z,.!?]/g, ''))) x += 0.5; // a line ending on an open vowel is held
  return x;
}

/** How well onsets line up with a grid of `period` ms. Returns [strength 0..1, phase ms]. */
function fitGrid(onsets, period, weights) {
  let x = 0, y = 0, wsum = 0;
  onsets.forEach((t, i) => {
    const w = weights ? weights[i] : 1;
    const a = (t / period) * TAU;
    x += Math.cos(a) * w; y += Math.sin(a) * w; wsum += w;
  });
  if (!wsum) return [0, 0];
  let phase = (Math.atan2(y, x) / TAU) * period;
  if (phase < 0) phase += period;
  return [Math.hypot(x, y) / wsum, phase];
}

/**
 * Analyses prepared lines in place. Adds to each line:
 *   beatPhase (ms, local grid anchor), wordTimes (absolute ms per word)
 * Returns { period, bpm, confidence }.
 */
export function analyzeBeat(lines) {
  const onsets = lines.filter((l) => !l.isGap).map((l) => l.time);
  let period = 500, confidence = 0;
  if (onsets.length >= 4) {
    // 70–180 BPM, scored by alignment with a gentle preference for ~115 BPM
    // (breaks the half/double-time tie the maths can't decide on its own).
    let best = -1;
    for (let p = 333; p <= 857; p += 1) {
      const [s] = fitGrid(onsets, p);
      const bpm = 60000 / p;
      const prior = Math.exp(-(Math.log2(bpm / 115) ** 2) / (2 * 0.38 ** 2));
      const score = s * (0.55 + 0.45 * prior);
      if (score > best) { best = score; period = p; confidence = s; }
    }
  }

  // Local phase per line from its neighbours, so slight tempo drift or
  // sloppy timestamps don't push the grid off the words.
  lines.forEach((l, i) => {
    const near = [], w = [];
    for (let j = Math.max(0, i - 4); j <= Math.min(lines.length - 1, i + 4); j++) {
      if (lines[j].isGap) continue;
      near.push(lines[j].time);
      w.push(j === i ? 3 : 1 / (1 + Math.abs(j - i)));
    }
    l.beatPhase = near.length ? fitGrid(near, period, w)[1] : (onsets.length ? fitGrid(onsets, period)[1] : 0);
  });

  // Words: spread by syllables at a natural singing rate, snapped to a
  // quarter-beat grid. The first word stays exactly on the timestamp.
  const quarter = period / 4;
  lines.forEach((l) => {
    const n = l.words.length;
    l.wordTimes = [];
    if (!n) return;
    // a word written stretched out is sung stretched out: "sooo", "ooh", "baby~", "yeah-eah" take longer
    const syl = l.words.map((w, k) => syllables(w) + held(w, k === n - 1));
    const total = syl.reduce((a, b) => a + b, 0);
    const span = Math.min(l.duration * 0.88, total * (period / 2), l.duration - quarter);
    let acc = 0, prev = -Infinity;
    l.words.forEach((_, k) => {
      let t = l.time + (span * acc) / total;
      if (k > 0) {
        t = l.beatPhase + Math.round((t - l.beatPhase) / quarter) * quarter; // snap
        if (t <= prev) t = prev + quarter;
      }
      l.wordTimes.push(t);
      prev = t;
      acc += syl[k];
    });
    // never spill past the line
    const end = l.time + l.duration * 0.95;
    const last = l.wordTimes[n - 1];
    if (last > end && n > 1) l.wordTimes = l.wordTimes.map((t) => l.time + ((t - l.time) * (end - l.time)) / (last - l.time));
  });

  return { period, bpm: Math.round(60000 / period), confidence };
}

/**
 * Beat state at a position, given the current line (or null).
 * phase: 0..1 through the beat; index: beat number; bar: 0..3 with 0 on the
 * beat the line started on; energy: fake loudness 0..1.
 */
export function beatAt(pos, line, analysis, durationMs) {
  const P = analysis.period;
  const anchor = line ? line.beatPhase : 0;
  const b = (pos - anchor) / P;
  const index = Math.floor(b);
  const phase = b - index;
  const lineBeat = line ? Math.round((line.time - anchor) / P) : 0;
  const bar = (((index - lineBeat) % 4) + 4) % 4;
  // loudness: section level × kick on every beat (stronger on the downbeat)
  let level = !line ? 0.35 : line.isGap ? 0.4 : line.isChorus ? 0.95 : 0.68;
  if (line && !line.isGap) {
    const wps = line.words.length / (line.duration / 1000);
    level = Math.min(1, level + Math.min(0.12, wps * 0.025));
  }
  if (durationMs) {
    level *= Math.min(1, pos / 6000 + 0.3) * Math.min(1, (durationMs - pos) / 5000 + 0.2);
  }
  const kick = Math.exp(-phase * (bar === 0 ? 4 : 6)) * (bar === 0 ? 1 : 0.75);
  return { period: P, bpm: analysis.bpm, index, phase, bar, level, kick, energy: Math.min(1, level * (0.55 + 0.45 * kick)) };
}
