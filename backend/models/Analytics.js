const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['vendor', 'product', 'category', 'platform', 'customer', 'region'],
      required: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    period: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
      required: true,
    },
    date: { type: Date, required: true },
    metrics: {
      totalRevenue: { type: Number, default: 0 },
      totalOrders: { type: Number, default: 0 },
      totalProducts: { type: Number, default: 0 },
      averageOrderValue: { type: Number, default: 0 },
      grossMerchandiseValue: { type: Number, default: 0 },
      profit: { type: Number, default: 0 },
      netProfit: { type: Number, default: 0 },
      cancelledOrders: { type: Number, default: 0 },
      refundRate: { type: Number, default: 0 },
      conversionRate: { type: Number, default: 0 },
      totalCustomers: { type: Number, default: 0 },
      newCustomers: { type: Number, default: 0 },
      returningCustomers: { type: Number, default: 0 },
      totalViews: { type: Number, default: 0 },
      uniqueVisitors: { type: Number, default: 0 },
      bounceRate: { type: Number, default: 0 },
    },
    topProducts: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        revenue: Number,
        unitsSold: Number,
      },
    ],
    topVendors: [
      {
        vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
        name: String,
        revenue: Number,
        orders: Number,
      },
    ],
    revenueByCategory: [
      {
        category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
        name: String,
        revenue: Number,
        percentage: Number,
      },
    ],
    revenueByRegion: [
      {
        region: String,
        revenue: Number,
        orders: Number,
        percentage: Number,
      },
    ],
  },
  { timestamps: true }
);

analyticsSchema.index({ type: 1, period: 1, date: -1 });
analyticsSchema.index({ entityId: 1, type: 1, date: -1 });

module.exports = mongoose.model('Analytics', analyticsSchema);
