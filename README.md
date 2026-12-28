# AURA — Full-Stack MERN E-Commerce Platform
## Live Demo
[Visit AURA Ecommerce Store](https://aura-frontend-a2ws.onrender.com)

A complete, secure, production-ready e-commerce web application built for the **Kyptronix LLP Machine Test Assignment**.

## Features

- **Authentication & Authorization:** JWT authentication (Bearer + HttpOnly cookie), `bcryptjs` password hashing, role-based access (`customer` and `admin`), rate limiting on auth routes.
- **Storefront:** Hero landing page, featured products, category browsing, search, price sorting, pagination, and product details with stock validation.
- **Shopping Cart:** Persistent cart with quantity controls, stock-limit enforcement, and server-side price/stock validation at checkout.
- **Razorpay Sandbox Checkout:** Server-calculated totals, Razorpay order creation, Checkout modal, and HMAC SHA256 signature & webhook verification with atomic stock deduction.
- **Customer Portal:** Order confirmation, order history (`My Orders`), and profile management.
- **Admin Dashboard:** Revenue & order metrics, product CRUD with Cloudinary/local image upload, and order status management.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, Framer Motion, React Hot Toast
- **Backend:** Node.js (ES Modules), Express.js, MongoDB, Mongoose, JWT, `bcryptjs`, Razorpay SDK, Multer, Cloudinary SDK, Helmet, CORS, `express-mongo-sanitize`, `express-rate-limit`

## Folder Structure

```text
kyptronix-ecommerce/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI, layout, product, and modal components
│   │   ├── context/        # AuthContext and CartContext
│   │   ├── pages/          # Customer & Admin pages
│   │   ├── routes/         # ProtectedRoute & AdminRoute
│   │   ├── services/       # Centralized Axios API services
│   │   └── utils/          # Formatters & helpers
│   ├── vercel.json         # SPA rewrite rules for Vercel
│   └── .env.example
└── server/                 # Node.js + Express backend
    ├── config/             # DB, Razorpay, Cloudinary
    ├── controllers/        # Route controllers
    ├── middleware/         # Auth, Admin, Validation, Error handling
    ├── models/             # User, Product, Order, Payment
    ├── routes/             # Express routers
    ├── scripts/            # Admin seed script
    ├── services/           # Order & Payment business logic
    ├── tests/              # Integration test suite
    └── .env.example
```

## Local Setup

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env
# Update .env with your MONGODB_URI, JWT_SECRET, and Razorpay test keys
npm run seed:admin
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000/api
npm run dev
```

## Testing

Run the backend integration test suite (uses `mongodb-memory-server` and `supertest`):
```bash
cd server
node tests/api.test.js
```

Run the frontend production build:
```bash
cd client
npm run build
```

## Deployment

- **Frontend (Vercel):** Set root directory to `client`, build command `npm run build`, output directory `dist`, and environment variable `VITE_API_URL` pointing to your deployed backend `/api` URL. `client/vercel.json` handles SPA routing.
- **Backend (Render):** Set root directory to `server`, build command `npm install`, start command `npm start`, and configure `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `CLOUDINARY_*` environment variables.
