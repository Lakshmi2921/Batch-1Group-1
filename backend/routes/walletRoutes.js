const express = require('express');
const router = express.Router();
const { getWallet, topupWallet, getWalletTransactions } = require('../controllers/walletController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);
router.use(authorize('customer'));

// GET /api/wallet – Get wallet balance
router.get('/', getWallet);

// POST /api/wallet/topup – Top up wallet (requires Razorpay verification)
router.post('/topup', topupWallet);

// GET /api/wallet/transactions – Get transaction history
router.get('/transactions', getWalletTransactions);

module.exports = router;
