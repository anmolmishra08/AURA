import { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { AppError } from './apiResponse.js';

export const uploadBufferToCloudinary = async (buffer, folder = 'products') => {
  if (!isCloudinaryConfigured()) {
    throw new AppError('Cloudinary credentials are not configured on the server', 500);
  }

  const cloudinary = configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `kyptronix-ecommerce/${folder}`,
        resource_type: 'image',
        transformation: [{ fetch_format: 'auto', quality: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return null;
  const cloudinary = configureCloudinary();
  return cloudinary.uploader.destroy(publicId);
};
