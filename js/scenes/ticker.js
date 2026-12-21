// Breaking News: the song breaks as news on a phone, the way lyric videos are
// screen-recorded. A BREAKING alert lands on the lock screen; a tap opens the
// news app on that story. The headline is the line. As the song goes on the
// story is read: the page scrolls to a pull quote, a live video with its
// lower third, a live-blog update, a post someone shared, a photo caption.
// After a few, the next story slides in from the side, or the search bar
// comes down and the line gets typed in. The chorus takes the live video
// full screen. Quiet stretches go to the home screen or the lock screen.
// Everything is one phone and one app, so each step comes out of the last.
import { el, css, rand, randi, pick, chance, lyric, useFonts, coverAmbient, songPlaces } from './lib.js';
import { coversFor } from './art.js';

const UI = "'Inter', system-ui, sans-serif";
const SERIF = "'Newsreader', 'Playfair Display', Georgia, serif";
const DW = 390, DH = 844; // the phone's screen, in design px
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const KICKERS = ['BREAKING', 'LIVE', 'DEVELOPING', 'JUST IN', 'EXCLUSIVE'];
const DEKS = ['Witnesses describe the scene as it unfolds', 'Sources close to the band confirm the details', 'More to follow as the story develops', 'Fans gather as the news spreads', 'Officials decline to comment'];
const BODY = [
  'The news broke late in the evening, and within minutes the replies were pouring in.',
  'Neighbours said they heard it through the wall, then again on the radio, then everywhere.',
  'Nobody at the scene could say how long it had been going on. "It just kept playing," one said.',
  'Our reporter on the ground says the crowd shows no sign of going home.',
];
const HANDLES = [['mei.writes', '#1d4fd8'], ['kopi_kid', '#e0242e'], ['aunty_lin', '#2e9d5b'], ['nightowl', '#8c3fb0'], ['juniper', '#f08a24'], ['lou', '#c2125f']];
const BLOCKS = ['quote', 'live', 'update', 'post', 'photo'];

css('ticker', `
.sc-news { background: #0c0d10; overflow: hidden; font-family: ${UI}; }
.sc-news .cam { position: absolute; left: 50%; top: 50%; width: ${DW}px; height: ${DH}px; transform-origin: 50% 50%; transition: transform 1s cubic-bezier(.65,0,.25,1); }
.sc-news .dev { position: absolute; inset: -14px; border-radius: 62px; background: linear-gradient(145deg, #3a3b3f, #121214 40%, #26272a); box-shadow: 0 0 0 2px #0a0a0b, 0 40px 90px rgba(0,0,0,.6); }
.sc-news.full .dev { display: none; }
.sc-news .scr { position: absolute; inset: 0; border-radius: 48px; overflow: hidden; background: #fff; isolation: isolate; }
.sc-news.full .scr { border-radius: 0; }
.sc-news .sb { position: absolute; left: 0; right: 0; top: 0; height: 50px; z-index: 30; display: flex; align-items: center; justify-content: space-between; padding: 6px 34px 0; font: 600 16px/1 ${UI}; color: #111; pointer-events: none; transition: color .3s; }
.sc-news .sb.lite { color: #fff; }
.sc-news .sb i { display: inline-block; width: 26px; height: 12px; border: 1.5px solid currentColor; border-radius: 4px; opacity: .9; position: relative; }
.sc-news .sb i::after { content: ''; position: absolute; inset: 1.5px; right: 6px; background: currentColor; border-radius: 1.5px; }
.sc-news .island { position: absolute; left: 50%; top: 11px; width: 120px; height: 34px; margin-left: -60px; border-radius: 20px; background: #000; z-index: 31; }
.sc-news.full .island { display: none; }
.sc-news .view { position: absolute; inset: 0; }
.sc-news .view.off { visibility: hidden; }

/* lock screen */
.sc-news .lock { background: #111 center / cover no-repeat; }
.sc-news .lock::before { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.05) 40%, rgba(0,0,0,.45)); }
.sc-news .lock .clk { position: absolute; left: 0; right: 0; top: 96px; text-align: center; color: #fff; font: 600 92px/1 ${UI}; letter-spacing: -.03em; text-shadow: 0 2px 20px rgba(0,0,0,.25); }
.sc-news .lock .day { position: absolute; left: 0; right: 0; top: 74px; text-align: center; color: rgba(255,255,255,.9); font: 600 19px/1 ${UI}; }
.sc-news .ntf { position: absolute; left: 12px; right: 12px; border-radius: 24px; background: rgba(246,246,248,.9); padding: 14px 16px 16px; color: #111; box-shadow: 0 10px 30px rgba(0,0,0,.22); }
.sc-news .ntf .hd { display: flex; align-items: center; gap: 8px; font: 600 13px/1 ${UI}; color: #555; text-transform: uppercase; letter-spacing: .04em; }
.sc-news .ntf .hd b { width: 24px; height: 24px; border-radius: 6px; background: #c8102e; color: #fff; display: grid; place-items: center; font: 800 11px/1 ${SERIF}; letter-spacing: 0; text-transform: none; }
.sc-news .ntf .hd span:last-child { margin-left: auto; text-transform: none; letter-spacing: 0; font-weight: 500; color: #888; }
.sc-news .ntf .tt { margin: 10px 0 4px; font: 800 15px/1.2 ${UI}; color: #c8102e; letter-spacing: .05em; }
.sc-news .ntf .bx { height: 104px; color: #111; }
.sc-news .ntf.old { transform: scale(.94); opacity: .6; }

/* the app */
.sc-news .app { background: #fff; }
.sc-news .bar { position: absolute; left: 0; right: 0; top: 0; height: 104px; z-index: 10; background: rgba(255,255,255,.96); border-bottom: 1px solid #ececec; }
.sc-news .bar .logo { position: absolute; left: 22px; top: 60px; font: 800 26px/1 ${SERIF}; letter-spacing: -.02em; color: #111; }
.sc-news .bar .logo b { color: #c8102e; font-weight: 800; }
.sc-news .bar .sr { position: absolute; right: 20px; top: 58px; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; }
.sc-news .bar .sr::before { content: ''; width: 13px; height: 13px; border: 2.4px solid #111; border-radius: 50%; translate: -2px -2px; }
.sc-news .bar .sr::after { content: ''; position: absolute; width: 8px; height: 2.4px; background: #111; rotate: 45deg; translate: 7px 7px; border-radius: 2px; }
.sc-news .tabs { position: absolute; left: 0; right: 0; top: 104px; height: 44px; z-index: 10; display: flex; gap: 22px; padding: 0 22px; align-items: center; background: #fff; border-bottom: 1px solid #f0f0f0; font: 600 14px/1 ${UI}; color: #8a8a8a; white-space: nowrap; overflow: hidden; }
.sc-news .tabs span.on { color: #111; box-shadow: inset 0 -2.5px 0 #c8102e; padding: 15px 0 14px; }
.sc-news .pages { position: absolute; left: 0; right: 0; top: 148px; bottom: 0; overflow: hidden; }
.sc-news .page { position: absolute; inset: 0; overflow: hidden; background: #fff; }
.sc-news .feed { position: absolute; left: 0; right: 0; top: 0; padding: 22px 22px 400px; transition: transform .9s cubic-bezier(.65,0,.25,1); will-change: transform; }
.sc-news .kick { display: flex; align-items: center; gap: 8px; font: 800 12px/1 ${UI}; letter-spacing: .12em; color: #c8102e; }
.sc-news .kick i { width: 8px; height: 8px; border-radius: 50%; background: #c8102e; animation: nwPulse 1.4s ease-in-out infinite; }
@keyframes nwPulse { 50% { opacity: .25; } }
.sc-news .hl { height: 190px; margin: 12px 0 10px; color: #111; }
.sc-news .dek { font: 400 17px/1.4 ${SERIF}; color: #555; margin-bottom: 14px; }
.sc-news .by { display: flex; align-items: center; gap: 10px; font: 500 13px/1.3 ${UI}; color: #777; margin-bottom: 16px; }
.sc-news .by b { width: 30px; height: 30px; border-radius: 50%; background: #ddd center / cover; flex: none; }
.sc-news .by strong { color: #111; font-weight: 600; }
.sc-news .heroimg { width: 100%; aspect-ratio: 4 / 3; border-radius: 4px; background: #222 center / cover; }
.sc-news .cap { font: 400 12px/1.4 ${UI}; color: #888; margin: 8px 0 18px; }
.sc-news .p { font: 400 17px/1.55 ${SERIF}; color: #222; margin: 0 0 18px; }
.sc-news .blk { margin: 6px 0 26px; }
.sc-news .quote { border-left: 4px solid #c8102e; padding: 4px 0 4px 18px; }
.sc-news .quote .q { height: 150px; color: #111; }
.sc-news .quote small { display: block; margin-top: 10px; font: 600 12px/1 ${UI}; letter-spacing: .08em; color: #999; text-transform: uppercase; }
.sc-news .vid { position: relative; width: 100%; aspect-ratio: 9 / 11; border-radius: 6px; overflow: hidden; background: #000; }
.sc-news .vid .ft { position: absolute; inset: -6%; background: #222 center / cover; animation: nwKen 14s ease-in-out infinite alternate; }
@keyframes nwKen { to { transform: scale(1.12) translate(2%, -2%); } }
.sc-news .vid .shade { position: absolute; inset: 0; background: linear-gradient(transparent 45%, rgba(0,0,0,.7)); }
.sc-news .vid .badge { position: absolute; left: 12px; top: 12px; display: flex; gap: 6px; font: 800 11px/1 ${UI}; letter-spacing: .08em; }
.sc-news .vid .badge b { background: #e0122e; color: #fff; padding: 5px 7px; border-radius: 3px; }
.sc-news .vid .badge span { background: rgba(0,0,0,.55); color: #fff; padding: 5px 7px; border-radius: 3px; font-weight: 600; }
.sc-news .l3 { position: absolute; left: 0; right: 0; bottom: 0; padding: 0 0 14px; }
.sc-news .l3 .tag { display: inline-block; margin-left: 12px; background: #e0122e; color: #fff; font: 800 12px/1 ${UI}; letter-spacing: .1em; padding: 6px 8px; }
.sc-news .l3 .tx { margin: 0 12px; background: #fff; color: #111; height: 96px; padding: 8px 12px; box-sizing: border-box; }
.sc-news .l3 .sub { margin: 0 12px; background: #111; color: #ddd; font: 500 12px/1 ${UI}; padding: 7px 12px; white-space: nowrap; overflow: hidden; }
.sc-news .upd { display: grid; grid-template-columns: 54px 1fr; gap: 0 12px; border-top: 1px solid #eee; padding-top: 16px; }
.sc-news .upd time { font: 700 14px/1.3 ${UI}; color: #c8102e; }
.sc-news .upd time small { display: block; font-weight: 500; color: #999; font-size: 11px; }
.sc-news .upd .u { height: 132px; color: #111; }
.sc-news .post { border: 1px solid #e6e6e6; border-radius: 14px; padding: 14px 16px; }
.sc-news .post .who { display: flex; align-items: center; gap: 10px; font: 700 15px/1.2 ${UI}; color: #111; }
.sc-news .post .who b { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; color: #fff; font: 700 16px/1 ${UI}; }
.sc-news .post .who small { display: block; font-weight: 400; color: #888; font-size: 13px; }
.sc-news .post .t { height: 120px; margin: 10px 0 8px; color: #111; }
.sc-news .post .ct { display: flex; gap: 22px; font: 500 13px/1 ${UI}; color: #888; }
.sc-news .post .ct .hrt { color: #e0245e; }
.sc-news .photo .im { width: 100%; aspect-ratio: 1; border-radius: 4px; background: #222 center / cover; }
.sc-news .photo .c { height: 92px; margin-top: 10px; color: #333; }

/* the chorus: the live video full screen */
.sc-news .live { background: #000; }
.sc-news .live .ft { position: absolute; inset: -4%; background: #111 center / cover; animation: nwKen 16s ease-in-out infinite alternate; }
.sc-news .live .shade { position: absolute; inset: 0; background: linear-gradient(rgba(0,0,0,.35), transparent 25%, transparent 50%, rgba(0,0,0,.8)); }
.sc-news .live .badge { position: absolute; left: 20px; top: 64px; display: flex; gap: 6px; font: 800 12px/1 ${UI}; letter-spacing: .08em; }
.sc-news .live .badge b { background: #e0122e; color: #fff; padding: 6px 8px; border-radius: 3px; }
.sc-news .live .badge span { background: rgba(0,0,0,.5); color: #fff; padding: 6px 8px; border-radius: 3px; font-weight: 600; }
.sc-news .live .l3 { bottom: 70px; }
.sc-news .live .l3 .tx { height: 150px; padding: 10px 14px; }
.sc-news .live .crawl { position: absolute; left: 0; right: 0; bottom: 0; height: 40px; background: #c8102e; color: #fff; overflow: hidden; display: flex; align-items: center; font: 700 14px/1 ${UI}; white-space: nowrap; }
.sc-news .live .crawl span { padding-left: 100%; animation: nwCrawl 22s linear infinite; }
@keyframes nwCrawl { to { transform: translateX(-100%); } }

/* search */
.sc-news .srch { background: #fff; }
.sc-news .srch .fld { position: absolute; left: 16px; right: 16px; top: 60px; min-height: 48px; border-radius: 14px; background: #f1f1f3; padding: 12px 16px 12px 44px; box-sizing: border-box; font: 500 21px/1.3 ${UI}; color: #111; }
.sc-news .srch .fld::before { content: ''; position: absolute; left: 16px; top: 15px; width: 12px; height: 12px; border: 2.2px solid #888; border-radius: 50%; }
.sc-news .srch .fld .car { display: inline-block; width: 2px; height: 1.1em; background: #c8102e; vertical-align: -3px; margin-left: 1px; animation: nwBlink 1s steps(1) infinite; }
@keyframes nwBlink { 50% { opacity: 0; } }
.sc-news .srch .sug { position: absolute; left: 16px; right: 16px; top: 140px; font: 500 17px/1 ${UI}; color: #333; }
.sc-news .srch .sug div { padding: 15px 4px 15px 34px; border-bottom: 1px solid #f0f0f0; position: relative; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-news .srch .sug div::before { content: ''; position: absolute; left: 6px; top: 16px; width: 10px; height: 10px; border: 2px solid #bbb; border-radius: 50%; }
.sc-news .srch .sug b { color: #111; }
.sc-news .kb { position: absolute; left: 0; right: 0; bottom: 0; height: 290px; background: #d4d6dc; padding: 10px 4px 0; box-sizing: border-box; transition: transform .4s cubic-bezier(.2,.8,.2,1); }
.sc-news .kb.down { transform: translateY(100%); }
.sc-news .kb .r { display: flex; justify-content: center; gap: 6px; margin-bottom: 11px; }
.sc-news .kb .r i { width: 32px; height: 44px; border-radius: 6px; background: #fff; box-shadow: 0 1px 0 #898a8d; display: grid; place-items: center; font: 400 21px/1 ${UI}; font-style: normal; color: #111; transition: background .08s; }
.sc-news .kb .r i.dn { background: #b4b7bd; }

/* home screen */
.sc-news .home { background: #222 center / cover; }
.sc-news .home::before { content: ''; position: absolute; inset: 0; background: rgba(0,0,0,.18); }
.sc-news .wdg { position: absolute; left: 22px; right: 22px; top: 72px; height: 168px; border-radius: 26px; background: rgba(255,255,255,.92); padding: 16px 18px; box-sizing: border-box; }
.sc-news .wdg .hd { display: flex; align-items: center; gap: 8px; font: 700 13px/1 ${UI}; color: #c8102e; letter-spacing: .04em; }
.sc-news .wdg .w { height: 104px; margin-top: 10px; color: #111; }
.sc-news .icons { position: absolute; left: 26px; right: 26px; top: 270px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 26px 22px; }
.sc-news .icons div { aspect-ratio: 1; border-radius: 16px; box-shadow: 0 2px 6px rgba(0,0,0,.2); position: relative; }
.sc-news .icons div span { position: absolute; left: -10px; right: -10px; top: calc(100% + 6px); text-align: center; font: 500 11px/1 ${UI}; color: #fff; text-shadow: 0 1px 3px rgba(0,0,0,.5); white-space: nowrap; overflow: hidden; }
.sc-news .icons .news { background: #fff; display: grid; place-items: center; font: 800 26px/1 ${SERIF}; color: #c8102e; }
.sc-news .dock { position: absolute; left: 14px; right: 14px; bottom: 18px; height: 92px; border-radius: 32px; background: rgba(255,255,255,.28); display: flex; justify-content: space-around; align-items: center; }
.sc-news .dock div { width: 62px; height: 62px; border-radius: 16px; }

/* a touch, like a screen recording shows it */
.sc-news .tap { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%; background: rgba(120,120,120,.35); border: 2px solid rgba(255,255,255,.7); z-index: 40; pointer-events: none; }
.sc-news .lw.wait { opacity: .22; }
.sc-news .lw { transition: opacity .18s ease, color .18s; }
`);

export default function ticker(root, ctx) {
  root.classList.add('sc-news');
  useFonts('Inter:wght@400;500;600;700;800', 'Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,700;0,6..72,800;1,6..72,500;1,6..72,600');
  const setAmb = coverAmbient(root);
  const cam = el('div', 'cam', root);
  el('div', 'dev', cam);
  const scr = el('div', 'scr', cam);
  el('div', 'island', scr);
  const sb = el('div', 'sb', scr);
  const sbT = el('span', null, sb, '9:41');
  const sbR = el('span', null, sb, '5G ');
  el('i', null, sbR);

  // ---- views ----
  const lockV = el('div', 'view lock', scr);
  const lkDay = el('div', 'day', lockV), lkClk = el('div', 'clk', lockV);
  const homeV = el('div', 'view home off', scr);
  const wdg = el('div', 'wdg', homeV);
  const wdgHd = el('div', 'hd', wdg); wdgHd.textContent = 'KOPI NEWS · TOP STORY';
  const wdgW = el('div', 'w', wdg);
  const icons = el('div', 'icons', homeV);
  const ICONS = [['News', 'news'], ['Photos', '#f6c343'], ['Music', '#fa2d48'], ['Maps', '#4bbf73'], ['Weather', '#3b8cf0'], ['Notes', '#f8d548'], ['Clock', '#1c1c1e'], ['Camera', '#8e8e93']];
  let newsIcon = null;
  ICONS.forEach(([n, c]) => { const d = el('div', c === 'news' ? 'news' : '', icons); if (c === 'news') { d.textContent = 'K'; newsIcon = d; } else d.style.background = `linear-gradient(160deg, ${c}, color-mix(in srgb, ${c} 70%, #000))`; el('span', null, d, n); });
  const dock = el('div', 'dock', homeV);
  ['#34c759', '#0a84ff', '#ff9f0a', '#5e5ce6'].forEach((c) => { const d = el('div', null, dock); d.style.background = `linear-gradient(160deg, ${c}, color-mix(in srgb, ${c} 70%, #000))`; });

  const appV = el('div', 'view app off', scr);
  const bar = el('div', 'bar', appV);
  el('div', 'logo', bar).innerHTML = 'Kopi <b>News</b>';
  const srBtn = el('div', 'sr', bar);
  const tabs = el('div', 'tabs', appV);
  const tabEls = ['Top Stories', 'Live', 'Music', 'Local', 'Opinion'].map((t, i) => el('span', i ? '' : 'on', tabs, t));
  const pages = el('div', 'pages', appV);

  const liveV = el('div', 'view live off', scr);
  const liveFt = el('div', 'ft', liveV);
  el('div', 'shade', liveV);
  const liveBadge = el('div', 'badge', liveV);
  el('b', null, liveBadge, 'LIVE');
  const liveViews = el('span', null, liveBadge, '');
  const liveL3 = el('div', 'l3', liveV);
  const liveTag = el('div', 'tag', liveL3, 'BREAKING');
  const liveTx = el('div', 'tx', liveL3);
  const liveSub = el('div', 'sub', liveL3);
  const liveCrawl = el('div', 'crawl', liveV);
  const crawlSpan = el('span', null, liveCrawl);

  const srchV = el('div', 'view srch off', scr);
  const fld = el('div', 'fld', srchV);
  const fldT = el('span', null, fld);
  el('span', 'car', fld);
  const sug = el('div', 'sug', srchV);
  const kb = el('div', 'kb down', srchV);
  const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const keyEl = {};
  KEYS.forEach((r) => { const row = el('div', 'r', kb); [...r].forEach((c) => { keyEl[c] = el('i', null, row, c); }); });
  const spaceRow = el('div', 'r', kb); const space = el('i', null, spaceRow, 'space'); space.style.width = '190px'; space.style.fontSize = '15px';

  const VIEWS = { lock: lockV, home: homeV, app: appV, live: liveV, srch: srchV };
  let view = 'lock';
  function show(v) {
    view = v;
    for (const k in VIEWS) VIEWS[k].classList.toggle('off', k !== v);
    sb.classList.toggle('lite', v === 'lock' || v === 'home' || v === 'live');
    root.classList.toggle('full', v === 'live' && tall());
  }

  // ---- state ----
  let lyr = null, said = -1, line = null, cover = ctx.track?.artUrl || '', covers = [], dead = false;
  let page = null, feed = null, feedY = 0, blocksLeft = 0, lastBlock = '', stories = 0, typing = null, chorusOn = false;
  const timers = new Set();
  const later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); if (!dead) f(); }, ms); timers.add(t); return t; };
  const clearLater = () => { timers.forEach(clearTimeout); timers.clear(); };
  const LY = (box, l, o = {}) => (lyr = lyric(box, l, { cap: 200, minSize: 13, gap: 0.26, fill: 0.98, entrance: 'rise', ...o }));

  // ---- fitting the phone to the window, and the camera that leans in on what's being read ----
  const tall = () => root.clientWidth < root.clientHeight * 0.8;
  let camFocus = 0.5, camZoom = 1;
  function fit() {
    const W = root.clientWidth, H = root.clientHeight;
    const full = tall() && view === 'live';
    root.classList.toggle('full', full);
    const base = tall() ? Math.min(W / DW, H / DH) * (full ? 1 : 0.94) : Math.min((H * 0.94) / (DH + 28), (W * 0.9) / (DW + 28));
    const z = tall() ? 1 : camZoom;
    const s = base * z;
    // on a wide screen, lean in on the part of the screen being read (its height share 0..1)
    const ty = tall() ? 0 : (0.5 - camFocus) * DH * s * (z > 1 ? 1 : 0);
    cam.style.transform = `translate(-50%, -50%) translateY(${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
  }
  const lean = (focus, zoom = 1.32) => { camFocus = Math.max(0.3, Math.min(0.7, focus)); camZoom = zoom; fit(); };
  const ro = new ResizeObserver(fit); ro.observe(root);

  function clock() {
    const d = new Date();
    const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
    sbT.textContent = t; lkClk.textContent = t;
    lkDay.textContent = d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  function setCover(u) {
    cover = u || '';
    setAmb(cover);
    const bg = cover ? `url("${cover}")` : '';
    lockV.style.backgroundImage = bg; homeV.style.backgroundImage = bg; liveFt.style.backgroundImage = bg;
  }
  const art = (k = 0) => (covers.length ? covers[k % covers.length] : cover);
  const who = () => (ctx.track?.artists || 'The band').split(',')[0];
  const words = () => songPlaces(ctx, ['Midnight', 'Heartbreak'], '');

  // a touch, as screen recordings show it
  function tap(x, y, then) {
    if (reduce.matches) { then?.(); return; }
    const t = el('div', 'tap', scr);
    t.style.left = x + 'px'; t.style.top = y + 'px';
    t.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.3 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 520, easing: 'ease-out' }).finished.then(() => t.remove(), () => t.remove());
    if (then) later(then, 200);
  }
  // what opens comes out of what was tapped: the new view grows from that box
  function openFrom(v, r, ms = 520) {
    show(v);
    if (reduce.matches || !r) return;
    const t = r.y, l = r.x, rr = DW - (r.x + r.w), b = DH - (r.y + r.h);
    VIEWS[v].animate([{ clipPath: `inset(${t}px ${rr}px ${b}px ${l}px round 22px)` }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: ms, easing: 'cubic-bezier(.32,.72,0,1)' });
  }
  const boxIn = (node) => { const S = scr.getBoundingClientRect(), R = node.getBoundingClientRect(), k = S.width / DW; return { x: (R.left - S.left) / k, y: (R.top - S.top) / k, w: R.width / k, h: R.height / k }; };

  // ---- lock screen: the alert ----
  let notes = [];
  function lockLine(l) {
    if (view !== 'lock') show('lock');
    clock();
    notes.forEach((n) => { n.classList.add('old'); });
    const n = el('div', 'ntf', lockV);
    const hd = el('div', 'hd', n);
    el('b', null, hd, 'K'); el('span', null, hd, 'Kopi News'); el('span', null, hd, 'now');
    el('div', 'tt', n, pick(KICKERS));
    const bx = el('div', 'bx', n);
    lockV.appendChild(n);
    notes.unshift(n);
    let y = 300;
    notes.forEach((x, k) => { x.style.top = y + 'px'; x.style.zIndex = String(10 - k); y += k ? 0 : x.offsetHeight + 12; if (k) x.style.transform = `translateY(${-(k - 1) * 8}px) scale(${1 - k * 0.05})`; });
    while (notes.length > 3) notes.pop().remove();
    LY(bx, l, { family: UI, weight: 600, lineHeight: 1.2, maxSize: 30, mix: false, hero: false });
    if (!reduce.matches) n.animate([{ transform: 'translateY(-40px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
    lean(0.5, 1.12);
  }

  // ---- the app: a story, read as the song goes ----
  function newPage(from) {
    const old = page;
    page = el('div', 'page', pages);
    feed = el('div', 'feed', page);
    feedY = 0;
    if (old) {
      // the next story slides in from the side, like paging through the app
      if (!reduce.matches) {
        page.animate([{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.32,.72,0,1)' });
        old.animate([{ transform: 'none' }, { transform: 'translateX(-30%)', filter: 'brightness(.9)' }], { duration: 560, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' }).finished.then(() => old.remove(), () => old.remove());
      } else old.remove();
    }
    tabEls.forEach((t, i) => t.classList.toggle('on', i === (chance(0.3) ? 2 : 0)));
    stories++;
  }
  function headLine(l) {
    if (view !== 'app') show('app');
    newPage();
    const k = el('div', 'kick', feed); el('i', null, k); k.append(l.isChorus ? 'LIVE' : pick(KICKERS));
    const hl = el('div', 'hl', feed);
    el('div', 'dek', feed, pick(DEKS));
    const by = el('div', 'by', feed);
    const av = el('b', null, by); av.style.backgroundImage = `url("${art(2)}")`;
    const bt = el('span', null, by); el('strong', null, bt, `By ${pick(['Mei Tan', 'Arjun Rao', 'Lou Park', 'Sam Okafor'])}`); bt.append(` · ${randi(2, 9)} min read · Updated just now`);
    const hero = el('div', 'heroimg', feed); hero.style.backgroundImage = `url("${art(1)}")`;
    el('div', 'cap', feed, `${who()} on stage earlier tonight. Photo: Kopi News`);
    el('p', 'p', feed, pick(BODY));
    LY(hl, l, { family: SERIF, weight: 800, lineHeight: 1.08, maxSize: 46 });
    blocksLeft = randi(3, 5);
    lean(0.33, 1.3);
  }
  // a block is added at the end of the story and the page scrolls so it sits in the middle of the screen
  function addBlock(kind, l) {
    const b = el('div', 'blk ' + kind, feed);
    let box;
    if (kind === 'quote') {
      box = el('div', 'q', b);
      el('small', null, b, `— ${pick(['a witness', 'a fan outside', who(), 'a neighbour', 'one caller'])}`);
      LY(box, l, { family: SERIF, weight: 500, lineHeight: 1.15, maxSize: 38 });
      box.style.fontStyle = 'italic';
    } else if (kind === 'live') {
      const v = el('div', 'vid', b);
      const ft = el('div', 'ft', v); ft.style.backgroundImage = `url("${art(randi(0, 4))}")`;
      el('div', 'shade', v);
      const bd = el('div', 'badge', v); el('b', null, bd, 'LIVE'); el('span', null, bd, `${randi(2, 90)}K watching`);
      const l3 = el('div', 'l3', v);
      el('div', 'tag', l3, pick(['BREAKING', 'LIVE', 'NOW']));
      box = el('div', 'tx', l3);
      el('div', 'sub', l3, `${pick(words())} · ${who()} · ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
      LY(box, l, { family: UI, weight: 800, lineHeight: 1.1, maxSize: 30, upper: chance(0.5) });
    } else if (kind === 'update') {
      const u = el('div', 'upd', b);
      const tm = el('time', null, u, new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''));
      el('small', null, tm, 'now');
      box = el('div', 'u', u);
      LY(box, l, { family: SERIF, weight: 700, lineHeight: 1.15, maxSize: 32 });
    } else if (kind === 'post') {
      const p = el('div', 'post', b);
      const [h, c] = pick(HANDLES);
      const w = el('div', 'who', p); const av = el('b', null, w, h[0].toUpperCase()); av.style.background = c;
      const nm = el('span', null, w, h); el('small', null, nm, `@${h} · 1m`);
      box = el('div', 't', p);
      const ct = el('div', 'ct', p);
      el('span', null, ct, `↺ ${randi(40, 900)}`);
      const hr = el('span', 'hrt', ct, `♥ ${randi(1, 9)}.${randi(0, 9)}K`);
      LY(box, l, { family: UI, weight: 500, lineHeight: 1.25, maxSize: 30, mix: false });
      if (!reduce.matches) later(() => hr.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], 300), 900);
    } else {
      const im = el('div', 'im', b); im.style.backgroundImage = `url("${art(randi(1, 5))}")`;
      box = el('div', 'c', b);
      LY(box, l, { family: SERIF, weight: 500, lineHeight: 1.2, maxSize: 26, mix: false, hero: false });
    }
    if (chance(0.5)) el('p', 'p', feed, pick(BODY));
    // scroll so the new block's words sit in the middle of what's on screen
    const pageH = DH - 148;
    const bb = boxIn(box), fb = boxIn(feed);
    const target = bb.y - fb.y + bb.h / 2;
    feedY = Math.max(0, target - pageH * 0.5);
    feed.style.transform = `translateY(${-feedY}px)`;
    lean(0.58, 1.3);
    blocksLeft--;
    lastBlock = kind;
  }

  // ---- search: the line typed in as it's sung ----
  function searchLine(l) {
    const r = boxIn(srBtn);
    openFrom('srch', r, 420);
    fldT.textContent = '';
    sug.textContent = '';
    kb.classList.remove('down');
    const txt = l.text;
    const ends = []; { const re = /\S+/g; let m; while ((m = re.exec(txt))) ends.push(m.index + m[0].length); }
    let k = 0, target = 0, stepping = false;
    const step = () => {
      if (dead || typing !== st) return;
      if (k >= target) { stepping = false; return; }
      k++;
      fldT.textContent = txt.slice(0, k);
      const ch = txt[k - 1]?.toLowerCase();
      const key = ch === ' ' ? space : keyEl[ch];
      if (key && !reduce.matches) { key.classList.add('dn'); later(() => key.classList.remove('dn'), 90); }
      if (ch === ' ' || k === txt.length) fillSug(txt.slice(0, k));
      later(step, 28 + Math.random() * 30);
    };
    const st = (i) => { target = Math.max(target, ends[Math.min(i, ends.length - 1)] || 0); if (!stepping) { stepping = true; step(); } };
    typing = st;
    if (!l.wordTimes?.length) st(ends.length - 1);
    lyr = { light: (i) => typing === st && st(i), spans: [] };
    lean(0.3, 1.32);
  }
  function fillSug(q) {
    sug.textContent = '';
    const ws = q.trim().split(/\s+/);
    const tail = ws.slice(-2).join(' ');
    [q.trim(), `${q.trim()} ${who().toLowerCase()}`, `${tail} lyrics`, `${tail} meaning`].forEach((s, i) => {
      const d = el('div', null, sug);
      const b = el('b', null, d, s.slice(0, q.trim().length));
      d.append(s.slice(q.trim().length));
      if (i) b.style.fontWeight = '500';
    });
  }

  // ---- the chorus: the live feed, full screen ----
  function liveLine(l, first) {
    if (first) {
      let r = null;
      const v = feed?.querySelector('.blk.live:last-of-type .vid');
      if (v && view === 'app') r = boxIn(v);
      liveFt.style.backgroundImage = `url("${art(randi(0, 4))}")`;
      liveViews.textContent = `${randi(40, 400)}K watching`;
      crawlSpan.textContent = shuffleHeads().join('   ●   ');
      openFrom('live', r || { x: 22, y: 300, w: DW - 44, h: 300 }, 560);
      fit();
    }
    liveTag.textContent = pick(['BREAKING', 'LIVE', 'HAPPENING NOW']);
    liveSub.textContent = `${pick(words())} · ${who()} · live`;
    if (!reduce.matches) liveTx.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 380, easing: 'cubic-bezier(.6,0,.2,1)' });
    LY(liveTx, l, { family: UI, weight: 800, lineHeight: 1.08, maxSize: 40, upper: true, entrance: false });
    lean(0.72, 1.2);
  }
  function shuffleHeads() {
    const ws = words();
    return [`${ws[0] || 'Heartbreak'} expected after midnight`, `Crowds gather on ${ws[1] || 'Harbour'} Road`, `${who()} fans queue round the block`, `Officials refuse to comment on ${(ws[2] || 'the song').toLowerCase()}`, 'Last train running on time'].sort(() => Math.random() - 0.5);
  }

  // ---- home screen: the widget carries the line ----
  function homeLine(l) {
    if (view === 'app' && !reduce.matches) {
      // the app shrinks back into its icon
      show('home');
      const r = boxIn(newsIcon);
      appV.classList.remove('off');
      appV.animate([{ clipPath: 'inset(0 0 0 0 round 0px)' }, { clipPath: `inset(${r.y}px ${DW - r.x - r.w}px ${DH - r.y - r.h}px ${r.x}px round 16px)` }], { duration: 480, easing: 'cubic-bezier(.32,.72,0,1)' }).finished.then(() => { if (view === 'home') appV.classList.add('off'); }, () => {});
    } else show('home');
    LY(wdgW, l, { family: SERIF, weight: 700, lineHeight: 1.12, maxSize: 30 });
    lean(0.2, 1.25);
  }

  // ---- where each line goes ----
  function onLine(l) {
    line = l; said = -1; lyr = null;
    if (!covers.length) coversFor(ctx.track).then((c) => { if (c?.length) covers = [cover, ...c.filter((u) => u !== cover)]; }, () => {});
    if (l.isGap || !l.text.trim()) {
      typing = null;
      if (chorusOn) { chorusOn = false; }
      // quiet: back to the lock screen or the home screen, nothing on screen holds a line
      if (view === 'live' || view === 'srch') { show('app'); fit(); }
      if (l.duration > 2500) { clock(); notes.forEach((n) => n.remove()); notes = []; show(chance(0.5) ? 'lock' : 'home'); wdgW.textContent = ''; fit(); }
      lean(0.5, 1);
      return;
    }
    if (l.isChorus) {
      const first = !chorusOn;
      chorusOn = true;
      typing = null;
      return liveLine(l, first);
    }
    if (chorusOn) {
      // out of the chorus: the video shrinks back into the story
      chorusOn = false;
      show('app'); fit();
      headLine(l);
      return;
    }
    if (view === 'lock') {
      if (!notes.length) return lockLine(l);
      // tap the alert: the story opens out of it
      const n = notes[0], r = boxIn(n);
      tap(r.x + r.w / 2, r.y + r.h / 2);
      headLine(l);
      openFrom('app', r, 540);
      return;
    }
    if (view === 'home') {
      const r = boxIn(chance(0.5) ? newsIcon : wdg);
      tap(r.x + r.w / 2, r.y + r.h / 2);
      headLine(l);
      openFrom('app', r, 520);
      return;
    }
    if (view === 'srch') {
      // a result is tapped: its story opens
      typing = null;
      kb.classList.add('down');
      const row = sug.firstElementChild;
      const r = row ? boxIn(row) : { x: 16, y: 140, w: DW - 32, h: 48 };
      tap(r.x + 60, r.y + r.h / 2);
      headLine(l);
      openFrom('app', r, 520);
      return;
    }
    // in the app
    if (!page) return headLine(l);
    if (blocksLeft <= 0) {
      const r = Math.random();
      if (r < 0.55) return headLine(l);
      if (r < 0.8) { tap(DW - 35, 73); return searchLine(l); }
      if (r < 0.9) return homeLine(l);
      show('lock'); notes.forEach((n) => n.remove()); notes = []; return lockLine(l);
    }
    const opts = BLOCKS.filter((b) => b !== lastBlock);
    addBlock(pick(opts), l);
  }

  clock();
  setCover(ctx.track?.artUrl);
  show('lock');
  fit();
  const clk = setInterval(clock, 15000);

  return {
    meta: 'none',
    onTrack(t) {
      clearLater(); typing = null; chorusOn = false;
      covers = []; setCover(t?.artUrl);
      notes.forEach((n) => n.remove()); notes = [];
      pages.textContent = ''; page = null; feed = null; stories = 0;
      show('lock'); lean(0.5, 1);
    },
    onLine,
    onWord({ index }) { said = index; lyr?.light(index); },
    onBeat() {},
    onTick() {},
    onPause(p) { root.getAnimations({ subtree: true }).forEach((a) => { try { if (p && a.playState === 'running') a.pause(); else if (!p && a.playState === 'paused') a.play(); } catch {} }); },
    onReset() { clearLater(); typing = null; chorusOn = false; show('lock'); lean(0.5, 1); },
    destroy() { dead = true; clearLater(); clearInterval(clk); ro.disconnect(); },
  };
}
