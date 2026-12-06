// Sticky Notes: each line is a Post-it slapped onto a corkboard, then
// scribbled on. Old notes curl and eventually fall off (the pin pops out).
// When the chorus comes round again, the same note gets pulled to the front
// and marked up instead of a new one.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer, write, fitRows, fontReady, clamp } from './lib.js';

css('sticky', `
.sc-sticky { background:
  radial-gradient(circle at 20% 30%, rgba(0,0,0,.12) 1px, transparent 2px) 0 0 / 7px 9px,
  radial-gradient(circle at 70% 60%, rgba(255,255,255,.12) 1px, transparent 2px) 0 0 / 11px 8px,
  radial-gradient(circle at 40% 80%, rgba(80,40,10,.25) 1.5px, transparent 2.5px) 0 0 / 13px 15px,
  linear-gradient(135deg, #c39462, #a8763f); }
.sc-sticky::after { content: ''; position: absolute; inset: 0; box-shadow: inset 0 0 0 18px #6b4527, inset 0 0 0 22px #4a2e18, inset 0 0 80px rgba(0,0,0,.4); pointer-events: none; }
.sc-sticky .note { position: absolute; width: var(--n); height: var(--n); padding: calc(var(--n) * .1); display: flex; align-items: center; justify-content: center;
  background: var(--c); box-shadow: 0 2px 2px rgba(0,0,0,.15), 0 12px 18px -8px rgba(0,0,0,.45); transform-origin: 50% 8%;
  background-image: linear-gradient(rgba(0,0,0,.06), transparent 18%); transition: filter .6s, box-shadow .6s; }
.sc-sticky .note.old { filter: saturate(.75) brightness(.95); box-shadow: 0 2px 2px rgba(0,0,0,.12), 8px 18px 16px -10px rgba(0,0,0,.45); }
.sc-sticky .note.old::after { content: ''; position: absolute; right: 0; bottom: 0; width: 22%; height: 22%;
  background: linear-gradient(135deg, transparent 45%, rgba(0,0,0,.18) 50%, color-mix(in srgb, var(--c) 85%, #fff) 55%); }
.sc-sticky .ink { width: 100%; font: 400 var(--fs, 30px)/1.08 var(--font); color: #1e2433; text-align: center; transform: rotate(var(--tilt, -2deg)); }
.sc-sticky .pin { position: absolute; left: 50%; top: 4%; width: 18px; height: 18px; margin-left: -9px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #ff8a7a, #c4262b 60%, #7a1010); box-shadow: 2px 4px 4px rgba(0,0,0,.4); z-index: 2; }
.sc-sticky .tape { position: absolute; left: 50%; top: -12px; width: 40%; height: 26px; margin-left: -20%; background: rgba(255,250,230,.55);
  box-shadow: 0 1px 2px rgba(0,0,0,.1); transform: rotate(var(--tr, -3deg)); }
.sc-sticky .mark { position: absolute; font: 400 calc(var(--n) * .16) 'Permanent Marker'; color: #d6262b; }
.sc-sticky .scribble { position: absolute; left: 10%; right: 10%; bottom: 12%; height: 14%; overflow: visible; }
`);

const COLORS = ['#fff27a', '#ff9fc1', '#9fe6ff', '#b6f28c', '#ffc46b', '#d5b8ff'];
const FONTS = ["'Permanent Marker'", "'Caveat'", "'Rock Salt'"];

export default function sticky(root, ctx) {
  root.classList.add('sc-sticky');
  const seq = sequencer();
  const notes = []; // {el, text, slot}
  const slots = [];
  let slotUse = [];

  function buildSlots() {
    const W = root.clientWidth, H = root.clientHeight;
    const n = clamp(Math.min(W / 4.2, H / 2.8), 120, 300);
    root.style.setProperty('--n', n + 'px');
    const cols = Math.max(2, Math.floor((W - 60) / (n * 1.05))), rows = Math.max(2, Math.floor((H - 60) / (n * 1.05)));
    slots.length = 0;
    const ox = (W - cols * n * 1.05) / 2, oy = (H - rows * n * 1.05) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push({ x: ox + c * n * 1.05, y: oy + r * n * 1.05 });
    slotUse = slots.map(() => -1);
    return n;
  }
  let N = buildSlots();

  function freeSlot(stamp) {
    let best = 0;
    slotUse.forEach((u, i) => { if (u < slotUse[best] || (u === slotUse[best] && chance(0.5))) best = i; });
    slotUse[best] = stamp;
    return best;
  }

  function dropNote(n) {
    const pin = n.el.querySelector('.pin');
    if (pin) out(pin, [{ transform: 'translate(0,0)' }, { transform: `translate(${rand(-60, 60)}px, -40px) rotate(200deg)`, opacity: 0 }], 500);
    out(n.el, [{ transform: n.el.style.transform }, { transform: n.el.style.transform + ' rotate(20deg)', offset: 0.2 }, { transform: `translate(${rand(-80, 80)}px, ${root.clientHeight}px) rotate(${rand(-90, 90)}deg)` }],
      { duration: 1400, delay: 200, easing: 'cubic-bezier(.5,0,.9,.5)' });
  }

  async function onLine(line) {
    const alive = seq.next();
    notes.forEach((n) => n.el.classList.add('old'));

    // chorus again: pull the existing note forward and mark it up
    const existing = line.repeat > 0 && notes.find((n) => n.text === line.text && n.el.isConnected);
    if (existing) {
      const e = existing.el;
      e.classList.remove('old');
      root.appendChild(e);
      anim(e, [{ transform: e.style.transform }, { transform: e.style.transform + ' scale(1.12) rotate(4deg)', offset: 0.3 }, { transform: e.style.transform + ' scale(1.12) rotate(-3deg)', offset: 0.6 }, { transform: e.style.transform }], { duration: 700, fill: 'none' });
      const marks = e.querySelectorAll('.mark').length;
      const m = el('div', 'mark', e, pick(['✓', '★', '!!', '♥', `x${line.repeat + 1}`]));
      Object.assign(m.style, { right: `${4 + marks * 12}%`, top: `${rand(4, 20)}%`, transform: `rotate(${rand(-20, 20)}deg)` });
      anim(m, [{ transform: m.style.transform + ' scale(3)', opacity: 0 }, { transform: m.style.transform, opacity: 1 }], 300);
      return;
    }

    if (notes.length >= Math.min(slots.length, 10)) dropNote(notes.shift());
    const slot = freeSlot(line.index);
    const { x, y } = slots[slot];
    const note = el('div', 'note', root);
    const color = line.isChorus ? '#ff7ab0' : pick(COLORS);
    note.style.setProperty('--c', color);
    const rot = rand(-7, 7);
    const tx = x + rand(-N * 0.08, N * 0.08), ty = y + rand(-N * 0.08, N * 0.08);
    note.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
    if (chance(0.6)) el('div', 'pin', note); else { const t = el('div', 'tape', note); t.style.setProperty('--tr', `${rand(-6, 6)}deg`); }
    notes.push({ el: note, text: line.text, slot });

    // slap!
    anim(note, [
      { transform: `translate(${tx}px, ${ty - 60}px) rotate(${rot + rand(-15, 15)}deg) scale(1.5)`, opacity: 0, boxShadow: '0 60px 50px rgba(0,0,0,.3)' },
      { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(.96, .92)`, opacity: 1, offset: 0.65 },
      { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(1.02)`, offset: 0.82 },
      { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(1)`, opacity: 1 },
    ], { duration: 420, easing: 'cubic-bezier(.5,0,.6,1.3)', fill: 'none' });
    setTimeout(() => notes.forEach((n) => n.el !== note && anim(n.el, [{ translate: '0 0' }, { translate: `${rand(-1.5, 1.5)}px 1px` }, { translate: '0 0' }], { duration: 160, fill: 'none' })), 260);

    const font = line.isGap ? "'Permanent Marker'" : pick(FONTS);
    note.style.setProperty('--font', font);
    note.style.setProperty('--tilt', `${rand(-4, 3)}deg`);
    await fontReady(font);
    await sleep(300);
    if (!alive()) return;
    const text = line.isGap ? pick(['♪ ♫', '~ ♪ ~', '(guitar solo)', '♫♫♫']) : line.text;
    const box = N * 0.8;
    const { size } = fitRows(text, { family: font, maxWidth: box, maxHeight: box, maxSize: N * 0.28, lineHeight: 1.08 });
    note.style.setProperty('--fs', size + 'px');
    write(note, text, { cls: 'ink', duration: clamp(line.duration * 0.45, 400, 2000), maxWidth: box, alive });
    if (line.isChorus && !line.repeat) {
      const m = el('div', 'mark', note, '★');
      Object.assign(m.style, { left: '6%', top: '6%' });
    }
  }

  const ro = new ResizeObserver(() => { N = buildSlots(); });
  ro.observe(root);

  return {
    meta: 'light',
    onBeat(b) {
      if (b.bar !== 0) return;
      notes.forEach((n) => n.el.classList.contains('old') && n.el.animate([{ translate: '0 0' }, { translate: `${(Math.random() - 0.5) * 3 * b.level}px ${-1.5 * b.level}px` }, { translate: '0 0' }], { duration: 260 }));
    },
    onTrack() { notes.splice(0).forEach((n) => n.el.remove()); slotUse = slots.map(() => -1); },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
