import api from './api';

export const productService = {
  getCollections: async () => {
    const { data } = await api.get('/products/collections');
    return data.data;
  },
  getAll: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data.data;
  },
  create: async (payload) => {
    const { data } = await api.post('/products', payload);
    return data.data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/products/${id}`, payload);
    return data.data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data.data;
  },
};
