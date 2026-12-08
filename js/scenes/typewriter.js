// Typewriter: an enamel machine on a desk under a lamp, seen from the
// typist's chair. The matching key goes down, a typebar flicks up out of the
// basket, the carriage steps left, ink lands unevenly. End of row: ding,
// carriage return, line feed, and the page climbs. Every so often (a new
// song, a full page, the chorus coming round) the sheet is ripped out and
// a fresh one fed in: different paper, a different typeface. Chorus lines
// are centred and typed on the red half of the ribbon; loaded words get a
// heavy double strike; the occasional typo is x'd out.
//
// Everything lives in a 1000-unit rig that a camera follows: it keeps the
// page in view on any screen, drifts with the carriage, and leans in for
// the chorus.
import { el, css, anim, sleep, rand, chance, pick, sequencer, clamp, fontReady, useFonts, noise } from './lib.js';

css('typewriter', `
.sc-typewriter { overflow: hidden; background:
  radial-gradient(ellipse 60% 55% at 62% 28%, rgba(255,214,150,.30), transparent 70%),
  repeating-linear-gradient(92deg, rgba(0,0,0,.10) 0 2px, transparent 2px 9px, rgba(255,255,255,.03) 9px 10px, transparent 10px 23px),
  linear-gradient(170deg, #5a3a24, #2e1d12 55%, #160d07); }
.sc-typewriter::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 55% 40%, transparent 45%, rgba(0,0,0,.6)); }
.sc-typewriter .rig { position: absolute; left: 0; top: 0; width: 1000px; height: 1000px; transform-origin: 0 0; will-change: transform; }
.sc-typewriter .shadow { position: absolute; left: 0; top: 820px; width: 1000px; height: 260px; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.65), transparent); filter: blur(10px); }

/* carriage: paper + platen, steps left as it types */
.sc-typewriter .carriage { position: absolute; left: 0; top: 0; width: 0; height: 1000px; will-change: transform; }
.sc-typewriter .paper { position: absolute; bottom: 430px; left: 0; padding: 70px var(--pad) 40px; color: #1c1a1a; transform-origin: 50% 100%;
  box-shadow: 0 30px 50px -20px rgba(0,0,0,.55), 0 2px 6px rgba(0,0,0,.25); }
.sc-typewriter .paper::before { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(90deg, rgba(0,0,0,.05), transparent 8%, transparent 92%, rgba(0,0,0,.06)), linear-gradient(transparent 70%, rgba(0,0,0,.14)); }
.sc-typewriter .paper.p-plain { background: #f7f2e7; }
.sc-typewriter .paper.p-legal { background: #f5e9a8 repeating-linear-gradient(transparent 0 calc(var(--lh) - 2px), rgba(60,110,170,.35) calc(var(--lh) - 2px) var(--lh)) 0 calc(70px + var(--lh) * .12); }
.sc-typewriter .paper.p-legal::after { content: ''; position: absolute; top: 0; bottom: 0; left: calc(var(--pad) * .6); width: 2px; background: rgba(200,40,40,.45); box-shadow: 5px 0 rgba(200,40,40,.3); }
.sc-typewriter .paper.p-onion { background: #e9ece6; }
.sc-typewriter .paper.p-blue { background: #e6edf3 linear-gradient(90deg, transparent calc(100% - 26px), rgba(0,0,0,.04) calc(100% - 26px)); }
.sc-typewriter .paper .holes { position: absolute; left: 14px; top: 0; bottom: 0; width: 18px; background: radial-gradient(circle 7px at 9px 50%, #2e1d12 6px, transparent 7.5px) 0 0 / 18px 160px repeat-y; opacity: .9; }
.sc-typewriter .paper .ring { position: absolute; width: 150px; height: 150px; border-radius: 50%; border: 9px solid rgba(120,70,30,.13); border-left-color: rgba(120,70,30,.05); filter: blur(.6px); }
.sc-typewriter .row { height: var(--lh); white-space: pre; font: var(--fw) var(--fs)/var(--lh) var(--ff); position: relative; }
.sc-typewriter .hdr { white-space: pre; font: var(--fw) calc(var(--fs) * .78)/1 var(--ff); color: #6b6258; letter-spacing: .08em; text-transform: uppercase; margin-bottom: calc(var(--lh) * .9); padding-bottom: 10px; border-bottom: 2px solid rgba(0,0,0,.18); width: calc(var(--cw) * 22); }
.sc-typewriter .ch { display: inline-block; width: var(--cw); text-align: center; position: relative; }
.sc-typewriter .ch.red { color: #b3201c; }
.sc-typewriter .row.dry .ch { opacity: .55 !important; filter: blur(.3px); }
.sc-typewriter .row.caps { text-transform: uppercase; letter-spacing: 0; }
.sc-typewriter .ch.kw { text-shadow: .7px .3px 0 currentColor, -.4px 0 0 currentColor; }
.sc-typewriter .ch.kw::after { content: ''; position: absolute; left: -1px; right: -1px; bottom: .14em; height: 2px; background: currentColor; opacity: .75; }
.sc-typewriter .ch .x { position: absolute; left: 0; right: 0; top: 0; color: #1c1a1a; }
.sc-typewriter .platen { position: absolute; top: 548px; height: 64px; border-radius: 32px; z-index: 2;
  background: linear-gradient(#5a5a5a, #1a1a1a 30%, #050505 55%, #2b2b2b 85%, #6a6a6a); box-shadow: 0 14px 22px rgba(0,0,0,.55); }
.sc-typewriter .platen::before, .sc-typewriter .platen::after { content: ''; position: absolute; top: -10px; width: 54px; height: 84px; border-radius: 14px;
  background: linear-gradient(90deg, #1b1b1b, #6a6a6a 35%, #2a2a2a 70%, #111); box-shadow: 0 10px 18px rgba(0,0,0,.5); }
.sc-typewriter .platen::before { left: -46px; } .sc-typewriter .platen::after { right: -46px; }
.sc-typewriter .lever { position: absolute; top: 470px; width: 150px; height: 20px; border-radius: 10px; z-index: 3; transform-origin: 100% 50%; rotate: -14deg;
  background: linear-gradient(#f4f4f4, #9a9a9a 45%, #5a5a5a 60%, #d8d8d8); box-shadow: 0 8px 12px rgba(0,0,0,.45); }
.sc-typewriter .lever::before { content: ''; position: absolute; left: -16px; top: -8px; width: 36px; height: 36px; border-radius: 50%; background: radial-gradient(circle at 40% 35%, #fff, #8b8b8b 60%, #444); }
.sc-typewriter .scale { position: absolute; top: 538px; height: 12px; z-index: 3; background: repeating-linear-gradient(90deg, #d9d2c0 0 1px, transparent 1px var(--cw)), linear-gradient(#e9e3d3, #b8b09b); border-radius: 2px; opacity: .9; }

/* machine body */
.sc-typewriter .body { position: absolute; left: 30px; top: 590px; width: 940px; height: 410px; clip-path: polygon(10% 0, 90% 0, 100% 100%, 0 100%);
  background: radial-gradient(ellipse 50% 30% at 50% 0%, rgba(255,255,255,.18), transparent 70%), linear-gradient(#2c3a33, #18221d 30%, #0d1310 80%); }
.sc-typewriter .body::before { content: ''; position: absolute; left: 10%; right: 10%; top: 0; height: 3px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent); }
.sc-typewriter .basket { position: absolute; left: 330px; top: 590px; width: 340px; height: 120px; overflow: hidden; z-index: 1; }
.sc-typewriter .basket::before { content: ''; position: absolute; left: 0; top: -170px; width: 340px; height: 340px; border-radius: 50%;
  background: repeating-conic-gradient(from 90deg at 50% 50%, #9a9a9a 0 .6deg, #1a1a1a .6deg 4deg); -webkit-mask: radial-gradient(circle, transparent 38%, #000 39%, #000 70%, transparent 71%); mask: radial-gradient(circle, transparent 38%, #000 39%, #000 70%, transparent 71%); opacity: .75; }
.sc-typewriter .spool { position: absolute; top: 606px; width: 120px; height: 66px; border-radius: 50%; z-index: 1;
  background: radial-gradient(ellipse at 50% 50%, #ddd 0 10%, #222 12%, #222 30%, #3b0f0f 32%, #170606 66%, #6b6b6b 68%, #2a2a2a 76%, transparent 78%); }
.sc-typewriter .badge { position: absolute; left: 430px; top: 712px; width: 140px; z-index: 1; text-align: center; font: 700 15px/1 'Playfair Display', serif; letter-spacing: .32em; color: #e9d9a8; text-shadow: 0 1px 0 rgba(0,0,0,.7); opacity: .85; }
.sc-typewriter .guide { position: absolute; left: 474px; top: 536px; width: 52px; height: 30px; z-index: 3; border-radius: 4px 4px 10px 10px;
  background: linear-gradient(rgba(220,230,240,.35), rgba(160,170,180,.2)); border: 1px solid rgba(255,255,255,.35); }
.sc-typewriter .ribbon { position: absolute; left: 448px; top: 552px; width: 104px; height: 12px; z-index: 3; background: linear-gradient(#111 50%, #8e1712 50%); opacity: .95; border-radius: 2px; }

/* keyboard, receding */
.sc-typewriter .kb { position: absolute; left: 90px; top: 742px; width: 820px; height: 250px; transform: perspective(900px) rotateX(34deg); transform-origin: 50% 0; z-index: 1; }
.sc-typewriter .krow { display: flex; justify-content: center; gap: 12px; margin-bottom: 10px; }
.sc-typewriter .krow:nth-child(2) { padding-left: 26px; } .sc-typewriter .krow:nth-child(3) { padding-left: 52px; } .sc-typewriter .krow:nth-child(4) { padding-left: 78px; }
.sc-typewriter .key { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; font: 700 19px/1 'Courier Prime', monospace; color: #f1ead8;
  background: radial-gradient(circle at 50% 32%, #3b3b3b, #0b0b0b 72%); box-shadow: 0 0 0 4px #c9c9c9, 0 0 0 6px #666, 0 10px 0 2px #050505, 0 16px 16px rgba(0,0,0,.6);
  transition: transform .05s, box-shadow .05s; }
.sc-typewriter .key.down { transform: translateY(7px); box-shadow: 0 0 0 4px #c9c9c9, 0 0 0 6px #666, 0 3px 0 2px #050505, 0 6px 8px rgba(0,0,0,.6); }
.sc-typewriter .space { margin: 4px auto 0; width: 420px; height: 30px; border-radius: 15px; background: linear-gradient(#e2e2e2, #8a8a8a 50%, #5a5a5a); box-shadow: 0 9px 0 #050505, 0 14px 14px rgba(0,0,0,.5); transition: transform .05s; }
.sc-typewriter .space.down { transform: translateY(6px); }
.sc-typewriter .bar { position: absolute; left: 497px; top: 540px; width: 6px; height: 120px; z-index: 2; background: linear-gradient(#e8e8e8, #777); transform-origin: 50% 100%; opacity: 0; border-radius: 3px; }
.sc-typewriter .ding { position: absolute; font: 700 30px 'Special Elite', monospace; color: #f7e28a; pointer-events: none; z-index: 5; text-shadow: 0 2px 6px rgba(0,0,0,.6); }
.sc-typewriter .fly { position: absolute; z-index: 6; pointer-events: none; }
`);

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM,.'];
const MAX_COLS = 22;
const FS = 34, LH = FS * 1.5; // rig units
// one face per sheet: each machine change of typeface feels like a new page
const FACES = [
  { ff: "'Courier Prime', monospace", fam: "'Courier Prime'", fw: 700 },
  { ff: "'Special Elite', monospace", fam: "'Special Elite'", fw: 400 },
  { ff: "'Cutive Mono', monospace", fam: "'Cutive Mono'", fw: 400 },
  { ff: "'Courier Prime', monospace", fam: "'Courier Prime'", fw: 400 },
];
const PAPERS = ['p-plain', 'p-legal', 'p-onion', 'p-plain', 'p-blue'];
const still = matchMedia('(prefers-reduced-motion: reduce)');

export default function typewriter(root, ctx) {
  root.classList.add('sc-typewriter');
  const rig = el('div', 'rig', root);
  el('div', 'shadow', rig);
  const body = el('div', 'body', rig);
  void body;
  el('div', 'basket', rig);
  const spoolL = el('div', 'spool', rig); spoolL.style.left = '190px';
  const spoolR = el('div', 'spool', rig); spoolR.style.left = '690px';
  el('div', 'badge', rig, 'KOPI · 5');
  const carriage = el('div', 'carriage', rig);
  const platen = el('div', 'platen', carriage);
  const scale = el('div', 'scale', carriage);
  const lever = el('div', 'lever', carriage);
  const ribbon = el('div', 'ribbon', rig);
  el('div', 'guide', rig);
  const bar = el('div', 'bar', rig);
  const kb = el('div', 'kb', rig);
  const keyEls = {};
  ROWS.forEach((r) => { const row = el('div', 'krow', kb); for (const c of r) keyEls[c] = el('div', 'key', row, c); });
  const space = el('div', 'space', kb);

  useFonts('Cutive+Mono');
  const seq = sequencer();
  let face = FACES[0], cw = 20, col = 0, rowEl = null, paper = null, rowsOnSheet = 0, sheetN = 0, lastChorus = false;
  let target = { x: 0 }, cam = null, t = 0, push = 0, said = -1, typingWord = 0;
  let PW = 600;

  function measureFace() {
    // every face here is set on a fixed pitch (each letter has its own cell),
    // so the pitch is known before the font file arrives
    cw = FS * 0.6;
    PW = MAX_COLS * cw + cw * 6;
    root.style.setProperty('--cw', cw + 'px');
    root.style.setProperty('--pad', cw * 3 + 'px');
    platen.style.width = PW + 80 + 'px'; platen.style.left = '-40px';
    scale.style.width = PW + 'px'; scale.style.left = '0px';
    lever.style.left = '-210px';
  }
  root.style.setProperty('--fs', FS + 'px');
  root.style.setProperty('--lh', LH + 'px');

  function setFace(f) {
    face = f;
    root.style.setProperty('--ff', f.ff);
    root.style.setProperty('--fw', f.fw);
    measureFace();
  }

  // a fresh sheet rolls up out of the platen
  function newSheet(track, rip = true) {
    const old = paper;
    if (old && rip) {
      const dir = chance(0.5) ? 1 : -1;
      const a = anim(old, [{ transform: 'none' }, { transform: `translate(${dir * rand(60, 140)}px, -120px) rotate(${dir * rand(3, 7)}deg)`, offset: 0.25 },
        { transform: `translate(${dir * rand(500, 900)}px, -1300px) rotate(${dir * rand(25, 50)}deg)` }], { duration: 1100, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      a.finished.then(() => old.remove(), () => old.remove());
    } else old?.remove();
    sheetN++;
    setFace(sheetN === 1 ? FACES[0] : pick(FACES.filter((f) => f !== face)));
    paper = el('div', 'paper ' + (sheetN === 1 ? 'p-plain' : pick(PAPERS)), carriage);
    // each sheet goes in a little crooked, typed on a different ribbon
    paper.style.rotate = (sheetN === 1 ? 0 : rand(-1.6, 1.6)).toFixed(2) + 'deg';
    paper.style.color = sheetN === 1 ? '#1c1a1a' : pick(['#1c1a1a', '#1c1a1a', '#1d2f6b', '#3b2266', '#2a2a2a']);
    paper.style.width = PW + 'px';
    if (paper.classList.contains('p-legal') || chance(0.3)) el('div', 'holes', paper);
    if (chance(0.35)) { const r = el('div', 'ring', paper); r.style.right = rand(-40, 60) + 'px'; r.style.top = rand(-40, 80) + 'px'; }
    const tr = track || ctx.track;
    if (tr) el('div', 'hdr', paper, `${tr.name}`.slice(0, MAX_COLS).toUpperCase() + '\n' + `${tr.artists}`.slice(0, MAX_COLS));
    rowsOnSheet = 0;
    col = 0;
    newRow(false);
    // feed: up from behind the platen
    const h = paper.offsetHeight;
    anim(paper, [{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: rip ? 700 : 0, delay: rip ? 350 : 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    place(false);
  }

  function newRow(scroll = true) {
    rowEl = el('div', 'row', paper);
    rowsOnSheet++;
    if (scroll) anim(paper, [{ transform: `translateY(${LH}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    // the platen turns with the line feed
    if (scroll) anim(platen, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], { duration: 260 });
    while (paper.querySelectorAll('.row').length > 26) paper.querySelector('.row').remove();
  }

  // the carriage steps left so the type point (rig x 500) is always the next column
  function place(animate = true, dur = 70) {
    const head = cw * 3 + col * cw + cw / 2;
    const x = 500 - head;
    target.x = x;
    if (animate) anim(carriage, [{ transform: carriage.style.transform || 'none' }, { transform: `translateX(${x}px)` }], { duration: dur, easing: 'cubic-bezier(.3,.7,.3,1)' });
    carriage.style.transform = `translateX(${x}px)`;
  }

  function press(ch) {
    const k = ch === ' ' ? space : keyEls[ch.toUpperCase()];
    if (!k) return;
    k.classList.add('down');
    setTimeout(() => k.classList.remove('down'), 70);
  }

  function strike(ch, cls = '') {
    press(ch);
    const c = el('span', 'ch' + (cls ? ' ' + cls : ''), rowEl, ch === ' ' ? ' ' : ch);
    if (ch !== ' ') {
      c.style.opacity = rand(0.7, 1).toFixed(2);
      c.style.transform = `translateY(${rand(-1.5, 1.5).toFixed(1)}px) rotate(${rand(-2.5, 2.5).toFixed(1)}deg)`;
      const idx = (ch.toUpperCase().charCodeAt(0) * 7) % 41;
      const ang = -78 + idx * 3.9;
      anim(bar, [{ opacity: 1, transform: `rotate(${ang}deg) scaleY(.55)` }, { opacity: 1, transform: 'rotate(0) scaleY(1)', offset: 0.5 }, { opacity: 0, transform: `rotate(${ang}deg) scaleY(.55)` }], { duration: 110 });
      anim(ribbon, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], { duration: 90 });
      anim(paper, [{ transform: 'translateY(0)' }, { transform: 'translateY(1.5px)' }, { transform: 'translateY(0)' }], { duration: 60 });
      jolt = Math.min(1, jolt + 0.25);
    }
    col++;
    place();
    return c;
  }

  let jolt = 0;
  async function carriageReturn(alive) {
    const near = col > MAX_COLS - 6;
    col = 0;
    newRow(); // the new row exists straight away, so nothing types onto the old one
    // end of a long row: the bell rings, felt as an extra kick of the lever
    if (near) anim(platen, [{ translate: '0 0' }, { translate: '-6px 0' }, { translate: '0 0' }], { duration: 160 });
    anim(lever, [{ rotate: '-14deg' }, { rotate: '-30deg', offset: 0.4 }, { rotate: '-14deg' }], { duration: 380, easing: 'ease-out' });
    place(true, 280);
    jolt = 1;
    await sleep(160);
    return alive ? alive() : true;
  }

  function wrapCols(text, max) {
    const rows = [];
    let row = '';
    for (const w of text.split(' ')) {
      if ((row + ' ' + w).trim().length > max && row) { rows.push(row); row = w; } else row = (row + ' ' + w).trim();
    }
    if (row) rows.push(row);
    return rows;
  }

  async function onLine(line) {
    const alive = seq.next();
    flush();
    said = -1; typingWord = 0;
    await fontReady(face.fam, face.fw);
    if (!alive()) return;
    // a new sheet when the page is full, or when the chorus comes round
    const chorusIn = line.isChorus && !lastChorus && rowsOnSheet > 4;
    if (!line.isGap) lastChorus = !!line.isChorus;
    if (rowsOnSheet > 11 || chorusIn) { newSheet(null, true); await sleep(900); if (!alive()) return; }
    else if (col > 0) { if (!(await carriageReturn(alive))) return; }
    if (line.isGap) {
      for (const ch of '        *  *  *') { if (!alive()) return; strike(ch); await sleep(110); }
      return;
    }
    // verse lines sit at the margin, sometimes tabbed in; chorus lines are centred
    const indent = line.isChorus ? 0 : chance(0.25) ? 4 : chance(0.2) ? 2 : 0;
    const rows = wrapCols(line.text, MAX_COLS - indent);
    // now and then the ribbon runs dry for a line, or a short line goes in capitals
    const style = line.isChorus ? '' : chance(0.12) ? 'dry' : line.text.length < 18 && chance(0.2) ? 'caps' : '';
    const chars = rows.join('').length + rows.length;
    const delay = clamp((line.duration * 0.55) / chars, 18, 130);
    const typoRow = !line.isChorus && line.duration > 3000 && line.text.length > 12 && chance(0.18) ? Math.floor(rand(0, rows.length)) : -1;
    const kwIdx = new Set((line.keywords || []).map((k) => k.index));
    let wi = 0; // which word of the line is being typed
    const cls = (inWord) => [line.isChorus ? 'red' : '', inWord && kwIdx.has(wi) ? 'kw' : ''].filter(Boolean).join(' ');
    const pace = (ch) => (said > typingWord ? 14 : delay * rand(0.55, 1.45) * (ch === ' ' ? 1.3 : 1));
    for (let r = 0; r < rows.length; r++) {
      if (r > 0) { if (!(await carriageReturn(alive))) return; }
      let text = rows[r];
      const lead = line.isChorus ? Math.floor((MAX_COLS - text.length) / 2) : indent;
      for (let i = 0; i < lead; i++) { col++; }
      if (lead) { place(true, 120); await sleep(120); if (!alive()) return; }
      if (r === typoRow) {
        const words = text.split(' ');
        const wj = Math.floor(rand(0, words.length));
        const bad = words[wj].split('').reverse().join('');
        if (bad !== words[wj] && col + text.length + bad.length + 1 <= MAX_COLS) {
          // type the botched word, back up, x it out, then carry on
          const before = words.slice(0, wj).join(' ') + (wj ? ' ' : '');
          for (const ch of before) { if (!alive()) return; if (ch === ' ') { wi++; typingWord = wi; } strike(ch, cls(ch !== ' ')); await sleep(pace(ch)); }
          const cells = [];
          for (const ch of bad) { if (!alive()) return; cells.push(strike(ch)); await sleep(delay * rand(0.6, 1.4)); }
          await sleep(250);
          col -= bad.length; place(true, 150); await sleep(180);
          for (const c of cells) { if (!alive()) return; press('x'); el('span', 'x', c, 'x'); col++; place(); await sleep(delay * 0.8); }
          strike(' ');
          text = words.slice(wj).join(' ');
        }
      }
      if (style) rowEl.classList.add(style);
      rest = { rows, r, text, k: 0, red: !!line.isChorus };
      for (const ch of text) {
        if (!alive()) return;
        if (ch === ' ') { wi++; typingWord = wi; }
        strike(ch, cls(ch !== ' '));
        rest.k++;
        await sleep(pace(ch));
      }
      wi++; typingWord = wi;
    }
    rest = null;
  }

  // the next line came before this one was finished: bang the rest out at once
  // rather than leave half a lyric on the page
  let rest = null;
  function flush() {
    if (!rest) return;
    const { rows, r, text, k, red } = rest;
    rest = null;
    for (const ch of text.slice(k)) strike(ch, red ? 'red' : '');
    for (let j = r + 1; j < rows.length; j++) {
      col = 0; newRow(false);
      if (red) col += Math.floor((MAX_COLS - rows[j].length) / 2);
      for (const ch of rows[j]) strike(ch, red ? 'red' : '');
    }
    place(false);
  }

  // camera: keep the page in view, drift with the carriage, lean in on the chorus
  function frame(dt) {
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    const tall = W < H;
    const REMOTE = 70; // the remote bar sits over the bottom of the screen
    const avail = Math.max(200, H - REMOTE);
    const wob = still.matches ? 0 : 1;
    let s, cx, top;
    if (tall) {
      // phones: the page fills the width, the machine below it
      s = Math.min(W / 690, avail / 1000);
      const vw = W / s, m = 24;
      const left = target.x, right = target.x + PW;
      cx = PW + 2 * m <= vw ? clamp(500, right - vw / 2 + m, left + vw / 2 - m) : left + PW / 2;
      top = avail * 0.4 - 520 * s;
    } else {
      // wide screens: the page leads. Type at least ~22px, the page about
      // half the screen's height; the type point and typebars sit just above
      // the middle, the lower keyboard rows may run off behind the remote
      s = Math.min(W / 720, Math.max(22 / FS, (H * 0.52) / 420));
      cx = 500 + (target.x + PW / 2 - 500) * 0.3;
      top = H * 0.52 - 520 * s;
    }
    s *= 1 + push * 0.04;
    const want = { s, x: W / 2 - cx * s + noise(t * 0.2, 1) * 5 * wob, y: top + noise(t * 0.17, 4) * 4 * wob + jolt * 2 * s };
    if (!cam || dt === null) cam = want;
    else {
      const k = 1 - Math.exp(-dt * 3.2);
      cam = { s: cam.s + (want.s - cam.s) * k, x: cam.x + (want.x - cam.x) * k, y: cam.y + (want.y - cam.y) * k };
    }
    rig.style.transform = `translate(${cam.x.toFixed(1)}px, ${cam.y.toFixed(1)}px) scale(${cam.s.toFixed(4)})`;
  }

  setFace(FACES[0]);
  newSheet(null, false);
  fontReady(face.fam, face.fw).then(() => { measureFace(); if (paper) paper.style.width = PW + 'px'; place(false); frame(null); });
  const ro = new ResizeObserver(() => frame(null));
  ro.observe(root);
  frame(null);

  return {
    meta: 'light',
    onTrack(track) { newSheet(track, !!paper && rowsOnSheet > 1); },
    onLine,
    onWord({ index }) { said = Math.max(said, index); },
    onTick({ dt, line }) {
      if (!dt) return;
      t += dt;
      push += ((line?.isChorus ? 1 : 0) - push) * Math.min(1, dt * 1.5);
      jolt *= Math.pow(0.02, dt);
      frame(dt);
    },
    onReset() { col = 0; place(false); },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
