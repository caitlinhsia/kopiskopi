// Fortune Cookie: a cookie on a red lacquer table. Each line, it cracks in
// two and the paper slip pulls out with the line printed on it, lucky
// numbers and all. Old slips get flicked onto a pile. Chorus = a golden
// cookie; gaps = a fresh cookie wobbles, waiting.
import { el, css, anim, rand, randi, sequencer, fitRows, fontReady, clamp, trim } from './lib.js';

css('fortune', `
.sc-fortune { background: radial-gradient(ellipse at 50% 35%, #b4231d, #6f0f0d 70%, #3d0807); overflow: hidden; }
.sc-fortune::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(92deg, rgba(0,0,0,.06) 0 3px, transparent 3px 11px); }
.sc-fortune .rim { position: absolute; inset: 2.4vmin; border: .5vmin solid rgba(230,180,80,.5); border-radius: 1vmin; pointer-events: none; }
.sc-fortune .cookie { position: absolute; left: 50%; top: 70%; width: clamp(110px, 24vmin, 240px); aspect-ratio: 1.4; translate: -50% -50%; z-index: 2; }
.sc-fortune .half { position: absolute; top: 0; width: 56%; height: 100%; }
.sc-fortune .half svg { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 1.2vmin 1vmin rgba(40,0,0,.45)); }
.sc-fortune .half.l { left: 0; transform-origin: 90% 70%; } .sc-fortune .half.r { right: 0; transform-origin: 10% 70%; }
.sc-fortune .crumb { position: absolute; width: 1vmin; height: .8vmin; border-radius: 40%; background: #d9a24d; z-index: 3; }
.sc-fortune .slip { position: absolute; left: 50%; top: 34%; translate: -50% -50%; z-index: 4; width: max-content; padding: .45em 1.2em .55em; background: #fbf8ef; color: #b5201c; text-align: center;
  font: 700 var(--fs, 40px)/1.12 'Courier Prime', monospace; white-space: nowrap; box-shadow: 0 .8vmin 1.6vmin rgba(40,0,0,.4); }
.sc-fortune .slip small { display: block; margin-top: .5em; font: 400 calc(var(--fs) * .32) 'DM Mono', monospace; letter-spacing: .2em; color: #7a6a5a; }
.sc-fortune .slip.gold { background: #fff6d6; color: #8c5a00; }
.sc-fortune .pile { position: absolute; right: 5%; bottom: 8%; width: 30vmin; height: 20vmin; }
.sc-fortune .pile .slip { position: absolute; left: 50%; top: 50%; font-size: 10px; --fs: 10px; z-index: 1; filter: brightness(.9); }
`);

const COOKIE = (gold) => `<svg viewBox="0 0 60 70"><path d="M58 8 C 30 0 4 14 2 40 C 0 58 18 70 40 64 C 30 56 26 44 34 36 C 42 28 52 30 58 34 Z" fill="${gold ? '#f0c445' : '#e3a650'}"/><path d="M58 8 C 34 4 12 18 10 40 C 8 54 22 64 40 64" fill="none" stroke="${gold ? '#c99212' : '#b9772c'}" stroke-width="2.5" opacity=".7"/><path d="M50 18 C 36 18 22 28 20 42" fill="none" stroke="rgba(255,240,200,.55)" stroke-width="3" stroke-linecap="round"/></svg>`;

export default function fortune(root, ctx) {
  root.classList.add('sc-fortune');
  el('div', 'rim', root);
  const pile = el('div', 'pile', root);
  const seq = sequencer();
  let cookie = null, slip = null, n = 0;

  function makeCookie(gold) {
    const c = el('div', 'cookie', root);
    const l = el('div', 'half l', c), r = el('div', 'half r', c);
    l.innerHTML = COOKIE(gold); r.innerHTML = COOKIE(gold);
    r.firstChild.style.transform = 'scaleX(-1)';
    anim(c, [{ transform: 'translateY(-60vh) rotate(-30deg)' }, { transform: 'translateY(0) rotate(4deg)', offset: 0.7 }, { transform: 'translateY(0) rotate(0)' }], { duration: 420, easing: 'cubic-bezier(.4,0,.6,1)' });
    return { c, l, r };
  }

  function crack(ck) {
    anim(ck.l, [{ transform: 'rotate(0) translateX(0)' }, { transform: 'rotate(-28deg) translateX(-30%)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    anim(ck.r, [{ transform: 'rotate(0) translateX(0)' }, { transform: 'rotate(28deg) translateX(30%)' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)' });
    const rr = ck.c.getBoundingClientRect(), base = root.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const cr = el('div', 'crumb', root);
      Object.assign(cr.style, { left: rr.left - base.left + rr.width / 2 + 'px', top: rr.top - base.top + rr.height * 0.5 + 'px' });
      anim(cr, [{ transform: 'translate(0,0)' }, { transform: `translate(${rand(-120, 120)}px, ${rand(-80, -20)}px)`, offset: 0.4 }, { transform: `translate(${rand(-160, 160)}px, ${rand(20, 90)}px) rotate(${rand(360)}deg)`, opacity: 0 }], { duration: 800, easing: 'ease-out' }).finished.then(() => cr.remove());
    }
  }

  function toPile(s) {
    s.getAnimations().forEach((a) => a.cancel());
    const fs = parseFloat(s.style.getPropertyValue('--fs')) || 40;
    const scale = clamp(13 / fs, 0.15, 0.6);
    pile.appendChild(s);
    const rot = rand(-25, 25);
    anim(s, [{ transform: `translate(-30vw, -30vh) scale(1) rotate(0)`, opacity: 1 }, { transform: `translate(${rand(-30, 30)}px, ${rand(-20, 20)}px) scale(${scale}) rotate(${rot}deg)`, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' });
    trim(pile, 7, '.slip');
  }

  async function onLine(l) {
    const alive = seq.next();
    if (slip) { toPile(slip); slip = null; }
    if (cookie) { const old = cookie.c; anim(old, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(4vh)' }], 260).finished.then(() => old.remove()); cookie = null; }
    cookie = makeCookie(l.isChorus);
    if (l.isGap) {
      anim(cookie.c, [{ rotate: '0deg' }, { rotate: '-6deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 700, delay: 500, iterations: 3 });
      return;
    }
    await fontReady("'Courier Prime'", 700);
    if (!alive()) return;
    const W = root.clientWidth * 0.62, H = root.clientHeight * 0.26;
    const { size, rows } = fitRows(l.text, { family: "'Courier Prime'", weight: 700, maxWidth: W, maxHeight: H, maxSize: Math.min(H * 0.5, 64), lineHeight: 1.12 });
    setTimeout(() => {
      if (!alive()) return;
      crack(cookie);
      const s = el('div', 'slip' + (l.isChorus ? ' gold' : ''), root);
      s.style.setProperty('--fs', size + 'px');
      rows.forEach((r, i) => { if (i) el('br', '', s); s.append(r); });
      n++;
      el('small', '', s, `Lucky numbers ${[0, 0, 0, 0].map(() => randi(1, 49)).join(' ')}`);
      anim(s, [
        { transform: 'translateY(34vh) scale(.3)', clipPath: 'inset(0 46% 0 46%)' },
        { transform: 'translateY(0) scale(1)', clipPath: 'inset(0 46% 0 46%)', offset: 0.45 },
        { transform: 'translateY(0) scale(1)', clipPath: 'inset(0 0 0 0)' },
      ], { duration: 650, easing: 'cubic-bezier(.3,.8,.3,1)' });
      s.style.rotate = rand(-2, 2) + 'deg';
      slip = s;
    }, 420);
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { if (b.bar === 0 && slip) anim(slip, [{ scale: 1.02 }, { scale: 1 }], 200); },
    onTrack() { slip?.remove(); slip = null; pile.textContent = ''; },
    destroy() { seq.cancel(); },
  };
}
