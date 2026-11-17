import apiClient from './client';

export const orderApi = {
  createOrder: async ({ cust_id, product_id, quantity }) => {
    const response = await apiClient.post('/orders', {
      cust_id: Number(cust_id),
      product_id: Number(product_id),
      quantity: Number(quantity),
    });
    return response.data;
  },

  getAllOrders: async () => {
    const response = await apiClient.get('/orders');
    return response.data?.orders || [];
  },

  getOrderById: async (id) => {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data?.order || response.data;
  },

  cancelOrder: async (id) => {
    const response = await apiClient.patch(`/orders/${id}/cancel`);
    return response.data;
  },
};
