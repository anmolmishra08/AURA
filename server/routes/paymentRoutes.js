import express from 'express';
import { body } from 'express-validator';
import {
  createPaymentOrder,
  verifyPayment,
  razorpayWebhook,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post(
  '/create-order',
  protect,
  [body('orderId').isMongoId().withMessage('Valid orderId is required')],
  validateRequest,
  createPaymentOrder
);

router.post(
  '/verify',
  protect,
  [
    body('orderId').isMongoId().withMessage('Valid orderId is required'),
    body('razorpay_order_id').trim().notEmpty().withMessage('razorpay_order_id is required'),
    body('razorpay_payment_id').trim().notEmpty().withMessage('razorpay_payment_id is required'),
    body('razorpay_signature').trim().notEmpty().withMessage('razorpay_signature is required'),
  ],
  validateRequest,
  verifyPayment
);

// Webhook uses raw body configured in app.js
router.post('/webhook', razorpayWebhook);

export default router;
