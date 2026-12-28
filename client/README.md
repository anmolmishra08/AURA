# AURA — MERN E-Commerce Frontend

A modern, responsive React + Vite + Tailwind CSS e-commerce frontend built for the Kyptronix LLP machine test assignment.

## Installation

1. Navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure `.env` (already pre-configured for local development):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Features

- **Storefront:** Hero, featured products, category browsing, search, sorting, pagination, and product details with stock validation.
- **Authentication:** JWT-based login & registration with role-based redirects (`customer` vs `admin`).
- **Shopping Cart:** Persistent cart with quantity/stock checks.
- **Razorpay Checkout:** Server-validated order creation, Razorpay Checkout modal, and backend HMAC SHA256 signature verification.
- **Customer Portal:** Order history, order confirmation details, and profile management.
- **Admin Dashboard:** Overview metrics, product CRUD with image upload, and order status management.

## Available Routes

- `/` — Home
- `/shop` — Product catalog
- `/products/:id` — Product details
- `/login` & `/register` — Authentication
- `/cart` — Shopping cart
- `/checkout` — Protected checkout
- `/order-success/:id` — Order confirmation
- `/my-orders` — Customer order history
- `/profile` — User profile
- `/admin`, `/admin/products`, `/admin/orders` — Admin dashboard
