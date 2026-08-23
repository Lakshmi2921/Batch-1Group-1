const express = require('express');
const router  = express.Router();
const {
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
} = require('../controllers/inventoryController');
const { protect }   = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

// ── Standard inventory CRUD ──────────────────────────────────────────────────
router.get('/',                    authorize('vendor', 'admin'), getInventory);
router.post('/',                   authorize('vendor', 'admin'), createInventory);
router.get('/alerts',              authorize('vendor', 'admin'), getInventoryAlerts);
router.get('/suggestions',         authorize('vendor', 'admin'), getReorderSuggestions);
router.get('/forecasts',           authorize('vendor', 'admin'), getForecasts);
router.post('/purchase-orders/generate', authorize('vendor', 'admin'), generatePurchaseOrderPDF);
router.get('/:id',                 authorize('vendor', 'admin'), getInventoryItem);
router.put('/:id',                 authorize('vendor', 'admin'), updateStock);
router.get('/:id/history',         authorize('vendor', 'admin'), getStockHistory);

// ── Milestone 2 – AI Inventory Forecasting ────────────────────────────────────
router.post('/forecast',           authorize('vendor', 'admin'), forecastInventory);

module.exports = router;

