import Order from '../models/Order.js';
import {
  validateAndPrepareOrderItems,
  restoreOrderStock,
} from '../services/orderService.js';
import { getRazorpayInstance } from '../config/razorpay.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress } = req.body;

    const { preparedItems, subtotal, totalAmount } = await validateAndPrepareOrderItems(items);

    const order = await Order.create({
      user: req.user._id,
      items: preparedItems,
      shippingAddress,
      subtotal,
      totalAmount,
      currency: 'INR',
      paymentMethod: 'razorpay',
      paymentStatus: 'pending',
      orderStatus: 'pending',
    });

    return sendSuccess(res, 201, 'Order created successfully', {
      orderId: order._id,
      totalAmount: order.totalAmount,
      currency: order.currency,
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Customer orders fetched successfully', { orders });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (
      req.user.role !== 'admin' &&
      String(order.user._id || order.user) !== String(req.user._id)
    ) {
      return next(new AppError('Forbidden: You can only view your own orders', 403));
    }

    return sendSuccess(res, 200, 'Order fetched successfully', { order });
  } catch (error) {
    next(error);
  }
};

const CANCELLABLE_STATUSES = ['pending', 'confirmed', 'processing'];

export const cancelMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (String(order.user) !== String(req.user._id)) {
      return next(new AppError('Forbidden: You can only cancel your own orders', 403));
    }

    if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
      return next(
        new AppError(
          `Order cannot be cancelled once it is ${order.orderStatus.replace(/_/g, ' ')}`,
          400
        )
      );
    }

    if (order.stockDeducted) {
      await restoreOrderStock(order);
      order.stockDeducted = false;
    }

    let refundNote = 'Order cancelled by customer';
    if (order.paymentStatus === 'paid' && order.razorpayPaymentId) {
      try {
        const razorpay = getRazorpayInstance();
        await razorpay.payments.refund(order.razorpayPaymentId, {
          amount: Math.round(order.totalAmount * 100),
        });
        order.paymentStatus = 'refunded';
        refundNote = 'Order cancelled and Razorpay refund initiated';
      } catch {
        refundNote = 'Order cancelled; refund pending manual/gateway processing';
      }
    }

    order.orderStatus = 'cancelled';
    order.trackingHistory.push({
      status: 'cancelled',
      note: refundNote,
      timestamp: new Date(),
    });

    await order.save();

    return sendSuccess(res, 200, 'Order cancelled successfully', { order });
  } catch (error) {
    next(error);
  }
};

export const updateMyOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    if (String(order.user) !== String(req.user._id)) {
      return next(new AppError('Forbidden: You can only edit your own orders', 403));
    }

    if (order.paymentStatus === 'paid') {
      return next(
        new AppError('Paid orders cannot be edited directly. Please cancel and reorder.', 400)
      );
    }

    if (!CANCELLABLE_STATUSES.includes(order.orderStatus)) {
      return next(
        new AppError(
          `Order cannot be edited once it is ${order.orderStatus.replace(/_/g, ' ')}`,
          400
        )
      );
    }

    const { items, shippingAddress } = req.body;
    if (items) {
      const { preparedItems, subtotal, totalAmount } = await validateAndPrepareOrderItems(items);
      order.items = preparedItems;
      order.subtotal = subtotal;
      order.totalAmount = totalAmount;
      order.razorpayOrderId = undefined;
    }

    if (shippingAddress) {
      order.shippingAddress = {
        ...order.shippingAddress.toObject(),
        ...shippingAddress,
      };
    }

    await order.save();

    return sendSuccess(res, 200, 'Order updated successfully', { order });
  } catch (error) {
    next(error);
  }
};
