const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/logger');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  customerName: user.customerName,
  phoneNumber: user.phoneNumber,
  email: user.email,
  address: user.address,
  role: user.role,
  createdAt: user.createdAt,
});

// @desc    Register a new customer
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { customerName, phoneNumber, email, password, address } = req.body;

    if (!customerName || !phoneNumber || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, phone number, email, and password',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    const existing = await Customer.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { phoneNumber: phoneNumber.trim() }],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email or phone number already exists',
      });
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

    await Notification.create({
      customerId: customer._id,
      title: 'Welcome to TelecomPro',
      message: `Hello ${customer.customerName}, your TelecomPro account is ready. Explore our 5G plans to get started!`,
      type: 'info',
    });

    await logActivity({
      actor: customer,
      action: 'CUSTOMER_REGISTERED',
      module: 'Auth',
      details: `New customer registered: ${customer.email}`,
    });

    const token = generateToken(customer._id, customer.role);

    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(customer),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login customer or admin
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password, expectedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password',
      });
    }

    const user = await Customer.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (expectedRole && user.role !== expectedRole) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Please use the ${user.role === 'admin' ? 'Admin' : 'Customer'} login portal.`,
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    await logActivity({
      actor: user,
      action: 'USER_LOGIN',
      module: 'Auth',
      details: `${user.role} logged in: ${user.email}`,
    });

    const token = generateToken(user._id, user.role);

    res.json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    await logActivity({
      actor: req.user,
      action: 'USER_LOGOUT',
      module: 'Auth',
      details: `${req.user.email} logged out`,
    });

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current authenticated user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
};
