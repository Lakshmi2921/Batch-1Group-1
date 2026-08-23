/**
 * forecastService.js – Real ML Inventory Forecasting Engine
 *
 * Implements three algorithms using pure JavaScript (no Python required):
 *   1. Moving Average (7-day weighted)
 *   2. Linear Regression on historical sales
 *   3. Seasonal Decomposition (Prophet-style day-of-week seasonality)
 *
 * Output: forecastedDemand, safetyStock, reorderPoint, riskScore, confidence
 */

const Sales = require('../models/Sales');
const Inventory = require('../models/Inventory');

// ── Math Helpers ───────────────────────────────────────────────────────────────

/** Weighted Moving Average – more weight on recent data */
function weightedMovingAverage(values, windowSize = 7) {
  if (values.length === 0) return 0;
  const window = values.slice(-windowSize);
  const n = window.length;
  const totalWeight = (n * (n + 1)) / 2;
  const wma = window.reduce((sum, val, i) => sum + val * (i + 1), 0) / totalWeight;
  return Math.max(0, wma);
}

/** Simple Linear Regression → returns { slope, intercept, r2 } */
function linearRegression(xVals, yVals) {
  const n = xVals.length;
  if (n < 2) return { slope: 0, intercept: yVals[0] || 0, r2: 0 };

  const sumX = xVals.reduce((a, b) => a + b, 0);
  const sumY = yVals.reduce((a, b) => a + b, 0);
  const sumXY = xVals.reduce((s, x, i) => s + x * yVals[i], 0);
  const sumX2 = xVals.reduce((s, x) => s + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX || 1);
  const intercept = (sumY - slope * sumX) / n;

  // R²
  const meanY = sumY / n;
  const ssTotal = yVals.reduce((s, y) => s + (y - meanY) ** 2, 0);
  const ssRes = yVals.reduce((s, y, i) => s + (y - (slope * xVals[i] + intercept)) ** 2, 0);
  const r2 = ssTotal === 0 ? 1 : 1 - ssRes / ssTotal;

  return { slope, intercept, r2: Math.max(0, parseFloat(r2.toFixed(4))) };
}

/** Day-of-week seasonal factors computed from historical data */
function computeSeasonalFactors(dailySales) {
  const dowBuckets = Array(7).fill(null).map(() => []);
  dailySales.forEach(({ date, units }) => {
    const dow = new Date(date).getDay(); // 0=Sun
    dowBuckets[dow].push(units);
  });

  const globalMean = dailySales.reduce((s, d) => s + d.units, 0) / (dailySales.length || 1);

  return dowBuckets.map((bucket) => {
    if (bucket.length === 0) return 1.0;
    const avg = bucket.reduce((a, b) => a + b, 0) / bucket.length;
    return globalMean > 0 ? avg / globalMean : 1.0;
  });
}

// ── Main Forecast Function ─────────────────────────────────────────────────────

/**
 * forecastInventory – Runs three ML algorithms and returns ensemble forecast.
 *
 * @param {string} productId – MongoDB ObjectId of product
 * @param {number} forecastDays – Number of days to forecast (7, 30, or 90)
 * @returns {object} forecast result object
 */
async function forecastInventory(productId, forecastDays = 30) {
  const mongoose = require('mongoose');

  // Fetch historical sales for this product (last 90 days)
  const ninetyDaysAgo = new Date(Date.now() - 90 * 86400000);
  const salesHistory = await Sales.aggregate([
    {
      $match: {
        product: mongoose.Types.ObjectId.isValid(productId)
          ? new mongoose.Types.ObjectId(productId)
          : null,
        saleDate: { $gte: ninetyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$saleDate' } },
        units: { $sum: '$quantity' },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const dailySales = salesHistory.map((s, i) => ({ date: s._id, units: s.units, idx: i }));
  const unitValues = dailySales.map((d) => d.units);

  // Current inventory
  const inventory = await Inventory.findOne({ product: productId }).lean();
  const currentStock = inventory?.currentStock ?? 100;
  const leadTimeDays = inventory?.leadTime ?? 7;

  // ── Algorithm 1: Weighted Moving Average ──────────────────────────────────
  const wmaDaily = weightedMovingAverage(unitValues, 7);
  const wmaForecast = Math.ceil(wmaDaily * forecastDays);

  // ── Algorithm 2: Linear Regression ───────────────────────────────────────
  const xVals = dailySales.map((_, i) => i);
  const { slope, intercept, r2 } = linearRegression(xVals, unitValues);
  const lrForecast = Math.ceil(Math.max(0,
    Array.from({ length: forecastDays }, (_, i) =>
      Math.max(0, slope * (xVals.length + i) + intercept)
    ).reduce((a, b) => a + b, 0)
  ));

  // ── Algorithm 3: Seasonal Decomposition ───────────────────────────────────
  const seasonalFactors = computeSeasonalFactors(dailySales);
  const today = new Date();
  const seasonalForecast = Math.ceil(
    Array.from({ length: forecastDays }, (_, i) => {
      const futureDate = new Date(today.getTime() + i * 86400000);
      const dow = futureDate.getDay();
      return wmaDaily * seasonalFactors[dow];
    }).reduce((a, b) => a + b, 0)
  );

  // ── Ensemble: weighted average of 3 models ────────────────────────────────
  const ensembleForecast = Math.ceil(
    0.35 * wmaForecast + 0.35 * lrForecast + 0.30 * seasonalForecast
  );

  // ── Safety Stock (demand variability × z-score for 95% service level) ─────
  const meanDemand = unitValues.reduce((a, b) => a + b, 0) / (unitValues.length || 1);
  const stdDev = Math.sqrt(
    unitValues.reduce((s, v) => s + (v - meanDemand) ** 2, 0) / (unitValues.length || 1)
  );
  const safetyStock = Math.ceil(1.65 * stdDev * Math.sqrt(leadTimeDays));

  // ── Reorder Point = safety stock + demand during lead time ────────────────
  const reorderPoint = Math.ceil(safetyStock + meanDemand * leadTimeDays);

  // ── Risk Score: 0–1, based on stock vs forecast ───────────────────────────
  const dailyForecast = ensembleForecast / forecastDays;
  const stockDays = dailyForecast > 0 ? currentStock / dailyForecast : 999;
  const isUnderstock = currentStock < reorderPoint;
  const isOverstock = currentStock > ensembleForecast * 1.5;

  let riskScore = 0;
  if (isUnderstock) riskScore = Math.min(1, reorderPoint / (currentStock || 1) * 0.6);
  else if (isOverstock) riskScore = Math.min(0.5, (currentStock - ensembleForecast) / (ensembleForecast || 1) * 0.3);

  // ── Confidence ────────────────────────────────────────────────────────────
  const confidence = Math.min(0.98, Math.max(0.50,
    0.50 + r2 * 0.3 + (Math.min(dailySales.length, 60) / 60) * 0.2
  ));

  // ── Generate future daily forecast curve ──────────────────────────────────
  const forecastCurve = Array.from({ length: Math.min(forecastDays, 30) }, (_, i) => {
    const futureDate = new Date(today.getTime() + i * 86400000);
    const dow = futureDate.getDay();
    const predicted = Math.max(0, Math.round(wmaDaily * seasonalFactors[dow]));
    return {
      date: futureDate.toISOString().slice(0, 10),
      predictedDemand: predicted,
    };
  });

  return {
    productId,
    forecastPeriodDays: forecastDays,
    forecastedDemand: ensembleForecast,
    dailyForecast: parseFloat(dailyForecast.toFixed(2)),
    safetyStock,
    reorderPoint,
    currentStock,
    stockCoverDays: parseFloat(Math.min(stockDays, 999).toFixed(1)),
    isUnderstock,
    isOverstock,
    riskScore: parseFloat(riskScore.toFixed(3)),
    confidence: parseFloat(confidence.toFixed(3)),
    models: {
      weightedMovingAverage: { forecast: wmaForecast, weight: 0.35 },
      linearRegression: { forecast: lrForecast, slope: parseFloat(slope.toFixed(4)), r2, weight: 0.35 },
      seasonalDecomposition: { forecast: seasonalForecast, weight: 0.30 },
      ensemble: ensembleForecast,
    },
    historicalDaysAvailable: dailySales.length,
    forecastCurve,
  };
}

/**
 * batchForecast – Run forecasting for all active products.
 */
async function batchForecast(forecastDays = 30) {
  const Product = require('../models/Product');
  const InventoryForecast = require('../models/InventoryForecast');

  const products = await Product.find({ status: 'active' }).select('_id name vendor').lean();
  const results = [];

  for (const product of products) {
    try {
      const forecast = await forecastInventory(product._id.toString(), forecastDays);

      // Upsert into InventoryForecast collection
      await InventoryForecast.findOneAndUpdate(
        { product: product._id, forecastPeriod: forecastDays },
        {
          $set: {
            vendor: product.vendor,
            forecastedDemand: forecast.forecastedDemand,
            safetyStock: forecast.safetyStock,
            reorderPoint: forecast.reorderPoint,
            currentStock: forecast.currentStock,
            confidenceScore: forecast.confidence,
            inventoryRiskScore: forecast.riskScore,
            isUnderstock: forecast.isUnderstock,
            isOverstock: forecast.isOverstock,
            forecastCurve: forecast.forecastCurve,
            forecastDate: new Date(),
          },
        },
        { upsert: true, new: true }
      );

      results.push({ productId: product._id, status: 'success', ...forecast });
    } catch (err) {
      results.push({ productId: product._id, status: 'error', error: err.message });
    }
  }

  return results;
}

module.exports = { forecastInventory, batchForecast };
