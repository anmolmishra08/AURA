import express from 'express';
import { body } from 'express-validator';
import {
  getCollections,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeAdmin } from '../middleware/adminMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/collections', getCollections);
router.get('/', getProducts);
router.get('/:id', getProductById);

router.post(
  '/',
  protect,
  authorizeAdmin,
  [
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('description').trim().notEmpty().withMessage('Product description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('image').trim().notEmpty().withMessage('Product image URL is required'),
    body('category').trim().notEmpty().withMessage('Product category is required'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  ],
  validateRequest,
  createProduct
);

router.put(
  '/:id',
  protect,
  authorizeAdmin,
  [
    body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  ],
  validateRequest,
  updateProduct
);

router.delete('/:id', protect, authorizeAdmin, deleteProduct);

export default router;
