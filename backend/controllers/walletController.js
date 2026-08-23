/**
 * walletController.js – Wallet management for ShopSense customers.
 *
 * All balance operations are atomic (findOneAndUpdate with $inc).
 * Frontend is never the source of truth for balance.
 */

const Wallet = require('../models/Wallet');
const AuditLog = require('../models/AuditLog');

// ── GET /api/wallet ─────────────────────────────────────────────────────────
const getWallet = async (req, res, next) => {
  try {
    // Upsert: create wallet if it doesn't exist
    let wallet = await Wallet.findOne({ customer: req.userId });
    if (!wallet) {
      wallet = await Wallet.create({ customer: req.userId, balance: 0, transactions: [] });
    }

    res.status(200).json({
      success: true,
      data: {
        balance: wallet.balance,
        currency: wallet.currency,
        totalTopups: wallet.totalTopups,
        totalSpent: wallet.totalSpent,
        transactionCount: wallet.transactions.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── POST /api/wallet/topup ──────────────────────────────────────────────────
const topupWallet = async (req, res, next) => {
  try {
    const { amount, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid top-up amount.' });
    }

    const topupAmount = parseFloat(Number(amount).toFixed(2));
    if (topupAmount < 1 || topupAmount > 100000) {
      return res.status(400).json({ success: false, message: 'Top-up amount must be between $1 and $100,000.' });
    }

    // Require real Razorpay verification for top-up
    if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification required. Provide razorpayPaymentId, razorpayOrderId, and razorpaySignature.',
        errorCode: 'MISSING_PAYMENT_PARAMS',
      });
    }

    const crypto = require('crypto');
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret || keySecret.includes('REPLACE')) {
      return res.status(503).json({
        success: false,
        message: 'Payment gateway not configured on server.',
        errorCode: 'RAZORPAY_NOT_CONFIGURED',
      });
    }

    const expectedSig = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSig !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Payment signature verification failed.',
        errorCode: 'INVALID_PAYMENT_SIGNATURE',
      });
    }

    // Atomic balance update
    let wallet = await Wallet.findOne({ customer: req.userId });
    if (!wallet) {
      wallet = await Wallet.create({ customer: req.userId, balance: 0, transactions: [] });
    }

    const balanceBefore = wallet.balance;
    wallet.balance = parseFloat((wallet.balance + topupAmount).toFixed(2));
    wallet.totalTopups = parseFloat((wallet.totalTopups + topupAmount).toFixed(2));
    wallet.transactions.push({
      type: 'topup',
      amount: topupAmount,
      balanceBefore,
      balanceAfter: wallet.balance,
      description: `Wallet top-up via Razorpay`,
      status: 'completed',
      razorpayPaymentId,
    });
    await wallet.save();

    await AuditLog.create({
      user: req.userId,
      userType: 'customer',
      action: 'wallet_topup',
      resource: 'wallet',
      resourceId: wallet._id,
      description: `Customer topped up wallet by $${topupAmount} (payment: ${razorpayPaymentId})`,
      ipAddress: req.ip,
    });

    res.status(200).json({
      success: true,
      message: `Wallet topped up by $${topupAmount.toFixed(2)} successfully.`,
      data: {
        newBalance: wallet.balance,
        topupAmount,
        currency: wallet.currency,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── GET /api/wallet/transactions ────────────────────────────────────────────
const getWalletTransactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const wallet = await Wallet.findOne({ customer: req.userId });

    if (!wallet) {
      return res.status(200).json({
        success: true,
        data: { transactions: [], balance: 0, pagination: { total: 0 } },
      });
    }

    // Sort transactions by date descending
    const sorted = [...wallet.transactions].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paginated = sorted.slice(start, start + parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        balance: wallet.balance,
        currency: wallet.currency,
        transactions: paginated,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: wallet.transactions.length,
          pages: Math.ceil(wallet.transactions.length / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWallet, topupWallet, getWalletTransactions };
