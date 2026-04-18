import api from './axios.js';

export const assignmentApi = {
  create: (data) => api.post('/assignments', data),
  getAll: (batchId) => api.get('/assignments', { params: { batchId } }),
  getById: (id) => api.get(`/assignments/${id}`),
  submit: (id, formData) => api.post(`/assignments/${id}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getSubmissions: (id) => api.get(`/assignments/${id}/submissions`),
  gradeSubmission: (id, data) => api.patch(`/assignments/submissions/${id}/grade`, data),
  getMySubmission: (id) => api.get(`/assignments/${id}/my-submission`),
};
