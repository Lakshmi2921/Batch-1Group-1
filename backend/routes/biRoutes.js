const express = require('express');
const router = express.Router();
const { getBISummary, getVendorBenchmarks, handleBIQuery, getMLModelStatus } = require('../controllers/biController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// All BI routes require authentication
router.use(protect);

// GET /api/bi/summary – Real KPI summary from database
router.get('/summary', authorize('admin', 'vendor'), getBISummary);

// GET /api/bi/vendor-benchmarks – Real vendor ranking from sales data
router.get('/vendor-benchmarks', authorize('admin'), getVendorBenchmarks);

// POST /api/bi/query – Analytics NL query (deterministic or LLM-augmented)
router.post('/query', authorize('admin', 'vendor'), handleBIQuery);

// GET /api/bi/ml-models – Real ML model status from database
router.get('/ml-models', authorize('admin'), getMLModelStatus);

module.exports = router;
