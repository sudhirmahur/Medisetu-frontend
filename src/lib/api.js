// The API is ALWAYS called same-origin (`/api/v1`): Vite proxies it in dev and vercel.json rewrites it to the backend in production.
// That keeps the refresh cookie first-party so sessions survive a page refresh. A stale VITE_API_URL is therefore ignored,
// unless you deliberately opt in to cross-site calls with VITE_CROSS_SITE_API=true (not recommended: browsers block the cookie).
const CROSS_SITE = import.meta.env.VITE_CROSS_SITE_API === 'true';
const BASE = `${CROSS_SITE ? (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') : ''}/api/v1`;

let accessToken = null;
let refreshing = null;
let onAuthLost = () => {};

export const setAccessToken = (t) => { accessToken = t; };
export const setAuthLostHandler = (fn) => { onAuthLost = fn; };

export class ApiError extends Error {
  constructor(message, status, code, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const FRIENDLY = {
  INVALID_URL: 'That does not look like a valid link. Check it and try again.',
  BLOCKED_URL: 'This address cannot be accessed.',
  UNREACHABLE: 'We could not reach that source. Check the link or try again later.',
  TIMEOUT: 'The source took too long to respond. Try again in a moment.',
  RATE_LIMITED: 'You are going too fast. Wait a moment and try again.',
  SOURCE_DISABLED: 'This source is currently turned off by the administrator.',
  EXPIRED: 'This file link has expired or been removed.',
  RESTRICTED: 'Access to this file is restricted.',
  FILE_TOO_LARGE: 'This file is larger than the allowed size.',
};
export const friendlyError = (err) =>
  (err instanceof ApiError && (err.message || FRIENDLY[err.code])) ||
  (err?.name === 'TypeError' ? 'Network problem. Check your connection and try again.' : 'Something went wrong. Please try again.');

async function refreshAccess() {
  if (!refreshing) {
    refreshing = fetch(`${BASE}/auth/refresh-token`, { method: 'POST', credentials: 'include' })
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new ApiError(body.message, r.status, body.code);
        accessToken = body.data.accessToken;
        return body.data;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
}
export const restoreSession = refreshAccess;

export async function api(path, { method = 'GET', body, query, retry = true, signal } = {}) {
  const qs = query
    ? `?${new URLSearchParams(Object.entries(query).filter(([, v]) => v !== '' && v != null)).toString()}`
    : '';
  let res;
  try {
    res = await fetch(`${BASE}${path}${qs}`, {
      method,
      credentials: 'include',
      signal,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new ApiError('Network problem. Check your connection and try again.', 0, 'NETWORK');
  }
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && retry && accessToken && !path.startsWith('/auth/')) {
    try {
      await refreshAccess();
      return api(path, { method, body, query, retry: false, signal });
    } catch {
      accessToken = null;
      onAuthLost();
    }
  }
  if (!res.ok) throw new ApiError(json.message || FRIENDLY[json.code], res.status, json.code, json.details);
  return json;
}

// Optional: stream big files straight from the API host instead of through the Vercel proxy.
const FILE_BASE = import.meta.env.VITE_DIRECT_API_URL ? `${import.meta.env.VITE_DIRECT_API_URL.replace(/\/$/, '')}/api/v1` : BASE;
export const downloadFileUrl = (id, ticket) => `${FILE_BASE}/downloads/${id}/file?ticket=${encodeURIComponent(ticket)}`;
