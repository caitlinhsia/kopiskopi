// Night Drive: a real 3D highway at night (three.js). Lane dashes stream
// under the car, sodium streetlights sweep past, the city glows on the
// horizon. Each line goes up on a green gantry sign ahead in highway type,
// the words lighting up as they're sung; the car eases towards it, and when
// the next line comes the old gantry flies overhead as the new one rises out
// of the dark (GSAP timelines, run on the scene's own clock so pause stops
// everything). Chorus = an EXIT ONLY panel; gaps = the sign shows the song.
import { el, css, sequencer, fontReady, fitRows, measure, palette, lyric, threeLib, gsapLib } from './lib.js';

const FAM = "'Overpass', 'Inter Tight', sans-serif";

css('nightdrive', `
.sc-nightdrive { background: linear-gradient(#03040a 0%, #0a0d1e 42%, var(--glow, #3a2030) 58%, #07070a 62%); overflow: hidden; }
.sc-nightdrive canvas.gl { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.sc-nightdrive .dash { position: absolute; left: -5%; right: -5%; bottom: -1px; height: 13%; pointer-events: none;
  background: radial-gradient(120% 140% at 50% 120%, #050506 60%, transparent 61%); }
.sc-nightdrive .dash::after { content: ''; position: absolute; left: 50%; bottom: 38%; width: 18%; height: 18%; translate: -50% 0; border-radius: 50% 50% 0 0;
  background: radial-gradient(ellipse at 50% 100%, rgba(120,200,255,.18), transparent 70%); }
.sc-nightdrive .fallback { position: absolute; left: 50%; top: 30%; width: min(86vw, 120vh); aspect-ratio: 2.6; translate: -50% -50%; padding: 3% 5%; display: flex;
  background: #0b6b3a; border-radius: 1.4vmin; box-shadow: inset 0 0 0 .6vmin #0b6b3a, inset 0 0 0 1vmin #f4f4f0; color: #fff; }
.sc-nightdrive .fallback .txt { flex: 1; --ghost: .3; }
`);

const GREEN = '#0d6b3d';
const SIGN_W = 8;

export default function nightdrive(root, ctx) {
  root.classList.add('sc-nightdrive');
  el('div', 'dash', root);
  const seq = sequencer();
  let THREE = null, gsap = null, ok = false, dead = false;
  let renderer, scene, camera, cv;
  let line = null, said = -1, exitNo = 6, tall = false, rest = 20;
  let travel = 0, bob = 0, t = 0;
  const signs = []; // { group, mesh, tex, c, g, tab, line, tl }
  const tls = new Set();
  let dashes, lamps = [], pools = [], fallback = null, flyr = null, skyTex = null;

  const paint = () => {
    const p = palette(ctx);
    root.style.setProperty('--glow', `hsl(${p.h.toFixed(0)} 40% 18%)`);
    if (skyTex) skyTexture();
  };
  paint();

  Promise.all([threeLib(), gsapLib()]).then(([T, G]) => {
    if (dead) return;
    THREE = T; gsap = G;
    try { build(); ok = true; } catch (e) { console.warn('Night Drive: no WebGL, showing the flat sign', e); useFallback(); }
    if (line) show(line);
  }).catch(useFallback);

  function useFallback() {
    if (fallback || dead) return;
    fallback = el('div', 'fallback', root);
    el('div', 'txt', fallback);
    if (line) show(line);
  }

  /* ---------- the world ---------- */

  function glowTexture(inner, outer) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, inner); r.addColorStop(0.25, outer); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function skyline() {
    const c = document.createElement('canvas');
    c.width = 2048; c.height = 256;
    const g = c.getContext('2d');
    let x = 0;
    while (x < c.width) {
      const w = 30 + Math.random() * 90, h = 40 + Math.random() * 170 * (1 - Math.abs(x / c.width - 0.5));
      g.fillStyle = '#06070d';
      g.fillRect(x, c.height - h, w, h);
      for (let wy = c.height - h + 8; wy < c.height - 6; wy += 9) for (let wx = x + 5; wx < x + w - 5; wx += 8) {
        if (Math.random() < 0.28) { g.fillStyle = `rgba(255,${190 + Math.random() * 50 | 0},${110 + Math.random() * 60 | 0},${0.35 + Math.random() * 0.5})`; g.fillRect(wx, wy, 3, 4); }
      }
      x += w + Math.random() * 6;
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // the sky is painted into the scene (additive glows vanish over a see-through canvas)
  function skyTexture() {
    const c = skyTex?.image || document.createElement('canvas');
    c.width = 4; c.height = 512;
    const g = c.getContext('2d');
    const p = palette(ctx);
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#03040a'); grd.addColorStop(0.4, '#0a0d1e'); grd.addColorStop(0.5, `hsl(${p.h.toFixed(0)} 38% 17%)`); grd.addColorStop(0.53, '#07070a'); grd.addColorStop(1, '#07070a');
    g.fillStyle = grd; g.fillRect(0, 0, 4, 512);
    if (skyTex) { skyTex.needsUpdate = true; return skyTex; }
    skyTex = new THREE.CanvasTexture(c);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    return skyTex;
  }

  function build() {
    cv = el('canvas', 'gl', root);
    root.insertBefore(cv, root.firstChild);
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene = new THREE.Scene();
    scene.background = skyTexture();
    scene.fog = new THREE.Fog(0x07070c, 30, 190);
    camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600);
    camera.position.set(0, 1.25, 0);

    // road: asphalt, edge lines, shoulders
    const road = new THREE.Mesh(new THREE.PlaneGeometry(14, 600), new THREE.MeshBasicMaterial({ color: 0x15161b }));
    road.rotation.x = -Math.PI / 2; road.position.z = -280;
    scene.add(road);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: 0x08090b }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.01, -280);
    scene.add(ground);
    [-6.6, 6.6].forEach((x) => {
      const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 600), new THREE.MeshBasicMaterial({ color: 0xd8d4c4 }));
      ln.rotation.x = -Math.PI / 2; ln.position.set(x, 0.005, -280);
      scene.add(ln);
    });
    // lane dashes (two lanes each side of the car's lane)
    const N = 60;
    dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.14, 3), new THREE.MeshBasicMaterial({ color: 0xf2efe2 }), N * 2);
    dashes.userData.n = N;
    scene.add(dashes);
    // streetlights both sides
    const poleMat = new THREE.MeshBasicMaterial({ color: 0x1b1c22 });
    const lampTex = glowTexture('rgba(255,236,190,1)', 'rgba(255,160,60,.55)');
    const poolTex = glowTexture('rgba(255,170,80,.55)', 'rgba(255,140,50,.18)');
    for (let i = 0; i < 14; i++) {
      for (const side of [-1, 1]) {
        const grp = new THREE.Group();
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 7.5, 0.16), poleMat);
        pole.position.y = 3.75;
        const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.12), poleMat);
        arm.position.set(-side * 1.05, 7.45, 0);
        const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
        lamp.scale.set(2.6, 2.6, 1); lamp.position.set(-side * 2, 7.25, 0);
        grp.add(pole, arm, lamp);
        grp.position.x = side * 8.2;
        grp.userData.base = -i * 26 - (side > 0 ? 13 : 0);
        scene.add(grp);
        lamps.push(grp);
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: poolTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(side * 6, 0.02, 0);
        pool.userData.base = grp.userData.base;
        scene.add(pool);
        pools.push(pool);
      }
    }
    // the city on the horizon
    const city = new THREE.Mesh(new THREE.PlaneGeometry(900, 112), new THREE.MeshBasicMaterial({ map: skyline(), transparent: true, fog: false }));
    city.position.set(0, 40, -420);
    scene.add(city);
    const haze = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,150,90,.35)', 'rgba(255,110,70,.12)'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
    haze.scale.set(700, 160, 1); haze.position.set(0, 10, -430);
    scene.add(haze);

    resize();
  }

  /* ---------- signs ---------- */

  function makeSign(l) {
    const aspect = tall ? 1.3 : 2.6;
    const c = document.createElement('canvas');
    c.width = 2048; c.height = Math.round(2048 / aspect);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const h = SIGN_W / aspect;
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIGN_W, h), new THREE.MeshBasicMaterial({ map: tex, fog: true }));
    group.add(mesh);
    // the gantry: two legs and a truss behind the sign
    const steel = new THREE.MeshBasicMaterial({ color: 0x2b2d34 });
    const top = h / 2 + 0.25;
    const truss = new THREE.Mesh(new THREE.BoxGeometry(17, 0.35, 0.35), steel);
    truss.position.set(0, top - 0.6, -0.3);
    group.add(truss);
    const low = new THREE.Mesh(new THREE.BoxGeometry(17, 0.22, 0.22), steel);
    low.position.set(0, -h / 2 + 0.3, -0.3);
    group.add(low);
    [-8.4, 8.4].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 30, 0.4), steel);
      leg.position.set(x, top - 15, -0.3); // runs down past the road; the gantry's height varies with the sign
      group.add(leg);
    });
    // a panel on top: EXIT n, or EXIT ONLY in the chorus
    let tab = null;
    if (!l.isGap) {
      const tc = document.createElement('canvas');
      tc.width = 512; tc.height = 160;
      const tg = tc.getContext('2d');
      const chorus = !!l.isChorus;
      roundRect(tg, 4, 4, 504, 152, 22, chorus ? '#f2c230' : GREEN);
      roundRect(tg, 14, 14, 484, 132, 14, null, chorus ? '#111' : '#f4f4f0', 7);
      tg.fillStyle = chorus ? '#111' : '#fff';
      tg.font = `800 86px ${FAM}`;
      tg.textAlign = 'center'; tg.textBaseline = 'middle';
      tg.fillText(chorus ? 'EXIT ONLY' : `EXIT ${exitNo}`, 256, 86);
      const tt = new THREE.CanvasTexture(tc);
      tt.colorSpace = THREE.SRGBColorSpace;
      tab = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.75), new THREE.MeshBasicMaterial({ map: tt }));
      tab.position.set(SIGN_W / 2 - 1.4, h / 2 + 0.36, 0.01);
      group.add(tab);
    }
    const s = { group, mesh, tex, c, g: c.getContext('2d'), line: l, h, aspect, words: [], size: 0, rows: [] };
    layoutSign(s);
    drawSign(s);
    scene.add(group);
    return s;
  }

  function roundRect(g, x, y, w, h, r, fill, stroke, lw = 0) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }

  function layoutSign(s) {
    const { c } = s;
    const text = s.line.isGap ? (ctx.track?.name || '♪') : s.line.text;
    const words = text.split(/\s+/).filter(Boolean);
    const { size, rows } = fitRows(words.join(' '), { family: FAM, weight: 800, maxWidth: c.width * 0.86, maxHeight: c.height * 0.72, maxSize: c.height * 0.4, lineHeight: 1.08 });
    s.size = size; s.rows = rows;
    // where each word sits, in order
    const font = `800 ${size}px ${FAM}`;
    const space = measure(' ', font);
    const lh = size * 1.08;
    let k = 0;
    const y0 = c.height / 2 - (rows.length * lh) / 2 + lh / 2;
    rows.forEach((r, ri) => {
      const ws = r.split(' ').filter(Boolean);
      const widths = ws.map((w) => measure(w, font));
      const total = widths.reduce((a, b) => a + b, 0) + space * (ws.length - 1);
      let x = (c.width - total) / 2;
      ws.forEach((w, wi) => { s.words[k++] = { w, x, y: y0 + ri * lh }; x += widths[wi] + space; });
    });
    s.timed = !s.line.isGap && !!s.line.wordTimes?.length;
  }

  function drawSign(s, lit = -1) {
    const { g, c } = s;
    g.clearRect(0, 0, c.width, c.height);
    const r = c.height * 0.06;
    roundRect(g, 0, 0, c.width, c.height, r, GREEN);
    // a little sheen, like retroreflective sheeting under headlights
    const sh = g.createLinearGradient(0, 0, 0, c.height);
    sh.addColorStop(0, 'rgba(255,255,255,.07)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.12)');
    roundRect(g, 0, 0, c.width, c.height, r, sh);
    const b = c.height * 0.035;
    roundRect(g, b, b, c.width - 2 * b, c.height - 2 * b, r * 0.7, null, '#f4f4f0', c.height * 0.022);
    g.font = `800 ${s.size}px ${FAM}`;
    g.textBaseline = 'middle';
    s.words.forEach((p, i) => {
      g.fillStyle = !s.timed || i <= lit ? '#ffffff' : 'rgba(255,255,255,.26)';
      g.fillText(p.w, p.x, p.y + s.size * 0.06);
    });
    s.tex.needsUpdate = true;
  }

  /* ---------- where the sign rests: big in the top of the windscreen ---------- */

  function restFor(s) {
    const fov = (camera.fov * Math.PI) / 180;
    const f = tall ? 0.88 : 0.7; // share of the screen width the sign fills
    const d = SIGN_W / (f * 2 * Math.tan(fov / 2) * camera.aspect);
    const vh = 2 * d * Math.tan(fov / 2);
    const y = camera.position.y + vh * (tall ? 0.14 : 0.07);
    return { d, y };
  }

  function timeline(done) {
    const tl = gsap.timeline({ paused: true, onComplete: () => { tls.delete(tl); done?.(); } });
    tls.add(tl);
    return tl;
  }

  async function show(l) {
    const alive = seq.next();
    await fontReady(FAM, 800);
    if (!alive() || dead) return;
    if (fallback) {
      flyr = lyric(fallback.firstChild, l.isGap ? { text: ctx.track?.name || '♪', words: [] } : l, { family: FAM, weight: 800, lineHeight: 1.05, maxSize: 160, gap: 0.26, timed: l.isGap ? false : undefined });
      if (said >= 0) flyr.light(said);
      return;
    }
    if (!ok) return;
    if (!l.isGap) exitNo++;
    // the old sign flies overhead
    while (signs.length) {
      const old = signs.shift();
      const g = old.group;
      if (old.tl) { old.tl.kill(); tls.delete(old.tl); }
      timeline(() => dispose(old))
        .to(g.position, { z: 4, y: g.position.y + old.h * 0.9, duration: 0.75, ease: 'power2.in' });
    }
    const s = makeSign(l);
    signs.push(s);
    const { d, y } = restFor(s);
    s.group.position.set(0, y, -170);
    const dur = Math.max(1.2, (l.duration || 3000) / 1000);
    s.tl = timeline()
      .to(s.group.position, { z: -d * 1.14, duration: 1.0, ease: 'power3.out' }, 0.15)
      .to(s.group.position, { z: -d * 1.04, duration: dur, ease: 'none' });
    if (said >= 0) drawSign(s, said);
  }

  function dispose(s) {
    scene.remove(s.group);
    s.group.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
  }

  function resize() {
    if (!renderer) return;
    const W = root.clientWidth, H = root.clientHeight;
    if (!W || !H) return;
    const wasTall = tall;
    tall = W < H;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.fov = tall ? 66 : 52;
    camera.updateProjectionMatrix();
    // keep the resting sign where it belongs
    const s = signs[signs.length - 1];
    if (s && wasTall !== tall && line) show(line);
    else if (s) { const { d, y } = restFor(s); s.group.position.y = y; if (s.group.position.z > -d * 1.2) s.group.position.z = -d; }
  }
  const ro = new ResizeObserver(() => resize());
  ro.observe(root);

  /* ---------- driving ---------- */

  const m4 = () => new THREE.Matrix4();
  let mat = null;
  function frame(dt) {
    t += dt;
    for (const tl of [...tls]) tl.time(tl.time() + dt);
    const speed = 26;
    travel += speed * dt;
    // lane dashes
    mat ??= m4();
    const n = dashes.userData.n;
    for (let i = 0; i < n; i++) {
      const z = ((i * 9 + travel) % (n * 9)) - n * 9 + 4;
      for (const [k, x] of [[0, -2.2], [1, 2.2]]) {
        mat.makeRotationX(-Math.PI / 2);
        mat.setPosition(x, 0.006, z);
        dashes.setMatrixAt(i * 2 + k, mat);
      }
    }
    dashes.instanceMatrix.needsUpdate = true;
    const span = 14 * 26;
    const wrapZ = (base) => ((base + travel) % span + span) % span - span + 8;
    lamps.forEach((g) => { g.position.z = wrapZ(g.userData.base); });
    pools.forEach((p) => { p.position.z = wrapZ(p.userData.base); });
    // a gentle bob, a nudge on the beat
    bob *= Math.pow(0.02, dt);
    camera.position.y = 1.25 + Math.sin(t * 7) * 0.008 + bob * 0.05;
    camera.rotation.z = Math.sin(t * 0.5) * 0.006;
    renderer.render(scene, camera);
  }

  return {
    meta: 'light',
    onLine(l) { line = l; said = -1; show(l); },
    onWord({ index }) {
      said = index;
      if (fallback) { flyr?.light(index); return; }
      const s = signs[signs.length - 1];
      if (s && s.line === line) drawSign(s, index);
    },
    onBeat(b) { if (b.bar === 0) bob = 1; },
    onTick({ dt }) { if (ok && dt > 0) frame(Math.min(dt, 0.1)); },
    onColors: paint,
    onTrack: paint,
    onReset() { while (signs.length) dispose(signs.shift()); tls.clear(); },
    destroy() {
      dead = true; seq.cancel(); ro.disconnect();
      if (renderer) { while (signs.length) dispose(signs.shift()); scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose?.(); o.material?.dispose?.(); }); renderer.dispose(); }
    },
  };
}
