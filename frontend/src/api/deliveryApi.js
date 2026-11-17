import apiClient from './client';

export const deliveryApi = {
  getAllDeliveries: async () => {
    const response = await apiClient.get('/deliveries');
    return response.data?.deliveries || [];
  },

  getDeliveryById: async (id) => {
    const response = await apiClient.get(`/deliveries/${id}`);
    return response.data?.delivery || response.data;
  },

  assignRider: async ({ order_id, rider_id }) => {
    const response = await apiClient.post('/deliveries', {
      order_id: Number(order_id),
      rider_id: Number(rider_id),
    });
    return response.data;
  },

  updateStatus: async (id, delivery_status) => {
    const response = await apiClient.patch(`/deliveries/${id}/status`, {
      delivery_status,
    });
    return response.data;
  },

  updatePaymentStatus: async (id, payment_status) => {
    const response = await apiClient.patch(`/deliveries/${id}/payment_status`, {
      payment_status,
    });
    return response.data;
  },
};
