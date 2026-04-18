import api from './axios.js';

export const examApi = {
  create: (data) => api.post('/exams', data),
  getAll: (batchId) => api.get('/exams', { params: { batchId } }),
  bulkEnterMarks: (id, marks) => api.post(`/exams/${id}/marks`, { marks }),
  publishMarks: (id) => api.patch(`/exams/${id}/publish`),
  reopenExam: (id) => api.patch(`/exams/${id}/reopen`),
  getExamMarks: (id) => api.get(`/exams/${id}/marks`),
  getMyMarks: (id) => api.get(`/exams/${id}/my-marks`),
};
