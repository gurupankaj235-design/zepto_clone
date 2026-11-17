import apiClient from './client';

export const riderApi = {
  getAllRiders: async () => {
    const response = await apiClient.get('/riders');
    return response.data?.riders || [];
  },

  getRiderById: async (id) => {
    const response = await apiClient.get(`/riders/${id}`);
    return response.data?.rider || response.data;
  },

  getAssignedRiders: async () => {
    const response = await apiClient.get('/riders/assigned');
    return response.data?.assigned_riders || [];
  },
};
