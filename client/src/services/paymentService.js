import api from './api';

export const paymentService = {
  createOrder: async (orderId) => {
    const { data } = await api.post('/payments/create-order', { orderId });
    return data.data;
  },
  verifyPayment: async (payload) => {
    const { data } = await api.post('/payments/verify', payload);
    return data.data;
  },
};
