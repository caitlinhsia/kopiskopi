// Polaroids: flash! A polaroid ejects, gets shaken while it develops
// (a different crop/tint of the album art each time), and the lyric is
// written on the bottom in Sharpie. Then it's pegged onto a swaying
// clothesline; old ones slide along and drop off the end.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, write, fitRows, fontReady, clamp } from './lib.js';

css('polaroid', `
.sc-polaroid { background: radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--accent) 30%, #3a302a), #15110e 80%); }
.sc-polaroid::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(255,255,255,.02) 0 2px, transparent 2px 120px); }
.sc-polaroid .line { position: absolute; left: 0; top: 0; width: 100%; height: 30%; overflow: visible; z-index: 1; }
.sc-polaroid .pol { position: absolute; left: 0; top: 0; width: var(--pw); padding: calc(var(--pw) * .055) calc(var(--pw) * .055) calc(var(--pw) * .26);
  background: #fbfaf4; box-shadow: 0 14px 30px rgba(0,0,0,.45); transition: translate 1s cubic-bezier(.3,1.2,.4,1), transform 1s cubic-bezier(.3,1.2,.4,1); z-index: 2; transform-origin: 50% 0; }
.sc-polaroid .pol .sway { position: absolute; inset: 0; }
.sc-polaroid .photo { width: 100%; aspect-ratio: 1; background-color: #222; background-repeat: no-repeat; position: relative; overflow: hidden;
  transition: filter var(--dev, 2.5s) ease-out; filter: brightness(.15) sepia(1) contrast(.4) blur(8px); }
.sc-polaroid .photo.dev { filter: var(--final, none); }
.sc-polaroid .photo::after { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(255,255,255,.18), transparent 40%); }
.sc-polaroid .cap { position: absolute; left: 6%; right: 6%; bottom: 2%; height: 22%; display: flex; align-items: center; }
.sc-polaroid .ink { width: 100%; text-align: center; font: 700 var(--fs, 24px)/1.0 'Caveat', cursive; color: #1d2340; transform: rotate(-1.5deg); }
.sc-polaroid .peg { position: absolute; left: 50%; top: -6%; width: 7%; height: 16%; margin-left: -3.5%; background: linear-gradient(90deg, #c49a6c, #e3c08f, #b0855a); border-radius: 2px; box-shadow: 1px 2px 3px rgba(0,0,0,.4); opacity: 0; transition: opacity .3s; }
.sc-polaroid .pol.hung .peg { opacity: 1; }
.sc-polaroid .flash { position: absolute; inset: 0; background: #fff; pointer-events: none; opacity: 0; z-index: 5; }
`);

const FINALS = ['none', 'grayscale(1) contrast(1.2)', 'saturate(1.6) contrast(1.1)', 'sepia(.5) saturate(1.2)', 'hue-rotate(25deg) saturate(1.3)', 'hue-rotate(-30deg)', 'contrast(1.3) brightness(1.05)'];

export default function polaroid(root, ctx) {
  root.classList.add('sc-polaroid');
  const lineSvg = el('div', 'line', root);
  lineSvg.innerHTML = '<svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M -2 22 Q 50 52 102 22" stroke="#d8cfc0" stroke-width=".5" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:2px"/></svg>';
  const flash = el('div', 'flash', root);
  const seq = sequencer();
  let hung = [], live = null, PW = 200;

  function size() {
    PW = clamp(Math.min(root.clientWidth * 0.32, root.clientHeight * 0.44), 140, 360);
    root.style.setProperty('--pw', PW + 'px');
    layoutHung();
  }

  // Positions along the sagging line (matches the SVG quad curve).
  function linePoint(t) {
    const W = root.clientWidth, H = root.clientHeight * 0.3;
    const x = t * W;
    const y = ((1 - t) * (1 - t) * 22 + 2 * (1 - t) * t * 52 + t * t * 22) / 100 * H;
    return { x, y };
  }
  function layoutHung() {
    const n = hung.length;
    hung.forEach((p, i) => {
      const t = 0.14 + (0.72 * (i + 0.5)) / Math.max(4, n);
      const { x, y } = linePoint(t);
      const s = 0.55;
      p._x = x - (PW * s) / 2;
      p.style.translate = `${p._x}px ${y - PW * 0.02}px`;
      p.style.transform = `rotate(${p._rot}deg) scale(${s})`;
    });
  }

  function hang(p) {
    p.classList.add('hung');
    p.querySelector('.photo')?.classList.add('dev');
    p._rot = rand(-6, 6);
    hung.push(p);
    if (hung.length > 5) {
      const gone = hung.shift();
      gone.classList.remove('hung');
      const m = gone.style.transform;
      gone.style.transition = 'none';
      out(gone, [{ translate: gone.style.translate, transform: m }, { translate: `${(gone._x || 0) - 60}px ${root.clientHeight}px`, transform: m + ' rotate(-60deg)' }],
        { duration: 1300, easing: 'cubic-bezier(.5,0,.9,.5)' });
    }
    layoutHung();
    // pendulum sway
    p.animate([{ rotate: '0deg' }, { rotate: `${rand(1.5, 3)}deg` }, { rotate: '0deg' }, { rotate: `${-rand(1.5, 3)}deg` }, { rotate: '0deg' }],
      { duration: rand(3500, 5500), iterations: Infinity, easing: 'ease-in-out', delay: 900 });
  }

  async function onLine(line) {
    const alive = seq.next();
    if (live) { hang(live); live = null; }
    if (line.isGap) {
      anim(lineSvg, [{ transform: 'translateY(0)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 900, fill: 'none' });
      return;
    }
    // flash!
    anim(flash, [{ opacity: 0.95 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
    const p = el('div', 'pol', root);
    const photo = el('div', 'photo', p);
    el('div', 'peg', p);
    const cap = el('div', 'cap', p);
    const art = ctx.track?.artUrl;
    if (art) {
      photo.style.backgroundImage = `url("${art}")`;
      const z = line.isChorus ? 100 : pick([100, 140, 180, 240]);
      photo.style.backgroundSize = `${z}%`;
      photo.style.backgroundPosition = `${rand(0, 100)}% ${rand(0, 100)}%`;
      if (chance(0.3)) photo.style.transform = 'scaleX(-1)';
    }
    photo.style.setProperty('--final', line.isChorus ? 'saturate(1.4) contrast(1.1)' : pick(FINALS));
    photo.style.setProperty('--dev', `${clamp(line.duration * 0.6, 800, 4000)}ms`);

    const W = root.clientWidth, H = root.clientHeight;
    const cx = W / 2 - PW / 2 + rand(-W * 0.06, W * 0.06), cy = H * 0.36;
    const rot = rand(-5, 5);
    p.style.transition = 'none';
    p.style.translate = `${cx}px ${H + 40}px`;
    p.style.transform = `rotate(${rot * 3}deg)`;
    p.offsetWidth;
    p.style.transition = '';
    p.style.translate = `${cx}px ${cy}px`;
    p.style.transform = `rotate(${rot}deg)`;
    live = p;
    await sleep(500);
    if (!alive()) return;
    photo.classList.add('dev');
    // shake it like a polaroid picture
    anim(p, [{ rotate: '0deg' }, { rotate: '5deg' }, { rotate: '-5deg' }, { rotate: '4deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 650, fill: 'none' });
    await fontReady("'Caveat'", 700);
    if (!alive()) return;
    const { size } = fitRows(line.text, { family: "'Caveat'", weight: 700, maxWidth: PW * 0.85, maxHeight: PW * 0.2, maxSize: PW * 0.13, lineHeight: 1 });
    cap.style.setProperty('--fs', size + 'px');
    write(cap, line.text, { cls: 'ink', duration: clamp(line.duration * 0.4, 400, 1800), maxWidth: PW * 0.87, alive });
  }

  const ro = new ResizeObserver(size);
  ro.observe(root);
  size();

  return {
    meta: 'light',
    onBeat(b) {
      if (b.bar !== 0) return;
      anim(lineSvg, [{ translate: '0 0' }, { translate: `0 ${3 + b.level * 5}px` }, { translate: '0 0' }], { duration: 420, easing: 'ease-out', fill: 'none' });
      hung.forEach((h, i) => h.animate([{ top: '0px' }, { top: `${2 + b.level * 6}px` }, { top: '0px' }], { duration: 420, delay: i * 25, easing: 'ease-out' }));
    },
    onTrack() { hung.forEach((h) => h.remove()); hung = []; live?.remove(); live = null; },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
