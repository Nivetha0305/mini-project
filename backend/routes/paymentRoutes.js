const express = require('express');
const router = express.Router();
const {
  processPayment,
  getMyPayments,
  getAllPayments,
  getReceipt,
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, processPayment);
router.get('/my', protect, getMyPayments);
router.get('/', protect, authorize('admin'), getAllPayments);
router.get('/:id/receipt', protect, getReceipt);

module.exports = router;
