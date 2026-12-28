import crypto from 'crypto';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { getRazorpayInstance } from '../config/razorpay.js';
import { deductOrderStockAtomically } from './orderService.js';
import { AppError } from '../utils/apiResponse.js';

export const createRazorpayOrderForAppOrder = async ({ orderId, userId }) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (String(order.user) !== String(userId)) {
    throw new AppError('Forbidden: You do not own this order', 403);
  }

  if (order.paymentStatus === 'paid') {
    throw new AppError('Order is already paid', 400);
  }

  if (order.orderStatus === 'cancelled') {
    throw new AppError('Cannot pay for a cancelled order', 400);
  }

  const razorpay = getRazorpayInstance();
  const amountInPaise = Math.round(order.totalAmount * 100);

  const rpOrder = await razorpay.orders.create({
    amount: amountInPaise,
    currency: order.currency || 'INR',
    receipt: `order_${order._id}`,
    notes: {
      appOrderId: String(order._id),
      userId: String(userId),
    },
  });

  order.razorpayOrderId = rpOrder.id;
  await order.save();

  await Payment.create({
    user: userId,
    order: order._id,
    provider: 'razorpay',
    razorpayOrderId: rpOrder.id,
    amount: order.totalAmount,
    currency: order.currency || 'INR',
    status: 'created',
    signatureVerified: false,
  });

  return {
    razorpayOrderId: rpOrder.id,
    amount: rpOrder.amount,
    currency: rpOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    orderId: order._id,
  };
};

export const verifyRazorpayPayment = async ({
  orderId,
  userId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (String(order.user) !== String(userId)) {
    throw new AppError('Forbidden: You do not own this order', 403);
  }

  if (order.paymentStatus === 'paid') {
    if (order.razorpayPaymentId === razorpay_payment_id) {
      return { order, alreadyProcessed: true };
    }
    throw new AppError('Order has already been paid', 400);
  }

  if (!order.razorpayOrderId || order.razorpayOrderId !== razorpay_order_id) {
    throw new AppError('Razorpay order ID mismatch', 400);
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new AppError('Razorpay secret is not configured', 500);
  }

  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    order.paymentStatus = 'failed';
    await order.save();

    await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      { status: 'failed', razorpayPaymentId: razorpay_payment_id, signatureVerified: false }
    );

    throw new AppError('Payment signature verification failed', 400);
  }

  await deductOrderStockAtomically(order);

  order.paymentStatus = 'paid';
  order.orderStatus = order.orderStatus === 'pending' ? 'confirmed' : order.orderStatus;
  order.razorpayPaymentId = razorpay_payment_id;
  order.stockDeducted = true;
  order.paidAt = new Date();
  order.trackingHistory.push({
    status: order.orderStatus,
    note: 'Payment verified and order confirmed',
    timestamp: new Date(),
  });
  await order.save();

  await Payment.findOneAndUpdate(
    { razorpayOrderId: razorpay_order_id },
    {
      razorpayPaymentId: razorpay_payment_id,
      status: 'paid',
      signatureVerified: true,
    }
  );

  return { order, alreadyProcessed: false };
};

export const handleRazorpayWebhook = async ({ rawBody, signature }) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new AppError('Razorpay webhook secret is not configured', 500);
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (expectedSignature !== signature) {
    throw new AppError('Invalid webhook signature', 400);
  }

  const event = JSON.parse(rawBody.toString('utf8'));
  const eventType = event.event;
  const paymentEntity = event.payload?.payment?.entity;

  if (!paymentEntity?.order_id) {
    return { handled: false, eventType };
  }

  const order = await Order.findOne({ razorpayOrderId: paymentEntity.order_id });
  if (!order) {
    return { handled: false, eventType };
  }

  if (eventType === 'payment.captured') {
    if (order.paymentStatus !== 'paid') {
      await deductOrderStockAtomically(order);
      order.paymentStatus = 'paid';
      order.orderStatus = order.orderStatus === 'pending' ? 'confirmed' : order.orderStatus;
      order.razorpayPaymentId = paymentEntity.id;
      order.stockDeducted = true;
      await order.save();

      await Payment.findOneAndUpdate(
        { razorpayOrderId: paymentEntity.order_id },
        {
          razorpayPaymentId: paymentEntity.id,
          status: 'paid',
          signatureVerified: true,
        }
      );
    }
  } else if (eventType === 'payment.failed') {
    if (order.paymentStatus !== 'paid') {
      order.paymentStatus = 'failed';
      await order.save();

      await Payment.findOneAndUpdate(
        { razorpayOrderId: paymentEntity.order_id },
        {
          razorpayPaymentId: paymentEntity.id,
          status: 'failed',
        }
      );
    }
  }

  return { handled: true, eventType };
};
