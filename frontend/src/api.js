const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export function getAccessToken() {
  return localStorage.getItem('access_token')
}

export function saveAuth(data) {
  localStorage.setItem('access_token', data.access_token)
  localStorage.setItem('refresh_token', data.refresh_token)
  localStorage.setItem('user', JSON.stringify(data.user))
}

export function clearAuth() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user')
}

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

function errorMessage(data, fallback) {
  if (!data) return fallback
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail)) return data.detail.map((e) => e.msg).join(', ')
  return fallback
}

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('refresh_token')
  if (!refreshToken) return false
  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })
  if (!res.ok) return false
  saveAuth(await res.json())
  return true
}

export async function api(path, options = {}, retry = true) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  const data = await res.json().catch(() => null)

  // Token expired: try the refresh token once, then repeat the request.
  if (res.status === 401 && retry && (await refreshAccessToken())) {
    return api(path, options, false)
  }
  if (!res.ok) {
    throw new Error(errorMessage(data, 'Something went wrong. Please try again.'))
  }
  return data
}

export const authApi = {
  register: (body) => api('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => api('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () =>
    api('/api/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: localStorage.getItem('refresh_token') || '' }),
    }).catch(() => null),
  forgotPassword: (email) =>
    api('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token, newPassword) =>
    api('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, new_password: newPassword }),
    }),
}

export const complaintApi = {
  list: (params) => api(`/api/complaints?${new URLSearchParams(params).toString()}`),
  my: () => api('/api/complaints/my'),
  get: (id) => api(`/api/complaints/${id}`),
  create: (body) => api('/api/complaints', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => api(`/api/complaints/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (id) => api(`/api/complaints/${id}`, { method: 'DELETE' }),
  setStatus: (id, status) =>
    api(`/api/complaints/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
}

export const adminApi = {
  stats: () => api('/api/admin/stats'),
  users: (params) => api(`/api/admin/users?${new URLSearchParams(params).toString()}`),
}
