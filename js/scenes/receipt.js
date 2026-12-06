// Receipt Printer: a thermal printer feeds a receipt upward. Each lyric
// prints as an item with a price; chorus lines print double-height as a
// REFILL. Instrumentals print dashes; long receipts get torn off and fall.
import { el, css, anim, out, sleep, rand, pick, chance, sequencer } from './lib.js';

css('receipt', `
.sc-receipt { background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 25%, #e9e1d3), #cbbfac); }
.sc-receipt::before { content: ''; position: absolute; inset: 0; background: radial-gradient(rgba(0,0,0,.05) 1px, transparent 1.2px) 0 0 / 5px 5px; }
.sc-receipt .printer { position: absolute; left: 50%; bottom: 0; width: min(560px, 86vw); height: 20vh; transform: translateX(-50%); z-index: 3;
  background: linear-gradient(#3a3a3e, #19191c); border-radius: 22px 22px 0 0; box-shadow: 0 -10px 40px rgba(0,0,0,.35), inset 0 2px 0 rgba(255,255,255,.15); }
.sc-receipt .slot { position: absolute; left: 7%; right: 7%; top: 14px; height: 10px; border-radius: 5px; background: #050505; box-shadow: inset 0 3px 4px #000; }
.sc-receipt .brand { position: absolute; left: 8%; bottom: 30%; font: 500 12px 'DM Mono'; letter-spacing: .3em; color: #888; }
.sc-receipt .pled { position: absolute; right: 9%; bottom: 33%; width: 10px; height: 10px; border-radius: 50%; background: #2c5; box-shadow: 0 0 8px #2c5; opacity: .25; transition: opacity .08s; }
.sc-receipt .pled.busy { opacity: 1 !important; }
.sc-receipt .pled.busy { background: #fb3; box-shadow: 0 0 10px #fb3; }
.sc-receipt .paperwrap { position: absolute; left: 50%; bottom: calc(20vh - 18px); width: min(440px, 72vw); transform: translateX(-50%); z-index: 2;
  transform-origin: 50% 100%; animation: rc-sway 5s ease-in-out infinite; }
@keyframes rc-sway { 50% { transform: translateX(-50%) rotate(-.8deg) skewX(-.5deg); } }
.sc-receipt .paper { position: relative; background: #fbfaf6; color: #2a2a2a; font: 400 var(--rfs, 26px)/1.05 'VT323', monospace; padding: 26px 26px 12px;
  box-shadow: 0 10px 30px rgba(0,0,0,.18); }
.sc-receipt .paper::before { content: ''; position: absolute; left: 0; right: 0; top: -10px; height: 10px;
  background: linear-gradient(135deg, transparent 50%, #fbfaf6 50%) 0 0 / 14px 10px, linear-gradient(225deg, transparent 50%, #fbfaf6 50%) 0 0 / 14px 10px; }
.sc-receipt .paper::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgba(0,0,0,.08), transparent 20%); }
.sc-receipt .r { display: flex; gap: 12px; justify-content: space-between; white-space: pre-wrap; }
.sc-receipt .r .t { flex: 1; }
.sc-receipt .r.center { justify-content: center; text-align: center; }
.sc-receipt .r.big { font-size: 1.7em; line-height: 1; font-weight: 700; letter-spacing: .02em; }
.sc-receipt .r.bold .t { text-shadow: .5px 0 0 currentColor, -.5px 0 0 currentColor; }
.sc-receipt .r.faint { opacity: .6; }
.sc-receipt .barcode { font: 400 calc(var(--rfs, 26px) * 2.4) 'Libre Barcode 39', cursive; text-align: center; line-height: 1; }
.sc-receipt .torn { position: absolute; z-index: 1; }
`);

const money = (n) => '$' + n.toFixed(2);

export default function receipt(root, ctx) {
  root.classList.add('sc-receipt');
  const wrap = el('div', 'paperwrap', root);
  let paper = el('div', 'paper', wrap);
  const printer = el('div', 'printer', root);
  el('div', 'slot', printer);
  el('div', 'brand', printer, 'THERM-80  ·  KOPISKOPI');
  const led = el('div', 'pled', printer);
  const seq = sequencer();
  let total = 0, items = 0, queue = Promise.resolve();

  function size() {
    const w = wrap.clientWidth || 400;
    root.style.setProperty('--rfs', Math.max(16, Math.min(30, w / 15)) + 'px');
  }

  // Print rows one by one: feed the paper up, then reveal the row line by line.
  function print(rows, alive = () => true) {
    queue = queue.then(async () => {
      led.classList.add('busy');
      for (const r of rows) {
        if (!alive()) break;
        const row = el('div', 'r ' + (r.cls || ''), paper);
        if (r.html) row.innerHTML = r.html; else { el('span', 't', row, r.t); if (r.p) el('span', 'p', row, r.p); }
        const h = row.offsetHeight;
        anim(wrap, [{ transform: `translateX(-50%) translateY(${h}px)` }, { transform: 'translateX(-50%) translateY(0)' }], { duration: Math.max(90, h * 4), easing: 'steps(6)', fill: 'none' });
        anim(row, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: Math.max(90, h * 4), easing: 'steps(6)' });
        await sleep(Math.max(90, h * 4) + 20);
      }
      while (paper.children.length > 60) paper.firstChild.remove();
      led.classList.remove('busy');
    });
    return queue;
  }

  function tear() {
    const old = paper;
    const r = old.getBoundingClientRect(), rr = root.getBoundingClientRect();
    root.appendChild(old);
    old.classList.add('torn');
    Object.assign(old.style, { left: r.left - rr.left + 'px', top: r.top - rr.top + 'px', width: r.width + 'px' });
    out(old, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${rand(-200, 200)}px, ${rr.height}px) rotate(${rand(-50, 50)}deg)`, opacity: 0.7 }], { duration: 1600, easing: 'cubic-bezier(.5,0,.8,.6)' });
    paper = el('div', 'paper', wrap);
  }

  function header(track) {
    const d = new Date();
    return [
      { cls: 'center big', t: (track.artists || 'KOPITIAM').toUpperCase().slice(0, 22) },
      { cls: 'center faint', t: 'est. tonight · table 7' },
      { cls: 'center', t: `"${track.name}"` },
      { cls: 'center faint', t: `${d.toLocaleDateString()}  ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` },
      { t: '================================' },
    ];
  }

  async function onLine(line) {
    const alive = seq.next();
    if (line.isGap) {
      if (paper.children.length > 22 && chance(0.7)) { await queue; tear(); }
      print([{ cls: 'center faint', t: '- - - - - - - - - - -' }, { t: '  ~ instrumental ~', p: money(0) }], alive);
      return;
    }
    const price = Math.max(0.25, line.text.replace(/\s/g, '').length * rand(0.05, 0.12));
    total += price;
    items++;
    const rows = [];
    if (line.isChorus) {
      rows.push({ cls: 'big bold', t: line.text.toUpperCase(), p: '' });
      rows.push({ cls: 'faint', t: line.repeat ? `   REFILL x${line.repeat + 1}` : '   * house special *', p: money(price) });
    } else {
      rows.push({ cls: chance(0.2) ? 'bold' : '', t: `1 ${line.text}`, p: money(price) });
    }
    if (line.isLast) {
      rows.push({ t: '--------------------------------' }, { cls: 'big bold', t: 'TOTAL', p: money(total) }, { t: `ITEMS ${items}`, p: 'PAID: VIBES' },
        { html: `<div class="barcode" style="flex:1">*${(ctx.track?.name || 'KOPI').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 12)}*</div>` },
        { cls: 'center', t: 'THANK YOU · COME AGAIN' }, { t: ' ' });
    }
    print(rows, alive);
  }

  const ro = new ResizeObserver(size);
  ro.observe(root);
  size();

  return {
    meta: 'none',
    onBeat(b) { if (!led.classList.contains('busy')) { led.style.opacity = b.bar === 0 ? 1 : 0.6; setTimeout(() => (led.style.opacity = 0.25), 110); } },
    onTrack(track) {
      paper.innerHTML = '';
      total = 0; items = 0;
      print(header(track));
    },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
