import fs from 'fs';
import path from 'path';
import { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new AppError('Please provide an image file to upload', 400));
    }

    if (isCloudinaryConfigured()) {
      const cloudinary = configureCloudinary();
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'kyptronix-ecommerce/products',
            resource_type: 'image',
          },
          (error, uploadResult) => {
            if (error) return reject(error);
            resolve(uploadResult);
          }
        );
        stream.end(req.file.buffer);
      });

      return sendSuccess(res, 201, 'Image uploaded to Cloudinary successfully', {
        imageUrl: result.secure_url,
        publicId: result.public_id,
      });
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
