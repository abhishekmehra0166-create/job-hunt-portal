import axiosInstance from './axiosInstance';

const companyService = {
  list: (params) => axiosInstance.get('/companies', { params }),
  getBySlug: (slug) => axiosInstance.get(`/companies/${slug}`),
  getMine: () => axiosInstance.get('/companies/me/profile'),
  upsert: (payload) => axiosInstance.put('/companies/me/profile', payload),
  submit: () => axiosInstance.post('/companies/me/submit'),
  uploadLogo: (formData) => axiosInstance.post('/companies/me/logo', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadCover: (formData) => axiosInstance.post('/companies/me/cover', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
};

export default companyService;
