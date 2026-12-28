import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { AppError } from '../utils/apiResponse.js';

export const validateAndPrepareOrderItems = async (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new AppError('Order must contain at least one item', 400);
  }

  const seenProductIds = new Set();
  const productIds = [];

  for (const item of rawItems) {
    if (!item.product || !mongoose.Types.ObjectId.isValid(item.product)) {
      throw new AppError('Invalid product ID in order items', 400);
    }

    const idStr = String(item.product);
    if (seenProductIds.has(idStr)) {
      throw new AppError('Duplicate products are not allowed in the same order', 400);
    }
    seenProductIds.add(idStr);

    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      throw new AppError('Item quantity must be a positive integer', 400);
    }

    productIds.push(idStr);
  }

  const products = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  });

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const preparedItems = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const product = productMap.get(String(item.product));
    if (!product) {
      throw new AppError(`Product not found or unavailable: ${item.product}`, 404);
    }

    const quantity = Number(item.quantity);
    if (product.stock < quantity) {
      throw new AppError(
        `Insufficient stock for "${product.name}". Available: ${product.stock}`,
        400
      );
    }

    const lineTotal = Number((product.price * quantity).toFixed(2));
    subtotal = Number((subtotal + lineTotal).toFixed(2));

    preparedItems.push({
      product: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity,
    });
  }

  return {
    preparedItems,
    subtotal,
    totalAmount: subtotal,
  };
};

export const deductOrderStockAtomically = async (order) => {
  if (order.stockDeducted) {
    return;
  }

  const deducted = [];
  try {
    for (const item of order.items) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        throw new AppError(
          `Insufficient stock for "${item.name}" during payment confirmation`,
          409
        );
      }

      deducted.push({ product: item.product, quantity: item.quantity });
    }
  } catch (error) {
    for (const rollbackItem of deducted) {
      await Product.updateOne(
        { _id: rollbackItem.product },
        { $inc: { stock: rollbackItem.quantity } }
      );
    }
    throw error;
  }
};

export const restoreOrderStock = async (order) => {
  if (!order.stockDeducted) {
    return;
  }

  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } }
    );
  }
};
