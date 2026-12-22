// Moods: makes every scene react to what the song is saying.
//
// 1. Word reactions. A small dictionary of loaded words (crying, fire, love,
//    cold, money, falling, screaming...). When one is sung the whole screen
//    answers: tears darken it and streak down, fire flickers warm and throws
//    embers, love glows pink with hearts. Scenes that light words one by one
//    (lib.js lyric()) also make the word itself move: "cry" drips, "fire"
//    flickers, "shake" shakes.
// 2. Song mood. The whole lyric is read up front; a song that keeps talking
//    about tears gets a cool, dim grade, a love song a warm rose one.
// 3. Camera. A slow drift that changes every section, with a push-in when
//    the chorus lands, so a scene never sits dead still for four minutes.
//
// Everything runs on the engine's clock: paused means frozen.

const KINDS = {
  cry:   /^(cr(y|ies|ied|yin'?|ying)|tears?|teardrops?|weep\w*|sob\w*|sad|sadness|lonely|alone|lonesome|hurts?|hurtin'?|hurting|pain\w*|sorrow\w*|grie(f|ve\w*)|blue|miss(in'?|ing)?)$/,
  fire:  /^(fire\w*|burn\w*|flames?|flaming|hot|heat\w*|blaze\w*|lit|smok(e|in'?|ing)|ashes|sparks?|ignite\w*)$/,
  love:  /^(love\w*|lovin'?|lover\w*|heart\w*|kiss\w*|darlin'?|darling|adore\w*|crush\w*|sweetheart|valentine|lips|forever|baby|babe|honey|sugar|hold|holdin'?|holding|touch\w*|mine|together|beautiful|pretty|cute|hug\w*|romance|romantic|date|wanna|want|need)$/,
  cold:  /^(cold\w*|ice|icy|freez\w*|froze\w*|frozen|snow\w*|winter|chill\w*|frost\w*|numb)$/,
  money: /^(money|cash|rich\w*|gold\w*|diamonds?|dollars?|bands|paid|bills|millions?|racks|ice[d]?out|bling)$/,
  light: /^(light\w*|sun\w*|shin(e|es|in'?|ing)|bright\w*|glow\w*|stars?|starlight|sunlight|gleam\w*|sparkl\w*|golden)$/,
  dark:  /^(dark\w*|night\w*|midnight|shadows?|black|blackout|gloom\w*|grave)$/,
  shake: /^(scream\w*|shout\w*|yell\w*|loud\w*|crazy|craziest|insane|wild\w*|boom\w*|bang\w*|explod\w*|shak(e|es|en|in'?|ing|y)|quake\w*|earthquake|rage|raging|mad|madness|angry|riot\w*|reckless\w*|wreckless|careless|chaos|chaotic|psycho\w*|ballistic|trembl\w*|shiver\w*|rumbl\w*|thunderous|pound\w*|thump\w*|slam\w*|punch\w*|fight\w*|kick\w*|rock(in'?|ing)?|hit|hits|lit|turnt|outta|outrageous|dangerous|danger|savage|feral|unhinged)$/,
  break: /^(break\w*|broke|broken|shatter\w*|crack\w*|smash\w*|crash\w*|glass|torn|tear(ing)?|ruin\w*|wreck\w*)$/,
  up:    /^(fly\w*|flyin'?|high\w*|sky|skies|float\w*|heaven\w*|rise|risin'?|rising|up|above|clouds?|wings?|soar\w*|moon)$/,
  down:  /^(fall\w*|fallin'?|fell|down|drown\w*|sink\w*|sank|low|lower|ground|deep|under\w*|bottom)$/,
  dance: /^(danc\w*|party\w*|partyin'?|groove\w*|move|movin'?|moving|jump\w*|bounce\w*|club|beat)$/,
  rain:  /^(rain\w*|storm\w*|thunder\w*|lightning|ocean|sea|waves?|flood\w*|river|water|wet|drip\w*|raindrops?|droplets?|pour\w*|puddles?|grey|gray|cloudy|umbrella|soak\w*|washed)$/,
  fast:  /^(run\w*|runnin'?|fast\w*|speed\w*|rush\w*|race\w*|racin'?|racing|hurry|quick\w*|zoom)$/,
  dream: /^(dream\w*|sleep\w*|slumber|haz(e|y)|fade\w*|ghost\w*|memor(y|ies)|remember\w*|blur\w*)$/,
};
// Words that look like a hit but usually aren't the point of the line.
const SKIP = /^(like|just|so|got|get|the|a|i|you|me|my|it)$/;

const clean = (w) => w.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z']/g, '');

export function kindOf(word) {
  const w = clean(word);
  if (!w || SKIP.test(w)) return null;
  for (const k in KINDS) if (KINDS[k].test(w) || KINDS[k].test(w.replace(/'$/, 'g'))) return k;
  return null;
}

/** Marks each line's loaded words ({ index, kind }) and works out the song's mood. */
export function readSong(lines) {
  const counts = {};
  for (const l of lines) {
    l.keywords = [];
    if (l.isGap) continue;
    l.words.forEach((w, i) => {
      const k = kindOf(w);
      if (!k) return;
      if (/^ice$/i.test(clean(w)) && /^cream/i.test(clean(l.words[i + 1] || ''))) return; // ice cream isn't cold
      // "up" and "down" are everywhere; only count them at the end of a line or doubled
      if ((k === 'up' || k === 'down') && clean(w).length <= 4 && i < l.words.length - 1) return;
      l.keywords.push({ index: i, kind: k });
      counts[k] = (counts[k] || 0) + (l.isChorus ? 0.6 : 1);
    });
    l.kw = Object.fromEntries(l.keywords.map((x) => [x.index, x.kind]));
  }
  const group = {
    sad: (counts.cry || 0) + (counts.cold || 0) * 0.6 + (counts.rain || 0) * 0.6 + (counts.dark || 0) * 0.5 + (counts.down || 0) * 0.4 + (counts.dream || 0) * 0.3,
    love: (counts.love || 0) + (counts.light || 0) * 0.3,
    heat: (counts.fire || 0) + (counts.money || 0) * 0.5 + (counts.shake || 0) * 0.5,
    party: (counts.dance || 0) + (counts.fast || 0) * 0.5 + (counts.up || 0) * 0.3,
  };
  const top = Object.entries(group).sort((a, b) => b[1] - a[1])[0];
  const mood = top && top[1] >= 2.5 ? top[0] : null;
  const own = songWords(lines, null, true);
  return { mood, counts, words: songWords(lines, mood), own, phrases: songPhrases(lines) };
}

// Short pieces of the song itself (2-6 words), hook first: what a friend would quote back,
// a headline, a contact name, a window title. Every bit of text a scene shows comes from here.
const DANGLING = /\b(a|an|the|to|of|what|and|but|or|my|your|his|her|their|our|for|with|in|on|at|from|that|this|is|are|was|i|i’m|i'm|you’re|you're|so|if|when|like|just|be|than)$/i;
function songPhrases(lines) {
  const n = new Map();
  for (const l of lines) {
    if (l.isGap || !l.text) continue;
    const parts = l.text.replace(/[()\[\]"“”]/g, '').split(/\s*[,;:!?.]+\s*|\s+-\s+/).map((x) => x.trim()).filter(Boolean);
    for (const p of parts) {
      const k = p.split(/\s+/).length;
      if (k < 2 || k > 6 || p.length > 34) continue;
      // a phrase that stops on a word that needs another after it ("what a", "to the") reads as cut off when quoted
      if (DANGLING.test(p)) continue;
      const key = p.toLowerCase();
      const o = n.get(key) || { p, c: 0 };
      o.c += l.isChorus ? 1.5 : 1;
      n.set(key, o);
    }
  }
  return [...n.values()].sort((a, b) => b.c - a.c).map((o) => o.p).slice(0, 24);
}

// Words that make poor place names: function words, pronouns, fillers.
const DULL = new Set(('about above after again against all also always and another any anymore anything are around back been before being below between both but call came can cause cos could did does doing done dont down each else even ever every feel felt from gave get gets getting give goes going gone gonna gotta had has have having her here hers him his how into its just keep kept know knew let lets like little look looking made make many maybe more most much must need never next nothing now off once one only onto other our ours out over own put really right said same say says see seen she should show some something still such sure take tell than that thats the their them then there these they thing things think this those though thought through till told too took try trying under until upon very wait wanna want was way well went were what whatever when where which while who whole why will with without wont would yeah yes you your youre yours come comes coming might used again leave leaving stay staying stop talk talking walk walking turn turned hear heard guess hope wish mean means seem seems start started kind sort ever even lose lost play played left start help ooh oh ohh woah whoa yeah hey baby babe gonna ive ill im id dont didnt cant wasnt isnt aint ya yo uh na la da').split(' '));
const MOOD_PLACES = {
  sad: ['Heartbreak', 'Lonely Street', 'Last Call', 'Tears End'],
  love: ['Lovers Lane', 'Sweetheart', 'First Kiss', 'Butterflies'],
  heat: ['Afterburn', 'Wildfire', 'Hot Streak'],
  party: ['Dancefloor', 'Afterparty', 'Last Song'],
};
/** The song's own words that could name a place: most-sung first, then a few for its mood. */
function songWords(lines, mood, onlyOwn = false) {
  const n = {};
  for (const l of lines) {
    if (l.isGap) continue;
    for (const w of l.words) {
      if (/'/.test(clean(w)) || /[*_]/.test(w)) continue; // life's, he'll, starred words: not a name
      const c = clean(w);
      if (c.length < 4 || DULL.has(c) || /in$/.test(clean(w)) && c.length < 6) continue;
      // longer words and loaded words (tears, fire, heaven) make better names than short verbs
      n[c] = (n[c] || 0) + (l.isChorus ? 1.4 : 1) * (c.length >= 6 ? 1.6 : 1) * (kindOf(w) ? 2 : 1);
    }
  }
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([w]) => w[0].toUpperCase() + w.slice(1));
  if (onlyOwn) return top;
  return [...new Set([...top, ...(MOOD_PLACES[mood] || ['Heartbreak', 'Midnight'])])];
}

/* ---------- the effects layer ---------- */

const CSS = `
.kk-fx { position: fixed; inset: 0; z-index: 5; pointer-events: none; overflow: hidden; }
.kk-fx.kk-fx-host { position: absolute; z-index: 1; }
.kk-fx > * { position: absolute; pointer-events: none; }
.kk-fx .grade { inset: 0; opacity: 0; transition: opacity 2.5s, background 2.5s; }
.kk-fx .veil { inset: 0; opacity: 0; }
.kk-fx .tear { top: -12vh; width: 2px; height: 11vh; border-radius: 2px; background: linear-gradient(transparent, rgba(190,220,255,.75)); }
.kk-fx .ember { width: .6vmin; height: .6vmin; border-radius: 50%; background: #ffb347; box-shadow: 0 0 1vmin 0.3vmin rgba(255,140,40,.8); }
.kk-fx .flake { width: .9vmin; height: .9vmin; border-radius: 50%; background: rgba(255,255,255,.9); filter: blur(.4px); }
.kk-fx .glint { width: 3vmin; height: 3vmin; background:
  linear-gradient(90deg, transparent 46%, #fff6c8 50%, transparent 54%), linear-gradient(transparent 46%, #fff6c8 50%, transparent 54%);
  filter: drop-shadow(0 0 4px #ffd75e); }
.kk-fx .mote { width: .7vmin; height: .7vmin; border-radius: 50%; background: rgba(255,255,240,.85); box-shadow: 0 0 1vmin rgba(255,255,220,.8); }
.kk-fx .heart { width: var(--s, 4vmin); aspect-ratio: 1; background: var(--c, #ff3d7f);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22'%3E%3Cpath d='M12 21.5 10.3 20C4.2 14.5 0 10.8 0 6.3 0 2.7 2.8 0 6.4 0c2.1 0 4.1 1 5.6 2.5C13.5 1 15.5 0 17.6 0 21.2 0 24 2.7 24 6.3c0 4.5-4.2 8.2-10.3 13.7z'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 22'%3E%3Cpath d='M12 21.5 10.3 20C4.2 14.5 0 10.8 0 6.3 0 2.7 2.8 0 6.4 0c2.1 0 4.1 1 5.6 2.5C13.5 1 15.5 0 17.6 0 21.2 0 24 2.7 24 6.3c0 4.5-4.2 8.2-10.3 13.7z'/%3E%3C/svg%3E") center / contain no-repeat; }
.kk-fx .heart.big { --s: 34vmin; left: 50%; top: 50%; margin: -17vmin 0 0 -17vmin; }
.kk-fx .bead { width: var(--s, 1.4vmin); aspect-ratio: .82; border-radius: 50% 50% 48% 48% / 56% 56% 44% 44%; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.85) 0 12%, rgba(200,225,255,.25) 30%, rgba(120,160,220,.12) 70%); box-shadow: inset 0 -.15vmin .25vmin rgba(255,255,255,.35), 0 .15vmin .3vmin rgba(0,10,30,.35); }
.kk-fx .streak { left: 50%; top: 50%; height: 2px; transform-origin: 0 50%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.7)); }
.kk-fx .bolt { inset: 0; background: rgba(230,240,255,.85); mix-blend-mode: screen; opacity: 0; }
.kk-fx .split { inset: 0; mix-blend-mode: screen; opacity: 0;
  background: linear-gradient(90deg, rgba(255,0,60,.22), transparent 20%, transparent 80%, rgba(0,200,255,.22)); }

/* the word itself, in scenes built on lyric(). Growth stays small: words sit .28em apart,
   so a bigger pop runs a word into its neighbours (wide faces like the train's dot font) */
.kk-lyric .lw.kw:not(.wait) { display: inline-block; }
.kk-lyric .lw.kw-cry:not(.wait) { animation: kw-cry 1.6s ease-out both; }
@keyframes kw-cry { 0% { transform: translateY(-.15em); filter: blur(2px); } 40% { transform: none; filter: none; } 70% { transform: translateY(.06em) scaleY(1.06); filter: drop-shadow(0 .15em .1em rgba(120,170,255,.6)); } 100% { transform: none; filter: drop-shadow(0 .05em .05em rgba(120,170,255,.35)); } }
.kk-lyric .lw.kw-fire:not(.wait) { animation: kw-fire .9s steps(6) 3 both; }
@keyframes kw-fire { 0%, 100% { text-shadow: 0 0 .1em #ffcf6a, 0 -.1em .3em #ff7a1a; transform: none; } 33% { text-shadow: 0 0 .15em #ffe08a, 0 -.2em .45em #ff5a00; transform: translateY(-.02em) skewX(-2deg); } 66% { text-shadow: 0 0 .08em #ffb347, 0 -.12em .35em #ff6a10; transform: skewX(2deg); } }
.kk-lyric .lw.kw-love:not(.wait) { animation: kw-love 1.1s cubic-bezier(.2,.8,.2,1) both; }
@keyframes kw-love { 0% { transform: scale(.8); } 30% { transform: scale(1.12); } 45% { transform: scale(1.02); } 60% { transform: scale(1.07); } 100% { transform: scale(1); text-shadow: 0 0 .25em rgba(255,90,140,.45); } }
.kk-lyric .lw.kw-cold:not(.wait) { animation: kw-cold 1.4s ease-out both; }
@keyframes kw-cold { 0% { filter: blur(3px) brightness(1.6); transform: scale(1.05); } 100% { filter: drop-shadow(0 0 .12em rgba(170,215,255,.9)); transform: none; } }
.kk-lyric .lw.kw-money:not(.wait), .kk-lyric .lw.kw-light:not(.wait) { animation: kw-shine 1.2s ease-out both; }
@keyframes kw-shine { 0% { filter: brightness(2.2) drop-shadow(0 0 .4em rgba(255,230,140,.9)); transform: scale(1.06); } 100% { filter: drop-shadow(0 0 .15em rgba(255,220,120,.55)); transform: none; } }
.kk-lyric .lw.kw-dark:not(.wait) { animation: kw-dark .8s ease-out both; }
@keyframes kw-dark { 0% { opacity: .45; filter: blur(2px); } 100% { opacity: 1; filter: none; } }
.kk-lyric .lw.kw-shake:not(.wait) { animation: kw-shake .5s linear both; }
@keyframes kw-shake { 0%, 100% { transform: none; } 10% { transform: translate(-.06em, .02em) rotate(-3deg) scale(1.08); } 30% { transform: translate(.06em, -.03em) rotate(3deg) scale(1.08); } 50% { transform: translate(-.05em, .02em) rotate(-2deg) scale(1.05); } 70% { transform: translate(.04em, 0) rotate(1deg) scale(1.05); } }
.kk-lyric .lw.kw-break:not(.wait) { animation: kw-break .7s steps(1) both; }
@keyframes kw-break { 0% { transform: skewX(-12deg) translateX(-.05em); text-shadow: -.06em 0 rgba(255,0,60,.7), .06em 0 rgba(0,210,255,.7); } 25% { transform: skewX(8deg) translateX(.04em); } 50% { transform: translateY(.04em); clip-path: polygon(0 0, 100% 0, 100% 45%, 0 60%); } 75% { transform: none; clip-path: none; text-shadow: -.02em 0 rgba(255,0,60,.5), .02em 0 rgba(0,210,255,.5); } 100% { transform: none; text-shadow: none; } }
.kk-lyric .lw.kw-up:not(.wait) { animation: kw-up 1.2s cubic-bezier(.2,.8,.2,1) both; }
@keyframes kw-up { 0% { transform: translateY(.4em); opacity: .5; } 60% { transform: translateY(-.14em); opacity: 1; } 100% { transform: translateY(-.06em); } }
.kk-lyric .lw.kw-down:not(.wait) { animation: kw-down 1s cubic-bezier(.5,0,.3,1.4) both; }
@keyframes kw-down { 0% { transform: translateY(-.5em) rotate(-4deg); opacity: .5; } 100% { transform: translateY(.06em) rotate(1deg); } }
.kk-lyric .lw.kw-dance:not(.wait) { animation: kw-dance .45s ease-in-out 4 alternate both; }
@keyframes kw-dance { 0% { transform: rotate(-5deg) translateY(0); } 100% { transform: rotate(5deg) translateY(-.08em); } }
.kk-lyric .lw.kw-rain:not(.wait) { animation: kw-rain 1.4s ease-out both; }
@keyframes kw-rain { 0% { transform: translateY(-.3em); filter: blur(1px); opacity: .5; } 100% { transform: none; filter: drop-shadow(0 .08em .06em rgba(140,180,255,.45)); } }
.kk-lyric .lw.kw-fast:not(.wait) { animation: kw-fast .5s cubic-bezier(.2,.8,.2,1) both; }
@keyframes kw-fast { 0% { transform: translateX(-.8em) skewX(-20deg); filter: blur(2px); opacity: .5; } 70% { transform: translateX(.05em) skewX(6deg); filter: none; opacity: 1; } 100% { transform: none; } }
.kk-lyric .lw.kw-dream:not(.wait) { animation: kw-dream 1.2s ease-in-out both; }
@keyframes kw-dream { 0% { filter: blur(3px); opacity: .5; } 60% { filter: blur(.6px); opacity: 1; } 100% { filter: none; opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .kk-lyric .lw.kw:not(.wait) { animation-duration: .01s !important; animation-iteration-count: 1 !important; } }
`;

const GRADES = {
  sad: 'radial-gradient(ellipse at 50% 30%, #5a7cc0, #0b1636)',
  love: 'radial-gradient(ellipse at 50% 40%, #ff9fb8, #6b1838)',
  heat: 'radial-gradient(ellipse at 50% 70%, #ffb05a, #5a1a08)',
  party: 'linear-gradient(120deg, #ff4fd8, #3ef2ff)',
};


export function createMoods() {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  const layer = document.createElement('div');
  layer.className = 'kk-fx';
  layer.setAttribute('aria-hidden', 'true');
  const grade = div('grade', layer);
  const veil = div('veil', layer);
  veil.style.display = 'none';
  document.body.append(layer);

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let root = null, playing = true, last = {}, lastAny = -99, clock = 0, dance = 0;
  let camAnim = null;

  function div(cls, parent) { const d = document.createElement('div'); d.className = cls; parent.append(d); return d; }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const play = (el, frames, opts) => {
    const a = el.animate(frames, typeof opts === 'number' ? { duration: opts } : opts);
    if (!playing) a.pause();
    return a;
  };
  // a scene can offer a layer behind the piece in shot (.kk-fx-host): particles go there, never over it
  const host = () => [...document.querySelectorAll('.kk-fx-host')].find((h) => getComputedStyle(h).visibility === 'visible') || layer;
  const spray = (cls, n, make) => {
    const into = host();
    for (let i = 0; i < n; i++) {
      const p = div(cls, into);
      const a = make(p, i);
      a.finished.then(() => p.remove(), () => p.remove());
    }
  };
  const tint = (bg, peak, hold, mode = 'normal') => {
    veil.style.background = bg;
    veil.style.mixBlendMode = mode;
    veil.style.display = '';
    const a = play(veil, [{ opacity: 0 }, { opacity: peak, offset: 0.15 }, { opacity: peak, offset: 0.7 }, { opacity: 0 }], { duration: hold, easing: 'ease-in-out' });
    // once faded out the wash is taken away: left in place, a blended full-screen layer costs every frame even when invisible
    a.finished.then(() => { if (veil.getAnimations().every((x) => x === a || x.playState === 'finished')) { veil.style.display = 'none'; veil.style.mixBlendMode = 'normal'; } }, () => {});
  };
  // where the line being sung is, in % of the screen (null if none is showing)
  const lyricBox = () => {
    let u = null;
    for (const e of document.querySelectorAll('.kk-lyric, .kk-zone')) {
      const r = e.getBoundingClientRect();
      const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
      if (w <= 0 || h <= 0 || !e.textContent.trim()) continue;
      let o = 1;
      for (let n = e; n && n.nodeType === 1 && o > 0.2; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') o = 0; else o *= +cs.opacity; }
      if (o <= 0.2) continue;
      u = u ? { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
    }
    if (!u) return null;
    const px = 24; // the no-go zone: the line's box and 24px round it
    return { l: Math.max(0, (u.left - px) / innerWidth * 100), r: Math.min(100, (u.right + px) / innerWidth * 100), t: Math.max(0, (u.top - px) / innerHeight * 100), b: Math.min(100, (u.bottom + px) / innerHeight * 100) };
  };
  const sides = (z) => (z ? [[2, z.l - 2], [z.r + 2, 98]].filter(([a, b]) => b - a > 3) : [[2, 98]]);
  const colX = (z, i) => { const sd = sides(z); if (!sd.length) return null; const [a, b] = sd[i % sd.length]; return { x: rnd(a, b), w: b - a }; };
  const spot = (z, x0, x1, y0, y1) => { for (let k = 0; k < 12; k++) { const x = rnd(x0, x1), y = rnd(y0, y1); if (!z || x < z.l || x > z.r || y < z.t || y > z.b) return [x, y]; } return null; };
  // a moved frame zooms in just enough to cover the edge the move uncovers (no strip of page showing at the side);
  // a frame at rest keeps the small overscan every scene has
  const BASE = 1.012;
  const nudge = (frames, opts) => {
    if (!root || still.matches) return;
    const vmin = Math.min(innerWidth, innerHeight) / 100, vh = innerHeight / 100, vw = innerWidth / 100;
    const px = (v) => { const m = /(-?[\d.]+)(vmin|vh|vw)/.exec(v || ''); return m ? Math.abs(+m[1]) * { vmin, vh, vw }[m[2]] : 0; };
    const fr = frames.map((f) => {
      const [x, y] = String(f.translate || '0 0').split(' ');
      const tilt = Math.abs(parseFloat(f.rotate) || 0) * Math.PI / 180;
      const need = Math.max((2 * px(x)) / innerWidth + tilt * innerHeight / innerWidth, (2 * px(y)) / innerHeight + tilt * innerWidth / innerHeight);
      return { ...f, scale: String(Math.max(BASE, 1 + need + 0.004).toFixed(4)) };
    });
    play(root, fr, typeof opts === 'number' ? { duration: opts } : opts);
  };

  const FX = {
    cry() {
      tint('radial-gradient(ellipse at 50% 40%, rgba(10,20,50,.25), rgba(0,4,20,.75))', 0.85, 3200);
      const z = lyricBox();
      spray('tear', 14, (p, i) => {
        const c = colX(z, i);
        p.style.left = (c ? c.x : rnd(4, 96)) + '%';
        const fall = c || !z ? 125 : Math.max(4, z.t - 2 + 12);
        return play(p, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: `translateY(${fall}vh)`, opacity: c || !z ? 0.6 : 0 }], { duration: rnd(1400, 2200), delay: i * 110 + rnd(0, 200), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'backwards' });
      });
    },
    fire() {
      tint('radial-gradient(ellipse at 50% 110%, rgba(255,120,30,.55), rgba(120,20,0,.1) 60%, transparent)', 1, 2600, 'screen');
      play(veil, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.5)' }, { filter: 'brightness(.8)' }, { filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], { duration: 700, iterations: 3 });
      const z = lyricBox();
      spray('ember', 26, (p, i) => {
        const c = colX(z, i);
        p.style.left = (c ? c.x : rnd(10, 90)) + '%'; p.style.bottom = '-2vh';
        const up = c || !z ? rnd(45, 90) : Math.max(5, 100 - z.b - 2);
        const sw = c ? Math.min(8, c.w / 3) : 8;
        return play(p, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${rnd(-sw, sw)}vw, -${up}vh)`, opacity: 0 }], { duration: rnd(1600, 2800), delay: rnd(0, 700), easing: 'ease-out', fill: 'backwards' });
      });
    },
    love(chorus) {
      tint('radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(255,60,120,.4))', 0.6, 1800, 'screen');
      // one big heart beats behind everything, then a rush of hearts floats up, swaying
      // (only where it can sit behind the piece in shot; on top it veils the line)
      const bh = host();
      const big = div('heart big', bh === layer ? document.createElement('div') : bh);
      big.style.setProperty('--c', 'rgba(255,70,130,.14)');
      play(big, [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: 0.18 }, { transform: 'scale(.95)', offset: 0.3 }, { transform: 'scale(1.08)', offset: 0.42 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 1800, easing: 'ease-out' })
        .finished.then(() => big.remove(), () => big.remove());
      const cols = ['#ff3d7f', '#ff6fa3', '#e8335f', '#ffc1d6', '#ff1f5a', '#ffd1dc'];
      // hearts keep clear of the line being sung: they rise in the columns either side of it,
      // and any that start under it stop and fade below it
      const safe = lyricBox();
      spray('heart', chorus ? 40 : 26, (p, i) => {
        p.style.setProperty('--c', cols[i % cols.length]);
        p.style.setProperty('--s', rnd(1.8, 6) + 'vmin');
        let x = rnd(2, 98), up = rnd(60, 115), sw = rnd(3, 9) * (Math.random() < 0.5 ? -1 : 1);
        if (safe) {
          const side = [[2, safe.l - 4], [safe.r + 4, 98]].filter(([a, b]) => b - a > 3);
          if (side.length && Math.random() < 0.85) { const [a, b] = side[i % side.length]; x = rnd(a, b); sw = Math.min(Math.abs(sw), (b - a) / 3) * (Math.random() < 0.5 ? -1 : 1); }
          else up = Math.max(8, Math.min(up, 100 - safe.b - 6) + 8);
        }
        p.style.left = x + '%'; p.style.bottom = '-8vh';
        return play(p, [
          { transform: 'translate(0,0) rotate(0deg) scale(.6)', opacity: 0 },
          { transform: `translate(${sw}vw, -${up * 0.33}vh) rotate(${sw * 2}deg) scale(1)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${-sw}vw, -${up * 0.66}vh) rotate(${-sw * 2}deg) scale(1.05)`, opacity: 0.9, offset: 0.65 },
          { transform: `translate(${sw * 0.5}vw, -${up}vh) rotate(${sw}deg) scale(.8)`, opacity: 0 },
        ], { duration: rnd(2600, 4200), delay: rnd(0, 1200), easing: 'ease-out' });
      });
      nudge([{ scale: 1 }, { scale: 1.03 }, { scale: 1 }, { scale: 1.02 }, { scale: 1 }], { duration: 900, easing: 'ease-out' });
    },
    cold() {
      tint('radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(170,215,255,.6))', 1, 3400, 'screen');
      const z = lyricBox();
      spray('flake', 30, (p, i) => {
        const c = colX(z, i);
        p.style.left = (c ? c.x : rnd(0, 100)) + '%'; p.style.top = '-3vh';
        const sw = c ? Math.min(10, c.w / 3) : 10;
        const fall = c || !z ? 106 : Math.max(4, z.t);
        return play(p, [{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: `translate(${rnd(-sw, sw)}vw, ${fall}vh)`, opacity: c || !z ? 0.4 : 0 }], { duration: rnd(2600, 4200), delay: rnd(0, 900), easing: 'linear', fill: 'backwards' });
      });
    },
    money() {
      tint('radial-gradient(ellipse at 50% 50%, rgba(255,215,90,.25), transparent 70%)', 1, 1800, 'screen');
      const z = lyricBox();
      spray('glint', 12, (p) => {
        const at = spot(z, 6, 94, 6, 90) || [rnd(2, 6), rnd(6, 90)];
        p.style.left = at[0] + '%'; p.style.top = at[1] + '%';
        return play(p, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.2) rotate(45deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 800, delay: rnd(0, 900), fill: 'backwards' });
      });
    },
    light() {
      tint('radial-gradient(ellipse at 50% 35%, rgba(255,250,225,.65), transparent 65%)', 1, 1800, 'screen');
      const z = lyricBox();
      spray('mote', 16, (p) => {
        const at = spot(z, 10, 90, 20, 80) || [rnd(2, 8), rnd(20, 80)];
        p.style.left = at[0] + '%'; p.style.top = at[1] + '%';
        return play(p, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.4)', opacity: 1, offset: 0.4 }, { transform: `translateY(-${rnd(5, 15)}vh) scale(0)`, opacity: 0 }], { duration: rnd(1400, 2200), delay: rnd(0, 500), fill: 'backwards' });
      });
    },
    dark() { tint('radial-gradient(ellipse at 50% 45%, rgba(0,0,0,.2), rgba(0,0,0,.85))', 0.9, 3400); },
    shake() {
      // a real jolt: big at first, rattling down, with a tilt and a smear
      const n = 12;
      nudge([...Array(n)].map((_, i) => {
        const k = i === n - 1 ? 0 : (n - i) / n;
        return { translate: `${(rnd(-1, 1) * 2.6 * k).toFixed(2)}vmin ${(rnd(-1, 1) * 2 * k).toFixed(2)}vmin`, rotate: `${(rnd(-1, 1) * 1.2 * k).toFixed(2)}deg` };
      }), { duration: 780, easing: 'linear' });
      tint('rgba(255,255,255,.3)', 1, 220, 'screen');
      const s = div('split', layer);
      play(s, [{ opacity: 0.8 }, { opacity: 0 }], { duration: 360, easing: 'steps(3)' }).finished.then(() => s.remove(), () => s.remove());
    },
    break() {
      const s = div('split', layer);
      play(s, [{ opacity: 1, transform: 'translateX(-1%)' }, { opacity: 0.6, transform: 'translateX(1%)' }, { opacity: 0, transform: 'none' }], { duration: 420, easing: 'steps(3)' }).finished.then(() => s.remove(), () => s.remove());
      nudge([{ translate: '0 0', rotate: '0deg' }, { translate: '-0.8vmin 0.3vmin', rotate: '-0.4deg' }, { translate: '0.6vmin -0.2vmin', rotate: '0.3deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 260, easing: 'steps(3)' });
    },
    up() {
      nudge([{ translate: '0 0' }, { translate: '0 -1.4vh' }, { translate: '0 0' }], { duration: 2200, easing: 'ease-in-out' });
      spray('mote', 14, (p) => {
        p.style.left = rnd(5, 95) + '%'; p.style.bottom = '0';
        return play(p, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 0.9, offset: 0.2 }, { transform: `translateY(-${rnd(60, 100)}vh)`, opacity: 0 }], { duration: rnd(2200, 3200), delay: rnd(0, 600), easing: 'ease-out', fill: 'backwards' });
      });
    },
    down() {
      nudge([{ translate: '0 0' }, { translate: '0 1.6vh' }, { translate: '0 0' }], { duration: 1800, easing: 'cubic-bezier(.5,0,.3,1)' });
      tint('linear-gradient(transparent 30%, rgba(0,0,10,.7))', 0.9, 2400);
    },
    dance() { dance = 4; },
    rain(chorus) {
      tint('linear-gradient(rgba(20,40,80,.5), rgba(0,10,30,.6))', 0.85, 4200);
      // a real downpour: long slanted streaks in two depths, beads landing on the glass and running down
      spray('tear', chorus ? 140 : 95, (p) => {
        const near = Math.random() < 0.3;
        p.style.left = rnd(-10, 110) + '%';
        p.style.height = (near ? rnd(14, 22) : rnd(6, 12)) + 'vh';
        p.style.width = near ? '3px' : '1.5px';
        p.style.opacity = near ? '.9' : '.55';
        return play(p, [{ transform: 'translate(0, -16vh) rotate(12deg)' }, { transform: 'translate(-30vh, 135vh) rotate(12deg)' }], { duration: near ? rnd(450, 650) : rnd(800, 1200), delay: rnd(0, 3000), easing: 'linear', fill: 'backwards' });
      });
      spray('bead', chorus ? 26 : 16, (p) => {
        p.style.left = rnd(3, 97) + '%'; p.style.top = rnd(4, 80) + '%';
        p.style.setProperty('--s', rnd(0.8, 2.4) + 'vmin');
        const run = Math.random() < 0.5;
        return play(p, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.08 }, { transform: run ? `translateY(${rnd(10, 30)}vh) scaleY(1.2)` : 'scale(1)', opacity: run ? 0.2 : 0.8, offset: 0.9 }, { opacity: 0 }],
          { duration: rnd(2400, 4200), delay: rnd(0, 2400), easing: 'cubic-bezier(.6,0,.9,.6)' });
      });
      [300, 1700].forEach((d, k) => {
        if (k && !chorus) return;
        const b = div('bolt', layer);
        play(b, [{ opacity: 0 }, { opacity: 0.9, offset: 0.05 }, { opacity: 0, offset: 0.12 }, { opacity: 0.6, offset: 0.2 }, { opacity: 0 }], { duration: 900, delay: d, fill: 'backwards' }).finished.then(() => b.remove(), () => b.remove());
      });
      nudge([...Array(6)].map((_, i) => ({ translate: i === 5 ? '0 0' : `${rnd(-0.4, 0.4)}vmin ${rnd(-0.3, 0.3)}vmin` })), { duration: 360, delay: 300, easing: 'linear' });
    },
    fast() {
      spray('streak', 26, (p) => {
        const ang = rnd(0, 360), len = rnd(18, 40);
        p.style.width = len + 'vmax';
        p.style.rotate = ang + 'deg';
        return play(p, [{ transform: 'translateX(4vmax) scaleX(.2)', opacity: 0 }, { opacity: 0.8, offset: 0.3 }, { transform: 'translateX(40vmax) scaleX(1)', opacity: 0 }], { duration: rnd(350, 600), delay: rnd(0, 300), easing: 'ease-in', fill: 'backwards' });
      });
      nudge([{ scale: 1 }, { scale: 1.03 }, { scale: 1 }], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' });
    },
    dream() {
      tint('radial-gradient(ellipse at 50% 50%, rgba(200,190,255,.25), rgba(40,30,80,.45))', 1, 3200, 'screen');
    },
  };

  /* ---------- camera: a slow drift per section, a push-in for the chorus ---------- */

  function camera(line) {
    if (!root || still.matches) return;
    camAnim?.cancel();
    const dur = Math.max(4000, Math.min(16000, (line.duration || 4000) * 3));
    if (line.isChorus && !line.prevLine?.isChorus) {
      // the chorus lands with a quick push (short, so the whole-frame redraw it costs is brief), then holds still
      camAnim = play(root, [{ scale: BASE }, { scale: BASE + 0.025, offset: 0.4 }, { scale: BASE }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else {
      // a drift, not a zoom: sliding the frame is free, rescaling it redraws every pixel each frame on machines without a graphics card
      const dx = rnd(-0.5, 0.5), dy = rnd(-0.4, 0.4);
      camAnim = play(root, [{ translate: '0 0', scale: BASE }, { translate: `${dx}vw ${dy}vh`, scale: BASE }], { duration: dur, easing: 'ease-in-out', fill: 'forwards', direction: Math.random() < 0.5 ? 'normal' : 'reverse' });
    }
  }

  return {
    /** The engine gives us the fresh scene root each time it changes. */
    attach(el) { root = el; camAnim = null; },
    song(info) {
      const g = info?.mood && GRADES[info.mood];
      grade.style.background = g || 'none';
      grade.style.opacity = g ? '0.06' : '0';
    },
    line(line) {
      // a new section (out of / into the chorus, after a gap) gets a new camera move
      const prev = line.prevLine;
      if (!prev || prev.isGap || line.isGap || !!prev.isChorus !== !!line.isChorus || line.index % 4 === 0) camera(line);
      // lines without word timing react once, at the first loaded word
      if (!line.wordTimes?.length && line.keywords?.length) this.fire(line.keywords[0].kind, line.isChorus);
    },
    word(line, index) {
      const k = line.kw?.[index];
      if (k) this.fire(k, line.isChorus);
    },
    fire(kind, chorus) {
      const now = clock;
      // one effect on screen at a time: a new one waits until the last has played out, so they never pile up
      if (now - lastAny < 2.4) return;
      // hearts and rain come back sooner than the rest: they're the moments people wait for
      const gap = kind === 'shake' || kind === 'break' ? 5 : kind === 'love' || kind === 'rain' ? (chorus ? 2.6 : 3.2) : chorus ? 6 : 7;
      if (now - (last[kind] ?? -99) < gap) return;
      lastAny = now; last[kind] = now;
      try { FX[kind]?.(chorus); } catch (e) { console.error('[moods]', e); }
    },
    beat() {
      if (dance > 0 && root && !still.matches) { dance--; play(root, [{ scale: BASE }, { scale: BASE + 0.025 }, { scale: BASE }], { duration: 280, easing: 'ease-out' }); }
    },
    tick(dt) { clock += dt; },
    pause(p) {
      playing = !p;
      for (const a of layer.getAnimations({ subtree: true })) p ? a.pause() : a.play();
    },
    reset() { last = {}; lastAny = -99; dance = 0; },
  };
}
