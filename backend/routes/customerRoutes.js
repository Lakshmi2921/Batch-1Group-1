const express = require('express');
const router = express.Router();
const {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerOrders,
  getCustomerAnalytics,
  addToWishlist,
  removeFromWishlist,
} = require('../controllers/customerController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);
router.use(authorize('customer'));

// GET  /api/customers/profile         – My profile (name, email, segment, CLV etc)
router.get('/profile', getCustomerProfile);

// PUT  /api/customers/profile         – Update my profile fields
router.put('/profile', updateCustomerProfile);

// GET  /api/customers/orders          – My paginated order history
router.get('/orders', getCustomerOrders);

// GET  /api/customers/analytics       – My purchase analytics & browsing history
router.get('/analytics', getCustomerAnalytics);

// POST /api/customers/wishlist        – Add product to wishlist
router.post('/wishlist', addToWishlist);

// DELETE /api/customers/wishlist/:productId – Remove from wishlist
router.delete('/wishlist/:productId', removeFromWishlist);

module.exports = router;
