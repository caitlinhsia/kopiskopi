// Saved settings and sign-in. Some browsers block storage (private windows, cookies turned off):
// then things are remembered until the page closes instead of the app failing to open.

const memory = new Map();

export const store = {
  get(key) {
    try { return localStorage.getItem('kk_' + key) ?? memory.get(key) ?? null; } catch { return memory.get(key) ?? null; }
  },
  set(key, value) {
    try { localStorage.setItem('kk_' + key, value); memory.delete(key); } catch { memory.set(key, String(value)); }
  },
  del(key) {
    memory.delete(key);
    try { localStorage.removeItem('kk_' + key); } catch {}
  },
};
