const API_BASE = '/api';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem('eventxpress_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth) {
  if (auth) {
    localStorage.setItem('eventxpress_auth', JSON.stringify(auth));
  } else {
    localStorage.removeItem('eventxpress_auth');
  }
}

async function request(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  listEvents: (category, q) => {
    const params = new URLSearchParams();
    if (category && category !== 'ALL') params.set('category', category);
    if (q) params.set('q', q);
    const qs = params.toString();
    return request(`/events${qs ? `?${qs}` : ''}`);
  },
  createEvent: (payload) => request('/events', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEvent: (eventId) => request(`/events/${eventId}`, { method: 'DELETE' }),
  purchaseTicket: (payload) => request('/tickets/purchase', { method: 'POST', body: JSON.stringify(payload) }),
  myTickets: () => request('/tickets/my'),
  getStationsOccupancy: () => request('/stations/occupancy'),
  scanCheckIn: (payload) => request('/checkin/scan', { method: 'POST', body: JSON.stringify(payload) }),
  claimMeal: (payload) => request('/meals/claim', { method: 'POST', body: JSON.stringify(payload) }),
  listUsers: () => request('/admin/users'),
  updateUserRole: (userId, roleName) =>
    request(`/admin/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ roleName }) })
};
