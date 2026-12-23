const express = require('express');
const router = express.Router();
const {
  generateBill,
  getMyBills,
  getAllBills,
  getBillById,
  updateBillStatus,
} = require('../controllers/billController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin'), generateBill);
router.get('/my', protect, getMyBills);
router.get('/', protect, authorize('admin'), getAllBills);
router.get('/:id', protect, getBillById);
router.put('/:id/status', protect, authorize('admin'), updateBillStatus);

module.exports = router;
