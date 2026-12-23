const Usage = require('../models/Usage');
const Subscription = require('../models/Subscription');
const { logActivity } = require('../utils/logger');

// @desc    Get usage details for logged-in customer
// @route   GET /api/usage/my
// @access  Private
exports.getMyUsage = async (req, res, next) => {
  try {
    const activeSub = await Subscription.findOne({
      customerId: req.user._id,
      status: 'Active',
    }).populate('planId');

    if (!activeSub) {
      return res.json({
        success: true,
        activeSubscription: null,
        summary: {
          dataUsed: 0,
          dataLimitGB: 0,
          callMinutesUsed: 0,
          callMinutesLimit: 0,
          smsUsed: 0,
          smsLimit: 0,
        },
        records: [],
      });
    }

    const records = await Usage.find({ subscriptionId: activeSub._id }).sort({ usageDate: 1 });

    const totals = records.reduce(
      (acc, r) => {
        acc.dataUsed += r.dataUsed;
        acc.callMinutesUsed += r.callMinutes;
        acc.smsUsed += r.smsUsed;
        return acc;
      },
      { dataUsed: 0, callMinutesUsed: 0, smsUsed: 0 }
    );

    const plan = activeSub.planId;

    res.json({
      success: true,
      activeSubscription: activeSub,
      summary: {
        dataUsed: Number(totals.dataUsed.toFixed(2)),
        dataLimitGB: plan?.dataLimitGB || 30,
        dataLimitLabel: plan?.dataLimit || '30 GB',
        callMinutesUsed: totals.callMinutesUsed,
        callMinutesLimit: plan?.callMinutesLimit ?? -1,
        callLimitLabel: plan?.callLimit || 'Unlimited',
        smsUsed: totals.smsUsed,
        smsLimit: plan?.smsLimit || 100,
      },
      records,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all usage records (Admin only)
// @route   GET /api/usage
// @access  Private/Admin
exports.getAllUsage = async (req, res, next) => {
  try {
    const records = await Usage.find()
      .populate('customerId', 'customerName email phoneNumber')
      .populate({
        path: 'subscriptionId',
        populate: { path: 'planId', select: 'planName' },
      })
      .sort({ usageDate: -1 })
      .limit(100);

    res.json({ success: true, records });
  } catch (error) {
    next(error);
  }
};

// @desc    Add demonstration usage record (Admin only)
// @route   POST /api/usage
// @access  Private/Admin
exports.addUsage = async (req, res, next) => {
  try {
    const { subscriptionId, dataUsed, callMinutes, smsUsed, usageDate } = req.body;

    const sub = await Subscription.findById(subscriptionId);
    if (!sub) {
      return res.status(404).json({ success: false, message: 'Subscription not found' });
    }

    const record = await Usage.create({
      subscriptionId: sub._id,
      customerId: sub.customerId,
      usageDate: usageDate ? new Date(usageDate) : new Date(),
      dataUsed: Number(dataUsed || 0),
      callMinutes: Number(callMinutes || 0),
      smsUsed: Number(smsUsed || 0),
    });

    await logActivity({
      actor: req.user,
      action: 'USAGE_ADDED',
      module: 'Usage',
      details: `Added usage (${dataUsed} GB, ${callMinutes} mins, ${smsUsed} SMS) for subscription ${sub._id}`,
    });

    res.status(201).json({ success: true, record });
  } catch (error) {
    next(error);
  }
};
