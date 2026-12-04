import { apiRequest } from '../config/api';

export function createCrudService(resource) {
  const base = `/${resource}`;

  return {
    getAll: (options) => apiRequest(base, options),
    getById: (id, options) => apiRequest(`${base}/${id}`, options),
    create: (payload, options) => apiRequest(base, { ...options, method: 'POST', body: payload }),
    update: (id, payload, options) => apiRequest(`${base}/${id}`, { ...options, method: 'PUT', body: payload }),
    remove: (id, options) => apiRequest(`${base}/${id}`, { ...options, method: 'DELETE' }),
  };
}
