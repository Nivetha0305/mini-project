const express = require('express');
const router = express.Router();
const {
  submitComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaintStatus,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, submitComplaint);
router.get('/my', protect, getMyComplaints);
router.get('/', protect, authorize('admin'), getAllComplaints);
router.put('/:id', protect, authorize('admin'), updateComplaintStatus);

module.exports = router;
