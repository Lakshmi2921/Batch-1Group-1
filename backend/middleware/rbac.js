// Role-Based Access Control middleware

const authorize = (...allowedTypes) => {
  return (req, res, next) => {
    if (!req.user || !req.userType) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!allowedTypes.includes(req.userType)) {
      return res.status(403).json({
        success: false,
        message: `User type '${req.userType}' is not authorized to access this route`,
      });
    }

    // Additional check for vendor status
    if (req.userType === 'vendor' && req.user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Vendor account is ${req.user.status}. Only active vendors can perform this action.`,
      });
    }

    next();
  };
};

// Check specific admin permissions
const checkPermission = (permission) => {
  return (req, res, next) => {
    if (req.userType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    if (req.user.role === 'super_admin') {
      return next(); // Super admin has all permissions
    }

    if (!req.user.permissions || !req.user.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: `You do not have the '${permission}' permission`,
      });
    }

    next();
  };
};

// Vendor can only access own resources
const ownerOnly = (paramField = 'id') => {
  return (req, res, next) => {
    if (req.userType === 'admin') return next(); // Admins can access all

    const resourceId = req.params[paramField];
    if (req.userId !== resourceId && req.user._id.toString() !== resourceId) {
      return res.status(403).json({
        success: false,
        message: 'You can only access your own resources',
      });
    }

    next();
  };
};

module.exports = { authorize, checkPermission, ownerOnly };
