const jwt = require('jsonwebtoken');
const Vendor = require('../models/Vendor');
const Admin = require('../models/Admin');
const Customer = require('../models/Customer');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route. No token provided.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user;
    switch (decoded.userType) {
      case 'vendor':
        user = await Vendor.findById(decoded.id);
        break;
      case 'admin':
        user = await Admin.findById(decoded.id);
        break;
      case 'customer':
        user = await Customer.findById(decoded.id);
        break;
      default:
        return res.status(401).json({ success: false, message: 'Invalid user type' });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    req.user = user;
    req.userType = decoded.userType;
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized. Token is invalid or expired.',
    });
  }
};

// Optional auth - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      let user;
      switch (decoded.userType) {
        case 'vendor':
          user = await Vendor.findById(decoded.id);
          break;
        case 'admin':
          user = await Admin.findById(decoded.id);
          break;
        case 'customer':
          user = await Customer.findById(decoded.id);
          break;
      }
      if (user) {
        req.user = user;
        req.userType = decoded.userType;
        req.userId = decoded.id;
      }
    } catch (error) {
      // Silently continue without auth
    }
  }

  next();
};

module.exports = { protect, optionalAuth };
