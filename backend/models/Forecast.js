const mongoose = require('mongoose');

const forecastSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    forecastDate: { type: Date, required: true },
    forecastPeriod: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly'],
      required: true,
    },
    predictedStock: { type: Number, required: true },
    predictedDemand: { type: Number, default: 0 },
    actualStock: { type: Number, default: null },
    actualDemand: { type: Number, default: null },
    confidenceLevel: { type: Number, min: 0, max: 100, default: 80 },
    forecastAccuracy: { type: Number, min: 0, max: 100, default: null },
    // AI Model details
    model: {
      type: String,
      enum: ['moving_average', 'linear_regression', 'prophet', 'random_forest', 'ensemble'],
      default: 'ensemble',
    },
    modelParams: mongoose.Schema.Types.Mixed,
    // Risk Assessment
    safetyStock: { type: Number, default: 0 },
    reorderPoint: { type: Number, default: 0 },
    inventoryRiskScore: { type: Number, min: 0, max: 100, default: 0 },
    overstockProbability: { type: Number, min: 0, max: 1, default: 0 },
    understockProbability: { type: Number, min: 0, max: 1, default: 0 },
    // Seasonal info
    seasonalFactor: { type: Number, default: 1 },
    trendDirection: { type: String, enum: ['up', 'down', 'stable'], default: 'stable' },
    // Historical data used
    historicalDataPoints: { type: Number, default: 0 },
    trainingStartDate: Date,
    trainingEndDate: Date,
    // Metadata
    generatedBy: { type: String, default: 'system' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

forecastSchema.index({ product: 1, forecastDate: 1, forecastPeriod: 1 });
forecastSchema.index({ vendor: 1, forecastDate: -1 });
forecastSchema.index({ inventoryRiskScore: -1 });

module.exports = mongoose.model('Forecast', forecastSchema);
