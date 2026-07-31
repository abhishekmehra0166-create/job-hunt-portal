import axiosInstance from './axiosInstance';

const jobService = {
  search: (params) => axiosInstance.get('/jobs/search', { params }),
  getById: (id) => axiosInstance.get(`/jobs/${id}`),
  create: (payload) => axiosInstance.post('/jobs', payload),
  update: (id, payload) => axiosInstance.put(`/jobs/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/jobs/${id}`),
  pause: (id) => axiosInstance.patch(`/jobs/${id}/pause`),
  reopen: (id) => axiosInstance.patch(`/jobs/${id}/reopen`),
  close: (id) => axiosInstance.patch(`/jobs/${id}/close`),
  archive: (id) => axiosInstance.patch(`/jobs/${id}/archive`),
  duplicate: (id) => axiosInstance.post(`/jobs/${id}/duplicate`),
  getMyJobs: (params) => axiosInstance.get('/jobs/me/jobs', { params }),
};

export default jobService;
