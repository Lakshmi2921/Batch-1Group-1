/**
 * customer.test.js – Unit Tests for Customer Model & Segmentation Logic
 * ShopSense Milestone 2 – Customer Behaviour Analytics
 */
const mongoose = require('mongoose');
const Customer = require('../../models/Customer');

describe('Customer Model Unit Tests', () => {
  // ── Schema Validation ──────────────────────────────────────────────────────
  describe('Schema Validation', () => {
    it('should reject creation if required name field is missing', async () => {
      const c = new Customer({ email: 'test@example.com' });
      let err = null;
      try { await c.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.name).toBeDefined();
    });

    it('should validate successfully with required fields', async () => {
      const c = new Customer({
        name: 'Test Customer',
        email: 'test@example.com',
      });
      let err = null;
      try { await c.validate(); } catch (e) { err = e; }
      expect(err).toBeNull();
    });

    it('should default segment to "new"', () => {
      const c = new Customer({ name: 'Newbie', email: 'new@test.com' });
      expect(c.segment).toBe('new');
    });

    it('should default isActive to true', () => {
      const c = new Customer({ name: 'Active', email: 'active@test.com' });
      expect(c.isActive).toBe(true);
    });

    it('should default churnProbability to 0', () => {
      const c = new Customer({ name: 'NoChurn', email: 'nochurn@test.com' });
      expect(c.churnProbability).toBe(0);
    });

    it('should default loyaltyScore to 0', () => {
      const c = new Customer({ name: 'Loyal', email: 'loyal@test.com' });
      expect(c.loyaltyScore).toBe(0);
    });

    it('should reject invalid segment values', async () => {
      const c = new Customer({
        name: 'BadSeg',
        email: 'badseg@test.com',
        segment: 'invalid_segment',
      });
      let err = null;
      try { await c.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should accept all valid segment values', async () => {
      const validSegments = ['premium', 'frequent_buyer', 'regular', 'new', 'dormant', 'churn_risk', 'high_value', 'seasonal'];
      for (const seg of validSegments) {
        const c = new Customer({
          name: `Seg ${seg}`,
          email: `${seg}@test.com`,
          segment: seg,
        });
        let err = null;
        try { await c.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should reject churnProbability > 1', async () => {
      const c = new Customer({
        name: 'HighChurn',
        email: 'highchurn@test.com',
        churnProbability: 1.5,
      });
      let err = null;
      try { await c.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should reject loyaltyScore > 100', async () => {
      const c = new Customer({
        name: 'OverLoyal',
        email: 'overloyal@test.com',
        loyaltyScore: 150,
      });
      let err = null;
      try { await c.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should reject invalid deviceType', async () => {
      const c = new Customer({
        name: 'BadDevice',
        email: 'baddevice@test.com',
        deviceType: 'smartwatch',
      });
      let err = null;
      try { await c.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── Purchase History ───────────────────────────────────────────────────────
  describe('Purchase History', () => {
    it('should initialize with empty purchase history', () => {
      const c = new Customer({ name: 'Empty', email: 'empty@test.com' });
      expect(c.purchaseHistory).toHaveLength(0);
    });

    it('should store purchase history entries correctly', () => {
      const c = new Customer({
        name: 'Buyer',
        email: 'buyer@test.com',
        purchaseHistory: [
          { productId: 'prod_001', category: 'electronics', quantity: 2, price: 499.99 },
          { productId: 'prod_002', category: 'clothing', quantity: 1, price: 59.99 },
        ],
      });
      expect(c.purchaseHistory).toHaveLength(2);
      expect(c.purchaseHistory[0].productId).toBe('prod_001');
      expect(c.purchaseHistory[0].price).toBe(499.99);
    });

    it('should default purchase quantity to 1', () => {
      const c = new Customer({
        name: 'DefQty',
        email: 'defqty@test.com',
        purchaseHistory: [{ productId: 'prod_003' }],
      });
      expect(c.purchaseHistory[0].quantity).toBe(1);
    });
  });

  // ── Browsing History ───────────────────────────────────────────────────────
  describe('Browsing History', () => {
    it('should store browsing history with device type', () => {
      const c = new Customer({
        name: 'Browser',
        email: 'browser@test.com',
        browsingHistory: [
          { productId: 'prod_004', duration: 45, device: 'mobile' },
        ],
      });
      expect(c.browsingHistory[0].device).toBe('mobile');
      expect(c.browsingHistory[0].duration).toBe(45);
    });

    it('should default browsing device to desktop', () => {
      const c = new Customer({
        name: 'DefDevice',
        email: 'defdevice@test.com',
        browsingHistory: [{ productId: 'prod_005' }],
      });
      expect(c.browsingHistory[0].device).toBe('desktop');
    });
  });

  // ── CLV & Analytics Fields ─────────────────────────────────────────────────
  describe('Analytics Fields', () => {
    it('should accept valid lifetimeValue', () => {
      const c = new Customer({
        name: 'HighCLV',
        email: 'highclv@test.com',
        lifetimeValue: 5000.50,
      });
      expect(c.lifetimeValue).toBe(5000.50);
    });

    it('should accept valid averageOrderValue', () => {
      const c = new Customer({
        name: 'AvgOrder',
        email: 'avgorder@test.com',
        averageOrderValue: 125.00,
      });
      expect(c.averageOrderValue).toBe(125.00);
    });

    it('should accept valid purchaseFrequency', () => {
      const c = new Customer({
        name: 'FreqBuyer',
        email: 'freqbuyer@test.com',
        purchaseFrequency: 3.5,
      });
      expect(c.purchaseFrequency).toBe(3.5);
    });
  });

  // ── Segmentation Logic ─────────────────────────────────────────────────────
  describe('Segmentation Rule Engine Logic', () => {
    const computeSegment = (purchases, totalSpend, daysSinceJoined, churnProb = 0) => {
      const now = Date.now();
      const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
      const ninetyDaysAgo = now - 90 * 24 * 60 * 60 * 1000;

      const purchasesLastMonth = purchases.filter(p => new Date(p.date) > new Date(thirtyDaysAgo)).length;
      const purchasesLast90 = purchases.filter(p => new Date(p.date) > new Date(ninetyDaysAgo)).length;

      if (totalSpend > 5000 && purchasesLastMonth >= 2) return 'premium';
      if (totalSpend > 2000 && purchasesLast90 >= 5) return 'high_value';
      if (purchasesLastMonth >= 3) return 'frequent_buyer';
      if (purchasesLastMonth >= 1) return 'regular';
      if (daysSinceJoined < 30 && purchases.length === 0) return 'new';
      if (purchasesLast90 === 0 && purchases.length > 0) return 'dormant';
      if (churnProb > 0.7) return 'churn_risk';
      return 'seasonal';
    };

    it('should classify high-spending frequent buyer as premium', () => {
      const recentPurchases = [
        { date: new Date(), price: 3000, quantity: 1 },
        { date: new Date(), price: 3000, quantity: 1 },
      ];
      expect(computeSegment(recentPurchases, 6000, 60)).toBe('premium');
    });

    it('should classify new user with no purchases as new', () => {
      expect(computeSegment([], 0, 10)).toBe('new');
    });

    it('should classify user with old purchases and none recent as dormant', () => {
      const oldPurchase = [{ date: new Date(Date.now() - 120 * 86400000), price: 100, quantity: 1 }];
      expect(computeSegment(oldPurchase, 100, 200)).toBe('dormant');
    });

    it('should classify user with high churn probability as churn_risk', () => {
      expect(computeSegment([], 0, 200, 0.8)).toBe('churn_risk');
    });
  });
});
