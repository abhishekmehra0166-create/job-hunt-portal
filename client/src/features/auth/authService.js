import axiosInstance from '../../services/axiosInstance';

const authService = {
  registerCandidate: (payload) => axiosInstance.post('/auth/candidate/register', payload),
  registerRecruiter: (payload) => axiosInstance.post('/auth/recruiter/register', payload),
  verifyOtp: (payload) => axiosInstance.post('/auth/verify-otp', payload),
  resendOtp: (payload) => axiosInstance.post('/auth/resend-otp', payload),
  login: (payload) => axiosInstance.post('/auth/login', payload),
  adminLogin: (payload) => axiosInstance.post('/auth/admin/login', payload),
  logout: () => axiosInstance.post('/auth/logout'),
  getMe: () => axiosInstance.get('/auth/me'),
  forgotPassword: (payload) => axiosInstance.post('/auth/forgot-password', payload),
  resetPassword: (token, payload) => axiosInstance.patch(`/auth/reset-password/${token}`, payload),
  changePassword: (payload) => axiosInstance.patch('/auth/change-password', payload),
};

export default authService;
