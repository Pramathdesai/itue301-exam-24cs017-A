const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({ success: false, message: 'Invalid server response.' }));
  if (!response.ok) {
    const error = new Error(data.message || 'Request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getHubs: () => request('/hubs'),
  getMyParcels: (token) => request('/parcels/my', { headers: { Authorization: `Bearer ${token}` } }),
  getAllParcels: (token) => request('/parcels/all', { headers: { Authorization: `Bearer ${token}` } }),
  bookParcel: (token, body) => request('/parcels', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(body)
  }),
  cancelParcel: (token, id) => request(`/parcels/${id}/cancel`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` }
  }),
  updateParcelStatus: (token, id, status) => request(`/parcels/${id}/status`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status })
  })
};
