import axiosInstance from './axiosInstance';

const analyticsService = {
  getRecruiterAnalytics: () => axiosInstance.get('/analytics/recruiter'),
  getCandidateAnalytics: () => axiosInstance.get('/analytics/candidate'),
};

export default analyticsService;
