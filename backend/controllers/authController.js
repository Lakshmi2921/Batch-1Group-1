const Vendor = require('../models/Vendor');
const Admin = require('../models/Admin');
const Customer = require('../models/Customer');
const AuditLog = require('../models/AuditLog');
const crypto = require('crypto');

// @desc    Register vendor
// @route   POST /api/auth/vendor/register
const registerVendor = async (req, res, next) => {
  try {
    const { name, email, password, phone, businessName, businessType } = req.body;

    const existingVendor = await Vendor.findOne({ email });
    if (existingVendor) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const vendor = await Vendor.create({
      name, email, password, phone, businessName, businessType,
    });

    const verificationToken = vendor.generateEmailVerificationToken();
    await vendor.save({ validateBeforeSave: false });

    await AuditLog.create({
      user: vendor._id, userType: 'vendor', action: 'register',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor ${vendor.name} registered`,
      ipAddress: req.ip, userAgent: req.headers['user-agent'],
    });

    const token = vendor.generateAuthToken();

    res.status(201).json({
      success: true,
      message: 'Vendor registered successfully. Please verify your email.',
      data: {
        vendor: {
          id: vendor._id, name: vendor.name, email: vendor.email,
          businessName: vendor.businessName, status: vendor.status,
          role: vendor.role,
        },
        token,
        verificationToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register customer
// @route   POST /api/auth/customer/register
const registerCustomer = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingCustomer = await Customer.findOne({ email });
    if (existingCustomer) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const customer = await Customer.create({ name, email, password, phone });
    const token = customer.generateAuthToken();

    await AuditLog.create({
      user: customer._id, userType: 'customer', action: 'register',
      resource: 'customer', resourceId: customer._id,
      description: `Customer ${customer.name} registered`,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true, message: 'Customer registered successfully',
      data: {
        customer: { id: customer._id, name: customer.name, email: customer.email },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login vendor
// @route   POST /api/auth/vendor/login
const loginVendor = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const vendor = await Vendor.findOne({ email }).select('+password');
    if (!vendor) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await vendor.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (vendor.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Contact support.',
      });
    }

    vendor.lastLoginAt = new Date();
    vendor.loginCount += 1;
    await vendor.save({ validateBeforeSave: false });

    const token = vendor.generateAuthToken();

    await AuditLog.create({
      user: vendor._id, userType: 'vendor', action: 'login',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor ${vendor.name} logged in`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true, message: 'Login successful',
      data: {
        vendor: {
          id: vendor._id, name: vendor.name, email: vendor.email,
          businessName: vendor.businessName, status: vendor.status,
          role: vendor.role, avatar: vendor.logo,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login customer
// @route   POST /api/auth/customer/login
const loginCustomer = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await customer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    customer.lastLoginAt = new Date();
    customer.loginCount += 1;
    await customer.save({ validateBeforeSave: false });

    const token = customer.generateAuthToken();

    res.status(200).json({
      success: true, message: 'Login successful',
      data: {
        customer: {
          id: customer._id, name: customer.name, email: customer.email,
          avatar: customer.avatar, segment: customer.segment,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login admin
// @route   POST /api/auth/admin/login
const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email }).select('+password');
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    admin.lastLoginAt = new Date();
    admin.loginCount += 1;
    await admin.save({ validateBeforeSave: false });

    const token = admin.generateAuthToken();

    res.status(200).json({
      success: true, message: 'Login successful',
      data: {
        admin: {
          id: admin._id, name: admin.name, email: admin.email,
          role: admin.role, permissions: admin.permissions,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Unified universal login for all user types (Admin, Vendor, Customer)
// @route   POST /api/auth/login
const unifiedLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // 1. Try Admin
    let user = await Admin.findOne({ email }).select('+password');
    let userType = 'admin';

    // 2. Try Vendor if not Admin
    if (!user) {
      user = await Vendor.findOne({ email }).select('+password');
      userType = 'vendor';
    }

    // 3. Try Customer if not Vendor
    if (!user) {
      user = await Customer.findOne({ email }).select('+password');
      userType = 'customer';
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (userType === 'vendor' && user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account is suspended. Contact support.' });
    }

    user.lastLoginAt = new Date();
    user.loginCount = (user.loginCount || 0) + 1;
    await user.save({ validateBeforeSave: false });

    const token = user.generateAuthToken();

    await AuditLog.create({
      user: user._id,
      userType,
      action: 'login',
      resource: userType,
      resourceId: user._id,
      description: `${userType.toUpperCase()} ${user.name} logged in via unified login`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        userType,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role || userType,
          businessName: user.businessName || undefined,
          status: user.status || undefined,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify email
// @route   GET /api/auth/verify-email/:token
const verifyEmail = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const vendor = await Vendor.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!vendor) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token',
      });
    }

    vendor.isEmailVerified = true;
    vendor.emailVerificationToken = undefined;
    vendor.emailVerificationExpires = undefined;
    await vendor.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
const forgotPassword = async (req, res, next) => {
  try {
    const { email, userType } = req.body;

    let user;
    if (userType === 'vendor') {
      user = await Vendor.findOne({ email });
    } else if (userType === 'customer') {
      user = await Customer.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'No user found with that email' });
    }

    const resetToken = user.generatePasswordResetToken
      ? user.generatePasswordResetToken()
      : crypto.randomBytes(32).toString('hex');
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Password reset token generated',
      data: { resetToken },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   PUT /api/auth/reset-password/:token
const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    let user = await Vendor.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      user = await Customer.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() },
      });
    }

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
    }

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
const getMe = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        user: req.user,
        userType: req.userType,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    let user;
    if (req.userType === 'vendor') {
      user = await Vendor.findById(req.userId).select('+password');
    } else if (req.userType === 'customer') {
      user = await Customer.findById(req.userId).select('+password');
    } else {
      user = await Admin.findById(req.userId).select('+password');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    const token = user.generateAuthToken();
    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerVendor, registerCustomer,
  loginVendor, loginCustomer, loginAdmin, unifiedLogin,
  verifyEmail, forgotPassword, resetPassword,
  getMe, updatePassword,
};
