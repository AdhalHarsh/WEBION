# Backend - AR-Powered Live Commerce Platform (MySQL)

Node.js + Express + MySQL backend with JWT auth, role-based product management, cart, and orders.

## Setup

1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. Update `DATABASE_URL` in `.env`
5. Ensure MySQL server is running and database exists:
   - `CREATE DATABASE ar_live_commerce;`
6. Run Prisma setup:
   - `npm run prisma:generate`
   - `npm run prisma:migrate`
7. Start server:
   - `npm run dev`

## Required .env

```env
PORT=5000
DATABASE_URL="mysql://root:password@localhost:3306/ar_live_commerce"
JWT_SECRET=replace_with_strong_secret
CLIENT_URL=http://localhost:5173
```

## Security and Validation

- JWT route protection for cart/orders
- Role-based access (`seller`) for add/delete product
- `helmet` security headers
- Strict CORS allowlist
- Input validation/sanitization using `express-validator`
- Centralized error handling with proper status codes

## API Endpoints

### Auth
- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/logout`

### Products
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (seller only)
- `DELETE /api/products/:id` (seller only, own product)

### Cart (auth required)
- `POST /api/cart/add`
- `PUT /api/cart/update`
- `GET /api/cart`
- `DELETE /api/cart/remove`

### Orders (auth required)
- `POST /api/orders`
- `GET /api/orders`