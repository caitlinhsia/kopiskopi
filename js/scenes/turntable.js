// Hi-Fi: a record player on a dark stage lit by the song's own cover.
//
// The bones are the same as ever (the turntable, the record with the cover
// as its label, the deck's display) but kept as clean as a product shot:
// one object, lots of space, one typeface, one accent colour taken from the
// cover. Each line sits in exactly one place:
//   side  the deck glides aside and the line is set beside it, words
//         lighting as they're sung (most verses)
//   vfd   the deck's display slides up and shows the sung word, one at a
//         time, the whole line faint underneath (a verse now and then)
//   ring  the line wraps round the spinning record (the chorus)

import { el, svg, css, useFonts, measure, lyric, rand } from './lib.js';

const F = "'Inter', system-ui, sans-serif";
const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

css('sc-hifi', `
.sc-hifi { position: absolute; inset: 0; overflow: hidden; background: #0c0c0e; color: #f4f4f5; font-family: ${F};
  --D: min(58vh, 40vw); --ac: hsl(192 85% 62%); }
@media (orientation: portrait) { .sc-hifi { --D: min(66vw, 40vh); } }

/* the room is the cover: blurred, dark, a soft pool of light in the middle */
.sc-hifi .amb { position: absolute; inset: -12%; }
.sc-hifi .amb i { position: absolute; inset: 0; background: center / cover no-repeat; filter: blur(70px) saturate(1.25) brightness(.42);
  opacity: 0; transition: opacity 1.6s ease; }
.sc-hifi .amb i.on { opacity: 1; }
.sc-hifi .vig { position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse 60% 55% at 50% 46%, rgba(255,255,255,.05), transparent 60%),
              radial-gradient(ellipse 90% 80% at 50% 50%, transparent 40%, rgba(0,0,0,.62) 100%); }

/* the camera: the deck glides between places */
.sc-hifi .stage { position: absolute; left: 50%; top: 47%; width: 0; height: 0;
  transition: transform 1.1s cubic-bezier(.65,0,.25,1); transform: translate(0, 0) scale(.94); }
.sc-hifi.m-side .stage { transform: translate(-21vw, 0) scale(.86); }
.sc-hifi.m-vfd .stage { transform: translate(0, -13vh) scale(.7); }
.sc-hifi.m-ring .stage { transform: translate(7vw, 0) scale(1.02); }
@media (orientation: portrait) {
  .sc-hifi.m-side .stage { transform: translate(0, -15vh) scale(.84); }
  .sc-hifi.m-vfd .stage { transform: translate(0, -12vh) scale(.8); }
  .sc-hifi.m-ring .stage { transform: translate(0, -4vh) scale(1.12); }
}

/* the deck: matte plinth, metal platter, the record, the arm */
.sc-hifi .tt { position: absolute; width: calc(var(--D) * 1.28); height: var(--D); left: calc(var(--D) * -.64); top: calc(var(--D) * -.5);
  border-radius: calc(var(--D) * .035);
  background: linear-gradient(180deg, #2a2a2d 0%, #1c1c1f 55%, #161618 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.09), inset 0 -1px 0 rgba(0,0,0,.6),
              0 calc(var(--D) * .02) calc(var(--D) * .04) rgba(0,0,0,.45), 0 calc(var(--D) * .09) calc(var(--D) * .2) rgba(0,0,0,.55); }
.sc-hifi .platter { position: absolute; width: calc(var(--D) * .9); height: calc(var(--D) * .9); left: calc(var(--D) * .05); top: calc(var(--D) * .05);
  border-radius: 50%; background: conic-gradient(from 30deg, #8d8e92, #cfd0d3, #8a8b8f, #c4c5c8, #8d8e92, #d6d7da, #8d8e92);
  box-shadow: 0 2px 6px rgba(0,0,0,.6); }
.sc-hifi .rec { position: absolute; inset: 2.2%; border-radius: 50%; will-change: transform;
  background: repeating-radial-gradient(circle, #121214 0 1.1px, #0a0a0b 1.1px 2.3px);
  box-shadow: inset 0 0 0 calc(var(--D) * .012) #070708; }
.sc-hifi .label { position: absolute; left: 31%; top: 31%; width: 38%; height: 38%; border-radius: 50%;
  background: var(--ac) center / cover no-repeat; box-shadow: 0 0 0 calc(var(--D) * .006) rgba(0,0,0,.5); }
.sc-hifi .spindle { position: absolute; left: 50%; top: 50%; width: 2.6%; height: 2.6%; transform: translate(-50%, -50%); border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #f2f2f2, #77787c); }
/* light on vinyl stays put while the record turns */
.sc-hifi .sheen { position: absolute; inset: 2.2%; border-radius: 50%; pointer-events: none;
  background: conic-gradient(from 0deg, transparent 0 30deg, rgba(255,255,255,.07) 45deg, transparent 62deg 210deg, rgba(255,255,255,.05) 225deg, transparent 242deg);
  -webkit-mask: radial-gradient(circle, transparent 19.5%, #000 20.5%); mask: radial-gradient(circle, transparent 19.5%, #000 20.5%); }
.sc-hifi svg.arm { position: absolute; right: 0; top: 0; width: calc(var(--D) * .46); height: calc(var(--D) * .9); overflow: visible; }
.sc-hifi svg.arm .swing { transition: transform 1.2s cubic-bezier(.5,0,.2,1); transform-origin: 150px 70px; transform: rotate(0deg); }
.sc-hifi.playing svg.arm .swing { transform: rotate(23deg); }
.sc-hifi .led { position: absolute; left: calc(var(--D) * .055); bottom: calc(var(--D) * .045); width: calc(var(--D) * .016); height: calc(var(--D) * .016);
  border-radius: 50%; background: #3a1a12; transition: background .3s, box-shadow .3s; }
.sc-hifi.playing .led { background: var(--ac); box-shadow: 0 0 calc(var(--D) * .02) var(--ac); }

/* ring: the line wraps round the record */
.sc-hifi svg.ring { position: absolute; width: calc(var(--D) * 1.36); height: calc(var(--D) * 1.36);
  left: calc(var(--D) * -.68 + var(--D) * -.14); top: calc(var(--D) * -.68); overflow: visible; pointer-events: none;
  opacity: 0; transition: opacity .5s ease; }
.sc-hifi.m-ring svg.ring { opacity: 1; }
.sc-hifi svg.ring text { font-family: ${F}; font-weight: 800; letter-spacing: .02em; }
.sc-hifi svg.ring tspan { fill: rgba(255,255,255,.17); transition: fill .18s ease; }
.sc-hifi svg.ring tspan.on { fill: #fff; }
.sc-hifi svg.ring tspan.now { fill: var(--ac); }
.sc-hifi svg.ring tspan.dot { fill: rgba(255,255,255,.28); }

/* the deck's display: one word at a time */
.sc-hifi .vfd { position: absolute; left: 50%; bottom: 15vh; width: min(84vw, 540px); height: min(24vh, 180px);
  transform: translate(-50%, 30%); opacity: 0; transition: transform .7s cubic-bezier(.3,.8,.2,1), opacity .5s ease;
  border-radius: 14px; background: linear-gradient(180deg, #0d0f10, #060707);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.06), inset 0 10px 24px rgba(0,0,0,.7), 0 18px 40px rgba(0,0,0,.5);
  display: grid; grid-template-rows: 1fr auto; align-items: center; justify-items: center; padding: 4% 5% 5%; row-gap: 2%; box-sizing: border-box; overflow: hidden; }
.sc-hifi.m-vfd .vfd { transform: translate(-50%, 0); opacity: 1; }
.sc-hifi .vfd .w { font-weight: 800; letter-spacing: .01em; color: var(--ac); white-space: nowrap; line-height: 1;
  padding-bottom: .12em; filter: brightness(1.15);
  text-shadow: 0 0 .12em color-mix(in srgb, var(--ac) 60%, transparent), 0 0 .5em color-mix(in srgb, var(--ac) 22%, transparent); }
.sc-hifi .vfd .w.in { animation: hf-in .22s cubic-bezier(.2,.9,.3,1.2); }
@keyframes hf-in { from { opacity: 0; transform: translateY(.12em) scale(.94); } }
.sc-hifi .vfd .sub { font-weight: 500; font-size: min(1.9vh, 15px); letter-spacing: .04em; color: rgba(255,255,255,.26);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.sc-hifi .vfd .sub .lit { font-weight: 500; color: rgba(255,255,255,.75); }

/* side: the line set beside the deck */
.sc-hifi .cap { position: absolute; left: 51vw; right: 7vw; top: 30vh; height: 34vh; display: flex; flex-wrap: wrap; align-content: center;
  text-align: left; color: #fff; --ghost: .2; letter-spacing: -.015em; transition: opacity .35s ease, transform .5s ease; }
.sc-hifi .cap.gone { opacity: 0; transform: translateY(-1.2em); }
.sc-hifi .cap .lw:not(.wait) { text-shadow: 0 2px 24px rgba(0,0,0,.35); }
.sc-hifi .cap.chorus .lw:not(.wait) { color: var(--ac); }
@media (orientation: portrait) { .sc-hifi .cap { left: 8vw; right: 8vw; top: auto; bottom: 16vh; height: 24vh; justify-content: center; text-align: center; } }
`);

export default function turntable(root, ctx) {
  root.classList.add('sc-hifi');
  useFonts('Inter:wght@500;700;800');

  const amb = el('div', 'amb', root);
  const ambs = [el('i', null, amb), el('i', null, amb)];
  let ambTop = 0;
  el('div', 'vig', root);

  const stage = el('div', 'stage', root);
  const tt = el('div', 'tt', stage);
  const platter = el('div', 'platter', tt);
  const rec = el('div', 'rec', platter);
  const label = el('div', 'label', rec);
  el('div', 'spindle', rec);
  el('div', 'sheen', platter);
  el('div', 'led', tt);
  // the tonearm: pivot top right, resting off the record until the song plays
  const arm = svg('svg', { class: 'arm', viewBox: '0 0 200 400' }, tt);
  const g = svg('g', { class: 'swing' }, arm);
  svg('circle', { cx: 150, cy: 70, r: 26, fill: '#26272a', stroke: '#3a3b3f', 'stroke-width': 2 }, arm);
  svg('circle', { cx: 150, cy: 70, r: 12, fill: '#b9babd' }, arm);
  svg('path', { d: 'M150 70 L150 280 L118 330', fill: 'none', stroke: '#cfd0d3', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  svg('rect', { x: 100, y: 322, width: 30, height: 44, rx: 4, fill: '#1d1e20', stroke: '#8d8e92', 'stroke-width': 2, transform: 'rotate(32 115 344)' }, g);
  svg('rect', { x: 140, y: 18, width: 20, height: 34, rx: 5, fill: '#3a3b3f' }, arm);

  // the ring round the record (sits on the record's centre)
  const ring = svg('svg', { class: 'ring', viewBox: '-100 -100 200 200' }, stage);
  const ringG = svg('g', {}, ring);
  const R = 47; // on the vinyl: the label ends at about 25, the record's edge at about 63
  svg('path', { id: 'hf-arc', d: `M 0 ${-R} A ${R} ${R} 0 1 1 -0.01 ${-R}`, fill: 'none' }, ringG);
  const ringText = svg('text', {}, ringG);
  const ringPath = document.createElementNS(NS, 'textPath');
  ringPath.setAttribute('href', '#hf-arc');
  ringText.appendChild(ringPath);
  let ringSpans = [];

  const vfd = el('div', 'vfd', root);
  const vW = el('div', 'w', vfd);
  const vSub = el('div', 'sub', vfd);
  let subSpans = [];

  let cap = el('div', 'cap', root);
  let capLyr = null;

  let mode = 'idle', line = null, said = -1, playing = false, paused = false;
  let verseMode = 'side', sinceSwitch = 0, lastChorus = null;
  let recDeg = rand(360), ringDeg = 0;

  const setMode = (m) => {
    mode = m;
    root.classList.remove('m-idle', 'm-side', 'm-vfd', 'm-ring');
    root.classList.add('m-' + m);
  };
  setMode('idle');

  // one accent from the cover; a grey cover gets a cool cyan
  function setAccent() {
    const [r, gg, b] = (ctx.accent || [80, 200, 230]).map((v) => v / 255);
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), d = mx - mn;
    let h = 0;
    if (d) h = mx === r ? ((gg - b) / d) % 6 : mx === gg ? (b - r) / d + 2 : (r - gg) / d + 4;
    h = (h * 60 + 360) % 360;
    const s = d ? d / (1 - Math.abs(mx + mn - 1)) : 0;
    root.style.setProperty('--ac', s < 0.15 ? 'hsl(192 85% 62%)' : `hsl(${h.toFixed(0)} ${Math.round(Math.max(70, Math.min(92, s * 110)))}% 64%)`);
  }

  function setCover(url) {
    label.style.backgroundImage = url ? `url("${url}")` : '';
    if (!url) { ambs.forEach((a) => a.classList.remove('on')); return; }
    const im = new Image();
    im.onload = () => {
      const next = ambs[1 - ambTop];
      next.style.backgroundImage = `url("${url}")`;
      next.classList.add('on'); ambs[ambTop].classList.remove('on'); ambTop = 1 - ambTop;
    };
    im.src = url;
  }

  // ---- ring ----
  const CIRC = 2 * Math.PI * R;
  function ringSize(text) {
    const w10 = measure(text, `800 10px ${F}`);
    return w10 ? (CIRC * 0.9 * 10) / w10 : 99;
  }
  const ringFits = (text) => ringSize(text + ' · ') >= 5.6;
  function setRing(l) {
    ringPath.textContent = '';
    ringSpans = [];
    const words = l.words;
    // short lines go round twice, like a label printed round the rim
    const twice = ringSize(`${l.text} · ${l.text} · `) >= 6.4;
    const copies = twice ? 2 : 1;
    const size = Math.min(8.5, ringSize(Array(copies).fill(l.text + ' · ').join('')));
    ringText.setAttribute('font-size', size.toFixed(2));
    for (let c = 0; c < copies; c++) {
      words.forEach((w, i) => {
        const t = document.createElementNS(NS, 'tspan');
        t.textContent = w + ' ';
        t.dataset.i = i;
        ringPath.appendChild(t);
        ringSpans.push(t);
      });
      const dot = document.createElementNS(NS, 'tspan');
      dot.setAttribute('class', 'dot');
      dot.textContent = '·  ';
      ringPath.appendChild(dot);
    }
    if (!l.wordTimes?.length) ringSpans.forEach((t) => t.setAttribute('class', 'on'));
    ringDeg = -6; // the line starts at the top
  }
  function ringWord(i) {
    for (const t of ringSpans) {
      const k = +t.dataset.i;
      t.setAttribute('class', k < i ? 'on' : k === i ? 'now' : '');
    }
  }

  // ---- display ----
  function vfdWord(i) {
    const w = line?.words[i] ?? '';
    vW.textContent = w;
    const box = vfd.clientWidth * 0.86;
    const top = Math.min(vfd.clientHeight * 0.5, 100);
    const at = measure(w || ' ', `800 100px ${F}`) / 100;
    vW.style.fontSize = Math.max(14, Math.min(top, at ? box / at : top)).toFixed(1) + 'px';
    vW.classList.remove('in'); void vW.offsetWidth; vW.classList.add('in');
    subSpans.forEach((s, k) => s.classList.toggle('lit', k <= i));
  }
  function setVfd(l) {
    vSub.textContent = '';
    subSpans = l.words.map((w, i) => {
      const s = document.createElement('span');
      s.textContent = w + (i < l.words.length - 1 ? ' ' : '');
      vSub.appendChild(s);
      return s;
    });
    vfdWord(0);
  }

  // ---- side ----
  function setCap(l) {
    const old = cap;
    old.classList.add('gone');
    setTimeout(() => old.remove(), 450);
    cap = el('div', 'cap', root);
    capLyr = lyric(cap, l, { family: F, weight: 800, lineHeight: 1.1, mix: false, hero: false, entrance: 'rise', fill: 1 });
    cap.style.justifyContent = innerWidth > innerHeight ? 'flex-start' : 'center';
  }
  function clearCap() {
    cap.classList.add('gone');
    capLyr = null;
  }

  function pickMode(l) {
    if (l.isGap || !l.text.trim()) return 'idle';
    const timed = !!l.wordTimes?.length;
    const chorus = !!l.isChorus;
    const turned = lastChorus !== null && chorus !== lastChorus;
    lastChorus = chorus;
    if (chorus) return ringFits(l.text) ? 'ring' : timed ? 'vfd' : 'side';
    sinceSwitch += 1;
    // a verse stays in one place for a while, then moves: never jumpy
    if (turned || sinceSwitch > 4) { verseMode = verseMode === 'side' ? 'vfd' : 'side'; sinceSwitch = 0; }
    if (verseMode === 'vfd' && !timed) return 'side';
    return verseMode;
  }

  function onLine(l) {
    line = l; said = -1;
    const m = pickMode(l);
    if (m !== 'side') clearCap();
    setMode(m);
    if (m === 'side') setCap(l);
    else if (m === 'vfd') setVfd(l);
    else if (m === 'ring') setRing(l);
  }

  setAccent();
  setCover(ctx.track?.artUrl);

  const ro = new ResizeObserver(() => { if (mode === 'vfd' && line) vfdWord(Math.max(0, said)); });
  ro.observe(root);

  return {
    onTrack(track) {
      setAccent();
      setCover(track?.artUrl);
      clearCap();
      setMode('idle');
      lastChorus = null; sinceSwitch = 0; verseMode = 'side';
    },
    onLine,
    onWord({ index }) {
      said = index;
      if (mode === 'side') capLyr?.light(index);
      else if (mode === 'vfd') vfdWord(index);
      else if (mode === 'ring') ringWord(index);
    },
    onBeat(b) {
      if (mode === 'vfd' && b.bar === 0) vfd.animate([{ filter: 'brightness(1.25)' }, { filter: 'brightness(1)' }], { duration: 260, easing: 'ease-out' });
    },
    onPause(p) { paused = p; playing = !p; root.classList.toggle('playing', playing); },
    onReset() { clearCap(); setMode('idle'); line = null; },
    onTick({ dt }) {
      if (!playing && !paused) { playing = true; root.classList.add('playing'); }
      if (reduce.matches) return;
      recDeg = (recDeg + dt * 198) % 360; // 33⅓ rpm
      rec.style.transform = `rotate(${recDeg.toFixed(2)}deg)`;
      if (mode === 'ring') { ringDeg -= dt * 7; ringG.setAttribute('transform', `rotate(${ringDeg.toFixed(2)})`); }
    },
    destroy() { ro.disconnect(); },
  };
}
