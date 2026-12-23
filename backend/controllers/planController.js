const Plan = require('../models/Plan');
const { logActivity } = require('../utils/logger');

// @desc    Get all mobile plans
// @route   GET /api/plans
// @access  Public / Authenticated
exports.getPlans = async (req, res, next) => {
  try {
    const { planType, status } = req.query;
    const filter = {};
    if (planType && ['Prepaid', 'Postpaid'].includes(planType)) {
      filter.planType = planType;
    }
    if (status && ['Active', 'Inactive'].includes(status)) {
      filter.status = status;
    }

    const plans = await Plan.find(filter).sort({ monthlyRent: 1 });
    res.json({ success: true, plans });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single plan details
// @route   GET /api/plans/:id
// @access  Public
exports.getPlanById = async (req, res, next) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }
    res.json({ success: true, plan });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new mobile plan
// @route   POST /api/plans
// @access  Private/Admin
exports.createPlan = async (req, res, next) => {
  try {
    const {
      planName,
      planType,
      monthlyRent,
      yearlyRent,
      dataLimit,
      dataLimitGB,
      callLimit,
      callMinutesLimit,
      smsLimit,
      description,
      status,
    } = req.body;

    const plan = await Plan.create({
      planName,
      planType,
      monthlyRent: Number(monthlyRent),
      yearlyRent: Number(yearlyRent || monthlyRent * 10),
      dataLimit,
      dataLimitGB: Number(dataLimitGB || 30),
      callLimit,
      callMinutesLimit: callLimit?.toLowerCase().includes('unlimited') ? -1 : Number(callMinutesLimit || 100),
      smsLimit: Number(smsLimit),
      description,
      status: status || 'Active',
    });

    await logActivity({
      actor: req.user,
      action: 'PLAN_CREATED',
      module: 'Plans',
      details: `Created plan: ${plan.planName} (₹${plan.monthlyRent}/mo)`,
    });

    res.status(201).json({ success: true, plan });
  } catch (error) {
    next(error);
  }
};

// @desc    Update mobile plan
// @route   PUT /api/plans/:id
// @access  Private/Admin
exports.updatePlan = async (req, res, next) => {
  try {
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }

    const fields = [
      'planName',
      'planType',
      'monthlyRent',
      'yearlyRent',
      'dataLimit',
      'dataLimitGB',
      'callLimit',
      'callMinutesLimit',
      'smsLimit',
      'description',
      'status',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        plan[field] = req.body[field];
      }
    });

    if (req.body.callLimit && req.body.callLimit.toLowerCase().includes('unlimited')) {
      plan.callMinutesLimit = -1;
    }

    await plan.save();

    await logActivity({
      actor: req.user,
      action: 'PLAN_UPDATED',
      module: 'Plans',
      details: `Updated plan: ${plan.planName}`,
    });

    res.json({ success: true, plan });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete mobile plan
// @route   DELETE /api/plans/:id
// @access  Private/Admin
exports.deletePlan = async (req, res, next) => {
  try {
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Plan not found' });
    }

    await logActivity({
      actor: req.user,
      action: 'PLAN_DELETED',
      module: 'Plans',
      details: `Deleted plan: ${plan.planName}`,
    });

    res.json({ success: true, message: 'Plan deleted successfully' });
  } catch (error) {
    next(error);
  }
};
