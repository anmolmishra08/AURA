# Kyptronix LLP - Secure MERN E-Commerce Backend

A complete, production-ready, secure REST API backend for an e-commerce platform built with **Node.js**, **Express.js**, **MongoDB**, **Mongoose**, **JWT**, and **Razorpay** (Test Mode).

## Tech Stack

- **Runtime & Framework:** Node.js (ES Modules), Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-mongo-sanitize`, `cookie-parser`, `express-validator`
- **Payments:** Razorpay Node SDK (Sandbox / Test Mode + HMAC SHA256 Signature & Webhook Verification)
- **File Uploads:** Multer + Cloudinary SDK (with automatic local `/uploads` fallback for local development)

## Installation

1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Configure your environment variables in `.env`.
5. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

See `.env.example` for all required variables:
- `PORT`: Server port (default `5000`)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Strong random secret for signing JWTs
- `JWT_EXPIRES_IN`: Token expiration (e.g. `7d`)
- `CLIENT_URL`: React frontend origin (e.g. `http://localhost:5173`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`: Razorpay test credentials
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Cloudinary credentials (optional in local dev)

## Admin Setup

Public registration always assigns the `customer` role. To create an admin user:
```bash
npm run seed:admin
```
This reads `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `.env` (or uses safe defaults).

## API Endpoints

### Auth
- `POST /api/auth/register` — Register a new customer
- `POST /api/auth/login` — Login and receive JWT (Bearer + HttpOnly cookie)
- `GET /api/auth/me` — Get authenticated user profile
- `POST /api/auth/logout` — Clear auth cookie

### Products
- `GET /api/products` — List active products (`?search=&category=&sort=price_asc|price_desc|newest&page=1&limit=12`)
- `GET /api/products/:id` — Get single product details
- `POST /api/products` — Create product (Admin)
- `PUT /api/products/:id` — Update product (Admin)
- `DELETE /api/products/:id` — Soft-delete product (Admin)

### Image Upload
- `POST /api/upload` — Upload product image (`multipart/form-data`, field `image`, Admin)

### Orders
- `POST /api/orders` — Create order with server-side price & stock validation (Customer)
- `GET /api/orders/my-orders` — Get logged-in customer's order history
- `GET /api/orders/:id` — Get order details (Owner or Admin)

### Payments (Razorpay)
- `POST /api/payments/create-order` — Create Razorpay order for an application order
- `POST /api/payments/verify` — Verify Razorpay HMAC SHA256 signature, deduct stock atomically, and confirm order
- `POST /api/payments/webhook` — Razorpay webhook handler (raw body signature verification)

### Admin
- `GET /api/admin/dashboard` — Dashboard metrics, revenue, status summary, recent orders
- `GET /api/admin/orders` — List/search/filter all orders with pagination
- `PUT /api/admin/orders/:id/status` — Update order status with transition validation
