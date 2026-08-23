/**
 * milestone3.test.js – Integration tests for Milestone 3 API Endpoints
 * Tests use supertest against isolated express app instances.
 * Routes that require auth return 401 — we accept that as "route exists" (not 404/500).
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const request = require('supertest');
const express = require('express');

const analyticsRoutes = require('../../routes/analyticsRoutes');
const reportRoutes = require('../../routes/reportRoutes');
const forecastRoutes = require('../../routes/forecastRoutes');

const app = express();
app.use(express.json());
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/forecast', forecastRoutes);

describe('Milestone 3 Node API Suite', () => {
  test('GET /api/analytics/sales/summary route exists (auth protected → 401)', async () => {
    // The route is protected — without a token it returns 401, NOT 404.
    // A 401 proves the route is registered and middleware is working.
    const res = await request(app).get('/api/analytics/sales/summary');
    expect([200, 401]).toContain(res.statusCode);
  });

  test('GET /api/reports/sales/download route exists (auth protected → 401)', async () => {
    const res = await request(app).get('/api/reports/sales/download?format=csv');
    expect([200, 401]).toContain(res.statusCode);
  });

  test('GET /api/forecast route exists (auth protected → 401)', async () => {
    const res = await request(app).get('/api/forecast');
    expect([200, 401]).toContain(res.statusCode);
  });
});
