/**
 * customer.js – Milestone 2
 * Customer behaviour tracking: purchase history, browsing history, search history,
 * wishlist, cart activity, segmentation, CLV, churn probability.
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const purchaseEntrySchema = new mongoose.Schema({
  productId:  { type: String },
  category:   { type: String },
  quantity:   { type: Number, default: 1 },
  price:      { type: Number, default: 0 },
  date:       { type: Date, default: Date.now },
}, { _id: false });

const browsingEntrySchema = new mongoose.Schema({
  productId:  { type: String },
  duration:   { type: Number, default: 10 }, // seconds
  device:     { type: String, enum: ["mobile", "desktop", "tablet"], default: "desktop" },
  viewedAt:   { type: Date, default: Date.now },
}, { _id: false });

const customerSchema = new mongoose.Schema(
  {
    name:  { type: String, required: true, trim: true },
    email: { type: String, unique: true, lowercase: true, trim: true },

    // ── Authentication ────────────────────────────────────
    password: {
      type: String,
      minlength: 6,
      select: false,
    },
    loginCount: { type: Number, default: 0 },
    lastLoginAt: Date,
    avatar: { type: String, default: 'default-avatar.png' },

    // ── Behavioural tracking ─────────────────────────────
    purchaseHistory:  [purchaseEntrySchema],
    browsingHistory:  [browsingEntrySchema],
    searchHistory:    [{ query: String, searchedAt: Date }],
    wishlist:         [{ productId: String, addedAt: { type: Date, default: Date.now } }],
    cartActivity:     [{ productId: String, quantity: Number, updatedAt: Date }],
    repeatPurchases:  { type: Number, default: 0 },
    sessionDuration:  { type: Number, default: 0 }, // avg seconds
    deviceType:       { type: String, enum: ["mobile", "desktop", "tablet"], default: "desktop" },
    location:         { type: String, default: "" },
    paymentMethod:    { type: String, default: "card" },

    // ── Computed analytics ───────────────────────────────
    lifetimeValue:     { type: Number, default: 0 },  // Customer Lifetime Value
    averageOrderValue: { type: Number, default: 0 },
    purchaseFrequency: { type: Number, default: 0 },  // orders per month
    retentionRate:     { type: Number, min: 0, max: 1, default: 0 },
    churnProbability:  { type: Number, min: 0, max: 1, default: 0 },
    loyaltyScore:      { type: Number, min: 0, max: 100, default: 0 },

    // ── Segmentation ─────────────────────────────────────
    segment: {
      type: String,
      enum: ["premium", "frequent_buyer", "regular", "new", "dormant", "churn_risk", "high_value", "seasonal"],
      default: "new",
    },
    preferredCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    preferredBrands:     [String],

    isActive:  { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// ── Hash password before save ─────────────────────────────
customerSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Compare plain-text password vs hashed ────────────────
customerSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

// ── Generate JWT token ────────────────────────────────────
customerSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { id: this._id, userType: 'customer' },
    process.env.JWT_SECRET || 'shopsense_jwt_secret_key_2024_enterprise_grade',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

module.exports = mongoose.model("Customer", customerSchema);

