const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    products: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        addedAt: { type: Date, default: Date.now },
        priceWhenAdded: Number,
        notifyOnPriceDrop: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

wishlistSchema.index({ customer: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
