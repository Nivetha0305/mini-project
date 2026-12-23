const Subscription = require('../models/Subscription');
const Plan = require('../models/Plan');
const Bill = require('../models/Bill');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/logger');

// @desc    Subscribe customer to a plan
// @route   POST /api/subscriptions
// @access  Private
exports.subscribeToPlan = async (req, res, next) => {
  try {
    const { planId, billingCycle = 'Monthly' } = req.body;
    const customerId = req.user._id;

    const plan = await Plan.findById(planId);
    if (!plan || plan.status !== 'Active') {
      return res.status(404).json({ success: false, message: 'Selected plan is not available' });
    }

    // Mark previous active subscriptions as Expired
    await Subscription.updateMany(
      { customerId, status: 'Active' },
      { $set: { status: 'Expired', endDate: new Date() } }
    );

    const startDate = new Date();
    const days = billingCycle === 'Yearly' ? 365 : 30;
    const endDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);

    const subscription = await Subscription.create({
      customerId,
      planId: plan._id,
      billingCycle,
      startDate,
      endDate,
      status: 'Active',
    });

    const billAmount = billingCycle === 'Yearly' ? plan.yearlyRent : plan.monthlyRent;
    const dueDate = new Date(startDate.getTime() + 10 * 24 * 60 * 60 * 1000);
    const billNumber = `INV-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const bill = await Bill.create({
      customerId,
      subscriptionId: subscription._id,
      billNumber,
      billDate: startDate,
      dueDate,
      planAmount: billAmount,
      additionalCharges: 0,
      amount: billAmount,
      paymentStatus: 'Pending',
    });

    await Notification.insertMany([
      {
        customerId,
        title: 'Subscription Activated',
        message: `Your ${plan.planName} (${billingCycle}) subscription is now active!`,
        type: 'subscription',
      },
      {
        customerId,
        title: 'New Bill Generated',
        message: `Bill ${billNumber} for ₹${billAmount} has been generated for your ${plan.planName} plan.`,
        type: 'bill',
      },
    ]);

    await logActivity({
      actor: req.user,
      action: 'SUBSCRIPTION_ACTIVATED',
      module: 'Subscriptions',
      details: `Subscribed to ${plan.planName} (${billingCycle})`,
    });

    const populatedSub = await Subscription.findById(subscription._id).populate('planId');
    res.status(201).json({
      success: true,
      subscription: populatedSub,
      bill,
      message: `Successfully subscribed to ${plan.planName}`,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in customer's subscriptions
// @route   GET /api/subscriptions/my
// @access  Private
exports.getMySubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await Subscription.find({ customerId: req.user._id })
      .populate('planId')
      .sort({ startDate: -1 });

    res.json({ success: true, subscriptions });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all subscriptions (Admin only)
// @route   GET /api/subscriptions
// @access  Private/Admin
exports.getAllSubscriptions = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const subscriptions = await Subscription.find(filter)
      .populate('customerId', 'customerName email phoneNumber')
      .populate('planId', 'planName planType monthlyRent dataLimit callLimit smsLimit')
      .sort({ createdAt: -1 });

    res.json({ success: true, subscriptions });
  } catch (error) {
    next(error);
  }
};

// @desc    Update subscription status (Admin or owner cancel)
// @route   PUT /api/subscriptions/:id/status
// @access  Private
exports.updateSubscriptionStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Active', 'Suspended', 'Cancelled', 'Expired'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid subscription status' });
    }

    const subscription = await Subscription.findById(req.params.id).populate('planId');
    if (!subscription) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    const isOwner = subscription.customerId.toString() === req.user._id.toString();
    if (req.user.role !== 'admin') {
      if (!isOwner || status !== 'Cancelled') {
        return res.status(403).json({ success: false, message: 'Forbidden: Only admins can perform this status update' });
      }
    }

    subscription.status = status;
    await subscription.save();

    await Notification.create({
      customerId: subscription.customerId,
      title: 'Subscription Status Updated',
      message: `Your ${subscription.planId?.planName || 'mobile'} subscription status is now ${status}.`,
      type: 'subscription',
    });

    await logActivity({
      actor: req.user,
      action: 'SUBSCRIPTION_STATUS_UPDATED',
      module: 'Subscriptions',
      details: `Subscription ${subscription._id} changed to ${status}`,
    });

    res.json({ success: true, subscription });
  } catch (error) {
    next(error);
  }
};
