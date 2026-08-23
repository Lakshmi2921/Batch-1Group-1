const express = require('express');
const router = express.Router();
const {
  getProductReviews, submitReview, markReviewHelpful, deleteReview,
} = require('../controllers/reviewController');
const { protect, optionalAuth } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// GET /api/reviews/product/:productId – Public: get product reviews (no auth)
router.get('/product/:productId', getProductReviews);

// POST /api/reviews/product/:productId – Customer: submit a review
router.post('/product/:productId', protect, authorize('customer'), submitReview);

// PUT /api/reviews/:id/helpful – Anyone can mark helpful (optional auth)
router.put('/:id/helpful', optionalAuth, markReviewHelpful);

// DELETE /api/reviews/:id – Customer (own review) or Admin
router.delete('/:id', protect, deleteReview);

module.exports = router;
