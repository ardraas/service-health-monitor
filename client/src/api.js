import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export const getMonitors = () => api.get('/monitors').then((r) => r.data);
export const createMonitor = (data) => api.post('/monitors', data).then((r) => r.data);
export const deleteMonitor = (id) => api.delete(`/monitors/${id}`).then((r) => r.data);
export const checkMonitor = (id) => api.post(`/monitors/${id}/check`).then((r) => r.data);
export const getHistory = (id) => api.get(`/monitors/${id}/history`).then((r) => r.data);

// Turns any backend/network error into a readable message
export const getErrorMessage = (err) => {
  const data = err.response?.data;
  if (data?.errors) return data.errors.map((e) => e.msg).join(', ');
  return data?.error || err.message;
};