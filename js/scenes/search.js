// Search Bar: a search engine, line by line. A line gets typed into the box
// (sometimes with a typo), suggestions drop down underneath with the next
// line among them, then it's entered: the results page slides in with the
// line as the featured answer (words lighting as they're sung), "Did you
// mean" when it was misspelt, a row of image results made of album covers,
// an artist panel, ordinary links, and the page scrolls on down. The chorus
// is "Trending". On a phone it's a phone browser instead of a laptop.
import { el, css, anim, rand, pick, chance, sequencer, fitRows, fontReady, clamp, room, lyric, useFonts } from './lib.js';
import { coversFor, look, applyLook } from './art.js';

const FAM = "'Schibsted Grotesk', sans-serif";
const SERIF = "'Newsreader', Georgia, serif";
const TAILS = [' lyrics', ' meaning', ' chords', ' song', ' live', ' acoustic', ' karaoke', ' who sings', ' tiktok', ' sped up'];
const SITES = ['lyricsbox.net', 'songmeaning.org', 'chordhub.com', 'reddit-ish.com/r/music', 'tunewiki.fm', 'vidtube.com', 'kopi.fm', 'musiclore.blog'];
const TYPOS = { a: 's', e: 'w', i: 'u', o: 'i', s: 'd', t: 'r', n: 'b', r: 'e', l: 'k', u: 'y' };
const MAG = '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
const TREND = '<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>';
const MIC = '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

css('search', `
.sc-search .lap { position: relative; width: var(--lw); }
.sc-search .lid { position: relative; aspect-ratio: 1.6; padding: 2.2%; border-radius: calc(var(--lw) * .025) calc(var(--lw) * .025) 0 0; background: linear-gradient(#2b2c30, #17181b);
  box-shadow: inset 0 0 0 1px #45464c, 0 calc(var(--lw) * .02) calc(var(--lw) * .06) rgba(0,0,0,.5); }
.sc-search .lid::before { content: ''; position: absolute; left: 50%; top: .8%; width: .7%; aspect-ratio: 1; border-radius: 50%; background: #0a0a0c; box-shadow: inset 0 0 0 1px #333; }
.sc-search .scr { position: relative; height: 100%; container-type: size; overflow: hidden; background: #fbfaf7; color: #1f1f1f; border-radius: 3px; font-family: ${FAM}; }
.sc-search .scr::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(125deg, rgba(255,255,255,.18), transparent 32%); z-index: 9; }
.sc-search .base { position: relative; left: -7%; width: 114%; height: calc(var(--lw) * .028); border-radius: 0 0 calc(var(--lw) * .03) calc(var(--lw) * .03) / 0 0 calc(var(--lw) * .02) calc(var(--lw) * .02);
  background: linear-gradient(#d6d8dc, #8e9196); box-shadow: 0 calc(var(--lw) * .02) calc(var(--lw) * .03) rgba(0,0,0,.45); }
.sc-search .base::before { content: ''; position: absolute; left: 42%; right: 42%; top: 0; height: 40%; border-radius: 0 0 8px 8px; background: #a9acb1; }
.sc-search .mug { position: absolute; right: -14%; bottom: 0; width: calc(var(--lw) * .1); aspect-ratio: .9; border-radius: 0 0 22% 22%; background: linear-gradient(90deg, #b8462e, #e26a4b 40%, #a63b24); }
.sc-search .mug::after { content: ''; position: absolute; right: -30%; top: 20%; width: 34%; height: 45%; border: calc(var(--lw) * .012) solid #c4513a; border-left: 0; border-radius: 0 50% 50% 0; }
/* phone browser */
.sc-search .lap.mobile .lid { aspect-ratio: .5; padding: 3%; border-radius: calc(var(--lw) * .12); background: linear-gradient(145deg, #3a3a3e, #141416); box-shadow: inset 0 0 0 1px #55565c, 0 calc(var(--lw) * .08) calc(var(--lw) * .16) rgba(0,0,0,.6); }
.sc-search .lap.mobile .lid::before { top: 2.4%; width: 26%; height: 2.6%; aspect-ratio: auto; translate: -50% 0; border-radius: 99px; background: #000; box-shadow: none; z-index: 10; }
.sc-search .lap.mobile .scr { border-radius: calc(var(--lw) * .095); }
.sc-search .lap.mobile .base, .sc-search .lap.mobile .mug { display: none; }
.sc-search .chrome { position: absolute; left: 0; right: 0; top: 0; height: 6cqh; display: flex; align-items: center; gap: 1.2cqw; padding: 0 2cqw; background: #e9e6e0; border-bottom: 1px solid #d8d3ca; z-index: 3; font-size: 2.2cqh; color: #6d665e; }
.sc-search .chrome i { width: 1.1cqh; height: 1.1cqh; border-radius: 50%; background: #d1ccc3; flex: none; }
.sc-search .chrome i:nth-child(1) { background: #e0675a; } .sc-search .chrome i:nth-child(2) { background: #e4b34b; } .sc-search .chrome i:nth-child(3) { background: #68b56a; }
.sc-search .chrome span { flex: 1; margin: 0 6cqw; padding: .3em 1em; border-radius: 99px; background: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-search .mobile .chrome { top: auto; bottom: 0; height: 9cqh; padding: 0 4cqw 2cqh; border-top: 1px solid #d8d3ca; border-bottom: 0; font-size: 2cqh; }
.sc-search .mobile .chrome i { display: none; }
.sc-search .mobile .chrome span { margin: 0; text-align: center; }
.sc-search .home { position: absolute; inset: 6cqh 0 0; z-index: 1; transition: opacity .3s, translate .45s cubic-bezier(.2,.8,.2,1); }
.sc-search .mobile .home { inset: 5cqh 0 9cqh; }
.sc-search .logo { position: absolute; left: 50%; top: 10%; translate: -50% 0; font: 700 clamp(30px, 9cqmin, 96px)/1 'Fredoka', sans-serif; letter-spacing: -.02em; white-space: nowrap; }
.sc-search .logo span:nth-child(1) { color: #8a4b23; } .sc-search .logo span:nth-child(2) { color: #d9822b; } .sc-search .logo span:nth-child(3) { color: #3d7a4a; }
.sc-search .logo span:nth-child(4) { color: #c23b3b; } .sc-search .logo span:nth-child(5) { color: #2d5aa8; }
.sc-search .box { position: absolute; left: 50%; top: 30%; translate: -50% 0; width: min(90cqw, 1000px); border-radius: calc(var(--fs) * .9); background: #fff; z-index: 2;
  box-shadow: 0 .3cqmin 1.2cqmin rgba(60,40,20,.18), 0 0 0 1px #e6e1d8; padding: .45em 2.2em .45em 2.2em; font: 400 var(--fs, 34px)/1.25 ${FAM}; }
.sc-search .box.open { border-radius: calc(var(--fs) * .9) calc(var(--fs) * .9) 0 0; }
.sc-search .box > svg { position: absolute; top: .55em; width: .8em; fill: none; stroke: #8a8178; stroke-width: 2.2; stroke-linecap: round; }
.sc-search .box > svg.l { left: .8em; } .sc-search .box > svg.r { right: .8em; stroke: #2d5aa8; }
.sc-search .q { white-space: pre-wrap; word-break: break-word; }
.sc-search .caret { display: inline-block; width: .06em; height: 1.05em; margin-left: .03em; vertical-align: -.15em; background: #2d5aa8; animation: s-blink 1s steps(1) infinite; }
@keyframes s-blink { 50% { opacity: 0; } }
.sc-search .sugg { position: absolute; left: 0; right: 0; top: 100%; background: #fff; border-radius: 0 0 calc(var(--fs) * .9) calc(var(--fs) * .9); box-shadow: 0 1cqmin 1.6cqmin rgba(60,40,20,.18), 0 0 0 1px #e6e1d8; padding: .3em 0 .6em; font-size: .6em; overflow: hidden; }
.sc-search .sugg div { display: flex; align-items: center; gap: .9em; padding: .35em 1.2em; color: #3b3a38; white-space: nowrap; overflow: hidden; }
.sc-search .sugg div svg { width: 1em; flex: none; fill: none; stroke: #a59c92; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.sc-search .sugg div.hot svg { stroke: #c23b3b; }
.sc-search .sugg div span { overflow: hidden; text-overflow: ellipsis; }
.sc-search .sugg div b { font-weight: 700; color: #1f1f1f; }
.sc-search .sugg div.sel { background: #f3efe8; }
.sc-search .sugg img { width: 1.9em; height: 1.9em; border-radius: .25em; object-fit: cover; margin-left: auto; flex: none; }
.sc-search .tag { padding: .05em .5em; border-radius: 1em; background: #fde7e3; color: #c23b3b; font-size: .8em; font-weight: 700; flex: none; }
/* results */
.sc-search .res { position: absolute; inset: 6cqh 0 0; z-index: 4; background: #fbfaf7; translate: 0 100%; transition: translate .5s cubic-bezier(.2,.8,.2,1); overflow: hidden; }
.sc-search .mobile .res { inset: 5cqh 0 9cqh; }
.sc-search .res.on { translate: 0 0; }
.sc-search .rhead { display: flex; align-items: center; gap: 3cqw; padding: 2.2cqh 4cqw 0; }
.sc-search .rhead .lg { font: 700 4.4cqh/1 'Fredoka', sans-serif; color: #8a4b23; white-space: nowrap; }
.sc-search .rhead .qb { flex: 1; min-width: 0; padding: .45em 1em; border-radius: 99px; background: #fff; box-shadow: 0 0 0 1px #e6e1d8, 0 2px 6px rgba(60,40,20,.1); font-size: 2.7cqh; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-search .tabs { display: flex; gap: 3.4cqw; padding: 1.6cqh 4cqw 0; margin-left: calc(4cqh * 2.6); font-size: 2.1cqh; color: #6d665e; border-bottom: 1px solid #e6e1d8; }
.sc-search .mobile .tabs { margin-left: 0; }
.sc-search .tabs b { font-weight: 500; padding-bottom: 1.1cqh; } .sc-search .tabs b.on { color: #2d5aa8; box-shadow: inset 0 -3px 0 #2d5aa8; }
.sc-search .feed { padding: 1.6cqh 4cqw 6cqh calc(4cqw + 4cqh * 2.6); display: grid; grid-template-columns: minmax(0, 1fr) 28cqw; gap: 1.5cqh 4cqw; align-items: start; }
.sc-search .mobile .feed { padding-left: 4cqw; grid-template-columns: minmax(0, 1fr); }
.sc-search .stats { grid-column: 1; font-size: 1.8cqh; color: #8a8178; }
.sc-search .dym { grid-column: 1; font-size: 2.3cqh; color: #c23b3b; } .sc-search .dym i { font-style: italic; font-weight: 700; color: #2d5aa8; }
.sc-search .feat { grid-column: 1; border-radius: 1.4cqh; background: #fff; box-shadow: 0 0 0 1px #e6e1d8; padding: 2cqh 2.4cqw 2.2cqh; }
.sc-search .feat .src { font-size: 1.8cqh; color: #6d665e; margin-bottom: .8cqh; }
.sc-search .feat .ans { height: var(--ah); color: #1f1f1f; --ljust: flex-start; --lalign: left; --ghost: .28; }
.sc-search .feat .ans .lw:not(.wait) { background: linear-gradient(transparent 62%, var(--hl, #ffe9a6) 62%); }
.sc-search .feat .ans .lw.hero { margin-left: .08em; padding-right: .06em; }
.sc-search .imgs { grid-column: 1; display: flex; gap: 1cqw; height: 15cqh; }
.sc-search .imgs div { flex: 1; min-width: 0; border-radius: 1cqh; overflow: hidden; background: #ddd; }
.sc-search .imgs img { width: 100%; height: 100%; object-fit: cover; display: block; }
.sc-search .hit { grid-column: 1; }
.sc-search .hit small { display: block; font-size: 1.7cqh; color: #3d7a4a; }
.sc-search .hit b { display: block; font: 500 2.6cqh/1.25 ${FAM}; color: #2d3fa8; }
.sc-search .hit p { margin: .3em 0 0; font: 400 1.9cqh/1.45 ${SERIF}; color: #4b4741; }
.sc-search .hit p em { font-style: normal; font-weight: 700; color: #1f1f1f; }
.sc-search .panel { grid-column: 2; grid-row: 1 / span 6; border-radius: 1.4cqh; box-shadow: 0 0 0 1px #e6e1d8; background: #fff; overflow: hidden; }
.sc-search .mobile .panel { display: none; }
.sc-search .panel .art { aspect-ratio: 1.3; background: #ccc center / cover; }
.sc-search .panel h4 { margin: 1.4cqh 1.6cqw .2cqh; font: 600 3cqh/1.1 ${SERIF}; }
.sc-search .panel p { margin: 0 1.6cqw 1.2cqh; font-size: 1.8cqh; color: #6d665e; }
.sc-search .panel dl { margin: 0 1.6cqw 1.6cqh; display: grid; grid-template-columns: auto 1fr; gap: .5cqh 1cqw; font-size: 1.8cqh; }
.sc-search .panel dt { font-weight: 700; } .sc-search .panel dd { margin: 0; color: #4b4741; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-search .foot { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.4cqmin 3cqmin; background: #f1eee8; color: #7a736b; display: flex; gap: 3cqmin; font: 400 clamp(10px, 1.7cqmin, 15px) ${FAM}; }
@media (prefers-reduced-motion: reduce) { .sc-search .res { transition: none; } }
`);

const typo = (w) => { const i = Math.floor(rand(1, w.length - 1)); const c = w[i]?.toLowerCase(); return TYPOS[c] ? w.slice(0, i) + TYPOS[c] + w.slice(i + 1) : w; };

export default function search(root, ctx) {
  root.classList.add('sc-search');
  useFonts('Newsreader:opsz,wght@6..72,400;6..72,600');
  const { stage } = room(root, { wall: '#1a1d26', light: ['30%', '-10%'], lightColor: 'rgba(255, 220, 170, .25)', floor: 'linear-gradient(#5b4330, #2e2117)', floorHeight: '36%', vignette: 0.6 });
  const lap = el('div', 'lap kk-obj', stage);
  const lid = el('div', 'lid', lap);
  const scr = el('div', 'scr', lid);
  el('div', 'base', lap);
  el('div', 'mug', lap);
  const chrome = el('div', 'chrome', scr);
  el('i', '', chrome); el('i', '', chrome); el('i', '', chrome);
  const url = el('span', '', chrome, 'kopisearch.com');
  const home = el('div', 'home', scr);
  const logo = el('div', 'logo', home);
  ['k', 'o', 'p', 'i', 's'].forEach((c) => el('span', '', logo, c));
  logo.append('earch');
  const box = el('div', 'box', home);
  box.insertAdjacentHTML('afterbegin', MAG.replace('<svg', '<svg class="l"') + MIC.replace('<svg', '<svg class="r"'));
  const q = el('span', 'q', box);
  el('span', 'caret', box);
  let sugg = null;
  const foot = el('div', 'foot', home);
  ['About', 'Privacy', 'Terms', 'Settings'].forEach((t) => el('span', '', foot, t));
  const res = el('div', 'res', scr);

  const seq = sequencer();
  let timers = [], covers = [], lyr = null, said = -1, mobile = false, feed = null, scrollT = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // timers that run on the song's clock, so pausing freezes typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const runDue = (dt) => { tq.t += dt; let guard = 0; while (guard++ < 64) { let i = -1; for (let k = 0; k < tq.q.length; k++) if (tq.q[k].at <= tq.t && (i < 0 || tq.q[k].at < tq.q[i].at)) i = k; if (i < 0) break; const [j] = tq.q.splice(i, 1); try { j.fn(); } catch (e) { console.error(e); } } };

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    mobile = W < H;
    lap.classList.toggle('mobile', mobile);
    root.style.setProperty('--lw', Math.round(mobile ? Math.min(W * 0.92, H * 0.92 * 0.5) : Math.min(W * 0.8, H * 0.8 * 1.6)) + 'px');
  };
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function suggestions(text, l) {
    sugg?.remove();
    sugg = el('div', 'sugg', box);
    box.classList.add('open');
    const typedText = text.trim().toLowerCase();
    const base = l.text.trim();
    const rows = [];
    if (l.isChorus) rows.push({ t: base, hot: true, tag: 'Trending' });
    TAILS.slice().sort(() => Math.random() - 0.5).slice(0, 3).forEach((tl) => rows.push({ t: base + tl }));
    if (covers.length && chance(0.6)) rows.splice(1, 0, { t: `${ctx.track?.name || base}`, img: pick(covers) });
    if (l.nextLine && !l.nextLine.isGap) rows.push({ t: l.nextLine.text });
    rows.slice(0, mobile ? 4 : 5).forEach((r, i) => {
      const d = el('div', r.hot ? 'hot' : '', sugg);
      d.insertAdjacentHTML('afterbegin', r.hot ? TREND : MAG);
      const sp = el('span', '', d);
      const n = r.t.toLowerCase().startsWith(typedText) ? typedText.length : 0;
      if (n) { sp.append(r.t.slice(0, n)); el('b', '', sp, r.t.slice(n)); } else sp.append(r.t);
      if (r.tag) el('span', 'tag', d, r.tag);
      if (r.img) { const im = el('img', '', d); im.src = r.img; im.alt = ''; }
      if (i === 0 && l.isChorus) d.classList.add('sel');
    });
    if (!reduce) anim(sugg, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 160, easing: 'ease-out' });
  }

  async function results(l, typed) {
    res.textContent = '';
    const head = el('div', 'rhead', res);
    if (!mobile) el('div', 'lg', head, 'kopisearch');
    el('div', 'qb', head, typed);
    const tabs = el('div', 'tabs', res);
    ['All', 'Images', 'Videos', 'News', mobile ? null : 'Maps', mobile ? null : 'Shopping'].filter(Boolean).forEach((t, i) => el('b', i ? '' : 'on', tabs, t));
    feed = el('div', 'feed', res);
    el('div', 'stats', feed, `About ${Math.floor(rand(1, 900)).toLocaleString()},${String(Math.floor(rand(0, 999))).padStart(3, '0')},000 results (0.${Math.floor(rand(18, 79))} seconds)`);
    if (typed !== l.text) { const d = el('div', 'dym', feed, 'Showing results for '); el('i', '', d, l.text); }
    const feat = el('div', 'feat', feed);
    el('div', 'src', feat, `${ctx.track?.name || 'Song'} — ${ctx.track?.artists || ''} · Lyrics`);
    const ans = el('div', 'ans', feat);
    const avail = scr.clientHeight * (mobile ? 0.26 : 0.24);
    ans.style.setProperty('--ah', avail + 'px');
    const pics = covers.length ? covers : ctx.track?.artUrl ? [ctx.track.artUrl] : [];
    if (pics.length) {
      const row = el('div', 'imgs', feed);
      for (let i = 0; i < (mobile ? 3 : 5); i++) { const im = el('img', '', el('div', '', row)); im.alt = ''; im.src = pics[i % pics.length]; applyLook(im, { ...look({ mood: ctx.song?.mood, tilt: 0 }), rotate: 0 }, { ms: 0 }); }
    }
    const words = l.text.split(/\s+/);
    for (let i = 0; i < (mobile ? 3 : 4); i++) {
      const h = el('div', 'hit', feed);
      const site = SITES[(i + l.index) % SITES.length];
      el('small', '', h, `https://${site} › ${(ctx.track?.artists || 'music').toLowerCase().replace(/\s+/g, '-')}`);
      el('b', '', h, i === 0 ? `${ctx.track?.name || 'Song'} Lyrics — ${ctx.track?.artists || ''}` : `${words.slice(0, 4).join(' ')}${pick(TAILS)} | ${site.split('.')[0]}`);
      const p = el('p', '', h);
      p.append(pick(['What does it mean when they sing "', 'Fans keep quoting "', 'The line "', 'Everyone is talking about "']));
      el('em', '', p, words.slice(0, 7).join(' '));
      p.append(pick(['"? Here is the story behind it…', '" — and here is why it hits so hard.', '" at the bridge, and honestly same.', '" in the comments for a reason.']));
    }
    if (!mobile && ctx.track) {
      const panel = el('div', 'panel', feed);
      const art = el('div', 'art', panel);
      if (ctx.track.artUrl) art.style.backgroundImage = `url("${ctx.track.artUrl}")`;
      el('h4', '', panel, ctx.track.name);
      el('p', '', panel, `Song by ${ctx.track.artists}`);
      const dl = el('dl', '', panel);
      [['Artist', ctx.track.artists], ['Album', ctx.track.album || ctx.track.name], ['Length', `${Math.floor((ctx.track.durationMs || 0) / 60000)}:${String(Math.floor(((ctx.track.durationMs || 0) % 60000) / 1000)).padStart(2, '0')}`], ['Genre', pick(['Pop', 'Alternative', 'R&B', 'Indie'])]]
        .forEach(([k, v]) => { el('dt', '', dl, k); el('dd', '', dl, v); });
    }
    res.classList.add('on');
    url.textContent = `kopisearch.com/search?q=${encodeURIComponent(typed).slice(0, 40)}`;
    await fontReady(SERIF, 600);
    // a different face and highlighter colour for each answer
    const [fam, wt, lh] = pick([[SERIF, 600, 1.12], [FAM, 600, 1.1], ["'Fredoka', sans-serif", 600, 1.08], [SERIF, 400, 1.12]]);
    await fontReady(fam, wt);
    feat.style.setProperty('--hl', pick(['#ffe9a6', '#ffd3df', '#c9f0d2', '#d5e4ff']));
    ans.style.fontStyle = fam === SERIF && wt === 400 ? 'italic' : '';
    lyr = lyric(ans, l, { family: fam, weight: wt, lineHeight: lh, maxSize: scr.clientHeight * 0.1, gap: 0.24, fill: 0.98 });
    ans.style.setProperty('--hero', '#c23b3b');
    if (said >= 0) lyr.light(said);
    scrollT = 0;
  }

  async function onLine(l) {
    const alive = seq.next();
    tq.q.length = 0;
    await fontReady(FAM);
    if (!alive()) return;
    lyr = null;
    if (l.isGap) { res.classList.remove('on'); q.textContent = ''; sugg?.remove(); sugg = null; box.classList.remove('open'); url.textContent = 'kopisearch.com'; return; }
    // the chorus and every other line go through to a results page; the rest stay on the box
    const toResults = l.isChorus || l.index % 2 === 0;
    // the camera eases to a new angle on the screen
    if (!reduce) { lap.style.transition = 'rotate 1.6s cubic-bezier(.22,1,.36,1), scale 1.6s cubic-bezier(.22,1,.36,1), translate 1.6s cubic-bezier(.22,1,.36,1)'; lap.style.rotate = rand(-2, 2).toFixed(1) + 'deg'; lap.style.scale = (toResults ? rand(1, 1.05) : rand(0.96, 1.01)).toFixed(3); lap.style.translate = `${rand(-2, 2).toFixed(1)}% ${rand(-1.5, 1.5).toFixed(1)}%`; }
    box.style.top = pick(['26%', '30%', '34%']);
    res.classList.remove('on');
    url.textContent = 'kopisearch.com';
    q.textContent = '';
    sugg?.remove(); sugg = null; box.classList.remove('open');
    const W = scr.clientWidth * 0.9 * (mobile ? 0.64 : 0.78);
    const { size: fs } = fitRows(l.text, { family: FAM, weight: 400, maxWidth: W, maxHeight: scr.clientHeight * (toResults ? 0.2 : 0.26), maxSize: clamp(scr.clientHeight * (mobile ? 0.05 : 0.1), 14, 64), lineHeight: 1.25 });
    box.style.setProperty('--fs', fs + 'px');
    // sometimes a finger slips on a word
    const words = l.text.split(' ');
    const slip = toResults && words.length > 2 && chance(0.4) ? Math.floor(rand(0, words.length)) : -1;
    const typed = slip >= 0 && words[slip].length > 3 ? words.map((w, i) => (i === slip ? typo(w) : w)).join(' ') : l.text;
    const chars = [...typed];
    const span = clamp(l.duration * (toResults ? 0.32 : 0.55), 350, 2400);
    chars.forEach((ch, i) => later(() => {
      if (!alive()) return;
      q.textContent = chars.slice(0, i + 1).join('');
      if (i === Math.floor(chars.length * 0.4) || i === chars.length - 1) suggestions(q.textContent, l);
    }, ((i + Math.random() * 0.6) / chars.length) * span));
    if (toResults) later(() => { if (alive()) { sugg?.remove(); sugg = null; box.classList.remove('open'); results(l, typed); } }, span + 260);
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); },
    onTick({ dt }) {
      runDue(dt);
      // the results page drifts down slowly as you read
      if (feed && res.classList.contains('on') && !reduce) {
        scrollT += dt;
        const max = Math.max(0, feed.scrollHeight - res.clientHeight * 0.75);
        const y = Math.min(max, Math.max(0, scrollT - 2.2) * res.clientHeight * 0.05);
        feed.style.translate = `0 ${-y}px`;
      }
    },
    onTrack(t) { q.textContent = ''; sugg?.remove(); sugg = null; res.classList.remove('on'); covers = []; coversFor(t).then((c) => { covers = c; }); },
    onReset() { res.classList.remove('on'); q.textContent = ''; },
    destroy() { seq.cancel(); tq.q.length = 0; ro.disconnect(); },
  };
}
