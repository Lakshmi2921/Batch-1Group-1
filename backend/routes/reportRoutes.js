const express = require('express');
const router = express.Router();
const { exportCSVReport, exportPDFReport } = require('../controllers/reportController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');
const { heavyLimiter } = require('../middleware/rateLimiter');

router.use(protect);
router.use(authorize('vendor', 'admin'));
router.use(heavyLimiter);

router.get('/csv', exportCSVReport);
router.get('/pdf', exportPDFReport);

module.exports = router;
