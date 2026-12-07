// Love Letter: cream stationery on a desk under a lamp. Each line is
// written large in ink, the fountain pen moving along to each word as it's
// sung; the line before stays above it, drying paler. Chorus lines are in
// red ink, and the letter is signed with a wax seal at each gap.
import { el, css, anim, rand, sequencer, fontReady, room, lyric } from './lib.js';

const FAM = "'Playfair Display', Georgia, serif";

css('loveletter', `
.sc-loveletter .desk { position: absolute; inset: 0; background:
  repeating-linear-gradient(88deg, rgba(0,0,0,.08) 0 2px, transparent 2px 14px, rgba(255,255,255,.025) 14px 16px, transparent 16px 40px),
  linear-gradient(170deg, #4a2a17, #2b170b); }
.sc-loveletter .sheet { position: absolute; left: 50%; top: 50%; width: var(--sw); height: var(--sh); translate: -50% -50%; rotate: -1.2deg;
  padding: calc(var(--sw) * .07) calc(var(--sw) * .08); display: flex; flex-direction: column;
  background: radial-gradient(ellipse at 30% 15%, #fffbf2, #f6ecd6 70%, #ecdcbb); color: #1d2547;
  box-shadow: 0 2px 2px rgba(0,0,0,.2), 0 calc(var(--sw) * .03) calc(var(--sw) * .06) rgba(0,0,0,.5); }
.sc-loveletter .sheet::before { content: ''; position: absolute; inset: 3.2%; border: 1px solid rgba(160,118,60,.4); pointer-events: none; }
.sc-loveletter .sheet::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(0deg, transparent 0 calc(var(--sh) / 14 - 1px), rgba(120,140,190,.12) calc(var(--sh) / 14 - 1px) calc(var(--sh) / 14)); }
.sc-loveletter .salute { font: italic 400 calc(var(--sw) * .036) / 1 ${FAM}; opacity: .75; }
.sc-loveletter .was { margin-top: 3%; min-height: 0; font: italic 400 calc(var(--sw) * .034) / 1.25 ${FAM}; color: #1d2547; opacity: .38; text-wrap: balance; max-height: 22%; overflow: hidden; }
.sc-loveletter .txt { flex: 1; margin-top: 2%; font-style: italic; --ljust: flex-start; --lalign: left; --ghost: 0; }
.sc-loveletter .txt .lw:not(.wait) { animation: kk-ll-ink .34s ease-out; }
@keyframes kk-ll-ink { from { clip-path: inset(-10% 100% -10% 0); opacity: .6; } to { clip-path: inset(-10% -4% -10% 0); opacity: 1; } }
.sc-loveletter .txt.chorus { color: #9d1027; }
.sc-loveletter .pen { position: absolute; left: 0; top: 0; width: calc(var(--sw) * .3); height: calc(var(--sw) * .03); transform-origin: 0 50%; pointer-events: none; z-index: 3;
  transition: translate .22s cubic-bezier(.3,.8,.3,1); rotate: -38deg; filter: drop-shadow(calc(var(--sw) * .02) calc(var(--sw) * .03) calc(var(--sw) * .015) rgba(0,0,0,.4)); }
.sc-loveletter .pen i { position: absolute; inset: 0; border-radius: 0 40% 40% 0; background: linear-gradient(#2c2c34, #0d0d12 60%, #24242c); }
.sc-loveletter .pen b { position: absolute; left: -12%; top: 18%; width: 14%; height: 64%; background: linear-gradient(#e9c873, #a87b26); clip-path: polygon(0 50%, 100% 0, 100% 100%); }
.sc-loveletter .pen u { position: absolute; left: 40%; top: -10%; width: 3%; height: 120%; background: #d8b562; }
.sc-loveletter .seal { position: absolute; right: 9%; bottom: 8%; width: calc(var(--sw) * .13); aspect-ratio: 1; border-radius: 47% 53% 50% 50%; display: grid; place-items: center;
  background: radial-gradient(circle at 38% 32%, #e0474c, #9e1420 55%, #6b0a12); box-shadow: 0 3px 6px rgba(0,0,0,.4), inset 0 0 0 calc(var(--sw) * .012) rgba(0,0,0,.15);
  color: rgba(60,0,8,.55); font: italic 900 calc(var(--sw) * .06) / 1 ${FAM}; }
`);

export default function loveletter(root, ctx) {
  root.classList.add('sc-loveletter');
  const { stage } = room(root, { floor: false, light: ['72%', '-8%'], lightColor: 'rgba(255, 205, 140, .42)', vignette: 0.7 });
  el('div', 'desk', stage);
  const sheet = el('div', 'sheet', stage);
  const salute = el('div', 'salute', sheet, 'My dearest,');
  const was = el('div', 'was', sheet);
  const txt = el('div', 'txt', sheet);
  const pen = el('div', 'pen', stage);
  el('i', null, pen); el('b', null, pen); el('u', null, pen);
  const seq = sequencer();
  let lyr = null, said = -1, seal = null, prevText = '';

  const size = () => {
    const W = root.clientWidth, H = root.clientHeight;
    const w = Math.min(W * (W < H ? 0.92 : 0.7), H * 1.2);
    root.style.setProperty('--sw', Math.round(w) + 'px');
    root.style.setProperty('--sh', Math.round(Math.min(H * 0.86, w * 1.1)) + 'px');
  };
  size();
  const ro = new ResizeObserver(() => { size(); });
  ro.observe(root);

  function movePen(i) {
    const s = lyr?.spans[i];
    if (!s) return;
    const r = s.getBoundingClientRect(), b = root.getBoundingClientRect();
    pen.style.translate = `${r.right - b.left}px ${r.bottom - b.top - r.height * 0.15}px`;
  }

  async function onLine(line) {
    const alive = seq.next();
    if (line.isGap) {
      if (!seal) {
        seal = el('div', 'seal', sheet, 'k');
        anim(seal, [{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(.94)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.9,.3,1)' });
      }
      return;
    }
    if (seal) { const s = seal; seal = null; anim(s, [{ opacity: 1 }, { opacity: 0 }], 300).finished.then(() => s.remove()); }
    // the last line moves up and dries
    was.textContent = prevText;
    prevText = line.text;
    salute.textContent = line.isChorus ? 'And again, darling,' : 'My dearest,';
    await fontReady(FAM, 400);
    if (!alive()) return;
    lyr = lyric(txt, line, { family: FAM, weight: 400, lineHeight: 1.12, maxSize: 130, fill: 0.96, gap: 0.26 });
    anim(txt, [{ opacity: 0.4 }, { opacity: 1 }], 260);
    if (said >= 0) { lyr.light(said); movePen(said); } else if (lyr.spans[0]) {
      const r = lyr.spans[0].getBoundingClientRect(), b = root.getBoundingClientRect();
      pen.style.translate = `${r.left - b.left}px ${r.bottom - b.top}px`;
    }
  }

  return {
    meta: 'light',
    onLine(l) { said = -1; return onLine(l); },
    onWord({ index }) { said = index; lyr?.light(index); movePen(index); },
    onReset() { txt.textContent = ''; was.textContent = ''; },
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
