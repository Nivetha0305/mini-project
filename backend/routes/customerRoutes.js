const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getAllCustomers,
  createCustomer,
  getCustomerById,
  updateCustomerByAdmin,
  deleteCustomer,
} = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

router.get('/', protect, authorize('admin'), getAllCustomers);
router.post('/', protect, authorize('admin'), createCustomer);
router.get('/:id', protect, authorize('admin'), getCustomerById);
router.put('/:id', protect, authorize('admin'), updateCustomerByAdmin);
router.delete('/:id', protect, authorize('admin'), deleteCustomer);

module.exports = router;
