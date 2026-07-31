import axiosInstance from './axiosInstance';

const contactService = {
  submit: (payload) => axiosInstance.post('/contact', payload),
};

export default contactService;
