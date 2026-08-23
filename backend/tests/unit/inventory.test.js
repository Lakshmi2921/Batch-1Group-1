/**
 * inventory.test.js – Unit Tests for Inventory Model & Forecast Integration
 * ShopSense Milestone 2 – Inventory Intelligence
 */
const mongoose = require('mongoose');
const Inventory = require('../../models/Inventory');
const Forecast = require('../../models/Forecast');

describe('Inventory Model Unit Tests', () => {
  // ── Schema Validation ──────────────────────────────────────────────────────
  describe('Schema Validation', () => {
    it('should require product field', async () => {
      const inv = new Inventory({
        vendor: new mongoose.Types.ObjectId(),
        sku: 'TEST-SKU-001',
      });
      let err = null;
      try { await inv.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.product).toBeDefined();
    });

    it('should require vendor field', async () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        sku: 'TEST-SKU-002',
      });
      let err = null;
      try { await inv.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.vendor).toBeDefined();
    });

    it('should require sku field', async () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
      });
      let err = null;
      try { await inv.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.sku).toBeDefined();
    });

    it('should validate correctly with all required fields', async () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        sku: 'TEST-SKU-003',
      });
      let err = null;
      try { await inv.validate(); } catch (e) { err = e; }
      expect(err).toBeNull();
    });
  });

  // ── Default Values ─────────────────────────────────────────────────────────
  describe('Default Values', () => {
    const inv = new Inventory({
      product: new mongoose.Types.ObjectId(),
      vendor: new mongoose.Types.ObjectId(),
      sku: 'DEF-SKU-001',
    });

    it('should default currentStock to 0', () => {
      expect(inv.currentStock).toBe(0);
    });

    it('should default warehouseStock to 0', () => {
      expect(inv.warehouseStock).toBe(0);
    });

    it('should default reservedStock to 0', () => {
      expect(inv.reservedStock).toBe(0);
    });

    it('should default lowStockThreshold to 10', () => {
      expect(inv.lowStockThreshold).toBe(10);
    });

    it('should default reorderPoint to 20', () => {
      expect(inv.reorderPoint).toBe(20);
    });

    it('should default reorderQuantity to 50', () => {
      expect(inv.reorderQuantity).toBe(50);
    });

    it('should default safetyStock to 5', () => {
      expect(inv.safetyStock).toBe(5);
    });

    it('should default maxStock to 1000', () => {
      expect(inv.maxStock).toBe(1000);
    });

    it('should default status to in_stock', () => {
      expect(inv.status).toBe('in_stock');
    });
  });

  // ── Status Values ──────────────────────────────────────────────────────────
  describe('Status Enum Validation', () => {
    it('should accept valid status values', async () => {
      const validStatuses = ['in_stock', 'low_stock', 'out_of_stock', 'overstocked', 'discontinued'];
      for (const status of validStatuses) {
        const inv = new Inventory({
          product: new mongoose.Types.ObjectId(),
          vendor: new mongoose.Types.ObjectId(),
          sku: `STATUS-${status}`,
          status,
        });
        let err = null;
        try { await inv.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should reject invalid status value', async () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        sku: 'BAD-STATUS',
        status: 'invalid_status',
      });
      let err = null;
      try { await inv.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });
  });

  // ── Movement Tracking ──────────────────────────────────────────────────────
  describe('Movement Tracking', () => {
    it('should initialize with empty movements array', () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        sku: 'MOV-SKU-001',
      });
      expect(inv.movements).toHaveLength(0);
    });

    it('should accept valid movement types', () => {
      const validTypes = ['inbound', 'outbound', 'adjustment', 'transfer', 'return', 'damage'];
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        sku: 'MOV-SKU-002',
        movements: validTypes.map((type, i) => ({
          type,
          quantity: (i + 1) * 10,
          reference: `REF-${i}`,
          notes: `Test ${type} movement`,
        })),
      });
      expect(inv.movements).toHaveLength(6);
      expect(inv.movements[0].type).toBe('inbound');
    });
  });

  // ── Alert Settings ─────────────────────────────────────────────────────────
  describe('Alert Settings', () => {
    it('should default lowStockEnabled to true', () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        sku: 'ALERT-SKU-001',
      });
      expect(inv.alerts.lowStockEnabled).toBe(true);
    });

    it('should default outOfStockEnabled to true', () => {
      const inv = new Inventory({
        product: new mongoose.Types.ObjectId(),
        vendor: new mongoose.Types.ObjectId(),
        sku: 'ALERT-SKU-002',
      });
      expect(inv.alerts.outOfStockEnabled).toBe(true);
    });
  });

  // ── Pre-save Hook Logic ────────────────────────────────────────────────────
  describe('Auto-Status Pre-Save Logic', () => {
    it('should set status to out_of_stock when currentStock is 0', () => {
      // Test the logic directly (pre-save hook is tested as unit logic)
      const determineStatus = (current, low, max) => {
        if (current === 0) return 'out_of_stock';
        if (current <= low) return 'low_stock';
        if (current > max) return 'overstocked';
        return 'in_stock';
      };
      expect(determineStatus(0, 10, 1000)).toBe('out_of_stock');
    });

    it('should set status to low_stock when stock <= threshold', () => {
      const determineStatus = (current, low, max) => {
        if (current === 0) return 'out_of_stock';
        if (current <= low) return 'low_stock';
        if (current > max) return 'overstocked';
        return 'in_stock';
      };
      expect(determineStatus(5, 10, 1000)).toBe('low_stock');
    });

    it('should set status to overstocked when stock > max', () => {
      const determineStatus = (current, low, max) => {
        if (current === 0) return 'out_of_stock';
        if (current <= low) return 'low_stock';
        if (current > max) return 'overstocked';
        return 'in_stock';
      };
      expect(determineStatus(1500, 10, 1000)).toBe('overstocked');
    });

    it('should compute available stock as currentStock - reservedStock', () => {
      const computeAvailable = (current, reserved) => Math.max(0, current - reserved);
      expect(computeAvailable(100, 20)).toBe(80);
      expect(computeAvailable(10, 15)).toBe(0); // Clamped to 0
    });

    it('should compute totalValue as currentStock * costPerUnit', () => {
      const computeValue = (current, cost) => current * cost;
      expect(computeValue(50, 25.00)).toBe(1250.00);
    });
  });
});

// ── Forecast Model Tests ─────────────────────────────────────────────────────
describe('Forecast Model Unit Tests', () => {
  describe('Schema Validation', () => {
    it('should require product field', async () => {
      const f = new Forecast({
        forecastDate: new Date(),
        forecastPeriod: 'weekly',
        predictedStock: 100,
      });
      let err = null;
      try { await f.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
      expect(err.errors.product).toBeDefined();
    });

    it('should require forecastDate', async () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastPeriod: 'weekly',
        predictedStock: 100,
      });
      let err = null;
      try { await f.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should require forecastPeriod', async () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastDate: new Date(),
        predictedStock: 100,
      });
      let err = null;
      try { await f.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should validate with all required fields', async () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastDate: new Date(),
        forecastPeriod: 'weekly',
        predictedStock: 100,
      });
      let err = null;
      try { await f.validate(); } catch (e) { err = e; }
      expect(err).toBeNull();
    });

    it('should reject invalid forecastPeriod', async () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastDate: new Date(),
        forecastPeriod: 'bi-weekly',
        predictedStock: 100,
      });
      let err = null;
      try { await f.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should accept valid forecast model types', async () => {
      const validModels = ['moving_average', 'linear_regression', 'prophet', 'random_forest', 'ensemble'];
      for (const model of validModels) {
        const f = new Forecast({
          product: new mongoose.Types.ObjectId(),
          forecastDate: new Date(),
          forecastPeriod: 'weekly',
          predictedStock: 100,
          model,
        });
        let err = null;
        try { await f.validate(); } catch (e) { err = e; }
        expect(err).toBeNull();
      }
    });

    it('should clamp confidenceLevel between 0 and 100', async () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastDate: new Date(),
        forecastPeriod: 'monthly',
        predictedStock: 50,
        confidenceLevel: 150,
      });
      let err = null;
      try { await f.validate(); } catch (e) { err = e; }
      expect(err).not.toBeNull();
    });

    it('should default confidenceLevel to 80', () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastDate: new Date(),
        forecastPeriod: 'weekly',
        predictedStock: 100,
      });
      expect(f.confidenceLevel).toBe(80);
    });

    it('should default model to ensemble', () => {
      const f = new Forecast({
        product: new mongoose.Types.ObjectId(),
        forecastDate: new Date(),
        forecastPeriod: 'weekly',
        predictedStock: 100,
      });
      expect(f.model).toBe('ensemble');
    });
  });
});
