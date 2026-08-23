const mongoose = require('mongoose');

const salesSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    costPrice: { type: Number, default: 0 },
    profit: { type: Number, default: 0 },
    commission: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    netRevenue: { type: Number, default: 0 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    brand: String,
    region: String,
    paymentMethod: String,
    saleDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['completed', 'refunded', 'cancelled'],
      default: 'completed',
    },
  },
  { timestamps: true }
);

salesSchema.index({ vendor: 1, saleDate: -1 });
salesSchema.index({ product: 1, saleDate: -1 });
salesSchema.index({ category: 1, saleDate: -1 });
salesSchema.index({ region: 1, saleDate: -1 });
salesSchema.index({ saleDate: -1 });

module.exports = mongoose.model('Sales', salesSchema);
