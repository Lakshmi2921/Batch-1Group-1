# Backend Development Documentation - ShopSense

This document summarizes the backend build, folder layout, APIs catalog list, security mechanisms, and data processing architectures.

---

## 1. Directory Architecture

```
backend/
├── config/
│   ├── db.js          (Mongoose DB configuration)
│   └── redis.js       (Redis/In-memory cache configurations)
├── middleware/
│   ├── auth.js        (JWT token validations)
│   ├── rbac.js        (Role verification authorization keys)
│   ├── rateLimiter.js (Express rate limits)
│   ├── validator.js   (Joi validation schemas)
│   ├── security.js    (Helmet, CORS, parameter pollution protection)
│   └── errorHandler.js(Central error mappings handler)
├── models/            (17 schema models declarations)
├── controllers/       (Handler controllers managing resources operations)
├── routes/            (13 modular route routers)
├── services/
│   ├── emailService.js(Nodemailer mailer service)
│   └── socketService.js(Websocket broadcast dispatcher)
└── server.js          (Express app server configuration entry point)
```

---

## 2. API Endpoints Catalog

### 2.1 Identity & Authentication
- `POST /api/auth/vendor/register` (Vendor signup application)
- `POST /api/auth/customer/register` (Customer registration)
- `POST /api/auth/vendor/login` (Seller credentials validation)
- `POST /api/auth/customer/login` (Buyer credentials validation)
- `POST /api/auth/admin/login` (Platform operator entry point)
- `GET /api/auth/verify-email/:token` (Email verification token verification)

### 2.2 Product Catalogue & Storefronts
- `GET /api/products` (List items with text search, categories filters, pagination)
- `GET /api/products/:id` (Fetch detailed item info, increments view logs)
- `POST /api/products` (Authorized: Vendor product creations, initializes stock tracker)
- `PUT /api/products/:id` (Authorized: Update details, matches inventory counts)
- `DELETE /api/products/:id` (Authorized: Wipe product, deletes related stock maps)

### 2.3 Operations & Analytics
- `GET /api/inventory` (Fetch warehouse stock sheets)
- `PUT /api/inventory/:id` (Record stock adjustments, issues low-stock emails)
- `POST /api/orders` (Process checkout, reserve stock, generate sales ledgers)
- `GET /api/analytics/sales` (Aggregate sales metrics calculations)
- `GET /api/reports/pdf` / `/csv` (Generate downloadable invoice registers and reports)

---

## 3. Caching & Real-Time Telemetry

1. **Caching Engine**: Wraps in-memory cache models (`config/redis.js`) mimicking Redis APIs (`get`, `set`, `del`) for caching catalog records.
2. **WebSocket Integration**: Integrates socket.io. When checkout runs, backend issues `emitNotification` to broadcast updates to the corresponding vendor console instantly.
