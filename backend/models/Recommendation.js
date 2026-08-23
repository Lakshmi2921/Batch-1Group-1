const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    type: {
      type: String,
      enum: [
        'content_based',
        'collaborative',
        'hybrid',
        'trending',
        'frequently_bought_together',
        'also_bought',
        'top_picks',
        'new_arrivals',
        'best_sellers',
      ],
      required: true,
    },
    products: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        score: { type: Number, min: 0, max: 1 },
        reason: String,
        rank: Number,
      },
    ],
    basedOn: {
      products: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
      categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
      brands: [String],
      priceRange: { min: Number, max: Number },
    },
    algorithm: {
      name: String,
      version: String,
      confidence: { type: Number, min: 0, max: 1 },
    },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    expiresAt: Date,
  },
  { timestamps: true }
);

recommendationSchema.index({ customer: 1, type: 1 });
recommendationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Recommendation', recommendationSchema);
