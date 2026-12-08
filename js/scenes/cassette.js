// Walkman: a personal cassette player lying on the bed, foam headphones
// plugged in. You see the mixtape through the lid: each line is written on
// its label in marker, in a different hand and a different spot (the label,
// a strip of masking tape, a sticker), then crossed out, peeled or smudged.
// The reels turn with the beat and the tape moves from one reel to the other
// over the song. When the chorus comes round the lid pops, the tape flips to
// side B and drops back in; pausing lifts the PLAY key and the tape goes slack.
import { el, css, anim, out, rand, pick, chance, sequencer, write, fitRows, fontReady, useFonts, svg, clamp } from './lib.js';

const HANDS = [
  { fam: "'Permanent Marker'", w: 400, lh: 1.08 },
  { fam: "'Gochi Hand'", w: 400, lh: 1.05 },
  { fam: "'Kalam'", w: 700, lh: 1.05 },
  { fam: "'Rock Salt'", w: 400, lh: 1.35, small: 0.75 },
  { fam: "'Caveat'", w: 700, lh: 1 },
  { fam: "'Nanum Pen Script'", w: 400, lh: 0.95, big: 1.25 },
];
const INKS = ['#1f2c78', '#17171c', '#1f2c78', '#0f5a3a'];
const LABELS = [
  { paper: '#f4ecd8', stripe: '#d8452b', band: '#f0a43a' },
  { paper: '#eef0ea', stripe: '#2c6fb0', band: '#7cc0d8' },
  { paper: '#f6e7e1', stripe: '#b2346b', band: '#f19bb5' },
];

css('cassette', `
.sc-cassette { overflow: hidden; background: #1c1a22; }
.sc-cassette .bed { position: absolute; inset: -6%;
  background:
    radial-gradient(ellipse at var(--lx, 35%) 20%, rgba(255,236,205,.28), transparent 55%),
    repeating-linear-gradient(32deg, rgba(255,255,255,.035) 0 2px, transparent 2px 7px),
    repeating-linear-gradient(-58deg, rgba(0,0,0,.08) 0 1px, transparent 1px 5px),
    linear-gradient(160deg, color-mix(in srgb, var(--accent) 35%, #3b4a63), color-mix(in srgb, var(--accent) 18%, #151820)); }
.sc-cassette .bed::after { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 45%, transparent 40%, rgba(0,0,0,.6)); }
.sc-cassette .rig { position: absolute; left: 50%; top: 50%; width: var(--pw); translate: -50% -50%; perspective: 1600px; }
.sc-cassette .tilt { position: relative; transform: rotateX(14deg) rotateZ(var(--rz, -3deg)); transition: transform 1.6s cubic-bezier(.22,1,.36,1); }

/* the player */
.sc-cassette .body { position: relative; width: 100%; aspect-ratio: 1.42; border-radius: calc(var(--pw) * .045);
  background:
    linear-gradient(105deg, rgba(255,255,255,.0) 30%, rgba(255,255,255,.22) 42%, rgba(255,255,255,0) 52%),
    repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, rgba(0,0,0,.04) 1px 3px),
    linear-gradient(175deg, color-mix(in srgb, var(--accent) 22%, #d9dadf), color-mix(in srgb, var(--accent) 30%, #8b8e98));
  box-shadow: 0 calc(var(--pw) * .05) calc(var(--pw) * .09) rgba(0,0,0,.55), 0 calc(var(--pw) * .012) calc(var(--pw) * .02) rgba(0,0,0,.4),
    inset 0 2px 0 rgba(255,255,255,.7), inset 0 -3px 0 rgba(0,0,0,.25), inset 0 0 0 1px rgba(0,0,0,.2); }
.sc-cassette .trim { position: absolute; left: 3.5%; right: 3.5%; bottom: 4.5%; height: 9%; border-radius: calc(var(--pw) * .012);
  background: linear-gradient(#26272c, #121216); box-shadow: inset 0 1px 0 rgba(255,255,255,.15); display: flex; align-items: center; justify-content: space-between; padding: 0 3%;
  font: 600 calc(var(--pw) * .016) / 1 'Inter Tight', sans-serif; letter-spacing: .28em; color: #d9d6cf; text-transform: uppercase; }
.sc-cassette .trim b { font: 800 calc(var(--pw) * .026) / 1 'Inter Tight', sans-serif; letter-spacing: -.02em; color: #f1ede4; text-transform: none; font-style: italic; }
.sc-cassette .trim i { font-style: normal; color: #e0503a; }
.sc-cassette .led { position: absolute; right: 6%; top: 6%; width: 1.4%; aspect-ratio: 1; border-radius: 50%; background: #4a1410; box-shadow: inset 0 1px 1px rgba(0,0,0,.6); }
.sc-cassette.playing .led { background: #ff4a2a; box-shadow: 0 0 8px #ff4a2a, 0 0 2px #fff inset; }
.sc-cassette .grip { position: absolute; left: -1.6%; top: 18%; height: 62%; width: 2.6%; border-radius: 40% 0 0 40%;
  background: linear-gradient(90deg, #6f727a, #b9bcc4 60%, #8a8d95); box-shadow: -3px 4px 8px rgba(0,0,0,.4); }
.sc-cassette .wheel { position: absolute; right: -2.2%; top: 30%; height: 26%; width: 3.4%; border-radius: 30%;
  background: repeating-linear-gradient(0deg, #2a2b30 0 3px, #55575e 3px 5px); box-shadow: 3px 4px 8px rgba(0,0,0,.45); background-position: 0 var(--vol, 0px); }

/* keys along the top edge */
.sc-cassette .keys { position: absolute; left: 12%; width: 58%; bottom: 100%; height: calc(var(--pw) * .055); display: flex; gap: 1.2%; }
.sc-cassette .key { flex: 1; position: relative; border-radius: calc(var(--pw) * .008) calc(var(--pw) * .008) 0 0; top: 0;
  background: linear-gradient(#e9eaee, #b9bbc3); box-shadow: inset 0 1px 0 #fff, inset 0 -2px 0 rgba(0,0,0,.2), 0 -2px 6px rgba(0,0,0,.25); transition: top .12s, filter .12s; display: grid; place-items: center; }
.sc-cassette .key.play { background: linear-gradient(#f06a4c, #b8361f); }
.sc-cassette .key svg { width: 34%; height: 50%; fill: #2a2b30; }
.sc-cassette .key.play svg { fill: #fff3ea; }
.sc-cassette .key.down { top: 46%; filter: brightness(.92); }

/* the lid window and the tape inside */
.sc-cassette .lid { position: absolute; left: 5.5%; right: 5.5%; top: 6%; height: 75%; border-radius: calc(var(--pw) * .028);
  background: #101014; box-shadow: inset 0 0 0 calc(var(--pw) * .006) rgba(0,0,0,.55), inset 0 calc(var(--pw) * .01) calc(var(--pw) * .03) rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.5);
  overflow: hidden; transform-origin: 50% 0; }
.sc-cassette .glass { position: absolute; inset: 0; pointer-events: none; z-index: 6; border-radius: inherit;
  background: linear-gradient(118deg, transparent 18%, rgba(255,255,255,.16) 24%, transparent 31%, transparent 62%, rgba(255,255,255,.08) 66%, transparent 70%); }
.sc-cassette .tape { position: absolute; left: 4%; right: 4%; top: 6%; bottom: 6%; border-radius: calc(var(--pw) * .016);
  background: linear-gradient(170deg, rgba(70,72,80,.95), rgba(32,33,38,.98)); box-shadow: 0 6px 14px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.18);
  }
.sc-cassette .screw { position: absolute; width: 2.4%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #d8d8d8, #6a6a6a); }
.sc-cassette .label { position: absolute; left: 5%; right: 5%; top: 5%; height: 66%; border-radius: calc(var(--pw) * .008); overflow: hidden;
  background: var(--paper); box-shadow: inset 0 0 24px rgba(120,90,40,.16); }
.sc-cassette .label::before { content: ''; position: absolute; inset: 0; opacity: .5; pointer-events: none;
  background: repeating-linear-gradient(transparent 0 calc(var(--ruled) - 1px), rgba(40,70,140,.22) calc(var(--ruled) - 1px) var(--ruled)); background-position: 0 var(--rtop); }
.sc-cassette .stripe { position: absolute; left: 0; right: 0; top: 0; height: 11%; background: var(--stripe); }
.sc-cassette .bands { position: absolute; left: 0; right: 0; bottom: 9%; height: 14%; background: linear-gradient(var(--stripe) 0 30%, transparent 30% 50%, var(--band) 50% 80%, transparent 80%); }
.sc-cassette .sideL { position: absolute; left: 2.6%; top: 15%; font: 400 calc(var(--pw) * .058) / 1 'Archivo Black', sans-serif; color: #17171c; }
.sc-cassette .tmeta { position: absolute; right: 3%; top: 2.6%; font: 600 calc(var(--pw) * .0135) / 1 'Inter Tight', sans-serif; letter-spacing: .22em; color: rgba(255,255,255,.95); text-transform: uppercase; white-space: nowrap; max-width: 78%; overflow: hidden; text-overflow: ellipsis; }
.sc-cassette .nr { position: absolute; left: 3%; bottom: 1.5%; font: 600 calc(var(--pw) * .012) / 1 'Inter Tight', sans-serif; letter-spacing: .2em; color: rgba(23,23,28,.55); }
.sc-cassette .area { position: absolute; left: 13%; right: 3%; top: 13%; height: 34%; }
.sc-cassette .ink { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; text-align: left; color: var(--ink);
  font-family: var(--hand); font-weight: var(--hw); font-size: var(--fs, 40px); line-height: var(--lh, 1.1); transform: rotate(var(--rot, -1deg)); justify-content: var(--jy, center); }
.sc-cassette .pen { position: absolute; left: 0; top: 0; width: 4%; height: 30%; pointer-events: none; z-index: 3; }
.sc-cassette .pen::before { content: ''; position: absolute; left: 0; bottom: 0; width: 34%; height: 100%; border-radius: 40% 40% 0 0;
  background: linear-gradient(90deg, #111, #4a4a52, #111); transform: rotate(28deg); transform-origin: bottom left; box-shadow: 4px 6px 6px rgba(0,0,0,.25); }

/* masking tape and stickers stuck over the label */
.sc-cassette .mtape { position: absolute; z-index: 4; padding: .3em .6em; background: rgba(238,226,190,.94); color: var(--ink);
  box-shadow: 0 2px 4px rgba(0,0,0,.25); clip-path: polygon(1% 6%, 4% 0, 9% 5%, 15% 0, 22% 4%, 30% 0, 40% 5%, 52% 0, 63% 4%, 75% 0, 86% 5%, 95% 0, 99% 6%, 100% 50%, 99% 94%, 94% 100%, 85% 95%, 72% 100%, 60% 96%, 47% 100%, 35% 95%, 22% 100%, 10% 95%, 3% 100%, 0 92%, 1% 50%);
  font-family: var(--hand); font-weight: var(--hw); font-size: var(--fs); line-height: var(--lh); }
.sc-cassette .sticker { position: absolute; z-index: 4; display: grid; place-items: center; text-align: center; padding: 6%; color: #fff; border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--stripe) 70%, #fff), var(--stripe)); box-shadow: 0 3px 6px rgba(0,0,0,.35), inset 0 0 0 3px rgba(255,255,255,.35);
  font-family: var(--hand); font-weight: var(--hw); font-size: var(--fs); line-height: var(--lh); }

.sc-cassette .window { position: absolute; left: 22%; width: 56%; top: 47%; height: 19%; border-radius: 999px; z-index: 2;
  background: rgba(12,8,6,.9); box-shadow: inset 0 0 0 2px rgba(0,0,0,.7), inset 0 5px 12px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.2); overflow: hidden; }
.sc-cassette .window::after { content: ''; position: absolute; inset: 0; background: linear-gradient(170deg, rgba(255,255,255,.16), transparent 45%); }
.sc-cassette .reel { position: absolute; top: 50%; aspect-ratio: 1; border-radius: 50%; translate: -50% -50%;
  background: radial-gradient(circle at 40% 35%, rgba(255,215,170,.22), transparent 55%), repeating-radial-gradient(circle, #7a4622 0 1px, #5e3216 1px 2.4px); box-shadow: 0 0 0 1px #2a160a; }
.sc-cassette .hub { position: absolute; top: 50%; width: 16%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%;
  background: radial-gradient(circle, #1a1a1a 0 34%, #f2f2f2 35%); box-shadow: 0 0 0 2px #bdbdbd; }
.sc-cassette .hub i { position: absolute; left: 44%; top: 30%; width: 12%; height: 18%; background: #f2f2f2; transform-origin: 50% 110%; }
.sc-cassette .run { position: absolute; left: 0; right: 0; bottom: 7%; height: 6%; background: #3a1f0c; }
.sc-cassette .base { position: absolute; left: 20%; right: 20%; bottom: 0; height: 17%; clip-path: polygon(6% 0, 94% 0, 100% 100%, 0 100%); background: linear-gradient(#34353b, #202126); }
.sc-cassette .base i { position: absolute; bottom: 26%; width: 5%; aspect-ratio: 1; border-radius: 50%; background: #050505; }

/* headphones and cable */
.sc-cassette .cable { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.sc-cassette .phones { position: absolute; width: calc(var(--pw) * .42); aspect-ratio: 1.3; pointer-events: none; overflow: visible; filter: drop-shadow(0 14px 16px rgba(0,0,0,.45)); }
.sc-cassette .slack { position: absolute; left: 30%; width: 40%; top: 92%; height: 30%; overflow: visible; z-index: 1; opacity: 0; transition: opacity .3s; }
.sc-cassette.paused .slack { opacity: 1; }
.sc-cassette .doodle { position: absolute; z-index: 3; width: var(--d); height: var(--d); color: var(--stripe); pointer-events: none; }
.sc-cassette .doodle path { fill: none; stroke: currentColor; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; }
.sc-cassette .ffnote { position: absolute; right: 5%; top: 20%; font: 400 calc(var(--pw) * .04) 'Permanent Marker'; color: var(--stripe); z-index: 3; }
.sc-cassette .jcard { position: absolute; left: 7%; right: 7%; top: 61%; height: 29%; display: none; border-radius: 3px; rotate: 2deg;
  background: linear-gradient(90deg, var(--stripe) 0 9%, rgba(0,0,0,.18) 9% calc(9% + 1px), transparent calc(9% + 1px)), repeating-linear-gradient(transparent 0 calc(var(--jr) - 1px), rgba(40,70,140,.22) calc(var(--jr) - 1px) var(--jr)) 0 var(--jt) / 100% 100% no-repeat, var(--paper, #f4ecd8);
  box-shadow: 0 18px 30px rgba(0,0,0,.45), 0 2px 4px rgba(0,0,0,.3); }
.sc-cassette.tall .jcard { display: block; }
.sc-cassette.tall .phones { display: none; }
.sc-cassette .jcard .spine { position: absolute; left: 0; top: 0; bottom: 0; width: 9%; display: grid; place-items: center; }
.sc-cassette .jcard .spine span { writing-mode: vertical-rl; rotate: 180deg; font: 600 11px/1 'Inter Tight', sans-serif; letter-spacing: .24em; text-transform: uppercase; color: #fff; white-space: nowrap; overflow: hidden; max-height: 92%; }
.sc-cassette .jcard .head { position: absolute; left: 13%; top: 6%; font: 400 13px/1 'Archivo Black', sans-serif; letter-spacing: .04em; color: #17171c; }
.sc-cassette .jcard .jarea { position: absolute; left: 13%; right: 5%; top: 18%; bottom: 6%; }
.sc-cassette .jcard .pen { height: 20%; }
@media (prefers-reduced-motion: reduce) { .sc-cassette .tilt { transition: none; } }
`);

const PLAY = 'M6 4l14 8-14 8z', STOP = 'M5 5h14v14H5z', FF = 'M3 5l9 7-9 7zM12 5l9 7-9 7z', REW = 'M21 5l-9 7 9 7zM12 5l-9 7 9 7z';
const DOODLES = [
  'M50 12 L61 38 L90 40 L67 58 L75 88 L50 71 L25 88 L33 58 L10 40 L39 38 Z', // star
  'M50 85 C 10 55, 12 20, 35 20 C 45 20, 50 30, 50 36 C 50 30, 55 20, 65 20 C 88 20, 90 55, 50 85 Z', // heart
  'M35 75 L35 20 L80 12 L80 65 M35 75 a10 8 0 1 1 -1 0 M80 65 a10 8 0 1 1 -1 0', // note
  'M15 50 Q 30 20, 45 50 T 75 50 T 95 50', // squiggle
  'M20 30 L45 30 M30 15 L32 45 M60 60 L85 85 M85 60 L60 85', // sparks
];

export default function cassette(root, ctx) {
  root.classList.add('sc-cassette');
  useFonts('Gochi+Hand', 'Kalam:wght@700', 'Nanum+Pen+Script');
  el('div', 'bed', root);
  const rig = el('div', 'rig', root);
  const tilt = el('div', 'tilt', rig);
  // foam headphones: a thin sprung steel band, two little housings, orange foam
  const phones = svg('svg', { class: 'phones', viewBox: '0 0 260 200' }, rig);
  phones.innerHTML = `
    <defs>
      <radialGradient id="cs-foam" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffb866"/><stop offset=".55" stop-color="#f27d1f"/><stop offset="1" stop-color="#a94306"/></radialGradient>
      <pattern id="cs-pore" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".9" fill="rgba(90,30,0,.35)"/></pattern>
      <linearGradient id="cs-steel" x1="0" x2="1"><stop offset="0" stop-color="#6b6e76"/><stop offset=".5" stop-color="#e3e5ea"/><stop offset="1" stop-color="#5d6068"/></linearGradient>
    </defs>
    <path d="M52 120 C 40 20, 220 20, 208 120" fill="none" stroke="#2a2b30" stroke-width="9" stroke-linecap="round"/>
    <path d="M52 120 C 40 20, 220 20, 208 120" fill="none" stroke="url(#cs-steel)" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="40" y="96" width="24" height="30" rx="6" fill="#222327"/><rect x="196" y="96" width="24" height="30" rx="6" fill="#222327"/>
    <g><circle cx="52" cy="146" r="44" fill="url(#cs-foam)"/><circle cx="52" cy="146" r="44" fill="url(#cs-pore)"/><circle cx="52" cy="146" r="14" fill="rgba(120,40,0,.25)"/></g>
    <g><circle cx="208" cy="146" r="44" fill="url(#cs-foam)"/><circle cx="208" cy="146" r="44" fill="url(#cs-pore)"/><circle cx="208" cy="146" r="14" fill="rgba(120,40,0,.25)"/></g>`;
  const cable = svg('svg', { class: 'cable', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, rig);
  const cord = svg('path', { fill: 'none', stroke: '#1b1b20', 'stroke-width': 0.7, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke' }, cable);
  cord.style.strokeWidth = '3px';

  const body = el('div', 'body', tilt);
  const keys = el('div', 'keys', body);
  const key = {};
  [['rew', REW], ['play', PLAY], ['ff', FF], ['stop', STOP]].forEach(([k, d]) => {
    const b = el('div', 'key ' + k, keys);
    svg('path', { d }, svg('svg', { viewBox: '0 0 24 24' }, b));
    key[k] = b;
  });
  el('div', 'grip', body);
  const wheel = el('div', 'wheel', body);
  el('div', 'led', body);
  const trim = el('div', 'trim', body);
  trim.innerHTML = '<b>Stereo&nbsp;Walk</b><span>Auto&nbsp;Reverse <i>●</i> Metal</span>';

  const lid = el('div', 'lid', body);
  const tape = el('div', 'tape', lid);
  el('div', 'glass', lid);
  [[1.5, 3], [96, 3], [1.5, 91], [96, 91], [48.8, 86]].forEach(([x, y]) => Object.assign(el('div', 'screw', tape).style, { left: x + '%', top: y + '%' }));
  const label = el('div', 'label', tape);
  el('div', 'stripe', label);
  el('div', 'bands', label);
  const sideL = el('div', 'sideL', label, 'A');
  const meta = el('div', 'tmeta', label);
  el('div', 'nr', label, 'C-90 · TYPE II');
  const area = el('div', 'area', label);
  const pen = el('div', 'pen', label);
  const win = el('div', 'window', tape);
  const reelL = el('div', 'reel', win), reelR = el('div', 'reel', win);
  reelL.style.left = '22%'; reelR.style.left = '78%';
  const hubs = [22, 78].map((x) => {
    const h = el('div', 'hub', win);
    h.style.left = x + '%';
    for (let i = 0; i < 6; i++) el('i', null, h).style.transform = `rotate(${i * 60}deg) translateY(-160%)`;
    return h;
  });
  el('div', 'run', win);
  const base = el('div', 'base', tape);
  [12, 30, 65, 83].forEach((x) => (el('i', null, base).style.left = x + '%'));
  const slack = svg('svg', { class: 'slack', viewBox: '0 0 100 60', preserveAspectRatio: 'none' }, tape);
  const slackPath = svg('path', { d: 'M10 0 C 30 0, 70 0, 90 0', stroke: '#3a1f0c', 'stroke-width': 2.2, fill: 'none' }, slack);

  const card = el('div', 'jcard', root);
  const spine = el('span', null, el('div', 'spine', card));
  const head = el('div', 'head', card, 'SIDE A');
  const jarea = el('div', 'jarea', card);
  const jpen = el('div', 'pen', card);

  const seq = sequencer();
  let angle = 0, speed = 1, playing = false, current = null, songP = 0, kick = 0, side = 'A', flipping = null, lastChorus = false, labelIx = 0, tall = false;
  const anims = new Set();
  const track = (a) => { anims.add(a); a.finished.then(() => anims.delete(a), () => anims.delete(a)); if (!playing) a.pause(); return a; };
  const A = (e, f, o) => track(anim(e, f, o));

  function dress(i) {
    const L = LABELS[i % LABELS.length];
    label.style.setProperty('--paper', L.paper);
    label.style.setProperty('--stripe', L.stripe);
    label.style.setProperty('--band', L.band);
    root.style.setProperty('--stripe', L.stripe);
    card.style.setProperty('--paper', L.paper);
  }
  dress(0);

  function size() {
    const W = root.clientWidth, H = root.clientHeight;
    tall = W < H * 0.9;
    root.classList.toggle('tall', tall);
    // on a phone the player sits up top and the words go on the J-card from the case
    const pw = tall ? Math.min(W * 1.05, H * 0.4 * 1.42) : Math.min(W * 0.72, H * 0.68 * 1.42);
    root.style.setProperty('--pw', Math.round(pw) + 'px');
    rig.style.top = tall ? '29%' : '52%';
    rig.style.left = tall ? '50%' : '47%';
    const jh = card.clientHeight;
    card.style.setProperty('--jr', Math.round(jh * 0.16) + 'px');
    card.style.setProperty('--jt', Math.round(jh * 0.2) + 'px');
    tilt.style.setProperty('--rz', tall ? '-6deg' : '-3deg');
    // headphones lie off to one side, the cord running from the jack
    Object.assign(phones.style, tall ? { left: '58%', top: '-38%', rotate: '160deg' } : { left: '96%', top: '-22%', rotate: '28deg' });
    cord.setAttribute('d', tall ? 'M84 -1 C 88 -20, 96 -30, 86 -40' : 'M84 -1 C 88 -18, 100 -16, 106 -8 S 112 4, 114 6');
    const rh = label.clientHeight;
    label.style.setProperty('--ruled', Math.round(rh * 0.115) + 'px');
    label.style.setProperty('--rtop', Math.round(rh * 0.13) + 'px');
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);

  function clearCurrent() {
    const c = current;
    current = null;
    if (!c) return;
    const style = c.classList.contains('mtape') || c.classList.contains('sticker') ? 'peel' : pick(['cross', 'smudge', 'cross']);
    if (style === 'cross') {
      const sv = svg('svg', { viewBox: '0 0 100 30', preserveAspectRatio: 'none', style: 'position:absolute;inset:0;width:100%;height:100%' }, c);
      const d = Array.from({ length: 7 }, (_, i) => `${i ? 'L' : 'M'} ${5 + i * 15} ${i % 2 ? 22 : 8}`).join(' ');
      const p = svg('path', { d, stroke: getComputedStyle(c).color, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round', 'stroke-dasharray': 200, 'stroke-dashoffset': 200 }, sv);
      A(p, [{ strokeDashoffset: 200 }, { strokeDashoffset: 0 }], 320);
      setTimeout(() => out(c, [{ opacity: 1 }, { opacity: 0 }], 260), 380);
    } else if (style === 'peel') {
      c.style.transformOrigin = '100% 0';
      out(c, [{ transform: c.style.transform }, { transform: c.style.transform + ' rotate(-14deg) translate(6%, -14%)', offset: 0.3 }, { transform: c.style.transform + ' rotate(-40deg) translate(30%, 90%)', opacity: 0 }], { duration: 650, easing: 'ease-in' });
    } else {
      out(c, [{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(6px)', transform: 'translateX(10%) scaleX(1.25)', opacity: 0 }], 420);
    }
  }

  // tape flips to the other side: lid pops, cassette lifts, turns over, drops in
  function flip() {
    if (flipping || matchMedia('(prefers-reduced-motion: reduce)').matches) { side = side === 'A' ? 'B' : 'A'; sideL.textContent = side; dress(side === 'A' ? 0 : 1 + (labelIx++ % 2)); return; }
    const opts = { duration: 1100, easing: 'cubic-bezier(.5,0,.3,1)' };
    A(lid, [{ transform: 'none' }, { transform: 'rotateX(-24deg)', offset: 0.25 }, { transform: 'rotateX(-24deg)', offset: 0.75 }, { transform: 'none' }], opts);
    flipping = A(tape, [
      { transform: 'none' },
      { transform: 'translateY(-6%) scale(1.04)', offset: 0.25 },
      { transform: 'translateY(-6%) scale(1.04) rotateY(90deg)', offset: 0.45 },
      { transform: 'translateY(-6%) scale(1.04) rotateY(0deg)', offset: 0.65 },
      { transform: 'none', offset: 0.85 }, { transform: 'translateY(1%)', offset: 0.92 }, { transform: 'none' },
    ], opts);
    setTimeout(() => { side = side === 'A' ? 'B' : 'A'; sideL.textContent = side; dress(side === 'A' ? 0 : 1 + (labelIx++ % 2)); area.textContent = ''; current = null; }, 500);
    flipping.finished.then(() => { flipping = null; }, () => { flipping = null; });
  }

  function press(k, ms = 160) {
    key[k].classList.add('down');
    if (k !== 'play') setTimeout(() => key[k].classList.remove('down'), ms);
  }

  async function onLine(line) {
    const alive = seq.next();
    clearCurrent();
    root.querySelectorAll('.ffnote').forEach((f) => f.remove());
    key.ff.classList.remove('down');
    if (line.isGap) {
      speed = 5;
      key.ff.classList.add('down');
      const ff = el('div', 'ffnote', label, '>> FF');
      A(ff, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, iterations: 12, direction: 'alternate' });
      return;
    }
    speed = 1;
    const chorus = !!line.isChorus;
    if (chorus !== lastChorus && line.prevLine) { lastChorus = chorus; flip(); await new Promise((r) => setTimeout(r, 650)); if (!alive()) return; }
    lastChorus = chorus;
    // the camera drifts to a new angle on the player each line
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tilt.style.setProperty('--rz', (tall ? rand(-8, -2) : rand(-6, 2)).toFixed(1) + 'deg');
      rig.style.transition = 'scale 1.6s cubic-bezier(.22,1,.36,1), translate 1.6s cubic-bezier(.22,1,.36,1)';
      rig.style.scale = (chorus ? rand(1.04, 1.1) : rand(0.95, 1.03)).toFixed(3);
      rig.style.translate = `calc(-50% + ${rand(-3, 3).toFixed(1)}%) calc(-50% + ${rand(-2, 2).toFixed(1)}%)`;
    }
    const hand = chorus ? HANDS[0] : pick(HANDS);
    await fontReady(hand.fam, hand.w);
    if (!alive()) return;
    const ink = chorus ? '#c4262b' : pick(INKS);
    const rot = rand(-2.5, 1.5).toFixed(1) + 'deg';
    // where on the tape this line goes
    const spot = tall ? 'card' : chorus || line.words.length > 9 ? 'label' : pick(['label', 'label', 'strip', 'sticker']);
    const lw = label.clientWidth, lh = label.clientHeight;
    const set = (e, fs) => { e.style.setProperty('--hand', hand.fam); e.style.setProperty('--hw', hand.w); e.style.setProperty('--lh', hand.lh); e.style.setProperty('--ink', ink); e.style.setProperty('--fs', fs + 'px'); };
    if (spot === 'card') {
      head.textContent = 'SIDE ' + side;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: jarea.clientWidth * 0.95, maxHeight: jarea.clientHeight * 0.92, maxSize: jarea.clientHeight * 0.36 * (hand.big || 1) * (hand.small || 1), lineHeight: hand.lh });
      jarea.textContent = '';
      set(jarea, fs);
      jarea.style.setProperty('--rot', rot);
      const w = write(jarea, line.text, { cls: 'ink', duration: clamp(line.duration * 0.42, 450, 2200), maxWidth: jarea.clientWidth * 0.97, pen: jpen, alive });
      current = w.el;
      jpen.style.opacity = 1;
      w.done.then(() => { if (alive()) jpen.style.opacity = 0; });
    } else if (spot === 'label') {
      const big = hand.big || 1, small = hand.small || 1;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: area.clientWidth * 0.95, maxHeight: area.clientHeight * 0.95, maxSize: area.clientHeight * 0.52 * big * small, lineHeight: hand.lh });
      set(area, fs);
      area.style.setProperty('--rot', rot);
      area.style.setProperty('--jy', pick(['flex-start', 'center', 'center', 'flex-end']));
      if (chance(0.3)) {
        // sometimes it's already there, coming up through the paper like a felt tip soaking in
        const ink = el('div', 'ink', area);
        line.text.split(/\s+/).forEach((w, i) => { const sp = el('span', null, ink, (i ? ' ' : '') + w); anim(sp, [{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 500, delay: i * 90, fill: 'backwards' }); });
        ink.style.display = 'block'; ink.style.paddingTop = '2%';
        current = ink;
      } else {
        const w = write(area, line.text, { cls: 'ink', duration: clamp(line.duration * 0.42, 450, 2200), maxWidth: area.clientWidth * 0.97, pen, alive });
        current = w.el;
        pen.style.opacity = 1;
        w.done.then(() => { if (alive()) pen.style.opacity = 0; });
      }
    } else if (spot === 'strip') {
      const maxW = lw * 0.62;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: maxW, maxHeight: lh * 0.36, maxSize: lh * 0.2, lineHeight: hand.lh });
      const s = el('div', 'mtape', label, line.text);
      set(s, fs);
      s.style.maxWidth = maxW + 'px';
      const r = rand(-9, 9);
      Object.assign(s.style, { left: rand(14, 34) + '%', top: rand(12, 24) + '%', transform: `rotate(${r}deg)` });
      A(s, [{ opacity: 0, transform: `rotate(${r}deg) translateY(-30%) scale(1.15)` }, { opacity: 1, transform: `rotate(${r}deg)` }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' });
      current = s;
    } else {
      const d = lh * 0.62;
      const { size: fs } = fitRows(line.text, { family: hand.fam, weight: hand.w, maxWidth: d * 0.72, maxHeight: d * 0.6, maxSize: d * 0.3, lineHeight: hand.lh });
      const s = el('div', 'sticker', label, line.text);
      set(s, fs);
      s.style.color = '#fff';
      s.style.width = s.style.height = d + 'px';
      const r = rand(-18, 18);
      Object.assign(s.style, { left: rand(55, 72) + '%', top: rand(6, 16) + '%', transform: `rotate(${r}deg)` });
      A(s, [{ opacity: 0, transform: `rotate(${r - 30}deg) scale(.3)` }, { opacity: 1, transform: `rotate(${r}deg)` }], { duration: 420, easing: 'cubic-bezier(.2,1.5,.4,1)' });
      current = s;
    }
    if (chorus && chance(0.6)) {
      for (let i = 0; i < 2; i++) {
        const sv = svg('svg', { class: 'doodle', viewBox: '0 0 100 100' }, label);
        const p = svg('path', { d: pick(DOODLES), pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, sv);
        sv.style.setProperty('--d', lh * rand(0.1, 0.16) + 'px');
        Object.assign(sv.style, { left: rand(70, 92) + '%', top: rand(48, 62) + '%', rotate: rand(-25, 25) + 'deg' });
        A(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 500, delay: 400 + i * 250, fill: 'both' });
        setTimeout(() => out(sv, [{ opacity: 1 }, { opacity: 0 }], 400), Math.max(1500, line.duration));
      }
    }
  }

  return {
    meta: 'light',
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.55; },
    onTrack(t) { meta.textContent = `${t.name} · ${t.artists}`; spine.textContent = `${t.artists} · ${t.name}`; area.textContent = ''; current = null; label.querySelectorAll('.mtape,.sticker').forEach((e) => e.remove()); },
    onLine,
    onWord() {},
    onReset() { area.textContent = ''; current = null; label.querySelectorAll('.mtape,.sticker,.doodle').forEach((e) => e.remove()); },
    onPause(p) {
      playing = !p;
      root.classList.toggle('paused', p);
      root.classList.toggle('playing', !p);
      key.play.classList.toggle('down', !p);
      if (p) press('stop');
      for (const a of anims) p ? a.pause() : a.play();
      anim(slackPath, [{ d: slackPath.getAttribute('d') }, { d: p ? 'path("M10 0 C 20 70, 80 70, 90 0")' : 'path("M10 0 C 30 0, 70 0, 90 0")' }], { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      slackPath.setAttribute('d', p ? 'M10 0 C 20 70, 80 70, 90 0' : 'M10 0 C 30 0, 70 0, 90 0');
    },
    onTick({ dt, pos, beat }) {
      songP = ctx.track ? clamp(pos / ctx.track.durationMs, 0, 1) : 0;
      const rL = 34 + 56 * (1 - songP), rR = 34 + 56 * songP;
      reelL.style.height = rL + '%'; reelR.style.height = rR + '%';
      kick *= Math.pow(0.02, dt);
      if (playing) angle += dt * 200 * speed * (1 + kick * 0.9);
      hubs[0].style.transform = `rotate(${-angle * (60 / rL)}deg)`;
      hubs[1].style.transform = `rotate(${-angle * (60 / rR)}deg)`;
      wheel.style.setProperty('--vol', ((beat?.level || 0) * 10).toFixed(1) + 'px');
      if (playing && !flipping) body.style.translate = `0 ${(-kick * 0.35).toFixed(2)}%`;
    },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
