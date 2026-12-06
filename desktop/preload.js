// The only thing the page gets from the desktop side: now-playing updates.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('kopiNative', {
  platform: process.platform,
  onNowPlaying: (cb) => ipcRenderer.on('nowplaying', (_e, data) => cb(data)),
});
