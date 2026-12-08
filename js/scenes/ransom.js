// Ransom Note: a sheet of paper on a desk under a lamp, magazines with holes
// cut out of them, a glue stick, scissors. Each letter of a line is clipped
// from a different magazine (font, paper, colour, size, angle) and glued down
// as it's sung; now and then a whole word is cut out in one piece. Every line
// lands somewhere new on the sheet at its own angle, the oldest gets peeled
// off. The cover is taped on like the photo in a ransom note. Chorus letters
// come from the red headlines, and the sheet jolts as the last one goes down.
// Instrumentals: the scissors snip across a dashed line.
import { el, css, anim, out, rand, pick, chance, sequencer, clamp, useFonts } from './lib.js';

css('ransom', `
.sc-ransom { overflow: hidden; background: radial-gradient(ellipse 60% 55% at 45% 40%, rgba(255,226,170,.22), transparent 70%), linear-gradient(160deg, #3b2f28, #1c1612); }
.sc-ransom .desk { position: absolute; inset: 0; background: repeating-linear-gradient(88deg, rgba(0,0,0,.14) 0 2px, transparent 2px 13px); opacity: .8; }
.sc-ransom .mag { position: absolute; border-radius: 2px; box-shadow: 0 1.2vmin 2vmin rgba(0,0,0,.5); overflow: hidden; }
.sc-ransom .mag::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 2px, transparent 2px 7px); opacity: .5; }
.sc-ransom .mag i { position: absolute; background: #2a211b; box-shadow: inset 2px 3px 4px rgba(0,0,0,.6); }
.sc-ransom .mag b { position: absolute; left: 8%; top: 8%; font: 400 4.2vmin/1 'Abril Fatface', serif; color: inherit; letter-spacing: -.02em; }
.sc-ransom .sheet { position: absolute; background: #f4f1ea; box-shadow: 0 2.5vmin 4vmin rgba(0,0,0,.55), 0 .3vmin .6vmin rgba(0,0,0,.3);
  background-image: radial-gradient(rgba(0,0,0,.035) 1px, transparent 1px), linear-gradient(170deg, #f7f4ee, #ece6d8); background-size: 4px 4px, 100% 100%; transform-origin: 50% 50%; }
.sc-ransom .row { position: absolute; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: .14em .45em; transform-origin: 50% 50%; }
.sc-ransom .word { display: inline-flex; align-items: center; gap: .03em; }
.sc-ransom .cut { display: inline-block; padding: .05em .1em; line-height: 1; box-shadow: .02em .05em .08em rgba(0,0,0,.35), inset 0 0 0 .5px rgba(0,0,0,.06); }
.sc-ransom .cut.round { border-radius: 50%; padding: .1em .22em; }
.sc-ransom .cut.whole { padding: .06em .2em; }
.sc-ransom .tape { position: absolute; width: 2.2em; height: .7em; background: rgba(240,232,200,.6); box-shadow: 0 1px 2px rgba(0,0,0,.15); z-index: 2; }
.sc-ransom .photo { position: absolute; padding: 2.2%; background: #fbfaf6; box-shadow: 0 .8vmin 1.4vmin rgba(0,0,0,.4); }
.sc-ransom .photo img { display: block; width: 100%; aspect-ratio: 1; object-fit: cover; filter: grayscale(.85) contrast(1.15); }
.sc-ransom svg.scissors { position: absolute; z-index: 5; pointer-events: none; overflow: visible; filter: drop-shadow(0 .8vmin 1vmin rgba(0,0,0,.45)); }
.sc-ransom .dash { position: absolute; left: 4%; right: 4%; border-top: 3px dashed rgba(0,0,0,.35); }
.sc-ransom .glue { position: absolute; width: 5vmin; height: 16vmin; border-radius: 1vmin; background: linear-gradient(90deg, #6d1fb0, #a855f7 45%, #5b1a95); box-shadow: 1vmin 1.4vmin 2vmin rgba(0,0,0,.5); }
.sc-ransom .glue::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 28%; border-radius: 1vmin 1vmin .3vmin .3vmin; background: linear-gradient(90deg, #d9d9d9, #fff 45%, #bdbdbd); }
.sc-ransom .glue::after { content: ''; position: absolute; left: 12%; right: 12%; top: 40%; bottom: 14%; background: #f4c430; border-radius: 2px; }
`);

// clipped from magazines: display faces, body faces, odd ones
const FONTS = [
  ["'Bebas Neue'", 400], ["'Playfair Display'", 900], ["'Archivo Black'", 400], ["'Bangers'", 400], ["'Special Elite'", 400],
  ["'Pacifico'", 400], ["'Courier Prime'", 700], ["'Monoton'", 400], ["'Fredoka'", 700], ["'Abril Fatface'", 400],
  ["'Rubik Mono One'", 400], ["'Shrikhand'", 400], ["'Old Standard TT'", 700], ["'Righteous'", 400], ["'Alfa Slab One'", 400],
  ["'Ultra'", 400], ["'Inter Tight'", 200], ["'Permanent Marker'", 400],
];
const PAPERS = [
  ['#fff', '#111'], ['#111', '#fff'], ['#ffe14a', '#111'], ['#e8dcc0', '#2a2a2a'], ['#d9ecff', '#0a2a6b'], ['#ffd1dc', '#7a0030'],
  ['#c4262b', '#fff'], ['#f4f1ea', '#c4262b'], ['#2a5d34', '#f4f1ea'], ['#fbf6e8', '#111'], ['#000', '#ffe14a'], ['#7a5cff', '#fff'],
  ['#ff7a1a', '#111'], ['#0e7c86', '#fff'], ['#f2e3c6', '#5a2a14'],
];
const still = matchMedia('(prefers-reduced-motion: reduce)');

export default function ransom(root, ctx) {
  root.classList.add('sc-ransom');
  useFonts('Abril+Fatface', 'Rubik+Mono+One', 'Shrikhand', 'Old+Standard+TT:wght@700', 'Righteous', 'Alfa+Slab+One', 'Ultra');
  el('div', 'desk', root);
  // magazines with letters already cut out of them
  const mags = [['#c4262b', '#fff', 'POP!'], ['#ffe14a', '#111', 'SCENE'], ['#0e7c86', '#fff', 'GLOSS']].map(([bg, fg, name]) => {
    const m = el('div', 'mag', root);
    Object.assign(m.style, { background: bg, color: fg });
    el('b', null, m, name);
    for (let i = 0; i < 5; i++) Object.assign(el('i', null, m).style, { left: rand(10, 80) + '%', top: rand(30, 85) + '%', width: rand(5, 12) + '%', height: rand(6, 14) + '%', rotate: rand(-10, 10) + 'deg' });
    return m;
  });
  const glue = el('div', 'glue', root);
  const sheet = el('div', 'sheet', root);
  const photo = el('div', 'photo', sheet);
  const img = el('img', null, photo);
  img.alt = '';
  Object.assign(el('div', 'tape', photo).style, { left: '30%', top: '-6%', rotate: '-4deg', fontSize: '14px' });
  const seq = sequencer();
  let rows = [], slot = 0;

  function layout() {
    const W = root.clientWidth, H = root.clientHeight, tall = W < H;
    const sw = tall ? W * 0.9 : Math.min(W * 0.78, H * 1.25), sh = tall ? H * 0.66 : Math.min(H * 0.8, sw * 0.68);
    Object.assign(sheet.style, { width: sw + 'px', height: sh + 'px', left: (W - sw) / 2 + 'px', top: (tall ? H * 0.1 : (H - sh) / 2 - H * 0.02) + 'px', transform: 'rotate(-1deg)' });
    const place = (m, l, t, w, r) => Object.assign(m.style, { left: l, top: t, width: w, aspectRatio: '.75', rotate: r + 'deg' });
    place(mags[0], tall ? '-12%' : '-4%', tall ? '76%' : '58%', tall ? '42%' : '24%', -14);
    place(mags[1], tall ? '62%' : '78%', tall ? '-6%' : '-12%', tall ? '44%' : '22%', 18);
    place(mags[2], tall ? '58%' : '82%', tall ? '80%' : '62%', tall ? '40%' : '20%', -8);
    Object.assign(glue.style, tall ? { left: '6%', top: '2%', rotate: '62deg' } : { left: '5%', top: '10%', rotate: '24deg' });
    Object.assign(photo.style, { width: (tall ? 26 : 17) + '%', right: '4%', bottom: '6%', rotate: rand(3, 8) + 'deg' });
  }
  layout();
  const ro = new ResizeObserver(layout);
  ro.observe(root);
  const cover = () => { photo.style.display = ctx.track?.artUrl ? '' : 'none'; if (ctx.track?.artUrl) img.src = ctx.track.artUrl; };
  cover();

  function cut(ch, chorus) {
    const c = el('span', 'cut', null, ch);
    const [bg, fg] = chorus ? pick([['#c4262b', '#fff'], ['#fff', '#c4262b'], ['#111', '#ff3b30'], ['#ffe14a', '#c4262b']]) : pick(PAPERS);
    const [font, wt] = pick(FONTS);
    const small = font.includes('Rubik') || font.includes('Monoton') ? 0.75 : 1;
    Object.assign(c.style, {
      background: bg, color: fg, fontFamily: font, fontWeight: wt,
      fontSize: `${rand(0.78, 1.28) * small}em`,
      fontStyle: chance(0.15) ? 'italic' : 'normal',
      transform: `rotate(${rand(-10, 10)}deg) translateY(${rand(-0.1, 0.1)}em)`,
      textTransform: chance(0.5) ? 'uppercase' : 'none',
      clipPath: `polygon(${rand(0, 7)}% ${rand(0, 9)}%, ${rand(93, 100)}% ${rand(0, 7)}%, ${rand(92, 100)}% ${rand(91, 100)}%, ${rand(0, 8)}% ${rand(93, 100)}%)`,
    });
    if (chance(0.08)) { c.classList.add('round'); c.style.clipPath = 'none'; }
    if (chance(0.15)) c.style.backgroundImage = 'repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 1px, transparent 1px 3px)';
    return c;
  }
  // sometimes the whole word comes out of one headline
  function wholeCut(word, chorus) {
    const c = cut(word, chorus);
    c.classList.add('whole');
    c.style.fontSize = rand(0.9, 1.15) + 'em';
    c.style.transform = `rotate(${rand(-5, 5)}deg)`;
    return [c];
  }

  function peel(r) {
    if (!r || r._gone) return;
    r._gone = true;
    const dir = pick([-1, 1]);
    out(r, [{ transform: r.style.transform, opacity: 1 }, { transform: `${r.style.transform} translate(${dir * 30}%, -20%) rotate(${dir * rand(15, 35)}deg) scale(1.05)`, opacity: 0 }], { duration: still.matches ? 1 : 650, easing: 'cubic-bezier(.5,0,.8,.4)' });
  }

  function scissors() {
    const SW = sheet.clientWidth, SH = sheet.clientHeight;
    const y = rand(0.3, 0.7) * SH;
    const dash = el('div', 'dash', sheet);
    dash.style.top = y + 'px';
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'scissors');
    s.setAttribute('viewBox', '-60 -40 120 80');
    const sz = Math.max(60, SW * 0.12);
    Object.assign(s.style, { width: sz + 'px', height: sz * 0.66 + 'px', top: y - sz * 0.33 + 'px', left: '0px' });
    s.innerHTML = `<g class="a"><path d="M0 0 L55 -6 L55 -2 L0 4 Z" fill="#c9d0d4" stroke="#7b858b" stroke-width="1.5"/><circle cx="-28" cy="-14" r="14" fill="none" stroke="#d13b2a" stroke-width="7"/><path d="M0 0 L-18 -8" stroke="#d13b2a" stroke-width="7" stroke-linecap="round"/></g>
      <g class="b"><path d="M0 0 L55 6 L55 2 L0 -4 Z" fill="#dfe5e8" stroke="#7b858b" stroke-width="1.5"/><circle cx="-28" cy="14" r="14" fill="none" stroke="#d13b2a" stroke-width="7"/><path d="M0 0 L-18 8" stroke="#d13b2a" stroke-width="7" stroke-linecap="round"/></g><circle r="3" fill="#555"/>`;
    sheet.appendChild(s);
    const dur = still.matches ? 1 : 1800;
    anim(s, [{ transform: `translateX(${-sz}px)` }, { transform: `translateX(${SW}px)` }], { duration: dur, easing: 'linear' });
    // the blades snip open and shut as they go
    [s.querySelector('.a'), s.querySelector('.b')].forEach((g, i) => anim(g, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${i ? 14 : -14}deg)` }, { transform: 'rotate(0deg)' }], { duration: 300, iterations: Math.ceil(dur / 300), easing: 'ease-in-out', fill: 'none' }));
    anim(dash, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: dur, easing: 'linear' }).finished.then(() => { s.remove(); out(dash, [{ opacity: 1 }, { opacity: 0 }], 500); }, () => {});
  }

  async function onLine(line) {
    const alive = seq.next();
    rows = rows.filter((r) => r.isConnected && !r._gone);
    // the chorus wants the whole sheet, and nothing stays under a chorus line
    while (rows.length && (rows.length >= 2 || line.isChorus || rows[rows.length - 1]._big)) peel(rows.shift());
    rows.forEach((r) => { r.style.opacity = 0.55; r.style.transition = 'opacity .4s'; });
    if (line.isGap) { scissors(); return; }
    const SW = sheet.clientWidth, SH = sheet.clientHeight;
    const big = !!line.isChorus;
    const row = el('div', 'row', sheet);
    // a different band of the sheet and a different angle each time
    const wF = big ? 0.88 : rand(0.6, 0.82), hF = big ? 0.52 : 0.36;
    const bands = [0.06, 0.34, 0.6];
    slot = big ? -1 : (slot + 1 + Math.floor(rand(0, 2))) % 3;
    const top = big ? (1 - hF) / 2 : bands[slot];
    const left = big ? (1 - wF) / 2 : rand(0.04, 0.96 - wF);
    Object.assign(row.style, { left: left * SW + 'px', top: top * SH + 'px', width: wF * SW + 'px', height: hF * SH + 'px', transform: `rotate(${(big ? rand(-2, 2) : rand(-5, 5)).toFixed(1)}deg)`, alignContent: 'center' });
    row.style.justifyContent = big ? 'center' : pick(['flex-start', 'center', 'flex-end']);
    const len = line.text.length;
    const fs = clamp(Math.sqrt((wF * SW * hF * SH * 0.55) / Math.max(6, len)) * 0.95, 16, SH * (big ? 0.2 : 0.15));
    row.style.fontSize = fs + 'px';
    wordCuts = line.words.map((word) => {
      const w = el('span', 'word', row);
      const pieces = word.length > 2 && chance(big ? 0.25 : 0.15) ? wholeCut(word, big) : [...word].map((ch) => cut(ch, big));
      pieces.forEach((c) => { c.style.opacity = 0; w.appendChild(c); });
      return pieces;
    });
    // shrink if it spills
    let f = fs;
    for (let i = 0; i < 12 && (row.scrollHeight > row.clientHeight + 2 || row.scrollWidth > row.clientWidth + 2); i++) { f *= 0.92; row.style.fontSize = f + 'px'; }
    // a strip of tape over one of the words
    if (chance(0.5) && wordCuts.length) {
      const tw = pick(row.querySelectorAll('.word'));
      const tp = el('div', 'tape', tw);
      tp.style.position = 'relative'; tp.style.marginLeft = '-1.6em'; tp.style.marginTop = '-.9em'; tp.style.rotate = rand(-20, 20) + 'deg';
      tp.style.opacity = 0; tp._tape = true;
    }
    row._big = big;
    rows.push(row);
    chorusLine = big;
    glueTo(wantWord);
  }

  // Each word's letters are glued down, one by one, starting on its beat.
  let wordCuts = [], wantWord = -1, glued = -1, chorusLine = false;
  function glueTo(index) {
    while (glued < index && glued + 1 < wordCuts.length) {
      const cuts = wordCuts[++glued];
      const per = Math.min(45, ((ctx.beat?.period || 500) * 0.4) / cuts.length);
      cuts.forEach((c, i) => setTimeout(() => {
        c.style.opacity = 1;
        const tape = c.parentElement?.querySelector('.tape');
        if (tape && i === cuts.length - 1) tape.style.opacity = 1;
        if (still.matches) return;
        const t = c.style.transform;
        anim(c, [{ transform: `${t} scale(2.2) rotate(${rand(-30, 30)}deg)`, opacity: 0 }, { transform: `${t} scale(.95)`, opacity: 1, offset: 0.7 }, { transform: t, opacity: 1 }], { duration: 200, easing: 'ease-out', fill: 'none' });
      }, i * per));
      if (chorusLine && glued === wordCuts.length - 1 && !still.matches) setTimeout(() => anim(sheet, [{ transform: 'rotate(-1deg)' }, { transform: 'rotate(-2deg) scale(1.015)' }, { transform: 'rotate(-1deg)' }], { duration: 260, fill: 'none' }), cuts.length * per);
    }
  }

  return {
    meta: 'light',
    onTrack() { rows.forEach((r) => r.remove()); rows = []; cover(); },
    onLine(l) { wordCuts = []; wantWord = -1; glued = -1; return onLine(l); },
    onWord({ index }) { wantWord = index; glueTo(index); },
    onReset() { rows.forEach((r) => r.remove()); rows = []; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
