import apiClient from './client';

export const productApi = {
  getProducts: async () => {
    const response = await apiClient.get('/products');
    return response.data;
  },

  getProductById: async (id) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
  },

  createProduct: async ({ prod_name, price, category }) => {
    const response = await apiClient.post('/products', {
      prod_name,
      price: Number(price),
      category,
    });
    return response.data;
  },

  updateProduct: async (id, data) => {
    const payload = {};
    if (data.prod_name !== undefined) payload.prod_name = data.prod_name;
    if (data.price !== undefined) payload.price = Number(data.price);
    if (data.category !== undefined) payload.category = data.category;

    const response = await apiClient.put(`/products/${id}`, payload);
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
  },
};
