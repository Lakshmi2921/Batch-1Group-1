const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 8,
      select: false,
    },
    role: {
      type: String,
      enum: ['admin', 'super_admin'],
      default: 'admin',
    },
    avatar: {
      type: String,
      default: 'default-admin-avatar.png',
    },
    permissions: {
      manageVendors: { type: Boolean, default: true },
      manageProducts: { type: Boolean, default: true },
      manageOrders: { type: Boolean, default: true },
      manageCustomers: { type: Boolean, default: true },
      viewAnalytics: { type: Boolean, default: true },
      manageSettings: { type: Boolean, default: false },
      manageForecast: { type: Boolean, default: true },
      manageRecommendations: { type: Boolean, default: true },
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
    loginCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

adminSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

adminSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

adminSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role, userType: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = mongoose.model('Admin', adminSchema);
