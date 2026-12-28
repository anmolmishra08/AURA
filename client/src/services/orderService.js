import api from './api';

export const orderService = {
  create: async (payload) => {
    const { data } = await api.post('/orders', payload);
    return data.data;
  },
  getMyOrders: async () => {
    const { data } = await api.get('/orders/my-orders');
    return data.data;
  },
  getById: async (id) => {
    const { data } = await api.get(`/orders/${id}`);
    return data.data;
  },
  cancel: async (id) => {
    const { data } = await api.patch(`/orders/${id}/cancel`);
    return data.data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/orders/${id}`, payload);
    return data.data;
  },
};
