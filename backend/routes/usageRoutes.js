const express = require('express');
const router = express.Router();
const { getMyUsage, getAllUsage, addUsage } = require('../controllers/usageController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my', protect, getMyUsage);
router.get('/', protect, authorize('admin'), getAllUsage);
router.post('/', protect, authorize('admin'), addUsage);

module.exports = router;
