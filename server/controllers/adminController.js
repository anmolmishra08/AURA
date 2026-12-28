import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { restoreOrderStock } from '../services/orderService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'processing', 'cancelled'],
  confirmed: ['processing', 'packed', 'shipped', 'cancelled'],
  processing: ['packed', 'shipped', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery', 'delivered', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalOrders,
      totalCustomers,
      revenueAgg,
      statusSummaryAgg,
      paymentSummaryAgg,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
      ]),
      Order.aggregate([
        { $group: { _id: '$paymentStatus', count: { $sum: 1 } } },
      ]),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
    const orderStatusSummary = statusSummaryAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});
    const paymentStatusSummary = paymentSummaryAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    return sendSuccess(res, 200, 'Dashboard stats fetched successfully', {
      totalProducts,
      totalOrders,
      totalCustomers,
      totalRevenue,
      orderStatusSummary,
      paymentStatusSummary,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const {
      search = '',
      paymentStatus = '',
      orderStatus = '',
      page = 1,
      limit = 15,
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      if (mongoose.Types.ObjectId.isValid(search.trim())) {
        filter._id = search.trim();
      } else {
        return sendSuccess(res, 200, 'Orders fetched successfully', {
          orders: [],
          pagination: { total: 0, page: 1, limit: 15, totalPages: 0 },
        });
      }
    }

    if (paymentStatus && paymentStatus.trim()) {
      filter.paymentStatus = paymentStatus.trim();
    }

    if (orderStatus && orderStatus.trim()) {
      filter.orderStatus = orderStatus.trim();
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 15));
    const skip = (pageNum - 1) * limitNum;

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Order.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, 'Orders fetched successfully', {
      orders,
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

export const updateOrderStatus = async (req, res, next) => {
  try {
    const nextStatus = req.body.orderStatus || req.body.status;
    const { note, courierName, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (
      ['shipped', 'out_for_delivery', 'delivered'].includes(nextStatus) &&
      order.paymentStatus !== 'paid'
    ) {
      return next(new AppError('Cannot ship or deliver an unpaid order', 400));
    }

    const allowedNext = ALLOWED_TRANSITIONS[order.orderStatus] || [];
    if (order.orderStatus !== nextStatus && !allowedNext.includes(nextStatus)) {
      return next(
        new AppError(
          `Invalid status transition from "${order.orderStatus}" to "${nextStatus}"`,
          400
        )
      );
    }

    if (nextStatus === 'cancelled' && order.stockDeducted) {
      await restoreOrderStock(order);
      order.stockDeducted = false;
    }

    order.orderStatus = nextStatus;
    if (courierName !== undefined) order.courierName = courierName;
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (nextStatus === 'shipped' && !order.shippedAt) order.shippedAt = new Date();
    if (nextStatus === 'delivered' && !order.deliveredAt) order.deliveredAt = new Date();

    order.trackingHistory.push({
      status: nextStatus,
      note: note || `Order status updated to ${nextStatus.replace(/_/g, ' ')}`,
      timestamp: new Date(),
      updatedByAdmin: req.user._id,
    });

    await order.save();

    return sendSuccess(res, 200, 'Order status updated successfully', { order });
  } catch (error) {
    next(error);
  }
};
