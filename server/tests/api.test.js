import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = 'test_jwt_secret_for_kyptronix_12345';
process.env.JWT_EXPIRES_IN = '1d';
process.env.RAZORPAY_KEY_ID = 'rzp_test_1234567890';
process.env.RAZORPAY_KEY_SECRET = 'test_razorpay_secret_key';
process.env.NODE_ENV = 'test';

import app from '../app.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

let mongod;

async function runTests() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  console.log('Connected to in-memory MongoDB');

  // 1. Health check
  const healthRes = await request(app).get('/api/health');
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.body.success, true);
  console.log('PASS: GET /api/health');

  // 2. Customer registration
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Test Customer',
    email: 'customer@example.com',
    password: 'Password123!',
    role: 'admin', // Should be ignored; must default to customer
  });
  assert.equal(regRes.status, 201);
  assert.equal(regRes.body.data.user.role, 'customer');
  assert.equal(regRes.body.data.user.password, undefined);
  const customerToken = regRes.body.data.token;
  console.log('PASS: POST /api/auth/register (role forced to customer, password hidden)');

  // Duplicate email
  const dupRes = await request(app).post('/api/auth/register').send({
    name: 'Test Customer 2',
    email: 'customer@example.com',
    password: 'Password123!',
  });
  assert.equal(dupRes.status, 409);
  console.log('PASS: Duplicate email rejected (409)');

  // 3. Login & JWT protection
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'customer@example.com',
    password: 'Password123!',
  });
  assert.equal(loginRes.status, 200);
  assert.ok(loginRes.body.data.token);

  const meNoToken = await request(app).get('/api/auth/me');
  assert.equal(meNoToken.status, 401);

  const meWithToken = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${customerToken}`);
  assert.equal(meWithToken.status, 200);
  assert.equal(meWithToken.body.data.user.email, 'customer@example.com');
  console.log('PASS: POST /api/auth/login & GET /api/auth/me');

  // 4. Admin setup & role protection
  await User.create({
    name: 'Admin User',
    email: 'admin@kyptronix.com',
    password: 'AdminPassword123!',
    role: 'admin',
  });
  const adminLogin = await request(app).post('/api/auth/login').send({
    email: 'admin@kyptronix.com',
    password: 'AdminPassword123!',
  });
  const adminToken = adminLogin.body.data.token;

  const customerAdminAttempt = await request(app)
    .get('/api/admin/dashboard')
    .set('Authorization', `Bearer ${customerToken}`);
  assert.equal(customerAdminAttempt.status, 403);
  console.log('PASS: Customer blocked from admin routes (403)');

  // 5. Product CRUD
  const createProd = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      name: 'Wireless Headphones',
      description: 'Noise cancelling headphones',
      price: 2999,
      image: 'https://example.com/headphones.jpg',
      category: 'Electronics',
      stock: 5,
    });
  assert.equal(createProd.status, 201);
  const productId = createProd.body.data.product._id;

  const listProd = await request(app).get('/api/products?search=Wireless&category=Electronics&sort=price_asc');
  assert.equal(listProd.status, 200);
  assert.equal(listProd.body.data.products.length, 1);
  assert.equal(listProd.body.data.pagination.total, 1);

  const singleProd = await request(app).get(`/api/products/${productId}`);
  assert.equal(singleProd.status, 200);

  const updateProd = await request(app)
    .put(`/api/products/${productId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ price: 2499 });
  assert.equal(updateProd.status, 200);
  assert.equal(updateProd.body.data.product.price, 2499);
  console.log('PASS: Product CRUD & search/filter/pagination');

  // 6. Order creation & stock validation
  const overStockOrder = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      items: [{ product: productId, quantity: 10 }],
      shippingAddress: {
        fullName: 'Test Customer',
        phone: '9999999999',
        street: '123 Main St',
        city: 'Kolkata',
        state: 'WB',
        postalCode: '700001',
      },
    });
  assert.equal(overStockOrder.status, 400);

  const orderRes = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      items: [{ product: productId, quantity: 2, price: 1 }], // tampered price ignored
      shippingAddress: {
        fullName: 'Test Customer',
        phone: '9999999999',
        street: '123 Main St',
        city: 'Kolkata',
        state: 'WB',
        postalCode: '700001',
      },
    });
  assert.equal(orderRes.status, 201);
  assert.equal(orderRes.body.data.totalAmount, 4998); // 2 * 2499
  const orderId = orderRes.body.data.orderId;
  console.log('PASS: POST /api/orders (server-side price & stock validation)');

  // 7. Payment verification (HMAC SHA256)
  const rpOrderId = 'order_test_123';
  const rpPaymentId = 'pay_test_456';
  await Order.findByIdAndUpdate(orderId, { razorpayOrderId: rpOrderId });

  const badVerify = await request(app)
    .post('/api/payments/verify')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      orderId,
      razorpay_order_id: rpOrderId,
      razorpay_payment_id: rpPaymentId,
      razorpay_signature: 'invalid_sig',
    });
  assert.equal(badVerify.status, 400);

  const validSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${rpOrderId}|${rpPaymentId}`)
    .digest('hex');

  const goodVerify = await request(app)
    .post('/api/payments/verify')
    .set('Authorization', `Bearer ${customerToken}`)
    .send({
      orderId,
      razorpay_order_id: rpOrderId,
      razorpay_payment_id: rpPaymentId,
      razorpay_signature: validSig,
    });
  assert.equal(goodVerify.status, 200);
  assert.equal(goodVerify.body.data.order.paymentStatus, 'paid');
  assert.equal(goodVerify.body.data.order.orderStatus, 'confirmed');

  // Verify stock was deducted (5 - 2 = 3)
  const prodAfterPay = await request(app).get(`/api/products/${productId}`);
  assert.equal(prodAfterPay.body.data.product.stock, 3);
  console.log('PASS: POST /api/payments/verify (HMAC SHA256 & atomic stock deduction)');

  // 8. Customer order history
  const myOrders = await request(app)
    .get('/api/orders/my-orders')
    .set('Authorization', `Bearer ${customerToken}`);
  assert.equal(myOrders.status, 200);
  assert.equal(myOrders.body.data.orders.length, 1);
  console.log('PASS: GET /api/orders/my-orders');

  // 9. Admin dashboard & order status update
  const dashRes = await request(app)
    .get('/api/admin/dashboard')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(dashRes.status, 200);
  assert.equal(dashRes.body.data.totalRevenue, 4998);

  const statusRes = await request(app)
    .put(`/api/admin/orders/${orderId}/status`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ orderStatus: 'shipped' });
  assert.equal(statusRes.status, 200);
  assert.equal(statusRes.body.data.order.orderStatus, 'shipped');
  console.log('PASS: Admin dashboard & order status management');

  console.log('\nALL BACKEND API TESTS PASSED!');
}

runTests()
  .catch((err) => {
    console.error('TEST FAILED:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });
