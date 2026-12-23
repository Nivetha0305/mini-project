const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/logger');

// @desc    Process simulated bill payment
// @route   POST /api/payments
// @access  Private
exports.processPayment = async (req, res, next) => {
  try {
    const { billId, paymentMethod } = req.body;

    if (!billId || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Bill ID and payment method are required' });
    }

    const validMethods = ['UPI', 'Debit Card', 'Credit Card', 'Net Banking'];
    if (!validMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    const bill = await Bill.findById(billId);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    if (req.user.role !== 'admin' && bill.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cannot pay another customer\'s bill' });
    }

    if (bill.paymentStatus === 'Paid') {
      return res.status(400).json({ success: false, message: 'This bill is already paid' });
    }

    const transactionId = `TXN-TP-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 89)}`;

    const payment = await Payment.create({
      billId: bill._id,
      customerId: bill.customerId,
      paymentDate: new Date(),
      amountPaid: bill.amount,
      paymentMethod,
      transactionId,
      paymentStatus: 'Success',
    });

    bill.paymentStatus = 'Paid';
    await bill.save();

    await Notification.create({
      customerId: bill.customerId,
      title: 'Payment Successful',
      message: `Payment of ₹${bill.amount} via ${paymentMethod} succeeded (Txn ID: ${transactionId}).`,
      type: 'payment',
    });

    await logActivity({
      actor: req.user,
      action: 'PAYMENT_PROCESSED',
      module: 'Payments',
      details: `Paid ₹${bill.amount} for bill ${bill.billNumber || bill._id} via ${paymentMethod} (${transactionId})`,
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate('billId')
      .populate('customerId', 'customerName email phoneNumber address');

    res.status(201).json({
      success: true,
      payment: populatedPayment,
      message: 'Payment processed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in customer's payment history
// @route   GET /api/payments/my
// @access  Private
exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ customerId: req.user._id })
      .populate('billId', 'billNumber billDate dueDate amount')
      .sort({ paymentDate: -1 });

    res.json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payment transactions (Admin only)
// @route   GET /api/payments
// @access  Private/Admin
exports.getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('customerId', 'customerName email phoneNumber')
      .populate('billId', 'billNumber billDate amount')
      .sort({ paymentDate: -1 });

    res.json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment receipt data
// @route   GET /api/payments/:id/receipt
// @access  Private
exports.getReceipt = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('customerId', 'customerName email phoneNumber address')
      .populate({
        path: 'billId',
        populate: {
          path: 'subscriptionId',
          populate: { path: 'planId', select: 'planName planType' },
        },
      });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment record not found' });
    }

    if (req.user.role !== 'admin' && payment.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: Access denied' });
    }

    res.json({ success: true, receipt: payment });
  } catch (error) {
    next(error);
  }
};
