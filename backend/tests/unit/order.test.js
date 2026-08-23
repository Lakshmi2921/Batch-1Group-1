/**
 * order.test.js – Unit Tests for Order Model
 * ShopSense Milestone 1 & 2 – Order Management
 */
const mongoose = require('mongoose');
const Order = require('../../models/Order');

describe('Order Model Unit Tests', () => {
  // ── Schema Validation ──────────────────────────────────────────────────────
  describe('Schema Validation', () => {
    const validOrderData = {
      customer: new mongoose.Types.ObjectId(),
      vendor: new mongoose.Types.ObjectId(),
      items: [{
        product: new mongoose.Types.ObjectId(),
        quantity: 2,
        price: 99.99,
        total: 199.98,
      }],
      subtotal: 199.98,
      total: 209.98,
      paymentMethod: 'credit_card',
    };

    it('should require customer field', async () => {
      const { customer, ...data } = validOrderData;
      const o = new Order(data);
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.customer).toBeDefined();
    });

    it('should require vendor field', async () => {
      const { vendor, ...data } = validOrderData;
      const o = new Order(data);
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.vendor).toBeDefined();
    });

    it('should require subtotal field', async () => {
      const { subtotal, ...data } = validOrderData;
      const o = new Order(data);
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should require total field', async () => {
      const { total, ...data } = validOrderData;
      const o = new Order(data);
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should require paymentMethod', async () => {
      const { paymentMethod, ...data } = validOrderData;
      const o = new Order(data);
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should validate successfully with all required fields', async () => {
      const o = new Order(validOrderData);
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).toBeNull();
    });

    it('should auto-generate orderNumber via pre-validate hook', async () => {
      const o = new Order(validOrderData);
      await o.validate();
      expect(o.orderNumber).toBeDefined();
      expect(o.orderNumber.startsWith('SS-')).toBe(true);
    });
  });

  // ── Default Values ─────────────────────────────────────────────────────────
  describe('Default Values', () => {
    const o = new Order({
      customer: new mongoose.Types.ObjectId(),
      vendor: new mongoose.Types.ObjectId(),
      items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 50, total: 50 }],
      subtotal: 50,
      total: 50,
      paymentMethod: 'paypal',
    });

    it('should default status to pending', () => {
      expect(o.status).toBe('pending');
    });

    it('should default paymentStatus to pending', () => {
      expect(o.paymentStatus).toBe('pending');
    });

    it('should default tax to 0', () => {
      expect(o.tax).toBe(0);
    });

    it('should default shippingCost to 0', () => {
      expect(o.shippingCost).toBe(0);
    });

    it('should default discount to 0', () => {
      expect(o.discount).toBe(0);
    });

    it('should default currency to USD', () => {
      expect(o.currency).toBe('USD');
    });

    it('should default refundAmount to 0', () => {
      expect(o.refundAmount).toBe(0);
    });
  });

  // ── Status Lifecycle ───────────────────────────────────────────────────────
  describe('Status Enum Validation', () => {
    it('should accept all valid order statuses', async () => {
      const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 'returned'];
      for (const status of validStatuses) {
        const o = new Order({
          customer: new mongoose.Types.ObjectId(),
          vendor: new mongoose.Types.ObjectId(),
          items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
          subtotal: 10,
          total: 10,
          paymentMethod: 'credit_card',
          status,
        });
        let err = null;
        try { await o.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should reject invalid order status', async () => {
      const o = new Order({
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
        subtotal: 10,
        total: 10,
        paymentMethod: 'credit_card',
        status: 'in_transit',
      });
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── Payment Validation ─────────────────────────────────────────────────────
  describe('Payment Method Validation', () => {
    it('should accept all valid payment methods', async () => {
      const methods = ['credit_card', 'debit_card', 'paypal', 'upi', 'cod', 'wallet'];
      for (const pm of methods) {
        const o = new Order({
          customer: new mongoose.Types.ObjectId(),
          vendor: new mongoose.Types.ObjectId(),
          items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
          subtotal: 10,
          total: 10,
          paymentMethod: pm,
        });
        let err = null;
        try { await o.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should reject invalid payment method', async () => {
      const o = new Order({
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
        subtotal: 10,
        total: 10,
        paymentMethod: 'bitcoin',
      });
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should accept all valid payment statuses', async () => {
      const statuses = ['pending', 'paid', 'failed', 'refunded', 'partially_refunded'];
      for (const ps of statuses) {
        const o = new Order({
          customer: new mongoose.Types.ObjectId(),
          vendor: new mongoose.Types.ObjectId(),
          items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
          subtotal: 10,
          total: 10,
          paymentMethod: 'credit_card',
          paymentStatus: ps,
        });
        let err = null;
        try { await o.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });
  });

  // ── Order Number Generation ────────────────────────────────────────────────
  describe('Order Number Generation', () => {
    it('should generate unique order numbers for different orders', async () => {
      const o1 = new Order({
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
        subtotal: 10,
        total: 10,
        paymentMethod: 'credit_card',
      });
      const o2 = new Order({
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 20, total: 20 }],
        subtotal: 20,
        total: 20,
        paymentMethod: 'paypal',
      });
      await o1.validate();
      await o2.validate();
      expect(o1.orderNumber).not.toBe(o2.orderNumber);
    });

    it('should preserve manually set order number', async () => {
      const o = new Order({
        orderNumber: 'SS-MANUAL-001',
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ product: new mongoose.Types.ObjectId(), quantity: 1, price: 10, total: 10 }],
        subtotal: 10,
        total: 10,
        paymentMethod: 'credit_card',
      });
      await o.validate();
      expect(o.orderNumber).toBe('SS-MANUAL-001');
    });
  });

  // ── Items Validation ───────────────────────────────────────────────────────
  describe('Items Validation', () => {
    it('should require item product reference', async () => {
      const o = new Order({
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ quantity: 1, price: 10, total: 10 }],
        subtotal: 10,
        total: 10,
        paymentMethod: 'credit_card',
      });
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should require item quantity >= 1', async () => {
      const o = new Order({
        customer: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        items: [{ product: new mongoose.Types.ObjectId(), quantity: 0, price: 10, total: 0 }],
        subtotal: 0,
        total: 0,
        paymentMethod: 'credit_card',
      });
      let err = null;
      try { await o.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });
});
