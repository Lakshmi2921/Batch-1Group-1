/**
 * vendor.test.js – Unit Tests for Vendor Model
 * ShopSense Milestone 1 & 2 – Vendor Management
 */
const mongoose = require('mongoose');
const Vendor = require('../../models/Vendor');

describe('Vendor Model Unit Tests', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-jwt-secret-vendor-unit';
    process.env.JWT_EXPIRE = '1h';
  });

  // ── Schema Validation ──────────────────────────────────────────────────────
  describe('Schema Validation', () => {
    it('should reject creation without name', async () => {
      const v = new Vendor({
        email: 'vendor@test.com',
        password: 'Secure123!',
        businessName: 'TestBiz',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.name).toBeDefined();
    });

    it('should reject creation without email', async () => {
      const v = new Vendor({
        name: 'Test Vendor',
        password: 'Secure123!',
        businessName: 'TestBiz',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.email).toBeDefined();
    });

    it('should reject creation without password', async () => {
      const v = new Vendor({
        name: 'Test Vendor',
        email: 'vendor@test.com',
        businessName: 'TestBiz',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.password).toBeDefined();
    });

    it('should reject creation without businessName', async () => {
      const v = new Vendor({
        name: 'Test Vendor',
        email: 'vendor@test.com',
        password: 'Secure123!',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.businessName).toBeDefined();
    });

    it('should validate successfully with all required fields', async () => {
      const v = new Vendor({
        name: 'Valid Vendor',
        email: 'valid@vendor.com',
        password: 'SecurePassword123',
        businessName: 'Valid Business LLC',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).toBeNull();
    });

    it('should reject invalid email format', async () => {
      const v = new Vendor({
        name: 'Bad Email',
        email: 'not-an-email',
        password: 'SecurePassword123',
        businessName: 'BadEmail LLC',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should reject password shorter than 8 characters', async () => {
      const v = new Vendor({
        name: 'Short Pass',
        email: 'short@test.com',
        password: 'abc',
        businessName: 'Short LLC',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should reject name longer than 100 characters', async () => {
      const v = new Vendor({
        name: 'A'.repeat(101),
        email: 'long@test.com',
        password: 'SecurePassword123',
        businessName: 'LongName LLC',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── Default Values ─────────────────────────────────────────────────────────
  describe('Default Values', () => {
    const v = new Vendor({
      name: 'Default Test',
      email: 'default@test.com',
      password: 'SecurePassword123',
      businessName: 'Default LLC',
    });

    it('should default status to pending', () => {
      expect(v.status).toBe('pending');
    });

    it('should default isVerified to false', () => {
      expect(v.isVerified).toBe(false);
    });

    it('should default isEmailVerified to false', () => {
      expect(v.isEmailVerified).toBe(false);
    });

    it('should default role to vendor', () => {
      expect(v.role).toBe('vendor');
    });

    it('should default rating to 0', () => {
      expect(v.rating).toBe(0);
    });

    it('should default commissionRate to 10', () => {
      expect(v.commissionRate).toBe(10);
    });

    it('should default businessType to individual', () => {
      expect(v.businessType).toBe('individual');
    });

    it('should default totalRevenue to 0', () => {
      expect(v.totalRevenue).toBe(0);
    });
  });

  // ── Status Transitions ─────────────────────────────────────────────────────
  describe('Status Enum Validation', () => {
    it('should accept valid status values', async () => {
      const validStatuses = ['pending', 'active', 'suspended', 'rejected', 'deactivated'];
      for (const status of validStatuses) {
        const v = new Vendor({
          name: `Status ${status}`,
          email: `${status}@test.com`,
          password: 'SecurePassword123',
          businessName: `${status} LLC`,
          status,
        });
        let err = null;
        try { await v.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should reject invalid status value', async () => {
      const v = new Vendor({
        name: 'Bad Status',
        email: 'badstatus@test.com',
        password: 'SecurePassword123',
        businessName: 'BadStatus LLC',
        status: 'invalid_status',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── Role Management ────────────────────────────────────────────────────────
  describe('Role Management', () => {
    it('should accept valid role values', async () => {
      const validRoles = ['vendor', 'senior_vendor', 'vendor_admin'];
      for (const role of validRoles) {
        const v = new Vendor({
          name: `Role ${role}`,
          email: `${role}@test.com`,
          password: 'SecurePassword123',
          businessName: `${role} LLC`,
          role,
        });
        let err = null;
        try { await v.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should reject invalid role value', async () => {
      const v = new Vendor({
        name: 'Bad Role',
        email: 'badrole@test.com',
        password: 'SecurePassword123',
        businessName: 'BadRole LLC',
        role: 'superuser',
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── Commission & Rating Bounds ─────────────────────────────────────────────
  describe('Rating & Commission Bounds', () => {
    it('should reject rating above 5', async () => {
      const v = new Vendor({
        name: 'High Rate',
        email: 'highrate@test.com',
        password: 'SecurePassword123',
        businessName: 'HighRate LLC',
        rating: 6,
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should reject commission above 50', async () => {
      const v = new Vendor({
        name: 'High Comm',
        email: 'highcomm@test.com',
        password: 'SecurePassword123',
        businessName: 'HighComm LLC',
        commissionRate: 60,
      });
      let err = null;
      try { await v.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── JWT Token Generation ───────────────────────────────────────────────────
  describe('JWT Token Generation', () => {
    it('should generate a valid auth token', () => {
      const v = new Vendor({
        name: 'JWT Test',
        email: 'jwt@test.com',
        password: 'SecurePassword123',
        businessName: 'JWT LLC',
      });
      const token = v.generateAuthToken();
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });
  });

  // ── Email Verification Token ───────────────────────────────────────────────
  describe('Email Verification Token', () => {
    it('should generate email verification token and set expiry', () => {
      const v = new Vendor({
        name: 'Email Verify',
        email: 'verify@test.com',
        password: 'SecurePassword123',
        businessName: 'Verify LLC',
      });
      const token = v.generateEmailVerificationToken();
      expect(token).toBeDefined();
      expect(v.emailVerificationToken).toBeDefined();
      expect(v.emailVerificationExpires).toBeDefined();
      expect(v.emailVerificationExpires.getTime()).toBeGreaterThan(Date.now());
    });
  });

  // ── Password Reset Token ───────────────────────────────────────────────────
  describe('Password Reset Token', () => {
    it('should generate password reset token and set 1-hour expiry', () => {
      const v = new Vendor({
        name: 'Reset Test',
        email: 'reset@test.com',
        password: 'SecurePassword123',
        businessName: 'Reset LLC',
      });
      const token = v.generatePasswordResetToken();
      expect(token).toBeDefined();
      expect(v.passwordResetToken).toBeDefined();
      expect(v.passwordResetExpires).toBeDefined();
      const diffMs = v.passwordResetExpires.getTime() - Date.now();
      expect(diffMs).toBeLessThanOrEqual(60 * 60 * 1000 + 1000); // ~1 hour
      expect(diffMs).toBeGreaterThan(0);
    });
  });
});
