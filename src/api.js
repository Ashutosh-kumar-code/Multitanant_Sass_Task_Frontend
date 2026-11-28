/**
 * Thin fetch wrapper around the SaaS Core API.
 * - Adds the Bearer token to every request.
 * - Adds X-Tenant-ID when a tenant is selected: this header is how the
 *   backend knows which tenant the request runs as. Switching tenants just
 *   changes this value.
 * - Normalizes errors into ApiError { status, code, message, details }.
 */
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

const storage = {
  get token() { return localStorage.getItem('token'); },
  set token(v) { v ? localStorage.setItem('token', v) : localStorage.removeItem('token'); },
  get tenant() { return localStorage.getItem('tenant'); },
  set tenant(v) { v ? localStorage.setItem('tenant', v) : localStorage.removeItem('tenant'); },
};
export { storage };

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error?.message || `Request failed (${status})`);
    this.status = status;
    this.code = body?.error?.code;
    this.details = body?.error?.details;
  }
}

let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) { onUnauthorized = fn; }

export async function api(path, { method = 'GET', body, tenant = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (storage.token) headers.Authorization = `Bearer ${storage.token}`;
  if (tenant && storage.tenant) headers['X-Tenant-ID'] = storage.tenant;

  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401) onUnauthorized();
    throw new ApiError(res.status, data);
  }
  return data;
}

/** Formats an ApiError (including field validation details) for display. */
export function errorText(err) {
  if (Array.isArray(err?.details) && err.details.length) {
    return `${err.message}: ${err.details.map((d) => `${d.path || 'field'} ${d.message}`).join('; ')}`;
  }
  return err?.message || 'Something went wrong';
}
