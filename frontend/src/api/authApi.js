import apiClient from './client';

export const authApi = {
  login: async ({ email, password }) => {
    const response = await apiClient.post('/login', { email, password });
    return response.data;
  },

  register: async ({ email, password }) => {
    const response = await apiClient.post('/register', { email, password });
    return response.data;
  },

  getAllUsers: async () => {
    const response = await apiClient.get('/user');
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await apiClient.delete(`/user/${id}`);
    return response.data;
  },
};
