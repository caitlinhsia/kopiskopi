// kopiskopi for Mac: the same web app in a window, fed by what Spotify or
// Apple Music on this Mac is playing (see nowplaying.js). The web files are
// served from an app:// origin so ES modules and localStorage work as they
// do on the website.
//
// Three ways to watch:
//  - the big window (scenes, the jukebox)
//  - a dropdown from the menu bar icon: just the line being sung
//  - lyrics on the desktop, behind your icons, like a wallpaper
const { app, BrowserWindow, Tray, Menu, nativeImage, protocol, shell, screen, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { nowPlaying } = require('./nowplaying');

const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

let main = null, mini = null, wall = null, tray = null;
let timer = null, last; // last stays undefined until Spotify or Music has been asked once
let trayMenu = null;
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

/* ---------- start ---------- */

ipcMain.on('open-main', () => { if (alive(mini)) mini.hide(); openMain(); });

app.whenReady().then(() => {
  protocol.handle('app', async (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname);
    if (p === '/' || p === '') p = '/index.html';
    const file = path.normalize(path.join(WEB, p));
    if (!file.startsWith(WEB)) return new Response('Not found', { status: 404 });
    try {
      const body = await fs.readFile(file);
      return new Response(body, { headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' } });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
  makeTray();
  makeMini();
  openMain();
  app.on('activate', openMain);
});

// closing the big window keeps kopiskopi in the menu bar; Quit is in its menu
app.on('window-all-closed', () => {});
