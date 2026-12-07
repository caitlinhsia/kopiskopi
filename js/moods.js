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
  love:  /^(love\w*|lovin'?|heart\w*|kiss\w*|darlin'?|darling|adore\w*|crush\w*|sweetheart|valentine|lips|forever)$/,
  cold:  /^(cold\w*|ice|icy|freez\w*|froze\w*|frozen|snow\w*|winter|chill\w*|frost\w*|numb)$/,
  money: /^(money|cash|rich\w*|gold\w*|diamonds?|dollars?|bands|paid|bills|millions?|racks|ice[d]?out|bling)$/,
  light: /^(light\w*|sun\w*|shin(e|es|in'?|ing)|bright\w*|glow\w*|stars?|starlight|sunlight|gleam\w*|sparkl\w*|golden)$/,
  dark:  /^(dark\w*|night\w*|midnight|shadows?|black|blackout|gloom\w*|grave)$/,
  shake: /^(scream\w*|shout\w*|yell\w*|loud\w*|crazy|craziest|insane|wild\w*|boom\w*|bang\w*|explod\w*|shak(e|es|en|in'?|ing|y)|quake\w*|earthquake|rage|raging|mad|madness|angry|riot\w*|reckless\w*|wreckless|careless|chaos|chaotic|psycho\w*|ballistic|trembl\w*|shiver\w*|rumbl\w*|thunderous|pound\w*|thump\w*|slam\w*|punch\w*|fight\w*|kick\w*|rock(in'?|ing)?|hit|hits|lit|turnt|outta|outrageous|dangerous|danger|savage|feral|unhinged)$/,
  break: /^(break\w*|broke|broken|shatter\w*|crack\w*|smash\w*|crash\w*|glass|torn|tear(ing)?|ruin\w*|wreck\w*)$/,
  up:    /^(fly\w*|flyin'?|high\w*|sky|skies|float\w*|heaven\w*|rise|risin'?|rising|up|above|clouds?|wings?|soar\w*|moon)$/,
  down:  /^(fall\w*|fallin'?|fell|down|drown\w*|sink\w*|sank|low|lower|ground|deep|under\w*|bottom)$/,
  dance: /^(danc\w*|party\w*|partyin'?|groove\w*|move|movin'?|moving|jump\w*|bounce\w*|club|beat)$/,
  rain:  /^(rain\w*|storm\w*|thunder\w*|lightning|ocean|sea|waves?|flood\w*|river)$/,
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
  return { mood: top && top[1] >= 2.5 ? top[0] : null, counts };
}

/* ---------- the effects layer ---------- */

const CSS = `
.kk-fx { position: fixed; inset: 0; z-index: 5; pointer-events: none; overflow: hidden; }
.kk-fx > * { position: absolute; pointer-events: none; }
.kk-fx .grade { inset: 0; mix-blend-mode: soft-light; opacity: 0; transition: opacity 2.5s, background 2.5s; }
.kk-fx .veil { inset: 0; opacity: 0; }
.kk-fx .tear { top: -12vh; width: 2px; height: 11vh; border-radius: 2px; background: linear-gradient(transparent, rgba(190,220,255,.75)); }
.kk-fx .ember { width: .6vmin; height: .6vmin; border-radius: 50%; background: #ffb347; box-shadow: 0 0 1vmin 0.3vmin rgba(255,140,40,.8); }
.kk-fx .flake { width: .9vmin; height: .9vmin; border-radius: 50%; background: rgba(255,255,255,.9); filter: blur(.4px); }
.kk-fx .glint { width: 3vmin; height: 3vmin; background:
  linear-gradient(90deg, transparent 46%, #fff6c8 50%, transparent 54%), linear-gradient(transparent 46%, #fff6c8 50%, transparent 54%);
  filter: drop-shadow(0 0 4px #ffd75e); }
.kk-fx .mote { width: .7vmin; height: .7vmin; border-radius: 50%; background: rgba(255,255,240,.85); box-shadow: 0 0 1vmin rgba(255,255,220,.8); }
.kk-fx .heart { width: 7vmin; height: 7vmin; }
.kk-fx .heart svg { width: 100%; height: 100%; display: block; fill: #ff5c8a; filter: drop-shadow(0 0 6px rgba(255,80,140,.6)); }
.kk-fx .streak { left: 50%; top: 50%; height: 2px; transform-origin: 0 50%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.7)); }
.kk-fx .bolt { inset: 0; background: rgba(230,240,255,.85); mix-blend-mode: screen; opacity: 0; }
.kk-fx .split { inset: 0; mix-blend-mode: screen; opacity: 0;
  background: linear-gradient(90deg, rgba(255,0,60,.22), transparent 20%, transparent 80%, rgba(0,200,255,.22)); }

/* the word itself, in scenes built on lyric() */
.kk-lyric .lw.kw:not(.wait) { display: inline-block; }
.kk-lyric .lw.kw-cry:not(.wait) { animation: kw-cry 1.6s ease-out both; }
@keyframes kw-cry { 0% { transform: translateY(-.15em); filter: blur(2px); } 40% { transform: none; filter: none; } 70% { transform: translateY(.06em) scaleY(1.06); filter: drop-shadow(0 .15em .1em rgba(120,170,255,.6)); } 100% { transform: none; filter: drop-shadow(0 .05em .05em rgba(120,170,255,.35)); } }
.kk-lyric .lw.kw-fire:not(.wait) { animation: kw-fire .9s steps(6) 3 both; }
@keyframes kw-fire { 0%, 100% { text-shadow: 0 0 .1em #ffcf6a, 0 -.1em .3em #ff7a1a; transform: none; } 33% { text-shadow: 0 0 .15em #ffe08a, 0 -.2em .45em #ff5a00; transform: translateY(-.02em) skewX(-2deg); } 66% { text-shadow: 0 0 .08em #ffb347, 0 -.12em .35em #ff6a10; transform: skewX(2deg); } }
.kk-lyric .lw.kw-love:not(.wait) { animation: kw-love 1.1s cubic-bezier(.2,.8,.2,1) both; }
@keyframes kw-love { 0% { transform: scale(.7); } 30% { transform: scale(1.22); } 45% { transform: scale(1.04); } 60% { transform: scale(1.14); } 100% { transform: scale(1); text-shadow: 0 0 .25em rgba(255,90,140,.45); } }
.kk-lyric .lw.kw-cold:not(.wait) { animation: kw-cold 1.4s ease-out both; }
@keyframes kw-cold { 0% { filter: blur(3px) brightness(1.6); transform: scale(1.08); } 100% { filter: drop-shadow(0 0 .12em rgba(170,215,255,.9)); transform: none; } }
.kk-lyric .lw.kw-money:not(.wait), .kk-lyric .lw.kw-light:not(.wait) { animation: kw-shine 1.2s ease-out both; }
@keyframes kw-shine { 0% { filter: brightness(2.2) drop-shadow(0 0 .4em rgba(255,230,140,.9)); transform: scale(1.12); } 100% { filter: drop-shadow(0 0 .15em rgba(255,220,120,.55)); transform: none; } }
.kk-lyric .lw.kw-dark:not(.wait) { animation: kw-dark 1.4s ease-out both; }
@keyframes kw-dark { 0% { opacity: 0; filter: blur(4px); } 100% { opacity: .82; filter: none; } }
.kk-lyric .lw.kw-shake:not(.wait) { animation: kw-shake .5s linear both; }
@keyframes kw-shake { 0%, 100% { transform: none; } 10% { transform: translate(-.06em, .02em) rotate(-3deg) scale(1.15); } 30% { transform: translate(.06em, -.03em) rotate(3deg) scale(1.15); } 50% { transform: translate(-.05em, .02em) rotate(-2deg) scale(1.1); } 70% { transform: translate(.04em, 0) rotate(1deg) scale(1.05); } }
.kk-lyric .lw.kw-break:not(.wait) { animation: kw-break .7s steps(1) both; }
@keyframes kw-break { 0% { transform: skewX(-12deg) translateX(-.05em); text-shadow: -.06em 0 rgba(255,0,60,.7), .06em 0 rgba(0,210,255,.7); } 25% { transform: skewX(8deg) translateX(.04em); } 50% { transform: translateY(.04em); clip-path: polygon(0 0, 100% 0, 100% 45%, 0 60%); } 75% { transform: none; clip-path: none; text-shadow: -.02em 0 rgba(255,0,60,.5), .02em 0 rgba(0,210,255,.5); } 100% { transform: none; text-shadow: none; } }
.kk-lyric .lw.kw-up:not(.wait) { animation: kw-up 1.2s cubic-bezier(.2,.8,.2,1) both; }
@keyframes kw-up { 0% { transform: translateY(.4em); opacity: 0; } 60% { transform: translateY(-.14em); opacity: 1; } 100% { transform: translateY(-.06em); } }
.kk-lyric .lw.kw-down:not(.wait) { animation: kw-down 1s cubic-bezier(.5,0,.3,1.4) both; }
@keyframes kw-down { 0% { transform: translateY(-.5em) rotate(-4deg); opacity: 0; } 100% { transform: translateY(.06em) rotate(1deg); } }
.kk-lyric .lw.kw-dance:not(.wait) { animation: kw-dance .45s ease-in-out 4 alternate both; }
@keyframes kw-dance { 0% { transform: rotate(-5deg) translateY(0); } 100% { transform: rotate(5deg) translateY(-.08em); } }
.kk-lyric .lw.kw-rain:not(.wait) { animation: kw-rain 1.4s ease-out both; }
@keyframes kw-rain { 0% { transform: translateY(-.3em); filter: blur(2px); opacity: 0; } 100% { transform: none; filter: drop-shadow(0 .08em .06em rgba(140,180,255,.45)); } }
.kk-lyric .lw.kw-fast:not(.wait) { animation: kw-fast .5s cubic-bezier(.2,.8,.2,1) both; }
@keyframes kw-fast { 0% { transform: translateX(-.8em) skewX(-20deg); filter: blur(3px); opacity: 0; } 70% { transform: translateX(.05em) skewX(6deg); filter: none; opacity: 1; } 100% { transform: none; } }
.kk-lyric .lw.kw-dream:not(.wait) { animation: kw-dream 2.2s ease-in-out both; }
@keyframes kw-dream { 0% { filter: blur(6px); opacity: 0; } 50% { filter: blur(1.5px); opacity: .9; } 100% { filter: blur(.4px); opacity: .9; } }
@media (prefers-reduced-motion: reduce) { .kk-lyric .lw.kw:not(.wait) { animation-duration: .01s !important; animation-iteration-count: 1 !important; } }
`;

const GRADES = {
  sad: 'radial-gradient(ellipse at 50% 30%, #5a7cc0, #0b1636)',
  love: 'radial-gradient(ellipse at 50% 40%, #ff9fb8, #6b1838)',
  heat: 'radial-gradient(ellipse at 50% 70%, #ffb05a, #5a1a08)',
  party: 'linear-gradient(120deg, #ff4fd8, #3ef2ff)',
};

const HEART = '<svg viewBox="0 0 32 29" aria-hidden="true"><path d="M16 28.5S1.5 19.6 1.5 9.6C1.5 4.9 5 1.5 9.2 1.5c2.9 0 5.4 1.6 6.8 4 1.4-2.4 3.9-4 6.8-4 4.2 0 7.7 3.4 7.7 8.1C30.5 19.6 16 28.5 16 28.5z"/></svg>';

export function createMoods() {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  const layer = document.createElement('div');
  layer.className = 'kk-fx';
  layer.setAttribute('aria-hidden', 'true');
  const grade = div('grade', layer);
  const veil = div('veil', layer);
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
  const spray = (cls, n, make) => {
    for (let i = 0; i < n; i++) {
      const p = div(cls, layer);
      const a = make(p, i);
      a.finished.then(() => p.remove(), () => p.remove());
    }
  };
  const tint = (bg, peak, hold, mode = 'normal') => {
    veil.style.background = bg;
    veil.style.mixBlendMode = mode;
    play(veil, [{ opacity: 0 }, { opacity: peak, offset: 0.15 }, { opacity: peak, offset: 0.7 }, { opacity: 0 }], { duration: hold, easing: 'ease-in-out' });
  };
  const nudge = (frames, opts) => { if (root && !still.matches) play(root, frames, typeof opts === 'number' ? { duration: opts } : opts); };

  const FX = {
    cry() {
      tint('radial-gradient(ellipse at 50% 40%, rgba(10,20,50,.25), rgba(0,4,20,.75))', 0.85, 3200);
      spray('tear', 14, (p, i) => {
        p.style.left = rnd(4, 96) + '%';
        return play(p, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: 'translateY(125vh)', opacity: 0.6 }], { duration: rnd(1400, 2200), delay: i * 110 + rnd(0, 200), easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'backwards' });
      });
    },
    fire() {
      tint('radial-gradient(ellipse at 50% 110%, rgba(255,120,30,.55), rgba(120,20,0,.1) 60%, transparent)', 1, 2600, 'screen');
      play(veil, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.5)' }, { filter: 'brightness(.8)' }, { filter: 'brightness(1.3)' }, { filter: 'brightness(1)' }], { duration: 700, iterations: 3 });
      spray('ember', 26, (p) => {
        p.style.left = rnd(10, 90) + '%'; p.style.bottom = '-2vh';
        return play(p, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${rnd(-8, 8)}vw, -${rnd(45, 90)}vh)`, opacity: 0 }], { duration: rnd(1600, 2800), delay: rnd(0, 700), easing: 'ease-out', fill: 'backwards' });
      });
    },
    love() {
      tint('radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(255,70,130,.45))', 1, 2800, 'screen');
      spray('heart', 9, (p, i) => {
        p.innerHTML = HEART;
        p.style.left = rnd(8, 92) + '%'; p.style.bottom = '-6vh';
        const s = rnd(0.6, 1.4);
        return play(p, [{ transform: `translate(0,0) scale(${s * 0.4})`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${rnd(-6, 6)}vw, -${rnd(55, 95)}vh) scale(${s}) rotate(${rnd(-25, 25)}deg)`, opacity: 0 }], { duration: rnd(2200, 3200), delay: i * 140, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'backwards' });
      });
      nudge([{ scale: 1 }, { scale: 1.015 }, { scale: 1 }], { duration: 500, easing: 'ease-out', iterations: 2 });
    },
    cold() {
      tint('radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(170,215,255,.6))', 1, 3400, 'screen');
      spray('flake', 30, (p) => {
        p.style.left = rnd(0, 100) + '%'; p.style.top = '-3vh';
        return play(p, [{ transform: 'translate(0,0)', opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: `translate(${rnd(-10, 10)}vw, 106vh)`, opacity: 0.4 }], { duration: rnd(2600, 4200), delay: rnd(0, 900), easing: 'linear', fill: 'backwards' });
      });
    },
    money() {
      tint('radial-gradient(ellipse at 50% 50%, rgba(255,215,90,.25), transparent 70%)', 1, 1800, 'screen');
      spray('glint', 12, (p) => {
        p.style.left = rnd(6, 94) + '%'; p.style.top = rnd(6, 90) + '%';
        return play(p, [{ transform: 'scale(0) rotate(0)', opacity: 1 }, { transform: 'scale(1.2) rotate(45deg)', opacity: 1, offset: 0.5 }, { transform: 'scale(0) rotate(90deg)', opacity: 0 }], { duration: 800, delay: rnd(0, 900), fill: 'backwards' });
      });
    },
    light() {
      tint('radial-gradient(ellipse at 50% 35%, rgba(255,250,225,.65), transparent 65%)', 1, 1800, 'screen');
      spray('mote', 16, (p) => {
        p.style.left = rnd(10, 90) + '%'; p.style.top = rnd(20, 80) + '%';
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
      if (root && !still.matches) play(root, [{ filter: 'blur(0px)' }, { filter: 'blur(1.6px)', offset: 0.12 }, { filter: 'blur(0px)', offset: 0.5 }], { duration: 780 });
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
    rain() {
      tint('linear-gradient(rgba(20,40,80,.45), rgba(0,10,30,.55))', 0.8, 3000);
      spray('tear', 34, (p) => {
        p.style.left = rnd(0, 100) + '%';
        p.style.height = rnd(6, 12) + 'vh';
        return play(p, [{ transform: 'translateY(0) rotate(8deg)', opacity: 0.8 }, { transform: 'translate(-12vh, 125vh) rotate(8deg)', opacity: 0.5 }], { duration: rnd(700, 1100), delay: rnd(0, 1800), easing: 'linear', fill: 'backwards' });
      });
      const b = div('bolt', layer);
      play(b, [{ opacity: 0 }, { opacity: 0.9, offset: 0.05 }, { opacity: 0, offset: 0.12 }, { opacity: 0.6, offset: 0.2 }, { opacity: 0 }], { duration: 900, delay: 300, fill: 'backwards' }).finished.then(() => b.remove(), () => b.remove());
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
      if (root && !still.matches) play(root, [{ filter: 'blur(0px)' }, { filter: 'blur(2.5px)', offset: 0.3 }, { filter: 'blur(0px)' }], { duration: 2400, easing: 'ease-in-out' });
    },
  };

  /* ---------- camera: a slow drift per section, a push-in for the chorus ---------- */

  function camera(line) {
    if (!root || still.matches) return;
    camAnim?.cancel();
    const dur = Math.max(4000, Math.min(16000, (line.duration || 4000) * 3));
    if (line.isChorus && !line.prevLine?.isChorus) {
      camAnim = play(root, [{ scale: 1 }, { scale: 1.03, offset: 0.08 }, { scale: 1.02 }], { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
    } else {
      const dx = rnd(-0.5, 0.5), dy = rnd(-0.4, 0.4), s = 1 + rnd(0.004, 0.015);
      camAnim = play(root, [{ translate: '0 0', scale: 1 }, { translate: `${dx}vw ${dy}vh`, scale: s }], { duration: dur, easing: 'ease-in-out', fill: 'forwards', direction: Math.random() < 0.5 ? 'normal' : 'reverse' });
    }
  }

  return {
    /** The engine gives us the fresh scene root each time it changes. */
    attach(el) { root = el; camAnim = null; },
    song(info) {
      const g = info?.mood && GRADES[info.mood];
      grade.style.background = g || 'none';
      grade.style.opacity = g ? '0.1' : '0';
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
      if (now - lastAny < 1.4) return;
      if (now - (last[kind] ?? -99) < (kind === 'shake' || kind === 'break' ? 2.5 : chorus ? 6 : 4)) return;
      lastAny = now; last[kind] = now;
      try { FX[kind]?.(); } catch (e) { console.error('[moods]', e); }
    },
    beat() {
      if (dance > 0 && root && !still.matches) { dance--; play(root, [{ scale: 1 }, { scale: 1.025 }, { scale: 1 }], { duration: 280, easing: 'ease-out' }); }
    },
    tick(dt) { clock += dt; },
    pause(p) {
      playing = !p;
      for (const a of layer.getAnimations({ subtree: true })) p ? a.pause() : a.play();
    },
    reset() { last = {}; lastAny = -99; dance = 0; },
  };
}
