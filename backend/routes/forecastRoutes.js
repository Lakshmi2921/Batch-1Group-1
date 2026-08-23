const express = require('express');
const router = express.Router();
const { getForecasts, getProductForecast, triggerForecast } = require('../controllers/forecastController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

// GET /api/forecast – Get all stored forecasts (paginated)
router.get('/', authorize('vendor', 'admin'), getForecasts);

// GET /api/forecast/product/:productId – Real-time ML forecast for one product
router.get('/product/:productId', authorize('vendor', 'admin'), getProductForecast);

// POST /api/forecast/trigger – Run ML batch forecast for all products
router.post('/trigger', authorize('vendor', 'admin'), triggerForecast);

module.exports = router;
