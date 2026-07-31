import axiosInstance from './axiosInstance';

const applicationService = {
  apply: (jobId, payload) => axiosInstance.post(`/applications/jobs/${jobId}/apply`, payload),
  withdraw: (id) => axiosInstance.patch(`/applications/${id}/withdraw`),
  getMine: (params) => axiosInstance.get('/applications/me', { params }),
  getById: (id) => axiosInstance.get(`/applications/${id}`),
  getJobApplicants: (jobId, params) => axiosInstance.get(`/applications/jobs/${jobId}/applicants`, { params }),
  updateStatus: (id, payload) => axiosInstance.patch(`/applications/${id}/status`, payload),
  scheduleInterview: (id, payload) => axiosInstance.post(`/applications/${id}/interview`, payload),
  addNote: (id, note) => axiosInstance.post(`/applications/${id}/notes`, { note }),
};

export default applicationService;
