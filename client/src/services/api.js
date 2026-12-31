const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

let csrfTokenStore = '';

export function setCsrfToken(token) {
  csrfTokenStore = token || '';
}

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && csrfTokenStore) {
    headers['X-CSRF-Token'] = csrfTokenStore;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Unable to reach the server. Please check your connection.', 0);
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Request failed with status ${response.status}.`,
      response.status,
      data?.details || null
    );
  }

  return data;
}

export const api = {
  // Public
  getPublicTools({ search = '', category = 'All' } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category && category !== 'All') params.set('category', category);
    const qs = params.toString();
    return request(`/api/tools${qs ? `?${qs}` : ''}`);
  },
  getPublicPrompts({ search = '', category = 'All' } = {}) {
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category && category !== 'All') params.set('category', category);
    const qs = params.toString();
    return request(`/api/prompts${qs ? `?${qs}` : ''}`);
  },

  // Auth
  getMe() {
    return request('/api/auth/me');
  },
  login(credentials) {
    return request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
  logout() {
    return request('/api/auth/logout', {
      method: 'POST',
    });
  },

  // Admin
  getAdminTools() {
    return request('/api/admin/tools');
  },
  createTool(payload) {
    return request('/api/admin/tools', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateTool(id, payload) {
    return request(`/api/admin/tools/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteTool(id) {
    return request(`/api/admin/tools/${id}`, {
      method: 'DELETE',
    });
  },
  togglePublish(id, isPublished) {
    return request(`/api/admin/tools/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished }),
    });
  },

  // Admin Prompt Tools
  getAdminPrompts() {
    return request('/api/admin/prompts');
  },
  createPrompt(payload) {
    return request('/api/admin/prompts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updatePrompt(id, payload) {
    return request(`/api/admin/prompts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deletePrompt(id) {
    return request(`/api/admin/prompts/${id}`, {
      method: 'DELETE',
    });
  },
  togglePublishPrompt(id, isPublished) {
    return request(`/api/admin/prompts/${id}/publish`, {
      method: 'PATCH',
      body: JSON.stringify({ isPublished }),
    });
  },
};
