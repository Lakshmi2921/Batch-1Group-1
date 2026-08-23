const express = require('express');
const router = express.Router();
const {
  getRecommendations,
  recommendProducts,
  getFrequentlyBoughtTogether,
  getRecentlyViewed,
  triggerRecommendations,
} = require('../controllers/recommendationController');
const { protect, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// GET /api/recommendations – Personalized / trending (optional auth)
router.get('/', optionalAuth, getRecommendations);

// GET /api/recommendations/products?customerId=xxx – Milestone 2 hybrid engine
router.get('/products', optionalAuth, recommendProducts);

// GET /api/recommendations/frequently-bought-together/:productId – Infosys requirement
router.get('/frequently-bought-together/:productId', optionalAuth, getFrequentlyBoughtTogether);

// GET /api/recommendations/recently-viewed – Infosys requirement
router.get('/recently-viewed', optionalAuth, getRecentlyViewed);

// POST /api/recommendations/trigger – Sync AI recommendations engine
router.post('/trigger', protect, authorize('admin'), triggerRecommendations);

module.exports = router;
