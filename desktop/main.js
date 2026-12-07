// kopiskopi for Mac: the same web app in a window, fed by what Spotify or
// Apple Music on this Mac is playing (see nowplaying.js). The web files are
// served from an app:// origin so ES modules and localStorage work as they
// do on the website.
//
// The scenes come from the website, so changes there reach the app without a
// new download: each file is fetched from kopiskopi.vercel.app and kept in a
// cache; offline, the cached copy is used, and failing that the copy built
// into the app. Only changes to this desktop side (menu bar, desktop mode,
// reading Spotify) need a new version, and the app says when there is one.
//
// Three ways to watch:
//  - the big window (scenes, the jukebox)
//  - a dropdown from the menu bar icon: just the line being sung
//  - lyrics on the desktop, behind your icons, like a wallpaper
const { app, BrowserWindow, Tray, Menu, nativeImage, protocol, shell, screen, ipcMain, net, Notification } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { nowPlaying } = require('./nowplaying');

const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.wasm': 'application/wasm', '.woff2': 'font/woff2' };
const SITE = 'https://kopiskopi.vercel.app';
const DOWNLOAD = 'https://github.com/caitlinhsia/kopiskopi/releases/latest/download/kopiskopi-mac.dmg';
const CACHE = path.join(app.getPath('userData'), 'web-cache');
const LIVE = app.isPackaged; // while developing, serve the files on disk

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

let main = null, mini = null, wall = null, tray = null;
let timer = null, last; // last stays undefined until Spotify or Music has been asked once
let trayMenu = null;
let update = null; // { version, url } when a newer desktop app is out
const alive = (w) => w && !w.isDestroyed();
const windows = () => [main, mini, wall].filter(alive);
const PRELOAD = path.join(__dirname, 'preload.js');

function guard(w) {
  // links to other sites open in the browser, not in the app
  w.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); shell.openExternal(url); } });
  w.webContents.on('did-finish-load', () => { if (last !== undefined) w.webContents.send('nowplaying', last); tick(); });
}

async function tick() {
  clearTimeout(timer);
  const ws = windows();
  if (!ws.length) return;
  try { last = await nowPlaying(); } catch { last = null; }
  for (const w of windows()) w.webContents.send('nowplaying', last);
  // every second while something's on screen, less often otherwise
  const seen = windows().some((w) => w.isVisible() && !w.isMinimized());
  timer = setTimeout(tick, seen ? 1000 : 4000);
}

/* ---------- the big window ---------- */

function openMain() {
  if (alive(main)) { main.show(); main.focus(); return; }
  main = new BrowserWindow({
    width: 1280, height: 800, minWidth: 480, minHeight: 360,
    title: 'kopiskopi', backgroundColor: '#0b0a09', titleBarStyle: 'hiddenInset',
    webPreferences: { preload: PRELOAD, contextIsolation: true, sandbox: true },
  });
  guard(main);
  main.on('show', tick);
  main.on('restore', tick);
  main.on('closed', () => { main = null; });
  main.loadURL('app://kopiskopi/');
}

/* ---------- the menu bar dropdown ---------- */

function makeMini() {
  mini = new BrowserWindow({
    width: 380, height: 236, show: false, frame: false, resizable: false, movable: false,
    fullscreenable: false, skipTaskbar: true, alwaysOnTop: true, transparent: true,
    hasShadow: true, vibrancy: 'popover', visualEffectState: 'active', roundedCorners: true,
    webPreferences: { preload: PRELOAD, contextIsolation: true, sandbox: true, backgroundThrottling: false },
  });
  mini.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  guard(mini);
  mini.on('blur', () => { if (!mini.webContents.isDevToolsOpened()) mini.hide(); });
  mini.on('closed', () => { mini = null; });
  mini.loadURL('app://kopiskopi/mini.html');
}

function toggleMini() {
  if (!alive(mini)) makeMini();
  if (mini.isVisible()) { mini.hide(); return; }
  // sit just under the menu bar icon, kept on screen
  const b = tray.getBounds();
  const { workArea } = screen.getDisplayNearestPoint({ x: b.x, y: b.y });
  const [w] = mini.getSize();
  const x = Math.round(Math.min(Math.max(b.x + b.width / 2 - w / 2, workArea.x + 8), workArea.x + workArea.width - w - 8));
  const y = Math.round(b.y + b.height + 6);
  mini.setPosition(x, y, false);
  mini.show();
  mini.focus();
  tick();
}

/* ---------- lyrics on the desktop ---------- */

function toggleWall() {
  if (alive(wall)) { wall.close(); return; }
  const { bounds } = screen.getPrimaryDisplay();
  wall = new BrowserWindow({
    ...bounds, type: 'desktop', frame: false, show: false, focusable: false,
    skipTaskbar: true, hasShadow: false, enableLargerThanScreen: true, backgroundColor: '#0b0a09',
    webPreferences: { preload: PRELOAD, contextIsolation: true, sandbox: true, backgroundThrottling: false },
  });
  wall.setVisibleOnAllWorkspaces(true);
  wall.setIgnoreMouseEvents(true);
  guard(wall);
  wall.once('ready-to-show', () => { wall.showInactive(); tick(); });
  wall.on('closed', () => { wall = null; menu(); });
  wall.loadURL('app://kopiskopi/?wall');
  menu();
}

/* ---------- menu bar icon ---------- */

function menu() {
  if (!tray) return;
  trayMenu = Menu.buildFromTemplate([
    ...(update ? [{ label: `Download the new version (${update.version})…`, click: () => shell.openExternal(update.url) }, { type: 'separator' }] : []),
    { label: 'Show the lyrics', click: toggleMini },
    { label: 'Open kopiskopi', click: openMain },
    { label: 'Lyrics on the desktop', type: 'checkbox', checked: alive(wall), click: toggleWall },
    { type: 'separator' },
    { label: 'Quit kopiskopi', role: 'quit' },
  ]);
}

function makeTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, 'trayTemplate.png'));
  img.setTemplateImage(true);
  tray = new Tray(img);
  tray.setToolTip('kopiskopi');
  menu();
  tray.on('click', toggleMini);
  tray.on('right-click', () => tray.popUpContextMenu(trayMenu));
}

/* ---------- files: the website first, then the cache, then the built-in copy ---------- */

let offlineUntil = 0;
async function fromSite(p, cached) {
  if (Date.now() < offlineUntil) return null;
  try {
    const res = await net.fetch(SITE + p, { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const body = Buffer.from(await res.arrayBuffer());
    fs.mkdir(path.dirname(cached), { recursive: true }).then(() => fs.writeFile(cached, body)).catch(() => {});
    return body;
  } catch {
    offlineUntil = Date.now() + 60_000; // offline: don't wait on every file
    return null;
  }
}
const read = (f) => fs.readFile(f).catch(() => null);

/* ---------- is there a newer desktop app? ---------- */

const newer = (a, b) => {
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
async function checkUpdate() {
  if (!LIVE) return;
  try {
    const res = await net.fetch(SITE + '/app-version.json', { cache: 'no-cache', signal: AbortSignal.timeout(6000) });
    const info = await res.json();
    if (!info?.mac || !newer(info.mac, app.getVersion())) return;
    const first = !update;
    update = { version: info.mac, url: info.url || DOWNLOAD };
    menu();
    if (first && Notification.isSupported()) {
      const n = new Notification({ title: 'A new kopiskopi for Mac is out', body: info.notes || `Version ${info.mac}. Click to download it.` });
      n.on('click', () => shell.openExternal(update.url));
      n.show();
    }
  } catch { /* offline: try again later */ }
}

/* ---------- start ---------- */

ipcMain.on('open-main', () => { if (alive(mini)) mini.hide(); openMain(); });

app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p === '/' || p === '') p = '/index.html';
    const type = { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' };
    const local = path.normalize(path.join(WEB, p));
    const cached = path.normalize(path.join(CACHE, p));
    if (!local.startsWith(WEB) || !cached.startsWith(CACHE)) return new Response('Not found', { status: 404 });
    const body = (LIVE && await fromSite(p, cached)) || await read(cached) || await read(local);
    return body ? new Response(body, { headers: type }) : new Response('Not found', { status: 404 });
  });
  makeTray();
  makeMini();
  openMain();
  app.on('activate', openMain);
  checkUpdate();
  setInterval(checkUpdate, 6 * 60 * 60 * 1000);
});

// closing the big window keeps kopiskopi in the menu bar; Quit is in its menu
app.on('window-all-closed', () => {});
