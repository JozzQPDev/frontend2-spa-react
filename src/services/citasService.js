import { apiRequest } from '../config/api';
import { createCrudService } from './crudService';

const crud = createCrudService('citas');

export const citasService = {
  ...crud,
  getByEspecialista: (especialistaId, options) =>
    apiRequest(`/citas?especialistaId=${encodeURIComponent(especialistaId)}`, options),
};
