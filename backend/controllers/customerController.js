const bcrypt = require('bcryptjs');
const Customer = require('../models/Customer');
const Subscription = require('../models/Subscription');
const Bill = require('../models/Bill');
const { logActivity } = require('../utils/logger');

// @desc    Get logged-in customer profile
// @route   GET /api/customers/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.user._id).select('-passwordHash');
    res.json({ success: true, customer });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in customer profile
// @route   PUT /api/customers/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { customerName, phoneNumber, address, password } = req.body;
    const customer = await Customer.findById(req.user._id).select('+passwordHash');

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (customerName) customer.customerName = customerName.trim();
    if (phoneNumber) customer.phoneNumber = phoneNumber.trim();
    if (address !== undefined) customer.address = address.trim();
    if (password && password.length >= 6) {
      customer.passwordHash = await bcrypt.hash(password, 10);
    }

    await customer.save();

    await logActivity({
      actor: customer,
      action: 'PROFILE_UPDATED',
      module: 'Customers',
      details: `Updated profile for ${customer.email}`,
    });

    const updated = await Customer.findById(customer._id).select('-passwordHash');
    res.json({ success: true, customer: updated, message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all customers (Admin only)
// @route   GET /api/customers
// @access  Private/Admin
exports.getAllCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const query = { role: 'customer' };

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ customerName: regex }, { email: regex }, { phoneNumber: regex }];
    }

    const customers = await Customer.find(query).select('-passwordHash').sort({ createdAt: -1 });
    const subscriptions = await Subscription.find({ status: 'Active' }).populate('planId', 'planName planType');

    const activeSubMap = {};
    subscriptions.forEach((sub) => {
      activeSubMap[sub.customerId.toString()] = sub;
    });

    const enriched = customers.map((c) => ({
      ...c.toObject(),
      activeSubscription: activeSubMap[c._id.toString()] || null,
    }));

    res.json({ success: true, customers: enriched });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a customer (Admin only)
// @route   POST /api/customers
// @access  Private/Admin
exports.createCustomer = async (req, res, next) => {
  try {
    const { customerName, phoneNumber, email, password, address } = req.body;
    if (!customerName || !phoneNumber || !email || !password) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({
      customerName: customerName.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      address: address ? address.trim() : '',
      role: 'customer',
    });

    await logActivity({
      actor: req.user,
      action: 'CUSTOMER_CREATED_BY_ADMIN',
      module: 'Customers',
      details: `Admin created customer ${customer.email}`,
    });

    const safeCustomer = await Customer.findById(customer._id).select('-passwordHash');
    res.status(201).json({ success: true, customer: safeCustomer });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single customer details (Admin only)
// @route   GET /api/customers/:id
// @access  Private/Admin
exports.getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).select('-passwordHash');
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const [subscriptions, bills] = await Promise.all([
      Subscription.find({ customerId: customer._id }).populate('planId').sort({ startDate: -1 }),
      Bill.find({ customerId: customer._id }).sort({ billDate: -1 }),
    ]);

    res.json({ success: true, customer, subscriptions, bills });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer by Admin
// @route   PUT /api/customers/:id
// @access  Private/Admin
exports.updateCustomerByAdmin = async (req, res, next) => {
  try {
    const { customerName, phoneNumber, email, address } = req.body;
    const customer = await Customer.findById(req.params.id).select('-passwordHash');
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (customerName) customer.customerName = customerName.trim();
    if (phoneNumber) customer.phoneNumber = phoneNumber.trim();
    if (email) customer.email = email.toLowerCase().trim();
    if (address !== undefined) customer.address = address.trim();

    await customer.save();

    await logActivity({
      actor: req.user,
      action: 'CUSTOMER_UPDATED_BY_ADMIN',
      module: 'Customers',
      details: `Updated customer ${customer.email}`,
    });

    res.json({ success: true, customer });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete customer (Admin only)
// @route   DELETE /api/customers/:id
// @access  Private/Admin
exports.deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    if (customer.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete admin account' });
    }

    await Customer.findByIdAndDelete(req.params.id);

    await logActivity({
      actor: req.user,
      action: 'CUSTOMER_DELETED',
      module: 'Customers',
      details: `Deleted customer ${customer.email}`,
    });

    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
};
