const Bill = require('../models/Bill');
const Subscription = require('../models/Subscription');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/logger');

// @desc    Generate a monthly bill (Admin only)
// @route   POST /api/bills
// @access  Private/Admin
exports.generateBill = async (req, res, next) => {
  try {
    const { customerId, subscriptionId, planAmount, additionalCharges = 0, dueDate } = req.body;

    const sub = await Subscription.findById(subscriptionId).populate('planId');
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    const targetCustomerId = customerId || sub.customerId;
    const baseAmount = planAmount !== undefined ? Number(planAmount) : (sub.planId?.monthlyRent || 0);
    const extra = Number(additionalCharges || 0);
    const totalAmount = baseAmount + extra;
    const billNumber = `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const bill = await Bill.create({
      customerId: targetCustomerId,
      subscriptionId: sub._id,
      billNumber,
      billDate: new Date(),
      dueDate: dueDate ? new Date(dueDate) : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      planAmount: baseAmount,
      additionalCharges: extra,
      amount: totalAmount,
      paymentStatus: 'Pending',
    });

    await Notification.create({
      customerId: targetCustomerId,
      title: 'New Bill Generated',
      message: `Bill ${billNumber} for ₹${totalAmount} has been generated. Due date: ${new Date(bill.dueDate).toLocaleDateString()}.`,
      type: 'bill',
    });

    await logActivity({
      actor: req.user,
      action: 'BILL_GENERATED',
      module: 'Bills',
      details: `Generated bill ${billNumber} (₹${totalAmount})`,
    });

    const populated = await Bill.findById(bill._id)
      .populate('customerId', 'customerName email phoneNumber address')
      .populate({ path: 'subscriptionId', populate: { path: 'planId', select: 'planName planType' } });

    res.status(201).json({ success: true, bill: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in customer's bills
// @route   GET /api/bills/my
// @access  Private
exports.getMyBills = async (req, res, next) => {
  try {
    const bills = await Bill.find({ customerId: req.user._id })
      .populate({
        path: 'subscriptionId',
        populate: { path: 'planId', select: 'planName planType monthlyRent' },
      })
      .sort({ billDate: -1 });

    res.json({ success: true, bills });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bills (Admin only)
// @route   GET /api/bills
// @access  Private/Admin
exports.getAllBills = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.paymentStatus = status;

    const bills = await Bill.find(filter)
      .populate('customerId', 'customerName email phoneNumber')
      .populate({
        path: 'subscriptionId',
        populate: { path: 'planId', select: 'planName planType' },
      })
      .sort({ billDate: -1 });

    res.json({ success: true, bills });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single bill details
// @route   GET /api/bills/:id
// @access  Private
exports.getBillById = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('customerId', 'customerName email phoneNumber address')
      .populate({
        path: 'subscriptionId',
        populate: { path: 'planId' },
      });

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    if (req.user.role !== 'admin' && bill.customerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: Access denied' });
    }

    res.json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};

// @desc    Update bill status (Admin only)
// @route   PUT /api/bills/:id/status
// @access  Private/Admin
exports.updateBillStatus = async (req, res, next) => {
  try {
    const { paymentStatus } = req.body;
    if (!['Paid', 'Pending', 'Overdue'].includes(paymentStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid payment status' });
    }

    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true }
    );

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    if (paymentStatus === 'Overdue') {
      await Notification.create({
        customerId: bill.customerId,
        title: 'Payment Overdue Reminder',
        message: `Bill ${bill.billNumber || bill._id} for ₹${bill.amount} is marked Overdue. Please pay promptly.`,
        type: 'reminder',
      });
    }

    await logActivity({
      actor: req.user,
      action: 'BILL_STATUS_UPDATED',
      module: 'Bills',
      details: `Updated bill ${bill.billNumber || bill._id} status to ${paymentStatus}`,
    });

    res.json({ success: true, bill });
  } catch (error) {
    next(error);
  }
};
