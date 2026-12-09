/** Shared fetch helpers for React-side API calls.
 * The preserved calculator engines use their original api.js helper so their
 * request paths and response handling remain unchanged.
 */
function apiPath(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (window.location.pathname.includes('/REMIC')) return `/REMIC${normalized}`;
  return normalized;
}

export async function apiGet(path, query = {}) {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim()) params.set(key, value);
  });
  const response = await fetch(`${apiPath(path)}${params.size ? `?${params}` : ''}`, {
    headers: { accept: 'application/json' },
  });
  return parseResponse(response);
}

export async function apiPost(path, payload) {
  const response = await fetch(apiPath(path), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(response);
}

async function parseResponse(response) {
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.detail || data?.message || `HTTP ${response.status}`);
  return data;
}
