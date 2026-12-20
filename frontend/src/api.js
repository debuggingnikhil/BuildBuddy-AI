const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'
const TOKEN_KEY = 'buildbuddy_jwt_token'

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

let onUnauthorizedCallback = null
export function setUnauthorizedHandler(fn) {
  onUnauthorizedCallback = fn
}

async function request(path, options = {}) {
  const token = getStoredToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    })
  } catch {
    const err = new Error(
      'Unable to reach the BuildBuddy AI Spring Boot backend. Make sure the backend server is running.'
    )
    err.code = 'NETWORK_ERROR'
    err.status = 0
    throw err
  }

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await response.json() : await response.text()

  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthRedirect && typeof onUnauthorizedCallback === 'function') {
      onUnauthorizedCallback()
    }
    const message =
      (isJson && payload?.message) ||
      (typeof payload === 'string' && payload) ||
      `Request failed with status ${response.status}`
    const err = new Error(message)
    err.status = response.status
    err.code = isJson ? payload?.code : 'HTTP_ERROR'
    err.fieldErrors = isJson ? payload?.fieldErrors : null
    throw err
  }

  return payload
}

export const api = {
  health: () => request('/health', { skipAuthRedirect: true }),

  getProviders: () => request('/ai/providers', { skipAuthRedirect: true }),

  // Auth
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuthRedirect: true,
    }),

  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
      skipAuthRedirect: true,
    }),

  me: () => request('/auth/me', { skipAuthRedirect: true }),

  // Projects (JWT protected)
  getDashboardStats: () => request('/projects/stats'),

  listProjects: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.q) qs.set('q', params.q)
    if (params.provider) qs.set('provider', params.provider)
    if (params.complexity) qs.set('complexity', params.complexity)
    if (params.savedOnly) qs.set('savedOnly', 'true')
    if (params.sort) qs.set('sort', params.sort)
    const suffix = qs.toString() ? `?${qs.toString()}` : ''
    return request(`/projects${suffix}`)
  },

  getProject: (id) => request(`/projects/${id}`),

  generateProject: (payload) =>
    request('/projects/generate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveProject: (payload) =>
    request('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProject: (id, payload) =>
    request(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleSaved: (id, saved) =>
    request(`/projects/${id}/saved`, {
      method: 'PATCH',
      body: JSON.stringify({ saved }),
    }),

  regenerateProject: (id, payload) =>
    request(`/projects/${id}/regenerate`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteProject: (id) =>
    request(`/projects/${id}`, {
      method: 'DELETE',
    }),

  exportMarkdown: async (id) => {
    const token = getStoredToken()
    const res = await fetch(`${API_BASE}/projects/${id}/export/markdown`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!res.ok) {
      if (res.status === 401 && typeof onUnauthorizedCallback === 'function') {
        onUnauthorizedCallback()
      }
      throw new Error('Failed to export project blueprint as Markdown.')
    }
    const text = await res.text()
    const disposition = res.headers.get('content-disposition') || ''
    const match = disposition.match(/filename="([^"]+)"/)
    return {
      markdown: text,
      filename: match ? match[1] : `buildbuddy-plan-${id}.md`,
    }
  },
}
