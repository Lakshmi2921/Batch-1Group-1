const express = require('express');
const router = express.Router();
const {
  getAdmins,
  updateAdminPermissions,
  getAuditLogs,
  getPlatformStats,
  getAdminNotifications,
  markAllNotificationsRead,
  getFraudAlerts,
  mitigateFraudAlert,
  getPromotions,
  createPromotion,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const { getPlatformSettlementSummary } = require('../controllers/vendorController');

router.use(protect);
router.use(authorize('admin'));

router.get('/users', getAdmins);
router.put('/users/:id', updateAdminPermissions);
router.get('/audit-logs', getAuditLogs);
router.get('/platform-stats', getPlatformStats);
router.get('/settlements', getPlatformSettlementSummary);
router.get('/notifications', getAdminNotifications);
router.put('/notifications/read-all', markAllNotificationsRead);
router.get('/fraud-alerts', getFraudAlerts);
router.post('/fraud-alerts/:id/mitigate', mitigateFraudAlert);
router.get('/promotions', getPromotions);
router.post('/promotions', createPromotion);

module.exports = router;

