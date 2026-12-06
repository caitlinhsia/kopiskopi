// kopiskopi for Mac: the same web app in a window, fed by what Spotify or
// Apple Music on this Mac is playing (see nowplaying.js). The web files are
// served from an app:// origin so ES modules and localStorage work as they
// do on the website.
const { app, BrowserWindow, protocol, shell } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { nowPlaying } = require('./nowplaying');

const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

let win = null;
let timer = null;

async function tick() {
  clearTimeout(timer);
  if (!win || win.isDestroyed()) return;
  try { win.webContents.send('nowplaying', await nowPlaying()); } catch { /* window went away */ }
  // check every second while visible, less often in the background
  timer = setTimeout(tick, win.isVisible() && !win.isMinimized() ? 1000 : 4000);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 480,
    minHeight: 360,
    title: 'kopiskopi',
    backgroundColor: '#0b0a09',
    titleBarStyle: 'hiddenInset',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
  });
  // links to other sites open in the browser, not in the app
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) { e.preventDefault(); shell.openExternal(url); } });
  win.webContents.on('did-finish-load', tick);
  win.on('show', tick);
  win.on('restore', tick);
  win.on('closed', () => { win = null; clearTimeout(timer); });
  win.loadURL('app://kopiskopi/');
}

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
  createWindow();
  app.on('activate', () => { if (!win) createWindow(); });
});

app.on('window-all-closed', () => app.quit());
