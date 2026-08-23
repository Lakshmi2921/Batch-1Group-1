const express = require('express');
const router = express.Router();
const {
  getVendors, searchVendors, getVendor, updateVendor,
  approveVendor, suspendVendor, reactivateVendor,
  getVendorAnalytics, deleteVendor, getVendorSettlements,
} = require('../controllers/vendorController');
const { protect } = require('../middleware/auth');
const { authorize, ownerOnly } = require('../middleware/rbac');

// ── Public Routes (no auth needed) ───────────────────────────────────────────
// GET /api/vendors/search?q=keyword&category=id&page=1&limit=20
router.get('/search', searchVendors);

// ── Protected Routes ──────────────────────────────────────────────────────────
router.use(protect);

router.get('/settlements', authorize('vendor', 'admin'), getVendorSettlements);
router.get('/', authorize('admin'), getVendors);
router.get('/:id', getVendor);
router.put('/:id', ownerOnly('id'), updateVendor);

router.put('/:id/approve', authorize('admin'), approveVendor);
router.put('/:id/suspend', authorize('admin'), suspendVendor);
router.put('/:id/reactivate', authorize('admin'), reactivateVendor);

router.get('/:id/analytics', ownerOnly('id'), getVendorAnalytics);
router.delete('/:id', authorize('admin'), deleteVendor);

module.exports = router;
