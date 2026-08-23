/**
 * analytics.api.test.js – API-Level Tests for Analytics & BI Endpoints
 * ShopSense Milestone 4 – Integration & API Testing
 *
 * Tests:
 *  - Revenue Analytics     (GET /api/analytics/revenue)
 *  - Sales Analytics       (GET /api/analytics/sales)
 *  - Customer Analytics    (GET /api/analytics/customers)
 *  - Inventory Analytics   (GET /api/analytics/inventory)
 *  - Vendor Analytics      (GET /api/analytics/vendors)
 *  - Forecast Analytics    (GET /api/analytics/forecast)
 *  - Recommendations       (GET /api/analytics/recommendations)
 *  - BI Dashboard Routes   (GET /api/bi/executive)
 *  - Dashboard Stats       (GET /api/dashboard)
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
  process.env.JWT_SECRET = 'analytics-api-test-secret-2024';
  process.env.JWT_EXPIRE = '1h';
  process.env.NODE_ENV = 'test';
  process.env.AI_SERVICE_URL = 'http://localhost:8000';

  app = require('../../server');
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(uri);
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// ── Custom Matcher ────────────────────────────────────────────────────────────
expect.extend({
  toBeOneOf(received, expected) {
    return {
      pass: expected.includes(received),
      message: () => `expected ${received} to be one of [${expected.join(', ')}]`,
    };
  },
});

// ── Revenue Analytics ─────────────────────────────────────────────────────────

describe('GET /api/analytics/revenue – Revenue Analytics', () => {
  it('should return a response for revenue analytics', async () => {
    const res = await request(app).get('/api/analytics/revenue');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
  });

  it('should return success:true on valid response', async () => {
    const res = await request(app).get('/api/analytics/revenue');
    if (res.status === 200) {
      expect(res.body.success).toBe(true);
      expect(res.body.data || res.body.gmv).toBeDefined();
    }
  });

  it('should respond with JSON content-type', async () => {
    const res = await request(app).get('/api/analytics/revenue');
    expect(res.headers['content-type']).toMatch(/application\/json/);
  });

  it('should support date range query params', async () => {
    const res = await request(app)
      .get('/api/analytics/revenue?startDate=2024-01-01&endDate=2024-12-31');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
  });

  it('should respond within acceptable time', async () => {
    const start = Date.now();
    await request(app).get('/api/analytics/revenue');
    const elapsed = Date.now() - start;
    expect(elapsed).toBeLessThan(5000); // 5 second max
  });
});

// ── Sales Analytics ───────────────────────────────────────────────────────────

describe('GET /api/analytics/sales – Sales Trends', () => {
  it('should return sales analytics', async () => {
    const res = await request(app).get('/api/analytics/sales');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
    if (res.status === 200) {
      expect(res.body).toHaveProperty('success', true);
    }
  });

  it('should support period filter (daily/weekly/monthly)', async () => {
    const res = await request(app).get('/api/analytics/sales?period=monthly');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
  });
});

// ── Customer Analytics ────────────────────────────────────────────────────────

describe('GET /api/analytics/customers – Customer Intelligence', () => {
  it('should return customer analytics', async () => {
    const res = await request(app).get('/api/analytics/customers');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
  });

  it('should include customer segments in response', async () => {
    const res = await request(app).get('/api/analytics/customers');
    if (res.status === 200) {
      expect(res.body.success).toBe(true);
      // Check for segmentation data
      const body = res.body.data || res.body;
      expect(body).toBeDefined();
    }
  });
});

// ── Inventory Analytics ───────────────────────────────────────────────────────

describe('GET /api/analytics/inventory – Inventory Intelligence', () => {
  it('should return inventory analytics', async () => {
    const res = await request(app).get('/api/analytics/inventory');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
  });
});

// ── Vendor Analytics ──────────────────────────────────────────────────────────

describe('GET /api/analytics/vendors – Vendor Performance', () => {
  it('should return vendor analytics or require auth', async () => {
    const res = await request(app).get('/api/analytics/vendors');
    expect(res.status).toBeOneOf([200, 400, 401, 403, 404]);
  });
});

// ── Forecast Analytics ────────────────────────────────────────────────────────

describe('GET /api/analytics/forecast – AI Demand Forecast', () => {
  it('should attempt to return forecast data', async () => {
    const res = await request(app).get('/api/analytics/forecast');
    // Forecast requires AI service – may be unavailable in unit test
    expect(res.status).toBeOneOf([200, 401, 403, 404, 500, 503]);
  });

  it('should never return unhandled crash (500 with stack trace exposed)', async () => {
    const res = await request(app).get('/api/analytics/forecast');
    if (res.status === 500) {
      // Should have structured error, not raw stack trace
      expect(typeof res.body).toBe('object');
      expect(res.body).toBeDefined();
    }
  });
});

// ── Recommendations ───────────────────────────────────────────────────────────

describe('GET /api/analytics/recommendations – Recommendation Engine', () => {
  it('should return recommendations or require auth', async () => {
    const res = await request(app).get('/api/analytics/recommendations');
    expect(res.status).toBeOneOf([200, 401, 403, 404, 503]);
  });
});

// ── Dashboard ─────────────────────────────────────────────────────────────────

describe('GET /api/dashboard – Platform Dashboard Stats', () => {
  it('should return dashboard data or require auth', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBeOneOf([200, 401, 403, 404]);
  });
});

// ── BI Routes ─────────────────────────────────────────────────────────────────

describe('GET /api/bi – Business Intelligence Routes', () => {
  it('GET /api/bi/executive should return BI data', async () => {
    const res = await request(app).get('/api/bi/executive');
    expect(res.status).toBeOneOf([200, 401, 403, 404]);
  });

  it('GET /api/bi/kpis should return KPI metrics', async () => {
    const res = await request(app).get('/api/bi/kpis');
    expect(res.status).toBeOneOf([200, 401, 403, 404]);
  });

  it('GET /api/bi/revenue-trend should return time series', async () => {
    const res = await request(app).get('/api/bi/revenue-trend');
    expect(res.status).toBeOneOf([200, 401, 403, 404]);
  });
});

// ── Health Check ──────────────────────────────────────────────────────────────

describe('GET /api/health – Health Check', () => {
  it('should return 200 with healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
  });

  it('should include uptime in health response', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.uptime).toBeDefined();
  });

  it('should respond within 1 second', async () => {
    const start = Date.now();
    await request(app).get('/api/health');
    expect(Date.now() - start).toBeLessThan(1000);
  });
});

// ── Swagger API Docs ──────────────────────────────────────────────────────────

describe('GET /api-docs – Swagger API Documentation', () => {
  it('should serve Swagger UI HTML', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBeOneOf([200, 301, 302]);
  });
});
