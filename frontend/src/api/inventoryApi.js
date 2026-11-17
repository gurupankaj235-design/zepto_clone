import apiClient from './client';

export const inventoryApi = {
  getAllInventory: async () => {
    const response = await apiClient.get('/inventory');
    return response.data?.inventory || [];
  },

  getInventoryById: async (id) => {
    const response = await apiClient.get(`/inventory/${id}`);
    return response.data?.inventory || null;
  },

  addInitialInventory: async (id, quantity) => {
    const response = await apiClient.post(`/inventory/${id}`, {
      quantity: Number(quantity),
    });
    return response.data;
  },

  addStock: async (id, quantity) => {
    const response = await apiClient.patch(`/inventory/${id}`, {
      quantity: Number(quantity),
    });
    return response.data;
  },
};
