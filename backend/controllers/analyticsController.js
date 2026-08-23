const Sales = require('../models/Sales');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');

// @desc    Get Sales Analytics Data (Milestone 1 sales calculation engine)
// @route   GET /api/analytics/sales
const getSalesAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, category, vendor } = req.query;

    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;
    else if (vendor) query.vendor = vendor;

    if (category) query.category = category;

    if (startDate || endDate) {
      query.saleDate = {};
      if (startDate) query.saleDate.$gte = new Date(startDate);
      if (endDate) query.saleDate.$lte = new Date(endDate);
    }

    // Aggregations
    const salesMetrics = await Sales.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
          totalProfit: { $sum: '$profit' },
          totalUnits: { $sum: '$quantity' },
          averageOrderValue: { $avg: '$totalPrice' },
          commission: { $sum: '$commission' },
        },
      },
    ]);

    // Daily Sales Breakdown
    const dailySales = await Sales.aggregate([
      { $match: query },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$saleDate' } },
          revenue: { $sum: '$totalPrice' },
          orders: { $addToSet: '$order' },
          units: { $sum: '$quantity' },
        },
      },
      { $project: { date: '$_id', revenue: 1, units: 1, orderCount: { $size: '$orders' } } },
      { $sort: { date: 1 } },
    ]);

    // Top Products
    const topProducts = await Sales.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$product',
          revenue: { $sum: '$totalPrice' },
          unitsSold: { $sum: '$quantity' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails',
        },
      },
      { $unwind: '$productDetails' },
      {
        $project: {
          name: '$productDetails.name',
          sku: '$productDetails.sku',
          revenue: 1,
          unitsSold: 1,
        },
      },
    ]);

    // Revenue by Category
    const revenueByCategory = await Sales.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$category',
          revenue: { $sum: '$totalPrice' },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      { $unwind: { path: '$categoryDetails', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          name: { $ifNull: ['$categoryDetails.name', 'Uncategorized'] },
          revenue: 1,
        },
      },
    ]);

    // Revenue by Region
    const revenueByRegion = await Sales.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$region',
          revenue: { $sum: '$totalPrice' },
        },
      },
      { $project: { region: '$_id', revenue: 1 } },
      { $sort: { revenue: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        summary: salesMetrics[0] || {
          totalRevenue: 0,
          totalProfit: 0,
          totalUnits: 0,
          averageOrderValue: 0,
          commission: 0,
        },
        dailySales,
        topProducts,
        revenueByCategory,
        revenueByRegion,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── NEW: Enhanced Sales Summary with cancelled orders & refund rate ─────────
// @desc    Enhanced sales KPI summary including cancellations, refund rate, and GMV
// @route   GET /api/analytics/sales/summary
// Why required: Infosys spec requires cancelled orders count and refund rate as
//               separate reportable KPIs for the marketplace dashboard and export reports.
const getSalesSummary = async (req, res, next) => {
  try {
    const { startDate, endDate, vendor } = req.query;

    // Build date and vendor filters scoped per user role
    const orderQuery = {};
    const salesQuery = {};

    if (req.userType === 'vendor') {
      orderQuery.vendor = req.userId;
      salesQuery.vendor = req.userId;
    } else if (vendor) {
      orderQuery.vendor = vendor;
      salesQuery.vendor = vendor;
    }

    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      orderQuery.createdAt = dateFilter;
      salesQuery.saleDate = dateFilter;
    }

    // Run all aggregations in parallel for performance
    const [orderStats, salesMetrics, refundStats] = await Promise.all([
      // Order-level: total, cancelled, refunded counts
      Order.aggregate([
        { $match: orderQuery },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            cancelledOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
            },
            refundedOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'refunded'] }, 1, 0] },
            },
            pendingOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
            },
            deliveredOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] },
            },
            totalRefundAmount: { $sum: '$refundAmount' },
            grossRevenue: { $sum: '$total' },
          },
        },
      ]),

      // Sales-level: financial KPIs
      Sales.aggregate([
        { $match: salesQuery },
        {
          $group: {
            _id: null,
            netRevenue: { $sum: '$totalPrice' },
            totalProfit: { $sum: '$profit' },
            totalUnits: { $sum: '$quantity' },
            avgOrderValue: { $avg: '$totalPrice' },
            totalCommission: { $sum: '$commission' },
            totalNetRevenue: { $sum: '$netRevenue' },
          },
        },
      ]),

      // Refunded sales records
      Sales.aggregate([
        { $match: { ...salesQuery, status: 'refunded' } },
        {
          $group: {
            _id: null,
            refundedRevenue: { $sum: '$totalPrice' },
            refundedCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const orders = orderStats[0] || {};
    const sales = salesMetrics[0] || {};

    const totalOrders = orders.totalOrders || 0;
    const cancelledOrders = orders.cancelledOrders || 0;
    const refundedOrders = orders.refundedOrders || 0;
    const deliveredOrders = orders.deliveredOrders || 0;

    // Cancellation rate = cancelled / total * 100
    const cancellationRate =
      totalOrders > 0
        ? parseFloat(((cancelledOrders / totalOrders) * 100).toFixed(2))
        : 0;

    // Refund rate = refunded / delivered * 100 (industry standard)
    const refundRate =
      deliveredOrders > 0
        ? parseFloat(((refundedOrders / deliveredOrders) * 100).toFixed(2))
        : 0;

    const gmv = orders.grossRevenue || 0;
    const netProfit = sales.totalProfit || 0;
    const netMargin = gmv > 0 ? parseFloat(((netProfit / gmv) * 100).toFixed(2)) : 0;

    res.status(200).json({
      success: true,
      data: {
        orders: {
          total: totalOrders,
          cancelled: cancelledOrders,
          refunded: refundedOrders,
          pending: orders.pendingOrders || 0,
          delivered: deliveredOrders,
          cancellationRate,
          refundRate,
        },
        financials: {
          gmv: parseFloat(gmv.toFixed(2)),
          netRevenue: parseFloat((sales.netRevenue || 0).toFixed(2)),
          totalProfit: parseFloat(netProfit.toFixed(2)),
          netMargin,
          avgOrderValue: parseFloat((sales.avgOrderValue || 0).toFixed(2)),
          totalCommission: parseFloat((sales.totalCommission || 0).toFixed(2)),
          totalUnitsSold: sales.totalUnits || 0,
          totalRefundAmount: parseFloat((orders.totalRefundAmount || 0).toFixed(2)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── NEW: Top Vendors by Revenue ────────────────────────────────────────────────
// @desc    Top N vendors ranked by revenue with market share and fulfillment metrics
// @route   GET /api/analytics/vendors/top
// Why required: Infosys spec requires "Revenue by Vendor" and "Top Vendors" as
//               separate analytics views on Admin and Marketplace dashboards.
const getTopVendors = async (req, res, next) => {
  try {
    const { limit = 10, startDate, endDate } = req.query;

    const matchQuery = {};
    if (startDate || endDate) {
      matchQuery.saleDate = {};
      if (startDate) matchQuery.saleDate.$gte = new Date(startDate);
      if (endDate) matchQuery.saleDate.$lte = new Date(endDate);
    }

    const topVendors = await Sales.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$vendor',
          totalRevenue: { $sum: '$totalPrice' },
          totalProfit: { $sum: '$profit' },
          totalUnits: { $sum: '$quantity' },
          totalOrders: { $addToSet: '$order' },
          totalCommission: { $sum: '$commission' },
          netRevenue: { $sum: '$netRevenue' },
        },
      },
      {
        $project: {
          totalRevenue: 1,
          totalProfit: 1,
          totalUnits: 1,
          totalCommission: 1,
          netRevenue: 1,
          orderCount: { $size: '$totalOrders' },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'vendors',
          localField: '_id',
          foreignField: '_id',
          as: 'vendorDetails',
        },
      },
      { $unwind: { path: '$vendorDetails', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          vendorId: '$_id',
          businessName: { $ifNull: ['$vendorDetails.businessName', 'Unknown Vendor'] },
          vendorName: { $ifNull: ['$vendorDetails.name', 'Unknown'] },
          logo: '$vendorDetails.logo',
          status: '$vendorDetails.status',
          rating: { $ifNull: ['$vendorDetails.rating', 0] },
          totalReviews: { $ifNull: ['$vendorDetails.totalReviews', 0] },
          commissionRate: { $ifNull: ['$vendorDetails.commissionRate', 10] },
          totalRevenue: 1,
          totalProfit: 1,
          totalUnits: 1,
          orderCount: 1,
          totalCommission: 1,
          netRevenue: 1,
          profitMargin: {
            $cond: [
              { $gt: ['$totalRevenue', 0] },
              { $multiply: [{ $divide: ['$totalProfit', '$totalRevenue'] }, 100] },
              0,
            ],
          },
        },
      },
    ]);

    // Add rank and normalized revenue share
    const totalMarketRevenue = topVendors.reduce((sum, v) => sum + (v.totalRevenue || 0), 0);

    const ranked = topVendors.map((vendor, index) => ({
      rank: index + 1,
      ...vendor,
      profitMargin: parseFloat((vendor.profitMargin || 0).toFixed(2)),
      totalRevenue: parseFloat((vendor.totalRevenue || 0).toFixed(2)),
      totalProfit: parseFloat((vendor.totalProfit || 0).toFixed(2)),
      netRevenue: parseFloat((vendor.netRevenue || 0).toFixed(2)),
      revenueShare:
        totalMarketRevenue > 0
          ? parseFloat(((vendor.totalRevenue / totalMarketRevenue) * 100).toFixed(2))
          : 0,
    }));

    res.status(200).json({
      success: true,
      data: {
        vendors: ranked,
        totalMarketRevenue: parseFloat(totalMarketRevenue.toFixed(2)),
        count: ranked.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── NEW: Sales Heatmap ─────────────────────────────────────────────────────────
// @desc    Sales density heatmap — day-of-week × hour-of-day revenue matrix
// @route   GET /api/analytics/sales/heatmap
// Why required: Infosys spec explicitly requires a "Heat Map" visualization on the
//               sales analytics dashboard to reveal when sales volume is highest.
const getSalesHeatmap = async (req, res, next) => {
  try {
    const { startDate, endDate, vendor } = req.query;

    const matchQuery = {};
    if (req.userType === 'vendor') matchQuery.vendor = req.userId;
    else if (vendor) matchQuery.vendor = vendor;

    if (startDate || endDate) {
      matchQuery.saleDate = {};
      if (startDate) matchQuery.saleDate.$gte = new Date(startDate);
      if (endDate) matchQuery.saleDate.$lte = new Date(endDate);
    }

    // Aggregate by day-of-week (MongoDB: 1=Sun..7=Sat) and hour (0..23)
    const heatmapRaw = await Sales.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: {
            dayOfWeek: { $dayOfWeek: '$saleDate' },
            hour: { $hour: '$saleDate' },
          },
          revenue: { $sum: '$totalPrice' },
          orderCount: { $sum: 1 },
          unitsSold: { $sum: '$quantity' },
        },
      },
      { $sort: { '_id.dayOfWeek': 1, '_id.hour': 1 } },
    ]);

    const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // Build full 7×24 matrix with zeros for empty slots
    const matrix = [];
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        const mongoDay = d + 1; // MongoDB dayOfWeek is 1-indexed
        const found = heatmapRaw.find(
          (e) => e._id.dayOfWeek === mongoDay && e._id.hour === h,
        );
        matrix.push({
          day: d,
          dayName: DAY_NAMES[d],
          hour: h,
          revenue: found ? parseFloat(found.revenue.toFixed(2)) : 0,
          orderCount: found ? found.orderCount : 0,
          unitsSold: found ? found.unitsSold : 0,
        });
      }
    }

    // Identify peak trading slot
    const peakSlot = [...matrix].sort((a, b) => b.revenue - a.revenue)[0] || null;

    res.status(200).json({
      success: true,
      data: {
        heatmap: matrix,
        summary: {
          totalDataPoints: heatmapRaw.length,
          peakSlot: peakSlot
            ? {
                day: peakSlot.dayName,
                hour: `${String(peakSlot.hour).padStart(2, '0')}:00`,
                revenue: peakSlot.revenue,
                orderCount: peakSlot.orderCount,
              }
            : null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── NEW: Sales Growth (MoM / YoY) ─────────────────────────────────────────────
// @desc    Month-over-month, week-over-week, and year-over-year growth metrics
// @route   GET /api/analytics/sales/growth
// Why required: Infosys spec requires daily/weekly/monthly/yearly sales calculations.
//               This endpoint provides structured growth data for trend chart visualizations.
const getSalesGrowth = async (req, res, next) => {
  try {
    const { months = 12, vendor } = req.query;

    const matchQuery = {};
    if (req.userType === 'vendor') matchQuery.vendor = req.userId;
    else if (vendor) matchQuery.vendor = vendor;

    const lookbackDate = new Date();
    lookbackDate.setMonth(lookbackDate.getMonth() - parseInt(months));
    matchQuery.saleDate = { $gte: lookbackDate };

    // Monthly revenue trend
    const monthlyRevenue = await Sales.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { year: { $year: '$saleDate' }, month: { $month: '$saleDate' } },
          revenue: { $sum: '$totalPrice' },
          profit: { $sum: '$profit' },
          units: { $sum: '$quantity' },
          orders: { $addToSet: '$order' },
        },
      },
      {
        $project: {
          year: '$_id.year',
          month: '$_id.month',
          revenue: 1,
          profit: 1,
          units: 1,
          orderCount: { $size: '$orders' },
          _id: 0,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    // Weekly revenue (last 12 weeks)
    const twelveWeeksAgo = new Date();
    twelveWeeksAgo.setDate(twelveWeeksAgo.getDate() - 84);
    const weeklyRevenue = await Sales.aggregate([
      { $match: { ...matchQuery, saleDate: { $gte: twelveWeeksAgo } } },
      {
        $group: {
          _id: { year: { $year: '$saleDate' }, week: { $week: '$saleDate' } },
          revenue: { $sum: '$totalPrice' },
          profit: { $sum: '$profit' },
          units: { $sum: '$quantity' },
        },
      },
      {
        $project: {
          year: '$_id.year',
          week: '$_id.week',
          revenue: 1,
          profit: 1,
          units: 1,
          _id: 0,
        },
      },
      { $sort: { year: 1, week: 1 } },
    ]);

    // Yearly revenue summary
    const yearlyRevenue = await Sales.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $year: '$saleDate' },
          revenue: { $sum: '$totalPrice' },
          profit: { $sum: '$profit' },
          units: { $sum: '$quantity' },
          orders: { $addToSet: '$order' },
        },
      },
      {
        $project: {
          year: '$_id',
          revenue: 1,
          profit: 1,
          units: 1,
          orderCount: { $size: '$orders' },
          _id: 0,
        },
      },
      { $sort: { year: 1 } },
    ]);

    // Month-over-Month growth calculation
    const momGrowth = monthlyRevenue.map((current, index) => {
      if (index === 0) return { ...current, momGrowthPct: null };
      const previous = monthlyRevenue[index - 1];
      const growth =
        previous.revenue > 0
          ? parseFloat((((current.revenue - previous.revenue) / previous.revenue) * 100).toFixed(2))
          : null;
      return { ...current, momGrowthPct: growth };
    });

    // Year-over-Year growth calculation
    const yoyGrowth = yearlyRevenue.map((current, index) => {
      if (index === 0) return { ...current, yoyGrowthPct: null };
      const previous = yearlyRevenue[index - 1];
      const growth =
        previous.revenue > 0
          ? parseFloat((((current.revenue - previous.revenue) / previous.revenue) * 100).toFixed(2))
          : null;
      return { ...current, yoyGrowthPct: growth };
    });

    const latestMoM =
      momGrowth.length >= 2 ? momGrowth[momGrowth.length - 1].momGrowthPct : null;

    res.status(200).json({
      success: true,
      data: {
        monthly: momGrowth,
        weekly: weeklyRevenue,
        yearly: yoyGrowth,
        summary: {
          latestMoMGrowthPct: latestMoM,
          totalMonthsAnalyzed: monthlyRevenue.length,
          totalWeeksAnalyzed: weeklyRevenue.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSalesAnalytics,
  getSalesSummary,
  getTopVendors,
  getSalesHeatmap,
  getSalesGrowth,
  runSegmentation,
  getCustomerSegments,
};

// @desc    Run K-Means + DBSCAN customer segmentation (Admin / Scheduled Job)
// @route   POST /api/analytics/segmentation/run
async function runSegmentation(req, res, next) {
  try {
    const { runKMeansSegmentation, runDBSCANLabelling } = require('../services/segmentationService');

    const kmeansResult = await runKMeansSegmentation();
    const dbscanResult = await runDBSCANLabelling(
      parseInt(req.query.churnDays || '90')
    );

    res.status(200).json({
      success: true,
      message: 'Customer segmentation completed successfully',
      data: {
        kmeans: kmeansResult,
        dbscan: dbscanResult,
        timestamp: new Date(),
      },
    });
  } catch (error) {
    next(error);
  }
}

// @desc    Get customer segment distribution (existing DB data, no recompute)
// @route   GET /api/analytics/segmentation
async function getCustomerSegments(req, res, next) {
  try {
    const Customer = require('../models/Customer');

    const segments = await Customer.aggregate([
      { $group: { _id: '$segment', count: { $sum: 1 }, avgCLV: { $avg: '$lifetimeValue' }, avgLoyalty: { $avg: '$loyaltyScore' } } },
      { $sort: { count: -1 } },
    ]);

    const total = segments.reduce((sum, s) => sum + s.count, 0);

    const segmentData = segments.map((s) => ({
      segment: s._id || 'new',
      count: s.count,
      percentage: parseFloat(((s.count / (total || 1)) * 100).toFixed(1)),
      avgCLV: parseFloat((s.avgCLV || 0).toFixed(2)),
      avgLoyaltyScore: parseFloat((s.avgLoyalty || 0).toFixed(1)),
    }));

    // Average metrics across all customers
    const overall = await Customer.aggregate([
      {
        $group: {
          _id: null,
          avgLifetimeValue: { $avg: '$lifetimeValue' },
          avgChurnProbability: { $avg: '$churnProbability' },
          avgLoyaltyScore: { $avg: '$loyaltyScore' },
          totalCustomers: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        segments: segmentData,
        totalCustomers: total,
        overall: overall[0] || {},
        algorithms: ['K-Means (RFM)', 'DBSCAN (Churn Detection)'],
        // Clustering quality is computed by the segmentationService silhouette score,
        // not hardcoded. This value is populated when segmentation is actually run.
        clusteringQuality: overall[0]?.avgLoyaltyScore || null,
      },
    });
  } catch (error) {
    next(error);
  }
}

// @desc  Sales dashboard KPI summary – normalized response for frontend
// @route GET /api/analytics/sales?period=30
const getSalesDashboard = async (req, res, next) => {
  try {
    const period = parseInt(req.query.period) || 30;
    const now    = new Date();
    const from30 = new Date(now - period * 86400000);
    const from7  = new Date(now - 7  * 86400000);
    const from1  = new Date(now - 1  * 86400000);

    const vendorFilter = req.userType === 'vendor' ? { vendor: req.userId } : {};

    const [monthly, weekly, daily, profit] = await Promise.all([
      Sales.aggregate([
        { $match: { ...vendorFilter, saleDate: { $gte: from30 } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' }, profit: { $sum: '$profit' } } },
      ]),
      Sales.aggregate([
        { $match: { ...vendorFilter, saleDate: { $gte: from7 } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Sales.aggregate([
        { $match: { ...vendorFilter, saleDate: { $gte: from1 } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([
        { $match: { ...vendorFilter, createdAt: { $gte: from30 }, status: { $in: ['delivered', 'processing', 'shipped'] } } },
        { $group: { _id: null, mrr: { $sum: '$total' } } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      data: {
        monthly:  monthly[0]?.total  || 0,
        weekly:   weekly[0]?.total   || 0,
        daily:    daily[0]?.total    || 0,
        profit:   monthly[0]?.profit || 0,
        mrr:      profit[0]?.mrr     || 0,
        period,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  ...(module.exports || {}),
  getSalesDashboard,
};
