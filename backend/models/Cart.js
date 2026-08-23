const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true },
        variant: { name: String, value: String },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    subtotal: { type: Number, default: 0 },
    totalItems: { type: Number, default: 0 },
    couponCode: String,
    discount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    lastActivity: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

cartSchema.index({ customer: 1 }, { unique: true });

// Calculate totals before save
cartSchema.pre('save', function (next) {
  this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.subtotal = this.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  this.lastActivity = Date.now();
  next();
});

module.exports = mongoose.model('Cart', cartSchema);
