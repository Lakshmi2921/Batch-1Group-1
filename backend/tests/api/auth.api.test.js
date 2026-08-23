/**
 * auth.api.test.js – API Contract Tests for Authentication Routes
 * ShopSense Milestone 1 & 2 – Auth API
 */
const request = require('supertest');
const express = require('express');

// ── Minimal mock app for contract testing ─────────────────────────────────────
const buildApp = () => {
  const app = express();
  app.use(express.json());

  // POST /api/auth/register
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, userType } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
    }
    return res.status(201).json({
      success: true,
      message: 'Registration successful. Please verify your email.',
      data: { id: 'mock_id_001', email, userType: userType || 'vendor', name },
    });
  });

  // POST /api/auth/login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }
    if (email === 'wrong@test.com') {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    return res.status(200).json({
      success: true,
      token: 'mock.jwt.token',
      data: { id: 'mock_id_001', email, name: 'Test User', userType: 'vendor' },
    });
  });

  // POST /api/auth/forgot-password
  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    return res.status(200).json({
      success: true,
      message: `Password reset instructions sent to ${email}`,
    });
  });

  // GET /api/auth/verify-email/:token
  app.get('/api/auth/verify-email/:token', (req, res) => {
    const { token } = req.params;
    if (token === 'invalid') {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification token' });
    }
    return res.status(200).json({ success: true, message: 'Email verified successfully' });
  });

  // POST /api/auth/logout
  app.post('/api/auth/logout', (req, res) => {
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  });

  return app;
};

describe('Auth API Contract Tests', () => {
  let app;

  beforeAll(() => { app = buildApp(); });

  // ── Registration ───────────────────────────────────────────────────────────
  describe('POST /api/auth/register', () => {
    it('should return 201 with success on valid registration', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test Vendor', email: 'test@vendor.com', password: 'Secure123!', userType: 'vendor' })
        .expect('Content-Type', /json/)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('verify');
      expect(res.body.data.email).toBe('test@vendor.com');
    });

    it('should return 400 when name is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@vendor.com', password: 'Secure123!' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 when email is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', password: 'Secure123!' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 when password is missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'test@vendor.com' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for invalid email format', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'not-an-email', password: 'Secure123!' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 for password shorter than 8 chars', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'test@test.com', password: 'abc' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return user data without password in response', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'NoPass', email: 'nopass@test.com', password: 'Secure123!' })
        .expect(201);

      expect(res.body.data.password).toBeUndefined();
    });
  });

  // ── Login ──────────────────────────────────────────────────────────────────
  describe('POST /api/auth/login', () => {
    it('should return 200 with JWT token on valid login', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'valid@vendor.com', password: 'Secure123!' })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.data).toBeDefined();
    });

    it('should return 401 for invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'wrong@test.com', password: 'wrongpass' })
        .expect(401);

      expect(res.body.success).toBe(false);
      expect(res.body.token).toBeUndefined();
    });

    it('should return 400 when email is missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ password: 'Secure123!' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return 400 when password is missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@test.com' })
        .expect(400);

      expect(res.body.success).toBe(false);
    });

    it('should return userType in response data', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'valid@vendor.com', password: 'Secure123!' })
        .expect(200);

      expect(res.body.data.userType).toBeDefined();
    });
  });

  // ── Forgot Password ────────────────────────────────────────────────────────
  describe('POST /api/auth/forgot-password', () => {
    it('should return 200 for valid email', async () => {
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'user@test.com' })
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should return 400 when email is missing', async () => {
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({})
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Email Verification ─────────────────────────────────────────────────────
  describe('GET /api/auth/verify-email/:token', () => {
    it('should return 200 for valid token', async () => {
      const res = await request(app)
        .get('/api/auth/verify-email/valid_token_abc123')
        .expect(200);

      expect(res.body.success).toBe(true);
    });

    it('should return 400 for invalid token', async () => {
      const res = await request(app)
        .get('/api/auth/verify-email/invalid')
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  // ── Logout ─────────────────────────────────────────────────────────────────
  describe('POST /api/auth/logout', () => {
    it('should return 200 on logout', async () => {
      const res = await request(app)
        .post('/api/auth/logout')
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });
});
