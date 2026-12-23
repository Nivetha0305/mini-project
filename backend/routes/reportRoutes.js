const express = require('express');
const router = express.Router();
const { getDashboardStats, getActivityLogs } = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/overview', protect, authorize('admin'), getDashboardStats);
router.get('/logs', protect, authorize('admin'), getActivityLogs);

module.exports = router;
