import { apiRequest } from '../config/api';

export const authService = {
  login: (credentials, options) =>
    apiRequest('/auth/login', { ...options, method: 'POST', body: credentials }),
};
