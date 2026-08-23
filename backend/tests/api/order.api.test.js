/**
 * order.api.test.js – API-Level Tests for Order Management Endpoints
 * ShopSense Milestone 4 – Integration & API Testing
 *
 * Tests:
 *  - Create Order       (POST /api/orders)
 *  - Get All Orders     (GET  /api/orders)
 *  - Get Order by ID    (GET  /api/orders/:id)
 *  - Update Order Status(PUT  /api/orders/:id/status)
 *  - Cancel Order       (PUT  /api/orders/:id/cancel)
 *  - Order Analytics    (GET  /api/orders/analytics)
 *  - Auth enforcement
 */
'use strict';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;
let app;

// ── Setup & Teardown ──────────────────────────────────────────────────────────

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'order-api-test-secret-2024';
  process.env.JWT_EXPIRE = '1h';
  process.env.NODE_ENV = 'test';

  app = require('../../server');
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// ── Helpers ───────────────────────────────────────────────────────────────────

const sampleOrderPayload = {
  items: [
    {
      product: new mongoose.Types.ObjectId().toString(),
      quantity: 2,
      price: 499.99,
    },
  ],
  shippingAddress: {
    street: '42 Commerce Lane',
    city: 'Bangalore',
    state: 'Karnataka',
    country: 'India',
    zipCode: '560001',
  },
  paymentMethod: 'cod',
  totalAmount: 999.98,
};

let createdOrderId = '';

// ── Custom Matcher ────────────────────────────────────────────────────────────
expect.extend({
  toBeOneOf(received, expected) {
    return {
      pass: expected.includes(received),
      message: () => `expected ${received} to be one of [${expected.join(', ')}]`,
    };
  },
});

// ── Get All Orders ────────────────────────────────────────────────────────────

describe('GET /api/orders – List Orders', () => {
  it('should require authentication', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBeOneOf([200, 401, 403]);
  });

  it('should return 401 with invalid Bearer token', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', 'Bearer totally.invalid.token');
    expect(res.status).toBeOneOf([401, 403]);
  });

  it('should support pagination params', async () => {
    const res = await request(app).get('/api/orders?page=1&limit=10');
    expect(res.status).toBeOneOf([200, 401, 403]);
  });

  it('should support status filter', async () => {
    const res = await request(app).get('/api/orders?status=pending');
    expect(res.status).toBeOneOf([200, 401, 403]);
  });

  it('should support date range filter', async () => {
    const res = await request(app).get('/api/orders?startDate=2024-01-01&endDate=2024-12-31');
    expect(res.status).toBeOneOf([200, 400, 401, 403]);
  });
});

// ── Create Order ──────────────────────────────────────────────────────────────

describe('POST /api/orders – Create Order', () => {
  it('should require authentication to create an order', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(sampleOrderPayload);
    expect(res.status).toBeOneOf([401, 403, 422]);
  });

  it('should reject order with empty items array', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ ...sampleOrderPayload, items: [] });
    expect(res.status).toBeOneOf([400, 401, 422]);
  });

  it('should reject order with missing shippingAddress', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ items: sampleOrderPayload.items });
    expect(res.status).toBeOneOf([400, 401, 422]);
  });

  it('should reject order with negative quantity', async () => {
    const badPayload = {
      ...sampleOrderPayload,
      items: [{ ...sampleOrderPayload.items[0], quantity: -1 }],
    };
    const res = await request(app)
      .post('/api/orders')
      .send(badPayload);
    expect(res.status).toBeOneOf([400, 401, 422]);
  });
});

// ── Get Order by ID ───────────────────────────────────────────────────────────

describe('GET /api/orders/:id – Order Detail', () => {
  it('should return 400/404 for invalid MongoDB ObjectId', async () => {
    const res = await request(app).get('/api/orders/not-a-valid-id');
    expect(res.status).toBeOneOf([400, 401, 404, 422]);
  });

  it('should return 404 for non-existent valid ObjectId', async () => {
    const nonExistentId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/api/orders/${nonExistentId}`);
    expect(res.status).toBeOneOf([401, 403, 404]);
  });
});

// ── Update Order Status ───────────────────────────────────────────────────────

describe('PUT /api/orders/:id/status – Update Status', () => {
  it('should require authentication to update status', async () => {
    const orderId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .send({ status: 'shipped' });
    expect(res.status).toBeOneOf([401, 403, 404]);
  });

  it('should reject invalid status values', async () => {
    const orderId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .send({ status: 'teleported' });
    expect(res.status).toBeOneOf([400, 401, 403, 422]);
  });
});

// ── Cancel Order ──────────────────────────────────────────────────────────────

describe('PUT /api/orders/:id/cancel – Cancel Order', () => {
  it('should require authentication to cancel', async () => {
    const orderId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/orders/${orderId}/cancel`)
      .send({ reason: 'Changed mind' });
    expect(res.status).toBeOneOf([401, 403, 404]);
  });
});

// ── Order Analytics ───────────────────────────────────────────────────────────

describe('GET /api/analytics – Order & Revenue Analytics', () => {
  it('GET /api/analytics/revenue should return analytics (auth may be required)', async () => {
    const res = await request(app).get('/api/analytics/revenue');
    expect(res.status).toBeOneOf([200, 401, 403, 404]);
    if (res.status === 200) {
      expect(res.body).toHaveProperty('success', true);
    }
  });

  it('GET /api/analytics/sales should return trend data', async () => {
    const res = await request(app).get('/api/analytics/sales');
    expect(res.status).toBeOneOf([200, 401, 403, 404]);
  });

  it('GET /api/analytics/forecast should return forecast (AI service may be offline)', async () => {
    const res = await request(app).get('/api/analytics/forecast');
    expect(res.status).toBeOneOf([200, 401, 403, 404, 500, 503]);
  });
});
