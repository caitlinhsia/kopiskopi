// The demo: kopiskopi's own songs, played on a silent clock so the app can be
// tried without a Spotify account. Their words, timing and covers are all made
// here, so the demo needs nothing from outside. (A playlist entry without
// `original` would be looked up instead: its cover from Apple's public iTunes
// search, its synced words from LRCLIB.)
import { findLyrics } from './lyrics.js';

export const PLAYLIST = [
  { name: 'One More Round', artists: 'kopiskopi', album: 'Kopi Hours', original: 'round' },
  { name: 'Kopi Peng', artists: 'kopiskopi', album: 'Kopi Hours', original: 'peng' },
  { name: 'Kaya Toast', artists: 'kopiskopi', album: 'Kopi Hours', original: 'kaya' },
  { name: 'Kopi O Kosong', artists: 'kopiskopi', album: 'Kopi Hours', original: 'kosong' },
  { name: 'Uncle, One Kopi', artists: 'kopiskopi', album: 'Kopi Hours', original: 'uncle' },
  { name: 'Kopi Siew Dai', artists: 'kopiskopi', album: 'Kopi Hours', original: 'siewdai' },
  { name: 'Kopi Gao', artists: 'kopiskopi', album: 'Kopi Hours', original: 'gao' },
];

// Each original: a tempo, then its lines in order. A number is a pause of that many beats;
// a line can end with |n to hold it n beats (the default is 4, one bar).
const ORIGINALS = {
  round: { bpm: 96, lines: [
    4,
    'Steam is rising from the cup', 'Morning light is coming up',
    'Condensed milk and coffee black', 'Stir it slow, no turning back',
    'Kopi, kopi, one more round', 'Best seat\'s in the corner, sit down',
    'Uncle\'s humming, radio low', 'Nowhere else we need to go|6', 2,
    'Toast with kaya, butter thick', 'Soft-boiled eggs, a pepper flick',
    'Newspapers fold, the fans go round', 'Coffee shop\'s the best in town',
    'Kopi, kopi, one more round', 'Best seat\'s in the corner, sit down',
    'Kopi, kopi, don\'t you go', 'Stay a little, take it slow|6', 4,
    'Kopi siew dai, kopi gao', 'Say it like you mean it now',
    'Kopi, kopi, kopi, kopi', 'Pour it high and pour it slowly|6', 2,
    'Kopi, kopi, one more round', 'Best seat\'s in the corner, sit down',
    'Kopi, kopi, don\'t you go', 'Stay a little, take it slow|8', 4,
  ] },
  peng: { bpm: 104, lines: [
    4,
    'Afternoon and the sun won\'t quit', 'Plastic bag with a straw in it',
    'Kopi peng, the ice is clinking', 'You still haven\'t texted, what you thinking',
    'Condensation running down my hand', 'Phone face up like we had a plan|6', 2,
    'Kopi peng, kopi peng, cold and sweet', 'Saving you the stool across from me',
    'Kopi peng, kopi peng, ice melting slow', 'Read at two and I still don\'t know|6', 4,
    'Three little dots and then they\'re gone', 'Uncle asks if I want another one',
    'Kopi peng, I\'ll take it to go', 'If you\'re not coming, just let me know',
    'Condensation running down my hand', 'Phone face up like we had a plan|6', 2,
    'Kopi peng, kopi peng, cold and sweet', 'Saving you the stool across from me',
    'Kopi peng, kopi peng, ice melting slow', 'Read at two and I still don\'t know|6', 2,
    'Kopi, kopi, kopi, kopi', 'Kopi, kopi, come and find me|6', 2,
    'Kopi peng, kopi peng, cold and sweet', 'Saving you the stool across from me',
    'Kopi peng, kopi peng, ice melting slow', 'Read at two and I still don\'t know|8', 4,
  ] },
  kaya: { bpm: 110, lines: [
    4,
    'Two slices, butter cold and thick', 'Green kaya, spread it on quick',
    'You steal the corner piece from me', 'I let you, \'cause it\'s you, you see',
    'Soft-boiled eggs, a dash of soy', 'Every morning\'s mine to enjoy|6', 2,
    'You\'re my kaya toast, my favourite thing', 'Sweet in the middle, warm in the morning',
    'You\'re my kaya toast, with kopi on the side', 'Stay for breakfast, stay all my life|6', 4,
    'Rain outside the shophouse door', 'We order one more, then one more',
    'Your hand is sticky, so is mine', 'I don\'t mind, I don\'t mind',
    'Soft-boiled eggs, a dash of soy', 'Every morning\'s mine to enjoy|6', 2,
    'You\'re my kaya toast, my favourite thing', 'Sweet in the middle, warm in the morning',
    'You\'re my kaya toast, with kopi on the side', 'Stay for breakfast, stay all my life|6', 2,
    'Butter, kaya, kopi, you', 'That\'s my whole menu|6', 2,
    'You\'re my kaya toast, my favourite thing', 'Sweet in the middle, warm in the morning',
    'You\'re my kaya toast, with kopi on the side', 'Stay for breakfast, stay all my life|8', 4,
  ] },
  uncle: { bpm: 120, lines: [
    4,
    'Wake up, wake up, the shutters are rolling', 'Hawker centre, everybody\'s going',
    'The queue is long but the line is moving', 'Uncle\'s pouring, everybody grooving',
    'Pull it high, pull it low', 'Froth on top, and here we go|6', 2,
    'Uncle, one kopi! One kopi!', 'Uncle, one kopi! One kopi!',
    'Hot or cold, I don\'t mind', 'Uncle, one kopi, take your time|6', 4,
    'Auntie at the toast stall waving hello', 'Radio playing songs from long ago',
    'Pigeons on the table, fans on high', 'Morning in the city and the sun in my eyes',
    'Pull it high, pull it low', 'Froth on top, and here we go|6', 2,
    'Uncle, one kopi! One kopi!', 'Uncle, one kopi! One kopi!',
    'Hot or cold, I don\'t mind', 'Uncle, one kopi, take your time|6', 2,
    'Kopi, kopi, dance with me', 'Kopi, kopi, one, two, three|6', 2,
    'Uncle, one kopi! One kopi!', 'Uncle, one kopi! One kopi!',
    'Hot or cold, I don\'t mind', 'Uncle, one kopi, take your time|8', 4,
  ] },
  siewdai: { bpm: 88, lines: [
    4,
    'I used to take it sweet like you', 'Three spoons of milk, the way you\'d do',
    'Now I order something new', 'Kopi siew dai, a little less of you',
    'Same stall, same uncle, same old chair', 'I still look up like you\'d be there|6', 2,
    'Kopi siew dai, a little less sweet', 'A little less you in the cup in front of me',
    'Kopi siew dai, I\'m getting by', 'Less sugar, less crying, less asking why|6', 4,
    'Your number\'s still saved as kopi date', 'I never deleted it, it\'s getting late',
    'I scroll past your name and let it be', 'Kopi siew dai, this one\'s just for me',
    'Same stall, same uncle, same old chair', 'I still look up like you\'d be there|6', 2,
    'Kopi siew dai, a little less sweet', 'A little less you in the cup in front of me',
    'Kopi siew dai, I\'m getting by', 'Less sugar, less crying, less asking why|6', 2,
    'Less sweet, less sweet', 'Learning how to like it bitter|6', 2,
    'Kopi siew dai, a little less sweet', 'A little less you in the cup in front of me',
    'Kopi siew dai, I\'m getting by', 'Less sugar, less crying, less asking why|8', 4,
  ] },
  gao: { bpm: 78, lines: [
    4,
    'Three a.m. and the screen\'s still glowing', 'Cursor blinking, nowhere going',
    'Kopi gao, I need it strong', 'Been staring at this page too long',
    'Dial-up dreams and a flickering light', 'I type your name and delete it twice|6', 2,
    'Kopi gao, keep me awake', 'Strong enough for my heart to take',
    'Kopi gao, eyes open wide', 'Thinking about you all through the night|6', 4,
    'Inbox empty, nothing new', 'The search bar asking what to do',
    'I type how do I stop missing you', 'Press enter, and nothing comes through',
    'Dial-up dreams and a flickering light', 'I type your name and delete it twice|6', 2,
    'Kopi gao, keep me awake', 'Strong enough for my heart to take',
    'Kopi gao, eyes open wide', 'Thinking about you all through the night|6', 2,
    'Refresh, refresh, refresh', 'Kopi, kopi, nothing left|6', 2,
    'Kopi gao, keep me awake', 'Strong enough for my heart to take',
    'Kopi gao, eyes open wide', 'Thinking about you all through the night|8', 4,
  ] },
  kosong: { bpm: 84, lines: [
    4,
    'Last train\'s gone, the shutters coming down', 'One kopitiam still open in this town',
    'Kopi O kosong, no sugar, no milk', 'Bitter like the things we never fixed',
    'The TV in the corner plays the news', 'Rain on the zinc roof, and I think of you|6', 2,
    'Kopi O kosong, black as the night', 'No sugar for me, I\'ll be alright',
    'Kopi O kosong, one more cup', 'Stay till the morning, till the sun comes up|6', 4,
    'Uncle wipes the table, stacks the chairs', 'The fan keeps turning like nobody cares',
    'A taxi light goes by, it isn\'t you', 'The headline scrolls, there\'s nothing new',
    'The TV in the corner plays the news', 'Rain on the zinc roof, and I think of you|6', 2,
    'Kopi O kosong, black as the night', 'No sugar for me, I\'ll be alright',
    'Kopi O kosong, one more cup', 'Stay till the morning, till the sun comes up|6', 2,
    'Kopi, kopi, kopi O', 'Kopi, kopi, let it go|6', 2,
    'Kopi O kosong, black as the night', 'No sugar for me, I\'ll be alright',
    'Kopi O kosong, one more cup', 'Stay till the morning, till the sun comes up|8', 4,
  ] },
};

function originalLyrics(key) {
  const { bpm, lines } = ORIGINALS[key];
  const beat = 60000 / bpm;
  let t = 0;
  const out = [];
  for (const item of lines) {
    if (typeof item === 'number') { out.push({ time: Math.round(t), text: '' }); t += item * beat; continue; }
    const [text, n] = item.split('|');
    out.push({ time: Math.round(t), text });
    t += (Number(n) || 4) * beat;
  }
  out.push({ time: Math.round(t), text: '' });
  return { kind: 'synced', lines: out, durationMs: Math.round(t + 2 * beat), bpm };
}

// The covers, drawn: night photographs more than graphics, the title set small like a real sleeve
const coverCache = new Map();
async function originalCover(song) {
  if (coverCache.has(song.original)) return coverCache.get(song.original);
  await Promise.all(['700 40px "Barlow Semi Condensed"', '400 20px "Michroma"'].map((f) => document.fonts?.load(f).catch(() => {})));
  const S = 600, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  let seed = [...song.original].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const glow = (x, y, r, col) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); };
  const cup = (x, y, r, fill) => {
    // a kopitiam cup from above: saucer, thick white rim, the coffee inside
    g.fillStyle = 'rgba(0,0,0,.35)'; g.filter = 'blur(14px)'; g.beginPath(); g.ellipse(x + 18, y + 22, r * 1.55, r * 1.5, 0, 0, 7); g.fill(); g.filter = 'none';
    const sau = g.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.2, x, y, r * 1.5); sau.addColorStop(0, '#fbfaf6'); sau.addColorStop(1, '#cfcac0');
    g.fillStyle = sau; g.beginPath(); g.arc(x, y, r * 1.5, 0, 7); g.fill();
    g.strokeStyle = 'rgba(40,90,60,.55)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * 1.38, 0, 7); g.stroke();
    g.fillStyle = '#f6f3ec'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.arc(x + 2, y + 3, r * 0.84, 0, 7); g.fill();
    const cf = g.createRadialGradient(x - r * 0.25, y - r * 0.3, 2, x, y, r * 0.82); cf.addColorStop(0, fill[0]); cf.addColorStop(1, fill[1]);
    g.fillStyle = cf; g.beginPath(); g.arc(x, y, r * 0.8, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.1, -0.6, 0, 7); g.fill();
  };
  if (song.original === 'round') {
    // morning: a marble kopitiam table in the sun, kopi with milk, the spoon beside it
    const tb = g.createLinearGradient(0, 0, S, S); tb.addColorStop(0, '#f4efe6'); tb.addColorStop(1, '#d9d1c3'); g.fillStyle = tb; g.fillRect(0, 0, S, S);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(120,110,100,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); let x = rnd() * S, y = rnd() * S; g.moveTo(x, y); for (let m = 0; m < 6; m++) { x += (rnd() - 0.3) * 120; y += (rnd() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
    glow(120, 60, 420, 'rgba(255,220,160,.35)');
    cup(300, 270, 112, ['#c8955e', '#8a5a2e']);
    g.save(); g.translate(470, 330); g.rotate(0.5); g.fillStyle = '#c9ccd1'; g.beginPath(); g.roundRect(-8, -110, 16, 150, 8); g.fill(); g.beginPath(); g.ellipse(0, -118, 20, 30, 0, 0, 7); g.fill(); g.restore();
    g.fillStyle = 'rgba(20,16,12,.18)'; g.fillRect(0, 470, S, 130);
  } else if (song.original === 'peng') {
    // a hot afternoon: iced kopi in a tied plastic bag, a red straw, beads of water
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, '#7fc4b0'); bg.addColorStop(1, '#3f8f86'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    glow(420, 120, 360, 'rgba(255,246,210,.45)');
    g.fillStyle = 'rgba(0,30,30,.25)'; g.filter = 'blur(16px)'; g.beginPath(); g.ellipse(330, 470, 150, 40, 0, 0, 7); g.fill(); g.filter = 'none';
    const bag = new Path2D('M 220 150 C 200 260 180 360 205 430 C 230 490 390 490 415 430 C 440 360 420 260 400 150 Z');
    const liq = g.createLinearGradient(0, 200, 0, 480); liq.addColorStop(0, '#b98552'); liq.addColorStop(1, '#6e4524');
    g.save(); g.clip(bag); g.fillStyle = liq; g.fillRect(150, 215, 320, 300);
    for (let k = 0; k < 16; k++) { g.fillStyle = `rgba(255,255,255,${0.12 + rnd() * 0.18})`; g.beginPath(); g.roundRect(210 + rnd() * 160, 230 + rnd() * 200, 34 + rnd() * 20, 30 + rnd() * 20, 8); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(230, 150, 26, 320); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.stroke(bag);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(230, 150); g.quadraticCurveTo(310, 110, 390, 150); g.lineTo(380, 165); g.quadraticCurveTo(310, 130, 240, 165); g.fill();
    g.strokeStyle = '#d8342f'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(330, 300); g.lineTo(380, 60); g.stroke();
    for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(215 + rnd() * 190, 180 + rnd() * 280, 1.5 + rnd() * 2.5, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(0,20,20,.22)'; g.fillRect(0, 470, S, 130);
  } else if (song.original === 'kaya') {
    // breakfast: kaya toast on a plate, butter slabs, a kopi at the edge, warm morning light
    const bg = g.createLinearGradient(0, 0, S, S); bg.addColorStop(0, '#f6d98c'); bg.addColorStop(1, '#e0a94e'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    glow(140, 90, 380, 'rgba(255,250,225,.5)');
    g.fillStyle = 'rgba(90,50,10,.25)'; g.filter = 'blur(16px)'; g.beginPath(); g.ellipse(280, 300, 205, 190, 0, 0, 7); g.fill(); g.filter = 'none';
    g.fillStyle = '#fbf8f1'; g.beginPath(); g.arc(270, 280, 195, 0, 7); g.fill();
    g.strokeStyle = 'rgba(40,90,60,.5)'; g.lineWidth = 4; g.beginPath(); g.arc(270, 280, 178, 0, 7); g.stroke();
    const toast = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = '#b8783a'; g.beginPath(); g.roundRect(-112, -46, 224, 92, 12); g.fill();
      g.fillStyle = '#e8b878'; g.beginPath(); g.roundRect(-104, -38, 208, 76, 8); g.fill();
      g.fillStyle = '#7f9a3c'; g.fillRect(-104, -6, 208, 12);
      g.fillStyle = '#f7e7a8'; g.beginPath(); g.roundRect(-70, -14, 46, 10, 3); g.fill(); g.beginPath(); g.roundRect(20, -14, 52, 10, 3); g.fill();
      g.restore(); };
    toast(250, 230, -0.12); toast(285, 335, 0.08);
    cup(490, 110, 62, ['#c8955e', '#8a5a2e']);
    g.fillStyle = 'rgba(60,30,0,.2)'; g.fillRect(0, 470, S, 130);
  } else if (song.original === 'uncle') {
    // the pull: kopi poured high from one mug to another, in the stall's red light
    const bg = g.createLinearGradient(0, 0, 0, S); bg.addColorStop(0, '#c2372b'); bg.addColorStop(1, '#6e1610'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    glow(300, 260, 300, 'rgba(255,200,120,.3)');
    const mug = (x, y, w, h) => { const m = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); m.addColorStop(0, '#7b8088'); m.addColorStop(0.35, '#eef0f2'); m.addColorStop(0.6, '#a9aeb5'); m.addColorStop(1, '#5d6168');
      g.fillStyle = m; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w * 0.42, y + h); g.lineTo(x - w * 0.42, y + h); g.closePath(); g.fill();
      g.fillStyle = '#4a4e55'; g.beginPath(); g.ellipse(x, y, w / 2, 9, 0, 0, 7); g.fill(); };
    mug(220, 80, 110, 120);
    const st = g.createLinearGradient(0, 120, 0, 380); st.addColorStop(0, '#9b6532'); st.addColorStop(1, '#c48a4f');
    g.strokeStyle = st; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(270, 110); g.bezierCurveTo(330, 160, 360, 260, 372, 360); g.stroke();
    g.strokeStyle = 'rgba(255,230,190,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(272, 112); g.bezierCurveTo(330, 162, 356, 262, 368, 360); g.stroke();
    mug(380, 360, 120, 110);
    g.fillStyle = '#e9d2b0'; g.beginPath(); g.ellipse(380, 360, 52, 7, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(30,5,0,.3)'; g.fillRect(0, 470, S, 130);
  } else if (song.original === 'siewdai') {
    // less sweet: a pale kopi on a pink table, an empty chair's shadow, one spoon of sugar left aside
    const bg = g.createLinearGradient(0, 0, S, S); bg.addColorStop(0, '#f4d6d6'); bg.addColorStop(1, '#d9a9ae'); g.fillStyle = bg; g.fillRect(0, 0, S, S);
    glow(420, 120, 340, 'rgba(255,245,240,.5)');
    g.fillStyle = 'rgba(80,30,40,.16)'; g.filter = 'blur(20px)'; g.beginPath(); g.roundRect(60, 60, 170, 230, 30); g.fill(); g.filter = 'none';
    cup(330, 270, 100, ['#dcb48a', '#a8784a']);
    g.save(); g.translate(150, 380); g.rotate(-0.35); g.fillStyle = '#d4d7dc'; g.beginPath(); g.roundRect(-6, -10, 12, 130, 6); g.fill(); g.beginPath(); g.ellipse(0, -22, 22, 30, 0, 0, 7); g.fill();
    g.fillStyle = '#fbfaf7'; for (let k = 0; k < 30; k++) { g.fillRect(-12 + rnd() * 24, -38 + rnd() * 30, 3, 3); } g.restore();
    g.fillStyle = 'rgba(70,20,30,.2)'; g.fillRect(0, 470, S, 130);
  } else if (song.original === 'gao') {
    // three a.m.: a kopi gao beside an old monitor's blue glow
    g.fillStyle = '#07090f'; g.fillRect(0, 0, S, S);
    glow(220, 230, 340, 'rgba(70,120,255,.3)');
    g.fillStyle = '#c9c2b0'; g.beginPath(); g.roundRect(60, 90, 320, 260, 18); g.fill();
    g.fillStyle = '#a69f8c'; g.fillRect(150, 350, 140, 40); g.fillRect(110, 385, 220, 16);
    const scr = g.createRadialGradient(220, 210, 10, 220, 215, 170); scr.addColorStop(0, '#9fc2ff'); scr.addColorStop(0.7, '#2c58c7'); scr.addColorStop(1, '#0f2463');
    g.fillStyle = scr; g.beginPath(); g.roundRect(88, 116, 264, 196, 14); g.fill();
    for (let y = 116; y < 312; y += 3) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(88, y, 264, 1.5); }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(112, 150, 130, 10); g.fillRect(112, 172, 90, 10); g.fillRect(206, 172, 6, 22);
    cup(470, 330, 72, ['#2a1a10', '#0d0704']);
  } else {
    // late night: the last kopitiam open, one black kopi under the tube light, rain beyond
    g.fillStyle = '#0c0d10'; g.fillRect(0, 0, S, S);
    glow(300, 40, 420, 'rgba(200,235,230,.22)');
    g.fillStyle = 'rgba(220,245,240,.9)'; g.filter = 'blur(3px)'; g.fillRect(150, 26, 300, 10); g.filter = 'none';
    g.fillStyle = '#1b1d20'; g.beginPath(); g.ellipse(300, 330, 330, 170, 0, 0, 7); g.fill();
    glow(300, 300, 250, 'rgba(180,210,205,.12)');
    cup(300, 300, 96, ['#2a1a10', '#0d0704']);
    g.filter = 'blur(1px)';
    for (let k = 0; k < 120; k++) { const x = rnd() * S, y = rnd() * 180; g.strokeStyle = `rgba(190,215,230,${0.08 + rnd() * 0.12})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 30 + rnd() * 30); g.stroke(); }
    g.filter = 'none';
  }
  // grain, and the sleeve's small type
  const img = g.getImageData(0, 0, S, S), d = img.data;
  for (let k = 0; k < d.length; k += 4) { const n = (rnd() - 0.5) * 18; d[k] += n; d[k + 1] += n; d[k + 2] += n; }
  g.putImageData(img, 0, 0);
  g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.92)';
  g.font = '700 34px "Barlow Semi Condensed", sans-serif'; g.fillText(song.name.toUpperCase(), 36, S - 58);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '400 13px "Michroma", sans-serif'; g.fillText('k o p i s k o p i', 38, S - 32);
  const url = c.toDataURL('image/jpeg', 0.88);
  coverCache.set(song.original, url);
  return url;
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
const loaded = new Map();

export async function coverFor(song) {
  if (song.original) return { artUrl: await originalCover(song), album: song.album };
  // the store search chokes on a '?' in the term ("oh yeah?"), so punctuation goes
  const q = new URLSearchParams({ term: `${song.artists} ${song.name}`.replace(/[?!#&]/g, ' '), entity: 'song', limit: '15' });
  const res = await fetch(`https://itunes.apple.com/search?${q}`, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const { results = [] } = await res.json();
  // the title without its "(feat. …)", by the artist, on the album the playlist names: a soundtrack or another
  // record by the same artist (Tyler's Grinch songs) never stands in for the song's own cover
  const bare = (t) => norm(t.replace(/\s*[([](feat|with|ft)\.?[^)\]]*[)\]]/gi, ''));
  const by = results.filter((r) => norm(r.artistName) === norm(song.artists));
  let mine = by.filter((r) => bare(r.trackName) === bare(song.name));
  // the title isn't listed (a single's own page): another song off the same album has the same cover
  if (!mine.length) mine = by.filter((r) => norm(r.collectionName) === norm(song.album));
  const hit = mine.find((r) => norm(r.collectionName) === norm(song.album)) || mine.find((r) => norm(r.collectionName).startsWith(norm(song.album))) || mine.find((r) => !/soundtrack|motion picture/i.test(r.collectionName)) || mine[0];
  return hit && { artUrl: hit.artworkUrl100.replace(/\/\d+x\d+bb\./, '/600x600bb.'), album: hit.collectionName, artistId: hit.artistId };
}

/**
 * Looks one playlist song up. Resolves to { track, lyrics } with lyrics in
 * findLyrics' shape, or null if the words couldn't be found. Rejects when the lyrics service can't be reached.
 */
export function loadSong(i) {
  const song = PLAYLIST[((i % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length];
  if (!loaded.has(song)) {
    loaded.set(song, (async () => {
      const id = `demo:${norm(song.artists)}:${norm(song.name)}`;
      const track = { id, name: song.name, artist: song.artists, artists: song.artists, album: song.album, durationMs: song.durationMs, artUrl: '' };
      if (song.original) {
        const lyrics = originalLyrics(song.original);
        Object.assign(track, { artUrl: await originalCover(song), durationMs: lyrics.durationMs, original: true });
        return { track, lyrics };
      }
      const [cover, found] = await Promise.all([coverFor(song).catch(() => null), findLyrics(track)]);
      const lyrics = found && song.from ? { ...found, lines: found.lines.filter((l) => l.time >= song.from) } : found;
      if (!lyrics || lyrics.kind !== 'synced' || !lyrics.lines.some((l) => l.text)) return null;
      // the playlist's own album name wins: the store search sometimes matches a different release
      if (cover) Object.assign(track, { artUrl: cover.artUrl, album: track.album || cover.album, itunesArtistId: cover.artistId });
      // the song ends a beat after its last line if the database's length runs short
      const last = lyrics.lines[lyrics.lines.length - 1].time;
      track.durationMs = Math.max(track.durationMs, last + 6000);
      return { track, lyrics };
    })());
  }
  const p = loaded.get(song);
  p.then((r) => { if (!r) loaded.delete(song); }, () => loaded.delete(song));
  return p;
}

// The stand-in song, for when the lookups can't be reached.

const LRC = `
[00:01.00]♪
[00:04.00]Steam is rising from the cup
[00:07.50]Morning light is coming up
[00:11.00]Condensed milk and coffee black
[00:14.50]Stir it slow, no turning back
[00:18.00]Kopi, kopi, one more round
[00:21.50]Best seat's in the corner, sit down
[00:25.00]Uncle's humming, radio low
[00:28.50]Nowhere else we need to go
[00:32.00]♪
[00:35.00]Toast with kaya, butter thick
[00:38.50]Soft-boiled eggs, a pepper flick
[00:42.00]Newspapers fold, the fans go round
[00:45.50]Coffee shop's the best in town
[00:49.00]Kopi, kopi, one more round
[00:52.50]Best seat's in the corner, sit down
[00:56.00]Kopi, kopi, don't you go
[00:59.50]Stay a little, take it slow
[01:04.00]♪
`;

/** Draws simple generated cover art and returns it as a data URL. */
function makeArt() {
  const c = document.createElement('canvas');
  c.width = c.height = 300;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 300, 300);
  grad.addColorStop(0, '#7a3e1d');
  grad.addColorStop(1, '#e0a458');
  g.fillStyle = grad;
  g.fillRect(0, 0, 300, 300);
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.beginPath();
  g.ellipse(150, 170, 70, 22, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(80, 110, 140, 60);
  g.beginPath();
  g.ellipse(150, 110, 70, 22, 0, 0, Math.PI * 2);
  g.fillStyle = '#3b1f0e';
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(228, 140, 22, -Math.PI / 2, Math.PI / 2);
  g.stroke();
  return c.toDataURL('image/png');
}

export function demoTrack() {
  return {
    id: 'demo',
    name: 'One More Round',
    artists: 'The Kopitiam Band',
    album: 'Demo',
    artUrl: makeArt(),
    durationMs: 66000,
  };
}

export const demoLrc = LRC;
