import express from 'express';
import { body } from 'express-validator';
import {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeAdmin } from '../middleware/adminMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect, authorizeAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrders);

const validStatuses = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
];

const statusValidators = [
  body('orderStatus').optional().isIn(validStatuses).withMessage('Invalid order status'),
  body('status').optional().isIn(validStatuses).withMessage('Invalid order status'),
];

router.put('/orders/:id/status', statusValidators, validateRequest, updateOrderStatus);
router.patch('/orders/:id/status', statusValidators, validateRequest, updateOrderStatus);

export default router;
