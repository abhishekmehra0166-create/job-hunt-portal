import axiosInstance from './axiosInstance';

const adminService = {
  getAnalytics: () => axiosInstance.get('/admin/analytics'),
  getActivityLogs: (params) => axiosInstance.get('/admin/activity-logs', { params }),

  getPendingRecruiters: (params) => axiosInstance.get('/admin/recruiters/pending', { params }),
  approveRecruiter: (id) => axiosInstance.patch(`/admin/recruiters/${id}/approve`),
  rejectRecruiter: (id, reason) => axiosInstance.patch(`/admin/recruiters/${id}/reject`, { reason }),

  getPendingCompanies: (params) => axiosInstance.get('/admin/companies/pending', { params }),
  verifyCompany: (id) => axiosInstance.patch(`/admin/companies/${id}/verify`),
  rejectCompany: (id, reason) => axiosInstance.patch(`/admin/companies/${id}/reject`, { reason }),
  deleteCompany: (id) => axiosInstance.delete(`/admin/companies/${id}`),

  getAllUsers: (params) => axiosInstance.get('/admin/users', { params }),
  blockUser: (id, reason) => axiosInstance.patch(`/admin/users/${id}/block`, { reason }),
  unblockUser: (id) => axiosInstance.patch(`/admin/users/${id}/unblock`),
  deleteUser: (id) => axiosInstance.delete(`/admin/users/${id}`),

  getAllJobs: (params) => axiosInstance.get('/admin/jobs', { params }),
  deleteJob: (id) => axiosInstance.delete(`/admin/jobs/${id}`),
  closeJob: (id) => axiosInstance.patch(`/admin/jobs/${id}/close`),

  getAllApplications: (params) => axiosInstance.get('/admin/applications', { params }),

  getSettings: () => axiosInstance.get('/admin/settings'),
  updateSettings: (payload) => axiosInstance.put('/admin/settings', payload),
  setFeaturedCompanies: (companyIds) => axiosInstance.put('/admin/settings/featured-companies', { companyIds }),

  testimonials: {
    listAll: () => axiosInstance.get('/testimonials/all'),
    create: (payload) => axiosInstance.post('/testimonials', payload),
    update: (id, payload) => axiosInstance.put(`/testimonials/${id}`, payload),
    remove: (id) => axiosInstance.delete(`/testimonials/${id}`),
  },
  faqs: {
    listAll: () => axiosInstance.get('/faqs/all'),
    create: (payload) => axiosInstance.post('/faqs', payload),
    update: (id, payload) => axiosInstance.put(`/faqs/${id}`, payload),
    remove: (id) => axiosInstance.delete(`/faqs/${id}`),
  },
  announcements: {
    listAll: () => axiosInstance.get('/announcements/all'),
    create: (payload) => axiosInstance.post('/announcements', payload),
    remove: (id) => axiosInstance.delete(`/announcements/${id}`),
  },
  contact: {
    list: (params) => axiosInstance.get('/contact', { params }),
    resolve: (id) => axiosInstance.patch(`/contact/${id}/resolve`),
    remove: (id) => axiosInstance.delete(`/contact/${id}`),
  },
};

export default adminService;
