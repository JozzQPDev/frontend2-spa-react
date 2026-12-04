import { apiRequest } from '../config/api';

export const resumenService = {
  getResumen: (options) => apiRequest('/resumen', options),
};
