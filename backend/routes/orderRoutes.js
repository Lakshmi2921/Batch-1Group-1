const express = require('express');
const router = express.Router();
const {
  getOrders, getOrder, createOrder, updateOrderStatus, generateInvoice,
  createRazorpayOrder, processPayment, getLiveTracking, updateLiveTracking,
} = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { validate } = require('../middleware/validator');

router.use(protect);

router.get('/', getOrders);
router.get('/:id', getOrder);
router.post('/', authorize('customer'), validate('order'), createOrder);
router.put('/:id/status', authorize('vendor', 'admin'), updateOrderStatus);

// GET /api/orders/:id/invoice – Download PDF invoice
router.get('/:id/invoice', generateInvoice);

// POST /api/orders/:id/razorpay-order – Create Razorpay Order
router.post('/:id/razorpay-order', authorize('customer'), createRazorpayOrder);

// POST /api/orders/:id/pay – Process Payment (Stripe / Razorpay integration)
router.post('/:id/pay', authorize('customer'), processPayment);

// GET /api/orders/:id/tracking – Get Live GPS Delivery Tracking
router.get('/:id/tracking', getLiveTracking);

// PUT /api/orders/:id/tracking – Update Live GPS Location
router.put('/:id/tracking', authorize('vendor', 'admin'), updateLiveTracking);

module.exports = router;
