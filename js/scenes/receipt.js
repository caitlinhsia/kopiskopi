// Receipt Printer: a thermal printer on a shop counter late at night, the
// shelves glowing out of focus behind. Each lyric prints as an item and
// darkens word by word as it's sung, like the paper heating up. Every new
// section the receipt is torn off (it drops onto the counter pile) and a
// new shop's receipt starts: the diner, the record shop, the all-night
// pharmacy, the gas station, each with its own type and header. Chorus
// lines print inverted and double height; sometimes a coupon slips in.
import { el, css, anim, out, sleep, rand, pick, chance, clamp, sequencer, useFonts } from './lib.js';
import { kindOf } from '../moods.js';

const SHOPS = [
  { name: 'KOPITIAM 24H', sub: 'kopi · teh · kaya toast', family: "'VT323', monospace", k: 1.15, art: '<path d="M5 10h12v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z M17 11h2a2.5 2.5 0 0 1 0 5h-2 M8 4c0 2 2 2 2 4 M12 3c0 2 2 2 2 4"/>' },
  { name: 'WAX & NEEDLE', sub: 'records · tapes · repairs', family: "'Courier Prime', monospace", k: 0.82, art: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 5a7 7 0 0 1 7 7"/>' },
  { name: 'NITE OWL PHARMACY', sub: 'open till 4am', family: "'Special Elite', monospace", k: 0.8, art: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>' },
  { name: 'GAS N GO #214', sub: 'pump 3 · unleaded', family: "'Silkscreen', monospace", k: 0.72, art: '<path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16 M4 21h12 M7 7h6v4H7z M15 9l3 3v6a1.5 1.5 0 0 0 3 0V9l-3-3"/>' },
  { name: 'LUCKY MART', sub: 'thank u for shopping', family: "'Major Mono Display', monospace", k: 0.78, art: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>' },
];
const COUPONS = ['2 FOR 1 FEELINGS', 'FREE REFILL ON REGRETS', '10% OFF HEARTBREAK', 'BUY 1 GET 1 MEMORY'];

css('receipt', `
.sc-receipt { overflow: hidden; background: #1c1612; }
.sc-receipt .shelves { position: absolute; inset: -5%; filter: blur(14px) saturate(1.2); opacity: .8;
  background: radial-gradient(circle at 12% 22%, #ffcf6b 0 2%, transparent 4%), radial-gradient(circle at 30% 18%, #ff6f61 0 1.6%, transparent 3.5%), radial-gradient(circle at 70% 26%, #6fd3ff 0 2%, transparent 4%),
    radial-gradient(circle at 86% 20%, #ffe28a 0 1.8%, transparent 4%), radial-gradient(circle at 52% 30%, #a5ff9a 0 1.2%, transparent 3%),
    repeating-linear-gradient(0deg, transparent 0 9%, rgba(255,240,210,.18) 9% 10%), linear-gradient(90deg, #3a2c3e, #2b3b4a 40%, #4a3424 70%, #2f2a3e); }
.sc-receipt .shelves::after { content: ''; position: absolute; inset: 0; background:
  repeating-linear-gradient(90deg, rgba(255,120,100,.35) 0 3%, rgba(120,200,255,.3) 3% 6%, rgba(255,230,120,.35) 6% 8%, transparent 8% 11%) 0 24% / 100% 14% no-repeat,
  repeating-linear-gradient(90deg, rgba(160,255,160,.3) 0 2%, rgba(255,180,90,.35) 2% 5%, transparent 5% 7%) 0 50% / 100% 12% no-repeat; }
.sc-receipt .counter { position: absolute; left: -5%; right: -5%; bottom: 0; height: 22%; z-index: 1;
  background: linear-gradient(#5b4636, #3b2c22 30%, #2a1f18); box-shadow: inset 0 3px 0 rgba(255,220,180,.25); transform: perspective(60vh) rotateX(30deg); transform-origin: 50% 100%; }
.sc-receipt .counter::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, rgba(0,0,0,.08) 0 2px, transparent 2px 40px); }
.sc-receipt .rig { position: absolute; inset: 0; transform-origin: 50% 100%; }
.sc-receipt .printer { position: absolute; left: 50%; bottom: 6%; width: min(560px, 86vw); height: 18vh; transform: translateX(-50%); z-index: 3;
  background: linear-gradient(#3a3a3e, #19191c); border-radius: 22px 22px 8px 8px; box-shadow: 0 30px 40px -10px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.15); }
.sc-receipt .printer::after { content: ''; position: absolute; left: 3%; right: 3%; bottom: -10px; height: 14px; border-radius: 0 0 10px 10px; background: #0d0d0e; }
.sc-receipt .slot { position: absolute; left: 7%; right: 7%; top: 14px; height: 10px; border-radius: 5px; background: #050505; box-shadow: inset 0 3px 4px #000; }
.sc-receipt .brand { position: absolute; left: 8%; bottom: 30%; font: 500 12px 'DM Mono'; letter-spacing: .3em; color: #888; }
.sc-receipt .pled { position: absolute; right: 9%; bottom: 33%; width: 10px; height: 10px; border-radius: 50%; background: #2c5; box-shadow: 0 0 8px #2c5; opacity: .25; transition: opacity .08s; }
.sc-receipt .pled.busy { opacity: 1 !important; background: #fb3; box-shadow: 0 0 10px #fb3; }
.sc-receipt .paperwrap { position: absolute; left: 50%; bottom: calc(6% + 18vh - 18px); width: min(500px, 74vw); transform: translateX(-50%); z-index: 2; transform-origin: 50% 100%; }
.sc-receipt .paper { position: relative; background: linear-gradient(90deg, rgba(0,0,0,.07), transparent 6%, transparent 94%, rgba(0,0,0,.07)), #fbfaf6; color: #2a2a2a;
  font: 400 calc(var(--rfs, 26px) * var(--k, 1)) / 1.12 var(--fam, 'VT323'), monospace; padding: 26px 26px 12px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
.sc-receipt .paper::before { content: ''; position: absolute; left: 0; right: 0; top: -10px; height: 10px;
  background: linear-gradient(135deg, transparent 50%, #fbfaf6 50%) 0 0 / 14px 10px, linear-gradient(225deg, transparent 50%, #fbfaf6 50%) 0 0 / 14px 10px; }
.sc-receipt .paper::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgba(0,0,0,.1), transparent 25%), linear-gradient(100deg, transparent 40%, rgba(255,255,255,.35) 50%, transparent 60%); }
.sc-receipt .r { display: flex; gap: 12px; justify-content: space-between; white-space: pre-wrap; }
.sc-receipt .r .t { flex: 1; }
.sc-receipt .r .t.kk-lyric { display: block; text-align: left; overflow: visible; }
.sc-receipt .r .lw { transition: opacity .25s, color .25s, filter .25s; }
.sc-receipt .r .lw.wait { opacity: 1; color: rgba(42,42,42,.16); filter: blur(.3px); }
.sc-receipt .r.center { justify-content: center; text-align: center; }
.sc-receipt .r.big { font-size: 1.7em; line-height: 1; letter-spacing: .02em; }
.sc-receipt .r.inv { background: #222; color: #fbfaf6; padding: .15em .3em; margin: .1em -.3em; }
.sc-receipt .r.inv .lw.wait { color: rgba(251,250,246,.2); }
.sc-receipt .r.bold .t { text-shadow: .5px 0 0 currentColor, -.5px 0 0 currentColor; }
.sc-receipt .r.faint { opacity: .6; }
.sc-receipt .r.wide .t { letter-spacing: .16em; text-transform: uppercase; }
.sc-receipt .r.tall .t { display: inline-block; transform: scaleY(1.5); transform-origin: 0 100%; margin-top: .25em; }
.sc-receipt .r.logo { font-size: 2.6em; line-height: 1; justify-content: center; }
.sc-receipt .r.coupon { border: 2px dashed #2a2a2a; padding: .3em .5em; margin: .3em 0; justify-content: center; text-align: center; }
.sc-receipt .barcode { font: 400 calc(var(--rfs, 26px) * 2.4) 'Libre Barcode 39', cursive; text-align: center; line-height: 1; flex: 1; }
.sc-receipt .torn { position: absolute; z-index: 2; }
.sc-receipt .pile { position: absolute; z-index: 2; width: min(300px, 46vw); max-height: 40vh; overflow: hidden; pointer-events: none;
  filter: brightness(.82); box-shadow: 0 8px 14px rgba(0,0,0,.45); }
`);

const money = (n) => '$' + n.toFixed(2);

export default function receipt(root, ctx) {
  root.classList.add('sc-receipt');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  useFonts('Silkscreen', 'Major+Mono+Display');
  el('div', 'shelves', root);
  el('div', 'counter', root);
  const rig = el('div', 'rig', root);
  const wrap = el('div', 'paperwrap', rig);
  let paper = el('div', 'paper', wrap);
  const printer = el('div', 'printer', rig);
  el('div', 'slot', printer);
  el('div', 'brand', printer, 'THERM-80  ·  KOPISKOPI');
  const led = el('div', 'pled', printer);
  const seq = sequencer();
  let total = 0, items = 0, queue = Promise.resolve(), shop = Math.floor(rand(0, SHOPS.length)), spans = [], said = -1, t = 0, since = 0, lastChorus = null, piles = [];

  function size() {
    const w = wrap.clientWidth || 400;
    root.style.setProperty('--rfs', Math.max(16, Math.min(30, w / 14)) + 'px');
  }
  function useShop(i) {
    const S = SHOPS[i % SHOPS.length];
    paper.style.setProperty('--fam', S.family);
    paper.style.setProperty('--k', S.k);
    return S;
  }

  // Print rows one by one: feed the paper up, then reveal the row line by line.
  function print(rows, alive = () => true) {
    queue = queue.then(async () => {
      led.classList.add('busy');
      for (const r of rows) {
        if (!alive()) break;
        const row = el('div', 'r ' + (r.cls || ''), paper);
        if (r.html) row.innerHTML = r.html;
        else if (r.words) {
          // a lyric: each word its own span, faint until it's sung
          const tt = el('span', 't kk-lyric', row);
          spans = r.words.map((w, i) => {
            const k = kindOf(w);
            const s = el('span', 'lw' + (r.timed ? ' wait' : '') + (k ? ` kw kw-${k}` : ''), tt, w);
            if (i < r.words.length - 1) tt.appendChild(document.createTextNode(' '));
            return s;
          });
          for (let i = 0; i <= said; i++) spans[i]?.classList.remove('wait');
          if (r.p) el('span', 'p', row, r.p);
        } else { el('span', 't', row, r.t); if (r.p) el('span', 'p', row, r.p); }
        const h = row.offsetHeight;
        const d = Math.max(90, h * 4);
        anim(wrap, [{ transform: `translateX(-50%) translateY(${h}px)` }, { transform: 'translateX(-50%) translateY(0)' }], { duration: d, easing: 'steps(6)', fill: 'none' });
        anim(row, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: d, easing: 'steps(6)' });
        await sleep(d + 20);
      }
      while (paper.children.length > 60) paper.firstChild.remove();
      led.classList.remove('busy');
    });
    return queue;
  }

  // torn off and dropped onto the counter, where it curls on the pile
  function tear() {
    const old = paper;
    const r = old.getBoundingClientRect(), rr = root.getBoundingClientRect();
    root.appendChild(old);
    old.classList.add('torn');
    Object.assign(old.style, { left: r.left - rr.left + 'px', top: r.top - rr.top + 'px', width: r.width + 'px' });
    const side = chance(0.5) ? -1 : 1;
    const tx = side * rr.width * rand(0.26, 0.36), ty = rr.height * 0.95 - (r.top - rr.top) - Math.min(r.height, rr.height * 0.3);
    out(old, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${tx * 0.5}px, ${-30}px) rotate(${side * 8}deg)`, offset: 0.25 }, { transform: `translate(${tx}px, ${ty}px) rotate(${side * rand(60, 85)}deg) scale(.7)`, opacity: 0.9 }],
      { duration: still ? 10 : 1300, easing: 'cubic-bezier(.4,0,.7,.6)' });
    setTimeout(() => {
      // what's left: a curled strip lying on the counter
      const p = el('div', 'pile', root);
      p.innerHTML = old.innerHTML;
      p.className = 'paper pile';
      p.style.setProperty('--fam', old.style.getPropertyValue('--fam'));
      p.style.setProperty('--k', old.style.getPropertyValue('--k'));
      Object.assign(p.style, { left: `calc(50% + ${side * rr.width * rand(0.28, 0.36)}px - min(150px, 23vw))`, bottom: rand(1, 6) + '%', rotate: side * rand(70, 100) + 'deg', transform: 'perspective(400px) rotateX(50deg)' });
      piles.push(p);
      while (piles.length > 4) piles.shift().remove();
    }, still ? 20 : 1250);
    paper = el('div', 'paper', wrap);
  }

  function header(track, S) {
    const d = new Date();
    return [
      { cls: 'center logo', html: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${S.art}</svg>` },
      { cls: 'center big bold', t: S.name },
      { cls: 'center faint', t: S.sub },
      { cls: 'center', t: track ? `"${track.name}" — ${track.artists}`.slice(0, 40) : '' },
      { cls: 'center faint', t: `${d.toLocaleDateString()}  ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}  REG ${Math.floor(rand(1, 9))}` },
      { t: '================================' },
    ];
  }
  function footer() {
    return [
      { t: '--------------------------------' }, { cls: 'big bold', t: 'TOTAL', p: money(total) }, { t: `ITEMS ${items}`, p: 'PAID: VIBES' },
      { html: `<div class="barcode">*${(ctx.track?.name || 'KOPI').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, 12)}*</div>` },
      { cls: 'center', t: 'THANK YOU · COME AGAIN' }, { t: ' ' },
    ];
  }

  async function onLine(line) {
    const alive = seq.next();
    const chorus = !!line.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !line.isGap;
    if (!line.isGap) lastChorus = chorus;
    if ((turn || since > 8) && items > 2) {
      since = 0;
      // close out this shop's receipt and start the next one
      print(footer());
      await queue;
      if (!alive()) return;
      tear();
      total = 0; items = 0;
      print(header(ctx.track, useShop(++shop)));
    }
    if (line.isGap) {
      print([{ cls: 'center faint', t: '- - - - - - - - - - -' }, { t: '  ~ instrumental ~', p: money(0) }], alive);
      return;
    }
    const price = Math.max(0.25, line.text.replace(/\s/g, '').length * rand(0.05, 0.12));
    total += price;
    items++;
    const timed = !!line.wordTimes?.length;
    const rows = [];
    if (chorus) {
      rows.push({ cls: 'big bold inv', words: line.text.toUpperCase().split(/\s+/), timed });
      rows.push({ cls: 'faint', t: line.repeat ? `   REFILL x${line.repeat + 1}` : '   * house special *', p: money(price) });
    } else {
      rows.push({ cls: pick(['', '', 'bold', 'wide', 'tall', 'big']), words: [`${Math.floor(rand(1, 4))}`, ...line.text.split(/\s+/)], timed, p: money(price) });
      if (chance(0.25)) rows.push({ cls: 'faint', t: `   SKU ${Math.floor(rand(10000, 99999))}  @ ${money(price)}` });
    }
    if (chance(0.08)) rows.push({ cls: 'coupon bold', t: `★ COUPON ★\n${pick(COUPONS)}` });
    if (line.isLast) rows.push(...footer());
    said = -1;
    lineOffset = chorus ? 0 : 1;
    print(rows, alive);
  }
  let lineOffset = 0;

  const ro = new ResizeObserver(size);
  ro.observe(root);
  size();
  useShop(shop);

  return {
    meta: 'none',
    onBeat(b) { if (!led.classList.contains('busy')) { led.style.opacity = b.bar === 0 ? 1 : 0.6; setTimeout(() => (led.style.opacity = 0.25), 110); } },
    onWord({ index }) {
      said = index + lineOffset;
      for (let i = 0; i <= said; i++) spans[i]?.classList.remove('wait');
    },
    onTick({ dt }) {
      if (!dt || still) return;
      t += dt;
      // the paper hangs and moves in the air off the printer
      wrap.style.rotate = (Math.sin(t * 0.9) * 0.8).toFixed(2) + 'deg';
      rig.style.transform = `translateX(${(Math.sin(t * 0.13) * 1.5).toFixed(2)}%) rotate(${(Math.sin(t * 0.1) * 0.6).toFixed(2)}deg)`;
    },
    onTrack(track) {
      paper.innerHTML = '';
      total = 0; items = 0;
      print(header(track, useShop(shop)));
    },
    onLine,
    destroy() { seq.cancel(); ro.disconnect(); },
  };
}
