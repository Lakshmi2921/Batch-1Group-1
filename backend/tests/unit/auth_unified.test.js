/**
 * auth_unified.test.js – Unit tests for Universal Login endpoint POST /api/auth/login.
 * Tests logging in as Admin, Vendor, and Customer using a single unified endpoint.
 */

// Load env vars before any models/controllers that need JWT_SECRET
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const { unifiedLogin } = require('../../controllers/authController');
const Admin = require('../../models/Admin');
const Vendor = require('../../models/Vendor');
const Customer = require('../../models/Customer');

const mockReq = (body = {}) => ({
  body,
  ip: '127.0.0.1',
  headers: { 'user-agent': 'JestTestRunner' },
});

const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const mockNext = jest.fn();

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  await mongoose.connect(mongoServer.getUri());

  // Seed sample users of each role
  await Admin.create({
    name: 'Unified Admin',
    email: 'admin.unified@test.com',
    password: 'Password123!',
    role: 'super_admin',
  });

  await Vendor.create({
    name: 'Unified Vendor',
    email: 'vendor.unified@test.com',
    password: 'Password123!',
    businessName: 'Unified Business',
    status: 'active',
  });

  await Customer.create({
    name: 'Unified Customer',
    email: 'customer.unified@test.com',
    password: 'Password123!',
  });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('POST /api/auth/login — Unified Login Endpoint', () => {
  test('returns 400 if email or password missing', async () => {
    const req = mockReq({ email: 'admin.unified@test.com' });
    const res = mockRes();

    await unifiedLogin(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json.mock.calls[0][0].success).toBe(false);
  });

  test('successfully logs in as Admin', async () => {
    const req = mockReq({ email: 'admin.unified@test.com', password: 'Password123!' });
    const res = mockRes();

    await unifiedLogin(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.userType).toBe('admin');
    expect(body.data).toHaveProperty('token');
  });

  test('successfully logs in as Vendor', async () => {
    const req = mockReq({ email: 'vendor.unified@test.com', password: 'Password123!' });
    const res = mockRes();

    await unifiedLogin(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.userType).toBe('vendor');
    expect(body.data.user.businessName).toBe('Unified Business');
  });

  test('successfully logs in as Customer', async () => {
    const req = mockReq({ email: 'customer.unified@test.com', password: 'Password123!' });
    const res = mockRes();

    await unifiedLogin(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(200);
    const body = res.json.mock.calls[0][0];
    expect(body.success).toBe(true);
    expect(body.data.userType).toBe('customer');
  });

  test('returns 401 for incorrect password', async () => {
    const req = mockReq({ email: 'admin.unified@test.com', password: 'WrongPassword' });
    const res = mockRes();

    await unifiedLogin(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json.mock.calls[0][0].success).toBe(false);
  });

  test('returns 401 for unregistered email', async () => {
    const req = mockReq({ email: 'nobody@test.com', password: 'Password123!' });
    const res = mockRes();

    await unifiedLogin(req, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json.mock.calls[0][0].success).toBe(false);
  });
});
