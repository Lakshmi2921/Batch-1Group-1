const Vendor = require('../models/Vendor');
const AuditLog = require('../models/AuditLog');
const Notification = require('../models/Notification');

// @desc    Get all vendors (Admin — paginated with search)
// @route   GET /api/vendors
const getVendors = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search, sort = '-createdAt' } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const vendors = await Vendor.find(query)
      .sort(sort)
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('categories', 'name slug');

    const total = await Vendor.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        vendors,
        pagination: {
          page: parseInt(page), limit: parseInt(limit), total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Public vendor search (no auth required)
// @route   GET /api/vendors/search
const searchVendors = async (req, res, next) => {
  try {
    const { q, category, status = 'active', page = 1, limit = 20, sort = '-createdAt' } = req.query;

    const query = { status };

    if (q && q.trim()) {
      query.$or = [
        { name: { $regex: q.trim(), $options: 'i' } },
        { businessName: { $regex: q.trim(), $options: 'i' } },
        { description: { $regex: q.trim(), $options: 'i' } },
      ];
    }

    if (category) query.categories = category;

    const vendors = await Vendor.find(query)
      .select('name businessName logo description rating totalReviews totalSales totalProducts status categories createdAt')
      .sort(sort)
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('categories', 'name slug');

    const total = await Vendor.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        vendors,
        pagination: {
          page: parseInt(page), limit: parseInt(limit), total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vendor
// @route   GET /api/vendors/:id
const getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).populate('categories', 'name slug');
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.status(200).json({ success: true, data: { vendor } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vendor profile
// @route   PUT /api/vendors/:id
const updateVendor = async (req, res, next) => {
  try {
    const allowedUpdates = [
      'name', 'phone', 'businessName', 'businessType', 'businessAddress',
      'description', 'logo', 'banner', 'website', 'socialLinks', 'operatingHours',
    ];

    const updates = {};
    Object.keys(req.body).forEach((key) => {
      if (allowedUpdates.includes(key)) updates[key] = req.body[key];
    });

    const vendor = await Vendor.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true,
    });

    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    await AuditLog.create({
      user: req.userId, userType: req.userType, action: 'update',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor profile updated: ${vendor.name}`,
      changes: { after: updates },
    });

    res.status(200).json({ success: true, data: { vendor } });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve vendor
// @route   PUT /api/vendors/:id/approve
const approveVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.status = 'active';
    vendor.isVerified = true;
    vendor.approvedBy = req.userId;
    vendor.approvedAt = new Date();
    await vendor.save({ validateBeforeSave: false });

    await Notification.create({
      recipient: vendor._id, recipientType: 'vendor',
      type: 'vendor_approved', title: 'Account Approved',
      message: 'Your vendor account has been approved! You can now start selling.',
      priority: 'high',
    });

    await AuditLog.create({
      user: req.userId, userType: 'admin', action: 'approve',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor ${vendor.name} approved by admin`,
    });

    res.status(200).json({ success: true, message: 'Vendor approved successfully', data: { vendor } });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend vendor
// @route   PUT /api/vendors/:id/suspend
const suspendVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.status = 'suspended';
    vendor.suspendedAt = new Date();
    vendor.suspensionReason = req.body.reason || 'No reason provided';
    await vendor.save({ validateBeforeSave: false });

    await Notification.create({
      recipient: vendor._id, recipientType: 'vendor',
      type: 'vendor_suspended', title: 'Account Suspended',
      message: `Your account has been suspended. Reason: ${vendor.suspensionReason}`,
      priority: 'urgent',
    });

    await AuditLog.create({
      user: req.userId, userType: 'admin', action: 'suspend',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor ${vendor.name} suspended: ${vendor.suspensionReason}`,
    });

    res.status(200).json({ success: true, message: 'Vendor suspended', data: { vendor } });
  } catch (error) {
    next(error);
  }
};

// @desc    Reactivate vendor
// @route   PUT /api/vendors/:id/reactivate
const reactivateVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    vendor.status = 'active';
    vendor.suspensionReason = undefined;
    vendor.suspendedAt = undefined;
    await vendor.save({ validateBeforeSave: false });

    await AuditLog.create({
      user: req.userId, userType: 'admin', action: 'reactivate',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor ${vendor.name} reactivated`,
    });

    res.status(200).json({ success: true, message: 'Vendor reactivated', data: { vendor } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get vendor analytics
// @route   GET /api/vendors/:id/analytics
const getVendorAnalytics = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const Order = require('../models/Order');
    const Product = require('../models/Product');
    const Sales = require('../models/Sales');

    const [totalOrders, totalProducts, recentSales] = await Promise.all([
      Order.countDocuments({ vendor: vendor._id }),
      Product.countDocuments({ vendor: vendor._id }),
      Sales.aggregate([
        { $match: { vendor: vendor._id } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalPrice' },
            totalProfit: { $sum: '$profit' },
            totalUnits: { $sum: '$quantity' },
          },
        },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        analytics: {
          totalOrders,
          totalProducts,
          totalRevenue: recentSales[0]?.totalRevenue || 0,
          totalProfit: recentSales[0]?.totalProfit || 0,
          totalUnits: recentSales[0]?.totalUnits || 0,
          rating: vendor.rating,
          totalReviews: vendor.totalReviews,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vendor
// @route   DELETE /api/vendors/:id
const deleteVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    await AuditLog.create({
      user: req.userId, userType: 'admin', action: 'delete',
      resource: 'vendor', resourceId: vendor._id,
      description: `Vendor ${vendor.name} deleted`,
    });

    res.status(200).json({ success: true, message: 'Vendor deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getVendors, searchVendors, getVendor, updateVendor,
  approveVendor, suspendVendor, reactivateVendor,
  getVendorAnalytics, deleteVendor,
  getVendorSettlements, getPlatformSettlementSummary,
};

// ── GET /api/vendors/settlements ─────────────────────────────────────────────
// Vendor sees their own settlement data; Admin can pass ?vendorId= to filter.
async function getVendorSettlements(req, res, next) {
  try {
    const Transaction = require('../models/Transaction');
    const targetVendorId = req.userType === 'vendor' ? req.userId : (req.query.vendorId || null);

    const query = { type: 'sale' };
    if (targetVendorId) query.vendor = targetVendorId;

    const { page = 1, limit = 20 } = req.query;

    const [transactions, total, summary] = await Promise.all([
      Transaction.find(query)
        .sort('-createdAt')
        .skip((parseInt(page) - 1) * parseInt(limit))
        .limit(parseInt(limit))
        .populate('order', 'orderNumber status total createdAt')
        .lean(),
      Transaction.countDocuments(query),
      Transaction.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            grossRevenue: { $sum: '$amount' },
            totalCommission: { $sum: '$commission' },
            totalNetAmount: { $sum: '$netAmount' },
            pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            completedCount: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          },
        },
      ]),
    ]);

    const s = summary[0] || {};

    res.status(200).json({
      success: true,
      data: {
        settlements: transactions.map(t => ({
          id: t._id,
          transactionId: t.transactionId,
          order: t.order,
          grossAmount: t.amount,
          commission: t.commission,
          platformCommissionRate: t.amount > 0 ? parseFloat(((t.commission / t.amount) * 100).toFixed(2)) : 0,
          netAmount: t.netAmount,
          status: t.status,
          date: t.createdAt,
        })),
        summary: {
          grossRevenue: parseFloat((s.grossRevenue || 0).toFixed(2)),
          totalCommission: parseFloat((s.totalCommission || 0).toFixed(2)),
          totalNetEarnings: parseFloat((s.totalNetAmount || 0).toFixed(2)),
          pendingSettlements: s.pendingCount || 0,
          completedSettlements: s.completedCount || 0,
        },
        pagination: {
          page: parseInt(page), limit: parseInt(limit), total,
          pages: Math.ceil(total / parseInt(limit)),
        },
        note: total === 0 ? 'No settlement records yet. Commission is calculated from completed orders.' : null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// ── GET /api/admin/settlement-summary ─────────────────────────────────────────
// Admin-only: platform-wide settlement overview
async function getPlatformSettlementSummary(req, res, next) {
  try {
    const Transaction = require('../models/Transaction');

    const summary = await Transaction.aggregate([
      { $match: { type: 'sale' } },
      {
        $group: {
          _id: '$vendor',
          grossRevenue: { $sum: '$amount' },
          commission: { $sum: '$commission' },
          netAmount: { $sum: '$netAmount' },
          transactionCount: { $sum: 1 },
          pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: 'vendors',
          localField: '_id',
          foreignField: '_id',
          as: 'vendorInfo',
        },
      },
      { $unwind: { path: '$vendorInfo', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          vendorId: '$_id',
          businessName: { $ifNull: ['$vendorInfo.businessName', 'Unknown Vendor'] },
          grossRevenue: 1,
          commission: 1,
          netAmount: 1,
          transactionCount: 1,
          pendingCount: 1,
        },
      },
      { $sort: { grossRevenue: -1 } },
    ]);

    const totals = summary.reduce(
      (acc, v) => ({
        totalGrossRevenue: acc.totalGrossRevenue + (v.grossRevenue || 0),
        totalPlatformCommission: acc.totalPlatformCommission + (v.commission || 0),
        totalNetPayouts: acc.totalNetPayouts + (v.netAmount || 0),
        totalPendingSettlements: acc.totalPendingSettlements + (v.pendingCount || 0),
      }),
      { totalGrossRevenue: 0, totalPlatformCommission: 0, totalNetPayouts: 0, totalPendingSettlements: 0 }
    );

    res.status(200).json({
      success: true,
      data: {
        vendors: summary,
        platform: {
          totalGrossRevenue: parseFloat(totals.totalGrossRevenue.toFixed(2)),
          totalPlatformCommission: parseFloat(totals.totalPlatformCommission.toFixed(2)),
          totalNetPayouts: parseFloat(totals.totalNetPayouts.toFixed(2)),
          totalPendingSettlements: totals.totalPendingSettlements,
        },
        source: 'live_database',
      },
    });
  } catch (error) {
    next(error);
  }
}

