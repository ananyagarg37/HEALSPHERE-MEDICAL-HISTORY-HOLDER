const TOKEN_KEY = 'hs_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status})`);
    error.status = response.status;
    error.code = data.code;
    error.payload = data;
    throw error;
  }

  return data;
}

export const api = {
  getHealth: () => request('/health', { skipAuth: true }),
  demoLogin: () => request('/auth/demo', { method: 'POST', skipAuth: true }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body), skipAuth: true }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body), skipAuth: true }),
  getMe: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),

  getEntries: ({ category = '', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    const qs = params.toString();
    return request(`/entries${qs ? `?${qs}` : ''}`);
  },
  createEntry: (body) => request('/entries', { method: 'POST', body: JSON.stringify(body) }),
  updateEntry: (id, body) => request(`/entries/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteEntry: (id) => request(`/entries/${id}`, { method: 'DELETE' }),

  getShares: () => request('/shares'),
  createShare: (body) => request('/shares', { method: 'POST', body: JSON.stringify(body) }),
  revokeShare: (id) => request(`/shares/${id}/revoke`, { method: 'PATCH' }),
  revokeAllShares: () => request('/shares/revoke-all', { method: 'POST' }),

  getPublicShare: (token) => request(`/shares/public/${encodeURIComponent(token)}`, { skipAuth: true }),
};