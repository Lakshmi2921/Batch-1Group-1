/**
 * recommendation_extensions.test.js – Unit tests for Module 3 Recommendation Engine Extensions.
 * Tests: getFrequentlyBoughtTogether & getRecentlyViewed
 */
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const {
  getFrequentlyBoughtTogether,
  getRecentlyViewed,
} = require('../../controllers/recommendationController');

const Product = require('../../models/Product');
const Customer = require('../../models/Customer');
const Order = require('../../models/Order');

const mockReq = (overrides = {}) => ({
  params: {},
  query: {},
  userType: 'customer',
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
let targetProductId;
let coProductId;
let customerId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  const vendorId = new mongoose.Types.ObjectId();
  const categoryId = new mongoose.Types.ObjectId();

  const p1 = await Product.create({
    name: 'Main Laptop',
    description: 'High performance laptop for recommendation tests',
    sku: 'SKU-LAP-001',
    price: 999.99,
    vendor: vendorId,
    category: categoryId,
    status: 'active',
  });
  targetProductId = p1._id;

  const p2 = await Product.create({
    name: 'Laptop Bag',
    description: 'Protective bag for laptop recommendation tests',
    sku: 'SKU-BAG-001',
    price: 49.99,
    vendor: vendorId,
    category: categoryId,
    status: 'active',
  });
  coProductId = p2._id;

  const cust = await Customer.create({
    name: 'Rec Customer',
    email: 'reccust@test.com',
    password: 'Password123!',
    browsingHistory: [
      { productId: targetProductId.toString(), viewedAt: new Date(Date.now() - 10000), duration: 20 },
      { productId: coProductId.toString(), viewedAt: new Date(Date.now() - 5000), duration: 15 },
    ],
  });
  customerId = cust._id;

  // Create an order co-containing p1 and p2
  await Order.create({
    customer: customerId,
    vendor: vendorId,
    paymentMethod: 'credit_card',
    subtotal: 1049.98,
    total: 1049.98,
    shippingAddress: { name: 'Test', street: '123 St', city: 'NYC', state: 'NY', zipCode: '10001', country: 'US' },
    items: [
      { product: targetProductId, name: 'Main Laptop', sku: 'SKU-LAP-001', quantity: 1, price: 999.99, total: 999.99 },
      { product: coProductId, name: 'Laptop Bag', sku: 'SKU-BAG-001', quantity: 1, price: 49.99, total: 49.99 },
    ],
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('getFrequentlyBoughtTogether', () => {
  test('returns 400 for invalid product ID', async () => {
    const req = mockReq({ params: { productId: 'invalid-id' } });
    const res = mockRes();

    await getFrequentlyBoughtTogether(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].success).toBe(false);
  });

  test('returns co-purchased products when orders exist', async () => {
    const req = mockReq({ params: { productId: targetProductId.toString() } });
    const res = mockRes();

    await getFrequentlyBoughtTogether(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('recommendations');
    expect(Array.isArray(body.data.recommendations)).toBe(true);
  });
});

describe('getRecentlyViewed', () => {
  test('returns recently viewed products for authenticated customer', async () => {
    const req = mockReq({ userId: customerId.toString() });
    const res = mockRes();

    await getRecentlyViewed(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data).toHaveProperty('recentlyViewed');
    expect(Array.isArray(body.data.recentlyViewed)).toBe(true);
    expect(body.data.recentlyViewed.length).toBeGreaterThan(0);
  });

  test('handles anonymous user gracefully', async () => {
    const req = mockReq({ userId: null, query: {} });
    const res = mockRes();

    await getRecentlyViewed(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.recentlyViewed).toEqual([]);
  });
});
