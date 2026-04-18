import api from './axios.js';

export const attendanceApi = {
  createSession: (data) => api.post('/attendance/sessions', data),
  startSession: (id) => api.patch(`/attendance/sessions/${id}/start`),
  stopSession: (id) => api.patch(`/attendance/sessions/${id}/stop`),
  markAttendance: (id, data) => api.post(`/attendance/sessions/${id}/mark`, data),
  getSessionRecords: (id) => api.get(`/attendance/sessions/${id}/records`),
  getSessions: (batchId) => api.get('/attendance/sessions', { params: { batchId } }),
  correctRecord: (id, data) => api.patch(`/attendance/records/${id}/correct`, data),
  getHistory: (batchId) => api.get('/attendance/history', { params: { batchId } }),
  exportCSV: (id) => api.get(`/attendance/sessions/${id}/export`, { responseType: 'blob' }),
};
