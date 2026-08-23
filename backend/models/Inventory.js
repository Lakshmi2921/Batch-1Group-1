const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
    },
    sku: { type: String, required: true },
    currentStock: { type: Number, default: 0, min: 0 },
    warehouseStock: { type: Number, default: 0, min: 0 },
    reservedStock: { type: Number, default: 0, min: 0 },
    availableStock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    reorderPoint: { type: Number, default: 20 },
    reorderQuantity: { type: Number, default: 50 },
    safetyStock: { type: Number, default: 5 },
    maxStock: { type: Number, default: 1000 },
    warehouse: {
      name: String,
      location: String,
      zone: String,
      bin: String,
    },
    costPerUnit: { type: Number, default: 0 },
    totalValue: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['in_stock', 'low_stock', 'out_of_stock', 'overstocked', 'discontinued'],
      default: 'in_stock',
    },
    lastRestocked: Date,
    lastSold: Date,
    // Movement tracking
    movements: [
      {
        type: {
          type: String,
          enum: ['inbound', 'outbound', 'adjustment', 'transfer', 'return', 'damage'],
        },
        quantity: Number,
        reference: String,
        notes: String,
        performedBy: { type: mongoose.Schema.Types.ObjectId },
        date: { type: Date, default: Date.now },
        balanceAfter: Number,
      },
    ],
    // Alert settings
    alerts: {
      lowStockEnabled: { type: Boolean, default: true },
      outOfStockEnabled: { type: Boolean, default: true },
      overstockEnabled: { type: Boolean, default: true },
      emailNotification: { type: Boolean, default: true },
    },
    // Forecast-related
    forecastedDemand: { type: Number, default: 0 },
    riskScore: { type: Number, default: 0, min: 0, max: 100 },
    daysOfSupply: { type: Number, default: 0 },
    turnoverRate: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

inventorySchema.index({ product: 1, vendor: 1 }, { unique: true });
inventorySchema.index({ status: 1 });
inventorySchema.index({ currentStock: 1 });

// Update available stock
inventorySchema.pre('save', function (next) {
  this.availableStock = Math.max(0, this.currentStock - this.reservedStock);
  this.totalValue = this.currentStock * this.costPerUnit;

  // Auto-set status
  if (this.currentStock === 0) this.status = 'out_of_stock';
  else if (this.currentStock <= this.lowStockThreshold) this.status = 'low_stock';
  else if (this.currentStock > this.maxStock) this.status = 'overstocked';
  else this.status = 'in_stock';

  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);
