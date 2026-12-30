import express from 'express';
import multer from 'multer';
import {
  uploadProductImage,
  uploadMultipleImages,
  uploadProfileAvatar,
} from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeAdmin } from '../middleware/adminMiddleware.js';
import { AppError } from '../utils/apiResponse.js';

const router = express.Router();

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPEG, PNG, and WebP images are allowed', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

router.post('/', protect, authorizeAdmin, upload.single('image'), uploadProductImage);
router.post('/multiple', protect, authorizeAdmin, upload.array('images', 5), uploadMultipleImages);
router.post('/profile', protect, upload.single('image'), uploadProfileAvatar);

export default router;
