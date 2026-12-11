const BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details || [];
  }
}

function token() {
  return localStorage.getItem('artspace_token') || '';
}

export async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const t = token();
  if (t) headers.Authorization = 'Bearer ' + t;

  let res;
  try {
    res = await fetch(BASE + path, { ...options, headers });
  } catch (e) {
    throw new ApiError(0, 'NETWORK_ERROR', 'Сервер не отвечает. Проверьте соединение и повторите.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data.error || {};
    throw new ApiError(res.status, err.code || 'ERROR', err.message || 'Что-то пошло не так', err.details);
  }
  return data;
}

export const api = {
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  updateMe: (body) => request('/auth/me', { method: 'PATCH', body: JSON.stringify(body) }),

  museums: () => request('/museums'),
  exhibitions: (params) => request('/exhibitions?' + new URLSearchParams(params).toString()),
  exhibition: (id) => request('/exhibitions/' + id),

  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  tickets: () => request('/tickets'),
  cancelTicket: (id) => request('/tickets/' + id + '/cancel', { method: 'PATCH' }),

  adminExhibitions: () => request('/admin/exhibitions'),
  createExhibition: (body) => request('/admin/exhibitions', { method: 'POST', body: JSON.stringify(body) }),
  updateExhibition: (id, body) => request('/admin/exhibitions/' + id, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteExhibition: (id) => request('/admin/exhibitions/' + id, { method: 'DELETE' })
};
