/**
 * InventoryForecast.js – ShopSense Milestone 2 & 3
 * Stores AI and statistical demand forecasts, multi-window predictions (7d, 30d, 90d),
 * and overstock/understock risk metrics.
 */
const mongoose = require('mongoose');

const inventoryForecastSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required'],
      index: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      index: true,
    },
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
    },
    // ── Core forecast fields ────────────────────────────────
    predictedStock: { type: Number, required: true, min: 0 },
    predictedDemand: { type: Number, default: 0 },
    forecastDate: { type: Date, default: Date.now, index: true },
    forecastPeriod: { type: String, enum: ['7d', '30d', '90d', 'weekly', 'monthly', 'quarterly'], default: '7d' },
    forecastWindow: { type: String, enum: ['7d', '30d', '90d'], default: '7d' },

    // ── Algorithm used ──────────────────────────────────────
    algorithm: {
      type: String,
      enum: ['moving_average', 'linear_regression', 'prophet', 'random_forest', 'ensemble', 'random_forest_ensemble'],
      default: 'moving_average',
    },
    historicalDaysUsed: { type: Number, default: 7 },
    avgDailySales: { type: Number, default: 0 },

    // ── Confidence & accuracy ───────────────────────────────
    confidenceLevel: { type: Number, min: 0, max: 1, default: 0.80 },
    forecastAccuracy: { type: Number, min: 0, max: 100, default: null },
    accuracy: { type: Number, min: 0, max: 100, default: 80 },
    inventoryConfidenceScore: { type: Number, min: 0, max: 100, default: 80 },

    // ── Risk & Stock Classification metrics ─────────────────
    safetyStock: { type: Number, default: 0 },
    reorderPoint: { type: Number, default: 0 },
    inventoryRiskScore: { type: Number, min: 0, max: 100, default: 0 },
    overstockProbability: { type: Number, min: 0, max: 1, default: 0 },
    understockProbability: { type: Number, min: 0, max: 1, default: 0 },
    isOverstock: { type: Boolean, default: false },
    isUnderstock: { type: Boolean, default: false },

    // ── Actual values (filled retrospectively for validation) ─
    actualStock: { type: Number, default: null },
    actualDemand: { type: Number, default: null },

    // ── Seasonal & trend ────────────────────────────────────
    seasonalFactor: { type: Number, default: 1.0 },
    trendDirection: { type: String, enum: ['up', 'down', 'stable'], default: 'stable' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

inventoryForecastSchema.index({ product: 1, forecastDate: -1 });
inventoryForecastSchema.index({ vendor: 1, forecastDate: -1 });
inventoryForecastSchema.index({ inventoryRiskScore: -1 });

module.exports = mongoose.models.InventoryForecast || mongoose.model('InventoryForecast', inventoryForecastSchema);
