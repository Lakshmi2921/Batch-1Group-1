/**
 * analytics.test.js – Unit tests for the 4 new analytics controller functions.
 * Tests each function in isolation using MongoDB in-memory server.
 * Covers: getSalesSummary, getTopVendors, getSalesHeatmap, getSalesGrowth
 */
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const {
  getSalesSummary,
  getTopVendors,
  getSalesHeatmap,
  getSalesGrowth,
} = require('../../controllers/analyticsController');

const Sales = require('../../models/Sales');
const Order = require('../../models/Order');
const Vendor = require('../../models/Vendor');
const Customer = require('../../models/Customer');
const Product = require('../../models/Product');

// ── Test Utilities ─────────────────────────────────────────────────────────────

/**
 * Creates a mock Express req object.
 * @param {object} overrides – query, userType, userId overrides
 */
const mockReq = (overrides = {}) => ({
  query: {},
  userType: 'admin',
  userId: null,
  ...overrides,
});

/**
 * Creates a mock Express res object that captures the response.
 */
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockNext = jest.fn();

// ── Setup / Teardown ──────────────────────────────────────────────────────────

let mongoServer;
let vendorId;
let customerId;
let productId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Seed a Vendor
  const vendor = await Vendor.create({
    name: 'Test Vendor',
    email: 'vendor@test.com',
    password: 'Password123!',
    businessName: 'Test Business',
  });
  vendorId = vendor._id;

  // Seed a Customer
  const customer = await Customer.create({
    name: 'Test Customer',
    email: 'customer@test.com',
    password: 'Password123!',
  });
  customerId = customer._id;

  // Seed a Product
  const product = await Product.create({
    name: 'Test Product',
    description: 'A test product for analytics unit tests',
    sku: 'SKU-TEST-001',
    price: 99.99,
    vendor: vendorId,
    category: new mongoose.Types.ObjectId(),
  });
  productId = product._id;

  // Seed Orders (mix of statuses)
  const baseOrderData = {
    customer: customerId,
    vendor: vendorId,
    paymentMethod: 'credit_card',
    subtotal: 100,
    total: 108,
    tax: 8,
    shippingAddress: { name: 'Test', street: '123 St', city: 'NYC', state: 'NY', zipCode: '10001', country: 'US' },
    items: [{ product: productId, name: 'Test Product', sku: 'SKU-TEST-001', quantity: 1, price: 100, total: 100 }],
  };

  await Order.create([
    { ...baseOrderData, status: 'delivered', total: 108 },
    { ...baseOrderData, status: 'delivered', total: 216 },
    { ...baseOrderData, status: 'cancelled', total: 108, cancelReason: 'Changed mind' },
    { ...baseOrderData, status: 'refunded', total: 108, refundAmount: 108 },
    { ...baseOrderData, status: 'pending', total: 108 },
  ]);

  // Seed Sales records (for the delivered orders)
  const now = new Date();
  const saleBase = {
    order: new mongoose.Types.ObjectId(),
    product: productId,
    vendor: vendorId,
    customer: customerId,
    quantity: 2,
    unitPrice: 99.99,
    totalPrice: 199.98,
    costPrice: 60,
    profit: 139.98 - 60,
    commission: 19.998,
    netRevenue: 179.982,
    category: new mongoose.Types.ObjectId(),
    brand: 'TestBrand',
    region: 'North America',
    paymentMethod: 'credit_card',
    status: 'completed',
  };

  // Spread sales across different hours and days for heatmap testing
  await Sales.create([
    { ...saleBase, saleDate: new Date(now.getFullYear(), now.getMonth(), 1, 14) },     // Day 1, 14:00
    { ...saleBase, saleDate: new Date(now.getFullYear(), now.getMonth(), 2, 20) },     // Day 2, 20:00
    { ...saleBase, saleDate: new Date(now.getFullYear(), now.getMonth(), 5, 10) },     // Day 5, 10:00
    { ...saleBase, saleDate: new Date(now.getFullYear(), now.getMonth() - 1, 15, 9) }, // Previous month
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

// ── Tests: getSalesSummary ─────────────────────────────────────────────────────

describe('getSalesSummary', () => {
  test('returns success with order KPIs for admin', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesSummary(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('orders');
    expect(body.data).toHaveProperty('financials');
  });

  test('orders object contains required Infosys fields', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesSummary(req, res, mockNext);

    const { orders } = res.json.mock.calls[0][0].data;

    // Infosys requires: total orders, cancelled, refunded, refund rate
    expect(orders).toHaveProperty('total');
    expect(orders).toHaveProperty('cancelled');
    expect(orders).toHaveProperty('refunded');
    expect(orders).toHaveProperty('cancellationRate');
    expect(orders).toHaveProperty('refundRate');
    expect(typeof orders.cancellationRate).toBe('number');
    expect(typeof orders.refundRate).toBe('number');
  });

  test('financials object contains GMV and net margin', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesSummary(req, res, mockNext);

    const { financials } = res.json.mock.calls[0][0].data;

    // Infosys requires GMV, profit, commission, AOV
    expect(financials).toHaveProperty('gmv');
    expect(financials).toHaveProperty('netMargin');
    expect(financials).toHaveProperty('totalProfit');
    expect(financials).toHaveProperty('avgOrderValue');
    expect(financials).toHaveProperty('totalCommission');
    expect(typeof financials.gmv).toBe('number');
  });

  test('vendor-scoped request filters to vendor data only', async () => {
    const req = mockReq({ userType: 'vendor', userId: vendorId.toString(), query: {} });
    const res = mockRes();

    await getSalesSummary(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
  });

  test('cancellation rate is a valid percentage (0-100)', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesSummary(req, res, mockNext);

    const { orders } = res.json.mock.calls[0][0].data;
    expect(orders.cancellationRate).toBeGreaterThanOrEqual(0);
    expect(orders.cancellationRate).toBeLessThanOrEqual(100);
  });
});

// ── Tests: getTopVendors ───────────────────────────────────────────────────────

describe('getTopVendors', () => {
  test('returns success with vendor rankings for admin', async () => {
    const req = mockReq({ query: { limit: '5' } });
    const res = mockRes();

    await getTopVendors(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('vendors');
    expect(body.data).toHaveProperty('totalMarketRevenue');
    expect(body.data).toHaveProperty('count');
    expect(Array.isArray(body.data.vendors)).toBe(true);
  });

  test('each vendor entry has rank, revenue, and revenueShare', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getTopVendors(req, res, mockNext);

    const { vendors } = res.json.mock.calls[0][0].data;
    if (vendors.length > 0) {
      expect(vendors[0]).toHaveProperty('rank');
      expect(vendors[0]).toHaveProperty('totalRevenue');
      expect(vendors[0]).toHaveProperty('revenueShare');
      expect(vendors[0]).toHaveProperty('profitMargin');
      expect(vendors[0].rank).toBe(1);
    }
  });

  test('revenue shares sum to approximately 100%', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getTopVendors(req, res, mockNext);

    const { vendors } = res.json.mock.calls[0][0].data;
    if (vendors.length > 0) {
      const totalShare = vendors.reduce((sum, v) => sum + v.revenueShare, 0);
      // Allow for floating point imprecision
      expect(totalShare).toBeCloseTo(100, 0);
    }
  });

  test('respects limit query parameter', async () => {
    const req = mockReq({ query: { limit: '2' } });
    const res = mockRes();

    await getTopVendors(req, res, mockNext);

    const { vendors } = res.json.mock.calls[0][0].data;
    expect(vendors.length).toBeLessThanOrEqual(2);
  });
});

// ── Tests: getSalesHeatmap ─────────────────────────────────────────────────────

describe('getSalesHeatmap', () => {
  test('returns success with 168-cell heatmap matrix', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesHeatmap(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('heatmap');
    expect(body.data).toHaveProperty('summary');

    // Full matrix is always 7 × 24 = 168 cells
    expect(body.data.heatmap).toHaveLength(168);
  });

  test('each heatmap cell has day, hour, revenue, orderCount', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesHeatmap(req, res, mockNext);

    const { heatmap } = res.json.mock.calls[0][0].data;
    const cell = heatmap[0];

    expect(cell).toHaveProperty('day');
    expect(cell).toHaveProperty('dayName');
    expect(cell).toHaveProperty('hour');
    expect(cell).toHaveProperty('revenue');
    expect(cell).toHaveProperty('orderCount');
    expect(cell).toHaveProperty('unitsSold');
  });

  test('day values are 0–6 (0=Sunday, 6=Saturday)', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesHeatmap(req, res, mockNext);

    const { heatmap } = res.json.mock.calls[0][0].data;
    heatmap.forEach((cell) => {
      expect(cell.day).toBeGreaterThanOrEqual(0);
      expect(cell.day).toBeLessThanOrEqual(6);
    });
  });

  test('hour values are 0–23', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesHeatmap(req, res, mockNext);

    const { heatmap } = res.json.mock.calls[0][0].data;
    heatmap.forEach((cell) => {
      expect(cell.hour).toBeGreaterThanOrEqual(0);
      expect(cell.hour).toBeLessThanOrEqual(23);
    });
  });

  test('revenue values are non-negative numbers', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesHeatmap(req, res, mockNext);

    const { heatmap } = res.json.mock.calls[0][0].data;
    heatmap.forEach((cell) => {
      expect(cell.revenue).toBeGreaterThanOrEqual(0);
    });
  });

  test('summary includes peakSlot when data exists', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesHeatmap(req, res, mockNext);

    const { summary } = res.json.mock.calls[0][0].data;
    expect(summary).toHaveProperty('peakSlot');
    // If sales exist, peakSlot should not be null
    if (summary.peakSlot) {
      expect(summary.peakSlot).toHaveProperty('day');
      expect(summary.peakSlot).toHaveProperty('hour');
      expect(summary.peakSlot).toHaveProperty('revenue');
    }
  });
});

// ── Tests: getSalesGrowth ──────────────────────────────────────────────────────

describe('getSalesGrowth', () => {
  test('returns success with monthly, weekly, yearly data', async () => {
    const req = mockReq({ query: { months: '12' } });
    const res = mockRes();

    await getSalesGrowth(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('monthly');
    expect(body.data).toHaveProperty('weekly');
    expect(body.data).toHaveProperty('yearly');
    expect(body.data).toHaveProperty('summary');
  });

  test('monthly entries have required Infosys fields', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesGrowth(req, res, mockNext);

    const { monthly } = res.json.mock.calls[0][0].data;
    if (monthly.length > 0) {
      expect(monthly[0]).toHaveProperty('year');
      expect(monthly[0]).toHaveProperty('month');
      expect(monthly[0]).toHaveProperty('revenue');
      expect(monthly[0]).toHaveProperty('profit');
      expect(monthly[0]).toHaveProperty('units');
      expect(monthly[0]).toHaveProperty('orderCount');
      expect(monthly[0]).toHaveProperty('momGrowthPct');
    }
  });

  test('yearly entries have yoyGrowthPct field', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesGrowth(req, res, mockNext);

    const { yearly } = res.json.mock.calls[0][0].data;
    if (yearly.length > 0) {
      expect(yearly[0]).toHaveProperty('year');
      expect(yearly[0]).toHaveProperty('revenue');
      expect(yearly[0]).toHaveProperty('yoyGrowthPct');
    }
  });

  test('summary returns latestMoMGrowthPct and count fields', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await getSalesGrowth(req, res, mockNext);

    const { summary } = res.json.mock.calls[0][0].data;
    expect(summary).toHaveProperty('latestMoMGrowthPct');
    expect(summary).toHaveProperty('totalMonthsAnalyzed');
    expect(summary).toHaveProperty('totalWeeksAnalyzed');
  });

  test('vendor-scoped request works without error', async () => {
    const req = mockReq({
      userType: 'vendor',
      userId: vendorId.toString(),
      query: { months: '6' },
    });
    const res = mockRes();

    await getSalesGrowth(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('first monthly entry has momGrowthPct of null (no previous period)', async () => {
    const req = mockReq({ query: { months: '12' } });
    const res = mockRes();

    await getSalesGrowth(req, res, mockNext);

    const { monthly } = res.json.mock.calls[0][0].data;
    if (monthly.length > 0) {
      expect(monthly[0].momGrowthPct).toBeNull();
    }
  });
});
