// Silent Film: every line is an intertitle card in a flickering, scratched
// reel. Cards cut in with gate weave and the odd splice jump; the chorus
// irises in on a bigger card; instrumental gaps run a countdown leader.
import { el, css, anim, out, rand, pick, chance, sequencer, fitRows, fontReady, canvas, clamp } from './lib.js';

css('filmcards', `
.sc-filmcards { background: #0b0a08; }
.sc-filmcards .reel { position: absolute; inset: 0; display: grid; place-items: center; filter: sepia(.55) contrast(1.15) brightness(var(--flick, 1)); }
.sc-filmcards .card { position: absolute; width: min(82vw, 1000px, calc(84vh * 4 / 3)); aspect-ratio: 4 / 3; display: grid; place-items: center;
  background: radial-gradient(ellipse at center, #1b1813 0%, #0c0b09 75%); color: #f2ead8; }
.sc-filmcards .card::before { content: ''; position: absolute; inset: 5%; border: 3px double #d9cfb6; outline: 1px solid rgba(217,207,182,.45); outline-offset: 7px; }
.sc-filmcards .card .orn { position: absolute; width: 9%; aspect-ratio: 1; border: 2px solid #d9cfb6; transform: rotate(45deg); }
.sc-filmcards .card .orn::after { content: ''; position: absolute; inset: 28%; background: #d9cfb6; }
.sc-filmcards .card .orn.tl { left: 5%; top: 5%; translate: -50% -50%; } .sc-filmcards .card .orn.tr { right: 5%; top: 5%; translate: 50% -50%; }
.sc-filmcards .card .orn.bl { left: 5%; bottom: 5%; translate: -50% 50%; } .sc-filmcards .card .orn.br { right: 5%; bottom: 5%; translate: 50% 50%; }
.sc-filmcards .card .txt { width: 76%; text-align: center; font: italic 400 var(--fs, 60px)/1.18 'Playfair Display', serif; text-wrap: balance; }
.sc-filmcards .card.big .txt { font-style: normal; font-weight: 900; letter-spacing: .02em; text-transform: uppercase; }
.sc-filmcards .card .rule { position: absolute; left: 30%; right: 30%; height: 2px; background: #d9cfb6; }
.sc-filmcards .card .rule.top { top: 17%; } .sc-filmcards .card .rule.bot { bottom: 17%; }
.sc-filmcards .grain { position: absolute; inset: 0; pointer-events: none; mix-blend-mode: screen; opacity: .55; }
.sc-filmcards .vig { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,.85) 100%); }
.sc-filmcards .leader { position: absolute; width: min(60vmin, 520px); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  background: conic-gradient(rgba(242,234,216,.25) var(--sweep, 0deg), transparent 0); border: 3px solid #d9cfb6; color: #f2ead8; font: 900 min(30vmin, 260px)/1 'Playfair Display', serif; }
.sc-filmcards .leader::before, .sc-filmcards .leader::after { content: ''; position: absolute; background: #d9cfb6; }
.sc-filmcards .leader::before { left: -10%; right: -10%; top: 50%; height: 2px; } .sc-filmcards .leader::after { top: -10%; bottom: -10%; left: 50%; width: 2px; }
`);

export default function filmcards(root, ctx) {
  root.classList.add('sc-filmcards');
  const reel = el('div', 'reel', root);
  const fx = canvas(root, 'grain');
  el('div', 'vig', root);
  const seq = sequencer();
  let leaderT = 0, card = null, leader = null, weave = 0, splice = 0, kick = 0;
  const scratches = [];

  function makeCard(big) {
    const c = el('div', 'card' + (big ? ' big' : ''), reel);
    ['tl', 'tr', 'bl', 'br'].forEach((k) => el('div', 'orn ' + k, c));
    if (big) { el('div', 'rule top', c); el('div', 'rule bot', c); }
    return c;
  }

  async function onLine(line) {
    const alive = seq.next();
    const prev = card;
    if (leader) { leader.remove(); leader = null; }
    if (line.isGap) {
      if (prev) out(prev, [{ opacity: 1 }, { opacity: 0 }], 120);
      card = null;
      leader = el('div', 'leader', reel);
      let n = clamp(Math.round(line.duration / 1000), 3, 8);
      const tick = () => {
        if (!alive() || !leader) return;
        leader.textContent = n;
        leaderT = performance.now();
        if (--n > 0) setTimeout(tick, 1000);
      };
      tick();
      return;
    }
    const big = line.isChorus;
    await fontReady("'Playfair Display'", big ? 900 : 400);
    if (!alive()) return;
    const c = makeCard(big);
    const txt = el('div', 'txt', c);
    const cw = Math.min(innerWidth * 0.82, 1000, innerHeight * 0.84 * 4 / 3);
    const W = cw * 0.76, H = cw * 0.75 * 0.6;
    const text = big ? line.text : `“${line.text}”`;
    const { size } = fitRows(big ? text.toUpperCase() : text, { family: "'Playfair Display'", weight: big ? 900 : 400, maxWidth: W, maxHeight: H, maxSize: big ? 110 : 84, lineHeight: 1.18 });
    txt.style.setProperty('--fs', size + 'px');
    txt.textContent = text;
    card = c;
    // a hard cut, like a splice: the old card is simply gone
    if (prev) prev.remove();
    if (big) anim(c, [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 700, easing: 'cubic-bezier(.5,0,.2,1)' });
    else if (chance(0.35)) splice = 1; // the frame jumps as the reel catches
    anim(txt, [{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], 380);
  }

  return {
    meta: 'light',
    onLine,
    onBeat(b) { kick = b.bar === 0 ? 1 : 0.5; },
    onTick({ dt: dtS, now, beat, playing }) {
      const dt = dtS * 1000; // engine gives seconds
      const t = now / 1000;
      // projector flicker and gate weave
      kick *= Math.pow(0.02, dt / 1000);
      const flick = (playing ? 0.9 + Math.random() * 0.12 : 0.8) + kick * 0.08 * beat.level;
      reel.style.setProperty('--flick', flick.toFixed(3));
      if (leader) leader.style.setProperty('--sweep', (Math.min(1, (performance.now() - leaderT) / 1000) * 360).toFixed(1) + 'deg');
      weave = Math.sin(t * 7.3) * 1.2 + (Math.random() - 0.5) * 1.5;
      splice = Math.max(0, splice - dt / 160);
      reel.style.transform = `translate(${(Math.random() - 0.5) * 1.2}px, ${weave - splice * root.clientHeight * 0.18}px)`;
      // grain + scratches + dust
      const { g, w, h } = fx;
      g.clearRect(0, 0, w, h);
      if (!playing) return;
      g.fillStyle = 'rgba(255,248,230,0.08)';
      for (let i = 0; i < 260; i++) g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
      if (chance(0.08)) scratches.push({ x: Math.random() * w, life: rand(200, 900), a: rand(0.15, 0.4) });
      for (let i = scratches.length - 1; i >= 0; i--) {
        const s = scratches[i];
        s.life -= dt; s.x += rand(-2, 2);
        if (s.life <= 0) { scratches.splice(i, 1); continue; }
        g.fillStyle = `rgba(255,248,230,${s.a})`;
        g.fillRect(s.x, 0, 1, h);
      }
      if (chance(0.25)) {
        g.fillStyle = 'rgba(255,248,230,0.35)';
        g.beginPath(); g.arc(Math.random() * w, Math.random() * h, rand(1, 3.5), 0, 7); g.fill();
      }
      if (chance(0.03)) { g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(rand(0, w), rand(0, h), rand(4, 30), rand(1, 3)); }
    },
    onTrack() { card?.remove(); card = null; },
    destroy() { seq.cancel(); fx.destroy(); },
  };
}
