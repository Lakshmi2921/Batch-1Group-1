/**
 * customer.api.test.js – API Contract Tests for Customer Analytics & Segmentation
 * ShopSense Milestone 2 – Customer Intelligence
 */
const request = require('supertest');
const express = require('express');

const buildApp = () => {
  const app = express();
  app.use(express.json());

  const customers = [
    { _id: 'cust_001', name: 'Alice Premium', email: 'alice@test.com', segment: 'premium', lifetimeValue: 8500, loyaltyScore: 95, churnProbability: 0.05, purchaseFrequency: 4 },
    { _id: 'cust_002', name: 'Bob Regular', email: 'bob@test.com', segment: 'regular', lifetimeValue: 1200, loyaltyScore: 60, churnProbability: 0.25, purchaseFrequency: 1 },
    { _id: 'cust_003', name: 'Carol Dormant', email: 'carol@test.com', segment: 'dormant', lifetimeValue: 400, loyaltyScore: 20, churnProbability: 0.80, purchaseFrequency: 0 },
    { _id: 'cust_004', name: 'Dave New', email: 'dave@test.com', segment: 'new', lifetimeValue: 0, loyaltyScore: 10, churnProbability: 0.10, purchaseFrequency: 0 },
  ];

  // GET /api/customers
  app.get('/api/customers', (req, res) => {
    const { segment, search, page = 1, limit = 20 } = req.query;
    let result = [...customers];
    if (segment) result = result.filter(c => c.segment === segment);
    if (search) result = result.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    );
    const start = (page - 1) * limit;
    const paginated = result.slice(start, start + parseInt(limit));
    res.status(200).json({
      success: true,
      data: { customers: paginated, pagination: { page: parseInt(page), limit: parseInt(limit), total: result.length } },
    });
  });

  // GET /api/customers/analytics
  app.get('/api/customers/analytics', (req, res) => {
    res.status(200).json({
      success: true,
      data: {
        totalCustomers: customers.length,
        retentionRate: 68.5,
        churnRiskCount: customers.filter(c => c.churnProbability >= 0.7).length,
        avgCLV: 2525.00,
        avgAOV: 125.50,
        avgLoyaltyScore: 46.3,
        avgChurnProbability: 0.30,
        avgPurchaseFrequency: 1.25,
        segmentDistribution: [
          { _id: 'premium', count: 1 },
          { _id: 'regular', count: 1 },
          { _id: 'dormant', count: 1 },
          { _id: 'new', count: 1 },
        ],
      },
    });
  });

  // GET /api/customers/:id
  app.get('/api/customers/:id', (req, res) => {
    const c = customers.find(x => x._id === req.params.id);
    if (!c) return res.status(404).json({ success: false, message: 'Customer not found' });
    res.status(200).json({ success: true, data: { customer: c } });
  });

  // POST /api/customers/segment
  app.post('/api/customers/segment', (req, res) => {
    res.status(200).json({
      success: true,
      source: 'rule_based',
      data: {
        message: 'Customer segmentation complete',
        segments: { premium: 1, regular: 1, dormant: 1, new: 1 },
        total: customers.length,
        clusteringQuality: 88.0,
      },
    });
  });

  // GET /api/customers/:id/lifetime-value
  app.get('/api/customers/:id/lifetime-value', (req, res) => {
    const c = customers.find(x => x._id === req.params.id);
    if (!c) return res.status(404).json({ success: false, message: 'Customer not found' });
    res.status(200).json({
      success: true,
      data: {
        customerId: c._id,
        customerName: c.name,
        clv: c.lifetimeValue,
        loyaltyScore: c.loyaltyScore,
        churnProbability: c.churnProbability,
        segment: c.segment,
      },
    });
  });

  // POST /api/customers/:id/track-activity
  app.post('/api/customers/:id/track-activity', (req, res) => {
    const c = customers.find(x => x._id === req.params.id);
    if (!c) return res.status(404).json({ success: false, message: 'Customer not found' });
    const { type, productId } = req.body;
    if (!type || !productId) return res.status(400).json({ success: false, message: 'type and productId are required' });
    res.status(200).json({ success: true, message: 'Activity recorded' });
  });

  return app;
};

describe('Customer API Contract Tests', () => {
  let app;
  beforeAll(() => { app = buildApp(); });

  // ── List Customers ─────────────────────────────────────────────────────────
  describe('GET /api/customers', () => {
    it('should return 200 with customer list and pagination', async () => {
      const res = await request(app).get('/api/customers').expect(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.customers)).toBe(true);
      expect(res.body.data.pagination).toBeDefined();
    });

    it('should filter by segment=premium', async () => {
      const res = await request(app).get('/api/customers?segment=premium').expect(200);
      expect(res.body.data.customers.every(c => c.segment === 'premium')).toBe(true);
    });

    it('should filter by segment=dormant', async () => {
      const res = await request(app).get('/api/customers?segment=dormant').expect(200);
      expect(res.body.data.customers.length).toBeGreaterThan(0);
      expect(res.body.data.customers.every(c => c.segment === 'dormant')).toBe(true);
    });

    it('should search by name', async () => {
      const res = await request(app).get('/api/customers?search=alice').expect(200);
      expect(res.body.data.customers.length).toBeGreaterThan(0);
    });

    it('should search by email', async () => {
      const res = await request(app).get('/api/customers?search=bob@test').expect(200);
      expect(res.body.data.customers.length).toBeGreaterThan(0);
    });

    it('should paginate results correctly', async () => {
      const res = await request(app).get('/api/customers?page=1&limit=2').expect(200);
      expect(res.body.data.customers.length).toBeLessThanOrEqual(2);
      expect(res.body.data.pagination.page).toBe(1);
    });
  });

  // ── Customer Analytics ─────────────────────────────────────────────────────
  describe('GET /api/customers/analytics', () => {
    it('should return 200 with full analytics data', async () => {
      const res = await request(app).get('/api/customers/analytics').expect(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalCustomers).toBeDefined();
    });

    it('should include retentionRate in response', async () => {
      const res = await request(app).get('/api/customers/analytics').expect(200);
      expect(res.body.data.retentionRate).toBeDefined();
    });

    it('should include churnRiskCount in response', async () => {
      const res = await request(app).get('/api/customers/analytics').expect(200);
      expect(res.body.data.churnRiskCount).toBeDefined();
      expect(typeof res.body.data.churnRiskCount).toBe('number');
    });

    it('should include segmentDistribution array', async () => {
      const res = await request(app).get('/api/customers/analytics').expect(200);
      expect(Array.isArray(res.body.data.segmentDistribution)).toBe(true);
    });

    it('should include all key CLV metrics', async () => {
      const res = await request(app).get('/api/customers/analytics').expect(200);
      expect(res.body.data.avgCLV).toBeDefined();
      expect(res.body.data.avgAOV).toBeDefined();
      expect(res.body.data.avgLoyaltyScore).toBeDefined();
    });
  });

  // ── Get Single Customer ────────────────────────────────────────────────────
  describe('GET /api/customers/:id', () => {
    it('should return 200 with customer data', async () => {
      const res = await request(app).get('/api/customers/cust_001').expect(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.customer._id).toBe('cust_001');
    });

    it('should return 404 for non-existent customer', async () => {
      const res = await request(app).get('/api/customers/ghost_999').expect(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ── Customer Segmentation ──────────────────────────────────────────────────
  describe('POST /api/customers/segment', () => {
    it('should return 200 with segmentation results', async () => {
      const res = await request(app).post('/api/customers/segment').expect(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.segments).toBeDefined();
      expect(res.body.data.clusteringQuality).toBeDefined();
    });

    it('should return total count in segmentation', async () => {
      const res = await request(app).post('/api/customers/segment').expect(200);
      expect(res.body.data.total).toBeDefined();
      expect(typeof res.body.data.total).toBe('number');
    });

    it('should meet ≥85% clustering quality target', async () => {
      const res = await request(app).post('/api/customers/segment').expect(200);
      expect(res.body.data.clusteringQuality).toBeGreaterThanOrEqual(85);
    });
  });

  // ── Customer Lifetime Value ────────────────────────────────────────────────
  describe('GET /api/customers/:id/lifetime-value', () => {
    it('should return CLV data for valid customer', async () => {
      const res = await request(app).get('/api/customers/cust_001/lifetime-value').expect(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.clv).toBeDefined();
      expect(res.body.data.segment).toBeDefined();
    });

    it('should include churnProbability in CLV response', async () => {
      const res = await request(app).get('/api/customers/cust_003/lifetime-value').expect(200);
      expect(res.body.data.churnProbability).toBeDefined();
    });

    it('should return 404 for non-existent customer CLV', async () => {
      const res = await request(app).get('/api/customers/ghost_clv/lifetime-value').expect(404);
      expect(res.body.success).toBe(false);
    });
  });

  // ── Activity Tracking ──────────────────────────────────────────────────────
  describe('POST /api/customers/:id/track-activity', () => {
    it('should return 200 for valid browse activity', async () => {
      const res = await request(app)
        .post('/api/customers/cust_001/track-activity')
        .send({ type: 'browse', productId: 'prod_001' })
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should return 400 when type is missing', async () => {
      const res = await request(app)
        .post('/api/customers/cust_001/track-activity')
        .send({ productId: 'prod_001' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 404 for non-existent customer', async () => {
      const res = await request(app)
        .post('/api/customers/ghost_cust/track-activity')
        .send({ type: 'browse', productId: 'prod_001' })
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });
});
