import fs from 'fs';
import path from 'path';
import User from '../models/User.js';
import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../utils/mediaService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

const ALLOWED_FOLDERS = ['products', 'banners', 'profiles', 'reviews'];

export const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please provide an image file to upload', 400));
    }

    const folder = ALLOWED_FOLDERS.includes(req.query.folder) ? req.query.folder : 'products';

    if (isCloudinaryConfigured()) {
      const result = await uploadBufferToCloudinary(req.file.buffer, folder);
      return sendSuccess(res, 201, 'Image uploaded to Cloudinary successfully', result);
    }

    // Local development fallback when Cloudinary credentials are not configured
    const uploadsDir = path.resolve('uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const ext = path.extname(req.file.originalname) || '.png';
    const filename = `product-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    const filepath = path.join(uploadsDir, filename);

    await fs.promises.writeFile(filepath, req.file.buffer);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return sendSuccess(res, 201, 'Image uploaded locally (Cloudinary not configured)', {
      imageUrl: `${baseUrl}/uploads/${filename}`,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMultipleImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return next(new AppError('Please provide at least one image file', 400));
    }

    const folder = ALLOWED_FOLDERS.includes(req.query.folder) ? req.query.folder : 'products';
    const results = await Promise.all(
      req.files.map((file) => uploadBufferToCloudinary(file.buffer, folder))
    );

    return sendSuccess(res, 201, 'Images uploaded to Cloudinary successfully', {
      images: results.map((r) => ({ url: r.imageUrl, publicId: r.publicId })),
    });
  } catch (error) {
    next(error);
  }
};

export const uploadProfileAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please provide an avatar image', 400));
    }

    const user = await User.findById(req.user._id);
    if (!user) return next(new AppError('User not found', 404));

    if (user.avatar?.publicId) {
      await deleteFromCloudinary(user.avatar.publicId).catch(() => {});
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, 'profiles');
    user.avatar = { url: result.imageUrl, publicId: result.publicId };
    await user.save();

    return sendSuccess(res, 200, 'Profile picture updated', {
      avatar: user.avatar,
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};
