const Order = require('../models/Order');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Customer = require('../models/Customer');
const Sales = require('../models/Sales');
const Inventory = require('../models/Inventory');

// @desc    Get dashboard metrics & status KPIs
// @route   GET /api/dashboard
const getDashboardMetrics = async (req, res, next) => {
  try {
    const isVendor = req.userType === 'vendor';
    const vendorId = req.userId;

    const query = {};
    if (isVendor) query.vendor = vendorId;

    // Fast metric checks
    const [totalOrders, totalProducts, stockItems, recentOrders] = await Promise.all([
      Order.countDocuments(query),
      Product.countDocuments(query),
      Inventory.find(query).populate('product', 'name sku'),
      Order.find(query)
        .sort('-createdAt')
        .limit(5)
        .populate('customer', 'name email'),
    ]);

    // Financial stats
    const financials = await Sales.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$totalPrice' },
          profit: { $sum: '$profit' },
          commissions: { $sum: '$commission' },
        },
      },
    ]);

    // Admin metrics additional check
    let activeVendors = 0;
    let totalCustomers = 0;
    if (!isVendor) {
      activeVendors = await Vendor.countDocuments({ status: 'active' });
      totalCustomers = await Customer.countDocuments();
    }

    // Low stock count
    const lowStockCount = stockItems.filter((i) => i.currentStock <= i.lowStockThreshold).length;

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          revenue: financials[0]?.revenue || 0,
          profit: financials[0]?.profit || 0,
          orders: totalOrders,
          products: totalProducts,
          lowStock: lowStockCount,
          activeVendors: !isVendor ? activeVendors : undefined,
          customers: !isVendor ? totalCustomers : undefined,
        },
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardMetrics,
};
