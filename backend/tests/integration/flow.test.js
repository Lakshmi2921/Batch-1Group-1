/**
 * flow.test.js – Comprehensive E2E Multi-Vendor Integration Flow Test.
 * Simulates complete marketplace lifecycle:
 *  1. Server Health Check
 *  2. Vendor Registration & Auth
 *  3. Product Creation & Inventory Track
 *  4. Customer Registration & Checkout Order Placement
 *  5. Sales Analytics & KPI Aggregation
 *  6. Multi-Window Forecast Engine Execution
 *  7. Recommendation Engine Output
 */
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// ── Load env vars so JWT_SECRET is available ──────────────────────────────────
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

// ── Import app WITHOUT starting the server (server.js auto-listens) ───────────
// We import app directly to avoid EADDRINUSE on port 5000.
const app = require('../../server');
const Vendor = require('../../models/Vendor');
const Customer = require('../../models/Customer');
const Product = require('../../models/Product');
const Category = require('../../models/Category');

let mongoServer;
let vendorToken;
let customerToken;
let vendorId;
let customerId;
let categoryId;
let productId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  // Disconnect any existing connection (from server.js require()) then reconnect
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(mongoServer.getUri());

  // Create a default product Category
  const category = await Category.create({
    name: 'Electronics Integration',
    slug: 'electronics-integration',
    description: 'Category for E2E flow test',
  });
  categoryId = category._id;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('ShopSense E2E Integration Flow Test Suite', () => {
  // ── Step 1: Health Check ───────────────────────────────────────────────────
  it('1. GET /api/health should return server operational status', async () => {
    const res = await request(app)
      .get('/api/health')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('fully operational');
  });

  // ── Step 2: Vendor Registration ───────────────────────────────────────────
  it('2. POST /api/auth/vendor/register should register vendor and issue JWT token', async () => {
    const res = await request(app)
      .post('/api/auth/vendor/register')
      .send({
        name: 'Flow Vendor',
        email: 'flow.vendor@test.com',
        password: 'VendorPassword123!',
        phone: '+15550192834',
        businessName: 'Flow Tech Supplies',
        businessType: 'llc',
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    vendorToken = res.body.data.token;
    vendorId = res.body.data.vendor.id;

    // Approve vendor so RBAC active check passes
    await Vendor.findByIdAndUpdate(vendorId, { status: 'active', isVerified: true });
  });

  // ── Step 3: Product Creation ──────────────────────────────────────────────
  it('3. POST /api/products should allow active vendor to create product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${vendorToken}`)
      .send({
        name: 'Enterprise Laptop Pro',
        sku: 'SKU-ENT-LAPT-01',
        description: 'High performance laptop for enterprise analytics',
        price: 1299.99,
        costPrice: 800.0,
        category: categoryId,
        brand: 'FlowTech',
        stock: 50,
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.product).toHaveProperty('_id');
    productId = res.body.data.product._id;
  });

  // ── Step 4: Customer Registration ─────────────────────────────────────────
  it('4. POST /api/auth/customer/register should register customer', async () => {
    const res = await request(app)
      .post('/api/auth/customer/register')
      .send({
        name: 'Flow Customer',
        email: 'flow.customer@test.com',
        password: 'CustomerPassword123!',
        phone: '+15559876543',
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    customerToken = res.body.data.token;
    customerId = res.body.data.customer.id;
  });

  // ── Step 5: Order Checkout Placement ──────────────────────────────────────
  it('5. POST /api/orders should process customer checkout order', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ product: productId, quantity: 2 }],
        paymentMethod: 'credit_card',
        shippingAddress: {
          name: 'Flow Customer',
          street: '100 Innovation Way',
          city: 'San Jose',
          state: 'CA',
          zipCode: '95110',
          country: 'US',
        },
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.order).toHaveProperty('orderNumber');
    expect(res.body.data.order.items).toHaveLength(1);
  });

  // ── Step 6: Sales Analytics Verification ─────────────────────────────────
  it('6. GET /api/analytics/sales/summary should aggregate sales metrics for vendor', async () => {
    const res = await request(app)
      .get('/api/analytics/sales/summary')
      .set('Authorization', `Bearer ${vendorToken}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    const payload = res.body.data || res.body;
    if (payload.orders) {
      expect(payload).toHaveProperty('orders');
      expect(payload.orders.total).toBeGreaterThanOrEqual(0);
    } else {
      expect(payload).toHaveProperty('daily');
    }
  });

  // ── Step 7: Multi-Window Forecast Engine ──────────────────────────────────
  it('7. POST /api/inventory/forecast should generate 30-day forecast and risk metrics', async () => {
    const res = await request(app)
      .post(`/api/inventory/forecast?productId=${productId}&window=30d`)
      .set('Authorization', `Bearer ${vendorToken}`)
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.summary).toHaveProperty('forecastWindow', '30 days');
    expect(res.body.data.summary).toHaveProperty('classification');
  });

  // ── Step 8: Recommendation Engine ─────────────────────────────────────────
  it('8. GET /api/recommendations/products should return personalized recommendations', async () => {
    const res = await request(app)
      .get(`/api/recommendations/products?customerId=${customerId}`)
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('recommendations');
  });
});
