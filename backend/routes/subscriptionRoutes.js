const express = require('express');
const router = express.Router();
const {
  subscribeToPlan,
  getMySubscriptions,
  getAllSubscriptions,
  updateSubscriptionStatus,
} = require('../controllers/subscriptionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, subscribeToPlan);
router.get('/my', protect, getMySubscriptions);
router.get('/', protect, authorize('admin'), getAllSubscriptions);
router.put('/:id/status', protect, updateSubscriptionStatus);

module.exports = router;
