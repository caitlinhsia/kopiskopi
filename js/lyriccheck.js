// Dev-only: warns in the console when the line being sung isn't readable on screen.
// On for localhost / test hosts, or any page opened with ?lyriccheck.
// A line counts as shown when some lyric element holding its words is inside the
// viewport, at least 60% opaque all the way up its parents, and not covered at its centre.

const DEBUG = (() => { try { return new URLSearchParams(location.search).has('lyricdebug'); } catch { return false; } })();
const letters = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function lyricCheckOn() {
  try {
    const q = new URLSearchParams(location.search);
    if (q.has('lyriccheck')) return true;
    return /^(localhost|127\.0\.0\.1|kk\.test)$/.test(location.hostname);
  } catch { return false; }
}

export function opacityChain(e) {
  let o = 1;
  for (let n = e; n && n.nodeType === 1; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (cs.visibility === 'hidden' || cs.display === 'none') return 0;
    o *= parseFloat(cs.opacity);
  }
  return o;
}

// the first thing stacked above the lyric at a point that would actually hide it:
// an opaque fill, or a picture; glass, glare and other see-through layers don't count
export function coveredBy(e, x, y) {
  for (const h of document.elementsFromPoint(x, y)) {
    if (e.contains(h) || h.contains(e)) return null;
    if (h.closest('.kk-fx')) continue;
    if (opacityChain(h) < 0.6) continue;
    if (/^(IMG|CANVAS|VIDEO)$/.test(h.tagName)) return h;
    const m = getComputedStyle(h).backgroundColor.match(/[\d.]+/g);
    if (m && (m.length < 4 || +m[3] >= 0.6)) return h;
  }
  return null;
}

/** The elements showing the line's words (tools/audit.js uses this too). */
export function lyricEls(root, line) {
  const want = letters(line.text);
  if (want.length < 2) return [];
  const els = [...root.querySelectorAll('.kk-lyric, .kk-say')].filter((e) => {
    const t = letters(e.textContent).replace(/_/g, '');
    return t.length >= 2 && (want.includes(t.slice(0, 12)) || t.includes(want.slice(0, 12)));
  });
  // some scenes set the words in other ways (text on a path, split-flap cells, chat bubbles): also find the
  // smallest elements that hold the start of the line (a hidden copy elsewhere mustn't hide a shown one)
  {
    const key = want.slice(0, Math.min(12, want.length));
    const hold = (e) => letters(e.textContent).includes(key);
    if (hold(root)) {
      let layer = [root];
      for (;;) {
        const next = layer.flatMap((e) => [...e.children].filter(hold));
        if (!next.length) break;
        layer = next;
      }
      for (const e of layer) if (e !== root && !els.includes(e)) els.push(e);
    }
  }
  return els;
}

/** Why the line isn't readable, or '' if it is. */
export function lyricProblem(root, line) {
  if (letters(line.text).length < 2) return '';
  const els = lyricEls(root, line);
  if (!els.length) return 'no lyric element for the line' + (DEBUG ? ' [' + [...root.querySelectorAll('.kk-lyric')].map((e) => letters(e.textContent).slice(0, 24)).join(' | ') + ']' : '');
  let why = '';
  for (const e of els) {
    const r = e.getBoundingClientRect();
    const sung = [...e.querySelectorAll('.lw:not(.wait)')];
    const probe = (sung.length ? sung[sung.length - 1] : e).getBoundingClientRect();
    if (r.width < 4 || r.height < 4) { why ||= 'lyric has no size'; continue; }
    if (r.right < 8 || r.left > innerWidth - 8 || r.bottom < 8 || r.top > innerHeight - 8) { why ||= 'lyric off-screen'; continue; }
    const o = opacityChain(e);
    if (o < 0.6) { why = `lyric opacity ${o.toFixed(2)}`; continue; }
    const cx = Math.min(innerWidth - 2, Math.max(2, probe.left + probe.width / 2));
    const cy = Math.min(innerHeight - 2, Math.max(2, probe.top + probe.height / 2));
    // text set on a curve (svg) has a box much bigger than its letters: its centre says nothing
    const cover = e.closest('svg') ? null : coveredBy(e, cx, cy);
    if (cover) { why = `lyric covered by ${cover.tagName.toLowerCase()}.${String(cover.className?.baseVal ?? cover.className).split(' ')[0]}`; continue; }
    return '';
  }
  return why;
}

/** Warns when a line has been unreadable for a while; with ?lyricdebug also logs how late each line showed up. */
export function createLyricCheck(grace = 900) {
  let since = 0, lineKey = null, told = '', shown = false, from = 0;
  return (root, line, pos, now) => {
    if (!root || !line || line.isGap || !line.text || document.querySelector('dialog[open]')) { since = 0; return; }
    const key = line.time;
    // a line joined partway (the page just opened, or a seek) is timed from when we first saw it
    if (key !== lineKey) { lineKey = key; since = 0; told = ''; shown = false; from = pos - line.time > 600 ? pos : line.time; }
    const late = pos - from;
    if (line.time + line.duration - pos < 300) return; // the tail end, where it may leave
    const why = lyricProblem(root, line);
    if (!why) {
      if (!shown && DEBUG) console.info(`[lyric check] shown after ${Math.round(late)}ms: "${line.text.slice(0, 30)}"`);
      shown = true; since = 0; return;
    }
    if (late < grace) return; // give the scene a moment to bring the line on
    if (!since) { since = now; return; }
    if (now - since > 400 && why !== told) {
      told = why;
      console.warn(`[lyric check] "${line.text.slice(0, 40)}" at ${(pos / 1000).toFixed(1)}s: ${why}`);
    }
  };
}
