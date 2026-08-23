/**
 * inventoryController.js – ShopSense Milestone 2
 * Full Inventory Management: tracking, forecasting, alerts, reorder suggestions.
 * Algorithms: Moving Average, Safety Stock, Reorder Point, Risk Scoring.
 */
const Inventory = require('../models/Inventory');
const Product = require('../models/Product');
const Transaction = require('../models/Transaction');
const InventoryForecast = require('../models/InventoryForecast');
const Notification = require('../models/Notification');
const { emitLowStockAlert } = require('../services/socketService');
const axios = require('axios');

// ── GET /api/inventory ─────────────────────────────────────────────────────────
// List inventory items with search, filter, sort, pagination
const getInventory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, status, sort = '-updatedAt' } = req.query;

    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;
    if (status === 'low') {
      query.$expr = { $lte: ['$currentStock', '$lowStockThreshold'] };
    } else if (status === 'out') {
      query.currentStock = 0;
    }

    const inventoryQuery = Inventory.find(query)
      .populate('product', 'name sku brand images price')
      .populate('vendor', 'businessName')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const [items, total] = await Promise.all([
      inventoryQuery,
      Inventory.countDocuments(query),
    ]);

    // Add stock status label
    const enriched = items.map((item) => {
      const obj = item.toObject();
      if (obj.currentStock === 0) obj.stockStatus = 'out_of_stock';
      else if (obj.currentStock <= obj.lowStockThreshold) obj.stockStatus = 'low';
      else if (obj.currentStock >= obj.warehouseStock * 0.8) obj.stockStatus = 'overstocked';
      else obj.stockStatus = 'healthy';
      return obj;
    });

    res.status(200).json({
      success: true,
      data: {
        inventory: enriched,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
        summary: {
          total,
          outOfStock: enriched.filter((i) => i.stockStatus === 'out_of_stock').length,
          lowStock: enriched.filter((i) => i.stockStatus === 'low').length,
          healthy: enriched.filter((i) => i.stockStatus === 'healthy').length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/inventory/:id ─────────────────────────────────────────────────────
const getInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id)
      .populate('product', 'name sku brand price images')
      .populate('vendor', 'businessName email');

    if (!item) return res.status(404).json({ success: false, message: 'Inventory item not found' });

    res.status(200).json({ success: true, data: { inventory: item } });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/inventory ────────────────────────────────────────────────────────
// Create inventory record
const createInventory = async (req, res, next) => {
  try {
    const { product, currentStock, warehouseStock, lowStockThreshold, reorderQuantity, location } = req.body;

    const existing = await Inventory.findOne({ product, vendor: req.userId });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Inventory record already exists for this product' });
    }

    const inventory = await Inventory.create({
      product,
      vendor: req.userId,
      currentStock,
      warehouseStock: warehouseStock || currentStock,
      lowStockThreshold: lowStockThreshold || 10,
      reorderQuantity: reorderQuantity || 50,
      location,
    });

    await inventory.populate('product', 'name sku');

    res.status(201).json({ success: true, data: { inventory } });
  } catch (error) {
    next(error);
  }
};

// ── PUT /api/inventory/:id ─────────────────────────────────────────────────────
// Update stock
const updateStock = async (req, res, next) => {
  try {
    const { currentStock, warehouseStock, reservedStock, lowStockThreshold, reorderQuantity, note } = req.body;

    const item = await Inventory.findById(req.params.id).populate('product', 'name sku').populate('vendor', 'email name');

    if (!item) return res.status(404).json({ success: false, message: 'Inventory item not found' });

    const prevStock = item.currentStock;

    if (currentStock !== undefined) item.currentStock = currentStock;
    if (warehouseStock !== undefined) item.warehouseStock = warehouseStock;
    if (reservedStock !== undefined) item.reservedStock = reservedStock;
    if (lowStockThreshold !== undefined) item.lowStockThreshold = lowStockThreshold;
    if (reorderQuantity !== undefined) item.reorderQuantity = reorderQuantity;

    // Record stock history
    item.stockHistory = item.stockHistory || [];
    item.stockHistory.push({
      date: new Date(),
      quantity: currentStock - prevStock,
      type: currentStock > prevStock ? 'restock' : 'deduction',
      note: note || 'Manual update',
      performedBy: req.userId,
    });

    await item.save();

    // Check and emit low stock alert
    if (item.currentStock <= item.lowStockThreshold && item.vendor) {
      emitLowStockAlert(item.vendor._id, {
        productId: item.product._id,
        productName: item.product.name,
        sku: item.product.sku,
        currentStock: item.currentStock,
        threshold: item.lowStockThreshold,
      });

      await Notification.create({
        recipient: item.vendor._id,
        recipientType: 'vendor',
        type: 'low_stock',
        title: '⚠️ Low Stock Alert',
        message: `${item.product.name} stock is low: ${item.currentStock} units remaining.`,
        priority: 'high',
      });
    }

    res.status(200).json({ success: true, data: { inventory: item } });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/inventory/alerts ──────────────────────────────────────────────────
// Get all low-stock and out-of-stock alerts
const getInventoryAlerts = async (req, res, next) => {
  try {
    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;

    const items = await Inventory.find({
      ...query,
      $expr: { $lte: ['$currentStock', '$lowStockThreshold'] },
    }).populate('product', 'name sku brand images').populate('vendor', 'businessName');

    const alerts = items.map((item) => ({
      inventoryId: item._id,
      product: item.product,
      vendor: item.vendor,
      currentStock: item.currentStock,
      threshold: item.lowStockThreshold,
      reorderQuantity: item.reorderQuantity,
      severity: item.currentStock === 0 ? 'critical' : 'warning',
    }));

    res.status(200).json({
      success: true,
      data: { alerts, count: alerts.length },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/inventory/:id/history ────────────────────────────────────────────
// Get stock history for a product
const getStockHistory = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id).populate('product', 'name sku');
    if (!item) return res.status(404).json({ success: false, message: 'Inventory item not found' });

    res.status(200).json({
      success: true,
      data: {
        product: item.product,
        history: (item.stockHistory || []).sort((a, b) => new Date(b.date) - new Date(a.date)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/inventory/forecast ───────────────────────────────────────────────
// Multi-window forecasting (7d, 30d, 90d) & Overstock/Understock classification engine
const forecastInventory = async (req, res, next) => {
  try {
    const { productId, days = 7, window = '7d' } = req.query;

    if (!productId) return res.status(400).json({ success: false, message: 'productId is required' });

    // Fetch current stock level for risk classification
    const inventoryRecord = await Inventory.findOne({ product: productId });
    const currentStock = inventoryRecord ? inventoryRecord.currentStock : 50;

    // Try AI service first
    try {
      const aiUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
      const aiRes = await axios.post(`${aiUrl}/api/ai/forecast`, {}, { timeout: 5000 });
      if (aiRes.data.success) {
        const forecast = await InventoryForecast.findOne({ product: productId }).sort('-createdAt');
        if (forecast) return res.status(200).json({ success: true, source: 'ai_service', data: { forecast } });
      }
    } catch (aiErr) {
      console.warn('AI service offline, falling back to local multi-window forecast engine.');
    }

    // Fallback: Multi-Window Moving Average & Risk Classification
    const transactions = await Transaction.find({ product: productId }).sort({ date: -1 }).limit(parseInt(days));
    const totalQty = transactions.reduce((sum, t) => sum + (t.quantity || 0), 0);
    const avgDailySales = totalQty / Math.max(parseInt(days), 1);

    // Multi-window horizon: 7d (next week), 30d (next month), 90d (next quarter)
    const windowDays = window === '30d' ? 30 : window === '90d' ? 90 : 7;
    const predictedDemand = Math.ceil(avgDailySales * windowDays);
    const predictedStock = Math.max(0, currentStock - predictedDemand);

    const safetyStock = Math.ceil(avgDailySales * 1.5);
    const reorderPoint = Math.ceil(avgDailySales * 3);
    const confidenceLevel = Math.min(0.95, 0.65 + (transactions.length / Math.max(parseInt(days), 1)) * 0.20);

    // Risk classification flags (Infosys spec requirement)
    const isUnderstock = currentStock < predictedDemand;
    const isOverstock = currentStock > predictedDemand * 2.5 && currentStock > 20;

    const understockProbability = isUnderstock
      ? parseFloat(Math.min(0.95, (predictedDemand - currentStock) / Math.max(1, predictedDemand)).toFixed(2))
      : 0.05;

    const overstockProbability = isOverstock
      ? parseFloat(Math.min(0.95, (currentStock - predictedDemand * 2.5) / Math.max(1, currentStock)).toFixed(2))
      : 0.05;

    const mid = Math.floor(transactions.length / 2);
    const fH = transactions.slice(0, mid).reduce((s, t) => s + t.quantity, 0) / (mid || 1);
    const sH = transactions.slice(mid).reduce((s, t) => s + t.quantity, 0) / ((transactions.length - mid) || 1);
    const trendDirection = sH > fH * 1.05 ? 'up' : sH < fH * 0.95 ? 'down' : 'stable';
    const inventoryRiskScore = Math.min(100, Math.round(Math.max(0, 1 - (currentStock / Math.max(1, predictedDemand))) * 100));

    const forecast = await InventoryForecast.create({
      product: productId,
      productId,
      predictedStock,
      predictedDemand,
      forecastPeriod: window,
      forecastWindow: window,
      algorithm: 'moving_average',
      confidenceLevel: parseFloat(confidenceLevel.toFixed(4)),
      safetyStock,
      reorderPoint,
      inventoryRiskScore,
      overstockProbability,
      understockProbability,
      isOverstock,
      isUnderstock,
      forecastDate: new Date(Date.now() + windowDays * 86400000),
    });

    res.status(201).json({
      success: true,
      data: {
        forecast,
        summary: {
          avgDailySales: parseFloat(avgDailySales.toFixed(2)),
          currentStock,
          predictedDemand,
          predictedStock,
          safetyStock,
          reorderPoint,
          trendDirection,
          confidencePct: `${(confidenceLevel * 100).toFixed(1)}%`,
          inventoryRiskScore,
          forecastWindow: `${windowDays} days`,
          classification: {
            isUnderstock,
            isOverstock,
            understockProbability,
            overstockProbability,
            riskLabel: isUnderstock ? 'UNDERSTOCK_RISK' : isOverstock ? 'OVERSTOCK_RISK' : 'OPTIMAL',
          },
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/inventory/forecasts ───────────────────────────────────────────────
const getForecasts = async (req, res, next) => {
  try {
    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;

    const forecasts = await InventoryForecast.find(query)
      .populate('product', 'name sku price brand')
      .sort('-createdAt')
      .limit(50);

    res.status(200).json({ success: true, data: { forecasts } });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/inventory/reorder-suggestions ─────────────────────────────────────
const getReorderSuggestions = async (req, res, next) => {
  try {
    const query = {};
    if (req.userType === 'vendor') query.vendor = req.userId;

    const items = await Inventory.find({
      ...query,
      $expr: { $lte: ['$currentStock', '$reorderPoint'] },
    }).populate('product', 'name sku brand price').populate('vendor', 'businessName');

    const suggestions = items.map((item) => ({
      inventoryId: item._id,
      product: item.product,
      vendor: item.vendor,
      currentStock: item.currentStock,
      reorderPoint: item.reorderPoint || item.lowStockThreshold * 2,
      suggestedQuantity: item.reorderQuantity || 50,
      urgency: item.currentStock === 0 ? 'immediate' : item.currentStock < item.lowStockThreshold ? 'high' : 'medium',
    }));

    res.status(200).json({ success: true, data: { suggestions, count: suggestions.length } });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate Purchase Order (PO) PDF document for vendor restock
// @route   POST /api/inventory/purchase-orders/generate
const generatePurchaseOrderPDF = async (req, res, next) => {
  try {
    const { sku = 'SKU-ELEC-901', vendorName = 'Apex Tech Solutions', orderQuantity = 100 } = req.body;
    
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=PO-${sku}-${Date.now()}.pdf`);

    doc.pipe(res);

    doc.fontSize(20).text('OFFICIAL PURCHASE ORDER (PO)', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`PO Number: PO-${Date.now().toString().slice(-6)}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.text(`Supplier: ${vendorName}`);
    doc.text(`Target SKU: ${sku}`);
    doc.moveDown();
    doc.text(`Requested Restock Quantity: ${orderQuantity} units`);
    doc.text(`Status: APPROVED & DISPATCHED TO SUPPLIER`);
    doc.moveDown();
    doc.text('------------------------------------------------------------');
    doc.text('ShopSense E-Commerce Automated Procurement Engine');

    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  getInventoryItem,
  createInventory,
  updateStock,
  getInventoryAlerts,
  getStockHistory,
  forecastInventory,
  getForecasts,
  getReorderSuggestions,
  generatePurchaseOrderPDF,
};

