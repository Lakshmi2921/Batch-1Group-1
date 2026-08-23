/**
 * customerController.js – Customer Profile, Order History, Analytics History
 * Endpoints:
 *  GET  /api/customers/profile        – Get my profile
 *  PUT  /api/customers/profile        – Update my profile
 *  GET  /api/customers/orders         – My order history
 *  GET  /api/customers/analytics      – My purchase analytics history
 *  POST /api/customers/wishlist       – Add to wishlist
 *  DELETE /api/customers/wishlist/:id – Remove from wishlist
 */
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Product = require('../models/Product');
const AuditLog = require('../models/AuditLog');

// @desc    Get logged-in customer profile
// @route   GET /api/customers/profile
const getCustomerProfile = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.userId)
      .populate('preferredCategories', 'name slug')
      .select('-password');

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    res.status(200).json({ success: true, data: { customer } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer profile
// @route   PUT /api/customers/profile
const updateCustomerProfile = async (req, res, next) => {
  try {
    const allowedUpdates = [
      'name', 'phone', 'address', 'avatar',
      'preferredCategories', 'preferredBrands',
      'deviceType', 'location', 'paymentMethod',
    ];

    const updates = {};
    Object.keys(req.body).forEach((key) => {
      if (allowedUpdates.includes(key)) updates[key] = req.body[key];
    });

    const customer = await Customer.findByIdAndUpdate(req.userId, updates, {
      new: true, runValidators: true,
    }).select('-password');

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    await AuditLog.create({
      user: req.userId, userType: 'customer', action: 'update',
      resource: 'customer', resourceId: customer._id,
      description: `Customer ${customer.name} updated their profile`,
    });

    res.status(200).json({ success: true, data: { customer } });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer order history (with pagination)
// @route   GET /api/customers/orders?page=1&limit=10&status=delivered
const getCustomerOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { customer: req.userId };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .sort('-createdAt')
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('items.product', 'name sku price images brand')
      .populate('vendor', 'name businessName logo');

    const total = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        orders,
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

// @desc    Get customer purchase analytics history
// @route   GET /api/customers/analytics
const getCustomerAnalytics = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.userId).select('-password');
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Aggregate real order metrics for this customer
    const orderStats = await Order.aggregate([
      { $match: { customer: customer._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
          cancelledOrders: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
          },
        },
      },
    ]);

    const stats = orderStats[0] || { totalOrders: 0, totalSpent: 0, avgOrderValue: 0, cancelledOrders: 0 };

    // Monthly spending trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySpend = await Order.aggregate([
      { $match: { customer: customer._id, createdAt: { $gte: sixMonthsAgo }, status: 'delivered' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          spend: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        profile: {
          segment: customer.segment,
          lifetimeValue: customer.lifetimeValue,
          loyaltyScore: customer.loyaltyScore,
          churnProbability: customer.churnProbability,
          retentionRate: customer.retentionRate,
        },
        orderStats: {
          totalOrders: stats.totalOrders,
          totalSpent: parseFloat((stats.totalSpent || 0).toFixed(2)),
          avgOrderValue: parseFloat((stats.avgOrderValue || 0).toFixed(2)),
          cancelledOrders: stats.cancelledOrders,
        },
        monthlySpend,
        recentBrowsing: (customer.browsingHistory || []).slice(0, 10),
        searchHistory: (customer.searchHistory || []).slice(0, 10),
        wishlistCount: (customer.wishlist || []).length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to customer wishlist
// @route   POST /api/customers/wishlist
const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const customer = await Customer.findById(req.userId);

    // Prevent duplicates
    const alreadyInWishlist = (customer.wishlist || []).some(
      (w) => w.productId && w.productId.toString() === productId.toString()
    );

    if (!alreadyInWishlist) {
      customer.wishlist = customer.wishlist || [];
      customer.wishlist.push({ productId, addedAt: new Date() });
      await customer.save({ validateBeforeSave: false });
    }

    res.status(200).json({
      success: true,
      message: alreadyInWishlist ? 'Already in wishlist' : 'Added to wishlist',
      data: { wishlistCount: customer.wishlist.length },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from customer wishlist
// @route   DELETE /api/customers/wishlist/:productId
const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const customer = await Customer.findById(req.userId);
    customer.wishlist = (customer.wishlist || []).filter(
      (w) => w.productId && w.productId.toString() !== productId.toString()
    );
    await customer.save({ validateBeforeSave: false });

    res.status(200).json({
      success: true,
      message: 'Removed from wishlist',
      data: { wishlistCount: customer.wishlist.length },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerOrders,
  getCustomerAnalytics,
  addToWishlist,
  removeFromWishlist,
};
