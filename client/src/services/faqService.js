import axiosInstance from './axiosInstance';

const faqService = {
  list: () => axiosInstance.get('/faqs'),
};

export default faqService;
