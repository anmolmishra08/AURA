import {
  createRazorpayOrderForAppOrder,
  verifyRazorpayPayment,
  handleRazorpayWebhook,
} from '../services/paymentService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const createPaymentOrder = async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const data = await createRazorpayOrderForAppOrder({
      orderId,
      userId: req.user._id,
    });

    return sendSuccess(res, 201, 'Razorpay order created successfully', data);
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const result = await verifyRazorpayPayment({
      orderId,
      userId: req.user._id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    return sendSuccess(res, 200, 'Payment verified successfully', {
      order: result.order,
      alreadyProcessed: result.alreadyProcessed,
    });
  } catch (error) {
    next(error);
  }
};

export const razorpayWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const result = await handleRazorpayWebhook({
      rawBody: req.body,
      signature,
    });

    return sendSuccess(res, 200, 'Webhook processed', result);
  } catch (error) {
    next(error);
  }
};
