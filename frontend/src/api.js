const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000' : '')).replace(/\/$/, '')

async function request(path, options = {}) {
  if (!API_URL) {
    throw new Error('Backend API URL is not configured; using local demo mode.')
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.error || `API request failed (${response.status}).`)
  }
  return data
}

export const api = {
  health: () => request('/api/health'),
  signup: (name, email, password) =>
    request('/api/auth/signup', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: (accessToken) =>
    request('/api/auth/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
  reports: () => request('/api/reports'),
  createReport: (report) => request('/api/reports', { method: 'POST', body: JSON.stringify(report) }),
  updateReportStatus: (id, status, volunteerName) =>
    request(`/api/reports/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, volunteerName }),
    }),
  coolingPoints: () => request('/api/cooling-points'),
  complaints: () => request('/api/complaints'),
  createComplaint: (complaint) =>
    request('/api/complaints', { method: 'POST', body: JSON.stringify(complaint) }),
  updateComplaintStatus: (id, status) =>
    request(`/api/complaints/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}
