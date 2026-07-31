import axiosInstance from './axiosInstance';

const notificationService = {
  list: (params) => axiosInstance.get('/notifications', { params }),
  markRead: (id) => axiosInstance.patch(`/notifications/${id}/read`),
  markAllRead: () => axiosInstance.patch('/notifications/read-all'),
  remove: (id) => axiosInstance.delete(`/notifications/${id}`),
};

export default notificationService;
