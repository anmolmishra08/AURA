import api from './api';

export const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },
  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data.data;
  },
  logout: async () => {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    return data.data;
  },
  changePassword: async (payload) => {
    const { data } = await api.put('/auth/change-password', payload);
    return data;
  },
  addAddress: async (payload) => {
    const { data } = await api.post('/auth/addresses', payload);
    return data.data;
  },
  updateAddress: async (addressId, payload) => {
    const { data } = await api.put(`/auth/addresses/${addressId}`, payload);
    return data.data;
  },
  deleteAddress: async (addressId) => {
    const { data } = await api.delete(`/auth/addresses/${addressId}`);
    return data.data;
  },
  getWishlist: async () => {
    const { data } = await api.get('/auth/wishlist');
    return data.data;
  },
  addToWishlist: async (productId) => {
    const { data } = await api.post(`/auth/wishlist/${productId}`);
    return data.data;
  },
  removeFromWishlist: async (productId) => {
    const { data } = await api.delete(`/auth/wishlist/${productId}`);
    return data.data;
  },
};
