// Spotify Web API access using the Authorization Code flow with PKCE.
// No client secret and no server are needed; tokens live in localStorage.

const AUTH_URL = 'https://accounts.spotify.com/authorize';
const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1';
const SCOPES = 'user-read-currently-playing user-read-playback-state';

const store = {
  get: (k) => localStorage.getItem('kk_' + k),
  set: (k, v) => localStorage.setItem('kk_' + k, v),
  del: (k) => localStorage.removeItem('kk_' + k),
};

export function redirectUri() {
  // Strip query/hash so the URI matches what's registered in the dashboard.
  return location.origin + location.pathname;
}

export const getClientId = () => store.get('client_id') || '';
export const setClientId = (id) => store.set('client_id', id.trim());
export const isLoggedIn = () => !!store.get('refresh_token');

function randomString(len = 64) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.getRandomValues(new Uint8Array(len));
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

async function sha256base64url(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function login() {
  const clientId = getClientId();
  if (!clientId) throw new Error('Enter your Spotify Client ID first.');
  const verifier = randomString(64);
  const state = randomString(16);
  store.set('verifier', verifier);
  store.set('state', state);
  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri(),
    scope: SCOPES,
    state,
    code_challenge_method: 'S256',
    code_challenge: await sha256base64url(verifier),
  });
  location.assign(`${AUTH_URL}?${params}`);
}

export function logout() {
  ['access_token', 'refresh_token', 'expires_at', 'verifier', 'state'].forEach(store.del);
}

function saveTokens(data) {
  store.set('access_token', data.access_token);
  store.set('expires_at', String(Date.now() + (data.expires_in - 60) * 1000));
  if (data.refresh_token) store.set('refresh_token', data.refresh_token);
}

async function tokenRequest(body) {
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: getClientId(), ...body }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || data.error || `Token request failed (${res.status})`);
  saveTokens(data);
}

/** If we just came back from Spotify's login page, swap the code for tokens. */
export async function handleRedirect() {
  const params = new URLSearchParams(location.search);
  if (!params.has('code') && !params.has('error')) return false;
  history.replaceState(null, '', redirectUri());
  if (params.get('error')) throw new Error(`Spotify said: ${params.get('error')}`);
  if (params.get('state') !== store.get('state')) throw new Error('Login state mismatch, please try again.');
  await tokenRequest({
    grant_type: 'authorization_code',
    code: params.get('code'),
    redirect_uri: redirectUri(),
    code_verifier: store.get('verifier'),
  });
  store.del('verifier');
  store.del('state');
  return true;
}

async function accessToken() {
  if (Date.now() > Number(store.get('expires_at') || 0)) {
    await tokenRequest({ grant_type: 'refresh_token', refresh_token: store.get('refresh_token') });
  }
  return store.get('access_token');
}

/**
 * Returns the current playback, or null when nothing is playing.
 * { id, name, artists, album, artUrl, durationMs, progressMs, isPlaying, fetchedAt }
 */
export async function currentlyPlaying() {
  const res = await fetch(`${API}/me/player/currently-playing?additional_types=episode`, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
  });
  if (res.status === 204) return null;
  if (res.status === 401) {
    store.set('expires_at', '0'); // force refresh next time
    throw new Error('Spotify session expired, retrying…');
  }
  if (res.status === 429) throw new Error('Spotify rate limit hit, slowing down…');
  if (!res.ok) throw new Error(`Spotify error ${res.status}`);
  const data = await res.json();
  const item = data.item;
  if (!item) return null;
  const images = item.album?.images || item.images || [];
  return {
    id: item.id,
    name: item.name,
    artists: (item.artists || []).map((a) => a.name).join(', ') || item.show?.name || '',
    album: item.album?.name || '',
    artUrl: images[0]?.url || '',
    durationMs: item.duration_ms,
    progressMs: data.progress_ms ?? 0,
    isPlaying: data.is_playing,
    fetchedAt: performance.now(),
  };
}
