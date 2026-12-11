// Night Drive: a real 3D highway at night (three.js). Lane dashes stream
// under the car, sodium streetlights sweep past, the city glows on the
// horizon. Each line goes up on a green gantry sign ahead in highway type,
// the words lighting up as they're sung; the car eases towards it, and when
// the next line comes the old gantry flies overhead as the new one rises out
// of the dark (GSAP timelines, run on the scene's own clock so pause stops
// everything). Chorus = an EXIT ONLY panel; gaps = the sign shows the song.
import { el, css, sequencer, fontReady, fitRows, measure, palette, lyric, pick, chance, threeLib, gsapLib } from './lib.js';


// ---- cut-paper kit (canvas): every object here is torn or cut paper ----
const phash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
let grainTileC = null;
function grainTile() {
  if (grainTileC) return grainTileC;
  const c = document.createElement('canvas'); c.width = c.height = 180;
  const g = c.getContext('2d'), d = g.createImageData(180, 180);
  for (let i = 0; i < d.data.length; i += 4) { const v = 200 + Math.random() * 55; d.data[i] = v; d.data[i + 1] = v * 0.98; d.data[i + 2] = v * 0.94; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 0.6;
  for (let i = 0; i < 70; i++) { const x = Math.random() * 180, y = Math.random() * 180; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.random() * 16 - 8, y + Math.random() * 8 - 4, x + Math.random() * 32 - 16, y + Math.random() * 6 - 3); g.stroke(); }
  return (grainTileC = c);
}
/** paper grain over everything drawn so far on this canvas */
function grainOver(g, W, H, a = 0.3) { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = g.createPattern(grainTile(), 'repeat'); g.fillRect(0, 0, W, H); g.restore(); }
/** a soft cut-paper shadow under the next fills (offset + blur, never a glow) */
function lift(g, k = 1) { g.shadowColor = 'rgba(10,6,3,.38)'; g.shadowBlur = 0; g.shadowOffsetX = 0.7 * k; g.shadowOffsetY = 2 * k; }
function flat(g) { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.shadowOffsetY = 0; }
/** lineTo along a torn edge from (x0, y0) to (x1, y1); the same seed tears the same way every frame */
function torn(g, x0, y0, x1, y1, amp, seed) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, n = Math.max(2, Math.round(L / Math.max(2, amp * 1.6)));
  const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 1; i <= n; i++) { const q = i / n, j = i === n ? 0 : (phash(seed + i * 1.7) - 0.5) * 2 * amp; g.lineTo(x0 + (x1 - x0) * q + nx * j, y0 + (y1 - y0) * q + ny * j); }
}
/** a closed polygon with torn edges */
function tornPoly(g, pts, amp, seed) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; torn(g, a[0], a[1], b[0], b[1], amp, seed + i * 31); } g.closePath(); }
/** a hand-cut disc: scissors never make a true circle */
function cutDisc(g, x, y, r, seed, n = 24) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283, rr = r * (1 + (phash(seed + (i % n)) - 0.5) * 0.08); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
/** halftone dots inside the current path */
function dotsIn(g, x, y, w, h, step, col, a = 0.3) { g.save(); g.clip(); g.fillStyle = col; g.globalAlpha = a; let row = 0; for (let yy = y; yy < y + h; yy += step, row++) for (let xx = x + (row % 2 ? step / 2 : 0); xx < x + w; xx += step) { g.beginPath(); g.arc(xx, yy, step * 0.3, 0, 6.283); g.fill(); } g.restore(); }
/** a cut-foil star with n points */
function foilStar(g, x, y, r, n = 5, rot = -Math.PI / 2) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * 6.283, rr = i % 2 ? r * 0.45 : r; i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }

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
.sc-nightdrive .rain { position: absolute; inset: -30% -10% 0; pointer-events: none; opacity: 0; transition: opacity 2.5s;
  background: repeating-linear-gradient(104deg, transparent 0 22px, rgba(190,210,255,.16) 22px 23px, transparent 23px 57px), repeating-linear-gradient(98deg, transparent 0 41px, rgba(190,210,255,.1) 41px 42px, transparent 42px 90px);
  animation: nd-rain .45s linear infinite; }
.sc-nightdrive .rain.on { opacity: 1; }
.sc-nightdrive .wet { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 2.5s;
  background: radial-gradient(circle at 20% 30%, rgba(200,220,255,.12) 0 .5%, transparent .8%) 0 0 / 23% 31%, radial-gradient(circle at 70% 60%, rgba(200,220,255,.1) 0 .4%, transparent .7%) 0 0 / 17% 23%; }
.sc-nightdrive .wet.on { opacity: 1; }
@keyframes nd-rain { from { background-position: 0 0, 0 0; } to { background-position: -90px 300px, -60px 260px; } }
@media (prefers-reduced-motion: reduce) { .sc-nightdrive .rain { animation: none; } }
`);

const GREEN = '#0d6b3d';
const BLUE = '#1c4f9c';
const LED_FAM = "'VT323', monospace";
const SIGN_W = 8;

export default function nightdrive(root, ctx) {
  root.classList.add('sc-nightdrive');
  const rain = el('div', 'rain', root);
  const wet = el('div', 'wet', root);
  el('div', 'dash', root);
  const seq = sequencer();
  let THREE = null, gsap = null, ok = false, dead = false;
  let renderer, scene, camera, cv;
  let line = null, said = -1, exitNo = 6, tall = false, rest = 20;
  let travel = 0, bob = 0, t = 0;
  const signs = []; // { group, mesh, tex, c, g, tab, line, tl }
  const tls = new Set();
  let dashes, lamps = [], pools = [], fallback = null, flyr = null, skyTex = null;
  // the road changes with the song: open highway, a tunnel, a bridge, downtown
  let env = 'open', since = 0, lastChorus = null, ground = null;
  const segs = []; // wrapping scenery: { obj, base, envs }
  const SEG = 26, NSEG = 14;
  let signKind = 'green', waterC = null, landC = null;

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
    // cellophane, not a glow: cut discs of tinted film stacked up
    g.globalAlpha = 0.28; g.fillStyle = outer; cutDisc(g, 64, 64, 60, 3, 16); g.fill();
    g.globalAlpha = 0.5; cutDisc(g, 64, 64, 36, 5, 14); g.fill();
    g.globalAlpha = 1; g.fillStyle = inner; cutDisc(g, 64, 64, 14, 7, 10); g.fill();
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
      g.fillStyle = Math.random() < 0.5 ? '#0b0c16' : '#121426'; lift(g, 1.2);
      g.beginPath(); g.moveTo(x, c.height); g.lineTo(x, c.height - h); torn(g, x, c.height - h, x + w, c.height - h + (Math.random() - 0.5) * 4, 1.5, x); g.lineTo(x + w, c.height); g.fill(); flat(g);
      // windows printed as halftone dots, in patches like lit floors
      for (let wy = c.height - h + 8; wy < c.height - 6; wy += 9) {
        if (Math.random() > 0.35) continue;
        const col = `rgba(255,${190 + Math.random() * 50 | 0},${110 + Math.random() * 60 | 0},${0.5 + Math.random() * 0.4})`;
        g.fillStyle = col;
        for (let wx = x + 5; wx < x + w - 5; wx += 5) if (Math.random() < 0.7) { g.beginPath(); g.arc(wx, wy, 1.5, 0, 6.283); g.fill(); }
      }
      x += w + Math.random() * 6;
    }
    grainOver(g, c.width, c.height, 0.5);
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
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: (window.devicePixelRatio || 1) < 1.5, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
    ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: 0x08090b }));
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
        grp.userData.envs = ['open', 'bridge', 'city'];
        scene.add(grp);
        lamps.push(grp);
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: poolTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(side * 6, 0.02, 0);
        pool.userData.base = grp.userData.base;
        pool.userData.envs = grp.userData.envs;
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

    scenery();
    resize();
  }

  /** Tunnel rings, bridge rails and cables, downtown towers: all hidden until their stretch of road comes round. */
  function scenery() {
    const add = (obj, base, envs) => { obj.visible = envs.includes(env); obj.userData.base = base; obj.userData.envs = envs; scene.add(obj); segs.push(obj); };
    // tunnel: a vault of tiles with a strip of sodium lights down each side
    const wallA = new THREE.MeshBasicMaterial({ color: 0x2a2621, side: THREE.DoubleSide });
    const wallB = new THREE.MeshBasicMaterial({ color: 0x221f1b, side: THREE.DoubleSide });
    const strip = new THREE.MeshBasicMaterial({ color: 0xffb04a, fog: false });
    const glow = glowTexture('rgba(255,190,90,.9)', 'rgba(255,140,40,.3)');
    for (let i = 0; i < NSEG; i++) {
      const g = new THREE.Group();
      const vault = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.6, SEG, 28, 1, true, -Math.PI / 2, Math.PI), i % 2 ? wallA : wallB);
      vault.rotation.x = -Math.PI / 2;
      g.add(vault);
      for (const sd of [-1, 1]) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, SEG * 0.42), strip);
        st.position.set(sd * 6.9, 6.6, 0);
        st.rotation.z = sd * 0.75;
        g.add(st);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
        sp.scale.set(3.4, 3.4, 1); sp.position.set(sd * 6.6, 6.4, 0);
        g.add(sp);
      }
      add(g, -i * SEG, ['tunnel']);
    }
    // bridge: red towers every fourth span, the main cable sagging between, hangers, rails
    const red = new THREE.MeshBasicMaterial({ color: 0x8c2f24 });
    const rail = new THREE.MeshBasicMaterial({ color: 0x3a3d46 });
    const H = (u) => 3.2 + 15 * Math.pow(2 * u - 1, 2);
    for (let i = 0; i < NSEG; i++) {
      const g = new THREE.Group();
      const k = i % 4, u0 = k / 4, u1 = (k + 1) / 4;
      for (const sd of [-1, 1]) {
        const x = sd * 7.6;
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, SEG), rail);
        r.position.set(sd * 7.3, 0.55, 0);
        g.add(r);
        // the cable: from this span's start to its end (spans run toward -z)
        const a = new THREE.Vector3(x, H(u0), SEG / 2), b = new THREE.Vector3(x, H(u1), -SEG / 2);
        const len = a.distanceTo(b);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, len), red);
        cab.position.copy(a).add(b).multiplyScalar(0.5);
        cab.lookAt(b);
        g.add(cab);
        for (let h = 0; h < 4; h++) {
          const u = u0 + ((h + 0.5) / 4) * (u1 - u0);
          const hy = H(u);
          const hang = new THREE.Mesh(new THREE.BoxGeometry(0.06, hy, 0.06), rail);
          hang.position.set(x, hy / 2, SEG / 2 - ((h + 0.5) / 4) * SEG);
          g.add(hang);
        }
        if (k === 0) {
          const tw = new THREE.Mesh(new THREE.BoxGeometry(1.1, 24, 1.1), red);
          tw.position.set(sd * 8.4, 12, SEG / 2);
          g.add(tw);
        }
      }
      if (k === 0) {
        [21, 14].forEach((y) => { const beam = new THREE.Mesh(new THREE.BoxGeometry(17.9, 1, 1), red); beam.position.set(0, y, SEG / 2); g.add(beam); });
      }
      add(g, -i * SEG, ['bridge']);
    }
    // downtown: towers close on both sides, windows lit at random
    const win = windowsTexture();
    const mats = [0, 1, 2].map((j) => { const t = win.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2 + j, 6 + j * 2); return new THREE.MeshBasicMaterial({ map: t, color: 0xffffff }); });
    for (let i = 0; i < NSEG; i++) {
      const g = new THREE.Group();
      for (const sd of [-1, 1]) {
        let z = SEG / 2;
        while (z > -SEG / 2) {
          const d = 6 + Math.random() * 7, w = 6 + Math.random() * 6, h = 14 + Math.random() * 36;
          const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d - 0.6), mats[Math.floor(Math.random() * 3)]);
          b.position.set(sd * (11 + w / 2 + Math.random() * 2), h / 2, z - d / 2);
          g.add(b);
          z -= d;
        }
      }
      add(g, -i * SEG, ['city']);
    }
  }

  function windowsTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#0c0d12'; g.fillRect(0, 0, 64, 64);
    for (let y = 4; y < 64; y += 10) for (let x = 4; x < 64; x += 10) {
      const on = Math.random();
      g.fillStyle = on < 0.35 ? `rgba(255,${200 + Math.random() * 40 | 0},140,${0.55 + Math.random() * 0.4})` : on < 0.42 ? 'rgba(170,210,255,.6)' : '#15171e';
      g.beginPath(); g.arc(x + 3, y + 3, 2.8, 0, 6.283); g.fill();
    }
    grainOver(g, 64, 64, 0.4);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  /** A new section takes the road somewhere else; it arrives from the horizon. */
  function nextEnv(l) {
    const chorus = !!l.isChorus;
    since += 1;
    const turn = lastChorus !== null && chorus !== lastChorus && !l.isGap;
    if (!l.isGap) lastChorus = chorus;
    if (!(turn || since >= 6)) return;
    since = 0;
    env = pick(['open', 'tunnel', 'bridge', 'city'].filter((e) => e !== env));
    const wetNow = ctx.song?.mood === 'sad' ? chance(0.7) : chance(0.3);
    rain.classList.toggle('on', wetNow && env !== 'tunnel');
    wet.classList.toggle('on', wetNow);
  }

  /* ---------- signs ---------- */

  function makeSign(l) {
    const aspect = tall ? 1.3 : 2.6;
    // the chorus is always the green EXIT ONLY; verses are a mix of green
    // guide signs, blue services boards and amber LED message boards
    signKind = l.isChorus || l.isGap ? 'green' : pick(['green', 'green', 'led', 'blue'].filter((k) => k !== signKind || k === 'green'));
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
    if (!l.isGap && signKind !== 'led') {
      const tc = document.createElement('canvas');
      tc.width = 512; tc.height = 160;
      const tg = tc.getContext('2d');
      const chorus = !!l.isChorus;
      roundRect(tg, 4, 4, 504, 152, 22, chorus ? '#f2c230' : signKind === 'blue' ? BLUE : GREEN);
      roundRect(tg, 14, 14, 484, 132, 14, null, chorus ? '#111' : '#f4f4f0', 7);
      tg.fillStyle = chorus ? '#111' : '#fff';
      tg.font = `800 86px ${FAM}`;
      tg.textAlign = 'center'; tg.textBaseline = 'middle';
      tg.fillText(chorus ? 'EXIT ONLY' : signKind === 'blue' ? 'NEXT EXIT' : `EXIT ${exitNo}`, 256, 86);
      const tt = new THREE.CanvasTexture(tc);
      tt.colorSpace = THREE.SRGBColorSpace;
      tab = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.75), new THREE.MeshBasicMaterial({ map: tt }));
      tab.position.set(SIGN_W / 2 - 1.4, h / 2 + 0.36, 0.01);
      group.add(tab);
    }
    const s = { group, mesh, tex, c, g: c.getContext('2d'), line: l, h, aspect, words: [], size: 0, rows: [], kind: signKind, fam: signKind === 'led' ? LED_FAM : FAM, weight: signKind === 'led' ? 400 : 800 };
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
    const txt = s.kind === 'led' ? words.join(' ').toUpperCase() : words.join(' ');
    const { size, rows } = fitRows(txt, { family: s.fam, weight: s.weight, maxWidth: c.width * 0.86, maxHeight: c.height * 0.72, maxSize: c.height * (s.kind === 'led' ? 0.34 : 0.4), lineHeight: 1.08 });
    s.size = size; s.rows = rows;
    // where each word sits, in order
    const font = `${s.weight} ${size}px ${s.fam}`;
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
    if (s.kind === 'led') return drawLed(s, lit);
    roundRect(g, 0, 0, c.width, c.height, r, s.kind === 'blue' ? BLUE : GREEN);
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

  /** An overhead message board: amber dots on black, in a grey housing. */
  function drawLed(s, lit) {
    const { g, c } = s;
    roundRect(g, 0, 0, c.width, c.height, c.height * 0.03, '#3a3c42');
    const b = c.height * 0.05;
    roundRect(g, b, b, c.width - 2 * b, c.height - 2 * b, c.height * 0.02, '#070707');
    g.font = `${s.weight} ${s.size}px ${s.fam}`;
    g.textBaseline = 'middle';
    g.shadowColor = 'rgba(255,160,40,.85)';
    g.shadowBlur = s.size * 0.18;
    s.words.forEach((p, i) => {
      g.fillStyle = !s.timed || i <= lit ? '#ffb43a' : 'rgba(255,180,58,.14)';
      g.fillText(p.w.toUpperCase(), p.x, p.y + s.size * 0.04);
    });
    g.shadowBlur = 0;
    // the dot grid
    const step = Math.max(6, Math.round(s.size / 11));
    g.fillStyle = 'rgba(7,7,7,.7)';
    for (let x = b; x < c.width - b; x += step) g.fillRect(x, b, step * 0.28, c.height - 2 * b);
    for (let y = b; y < c.height - b; y += step) g.fillRect(b, y, c.width - 2 * b, step * 0.28);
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
    await Promise.all([fontReady(FAM, 800), fontReady(LED_FAM)]);
    if (!alive() || dead) return;
    if (ok) nextEnv(l);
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
    // it starts close enough to read (about 40% of its resting size) and pulls up in well under a second
    s.group.position.set(0, y, -d * 2.6);
    const dur = Math.max(1.2, (l.duration || 3000) / 1000);
    s.tl = timeline()
      .to(s.group.position, { z: -d * 1.14, duration: 0.7, ease: 'power3.out' }, 0.05)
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
    // scenery wraps round; when a piece goes back to the horizon it takes on the road ahead
    const roll = (o, base, sp) => {
      const z = ((base + travel) % sp + sp) % sp - sp + 8;
      if (z < o.position.z - 1) o.visible = o.userData.envs.includes(env);
      o.position.z = z;
    };
    lamps.forEach((g) => roll(g, g.userData.base, span));
    pools.forEach((p) => roll(p, p.userData.base, span));
    segs.forEach((o) => roll(o, o.userData.base, NSEG * SEG));
    // the ground under a bridge is water
    waterC ??= new THREE.Color(0x030914); landC ??= new THREE.Color(0x08090b);
    ground.material.color.lerp(env === 'bridge' ? waterC : landC, Math.min(1, dt * 0.5));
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
