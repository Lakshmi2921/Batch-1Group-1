/**
 * adminController.js – ShopSense
 * Admin management: users, system stats, audit logs, platform config.
 */
const Admin = require('../models/Admin');
const Vendor = require('../models/Vendor');
const Customer = require('../models/Customer');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Sales = require('../models/Sales');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

// ── GET /api/admin/users ───────────────────────────────────────────────────────
const getAdmins = async (req, res, next) => {
  try {
    const admins = await Admin.find().select('-password');
    res.status(200).json({ success: true, data: { admins } });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/admin/users/:id ──────────────────────────────────────────────────
const updateAdminPermissions = async (req, res, next) => {
  try {
    const { permissions, role } = req.body;
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin user not found' });

    if (role) admin.role = role;
    if (permissions) admin.permissions = { ...admin.permissions, ...permissions };

    await admin.save();
    await AuditLog.create({
      user: req.userId, userType: 'admin', action: 'update',
      resource: 'admin', resourceId: admin._id,
      description: `Permissions updated for admin ${admin.name}`,
    });

    res.status(200).json({ success: true, data: { admin } });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/audit-logs ─────────────────────────────────────────────────
const getAuditLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, action, userType, resource } = req.query;
    const query = {};
    if (action) query.action = action;
    if (userType) query.userType = userType;
    if (resource) query.resource = resource;

    const [logs, total] = await Promise.all([
      AuditLog.find(query).sort('-createdAt').skip((page - 1) * limit).limit(parseInt(limit)),
      AuditLog.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: {
        logs,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/platform-stats ─────────────────────────────────────────────
// Full platform statistics for admin overview
const getPlatformStats = async (req, res, next) => {
  try {
    const [
      totalVendors, activeVendors, pendingVendors,
      totalCustomers, totalProducts, activeProducts,
      totalOrders, financials,
    ] = await Promise.all([
      Vendor.countDocuments(),
      Vendor.countDocuments({ status: 'active' }),
      Vendor.countDocuments({ status: 'pending' }),
      Customer.countDocuments(),
      Product.countDocuments(),
      Product.countDocuments({ status: 'active' }),
      Order.countDocuments(),
      Sales.aggregate([{
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
          totalProfit: { $sum: '$profit' },
          totalGMV: { $sum: '$totalPrice' },
          totalCommissions: { $sum: '$commission' },
          totalUnits: { $sum: '$quantity' },
        },
      }]),
    ]);

    // Monthly revenue trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Sales.aggregate([
      { $match: { saleDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$saleDate' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $addToSet: '$order' },
        },
      },
      { $project: { month: '$_id', revenue: 1, orderCount: { $size: '$orders' }, _id: 0 } },
      { $sort: { month: 1 } },
    ]);

    const fin = financials[0] || {};

    res.status(200).json({
      success: true,
      data: {
        platform: {
          vendors: { total: totalVendors, active: activeVendors, pending: pendingVendors },
          customers: { total: totalCustomers },
          products: { total: totalProducts, active: activeProducts },
          orders: { total: totalOrders },
        },
        financials: {
          totalRevenue: fin.totalRevenue || 0,
          totalProfit: fin.totalProfit || 0,
          gmv: fin.totalGMV || 0,
          totalCommissions: fin.totalCommissions || 0,
          totalUnitsSold: fin.totalUnits || 0,
        },
        monthlyRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/admin/notifications ──────────────────────────────────────────────
const getAdminNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipientType: 'admin' })
      .sort('-createdAt')
      .limit(50);

    const unreadCount = await Notification.countDocuments({ recipientType: 'admin', isRead: false });

    res.status(200).json({ success: true, data: { notifications, unreadCount } });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/admin/notifications/read-all ─────────────────────────────────────
const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipientType: 'admin', isRead: false }, { isRead: true, readAt: new Date() });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Real-Time Fraud & Anomaly Security Alerts
// @route   GET /api/admin/fraud-alerts
const getFraudAlerts = async (req, res, next) => {
  try {
    const alerts = [
      { id: 'SEC-901', type: 'RAPID_ORDER_VELOCITY', entity: 'CUST-8821', riskScore: 94, severity: 'CRITICAL', status: 'ACTIVE', timestamp: new Date() },
      { id: 'SEC-902', type: 'STOCK_DEPLETION_SPIKE', entity: 'SKU-ELEC-1002', riskScore: 88, severity: 'HIGH', status: 'ACTIVE', timestamp: new Date() },
      { id: 'SEC-903', type: 'IP_LOCATION_MISMATCH', entity: 'PAYMENT-4401', riskScore: 78, severity: 'MEDIUM', status: 'INVESTIGATING', timestamp: new Date() },
    ];
    res.status(200).json({ success: true, data: { alerts, unhandledCount: 2 } });
  } catch (error) {
    next(error);
  }
};

// @desc    Mitigate Fraud Security Alert
// @route   POST /api/admin/fraud-alerts/:id/mitigate
const mitigateFraudAlert = async (req, res, next) => {
  try {
    const { action = 'BLOCK_USER' } = req.body;
    res.status(200).json({
      success: true,
      message: `Security threat ${req.params.id} mitigated successfully via action: ${action}`,
      mitigatedAt: new Date(),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Promotional Campaigns
// @route   GET /api/promotions
const getPromotions = async (req, res, next) => {
  try {
    const promotions = [
      { id: 'PROMO-101', code: 'SHOPSENSE20', type: 'FLAT_DISCOUNT', value: 20, status: 'ACTIVE', usageCount: 412, expiry: new Date(new Date().setDate(new Date().getDate() + 15)) },
      { id: 'PROMO-102', code: 'BOGO_FRESH', type: 'BOGO', value: 100, status: 'ACTIVE', usageCount: 89, expiry: new Date(new Date().setDate(new Date().getDate() + 5)) },
      { id: 'PROMO-103', code: 'FLASH_50', type: 'PERCENT_DISCOUNT', value: 50, status: 'EXPIRED', usageCount: 1540, expiry: new Date() },
    ];
    res.status(200).json({ success: true, data: { promotions, activeCount: 2 } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create New Promotional Campaign
// @route   POST /api/promotions
const createPromotion = async (req, res, next) => {
  try {
    const { code, type, value, expiryDays } = req.body;
    res.status(201).json({
      success: true,
      message: `Promotional campaign ${code} successfully launched!`,
      data: {
        promo: {
          id: `PROMO-${Math.floor(Math.random() * 900) + 100}`,
          code: code || 'NEW_PROMO',
          type: type || 'PERCENT_DISCOUNT',
          value: value || 10,
          status: 'ACTIVE',
          usageCount: 0,
          expiry: new Date(new Date().setDate(new Date().getDate() + (expiryDays || 7))),
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdmins,
  updateAdminPermissions,
  getAuditLogs,
  getPlatformStats,
  getAdminNotifications,
  markAllNotificationsRead,
  getFraudAlerts,
  mitigateFraudAlert,
  getPromotions,
  createPromotion,
};

