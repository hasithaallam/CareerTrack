
import api from './api';

const interviewService = {
  getAll: async () => {
    const response = await api.get('/interviews');
    return response.data;
  },

  create: async (interviewData) => {
    const response = await api.post('/interviews', interviewData);
    return response.data;
  },

  update: async (id, interviewData) => {
    const response = await api.put(`/interviews/${id}`, interviewData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/interviews/${id}`);
    return response.data;
  },
};

export default interviewService;
