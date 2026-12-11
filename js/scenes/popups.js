// Back in '99: a late-night bedroom desk. The old beige monitor, a keypad
// phone standing in its charger, a pager lying on the wood, and a camera
// that moves between them.
//  - On the computer, lines get browsed: typed into kopisearch, then the
//    pointer clicks a result and a page loads with the line on it (a fan
//    page, a forum post, a lyrics site, a guestbook, webmail, a chat room);
//    the next line clicks a link on that page, or goes back and tries another
//    result, or starts a new search. Other lines pop up as an error box,
//    Notepad, a copy dialog, an are-you-sure or an instant message.
//  - The phone buzzes and a contact's text arrives with the line, or the line
//    gets thumbed out on the keypad and sent. Short lines and chorus openers
//    beep in on the pager, which creeps across the desk.
//  - The chorus crashes the machine (blue screen), or sets everything off at
//    once: errors cascade, the phone buzzes, the pager flashes its code.
//    Loud words pile up error boxes or buzz whatever is on screen.
//  - Gaps hang the computer ("Not Responding") and you play snake.
import { el, css, anim, rand, pick, chance, sequencer, fontReady, room, lyric, useFonts, fitRows, clamp, svg } from './lib.js';
import { coversFor } from './art.js';

// period faces only: what a 1999 PC had (with metric-matched web clones as fallbacks)
const ARIAL = "Arial, Arimo, Helvetica, sans-serif";
const VERDANA = `Verdana, 'DejaVu Sans', ${ARIAL}`;
const TAHOMA = `Tahoma, ${VERDANA}`;
const GEORGIA = "Georgia, Gelasio, serif";
const TIMES = "'Times New Roman', Tinos, Times, serif";
const COURIER = "'Courier New', Cousine, monospace";
const IMPACT = "Impact, Anton, 'Arial Black', sans-serif";
const COMIC = "'Comic Sans MS', 'Comic Neue', cursive";
const FAM = ARIAL;
const UI = "'Pixelify Sans', Tahoma, sans-serif";
const MONO = "'VT323', 'Courier New', monospace";
const WEB = TIMES;
const TAILS = [' lyrics', ' meaning', ' chords', ' song', ' live', ' acoustic', ' karaoke', ' who sings', ' midi', ' real audio'];
const SITES = ['lyricsbox.net', 'songmeaning.org', 'chordhub.com', 'geocities.com/~kopi', 'tunewiki.fm', 'angelfire.com/music', 'kopi.fm', 'musiclore.net'];
const TYPOS = { a: 's', e: 'w', i: 'u', o: 'i', s: 'd', t: 'r', n: 'b', r: 'e', l: 'k', u: 'y' };
const typo = (w) => { const i = Math.floor(rand(1, w.length - 1)); const c = w[i]?.toLowerCase(); return TYPOS[c] ? w.slice(0, i) + TYPOS[c] + w.slice(i + 1) : w; };
const MINI = ['feelings.dll is not responding.', 'Not enough memory to forget this.', 'heart.sys has stopped working.', 'Cannot delete: file is in use.', 'This program has performed an illegal operation.', 'Are you sure you want to go back?', 'kopiskopi.exe caused a page fault.', 'Low disk space on drive (H:)'];
const LOUD = new Set(['shake', 'break', 'fire']);
const TITLES = ['kopiskopi.exe', 'Lyrics Error', 'feelings.dll', 'Message from your heart', 'System', 'Warning', 'heart.sys', 'Explorer'];
const SN = ['xXkopiXx', 'sk8rboi_88', 'moonlight_grl', 'tamagotchi_dad', 'frosted_tips', 'dialup_diva', 'bubbletea99', 'angelfire_kid', 'ricecooker_x', 'kopi_o_kosong', 'starry_eyed01', 'mixtape_mei'];
const CONTACTS = ['JESS', 'MUM', 'KOPI', 'ANGEL', 'BFF', 'DAD', 'UNKNOWN', 'MEI', 'SAM', 'BOO'];
const PAGES = ['fan', 'forum', 'lyrics', 'gb', 'mail', 'chat'];
const KEYS = [['1', '.,!?\'1'], ['2', 'abc2'], ['3', 'def3'], ['4', 'ghi4'], ['5', 'jkl5'], ['6', 'mno6'], ['7', 'pqrs7'], ['8', 'tuv8'], ['9', 'wxyz9'], ['*', '+*'], ['0', ' 0'], ['#', '#']];
const ENV = 'M4 8h40v26H4zM4 8l20 15 20-15';
const CODES = ['143', '07734', '911', '1-4-3', '831', '520'];
const ICON_WARN = `<svg viewBox="0 0 32 32"><path d="M16 3 31 29H1z" fill="#ffd400" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/><rect x="14.6" y="11" width="2.8" height="10" fill="#000"/><rect x="14.6" y="23" width="2.8" height="2.8" fill="#000"/></svg>`;
const ICON_STOP = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#e01b1b" stroke="#000" stroke-width="1.5"/><path d="M10 10l12 12M22 10 10 22" stroke="#fff" stroke-width="3.4" stroke-linecap="square"/></svg>`;
const ICON_INFO = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/><circle cx="16" cy="16" r="11.5" fill="#1d5fd0"/><rect x="14.4" y="13.5" width="3.2" height="10" fill="#fff"/><rect x="14.4" y="8.4" width="3.2" height="3.2" fill="#fff"/></svg>`;
const ICON_Q = `<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="#fff" stroke="#000" stroke-width="1.5"/><circle cx="16" cy="16" r="11.5" fill="#1d5fd0"/><path d="M12 12.5a4 4 0 1 1 5.6 3.7c-1 .5-1.6 1.2-1.6 2.3v1" fill="none" stroke="#fff" stroke-width="3"/><rect x="14.4" y="21.5" width="3.2" height="3.2" fill="#fff"/></svg>`;
const ICON_PAGE = `<svg viewBox="0 0 16 16"><path d="M3 1h7l3 3v11H3z" fill="#fff" stroke="#000"/><path d="M5 6h6M5 8h6M5 10h6M5 12h4" stroke="#000080"/></svg>`;
const ICON_MAN = `<svg viewBox="0 0 16 16"><circle cx="8" cy="4.5" r="3" fill="#ffd400" stroke="#000" stroke-width=".8"/><path d="M3 15c0-4 2-6 5-6s5 2 5 6z" fill="#ffd400" stroke="#000" stroke-width=".8"/></svg>`;
const CURSOR = `<svg viewBox="0 0 16 24"><path d="M1 1v18l4.5-4.2 3 7 3-1.3-3-6.8H15z" fill="#fff" stroke="#000" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const SPEAKER = `<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10L5 10H2z" fill="#000"/><path class="w" d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.6a6 6 0 0 1 0 8.8" fill="none" stroke="#000" stroke-width="1.2"/></svg>`;
const CUP = `<svg viewBox="0 0 16 16"><path d="M2 5h9v5a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" fill="#7a3b16" stroke="#000" stroke-width=".8"/><path d="M11 6h1.5a1.8 1.8 0 0 1 0 3.6H11" fill="none" stroke="#000" stroke-width=".9"/><path d="M5 1.5c-.7.8.7 1.4 0 2.4M8 1.5c-.7.8.7 1.4 0 2.4" stroke="#555" stroke-width=".8" fill="none"/></svg>`;
const BELL = '<svg viewBox="0 0 24 24"><path d="M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5zM10 20h4"/></svg>';
const PENV = '<svg viewBox="0 0 24 24"><path d="M3 6h18v12H3zM3 6l9 7 9-7"/></svg>';

css('popups', `
.sc-popups .mon { position: relative; width: var(--mw); aspect-ratio: var(--ma, 1.3); padding: 4% 4.5% 7%; border-radius: calc(var(--mw) * .035) calc(var(--mw) * .035) calc(var(--mw) * .05) calc(var(--mw) * .05);
  background: linear-gradient(#e7e1d2, #cfc7b4); box-shadow: inset 0 2px 0 #fffaf0, inset 0 -4px 0 rgba(0,0,0,.12), 0 calc(var(--mw) * .015) 0 #a69e8b, 0 calc(var(--mw) * .06) calc(var(--mw) * .08) rgba(0,0,0,.6); transform: rotateX(4deg); }
.sc-popups .mon::after { content: ''; position: absolute; left: 50%; bottom: 2.4%; width: 8%; height: 1.6%; translate: -50% 0; border-radius: 99px; background: linear-gradient(#bdb5a2, #e4ddcd); box-shadow: inset 0 1px 1px rgba(0,0,0,.25); }
.sc-popups .pled { position: absolute; right: 8%; bottom: 3%; width: 1.2%; aspect-ratio: 1; border-radius: 50%; background: #39ff5a; box-shadow: 0 0 6px #39ff5a; }
.sc-popups .crt { position: relative; height: 100%; border-radius: calc(var(--mw) * .025) / calc(var(--mw) * .035); padding: 1.6%; background: #1d1b17; box-shadow: inset 0 0 0 2px #7d7564, inset 0 4px 10px #000; }
.sc-popups .desk { position: relative; height: 100%; border-radius: calc(var(--mw) * .018) / calc(var(--mw) * .026); overflow: hidden; background: #0f7f7f; font-family: ${UI}; --u: calc(var(--mw) * .0155); }
.sc-popups .desk::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.14), transparent 45%), repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 1px, transparent 1px 3px); box-shadow: inset 0 0 calc(var(--mw) * .05) rgba(0,0,0,.6); z-index: 40; }
.sc-popups .icons { position: absolute; left: 2.5%; top: 3%; display: grid; gap: calc(var(--mw) * .022); font: 400 var(--u) / 1.1 ${UI}; color: #fff; text-align: center; }
.sc-popups .icons div { width: calc(var(--mw) * .075); }
.sc-popups .icons svg { display: block; width: calc(var(--mw) * .042); margin: 0 auto 4px; filter: drop-shadow(1px 1px 0 rgba(0,0,0,.6)); }
.sc-popups .tb { position: absolute; left: 0; right: 0; bottom: 0; height: 7.5%; background: #c3c3c3; box-shadow: inset 0 1px 0 #dfdfdf, inset 0 2px 0 #fff; display: flex; align-items: center; padding: 0 .8%; gap: .8%; z-index: 30; font: 600 var(--u) / 1 ${UI}; }
.sc-popups .tb .start { padding: 0 1%; height: 74%; display: flex; align-items: center; gap: .3em; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; font-weight: 700; }
.sc-popups .tb .start svg { height: 1.2em; }
.sc-popups .tb .tasks { flex: 1; display: flex; gap: .6%; min-width: 0; height: 74%; }
.sc-popups .tb .task { flex: 0 1 22%; min-width: 0; display: flex; align-items: center; gap: .3em; padding: 0 .6em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 400; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .tb .task.on { box-shadow: inset 1px 1px #000, inset -1px -1px #fff, inset 2px 2px #808080; background: repeating-conic-gradient(#c3c3c3 0 25%, #fff 0 50%) 0 0 / 2px 2px; font-weight: 700; }
.sc-popups .tb .task svg { height: 1.1em; flex: none; }
.sc-popups .tb .tray { display: flex; align-items: center; gap: .6em; padding: 0 .8em; height: 74%; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; font-weight: 400; }
.sc-popups .tb .tray svg { height: 1.2em; } .sc-popups .tb .tray .w { opacity: 0; }
.sc-popups .tb .tray.ding .w { animation: pp-ding .5s steps(2) 2; }
@keyframes pp-ding { 50% { opacity: 1; } }
.sc-popups .win { position: absolute; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr auto; padding: 3px; background: #c3c3c3; z-index: 10;
  box-shadow: inset -1px -1px #000, inset 1px 1px #dfdfdf, inset -2px -2px #808080, inset 2px 2px #fff, 4px 6px 10px rgba(0,0,0,.25); }
.sc-popups .ttl { display: flex; align-items: center; gap: .4em; padding: .25em .4em; background: linear-gradient(90deg, #000080, #1084d0); color: #fff; font: 700 calc(var(--u) * 1.1) / 1.2 ${UI}; }
.sc-popups .ttl span { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .ttl svg { height: 1.1em; }
.sc-popups .ttl s { text-decoration: none; display: grid; place-items: center; width: 1.35em; height: 1.15em; background: #c3c3c3; color: #000; font-size: .9em; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .win.off .ttl { background: linear-gradient(90deg, #808080, #b5b5b5); color: #d4d0c8; }
.sc-popups .body { display: grid; grid-template-columns: auto 1fr; gap: 3%; align-items: center; padding: 3% 4% 1%; min-height: 0; overflow: hidden; }
.sc-popups .body .ic { width: calc(var(--mw) * .065); aspect-ratio: 1; align-self: start; margin-top: 2%; }
.sc-popups .body .txt { height: 100%; color: #000; --ljust: flex-start; --lalign: left; --ghost: .25; }
.sc-popups .btns { display: flex; justify-content: center; gap: 3%; padding: 0 0 3%; }
.sc-popups .btns b { min-width: 20%; padding: .45em .8em; text-align: center; font: 400 var(--u) / 1 ${UI}; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .btns b:first-child { outline: 1px dotted #000; outline-offset: -5px; }
.sc-popups .btns b.down { box-shadow: inset 1px 1px #000, inset -1px -1px #fff, inset 2px 2px #808080; translate: 1px 1px; }
/* notepad */
.sc-popups .win.pad { grid-template-rows: auto auto 1fr; }
.sc-popups .menu { display: flex; gap: 1.1em; padding: .2em .5em; font: 400 var(--u) / 1.2 ${UI}; }
.sc-popups .menu u { text-decoration: none; } .sc-popups .menu u::first-letter { text-decoration: underline; }
.sc-popups .page { margin: 0 2px 2px; background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; padding: 3% 4%; min-height: 0; overflow: hidden; }
.sc-popups .page .txt { height: 100%; color: #000; --ljust: flex-start; --lalign: left; --ghost: 0; align-content: flex-start; }
/* progress */
.sc-popups .fly { position: relative; height: calc(var(--mw) * .05); margin: 3% 5% 0; }
.sc-popups .fly i { position: absolute; top: 20%; width: calc(var(--mw) * .03); height: calc(var(--mw) * .036); background: #fff; border: 1px solid #000; }
.sc-popups .fly .a, .sc-popups .fly .b { position: absolute; top: 0; width: calc(var(--mw) * .05); height: 100%; background: linear-gradient(#ffe48a, #d9a42c); border: 1px solid #000; }
.sc-popups .fly .a { left: 0; } .sc-popups .fly .b { right: 0; }
.sc-popups .meter { margin: 2% 5% 4%; height: calc(var(--u) * 1.4); padding: 2px; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; }
.sc-popups .meter i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #000080 0 calc(var(--u) * .8), transparent calc(var(--u) * .8) calc(var(--u) * 1)); }
.sc-popups .input { margin: 0 4% 3%; padding: .3em .4em; background: #fff; font: 400 var(--u) / 1.2 ${UI}; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .ghost { position: absolute; z-index: 9; pointer-events: none; }
.sc-popups .cursor { position: absolute; z-index: 35; width: calc(var(--mw) * .022); pointer-events: none; filter: drop-shadow(1px 1px 0 rgba(0,0,0,.35)); }
.sc-popups .cursor.wait svg { display: none; }
.sc-popups .cursor.wait::after { content: ''; display: block; width: 100%; aspect-ratio: .7; background: conic-gradient(from 0deg, #fff 0 25%, #000 0 50%, #fff 0 75%, #000 0); clip-path: polygon(0 0, 100% 0, 55% 50%, 100% 100%, 0 100%, 45% 50%); animation: pp-hour 1s steps(4) infinite; }
@keyframes pp-hour { to { rotate: 180deg; } }
.sc-popups .bsod { position: absolute; inset: 0; z-index: 38; background: #0000aa; color: #fff; display: flex; flex-direction: column; justify-content: center; padding: 6% 8%; gap: .8em; font: 400 calc(var(--mw) * .026) / 1.2 ${MONO}; }
.sc-popups .bsod .hd { align-self: center; background: #aaa; color: #0000aa; padding: 0 .5em; }
.sc-popups .bsod .big { font-size: 1.9em; line-height: 1.05; }
.sc-popups .bsod .cur { display: inline-block; width: .55em; height: 1em; background: #fff; vertical-align: -.1em; animation: pp-blink 1s steps(1) infinite; }
@keyframes pp-blink { 50% { opacity: 0; } }
.sc-popups .txt .lw.hero { margin-left: .1em; padding-right: .1em; }
/* browser */
.sc-popups .win.web { grid-template-rows: auto auto minmax(0, 1fr) auto; }
.sc-popups .win > * { min-width: 0; }
.sc-popups .addr { display: flex; align-items: center; gap: .5em; padding: .25em .4em; font: 400 var(--u) / 1.2 ${UI}; }
.sc-popups .addr span { flex: 1; min-width: 0; padding: .15em .4em; background: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .addr i { font-style: normal; padding: .1em .5em; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
.sc-popups .web .view { position: relative; margin: 0 2px 2px; background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; overflow: hidden; min-height: 0; color: #111; font-family: ${WEB}; }
.sc-popups .web .home { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; padding-top: 8%; }
.sc-popups .web .logo { font: 700 var(--lg, 40px) / 1 ${GEORGIA}; letter-spacing: -.02em; white-space: nowrap; margin-bottom: 4%; text-shadow: .04em .04em 0 rgba(0,0,0,.15); }
.sc-popups .web .logo b:nth-child(1) { color: #8a4b23; } .sc-popups .web .logo b:nth-child(2) { color: #d9822b; } .sc-popups .web .logo b:nth-child(3) { color: #3d7a4a; }
.sc-popups .web .logo b:nth-child(4) { color: #c23b3b; } .sc-popups .web .logo b:nth-child(5) { color: #2d5aa8; }
.sc-popups .web .box { position: relative; width: 86%; padding: .3em .5em; background: #fff; font: 400 var(--fs, 24px) / 1.2 ${ARIAL}; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; min-height: 1.5em; }
.sc-popups .web .q { white-space: pre-wrap; word-break: break-word; }
.sc-popups .web .caret { display: inline-block; width: .07em; height: 1.05em; vertical-align: -.15em; background: #000; animation: pp-blink 1s steps(1) infinite; }
.sc-popups .web .go { margin-top: 3%; display: flex; gap: 3%; font: 400 var(--u) / 1 ${UI}; }
.sc-popups .web .go b { padding: .45em 1em; background: #c3c3c3; font-weight: 400; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; white-space: nowrap; }
.sc-popups .web .sugg { position: absolute; left: 0; right: 0; top: 100%; z-index: 2; background: #fff; border: 1px solid #000; font-size: .62em; }
.sc-popups .web .sugg div { padding: .25em .6em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .web .sugg div b { font-weight: 700; }
.sc-popups .web .sugg div.sel { background: #000080; color: #fff; }
.sc-popups .web .res { position: absolute; inset: 0; padding: 3% 4%; display: none; flex-direction: column; gap: 2.4%; background: #fff; }
.sc-popups .web .res.on { display: flex; }
.sc-popups .web .rh { display: flex; align-items: center; gap: 3%; border-bottom: 2px solid #2d5aa8; padding-bottom: 1.6%; font: 400 var(--u) / 1.2 ${ARIAL}; }
.sc-popups .web .rh .logo { font-size: calc(var(--u) * 2); margin: 0; }
.sc-popups .web .rh span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: .2em .4em; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; }
.sc-popups .web .stat { font: 400 calc(var(--u) * .9) / 1.2 ${ARIAL}; color: #555; }
.sc-popups .web .dym { font: 400 var(--u) / 1.2 ${WEB}; color: #c00; } .sc-popups .web .dym i { color: #00c; font-weight: 700; text-decoration: underline; }
.sc-popups .web .feat { flex: none; border: 1px solid #b7b7b7; background: #fffbe8; padding: 2% 3%; }
.sc-popups .web .feat small { display: block; font: 400 calc(var(--u) * .9) / 1.2 ${ARIAL}; color: #666; margin-bottom: .4em; }
.sc-popups .web .ans { height: var(--ah); --ljust: flex-start; --lalign: left; --ghost: .25; color: #111; }
.sc-popups .web .ans .lw:not(.wait) { background: linear-gradient(transparent 62%, var(--hl, #ffe66b) 62%); }
.sc-popups .web .hit { font: 400 var(--u) / 1.3 ${WEB}; }
.sc-popups .web .hit a { display: block; color: #00c; text-decoration: underline; font-size: 1.15em; }
.sc-popups .web .hit small { color: #070; font: 400 .85em / 1.2 ${ARIAL}; }
.sc-popups .web .imgs { display: flex; gap: 1.5%; height: 14%; flex: none; }
.sc-popups .web .imgs img { height: 100%; aspect-ratio: 1; object-fit: cover; border: 1px solid #000; }
/* little errors piling up */
.sc-popups .win.mini { grid-template-rows: auto 1fr auto; width: 34%; height: 22%; }
.sc-popups .win.mini .body { font: 400 var(--u) / 1.25 ${UI}; color: #000; }
.sc-popups .win.mini .body .ic { width: calc(var(--mw) * .045); }
.sc-popups .hang .win, .sc-popups .hang .icons { filter: saturate(.6) brightness(.93); }
/* the browser: toolbar, throbber, status bar */
.sc-popups .addr .thr { margin-left: .1em; width: 2em; height: 1.55em; flex: none; display: grid; place-items: center; position: relative; overflow: hidden; background: #000080; color: #fff; font: 700 .95em/1 ${TIMES}; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; }
.sc-popups .addr .thr.busy::after { content: ''; position: absolute; left: 50%; top: 50%; width: .3em; height: .3em; border-radius: 50%; background: #fff; box-shadow: 0 0 4px #9cf, -.3em -.15em 0 -.05em rgba(255,255,255,.5); animation: pp-met .55s linear infinite; }
@keyframes pp-met { from { translate: -1.2em -.7em; } to { translate: 1em .6em; } }
.sc-popups .addr i.press, .sc-popups .x-a.press { box-shadow: inset 1px 1px #000, inset -1px -1px #fff, inset 2px 2px #808080 !important; }
.sc-popups .web .sbar { display: flex; gap: .4em; padding: .15em .1em 0; font: 400 calc(var(--u) * .85) / 1.25 ${UI}; }
.sc-popups .web .sbar span { flex: 1; min-width: 0; padding: .05em .4em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; }
.sc-popups .web .sbar b { position: relative; width: 22%; font-weight: 400; box-shadow: inset 1px 1px #808080, inset -1px -1px #fff; }
.sc-popups .web .sbar b i { position: absolute; left: 2px; top: 2px; bottom: 2px; width: 0; max-width: calc(100% - 4px); background: repeating-linear-gradient(90deg, #000080 0 .5em, transparent .5em .62em); }
.sc-popups .web .hit a.v { color: #551a8b; }
.sc-popups .web .hit a.press { color: #e00; }
.sc-popups .web .res.stale .feat { opacity: .35; }
/* pages the browser loads */
.sc-popups .web .pg { position: absolute; inset: 0; z-index: 3; overflow: hidden; background: #fff; color: #111; font: 400 var(--u) / 1.3 ${WEB}; }
.sc-popups .pg .x-lb { position: absolute; --ljust: flex-start; --lalign: left; --ghost: .22; }
.sc-popups .pg .x-a { color: #00c; text-decoration: underline; white-space: nowrap; }
.sc-popups .pg .x-a.v { color: #551a8b; } .sc-popups .pg .x-a.press { color: #e00; }
.sc-popups .pg .x-btns { position: absolute; left: 3%; right: 3%; bottom: 3%; display: flex; gap: .6em; }
.sc-popups .pg .x-btns .x-a { text-decoration: none; color: #000; padding: .25em .8em; background: #c3c3c3; font: 400 .95em / 1.1 ${UI}; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
/* a fan page */
.sc-popups .pg.fan { color: #fff; font-family: ${COMIC}; font-weight: 700; }
.sc-popups .pg.fan.t-stars { background: radial-gradient(circle, #fff 0 1px, transparent 1.6px) 0 0 / 23px 23px, radial-gradient(circle, #ffe 0 1px, transparent 1.6px) 11px 13px / 31px 31px, #06062a; }
.sc-popups .pg.fan.t-pink { background: repeating-conic-gradient(#ffd6f0 0 25%, #fff0fa 0 50%) 0 0 / 28px 28px; color: #7a1f5c; }
.sc-popups .pg.fan.t-lime { background: #000; color: #39ff14; }
.sc-popups .pg.fan .x-mq { position: absolute; left: 0; right: 0; top: 2.5%; height: 9%; overflow: hidden; display: flex; align-items: center; white-space: nowrap; font-size: 1.2em; border-block: 2px ridge #c0c0c0; background: rgba(0,0,0,.25); }
.sc-popups .pg.fan .x-mq span { padding-left: 100%; }
.sc-popups .pg.fan .x-uc { position: absolute; right: 3%; top: 13.5%; padding: .25em .5em; font: 700 .72em/1 ${UI}; color: #000; background: repeating-linear-gradient(-45deg, #ffd400 0 .6em, #111 .6em 1.2em); }
.sc-popups .pg.fan .x-uc span { background: #ffd400; padding: 0 .3em; }
.sc-popups .pg.fan .x-img { position: absolute; width: 17%; aspect-ratio: 1; object-fit: cover; border: 3px outset #c0c0c0; }
.sc-popups .pg.fan .x-lb { text-shadow: .05em .05em 0 rgba(0,0,0,.55); }
.sc-popups .pg.fan.t-pink .x-lb { text-shadow: .04em .04em 0 #fff; }
.sc-popups .pg.fan .x-hc { position: absolute; left: 50%; bottom: 12%; translate: -50% 0; display: flex; align-items: center; gap: .5em; font-size: .9em; white-space: nowrap; }
.sc-popups .pg.fan .x-hc b { display: inline-flex; gap: 2px; }
.sc-popups .pg.fan .x-hc i { font: 400 1.25em/1 ${MONO}; background: #000; color: #3f3; padding: 0 .15em; border: 1px solid #666; }
.sc-popups .pg.fan .x-nav { position: absolute; left: 0; right: 0; bottom: 3%; display: flex; justify-content: center; gap: 1.2em; font-size: .95em; }
.sc-popups .pg.fan.t-stars .x-a { color: #8cf; } .sc-popups .pg.fan.t-lime .x-a { color: #ff0; } .sc-popups .pg.fan.t-pink .x-a { color: #0645ad; }
/* a forum post */
.sc-popups .pg.forum { background: #e5e5e5; font-family: ${VERDANA}; font-size: calc(var(--u) * .9); }
.sc-popups .x-fh { position: absolute; left: 0; right: 0; top: 0; height: 12%; display: flex; align-items: center; padding: 0 3%; background: linear-gradient(#5c7fb8, #2d4f8a); color: #fff; font: 700 1.55em/1 ${GEORGIA}; }
.sc-popups .x-fh small, .sc-popups .x-mh small { margin-left: auto; font: 400 .5em/1 ${VERDANA}; opacity: .9; }
.sc-popups .x-bc { position: absolute; left: 3%; right: 3%; top: 14%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #2d4f8a; }
.sc-popups .x-post { position: absolute; left: 3%; right: 3%; top: 21%; bottom: 15%; display: grid; grid-template-columns: 24% minmax(0, 1fr); border: 1px solid #8aa0c4; background: #fff; }
.sc-popups .x-user { background: #dfe6f2; border-right: 1px solid #8aa0c4; padding: 5%; display: flex; flex-direction: column; gap: .3em; font-size: .88em; min-width: 0; overflow: hidden; }
.sc-popups .x-user b { color: #2d4f8a; font-size: 1.1em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-popups .x-user img { width: 80%; aspect-ratio: 1; object-fit: cover; border: 1px solid #000; }
.sc-popups .x-msg { position: relative; min-width: 0; }
.sc-popups .x-ph { position: absolute; left: 3.5%; right: 3.5%; top: 3%; font-size: .85em; color: #555; border-bottom: 1px solid #ccc; padding-bottom: .3em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-q { position: absolute; left: 3.5%; right: 3.5%; top: var(--qt, 18%); height: var(--qh, 56%); border: 1px solid #aaa; background: #f6f6ee; }
.sc-popups .x-q::before { content: 'Quote:'; position: absolute; left: 3%; top: .3em; font: 700 .85em/1 ${VERDANA}; color: #444; }
.sc-popups .x-q .x-lb { left: 3%; right: 3%; top: 1.6em; bottom: 5%; }
.sc-popups .x-re { position: absolute; left: 3.5%; right: 3.5%; bottom: 5%; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* a lyrics site */
.sc-popups .pg.lyr { font-family: ${ARIAL}; }
.sc-popups .x-ad { position: absolute; left: 4%; right: 4%; top: 2.5%; height: 11%; display: grid; place-items: center; padding: 0 2%; text-align: center; font: 700 1em/1.1 ${UI}; color: #fff; background: #d00; border: 2px solid #000; overflow: hidden; }
.sc-popups .x-tt { position: absolute; left: 5%; right: 5%; top: 16%; font: 700 1.5em/1.1 ${ARIAL}; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-tt small { display: block; font: 400 .55em/1.4 ${ARIAL}; text-transform: none; color: #666; }
.sc-popups .x-pv, .sc-popups .x-nx { position: absolute; left: 6%; right: 6%; color: #aaa; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-pv { top: 30%; } .sc-popups .x-nx { bottom: 13%; }
.sc-popups .x-ft { position: absolute; left: 5%; right: 5%; bottom: 3%; display: flex; justify-content: space-between; gap: 1em; font-size: .95em; }
/* a guestbook */
.sc-popups .pg.gb { background: #fdf6e3; color: #4a2a10; box-shadow: inset 0 0 0 6px #e8c9a0; }
.sc-popups .x-gt { position: absolute; top: 3%; left: 0; right: 0; text-align: center; font: italic 600 1.7em/1.1 ${WEB}; color: #a0341f; }
.sc-popups .x-old { position: absolute; left: 6%; right: 6%; top: 15%; font-size: .85em; color: #6b4a30; display: grid; gap: .2em; }
.sc-popups .x-old div { border-bottom: 1px dashed #d8b88f; padding-bottom: .15em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-form { position: absolute; left: 6%; right: 6%; top: 32%; bottom: 15%; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: .4em; }
.sc-popups .x-fld { display: flex; gap: .5em; align-items: center; font: 400 .9em/1 ${UI}; }
.sc-popups .x-fld span { flex: 1; background: #fff; padding: .25em .4em; font-family: ${ARIAL}; box-shadow: inset 1px 1px #808080, inset 2px 2px #000; }
.sc-popups .x-ta { position: relative; background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .x-ta .x-lb { left: 3%; right: 3%; top: 7%; bottom: 7%; }
/* webmail */
.sc-popups .pg.mail { font-family: ${TAHOMA}; font-size: calc(var(--u) * .9); }
.sc-popups .x-mh { position: absolute; left: 0; right: 0; top: 0; height: 10%; display: flex; align-items: center; padding: 0 3%; background: linear-gradient(#ffcf4d, #f0a020); color: #5a2d00; font: 700 1.35em/1 ${GEORGIA}; }
.sc-popups .x-fold { position: absolute; left: 0; top: 10%; bottom: 0; width: 19%; background: #eef2f8; border-right: 1px solid #b9c4d6; padding: 3% 1.5%; display: grid; align-content: start; gap: .4em; font-size: .9em; }
.sc-popups .x-fold div { padding: .1em .3em; white-space: nowrap; overflow: hidden; } .sc-popups .x-fold div.on { font-weight: 700; background: #c9d7ee; }
.sc-popups .x-list { position: absolute; left: 20%; right: 1%; top: 11.5%; display: grid; align-content: start; font-size: .88em; }
.sc-popups .x-list div { display: grid; grid-template-columns: 30% minmax(0, 1fr) 16%; gap: .6em; padding: .15em .4em; border-bottom: 1px solid #eee; white-space: nowrap; }
.sc-popups .x-list div span { overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-list div.sel { background: #0a246a; color: #fff; } .sc-popups .x-list div.new { font-weight: 700; }
.sc-popups .x-rd { position: absolute; left: 21%; right: 2%; top: 38%; bottom: 13%; border-top: 2px solid #b9c4d6; padding-top: .3em; }
.sc-popups .x-rd .x-hd { font-size: .88em; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-rd .x-lb { left: 0; right: 0; top: 2.2em; bottom: 0; }
/* a chat room */
.sc-popups .pg.chat { font-family: ${ARIAL}; font-size: calc(var(--u) * .95); }
.sc-popups .x-ch { position: absolute; left: 0; right: 0; top: 0; height: 10%; display: flex; align-items: center; padding: 0 3%; background: #000080; color: #fff; font: 700 1.05em/1 ${UI}; white-space: nowrap; overflow: hidden; }
.sc-popups .x-tr { position: absolute; left: 2%; right: 27%; top: 12%; bottom: 15%; padding: 2% 3%; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: .25em; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .x-tr p { margin: 0; font-size: .92em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: none; }
.sc-popups .x-tr p.sys { color: #080; font-style: italic; }
.sc-popups .x-big { position: relative; flex: 0 0 var(--bh, 55%); }
.sc-popups .x-big > b { position: absolute; left: 0; top: 0; font-size: .92em; }
.sc-popups .x-big .x-lb { left: 0; right: 0; top: 1.5em; bottom: 0; }
.sc-popups .x-bud { position: absolute; right: 2%; top: 12%; bottom: 15%; width: 23%; padding: 2.5%; font-size: .82em; display: grid; align-content: start; gap: .3em; overflow: hidden; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .x-bud div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-popups .x-bud div::before { content: '●'; color: #2a2; margin-right: .3em; } .sc-popups .x-bud div.away::before { color: #cc0; }
.sc-popups .x-in { position: absolute; left: 2%; right: 27%; bottom: 3%; height: 9%; display: flex; gap: .5em; }
.sc-popups .x-in span { flex: 1; background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000; }
.sc-popups .x-in .x-a { display: grid; place-items: center; text-decoration: none; color: #000; padding: 0 .8em; background: #c3c3c3; font: 400 .95em / 1 ${UI}; box-shadow: inset -1px -1px #000, inset 1px 1px #fff, inset -2px -2px #808080; }
/* an instant message window on the desktop */
.sc-popups .win.im { grid-template-rows: auto auto minmax(0, 1fr) auto auto; }
.sc-popups .im .tx { position: relative; margin: 0 3px; min-height: 0; overflow: hidden; background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000, inset -1px -1px #fff; }
.sc-popups .im .tx > b { position: absolute; left: 3%; top: 5%; font: 700 var(--u)/1.2 ${ARIAL}; color: #d00; }
.sc-popups .im .tx > b span { color: #888; font-weight: 400; }
.sc-popups .im .tx .txt { position: absolute; left: 3%; right: 3%; top: calc(var(--u) * 2.1); bottom: 5%; --ljust: flex-start; --lalign: left; --ghost: .22; }
.sc-popups .im .ib { margin: 3px 3px 0; height: calc(var(--u) * 2.2); background: #fff; box-shadow: inset 1px 1px #808080, inset 2px 2px #000; }
/* the desk the computer sits on, and the camera that moves around it */
.sc-popups .world { position: absolute; left: 0; top: 0; width: 1px; height: 1px; transform-origin: 0 0; transition: transform var(--camT, 1100ms) cubic-bezier(.65,0,.25,1); }
.sc-popups .world > .mon { position: absolute; z-index: 1; }
.sc-popups .slab { position: absolute; z-index: 0; left: calc(var(--mw) * -3); width: calc(var(--mw) * 9); height: calc(var(--mw) * 4);
  background: linear-gradient(#6a5139, #3a2a1c 6%, #22180f 40%); box-shadow: inset 0 calc(var(--mw) * .004) 0 rgba(255,220,170,.2); }
.sc-popups .slab::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(91deg, rgba(0,0,0,.09) 0 calc(var(--mw) * .012), transparent calc(var(--mw) * .012) calc(var(--mw) * .034)); }
.sc-popups .lampglow { position: absolute; z-index: 0; border-radius: 50%; pointer-events: none; background: radial-gradient(circle, rgba(255,205,140,.2), transparent 64%); }
.sc-popups .wallart { position: absolute; z-index: 0; border: calc(var(--mw) * .008) solid #f2ede2; box-shadow: 0 calc(var(--mw) * .01) calc(var(--mw) * .03) rgba(0,0,0,.5); background: #333 center / cover; rotate: 3deg; }
.sc-popups .wallart::before, .sc-popups .wallart::after { content: ''; position: absolute; top: -8%; width: 30%; height: 12%; background: rgba(255,250,220,.55); }
.sc-popups .wallart::before { left: -10%; rotate: -30deg; } .sc-popups .wallart::after { right: -10%; rotate: 30deg; }
.sc-popups .note { position: absolute; z-index: 2; right: 7%; top: -9%; width: 11%; aspect-ratio: 1; padding: .5em; rotate: 5deg; background: #ffe873; color: #3a3320; font: 700 calc(var(--mw) * .017) / 1.15 ${COMIC}; box-shadow: 2px 4px 8px rgba(0,0,0,.35); }
.sc-popups .mpad { position: absolute; z-index: 1; border-radius: 8%; background: #1b2a4a; box-shadow: 0 calc(var(--mw) * .006) calc(var(--mw) * .012) rgba(0,0,0,.5); }
.sc-popups .mouse { position: absolute; left: 38%; top: 22%; width: 26%; height: 56%; border-radius: 50% 50% 46% 46%; background: linear-gradient(#ece6d8, #c9c1ad); box-shadow: 0 3px 4px rgba(0,0,0,.45), inset 0 2px 0 #fff; transition: translate .45s cubic-bezier(.4,0,.2,1); }
.sc-popups .mouse::after { content: ''; position: absolute; left: 48%; top: 0; width: 4%; height: 38%; background: rgba(0,0,0,.25); }
/* the keypad phone in its charger */
.sc-popups .rig { position: absolute; z-index: 2; width: var(--pw); rotate: -3deg; }
.sc-popups .rig, .sc-popups .pgr { transition: rotate 1.4s cubic-bezier(.22,1,.36,1), translate 1.4s cubic-bezier(.22,1,.36,1), scale 1.4s cubic-bezier(.22,1,.36,1), filter .8s; }
.sc-popups .dim { filter: brightness(.6) saturate(.8); }
.sc-popups .dock { position: absolute; z-index: 3; border-radius: 30% 30% 12% 12% / 50% 50% 20% 20%; background: linear-gradient(#2b2f34, #111316); box-shadow: 0 calc(var(--pw) * .05) calc(var(--pw) * .08) rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.12); }
.sc-popups .dock::after { content: ''; position: absolute; right: 12%; top: 42%; width: 5%; aspect-ratio: 1; border-radius: 50%; background: #ff3a24; box-shadow: 0 0 6px #ff3a24; }
.sc-popups .phone { position: relative; width: 100%; aspect-ratio: 1 / 2.15; border-radius: 22% 22% 17% 17% / 10% 10% 8% 8%;
  background: linear-gradient(90deg, #1d2226, #4a535b 14%, #3b434a 55%, #262c31 85%, #15191c);
  box-shadow: calc(var(--pw) * -.04) calc(var(--pw) * .1) calc(var(--pw) * .14) rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.18), inset 0 -3px 0 rgba(0,0,0,.4); }
.sc-popups .phone::before { content: ''; position: absolute; left: 6%; top: 2%; width: 20%; height: 60%; border-radius: 50%; background: linear-gradient(90deg, rgba(255,255,255,.1), transparent); filter: blur(4px); pointer-events: none; }
.sc-popups .ant { position: absolute; right: 12%; bottom: 99%; width: 11%; height: calc(var(--pw) * .2); border-radius: 40% 40% 10% 10% / 20% 20% 5% 5%; background: linear-gradient(90deg, #15181b, #3a4147, #15181b); box-shadow: inset 0 3px 0 rgba(255,255,255,.12); }
.sc-popups .ear { position: absolute; left: 50%; top: 3.2%; width: 26%; height: 1.4%; translate: -50% 0; border-radius: 99px; background: repeating-linear-gradient(90deg, #0b0d0f 0 3px, #22272b 3px 5px); box-shadow: inset 0 1px 2px #000; }
.sc-popups .brand { position: absolute; left: 0; right: 0; top: 5.2%; text-align: center; font: 700 calc(var(--pw) * .032) / 1 ${ARIAL}; letter-spacing: .35em; color: #8c97a0; }
.sc-popups .bezel { position: absolute; left: 9%; right: 9%; top: 8%; height: 33%; border-radius: 9%; background: linear-gradient(#0f1214, #1c2125); padding: 5.5%; box-shadow: inset 0 2px 6px #000, 0 1px 0 rgba(255,255,255,.12); }
.sc-popups .lcd { position: relative; width: 100%; height: 100%; border-radius: 3%; overflow: hidden; color: #17220f; font: 400 var(--fs, 20px)/1.02 'VT323', monospace;
  background: #87a067; box-shadow: inset 0 0 calc(var(--pw) * .05) rgba(30,45,15,.7); transition: background .5s, box-shadow .5s; }
.sc-popups .lcd.lit { background: #b6dc7a; box-shadow: inset 0 0 calc(var(--pw) * .04) rgba(40,70,10,.45), 0 0 calc(var(--pw) * .06) rgba(170,255,90,.35); }
.sc-popups .lcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(30,45,15,.14) 56%) 0 0 / 3px 3px, linear-gradient(160deg, rgba(255,255,255,.18), transparent 40%); pointer-events: none; z-index: 5; }
.sc-popups .pbar { display: flex; justify-content: space-between; align-items: center; padding: .08em .3em 0; height: 1.05em; font-size: .7em; }
.sc-popups .sig, .sc-popups .bat { display: flex; gap: 2px; align-items: flex-end; height: .75em; }
.sc-popups .sig i { width: .2em; background: #17220f; transition: opacity .3s; }
.sc-popups .bat { align-items: stretch; width: 1.5em; padding: 2px; border: 2px solid #17220f; border-radius: 2px; position: relative; gap: 1px; }
.sc-popups .bat::after { content: ''; position: absolute; right: -5px; top: 25%; height: 50%; width: 3px; background: #17220f; }
.sc-popups .bat i { flex: 1; background: #17220f; }
.sc-popups .msgs { position: absolute; left: .32em; right: .32em; top: 1.25em; bottom: 1.15em; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }
.sc-popups .msg { margin-top: .25em; word-wrap: break-word; flex: none; }
.sc-popups .msg .who { display: block; font-size: .62em; letter-spacing: .06em; opacity: .85; }
.sc-popups .msg.old { opacity: .4; font-size: .8em; }
.sc-popups .msg.in { padding: .05em .25em; background: #17220f; color: #b6dc7a; border-radius: 2px; }
.sc-popups .msg.old.in { background: none; color: inherit; border-left: 3px solid #17220f; }
.sc-popups .msg.f-px { font-family: 'Silkscreen', monospace; font-size: .78em; line-height: 1.2; letter-spacing: .02em; }
.sc-popups .msg.f-big { font-size: 1.35em; line-height: .95; }
.sc-popups .msg.f-sm { font-size: .82em; }
.sc-popups .msg.c-r { text-align: right; } .sc-popups .msg.c-c { text-align: center; }
.sc-popups .msg.old[class] { font-size: .7em; line-height: 1.05; }
.sc-popups .pcur { display: inline-block; width: .45em; height: .95em; vertical-align: -.1em; background: #17220f; animation: pp-blink 1s steps(1) infinite; }
.sc-popups .soft { position: absolute; left: 0; right: 0; bottom: 0; display: flex; justify-content: space-between; padding: 0 .32em; height: 1.05em; align-items: center; border-top: 2px solid #17220f; font-size: .7em; background: inherit; z-index: 2; }
.sc-popups .pcard { position: absolute; inset: 1.15em 0 1.05em; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .15em; background: inherit; z-index: 3; text-align: center; }
.sc-popups .pcard .big { font-size: 2.3em; line-height: .9; }
.sc-popups .pcard svg { width: 2.6em; fill: none; stroke: #17220f; stroke-width: 2.2; }
.sc-popups .prog { width: 70%; height: .45em; border: 2px solid #17220f; padding: 1px; }
.sc-popups .prog i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #17220f 0 .3em, transparent .3em .4em); }
.sc-popups canvas.snake { position: absolute; left: 0; top: 1.15em; width: 100%; height: calc(100% - 2.2em); z-index: 3; image-rendering: pixelated; }
.sc-popups .nav { position: absolute; left: 50%; top: 44.5%; width: 46%; height: 7%; translate: -50% 0; border-radius: 50% / 60%; background: radial-gradient(ellipse at 50% 30%, #6c7680, #2b3136 70%); box-shadow: 0 3px 5px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.2); }
.sc-popups .nav::after { content: ''; position: absolute; left: 30%; right: 30%; top: 30%; bottom: 30%; border-radius: 50%; background: linear-gradient(#4b545c, #2a3035); }
.sc-popups .sk { position: absolute; top: 45%; width: 14%; height: 4.5%; border-radius: 40%; background: linear-gradient(#5b646c, #30363b); box-shadow: 0 3px 4px rgba(0,0,0,.45); }
.sc-popups .keys { position: absolute; left: 11%; right: 11%; top: 55%; bottom: 5%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4.5% 7%; }
.sc-popups .key { border-radius: 42% 42% 50% 50% / 55% 55% 45% 45%; color: #24292d; display: flex; flex-direction: column; align-items: center; justify-content: center;
  font: 700 calc(var(--kw) * .3)/1 ${ARIAL}; background: linear-gradient(#eef0f1, #b4babf);
  box-shadow: 0 calc(var(--kw) * .05) 0 #646b70, 0 calc(var(--kw) * .09) calc(var(--kw) * .1) rgba(0,0,0,.45), inset 0 2px 0 #fff; transition: background .12s, transform .07s, box-shadow .07s, color .3s; }
.sc-popups .key small { font-size: .42em; letter-spacing: .12em; color: #59616a; margin-top: .1em; }
.sc-popups .phone.lit .key { color: #2c5e10; box-shadow: 0 calc(var(--kw) * .05) 0 #646b70, 0 calc(var(--kw) * .09) calc(var(--kw) * .1) rgba(0,0,0,.45), inset 0 2px 0 #fff, 0 0 calc(var(--kw) * .12) rgba(150,255,80,.35); }
.sc-popups .key.on { background: linear-gradient(#e2ffb4, #9fdc5e); transform: translateY(calc(var(--kw) * .045)); box-shadow: 0 calc(var(--kw) * .008) 0 #646b70, 0 0 calc(var(--kw) * .25) #b7ff6a; }
.sc-popups .ring { position: absolute; right: -6%; top: 2%; width: 40%; aspect-ratio: 1; pointer-events: none; overflow: visible; }
.sc-popups .ring path { fill: none; stroke: rgba(210,255,170,.85); stroke-width: 5; stroke-linecap: round; opacity: 0; }
/* the pager lying on the desk */
.sc-popups .pgr { position: absolute; z-index: 4; width: var(--dw); rotate: -4deg; }
.sc-popups .pool { position: absolute; left: 50%; top: 50%; width: 160%; aspect-ratio: 1.6; translate: -50% -50%; border-radius: 50%; pointer-events: none; background: radial-gradient(ellipse, rgba(170,255,110,.4), transparent 62%); opacity: 0; transition: opacity .35s; mix-blend-mode: screen; }
.sc-popups .pgr.lit .pool { opacity: 1; }
.sc-popups .pgr.amber .pool { background: radial-gradient(ellipse, rgba(255,200,90,.4), transparent 62%); } .sc-popups .pgr.ice .pool { background: radial-gradient(ellipse, rgba(140,220,255,.4), transparent 62%); }
.sc-popups .dev { position: relative; width: 100%; aspect-ratio: var(--da, 2.3); border-radius: calc(var(--dw) * .07);
  background: linear-gradient(170deg, #3a3e44, #1c1e22 45%, #121316); box-shadow: 0 calc(var(--dw) * .06) calc(var(--dw) * .1) rgba(0,0,0,.65), 0 2px 4px rgba(0,0,0,.5), inset 0 2px 0 rgba(255,255,255,.14), inset 0 -3px 0 rgba(0,0,0,.4);
  transition: translate 1.4s cubic-bezier(.2,.8,.2,1), rotate 1.4s cubic-bezier(.2,.8,.2,1); }
.sc-popups .dev::before { content: ''; position: absolute; inset: 0; border-radius: inherit; background: radial-gradient(circle, rgba(255,255,255,.05) 1px, transparent 1.4px) 0 0 / 5px 5px; pointer-events: none; }
.sc-popups .clip { position: absolute; left: 26%; right: 26%; top: -5%; height: 11%; border-radius: 6px 6px 2px 2px; background: linear-gradient(#26282c, #0b0c0e); }
.sc-popups .pwin { position: absolute; left: 6%; right: 6%; top: 12%; height: 58%; border-radius: calc(var(--dw) * .03); background: #0d0f0d; padding: 2.2% 3%; box-shadow: inset 0 0 0 3px #050505; }
.sc-popups .plcd { position: relative; width: 100%; height: 100%; border-radius: 4px; overflow: hidden; background: #7fae5a; color: #142410; box-shadow: inset 0 0 calc(var(--dw) * .05) rgba(20,40,10,.55); transition: background .25s, box-shadow .25s; font: 400 var(--pfs, 30px)/1 'VT323', monospace; }
.sc-popups .plcd.urgent { animation: pp-pflash .5s steps(1) 4; }
@keyframes pp-pflash { 50% { background: #e2ffb8; } }
.sc-popups .plcd.lit { background: #b6f27a; box-shadow: inset 0 0 calc(var(--dw) * .05) rgba(20,40,10,.3), 0 0 calc(var(--dw) * .08) rgba(160,255,100,.6); }
.sc-popups .plcd.amber { --lit: #ffc95a; color: #3a2004; } .sc-popups .plcd.ice { --lit: #9fe6ff; color: #062a3a; }
.sc-popups .plcd.amber.lit, .sc-popups .plcd.ice.lit { background: var(--lit); box-shadow: inset 0 0 calc(var(--dw) * .05) rgba(0,0,0,.25), 0 0 calc(var(--dw) * .08) var(--lit); }
.sc-popups .plcd::after { content: ''; position: absolute; inset: 0; background: radial-gradient(circle, transparent 55%, rgba(20,40,10,.14) 56%) 0 0 / 4px 4px; pointer-events: none; }
.sc-popups .prows { position: absolute; inset: 14% 3% 12%; display: flex; flex-direction: column; justify-content: center; gap: .08em; white-space: pre; letter-spacing: .04em; }
.sc-popups .prows.f-px { font-family: 'Silkscreen', monospace; font-size: .62em; letter-spacing: .02em; }
.sc-popups .prows.f-big { font-size: 1.2em; }
.sc-popups .prows.a-c { align-items: center; } .sc-popups .prows.a-r { align-items: flex-end; }
.sc-popups .prows .code { font-size: 1.4em; letter-spacing: .18em; }
.sc-popups .ptop, .sc-popups .pbot { position: absolute; left: 3%; right: 3%; display: flex; justify-content: space-between; align-items: center; font-size: .4em; opacity: .85; gap: .6em; }
.sc-popups .ptop { top: 4%; } .sc-popups .pbot { bottom: 3%; font-size: .34em; opacity: .7; }
.sc-popups .ptop span { display: flex; align-items: center; gap: .35em; }
.sc-popups .ptop svg { height: .8em; fill: none; stroke: currentColor; stroke-width: 2.4; }
.sc-popups .pbtn { position: absolute; bottom: 9%; width: 11%; height: 12%; border-radius: calc(var(--dw) * .02); background: linear-gradient(#5b6168, #2c3035); box-shadow: 0 2px 0 #0c0d0f, inset 0 1px 0 rgba(255,255,255,.2); transition: translate .08s, box-shadow .08s; }
.sc-popups .pbtn.down { translate: 0 2px; box-shadow: 0 0 0 #0c0d0f; }
.sc-popups .led { position: absolute; right: 7%; bottom: 13%; width: 2.2%; aspect-ratio: 1; border-radius: 50%; background: #3a0b08; }
.sc-popups .led.on { background: #ff3a24; box-shadow: 0 0 10px #ff3a24; }
.sc-popups .pbrand { position: absolute; left: 7%; bottom: 12%; color: #6b7178; font: 700 calc(var(--dw) * .028) ${ARIAL}; letter-spacing: .3em; }
@media (prefers-reduced-motion: reduce) { .sc-popups .pcur, .sc-popups .addr .thr.busy::after { animation: none; } .sc-popups .world { transition: none; } }
`);

export default function popups(root, ctx) {
  root.classList.add('sc-popups');
  useFonts('Arimo:wght@400;700', 'Tinos:ital,wght@0,400;0,700;1,400', 'Cousine:wght@400;700', 'Gelasio:ital,wght@0,400;0,700;1,400', 'Anton', 'Comic+Neue:wght@700', 'Pixelify+Sans:wght@400..700', 'Silkscreen');
  const { stage } = room(root, { wall: '#141922', light: ['30%', '-25%'], lightColor: 'rgba(150, 190, 230, .2)', floor: false, vignette: 0.6 });
  const world = el('div', 'world', stage);
  const slab = el('div', 'slab', world);
  const lamp = el('div', 'lampglow', world);
  const wallart = el('div', 'wallart', world);

  // ---- the computer
  const mon = el('div', 'mon kk-obj', world);
  el('div', 'pled', mon);
  el('div', 'note', mon, pick(['call jess!!', 'pw: kopi99', 'tape the radio fri', 'dont forget ♡', 'ICQ 4417092']));
  const crt = el('div', 'crt', mon);
  const desk = el('div', 'desk', crt);
  const icons = el('div', 'icons', desk);
  [['My Songs', '<svg viewBox="0 0 16 16"><path d="M1 3h5l1 1.5h8V14H1z" fill="#ffd75a" stroke="#000" stroke-width=".8"/></svg>'],
    ['Recycle Bin', '<svg viewBox="0 0 16 16"><path d="M3 4h10l-1 11H4z" fill="#dfe6ea" stroke="#000" stroke-width=".8"/><path d="M2 4h12M6 2h4" stroke="#000"/></svg>'],
    ['lyrics.txt', ICON_PAGE], ['kopichat', ICON_MAN]].forEach(([t, ic]) => { const d = el('div', null, icons); d.innerHTML = ic; d.append(t); });
  const tb = el('div', 'tb', desk);
  const start = el('span', 'start', tb);
  start.innerHTML = CUP + 'Start';
  const tasks = el('div', 'tasks', tb);
  const tray = el('span', 'tray', tb);
  tray.innerHTML = SPEAKER;
  const clock = el('span', null, tray);
  const cursor = el('div', 'cursor', desk);
  cursor.innerHTML = CURSOR;
  cursor.style.left = '60%'; cursor.style.top = '70%';
  const mpad = el('div', 'mpad', world);
  const mouse = el('div', 'mouse', mpad);

  // ---- the phone in its charger
  const rig = el('div', 'rig', world);
  const phone = el('div', 'phone', rig);
  el('div', 'ant', phone);
  el('div', 'ear', phone);
  el('div', 'brand', phone, 'KOPITEL');
  const bezel = el('div', 'bezel', phone);
  const lcd = el('div', 'lcd', bezel);
  const pbar = el('div', 'pbar', lcd);
  const sig = el('span', 'sig', pbar);
  const sigBars = [3, 5, 7, 9].map((h) => { const i = el('i', '', sig); i.style.height = h * 10 + '%'; return i; });
  const ptitle = el('span', 'pttl', pbar, 'KOPI TEL');
  const bat = el('span', 'bat', pbar);
  const batBars = [0, 1, 2, 3].map(() => el('i', '', bat));
  const msgs = el('div', 'msgs', lcd);
  const soft = el('div', 'soft', lcd);
  const softL = el('span', '', soft, 'Options'), softR = el('span', '', soft, 'Back');
  el('div', 'nav', phone);
  el('div', 'sk', phone).style.left = '12%';
  el('div', 'sk', phone).style.right = '12%';
  const keys = el('div', 'keys', phone);
  const keyEls = {};
  KEYS.forEach(([n, l]) => { const k = el('div', 'key', keys); k.append(n); el('small', '', k, l.replace(/\d|[*#]/g, '').trim().toUpperCase().slice(0, 4) || (n === '0' ? '␣' : ' ')); keyEls[n] = k; for (const c of l) keyEls[c] = keyEls[c] || k; });
  const ring = svg('svg', { class: 'ring', viewBox: '0 0 100 100' }, rig);
  const arcs = [20, 34, 48].map((r) => svg('path', { d: `M${50 - r * 0.2} ${50 - r} A ${r} ${r} 0 0 1 ${50 + r} ${50 + r * 0.2}` }, ring));
  const dock = el('div', 'dock', world);

  // ---- the pager on the desk
  const pgr = el('div', 'pgr', world);
  el('div', 'pool', pgr);
  const dev = el('div', 'dev', pgr);
  el('div', 'clip', dev);
  const plcd = el('div', 'plcd', el('div', 'pwin', dev));
  const ptop = el('div', 'ptop', plcd);
  const pl = el('span', '', ptop), pm = el('span', '', ptop), pr = el('span', '', ptop);
  const prows = el('div', 'prows', plcd);
  const pbot = el('div', 'pbot', plcd);
  const pbl = el('span', '', pbot), pbr = el('span', '', pbot);
  const pbtns = [38, 52].map((x) => { const b = el('div', 'pbtn', dev); b.style.left = x + '%'; return b; });
  el('div', 'pbrand', dev, 'BEEP·2');
  const led = el('div', 'led', dev);

  const seq = sequencer();
  let wins = [], minis = [], lyr = null, said = -1, line = null, bsod = null, lastChorus = false, covers = [], br = null;
  let pcard = null, last = null, litT = 0, snake = null, tall = false, cols = 16, drift = 0, pages = 0;
  let L = {}, camWhere = 'desk';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // timers on the song's clock, so pausing freezes typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const wait = (ms) => new Promise((r) => later(r, ms));
  const runDue = (dt) => { tq.t += dt; let guard = 0; while (guard++ < 64) { let i = -1; for (let k = 0; k < tq.q.length; k++) if (tq.q[k].at <= tq.t && (i < 0 || tq.q[k].at < tq.q[i].at)) i = k; if (i < 0) break; const [j] = tq.q.splice(i, 1); try { j.fn(); } catch (e) { console.error(e); } } };
  const pics = () => (covers.length ? covers : ctx.track?.artUrl ? [ctx.track.artUrl] : []);
  const song = () => ctx.track?.name || 'my fave song';
  const artist = () => ctx.track?.artists || '';
  const words = (l, n) => l.text.split(/\s+/).slice(0, n).join(' ');
  const hhmm = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  // ---- layout: everything sits in one desk-sized world the camera moves over
  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    tall = W < H;
    const ma = tall ? 0.62 : 1.3;
    const mw = Math.round(tall ? Math.min(W * 0.96, H * 0.86 * ma) : Math.min(W * 0.9, H * 0.9 * ma));
    const mh = mw / ma;
    root.style.setProperty('--ma', ma);
    root.style.setProperty('--mw', mw + 'px');
    desk.style.setProperty('--u', Math.max(9, mw * (tall ? 0.036 : 0.0155)) + 'px');
    const deskY = mh * 0.97;
    const pw = mw * (tall ? 0.5 : 0.22), ph = pw * 2.15;
    const phoneX = mw * 1.08, phoneY = deskY - ph - pw * 0.03;
    const dw = mw * (tall ? 0.8 : 0.34), dh = dw / (tall ? 2 : 2.3);
    const pagerX = phoneX + pw * 1.32, pagerY = deskY - dh * (tall ? 0.55 : 0.3);
    L = { W, H, mw, mh, deskY, pw, ph, phoneX, phoneY, dw, dh, pagerX, pagerY };
    world.style.setProperty('--pw', pw + 'px');
    world.style.setProperty('--dw', dw + 'px');
    world.style.setProperty('--da', tall ? '2' : '2.3');
    Object.assign(mon.style, { left: '0px', top: '0px' });
    Object.assign(rig.style, { left: phoneX + 'px', top: phoneY + 'px' });
    Object.assign(dock.style, { left: phoneX - pw * 0.08 + 'px', top: deskY - pw * 0.17 + 'px', width: pw * 1.16 + 'px', height: pw * 0.21 + 'px' });
    Object.assign(pgr.style, { left: pagerX + 'px', top: pagerY + 'px' });
    Object.assign(mpad.style, { left: mw * 0.84 + 'px', top: deskY + mh * 0.015 + 'px', width: mw * 0.17 + 'px', height: mw * 0.07 + 'px' });
    Object.assign(wallart.style, { left: pagerX + dw * 0.15 + 'px', top: phoneY - pw * 0.1 + 'px', width: dw * 0.6 + 'px', height: dw * 0.6 + 'px' });
    Object.assign(lamp.style, { left: phoneX - pw * 1.5 + 'px', top: phoneY - pw * 1.5 + 'px', width: pw * 5 + 'px', height: pw * 5 + 'px' });
    slab.style.top = deskY - mh * 0.012 + 'px';
    camera(camWhere, { ms: 0 });
    requestAnimationFrame(() => {
      lcd.style.setProperty('--fs', clamp(lcd.clientWidth / 9.5, 9, 64) + 'px');
      keys.style.setProperty('--kw', keys.clientWidth / 3 + 'px');
      const w = plcd.clientWidth, h = plcd.clientHeight;
      const fs = Math.min(h * 0.3, (w * 0.94) / ((tall ? 13 : 16) * 0.55));
      plcd.style.setProperty('--pfs', fs + 'px');
      cols = Math.max(9, Math.floor((w * 0.94) / (fs * 0.52)));
    });
  };

  // the camera frames one thing on the desk: the monitor, the phone, the pager or the lot
  function rectFor(where) {
    const { mw, mh, deskY, pw, ph, phoneX, phoneY, dw, dh, pagerX, pagerY } = L;
    if (where === 'mon') return tall ? [mw * 0.035, mh * 0.03, mw * 0.93, mh * 0.92] : [mw * 0.02, mh * 0.005, mw * 0.96, mh * 0.965];
    if (where === 'phone') return [phoneX - pw * 0.2, phoneY - pw * 0.12, pw * 1.4, ph * 0.7];
    if (where === 'pager') return [pagerX - dw * 0.1, pagerY - dh * 0.45, dw * 1.2, dh * 1.85];
    const x1 = pagerX + dw * 1.08, y1 = Math.max(pagerY + dh * 1.3, deskY + mh * 0.12);
    return [-mw * 0.04, -mh * 0.06, x1 + mw * 0.04, y1 + mh * 0.06];
  }
  function camera(where, { ms = 1100, tilt = 0, push = 1 } = {}) {
    camWhere = where;
    if (!L.W) return;
    const { W, H } = L;
    const [x, y, w, h] = rectFor(where);
    const s = Math.min(Math.min(W / w, H / h) * push, 2.4);
    const cx = x + w / 2, cy = y + h / 2;
    world.style.setProperty('--camT', (reduce ? 0 : ms) + 'ms');
    world.style.transform = `translate(${W / 2}px, ${H / 2}px) rotate(${reduce ? 0 : tilt}deg) scale(${s}) translate(${-cx}px, ${-cy}px)`;
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  // ---- the pointer
  function moveTo(x, y, ms = 500) {
    const from = { left: cursor.style.left, top: cursor.style.top };
    cursor.style.left = x + '%'; cursor.style.top = y + '%';
    mouse.style.translate = `${((x - 50) / 100) * L.mw * 0.07}px ${((y - 50) / 100) * L.mw * 0.03}px`;
    if (!reduce && ms) anim(cursor, [from, { left: x + '%', top: y + '%' }], { duration: ms, easing: 'cubic-bezier(.4,0,.2,1)' });
    return wait(ms);
  }
  // where an element is, as % of the desktop (the camera moves both alike)
  function ptAt(node) {
    const d = desk.getBoundingClientRect(), r = node.getBoundingClientRect();
    return [((r.left + Math.min(r.width * 0.45, 40) - d.left) / d.width) * 100, ((r.top + r.height * 0.6 - d.top) / d.height) * 100];
  }
  async function clickEl(node, alive, ms = 380) {
    if (!node?.isConnected) return;
    const [x, y] = ptAt(node);
    await moveTo(x, y, reduce ? 0 : ms);
    if (!alive()) return;
    node.classList.add('press');
    await wait(120);
    node.classList.remove('press');
  }
  const rectOf = (w) => ({ x: parseFloat(w.style.left), y: parseFloat(w.style.top), w: parseFloat(w.style.width), h: parseFloat(w.style.height) });

  // ---- windows
  function raise(w) {
    wins = wins.filter((x) => x !== w);
    wins.push(w);
    wins.forEach((x, i) => { x.style.zIndex = 10 + i; x.classList.toggle('off', x !== w); });
    tasks.querySelectorAll('.task').forEach((x) => x.classList.toggle('on', x === w._task));
  }
  function taskFor(w, title) {
    const t = el('div', 'task', tasks);
    t.innerHTML = ICON_PAGE;
    w._label = el('span', null, t, title);
    w._task = t;
  }
  function closeWin(w) {
    if (!w) return;
    w._task?.remove();
    w.remove();
    wins = wins.filter((x) => x !== w);
    if (br && br.w === w) br = null;
  }
  // drag a window aside; a hung one smears copies of itself behind
  async function drag(w, alive, smear) {
    const r = rectOf(w);
    await moveTo(r.x + r.w * 0.4, r.y + 2, 380);
    if (!alive()) return;
    const dx = rand(-22, 22), dy = rand(-14, 10), steps = smear ? 9 : 1;
    for (let i = 1; i <= steps; i++) {
      if (!alive()) return;
      if (smear) { const g = w.cloneNode(true); g.className = 'ghost win off ' + [...w.classList].filter((c) => c !== 'win' && c !== 'off').join(' '); g.style.zIndex = 9; desk.insertBefore(g, w); }
      const nx = r.x + (dx * i) / steps, ny = r.y + (dy * i) / steps;
      w.style.left = nx + '%'; w.style.top = ny + '%';
      cursor.style.left = nx + r.w * 0.4 + '%'; cursor.style.top = ny + 2 + '%';
      if (smear) await wait(45);
    }
    if (smear) setTimeout(() => desk.querySelectorAll('.ghost').forEach((g) => g.remove()), 2600);
  }
  async function clickClose(w, alive) {
    const b = w.querySelector('.btns b');
    const r = rectOf(w);
    await moveTo(r.x + r.w * 0.42, r.y + r.h * 0.86, 420);
    if (!alive() || !w.isConnected) return;
    b?.classList.add('down');
    await wait(140);
    closeWin(w);
  }
  // the window holding the sung line sits above the error pile, so the pile never hides it
  let lifted = null;
  function lift(node) {
    const w = node?.closest?.('.win');
    if (lifted && lifted !== w) { const i = wins.indexOf(lifted); lifted.style.zIndex = i < 0 ? '' : 10 + i; }
    lifted = w;
    if (w) w.style.zIndex = 29;
  }
  function ding() { tray.classList.remove('ding'); void tray.offsetWidth; tray.classList.add('ding'); }

  function makeWin(kind, l) {
    while (wins.length > 3) closeWin(wins.find((w) => w !== br?.w) || wins[0]);
    const buddy = pick(SN);
    const title = kind === 'web' ? 'kopisearch - Netscape' : kind === 'pad' ? 'lyrics.txt - Notepad' : kind === 'copy' ? 'Copying…' : kind === 'im' ? `${buddy} - Instant Message` : pick(TITLES);
    const wpct = tall ? rand(90, 95) : kind === 'web' ? rand(76, 86) : kind === 'pad' ? rand(68, 80) : kind === 'im' ? rand(52, 64) : rand(60, 76);
    const hpct = tall ? (kind === 'web' ? rand(82, 88) : kind === 'im' ? rand(46, 54) : rand(40, 48)) : kind === 'web' ? rand(80, 86) : kind === 'pad' ? rand(58, 66) : kind === 'im' ? rand(56, 66) : rand(50, 60);
    const w = el('div', 'win ' + kind, desk);
    Object.assign(w.style, { width: wpct + '%', height: hpct + '%', left: rand(2, 96 - wpct) + '%', top: rand(2, 91 - 7.5 - hpct) + '%' });
    const ttl = el('div', 'ttl', w);
    if (kind === 'pad' || kind === 'web') ttl.insertAdjacentHTML('beforeend', ICON_PAGE);
    if (kind === 'im') ttl.insertAdjacentHTML('beforeend', ICON_MAN);
    el('span', null, ttl, title);
    if (kind === 'pad' || kind === 'web' || kind === 'im') { el('s', null, ttl, '_'); el('s', null, ttl, '□'); }
    el('s', null, ttl, '×');
    let txt, web = null;
    if (kind === 'web') {
      const addr = el('div', 'addr', w);
      const back = el('i', null, addr, '◄'); el('i', null, addr, '►');
      const homeBtn = el('i', null, addr, '⌂');
      const url = el('span', null, addr, 'http://www.kopisearch.com/');
      const thr = el('span', 'thr', addr, 'N');
      const view = el('div', 'view', w);
      const home = el('div', 'home', view);
      const logo = el('div', 'logo', home);
      ['k', 'o', 'p', 'i', 's'].forEach((c) => el('b', null, logo, c));
      logo.append('earch');
      const box = el('div', 'box', home);
      const q = el('span', 'q', box);
      el('span', 'caret', box);
      const go = el('div', 'go', home);
      el('b', null, go, 'Search'); el('b', null, go, "I'm Feeling Lucky");
      const res = el('div', 'res', view);
      const sbar = el('div', 'sbar', w);
      const sbt = el('span', null, sbar, 'Document: Done');
      const prog = el('i', null, el('b', null, sbar));
      web = { w, url, view, home, logo, box, q, res, sugg: null, back, homeBtn, thr, sbt, prog, state: 'home', depth: 0, maxDepth: 3, hits: [], links: [], pg: null, kind: '' };
    } else if (kind === 'pad') {
      const m = el('div', 'menu', w);
      ['File', 'Edit', 'Search', 'Help'].forEach((t) => el('u', null, m, t));
      txt = el('div', 'txt', el('div', 'page', w));
    } else if (kind === 'im') {
      const m = el('div', 'menu', w);
      ['File', 'Edit', 'Insert', 'People'].forEach((t) => el('u', null, m, t));
      const tx = el('div', 'tx', w);
      const who = el('b', null, tx, buddy + ': ');
      el('span', null, who, `(${hhmm()})`);
      txt = el('div', 'txt', tx);
      el('div', 'ib', w);
      const btns = el('div', 'btns', w);
      ['Warn', 'Block', 'Send'].forEach((t) => el('b', null, btns, t));
    } else {
      const body = el('div', 'body', w);
      const ic = el('div', 'ic', body);
      ic.innerHTML = l.isChorus ? ICON_STOP : kind === 'ask' ? ICON_Q : kind === 'copy' ? ICON_INFO : ICON_WARN;
      txt = el('div', 'txt', body);
      if (kind === 'copy') {
        w.style.gridTemplateRows = 'auto 1fr auto auto auto';
        const fly = el('div', 'fly', w);
        el('div', 'a', fly); el('div', 'b', fly);
        const pg = el('i', null, fly);
        anim(pg, [{ left: '8%', top: '30%' }, { left: '45%', top: '-20%' }, { left: '82%', top: '30%' }], { duration: 900, iterations: Infinity });
        const bar = el('i', null, el('div', 'meter', w));
        anim(bar, [{ width: '0%' }, { width: '100%' }], { duration: Math.max(1500, l.duration), easing: 'steps(14)', fill: 'forwards' });
      }
      if (kind === 'input') el('div', 'input', w, pick(['why?', 'how long', 'again', 'yes']));
      const btns = el('div', 'btns', w);
      (l.isChorus ? ['Retry', 'Ignore', 'Abort'] : kind === 'ask' ? ['Yes', 'No'] : kind === 'copy' ? ['Cancel'] : ['OK', 'Cancel']).forEach((t) => el('b', null, btns, t));
    }
    if (!reduce) anim(w, [{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { duration: 120, easing: 'steps(3)' });
    taskFor(w, title);
    wins.push(w);
    raise(w);
    ding();
    return { txt, pad: kind === 'pad', web };
  }

  // little error boxes stacking up in a cascade
  function pile(n) {
    const ww = tall ? 62 : 34, hh = tall ? 16 : 22;
    let x = rand(2, 98 - ww - n * 2.5), y = rand(2, 90 - 7.5 - hh - n * 3.5);
    for (let i = 0; i < n; i++) {
      if (minis.length >= 9) minis.shift().remove();
      const m = el('div', 'win mini', desk);
      Object.assign(m.style, { width: ww + '%', height: hh + '%', left: x + '%', top: y + '%', zIndex: 20 + minis.length });
      const ttl = el('div', 'ttl', m);
      el('span', null, ttl, pick(TITLES)); el('s', null, ttl, '×');
      const body = el('div', 'body', m);
      el('div', 'ic', body).innerHTML = pick([ICON_STOP, ICON_WARN, ICON_WARN]);
      el('div', null, body, pick(MINI));
      const b = el('div', 'btns', m); el('b', null, b, 'OK');
      if (!reduce) anim(m, [{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: i * 70, fill: 'backwards', easing: 'steps(2)' });
      minis.push(m);
      x += 2.5; y += 3.5;
    }
    ding();
  }
  function clearMinis() {
    minis.forEach((m, i) => (reduce ? m.remove() : later(() => m.remove(), i * 90)));
    minis = [];
  }

  // ---- the browser: search, results, and the pages it clicks through
  function status(b, t) { b.sbt.textContent = t; }
  function setTitle(b, t) { const s = b.w.querySelector('.ttl span'); if (s) s.textContent = t + ' - Netscape'; if (b.w._label) b.w._label.textContent = t; }
  function loading(b, on) {
    b.thr.classList.toggle('busy', on && !reduce);
    status(b, on ? pick(['Contacting host...', 'Connecting to host...', 'Host contacted. Waiting for reply...', 'Transferring data...']) : 'Document: Done');
    b.prog.getAnimations().forEach((a) => a.cancel());
    if (on && !reduce) anim(b.prog, [{ width: '0%' }, { width: '70%', offset: 0.6 }, { width: '100%' }], { duration: 700, easing: 'steps(9)', fill: 'forwards' });
  }

  function webSugg(web, text, l) {
    web.sugg?.remove();
    const sg = web.sugg = el('div', 'sugg', web.box);
    const typedText = text.trim().toLowerCase();
    const base = l.text.trim();
    const rows = [base, ...TAILS.slice().sort(() => Math.random() - 0.5).slice(0, 2).map((t) => base + t)];
    if (l.nextLine && !l.nextLine.isGap) rows.push(l.nextLine.text);
    rows.forEach((r, i) => {
      const d = el('div', i === 0 && text.length > base.length * 0.8 ? 'sel' : '', sg);
      const n = r.toLowerCase().startsWith(typedText) ? typedText.length : 0;
      if (n) { d.append(r.slice(0, n)); el('b', null, d, r.slice(n)); } else d.append(r);
    });
  }

  async function webResults(web, l, typed, alive) {
    web.sugg?.remove(); web.sugg = null;
    const r = web.res;
    r.textContent = '';
    r.classList.remove('stale');
    const rh = el('div', 'rh', r);
    const lg = el('div', 'logo', rh);
    ['k', 'o', 'p', 'i', 's'].forEach((c) => el('b', null, lg, c));
    el('span', null, rh, typed);
    el('div', 'stat', r, `Results 1 - 10 of about ${Math.floor(rand(1, 900))},${String(Math.floor(rand(0, 999))).padStart(3, '0')} for ${typed.split(' ').slice(0, 4).join(' ')}… (0.${Math.floor(rand(12, 79))} seconds)`);
    if (typed !== l.text) { const d = el('div', 'dym', r, 'Did you mean: '); el('i', null, d, l.text); }
    const feat = el('div', 'feat', r);
    el('small', null, feat, `${song()} — ${artist()} · lyrics`);
    const ans = el('div', 'ans', feat);
    const vh = web.view.clientHeight;
    ans.style.setProperty('--ah', vh * (typed !== l.text ? 0.3 : 0.34) + 'px');
    const p = pics();
    const ws = l.text.split(/\s+/);
    for (let i = 0; i < 4; i++) {
      if (i === 1 && p.length) { const row = el('div', 'imgs', r); for (let k = 0; k < 4; k++) { const im = el('img', null, row); im.alt = ''; im.src = p[k % p.length]; } }
      const h = el('div', 'hit', r);
      const site = SITES[(i + l.index) % SITES.length];
      el('a', null, h, i === 0 ? `${song()} Lyrics - ${artist()}` : i === 3 ? `${pick(SN)}'s ${song()} page!!` : `${ws.slice(0, 4).join(' ')}${pick(TAILS)}`);
      el('small', null, h, `http://www.${site}/`);
    }
    r.classList.add('on');
    web.hits = [...r.querySelectorAll('.hit a')];
    web.url.textContent = web.resUrl = `http://www.kopisearch.com/search?q=${encodeURIComponent(typed).slice(0, 48)}`;
    setTitle(web, `kopisearch: ${typed.split(' ').slice(0, 3).join(' ')}`);
    const [fam, wt, lh] = pick([[WEB, 600, 1.1], [FAM, 600, 1.08], [GEORGIA, 600, 1.06], [WEB, 400, 1.1]]);
    await fontReady(fam, wt);
    if (!alive()) return;
    feat.style.setProperty('--hl', pick(['#ffe66b', '#ffc4d6', '#bff0c8', '#cfe0ff']));
    ans.style.fontStyle = fam === WEB && wt === 400 ? 'italic' : '';
    ans.style.setProperty('--hero', '#c00');
    lift(ans);
    lyr = lyric(ans, l, { family: fam, weight: wt, lineHeight: lh, maxSize: vh * 0.16, gap: 0.24, fill: 0.98 });
    if (said >= 0) lyr.light(said);
  }

  function webLine(web, l, alive) {
    const vw = web.view.clientWidth, vh = web.view.clientHeight;
    web.home.style.setProperty('--lg', clamp(vh * 0.13, 20, 90) + 'px');
    web.home.style.paddingTop = rand(4, 12).toFixed(1) + '%';
    const ws = l.text.split(' ');
    const slip = ws.length > 2 && chance(0.35) ? Math.floor(rand(0, ws.length)) : -1;
    const typed = slip >= 0 && ws[slip].length > 3 ? ws.map((x, i) => (i === slip ? typo(x) : x)).join(' ') : l.text;
    const { size: fs } = fitRows(typed, { family: 'Arial, Arimo', weight: 400, maxWidth: vw * 0.78, maxHeight: vh * 0.24, maxSize: vh * 0.1, lineHeight: 1.2 });
    web.box.style.setProperty('--fs', fs + 'px');
    const chars = [...typed];
    const span = clamp(l.duration * 0.34, 350, 2000);
    chars.forEach((ch, i) => later(() => {
      if (!alive()) return;
      web.q.textContent = chars.slice(0, i + 1).join('');
      if (i === Math.floor(chars.length * 0.45) || i === chars.length - 1) webSugg(web, web.q.textContent, l);
    }, ((i + Math.random() * 0.6) / chars.length) * span));
    later(() => { if (alive()) webResults(web, l, typed, alive); }, span + 280);
  }

  const A = (p, t) => el('span', 'x-a', p, t);
  const slug = (s) => (s || 'kopi').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 14) || 'kopi';
  // each page puts the line somewhere different, in its own face
  const BUILD = {
    fan(pg) {
      const t = pick(['t-stars', 't-pink', 't-lime']);
      pg.classList.add(t);
      const mq = el('div', 'x-mq', pg);
      const ms = el('span', null, mq, `~*~ Welcome to my ${song()} page!!! ~*~ best viewed in Netscape at 800x600 ~*~ sign my guestbook ~*~ `);
      if (!reduce) anim(ms, [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }], { duration: 9000, iterations: Infinity });
      const uc = el('div', 'x-uc', pg); el('span', null, uc, 'UNDER CONSTRUCTION');
      const p = pics();
      const lay = p.length ? pick(['l', 'r', 'n']) : 'n';
      if (lay !== 'n') {
        const im = el('img', 'x-img', pg); im.alt = ''; im.src = pick(p);
        Object.assign(im.style, lay === 'l' ? { left: '4%', top: '27%' } : { right: '4%', top: '27%' });
        if (!reduce) anim(im, [{ rotate: '-4deg' }, { rotate: '4deg' }], { duration: 1700, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
      }
      const lb = el('div', 'x-lb', pg);
      Object.assign(lb.style, lay === 'n' ? { left: rand(4, 8) + '%', width: rand(84, 90) + '%', top: rand(17, 22) + '%', height: rand(50, 56) + '%' }
        : { left: lay === 'l' ? '24%' : '5%', width: '71%', top: rand(18, 22) + '%', height: rand(50, 55) + '%' });
      if (chance(0.5)) { lb.style.setProperty('--ljust', 'center'); lb.style.setProperty('--lalign', 'center'); }
      const hc = el('div', 'x-hc', pg);
      hc.append('You are visitor #');
      const b = el('b', null, hc);
      String(Math.floor(rand(1000, 99999))).padStart(6, '0').split('').forEach((d) => el('i', null, b, d));
      const nav = el('div', 'x-nav', pg);
      const links = ['« prev', 'guestbook', 'webring', 'next »'].map((x) => A(nav, x));
      const colors = t === 't-pink' ? ['#c2187a', '#7a1f5c', '#e0218a'] : t === 't-lime' ? ['#39ff14', '#ffff00', '#ff6ef7'] : ['#fff', '#ffe600', '#ff9ade', '#8cf'];
      return { lb, links, face: pick([[COMIC, 700, 1.05], [GEORGIA, 700, 1.02], [UI, 700, 1.05], [TIMES, 700, 1.05]]), color: pick(colors), hero: t === 't-pink' ? '#ff00a0' : '#ff4040', title: `~*${song()}*~`, url: pick([`geocities.com/SunsetStrip/${Math.floor(rand(1000, 9999))}/`, `angelfire.com/${pick(['ca', 'ny', 'tx'])}/${slug(song())}/`]) };
    },
    forum(pg, l) {
      const fh = el('div', 'x-fh', pg); fh.append('kopiboards'); el('small', null, fh, `${Math.floor(rand(40, 400))} users online`);
      el('div', 'x-bc', pg, `Forum Index » Lyrics & Meanings » "${words(l, 3)}…" what does this mean??`);
      const post = el('div', 'x-post', pg);
      const u = el('div', 'x-user', post);
      el('b', null, u, pick(SN));
      const p = pics();
      if (p.length) { const im = el('img', null, u); im.alt = ''; im.src = pick(p); }
      el('span', null, u, pick(['Member', 'Moderator', 'Newbie', 'Lurker']));
      el('span', null, u, `Posts: ${Math.floor(rand(12, 4000)).toLocaleString()}`);
      const m = el('div', 'x-msg', post);
      el('div', 'x-ph', m, `Posted: ${pick(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])} Dec 08, 1999 ${Math.floor(rand(1, 12))}:${String(Math.floor(rand(0, 59))).padStart(2, '0')} am · Subject: ${words(l, 4)}`);
      const q = el('div', 'x-q', m);
      q.style.setProperty('--qt', rand(15, 20) + '%'); q.style.setProperty('--qh', rand(56, 62) + '%');
      const lb = el('div', 'x-lb', q);
      el('div', 'x-re', m, pick(['what does this line even mean?? :(', 'this part gets me every time', 'anyone else cry at this part', 'i put this in my away message lol', 'ok but THIS LINE', 'can someone explain this']));
      const bt = el('div', 'x-btns', pg);
      const links = ['Reply', 'Quote', 'Next thread »'].map((x) => A(bt, x));
      return { lb, links, face: pick([[WEB, 400, 1.12], [WEB, 600, 1.1], [COURIER, 400, 1.12], [FAM, 600, 1.08]]), color: '#222', hero: '#c00', title: 'kopiboards :: View topic', url: `kopiboards.com/viewtopic.php?t=${Math.floor(rand(1000, 99999))}` };
    },
    lyrics(pg, l) {
      pg.classList.add('lyr');
      const ad = el('div', 'x-ad', pg, pick(['CONGRATULATIONS!!! You are our 1,000,000th visitor! CLICK HERE', 'You have (1) new message! Click to claim', 'FREE ringtones for your phone! Click!', 'Punch the kopi cup and WIN!!']));
      if (!reduce) anim(ad, [{ background: '#d00', color: '#fff', offset: 0 }, { background: '#d00', color: '#fff', offset: 0.5 }, { background: '#ffe600', color: '#d00', offset: 0.5 }, { background: '#ffe600', color: '#d00', offset: 1 }], { duration: 800, iterations: Infinity });
      const tt = el('div', 'x-tt', pg, `${song()} lyrics`);
      el('small', null, tt, `by ${artist() || 'unknown'} · ${pick(['album version', 'submitted by ' + pick(SN), 'correct these lyrics'])}`);
      if (l.prevLine && !l.prevLine.isGap) el('div', 'x-pv', pg, l.prevLine.text);
      const lb = el('div', 'x-lb', pg);
      Object.assign(lb.style, { left: '6%', width: '88%', top: '37%', height: '41%' });
      if (l.nextLine && !l.nextLine.isGap) el('div', 'x-nx', pg, l.nextLine.text);
      const ft = el('div', 'x-ft', pg);
      const links = [`« ${artist() || 'artist'} lyrics`, 'Print', 'Next song »'].map((x) => A(ft, x));
      return { lb, links, face: pick([[ARIAL, 700, 1.05], [ARIAL, 700, 1.05], [WEB, 600, 1.08], [IMPACT, 400, 1.02]]), color: '#111', hero: '#d00', title: `${song()} Lyrics`, url: `lyricsbox.net/${slug(artist())}/${slug(song())}.html` };
    },
    gb(pg) {
      el('div', 'x-gt', pg, pick(['~ Sign My Guestbook ~', '~*~ Guestbook ~*~', 'Leave a message!!']));
      const old = el('div', 'x-old', pg);
      [[pick(SN), pick(['great site!! visit mine', 'the midi is so pretty', 'luv this song 4ever', 'ur site is so kewl'])], [pick(SN), pick(['first!!!', 'signing from the library lol', 'this song = my life', 'plz update soon'])]]
        .forEach(([n, t]) => { const d = el('div', null, old); el('b', null, d, n + ': '); d.append(t); });
      const f = el('div', 'x-form', pg);
      const fld = el('div', 'x-fld', f); fld.append('Name:'); el('span', null, fld, pick(SN));
      const ta = el('div', 'x-ta', f);
      const lb = el('div', 'x-lb', ta);
      const bt = el('div', 'x-btns', pg);
      const links = ['Sign Guestbook', 'View Guestbook', 'Home'].map((x) => A(bt, x));
      return { lb, links, face: pick([[WEB, 400, 1.1], [COMIC, 700, 1.05], [COURIER, 400, 1.1], [WEB, 600, 1.08]]), color: '#4a2a10', hero: '#a0341f', title: 'Sign my Guestbook!', url: `guestbook.kopi.fm/sign?id=${Math.floor(rand(100, 9999))}` };
    },
    mail(pg, l) {
      const mh = el('div', 'x-mh', pg); mh.append('KopiMail'); el('small', null, mh, `${pick(SN)}@kopimail.com`);
      const fold = el('div', 'x-fold', pg);
      ['Inbox (3)', 'Sent', 'Drafts', 'Trash'].forEach((t, i) => el('div', i ? '' : 'on', fold, t));
      const list = el('div', 'x-list', pg);
      const from = pick(SN), subj = words(l, 4) + '…';
      [[pick(SN), 'FW: FW: FW: send this to 10 ppl', 'Dec 7'], [from, subj, 'Dec 8'], [pick(SN), 'RE: are u going tonight', 'Dec 6'], [pick(SN), 'my new homepage!!', 'Dec 5']]
        .forEach(([a, b, c], i) => { const d = el('div', i === 1 ? 'sel' : i === 0 ? 'new' : '', list); el('span', null, d, a); el('span', null, d, b); el('span', null, d, c); });
      const rd = el('div', 'x-rd', pg);
      el('div', 'x-hd', rd, `From: ${from}@kopimail.com · Subject: ${subj}`);
      const lb = el('div', 'x-lb', rd);
      const bt = el('div', 'x-btns', pg); bt.style.left = '21%';
      const links = ['Reply', 'Forward', 'Next ›'].map((x) => A(bt, x));
      return { lb, links, face: pick([[FAM, 400, 1.12], [COURIER, 400, 1.12], [WEB, 400, 1.12], [TAHOMA, 400, 1.1]]), color: '#111', hero: '#0a246a', title: 'KopiMail - Inbox', url: `mail.kopimail.com/inbox?msg=${Math.floor(rand(1000, 99999))}` };
    },
    chat(pg, l) {
      const rm = pick(['#lyrics', '#sadsongs', '#kopi', '#latenight']);
      el('div', 'x-ch', pg, `kopichat :: ${rm} (${Math.floor(rand(5, 40))} users)`);
      const tr = el('div', 'x-tr', pg);
      const NC = ['#c00', '#00a', '#080', '#a0a', '#c60'];
      el('p', 'sys', tr, `*** ${pick(SN)} has joined ${rm}`);
      [l.prevLine?.prevLine, l.prevLine].filter((x) => x && !x.isGap).forEach((x) => { const e = el('p', null, tr); const b = el('b', null, e, `<${pick(SN)}> `); b.style.color = pick(NC); e.append(x.text); });
      const big = el('div', 'x-big', tr);
      big.style.setProperty('--bh', rand(50, 62) + '%');
      const nm = el('b', null, big, `<${pick(SN)}>`); nm.style.color = pick(NC);
      const lb = el('div', 'x-lb', big);
      const bud = el('div', 'x-bud', pg);
      el('b', null, bud, 'Buddies');
      SN.slice().sort(() => Math.random() - 0.5).slice(0, 6).forEach((n, i) => el('div', i === 3 ? 'away' : '', bud, n));
      const inp = el('div', 'x-in', pg);
      el('span', null, inp);
      const links = [A(inp, 'Send'), A(inp, 'Leave')];
      return { lb, links, face: pick([[FAM, 600, 1.08], [COURIER, 400, 1.1], [UI, 600, 1.05], [COMIC, 700, 1.05]]), color: '#111', hero: '#c00', title: `kopichat ${rm}`, url: `kopichat.com/${rm.slice(1)}` };
    },
  };

  async function buildPage(b, kind, l, alive) {
    const old = b.pg;
    const pg = el('div', 'pg ' + kind, b.view);
    b.pg = pg; b.kind = kind;
    const P = BUILD[kind](pg, l);
    old?.remove();
    b.res.classList.remove('on');
    b.links = P.links;
    b.url.textContent = 'http://www.' + P.url;
    setTitle(b, P.title);
    // old modems paint a page from the top down
    if (!reduce) anim(pg, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: 320, easing: 'steps(7)' });
    await fontReady(P.face[0], P.face[1]);
    if (!alive()) return;
    P.lb.style.color = P.color;
    P.lb.style.setProperty('--hero', P.hero);
    lift(P.lb);
    lyr = lyric(P.lb, l, { family: P.face[0], weight: P.face[1], lineHeight: P.face[2], maxSize: b.view.clientHeight * 0.2, gap: 0.26, fill: 0.96 });
    if (said >= 0) lyr.light(said);
    // the pointer drifts toward a link, ready for the next line
    const nx = pick(P.links);
    if (nx && !reduce) { const [x, y] = ptAt(nx); moveTo(clamp(x + rand(-8, 8), 2, 96), clamp(y - rand(5, 14), 2, 90), 900); }
  }

  function visHit(b) {
    const v = b.view.getBoundingClientRect();
    const hs = (b.hits || []).filter((h) => { if (!h.isConnected) return false; const a = h.getBoundingClientRect(); return a.height > 0 && a.bottom < v.bottom - 2; });
    return pick(hs.filter((h) => !h.classList.contains('v'))) || pick(hs);
  }

  async function goSearch(l, alive, fresh) {
    const b = br;
    if (!fresh) { await clickEl(b.homeBtn, alive, 300); if (!alive()) return; }
    b.pg?.remove(); b.pg = null; b.kind = '';
    b.res.classList.remove('on', 'stale');
    b.q.textContent = ''; b.sugg?.remove(); b.sugg = null;
    b.url.textContent = 'http://www.kopisearch.com/';
    setTitle(b, 'kopisearch');
    status(b, 'Document: Done');
    b.state = 'results'; b.depth = 0; b.maxDepth = Math.round(rand(2, 4)); b.hits = [];
    webLine(b, l, alive);
    const r = rectOf(b.w);
    moveTo(r.x + r.w * rand(0.4, 0.6), r.y + r.h * rand(0.3, 0.45), 600);
  }
  async function goPage(l, alive, from, sp) {
    const b = br;
    if (from?.isConnected) { await clickEl(from, alive, 380 * sp); if (!alive()) return; from.classList.add('v'); }
    loading(b, true);
    cursor.classList.add('wait');
    await wait(180 + 260 * sp);
    if (!alive()) return;
    cursor.classList.remove('wait');
    await buildPage(b, pick(PAGES.filter((k) => k !== b.kind)), l, alive);
    if (!alive()) return;
    loading(b, false);
    b.state = 'page'; b.depth++;
  }
  async function goBack(l, alive, sp) {
    const b = br;
    await clickEl(b.back, alive, 320 * sp);
    if (!alive()) return;
    b.pg?.remove(); b.pg = null; b.kind = '';
    b.res.classList.add('on', 'stale');
    b.url.textContent = b.resUrl;
    status(b, 'Document: Done');
    await wait(240 * sp);
    if (!alive()) return;
    return goPage(l, alive, visHit(b), sp);
  }
  async function browse(l, alive) {
    const fresh = !br || !br.w.isConnected;
    if (fresh) {
      const prev = wins[wins.length - 1];
      if (prev && !reduce && chance(0.5)) { await clickClose(prev, alive); if (!alive()) return; }
      br = makeWin('web', l).web;
    } else raise(br.w);
    await fontReady(FAM, 600);
    if (!alive() || !br) return;
    const sp = clamp(l.duration / 3000, 0.45, 1);
    if (fresh || br.depth >= br.maxDepth || br.state === 'home') return goSearch(l, alive, fresh);
    if (br.state === 'results') return goPage(l, alive, visHit(br), sp);
    if (br.hits.length && l.duration > 2600 && chance(0.3)) return goBack(l, alive, sp);
    return goPage(l, alive, pick(br.links || []), sp);
  }

  function crash() {
    bsod?.remove();
    bsod = el('div', 'bsod', desk);
    el('div', 'hd', bsod, ' kopiskopi ');
    el('div', null, bsod, 'A fatal exception 0E has occurred at 0028:C0011E36 in VXD HEART(01). The current song will be terminated.');
    const big = el('div', 'big', bsod);
    el('div', null, bsod, '*  Press any key to continue');
    const p = el('div', null, bsod, '');
    el('span', 'cur', p);
    return big;
  }

  // ---- the phone
  function wake() { litT = 2.2; lcd.classList.add('lit'); phone.classList.add('lit'); }
  function press(ch) {
    wake();
    const k = keyEls[ch.toLowerCase()] || keyEls['1'];
    k.classList.add('on');
    later(() => k.classList.remove('on'), 95);
  }
  function showCard(build, ms) {
    pcard?.remove();
    pcard = el('div', 'pcard', lcd);
    build(pcard);
    if (ms) { const c = pcard; later(() => { if (pcard === c) { c.remove(); pcard = null; } }, ms); }
    return pcard;
  }
  function jiggle(node, ms = 700) {
    if (reduce) return;
    const jit = [...Array(14)].map((_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * rand(0.4, 1.2)}%, ${rand(-0.3, 0.3)}%) rotate(${(i % 2 ? 1 : -1) * 0.8}deg)` }));
    anim(node, [...jit, { transform: 'none' }], { duration: ms, easing: 'linear' });
  }
  // the phone buzzes in its charger and the screen says who texted
  function buzz(who, ms = 900) {
    wake();
    ptitle.textContent = '1 Message';
    showCard((c) => { const s = svg('svg', { viewBox: '0 0 48 42' }, c); svg('path', { d: ENV }, s); el('div', '', c, who ? `From ${who}` : 'Message received'); }, ms);
    jiggle(phone);
    if (!reduce) arcs.forEach((a, i) => anim(a, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 500, delay: i * 90, iterations: 2 }));
  }
  function startSnake() {
    const cv = el('canvas', 'snake', lcd);
    const sc = 22, sr = 11;
    cv.width = sc; cv.height = sr;
    const g = cv.getContext('2d');
    const body = [[5, 5], [4, 5], [3, 5], [2, 5]];
    let dir = [1, 0], food = [14, 4], acc = 0, score = 0, blink = 0;
    const draw = () => {
      g.clearRect(0, 0, sc, sr);
      g.fillStyle = '#17220f';
      body.forEach(([x, y]) => g.fillRect(x, y, 1, 1));
      if (blink % 2) g.fillRect(food[0], food[1], 1, 1);
    };
    snake = {
      cv,
      step(dt) {
        acc += dt;
        if (acc < 0.12) return;
        acc = 0; blink++;
        const [hx, hy] = body[0];
        const want = Math.abs(food[0] - hx) > Math.abs(food[1] - hy) ? [Math.sign(food[0] - hx), 0] : [0, Math.sign(food[1] - hy)];
        if (want[0] !== -dir[0] || want[1] !== -dir[1]) { if (want[0] !== dir[0] || want[1] !== dir[1]) press(want[0] > 0 ? '6' : want[0] < 0 ? '4' : want[1] > 0 ? '8' : '2'); dir = want; }
        const nh = [(hx + dir[0] + sc) % sc, (hy + dir[1] + sr) % sr];
        body.unshift(nh);
        if (nh[0] === food[0] && nh[1] === food[1]) { score += 9; ptitle.textContent = `Score ${score}`; food = [Math.floor(rand(1, sc - 1)), Math.floor(rand(1, sr - 1))]; }
        else body.pop();
        draw();
      },
    };
    ptitle.textContent = 'Score 0';
    softL.textContent = 'Pause'; softR.textContent = 'Exit';
    draw();
  }
  function stopSnake() { snake?.cv.remove(); snake = null; softL.textContent = 'Options'; softR.textContent = 'Back'; }
  function phonePrep() {
    stopSnake();
    pcard?.remove(); pcard = null;
    msgs.querySelectorAll('.pcur').forEach((c) => c.remove());
    msgs.querySelectorAll('.msg').forEach((m) => m.classList.add('old'));
    while (msgs.children.length > 3) msgs.firstChild.remove();
    ptitle.textContent = 'KOPI TEL';
  }
  function toPhone(l, alive, incoming) {
    phonePrep();
    focus('phone');
    const n = l.text.length;
    if (n > 60) incoming = true;
    const who = pick(CONTACTS);
    let delay = 0;
    if (incoming) { delay = Math.min(950, l.duration * 0.3); buzz(who, delay); }
    later(() => {
      if (!alive()) return;
      // each message its own look; the phone at a new angle
      const face = n > 50 ? ' f-sm' : l.isChorus && n < 26 ? ' f-big' : n < 22 ? pick(['', ' f-big', ' f-px']) : n < 40 ? pick(['', '', ' f-px']) : '';
      const align = incoming ? '' : pick(['', '', ' c-c', ' c-r']);
      const m = el('div', 'msg' + (incoming ? ' in' : '') + face + align, msgs);
      if (!reduce) {
        rig.style.rotate = rand(-6, 1).toFixed(1) + 'deg';
        rig.style.scale = (l.isChorus ? rand(1.02, 1.05) : rand(0.98, 1.01)).toFixed(3);
        anim(m, [{ opacity: 0, filter: 'blur(3px)', transform: 'translateY(40%)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: incoming ? 380 : 160, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      if (incoming) {
        el('span', 'who', m, who + ':');
        el('span', '', m, l.text);
        wake();
        ptitle.textContent = 'Inbox';
        return;
      }
      const txt = el('span', '', m);
      last = { el: txt, text: l.text };
      el('span', 'pcur', m);
      const chars = [...l.text];
      const span = clamp(l.duration * 0.55, 400, 3000);
      const per = span / Math.max(1, chars.length);
      ptitle.textContent = '160';
      chars.forEach((ch, i) => later(() => {
        if (!alive()) return;
        press(ch);
        // multi-tap: the earlier letter on the same key flashes up first
        const k = KEYS.find(([, ls]) => ls.includes(ch.toLowerCase()));
        const pos = k ? k[1].indexOf(ch.toLowerCase()) : 0;
        if (pos > 0 && per > 60) {
          const prev = k[1][pos - 1];
          const at = txt.textContent.length;
          txt.textContent += ch === ch.toUpperCase() ? prev.toUpperCase() : prev;
          later(() => { if (alive()) { const t = txt.textContent; txt.textContent = t.slice(0, at) + ch + t.slice(at + 1); press(ch); } }, per * 0.45);
        } else txt.textContent += ch;
        ptitle.textContent = String(160 - txt.textContent.length);
      }, i * per));
      // then it sends
      if (l.duration > span + 1100) later(() => {
        if (!alive()) return;
        txt.textContent = l.text; last = null;
        m.querySelector('.pcur')?.remove();
        const c = showCard((cc) => { el('div', '', cc, `Sending to ${who}`); el('i', '', el('div', 'prog', cc)); }, 0);
        const bar = c.querySelector('.prog i');
        anim(bar, [{ width: '0%' }, { width: '100%' }], { duration: 650, easing: 'steps(8)', fill: 'forwards' }).finished.then(() => {
          if (!alive() || pcard !== c) return;
          c.textContent = '';
          const s = svg('svg', { viewBox: '0 0 48 42' }, c); svg('path', { d: ENV }, s);
          el('div', '', c, 'Message sent');
          later(() => { if (pcard === c) { c.remove(); pcard = null; } }, 600);
        }, () => {});
      }, span + 250);
    }, delay);
  }

  // ---- the pager
  function wrapCols(text, c) {
    const out = [''];
    for (const w of text.toUpperCase().split(/\s+/).filter(Boolean)) {
      const cur = out[out.length - 1];
      if (!cur) out[out.length - 1] = w.slice(0, c);
      else if (cur.length + 1 + w.length <= c) out[out.length - 1] = cur + ' ' + w;
      else out.push(w.slice(0, c));
    }
    return out;
  }
  function pshow(rows) { prows.textContent = ''; rows.forEach((r) => el('div', '', prows, r || ' ')); }
  function pbuzz(strong) {
    led.classList.add('on');
    later(() => led.classList.remove('on'), strong ? 900 : 400);
    if (reduce) return;
    const dx = rand(-1, 1) * (strong ? 2.5 : 1.2);
    anim(dev, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ transform: `translate(${i === 8 ? dx : (i % 2 ? 1 : -1) * (strong ? 6 : 3)}px, ${(i % 3) - 1}px) rotate(${(i % 2 ? 0.6 : -0.6) * (strong ? 1.5 : 1)}deg)` })), { duration: strong ? 520 : 320 });
    // each buzz walks it a little further across the desk, until a hand nudges it back
    drift = drift > 3 ? 0 : drift + 1;
    dev.style.translate = `${drift * 1.4}% ${drift * 0.6}%`;
    dev.style.rotate = `${drift * (strong ? -1.4 : -0.9)}deg`;
  }
  function focus(which) {
    rig.classList.toggle('dim', which === 'pager');
    pgr.classList.toggle('dim', which === 'phone');
  }
  function toPager(l, alive) {
    focus('pager');
    pages++;
    pl.textContent = hhmm();
    pr.innerHTML = `${PENV}${String(pages).padStart(2, '0')}`;
    pm.innerHTML = l.isChorus ? BELL : '';
    pbl.textContent = l.isChorus ? 'URGENT' : `555-${Math.floor(rand(1000, 9999))}`;
    pbr.textContent = `${pages}/${Math.max(pages, 20)}`;
    const b = pbtns[pages % 2]; b.classList.add('down'); later(() => b.classList.remove('down'), 140);
    const face = l.text.length < 16 ? pick(['', 'f-big', 'f-px']) : l.text.length < 30 ? pick(['', '', 'f-px']) : '';
    prows.className = 'prows ' + face + ' ' + pick(['', '', 'a-c', 'a-r']);
    const tint = l.isChorus ? '' : pick(['', '', 'amber', 'ice']);
    ['amber', 'ice'].forEach((t) => { plcd.classList.toggle(t, t === tint); pgr.classList.toggle(t, t === tint); });
    const c = Math.max(7, Math.floor(cols * (face === 'f-big' ? 0.8 : face === 'f-px' ? 0.82 : 1)));
    const rows = wrapCols(l.isChorus ? '* ' + l.text + ' *' : l.text, c);
    const pg = [];
    for (let i = 0; i < rows.length; i += 2) pg.push(rows.slice(i, i + 2));
    pbuzz(l.isChorus);
    plcd.classList.add('lit'); pgr.classList.add('lit');
    later(() => { if (alive()) { plcd.classList.toggle('lit', !!l.isChorus); pgr.classList.toggle('lit', !!l.isChorus); } }, l.isChorus ? 2400 : 1500);
    let lead = 0;
    if (l.isChorus && !l.prevLine?.isChorus) {
      // urgent: the numeric code comes first, flashing
      plcd.classList.remove('urgent'); void plcd.offsetWidth; plcd.classList.add('urgent');
      prows.textContent = '';
      el('div', 'code', prows, pick(CODES) + ' ' + pick(CODES));
      lead = Math.min(1100, l.duration * 0.3);
    } else if (!reduce) anim(prows, [{ opacity: 0, filter: 'blur(4px)', transform: `translateX(${pick([-6, 6])}%)` }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 260, easing: 'steps(5)' });
    const per = Math.max(700, (l.duration * 0.92 - lead) / pg.length);
    pg.forEach((p, i) => later(() => {
      if (!alive()) return;
      const full = p.join('\n');
      let k = 0;
      const step = () => { if (!alive()) return; k = Math.min(full.length, k + 3); pshow(full.slice(0, k).split('\n')); if (k < full.length) later(step, 16); };
      step();
    }, lead + i * per));
  }

  // ---- which thing on the desk says this line
  let devRun = 0, monRun = 0, lastDev = '';
  function route(l) {
    const n = l.text.length;
    let w;
    if (l.isChorus) w = pick(n <= 60 ? ['pager', 'phone', 'mon'] : ['phone', 'mon']);
    else w = n <= 32 && chance(0.22) ? 'pager' : chance(0.26) ? 'phone' : 'mon';
    if (w !== 'mon' && w === lastDev && devRun >= 1 && chance(0.6)) w = 'mon';
    if (devRun >= 2) w = 'mon';
    if (w === 'mon' && monRun >= 3 && chance(0.7)) w = n <= 40 ? pick(['pager', 'phone']) : 'phone';
    if (w === 'mon') { monRun++; devRun = 0; } else { devRun++; monRun = 0; lastDev = w; }
    return w;
  }
  const camMon = (l) => camera('mon', { tilt: rand(-1.2, 1.2), push: l.isChorus ? 1 : rand(0.95, 1) });
  const camDev = (w) => camera(w, { tilt: rand(-2.5, 2.5), push: rand(0.9, 1) });

  // the first line of a chorus: crash the computer, or set everything off at once
  function chorusOpen(l, alive) {
    if (chance(0.5)) {
      focus('none');
      camera('mon', { tilt: rand(-1.5, 1.5), push: 1, ms: 700 });
      const big = crash();
      big.style.height = '38%';
      lyr = lyric(big, l, { family: MONO, weight: 400, lineHeight: 1, maxSize: 90, gap: 0.3, fill: 0.98 });
      if (said >= 0) lyr.light(said);
      pbuzz(true); jiggle(phone);
      return;
    }
    camera('desk', { ms: 500, tilt: rand(-1, 1) });
    if (!reduce) pile(Math.round(rand(3, 4)));
    if (l.text.length > 60) {
      later(() => { if (alive()) camDev('phone'); }, 650);
      pbuzz(true);
      toPhone(l, alive, true);
    } else {
      buzz(pick(CONTACTS));
      later(() => { if (alive()) camDev('pager'); }, 650);
      toPager(l, alive);
    }
  }

  async function onLine(l) {
    const alive = seq.next();
    line = l; lyr = null;
    tq.q.length = 0;
    if (last) { last.el.textContent = last.text; last = null; }
    if (!l.isChorus && minis.length) clearMinis();
    clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    cursor.classList.remove('wait');
    if (br) { br.thr.classList.remove('busy'); }
    if (l.isGap) {
      desk.classList.add('hang');
      cursor.classList.add('wait');
      const top = wins[wins.length - 1];
      const sp = top?.querySelector('.ttl span');
      if (sp && !/Responding/.test(sp.textContent)) sp.textContent += ' (Not Responding)';
      bsod?.remove(); bsod = null;
      focus('none');
      pshow([hhmm(), 'NO NEW MSG']); plcd.classList.remove('lit'); pgr.classList.remove('lit');
      phonePrep();
      if (l.duration > 3500) { startSnake(); camDev('phone'); }
      else { showCard((c) => el('div', 'big', c, hhmm()), 0); camera('desk', { ms: 1500, tilt: rand(-1, 1) }); }
      return;
    }
    desk.classList.remove('hang');
    const chorusIn = l.isChorus && !lastChorus;
    lastChorus = !!l.isChorus;
    if (bsod && !l.isChorus) { bsod.remove(); bsod = null; }
    await fontReady(UI, 400);
    if (!alive()) return;
    if (chorusIn) return chorusOpen(l, alive);
    const where = route(l);
    if (where === 'pager') { camDev('pager'); toPager(l, alive); return; }
    if (where === 'phone') { camDev('phone'); toPhone(l, alive, chance(l.isChorus ? 0.65 : 0.55)); return; }

    // the computer
    focus('none');
    camMon(l);
    if (bsod) { bsod.remove(); bsod = null; }
    if (l.isChorus && !reduce) pile(Math.round(rand(3, 5)));
    const kind = l.isChorus ? pick(['error', 'error', 'im']) : chance(0.6) ? 'web' : pick(['error', 'pad', 'copy', 'ask', 'im', 'im']);
    if (kind === 'web') return browse(l, alive);
    // deal with the old one first: click it shut, or drag it out of the way
    const prev = wins[wins.length - 1];
    if (prev && !reduce && prev !== br?.w) {
      const r = Math.random();
      if (r < 0.35) await clickClose(prev, alive);
      else if (r < 0.6) await drag(prev, alive, l.keywords?.some((k) => k.kind === 'shake' || k.kind === 'break') || chance(0.2));
      if (!alive()) return;
    }
    const { txt, pad } = makeWin(kind, l);
    if (l.isChorus) wins[wins.length - 1].style.zIndex = 28;
    const faces = [[FAM, 600, 1.08], [UI, 600, 1.1], [IMPACT, 400, 1.05], [TIMES, 700, 1.1]];
    const [fam, wt, lh] = pad ? [COURIER, 400, 1.15] : kind === 'im' ? pick([[FAM, 600, 1.08], [COMIC, 700, 1.05], [COURIER, 400, 1.12]]) : l.isChorus ? faces[2] : pick(faces);
    await fontReady(fam, wt);
    if (!alive()) return;
    txt.style.color = pad ? '#000' : kind === 'im' ? pick(['#00007a', '#000', '#7a0060']) : l.isChorus ? '#7a0c0c' : pick(['#000', '#000', '#000080', '#1d3b1d', '#3b1d3b']);
    txt.style.setProperty('--hero', l.isChorus ? '#d01414' : '#0a3fd0');
    lift(txt);
    lyr = lyric(txt, l, { family: fam, weight: wt, lineHeight: lh, maxSize: pad ? 70 : 100, gap: pad ? 0.5 : 0.3, fill: pad ? 0.95 : 0.88 });
    if (said >= 0) lyr.light(said);
    const w = wins[wins.length - 1];
    if (w) { const r = rectOf(w); moveTo(r.x + r.w * rand(0.3, 0.7), r.y + r.h * rand(0.75, 0.95), 700); }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index, line: wl }) {
      said = index; lyr?.light(index);
      if (LOUD.has(wl?.kw?.[index]) && !reduce) {
        if (camWhere === 'pager') pbuzz(true);
        else if (camWhere === 'phone') jiggle(phone, 400);
        else if (!bsod) pile(Math.round(rand(2, 4)));
      }
    },
    onTick({ dt }) {
      runDue(dt);
      if (litT > 0) { litT -= dt; if (litT <= 0) { lcd.classList.remove('lit'); phone.classList.remove('lit'); } }
      snake?.step(dt);
    },
    onTrack(t) {
      covers = []; coversFor(t).then((c) => { covers = c; }).catch(() => {});
      if (t?.artUrl) wallart.style.backgroundImage = `url("${t.artUrl}")`;
      tq.q.length = 0; stopSnake(); msgs.textContent = ''; pcard?.remove(); pcard = null; pages = 0;
      pshow(['', 'NO NEW MSG']); focus('none');
      batBars.forEach((b, i) => (b.style.opacity = i < pick([3, 4, 4]) ? 1 : 0.15));
      if (br) br.depth = 99;
      camera('desk', { ms: 0 });
    },
    onBeat(b) {
      if (line?.isChorus && b.bar === 0 && !bsod && camWhere === 'mon') {
        const d = wins[wins.length - 1];
        if (d) anim(d, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], 160);
      }
      if (b.bar === 0 && b.level > 0.8) { led.classList.add('on'); later(() => led.classList.remove('on'), 80); }
      if (b.bar === 0 && !snake) sigBars.forEach((s, i) => (s.style.opacity = i < 2 + Math.floor(rand(0, 3)) ? 1 : 0.2));
    },
    onPause(p) { root.getAnimations({ subtree: true }).forEach((a) => (p ? a.pause() : a.play())); },
    onReset() {
      tq.q.length = 0;
      wins.forEach((d) => { d._task?.remove(); d.remove(); }); wins = []; br = null;
      minis.forEach((m) => m.remove()); minis = [];
      lyr = null; bsod?.remove(); bsod = null;
      stopSnake(); msgs.textContent = ''; pcard?.remove(); pcard = null;
    },
    destroy() { seq.cancel(); tq.q.length = 0; ro.disconnect(); },
  };
}
