// Spotify Web API access using the Authorization Code flow with PKCE.
// No client secret and no server are needed; tokens live in localStorage.

import { CLIENT_ID as BUILTIN_ID } from './config.js';
import { store } from './store.js';

const AUTH_URL = 'https://accounts.spotify.com/authorize';
const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1';
const SCOPES = 'user-read-currently-playing user-read-playback-state';

/** fetch that gives up after 10s, and says so in words rather than "Failed to fetch". */
async function ask(url, options) {
  try { return await fetch(url, { ...options, signal: AbortSignal.timeout(10000) }); } catch {
    throw new Error(navigator.onLine === false ? 'You\u2019re offline. Check your connection.' : 'Can\u2019t reach Spotify right now. Check your connection.');
  }
}

export function redirectUri() {
  // Strip query/hash and a trailing index.html, so /, /index.html and
  // /?demo all give the one URI that's registered in the dashboard.
  return location.origin + location.pathname.replace(/index\.html$/, '');
}

/** Spotify Client IDs are a long run of letters and numbers (usually 32). Strips stray quotes/spaces from a paste. */
export const cleanClientId = (v) => String(v || '').trim().replace(/^["'`]+|["'`]+$/g, '').trim();
export const looksLikeClientId = (v) => /^[0-9a-z]{20,64}$/i.test(v);

export const builtinClientId = () => BUILTIN_ID || '';
/** The user's own ID (typed in, or arrived via a friend's share link). */
export const storedClientId = () => store.get('client_id') || '';
export const storedFromLink = () => store.get('client_src') === 'link';
export const getClientId = () => storedClientId() || builtinClientId();
export function setClientId(id, src = 'typed') {
  store.set('client_id', id);
  store.set('client_src', src);
}
export const forgetClientId = () => { store.del('client_id'); store.del('client_src'); };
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
  if (!clientId) throw new Error('Paste your setup code first.');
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
  ['access_token', 'refresh_token', 'expires_at', 'verifier', 'state'].forEach((k) => store.del(k));
}

function saveTokens(data) {
  store.set('access_token', data.access_token);
  store.set('expires_at', String(Date.now() + (data.expires_in - 60) * 1000));
  if (data.refresh_token) store.set('refresh_token', data.refresh_token);
}

async function tokenRequest(body) {
  const res = await ask(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: getClientId(), ...body }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(friendlyError(data.error, data.error_description, res.status));
    err.auth = res.status === 400 || res.status === 401; // the sign-in itself is no good: start over
    throw err;
  }
  saveTokens(data);
}

/** If we just came back from Spotify's login page, swap the code for tokens. */
export async function handleRedirect() {
  const params = new URLSearchParams(location.search);
  if (!params.has('code') && !params.has('error')) return false;
  history.replaceState(null, '', redirectUri());
  if (params.get('error')) throw new Error(friendlyError(params.get('error')));
  if (params.get('state') !== store.get('state')) throw new Error(friendlyError('state_mismatch'));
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
  const res = await ask(`${API}/me/player/currently-playing?additional_types=episode`, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
  });
  if (res.status === 204) return null;
  if (res.status === 401) {
    store.set('expires_at', '0'); // force refresh next time
    throw new Error('Reconnecting to Spotify…');
  }
  if (res.status === 403) throw Object.assign(new Error(friendlyError('not_on_list')), { auth: true });
  if (res.status === 429) {
    // wait as long as Spotify says (when the browser may read it), at least half a minute otherwise
    const wait = Number(res.headers.get('Retry-After')) || 30;
    throw Object.assign(new Error('Spotify asked us to slow down. Catching up in a moment…'), { retryMs: Math.min(wait, 600) * 1000 });
  }
  if (!res.ok) throw new Error('Spotify isn\u2019t answering right now. Trying again…');
  const data = await res.json();
  const item = data.item;
  if (!item) return null;
  const images = item.album?.images || item.images || [];
  return {
    id: item.id || item.uri, // files on your own computer have no id
    name: item.name,
    artist: item.artists?.[0]?.name || '', // the main one on its own: names can hold commas (Tyler, The Creator)
    artists: (item.artists || []).map((a) => a.name).join(', ') || item.show?.name || '',
    album: item.album?.name || '',
    artUrl: images[0]?.url || '',
    durationMs: item.duration_ms,
    progressMs: data.progress_ms ?? 0,
    isPlaying: data.is_playing,
    fetchedAt: performance.now(),
  };
}

/** Turns Spotify's error codes into what happened and what to do next. */
export function friendlyError(code, description = '', status = 0) {
  const d = String(description).toLowerCase();
  switch (code) {
    case 'access_denied':
      return 'You chose not to connect on Spotify. Press Connect whenever you\'re ready.';
    case 'state_mismatch':
      return 'That sign-in started in a different browser or tab. Open kopiskopi in your usual browser (not inside a chat app) and connect again.';
    case 'invalid_client':
      return 'Spotify doesn\'t recognise that setup code. Copy the Client ID again from your app\'s Settings page.';
    case 'invalid_grant':
      return d.includes('redirect')
        ? 'The Redirect URI in your Spotify app doesn\'t match this page. Copy it again from step 2.'
        : 'That sign-in expired before it finished. Press Connect to try again.';
    case 'not_on_list':
      return 'Spotify says this account isn\'t on the app\'s user list yet. Ask whoever shared kopiskopi to add your Spotify email.';
    default:
      return `Spotify couldn't sign you in${code ? ` (${code})` : status ? ` (error ${status})` : ''}. Press Connect to try again.`;
  }
}
