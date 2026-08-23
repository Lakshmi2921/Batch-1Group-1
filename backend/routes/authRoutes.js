const express = require('express');
const router = express.Router();
const {
  registerVendor, registerCustomer,
  loginVendor, loginCustomer, loginAdmin, unifiedLogin,
  verifyEmail, forgotPassword, resetPassword,
  getMe, updatePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validator');
const { authLimiter } = require('../middleware/rateLimiter');

router.post('/login', authLimiter, validate('login'), unifiedLogin);
router.post('/vendor/register', validate('register'), registerVendor);
router.post('/customer/register', validate('register'), registerCustomer);

router.post('/vendor/login', authLimiter, validate('login'), loginVendor);
router.post('/customer/login', authLimiter, validate('login'), loginCustomer);
router.post('/admin/login', authLimiter, validate('login'), loginAdmin);

router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);

router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

module.exports = router;
