# AR-Powered Live Commerce Platform (Phase 2)

Full-stack app with premium React frontend and Node/Express/MongoDB backend.

## Tech Stack

- Frontend: React + Tailwind + Framer Motion
- Backend: Node.js + Express + MongoDB (Mongoose)
- Auth: JWT + bcrypt

## Run Frontend

1. `npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev`

## Run Backend

1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env`
4. `npm run dev`

Frontend expects backend at `http://localhost:5000/api` by default.

## Key Features Implemented

- Signup/Login/Logout (JWT)
- Password hashing (bcrypt)
- Roles: `customer`, `seller`
- Product CRUD APIs (seller protected for create/delete)
- Cart APIs (add/remove/update/get)
- Order APIs (place/get history)
- Frontend JWT storage in localStorage
- Protected routes for Cart and Orders
- Frontend connected to backend APIs via `src/services/api.js`