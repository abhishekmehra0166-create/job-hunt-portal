import axiosInstance from './axiosInstance';

const userService = {
  updateProfile: (payload) => axiosInstance.patch('/users/profile', payload),
  uploadPhoto: (formData) => axiosInstance.post('/users/profile/photo', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadResume: (formData) => axiosInstance.post('/users/resumes', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getResumes: () => axiosInstance.get('/users/resumes'),
  deleteResume: (id) => axiosInstance.delete(`/users/resumes/${id}`),
  setDefaultResume: (id) => axiosInstance.patch(`/users/resumes/${id}/default`),
  deactivate: () => axiosInstance.post('/users/deactivate'),
  deleteAccount: (password) => axiosInstance.post('/users/delete', { password }),
  saveJob: (jobId) => axiosInstance.post(`/users/saved-jobs/${jobId}`),
  removeSavedJob: (jobId) => axiosInstance.delete(`/users/saved-jobs/${jobId}`),
  getSavedJobs: () => axiosInstance.get('/users/saved-jobs'),
  getRecentlyViewed: () => axiosInstance.get('/users/recently-viewed'),
};

export default userService;
