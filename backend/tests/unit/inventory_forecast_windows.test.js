/**
 * inventory_forecast_windows.test.js – Unit tests for Module 4: Multi-Window Forecast & Overstock/Understock Engine.
 * Tests: 7d, 30d, 90d forecasting horizons and risk classification flags.
 */
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { forecastInventory } = require('../../controllers/inventoryController');
const Product = require('../../models/Product');
const Inventory = require('../../models/Inventory');
const Transaction = require('../../models/Transaction');

const mockReq = (overrides = {}) => ({
  query: {},
  userType: 'vendor',
  userId: null,
  ...overrides,
});

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockNext = jest.fn();

let mongoServer;
let productId;
let vendorId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  vendorId = new mongoose.Types.ObjectId();

  const product = await Product.create({
    name: 'Forecast Test Product',
    description: 'A test product for inventory forecast unit tests',
    sku: 'SKU-FCST-001',
    price: 150.0,
    vendor: vendorId,
    category: new mongoose.Types.ObjectId(),
    status: 'active',
  });
  productId = product._id;

  // Create Inventory record with low stock (10 units) to trigger Understock risk
  await Inventory.create({
    product: productId,
    vendor: vendorId,
    sku: 'SKU-FCST-001',
    currentStock: 10,
    lowStockThreshold: 15,
  });

  // Create transactions (average 5 units sold per transaction)
  const orderId = new mongoose.Types.ObjectId();
  const customerId = new mongoose.Types.ObjectId();
  await Transaction.create([
    { product: productId, vendor: vendorId, order: orderId, customer: customerId, type: 'sale', quantity: 5, amount: 750, date: new Date() },
    { product: productId, vendor: vendorId, order: orderId, customer: customerId, type: 'sale', quantity: 5, amount: 750, date: new Date(Date.now() - 86400000) },
    { product: productId, vendor: vendorId, order: orderId, customer: customerId, type: 'sale', quantity: 5, amount: 750, date: new Date(Date.now() - 172800000) },
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('forecastInventory Multi-Window & Risk Engine', () => {
  test('returns 400 when productId is missing', async () => {
    const req = mockReq({ query: {} });
    const res = mockRes();

    await forecastInventory(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].success).toBe(false);
  });

  test('calculates 7-day forecast correctly', async () => {
    const req = mockReq({ query: { productId: productId.toString(), window: '7d' } });
    const res = mockRes();

    await forecastInventory(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(201);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.summary.forecastWindow).toBe('7 days');
    expect(body.data.forecast.forecastPeriod).toBe('7d');
  });

  test('calculates 30-day (monthly) forecast correctly', async () => {
    const req = mockReq({ query: { productId: productId.toString(), window: '30d' } });
    const res = mockRes();

    await forecastInventory(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(201);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.summary.forecastWindow).toBe('30 days');
    expect(body.data.forecast.forecastPeriod).toBe('30d');
  });

  test('calculates 90-day (quarterly) forecast correctly', async () => {
    const req = mockReq({ query: { productId: productId.toString(), window: '90d' } });
    const res = mockRes();

    await forecastInventory(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(201);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.summary.forecastWindow).toBe('90 days');
    expect(body.data.forecast.forecastPeriod).toBe('90d');
  });

  test('correctly flags understock risk when stock is below predicted demand', async () => {
    const req = mockReq({ query: { productId: productId.toString(), window: '7d' } });
    const res = mockRes();

    await forecastInventory(req, res, mockNext);

    const body = res.json.mock.calls[0][0];
    const { classification } = body.data.summary;
    expect(classification).toHaveProperty('isUnderstock');
    expect(classification.isUnderstock).toBe(true);
    expect(classification.riskLabel).toBe('UNDERSTOCK_RISK');
  });
});
