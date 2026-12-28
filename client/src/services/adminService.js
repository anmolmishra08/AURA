import api from './api';

export const adminService = {
  getDashboard: async () => {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  getOrders: async (params = {}) => {
    const { data } = await api.get('/admin/orders', { params });
    return data.data;
  },
  updateOrderStatus: async (id, payload) => {
    const body = typeof payload === 'string' ? { orderStatus: payload } : payload;
    const { data } = await api.patch(`/admin/orders/${id}/status`, body);
    return data.data;
  },
};

export const uploadService = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const { data } = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
};
