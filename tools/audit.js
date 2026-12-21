#!/usr/bin/env node
// Shot audit (dev only). Plays demo songs through scenes, fast, at four screen sizes, and every
// half second checks that the line being sung is readable:
//   offscreen  less than 90% of the line's box is inside the viewport
//   faint      the line is under 0.85 opacity (counting its parents)
//   covered    more than 15% of a grid of points over the line hit something opaque on top
//   contrast   sung words under 4.5:1 against the pixels behind them (sampled from a screenshot)
//   missing    no element on screen holds the line at all
// Hi-Fi also gets a staging check:
//   crowded    more than one prop covers over 5% of the screen
//   small      the hero prop covers under 70% of the screen and under 85% of its short side
// Writes audit-report.html (+ audit/frames/*.jpg for failing frames) at the repo root.
//
//   node tools/audit.js                         every scene × every song × 4 sizes
//   SCENES=turntable SONGS=0,2 SIZES=1440x900 SPEED=4 SECS=60 WORKERS=3 node tools/audit.js
//
// Needs Playwright (require('playwright')). Serves the repo itself on a local port.

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'audit');
const env = (k, d) => process.env[k] || d;
const SCENES = env('SCENES', 'mashup,turntable,home,popups,ticker,subway').split(',');
const SONGS = env('SONGS', '0,1,2,3,4,5,6').split(',').map(Number);
const SIZES = env('SIZES', '1440x900,1040x992,768x1024,500x900').split(',').map((s) => s.split('x').map(Number));
const SPEED = Number(env('SPEED', 2)); // at 4× most lines are over before a scene's entrance move ends
const SECS = Number(env('SECS', 0)); // song seconds to play; 0 = the whole song
const WORKERS = Number(env('WORKERS', 3));
const STEP = Number(env('STEP', 500)); // ms between samples (real time)
const GRACE = Number(env('GRACE', 600)); // real ms a new line gets to arrive
const KEEP = Number(env('KEEP', 12)); // thumbnails kept per scene × failure type × size
const NAMES = { mashup: 'Mashup', turntable: 'Hi-Fi', home: 'At Home', popups: "Back in '99", ticker: 'Breaking News', subway: 'Night Train' };

/* ---------- a tiny static server for the repo ---------- */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
function serve() {
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

/* ---------- outside requests (lyrics, covers, fonts) fetched once ---------- */
const cache = new Map();
async function cached(route) {
  const url = route.request().url();
  if (!cache.has(url)) {
    cache.set(url, route.fetch().then(async (r) => ({ status: r.status(), headers: r.headers(), body: await r.body() })).catch(() => null));
  }
  const hit = await cache.get(url);
  if (!hit) return route.abort();
  return route.fulfill(hit);
}

/* ---------- measured inside the page ---------- */
async function sample() {
  const A = window.__kkAudit;
  if (!A) return null;
  const m = await import('/js/lyriccheck.js');
  const root = document.getElementById('scene');
  const VW = innerWidth, VH = innerHeight;
  const area = (r) => Math.max(0, Math.min(r.right, VW) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, VH) - Math.max(r.top, 0));
  const shotEl = root.querySelector('[data-shot]');
  const out = { pos: A.pos, idx: A.idx, text: A.text, time: A.time, duration: A.duration, gap: A.isGap || !A.text, shot: shotEl?.dataset.shot || '', cutting: !!root.querySelector('[data-cutting], .set.going') };
  // props (Hi-Fi marks its components with data-prop)
  const props = [...root.querySelectorAll('[data-prop]')].map((e) => {
    const r = e.getBoundingClientRect();
    const vis = m.opacityChain(e) > 0.05;
    const w = Math.max(0, Math.min(r.right, VW) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, VH) - Math.max(r.top, 0));
    // short: how much of the screen's shorter side the prop spans (its height on a wide screen)
    // short: how much of the screen's shorter side the prop spans; long: the most it spans either way (a phone fills the height)
    return { name: e.dataset.prop, frac: vis ? area(r) / (VW * VH) : 0, short: vis ? (VW >= VH ? h / VH : w / VW) : 0, long: vis ? Math.max(w / VW, h / VH) : 0, hero: e.hasAttribute('data-hero') };
  }).filter((p) => p.frac > 0);
  out.props = props;
  out.sets = [...root.querySelectorAll('.set')].map((x) => x.className.replace(/^set s-/, '') + ':' + getComputedStyle(x).visibility[0]).join(' ');
  if (out.gap) return out;
  const els = m.lyricEls(root, A);
  if (!els.length) { out.best = null; return out; }
  let best = null;
  for (const e of els) {
    // the line's box is its words, not the holder they sit in (a fridge shelf, a whole page)
    let r = e.getBoundingClientRect();
    const ws = [...e.querySelectorAll('.lw')].map((w) => w.getBoundingClientRect()).filter((q) => q.width > 1 && q.height > 1);
    if (ws.length) {
      const l = Math.min(...ws.map((q) => q.left)), t = Math.min(...ws.map((q) => q.top));
      const rr = Math.max(...ws.map((q) => q.right)), bb = Math.max(...ws.map((q) => q.bottom));
      r = { left: l, top: t, right: rr, bottom: bb, width: rr - l, height: bb - t };
    }
    if (r.width < 4 || r.height < 4) continue;
    const inFrac = area(r) / (r.width * r.height);
    const op = m.opacityChain(e);
    // grid of points over the part of the box that's on screen
    let pts = 0, hit = 0;
    for (let i = 1; i <= 5; i++) for (let j = 1; j <= 3; j++) {
      const x = r.left + (r.width * i) / 6, y = r.top + (r.height * j) / 4;
      if (x < 1 || y < 1 || x > VW - 1 || y > VH - 1) continue;
      pts++;
      if (!e.closest('svg') && m.coveredBy(e, x, y)) hit++;
      else if (e.closest('svg')) { const c = m.coveredBy(e.closest('svg'), x, y); if (c && !e.closest('svg').contains(c)) hit++; }
    }
    const sung = [...e.querySelectorAll('.lw:not(.wait)')];
    const ink = sung.length ? sung[sung.length - 1] : e;
    const cs = getComputedStyle(ink);
    const color = e.closest('svg') && cs.fill && cs.fill !== 'none' && !/^rgb\(0, 0, 0\)$/.test(cs.fill) ? cs.fill : cs.color;
    const cand = { box: [r.left, r.top, r.width, r.height], inFrac, op, cover: pts ? hit / pts : 1, color, tag: e.tagName.toLowerCase() + '.' + String(e.className?.baseVal ?? e.className).split(' ')[0] };
    const score = cand.inFrac * 2 + Math.min(1, cand.op) - cand.cover;
    if (!best || score > best.score) best = { ...cand, score };
  }
  out.best = best;
  return out;
}

/* ---------- contrast from screenshot pixels (in a helper page) ---------- */
async function contrastOf(helper, jpg, box, color) {
  return helper.evaluate(async ({ b64, box, color }) => {
    const img = new Image(); img.src = 'data:image/jpeg;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const sx = img.width / innerWidth || 1;
    const [x, y, w, h] = box.map((v) => Math.round(v));
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(img.width, x + w), y1 = Math.min(img.height, y + h);
    if (x1 - x0 < 3 || y1 - y0 < 3) return null;
    const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data;
    const tc = (color.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
    const lum = (r, gg, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(gg) + 0.0722 * f(b); };
    const Lt = lum(...tc);
    let inkN = 0, n = 0; const bg = [];
    const step = Math.max(1, Math.floor(Math.sqrt(((x1 - x0) * (y1 - y0)) / 6000)));
    for (let yy = 0; yy < y1 - y0; yy += step) for (let xx = 0; xx < x1 - x0; xx += step) {
      const i = (yy * (x1 - x0) + xx) * 4; n++;
      const dist = Math.hypot(d[i] - tc[0], d[i + 1] - tc[1], d[i + 2] - tc[2]);
      if (dist < 48) inkN++; else if (dist > 90) bg.push(lum(d[i], d[i + 1], d[i + 2]));
    }
    // big bold type fills its own box: then the background is read from a band just outside it
    if (bg.length < n * 0.15) {
      const pad = 14, bx0 = Math.max(0, x0 - pad), by0 = Math.max(0, y0 - pad), bx1 = Math.min(img.width, x1 + pad), by1 = Math.min(img.height, y1 + pad);
      const dd = g.getImageData(bx0, by0, bx1 - bx0, by1 - by0).data;
      for (let yy = 0; yy < by1 - by0; yy += 2) for (let xx = 0; xx < bx1 - bx0; xx += 2) {
        const X = bx0 + xx, Y = by0 + yy;
        if (X >= x0 && X < x1 && Y >= y0 && Y < y1) continue;
        const i = (yy * (bx1 - bx0) + xx) * 4;
        bg.push(lum(dd[i], dd[i + 1], dd[i + 2]));
      }
    }
    if (!bg.length) return { ratio: 1.2, ink: inkN / n };
    bg.sort((a, b) => a - b);
    const Lb = bg[Math.floor(bg.length / 2)];
    const ratio = (Math.max(Lt, Lb) + 0.05) / (Math.min(Lt, Lb) + 0.05);
    return { ratio: +ratio.toFixed(2), ink: +(inkN / n).toFixed(2) };
  }, { b64: jpg.toString('base64'), box, color });
}

/* ---------- one run: a song through a scene at a size ---------- */
async function run(browser, base, job, sink) {
  const [W, H] = job.size;
  const ctx = await browser.newContext({ viewport: { width: W, height: H } });
  await ctx.addInitScript(() => { try { localStorage.setItem('kk_hint', '1'); } catch {} });
  await ctx.route(/^https:\/\/(lrclib\.net|itunes\.apple\.com|is\d-ssl\.mzstatic\.com|fonts\.(googleapis|gstatic)\.com)\//, cached);
  const page = await ctx.newPage();
  const helper = await ctx.newPage();
  await helper.setViewportSize({ width: W, height: H });
  const errors = [];
  page.on('console', (msg) => { if (/error|warning/.test(msg.type()) && !/lyric check/.test(msg.text())) errors.push(msg.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${base}/?demo&audit&scene=${job.scene}&song=${job.song}&t=0&speed=${SPEED}`);
  await page.waitForFunction(() => window.__kkAudit && window.__kkAudit.n > 0, null, { timeout: 30000 }).catch(() => {});
  // loading took song time at this speed: back to 0:00 (the scrubber's Home key)
  await page.focus('#scrub').catch(() => {});
  await page.keyboard.press('Home').catch(() => {});
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(300);
  const t0 = Date.now();
  let lastPos = -1, lineIdx = -2, lineSince = 0, checked = 0, failed = 0;
  const limit = SECS ? SECS * 1000 : Infinity;
  for (;;) {
    const s = await page.evaluate(sample).catch((e) => { if (process.env.DEBUG) console.log("sample error", e.message); return null; });
    if (process.env.DEBUG) console.log("sample", s && Math.round(s.pos), s && s.idx, s && s.gap, s && s.best && s.best.tag);
    if (!s) break;
    if (s.pos < lastPos - 3000 || s.pos > limit || Date.now() - t0 > 6 * 60e3) break; // next song, or done
    lastPos = s.pos;
    if (s.idx !== lineIdx) { lineIdx = s.idx; lineSince = Date.now(); }
    const fails = [];
    let detail = '';
    if (job.scene === 'turntable' && s.props.length && !s.cutting) {
      const big = s.props.filter((p) => p.frac > 0.05);
      if (big.length > 1) { fails.push('crowded'); detail += big.map((p) => `${p.name} ${Math.round(p.frac * 100)}%`).join(', ') + '. ' + (process.env.DEBUG ? s.sets : ''); }
      const hero = s.props.find((p) => p.hero) || s.props.slice().sort((a, b) => b.frac - a.frac)[0];
      if (hero && hero.frac < 0.7 && hero.short < 0.85 && !(hero.name === 'phone' && hero.long >= 0.9)) { fails.push('small'); detail += `hero ${hero.name} ${Math.round(hero.frac * 100)}% of screen, ${Math.round(hero.short * 100)}% of short side. `; }
    }
    const remaining = (s.time + s.duration - s.pos) / SPEED;
    const settled = Date.now() - lineSince >= GRACE && remaining > 250;
    let jpg = null;
    if (!s.gap && settled) {
      checked++;
      const b = s.best;
      if (!b) { fails.push('missing'); }
      else {
        if (b.inFrac < 0.9) { fails.push('offscreen'); detail += `${Math.round(b.inFrac * 100)}% on screen. `; }
        if (b.op < 0.85) { fails.push('faint'); detail += `opacity ${b.op.toFixed(2)}. `; }
        if (b.cover > 0.15) { fails.push('covered'); detail += `${Math.round(b.cover * 100)}% covered. `; }
        if (b.inFrac >= 0.5 && b.op >= 0.5) {
          jpg = await page.screenshot({ type: 'jpeg', quality: 70 });
          const c = await contrastOf(helper, jpg, b.box, b.color).catch(() => null);
          if (c && c.ratio < 4.5) { fails.push('contrast'); detail += `contrast ${c.ratio}:1 (${b.color}). `; }
        }
      }
    }
    if (fails.length) {
      failed++;
      jpg ||= await page.screenshot({ type: 'jpeg', quality: 70 }).catch(() => null);
      sink.fail({ ...job, pos: s.pos, text: s.text, shot: s.shot, fails, detail, tag: s.best?.tag || '', jpg });
    }
    await page.waitForTimeout(STEP);
  }
  sink.done({ ...job, checked, failed, errors });
  await ctx.close();
}

/* ---------- report ---------- */
function report(fails, runs) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sizeKey = (s) => s.join('×');
  const cell = (scene, size) => {
    const rs = runs.filter((r) => r.scene === scene && sizeKey(r.size) === size);
    const c = rs.reduce((a, r) => a + r.checked, 0), f = fails.filter((x) => x.scene === scene && sizeKey(x.size) === size).length;
    return `<td class="${f ? 'bad' : 'ok'}">${f}<small> / ${c}</small></td>`;
  };
  const sizes = SIZES.map(sizeKey);
  const errs = [...new Set(runs.flatMap((r) => r.errors))];
  let h = `<!doctype html><meta charset="utf-8"><title>kopiskopi shot audit</title><style>
body{font:14px/1.4 system-ui,sans-serif;margin:24px;background:#f3efe6;color:#1d1b19}h1{font-size:26px;margin:0 0 4px}h2{margin:32px 0 6px}h3{margin:18px 0 6px;font-size:15px}
table{border-collapse:collapse;margin:12px 0}td,th{border:1px solid #cfc7b6;padding:6px 12px;text-align:center}td.bad{background:#ffd9e6;font-weight:700}td.ok{background:#d6f2ef}small{color:#777;font-weight:400}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}figure{margin:0;background:#fff;padding:6px;border-radius:6px}figure img{width:100%;display:block}figcaption{font-size:12px;color:#444;margin-top:4px}code{background:#fff;padding:1px 4px}</style>
<h1>kopiskopi shot audit</h1><p>${new Date().toISOString().slice(0, 16).replace('T', ' ')} · speed ${SPEED}× · sample every ${STEP} ms · songs ${SONGS.join(', ')} · cells show failing samples / samples checked while a line was active</p>
<table><tr><th>Scene</th>${sizes.map((s) => `<th>${s}</th>`).join('')}</tr>${SCENES.map((sc) => `<tr><th>${esc(NAMES[sc] || sc)}</th>${sizes.map((s) => cell(sc, s)).join('')}</tr>`).join('')}</table>
<p><b>${fails.length}</b> failing samples in total. ${errs.length ? `<b>${errs.length}</b> console errors/warnings: <code>${errs.slice(0, 8).map(esc).join('</code> <code>')}</code>` : 'No console errors or warnings.'}</p>`;
  for (const sc of SCENES) {
    const fs_ = fails.filter((f) => f.scene === sc);
    if (!fs_.length) continue;
    h += `<h2>${esc(NAMES[sc] || sc)} <small>${fs_.length} failing samples</small></h2>`;
    const types = [...new Set(fs_.flatMap((f) => f.fails))];
    for (const t of types) {
      const ft = fs_.filter((f) => f.fails.includes(t));
      h += `<h3>${t} <small>${ft.length}</small></h3><div class="grid">`;
      for (const f of ft.filter((x) => x.file).slice(0, KEEP * sizes.length)) {
        h += `<figure><img loading="lazy" src="${f.file}"><figcaption><b>${f.size.join('×')}</b> · song ${f.song} · ${(f.pos / 1000).toFixed(1)}s${f.shot ? ' · shot ' + esc(f.shot) : ''}<br>“${esc(f.text.slice(0, 60))}”<br>${esc(f.detail || f.fails.join(', '))} ${f.tag ? '<small>' + esc(f.tag) + '</small>' : ''}</figcaption></figure>`;
      }
      h += '</div>';
    }
  }
  fs.writeFileSync(path.join(ROOT, 'audit-report.html'), h);
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const jobs = [];
  for (const size of SIZES) for (const scene of SCENES) for (const song of SONGS) jobs.push({ size, scene, song });
  const fails = [], runs = [], kept = new Map();
  const sink = {
    fail(f) {
      const k = `${f.scene}|${f.fails[0]}|${f.size.join('x')}`;
      const n = kept.get(k) || 0;
      if (f.jpg && n < KEEP) {
        kept.set(k, n + 1);
        f.file = `audit/frames/${f.scene}-${f.size.join('x')}-s${f.song}-${Math.round(f.pos)}.jpg`;
        fs.writeFileSync(path.join(ROOT, f.file), f.jpg);
      }
      delete f.jpg; fails.push(f);
    },
    done(r) { runs.push(r); console.log(`${r.size.join('x')} ${r.scene} song ${r.song}: ${r.failed}/${r.checked} failing${r.errors.length ? `, ${r.errors.length} console errors` : ''}`); },
  };
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(WORKERS, jobs.length) }, async () => {
    while (next < jobs.length) { const j = jobs[next++]; try { await run(browser, base, j, sink); } catch (e) { console.log('run failed', j, e.message); } }
  }));
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ fails, runs }, null, 1));
  report(fails, runs);
  console.log(`\n${fails.length} failing samples → audit-report.html`);
})();
