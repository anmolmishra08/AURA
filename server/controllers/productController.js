import Product from '../models/Product.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export const getCollections = async (req, res, next) => {
  try {
    const collections = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: { $trim: { input: '$category' } },
          count: { $sum: 1 },
          image: { $first: '$image' },
        },
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          count: 1,
          image: 1,
        },
      },
      { $sort: { name: 1 } },
    ]);

    return sendSuccess(res, 200, 'Collections fetched successfully', { collections });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { isActive: true };

    if (search && search.trim()) {
      const searchRegex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [
        { name: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ];
    }

    if (category && category.trim()) {
      const escaped = category.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.category = { $regex: `^\\s*${escaped}\\s*$`, $options: 'i' };
    }

    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
    };
    const sortOption = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Product.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Products fetched successfully', {
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isActive: true });
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    return sendSuccess(res, 200, 'Product fetched successfully', { product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, image, category, stock, isActive } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      image,
      category,
      stock,
      isActive: isActive !== undefined ? isActive : true,
    });

    return sendSuccess(res, 201, 'Product created successfully', { product });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'description', 'price', 'image', 'category', 'stock', 'isActive'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    return sendSuccess(res, 200, 'Product updated successfully', { product });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    return sendSuccess(res, 200, 'Product deleted successfully', { product });
  } catch (error) {
    next(error);
  }
};
