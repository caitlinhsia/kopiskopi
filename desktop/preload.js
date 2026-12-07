// What the page gets from the desktop side: now-playing updates, and a way
// for the menu bar dropdown to open the big window.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kopiNative', {
  platform: process.platform,
  onNowPlaying: (cb) => ipcRenderer.on('nowplaying', (_e, data) => cb(data)),
  openMain: () => ipcRenderer.send('open-main'),
});
