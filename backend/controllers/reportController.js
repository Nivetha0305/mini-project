const Customer = require('../models/Customer');
const Plan = require('../models/Plan');
const Subscription = require('../models/Subscription');
const Bill = require('../models/Bill');
const Payment = require('../models/Payment');
const Complaint = require('../models/Complaint');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get Admin Dashboard & Reports overview
// @route   GET /api/reports/overview
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalCustomers,
      activeSubscriptions,
      totalPlans,
      payments,
      bills,
      subscriptions,
      complaints,
      recentCustomers,
      recentComplaints,
    ] = await Promise.all([
      Customer.countDocuments({ role: 'customer' }),
      Subscription.countDocuments({ status: 'Active' }),
      Plan.countDocuments(),
      Payment.find({ paymentStatus: 'Success' }),
      Bill.find(),
      Subscription.find().populate('planId', 'planName planType'),
      Complaint.find(),
      Customer.find({ role: 'customer' }).select('-passwordHash').sort({ createdAt: -1 }).limit(5),
      Complaint.find().populate('customerId', 'customerName email').sort({ complaintDate: -1 }).limit(5),
    ]);

    const totalRevenue = payments.reduce((sum, p) => sum + p.amountPaid, 0);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyRevenue = payments
      .filter((p) => {
        const d = new Date(p.paymentDate);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, p) => sum + p.amountPaid, 0);

    // Build 6-month revenue chart series
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const revenueMap = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      revenueMap[key] = 0;
    }
    payments.forEach((p) => {
      const d = new Date(p.paymentDate);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (revenueMap[key] !== undefined) {
        revenueMap[key] += p.amountPaid;
      }
    });
    const monthlyRevenueSeries = Object.entries(revenueMap).map(([month, revenue]) => ({
      month,
      revenue,
    }));

    // Subscription statistics by plan
    const planSubCounts = {};
    const subStatusCounts = { Active: 0, Suspended: 0, Cancelled: 0, Expired: 0 };
    subscriptions.forEach((s) => {
      if (subStatusCounts[s.status] !== undefined) subStatusCounts[s.status] += 1;
      const pName = s.planId?.planName || 'Unknown';
      planSubCounts[pName] = (planSubCounts[pName] || 0) + 1;
    });

    const subscriptionByPlan = Object.entries(planSubCounts).map(([name, count]) => ({
      name,
      count,
    }));

    // Payment statistics by method
    const methodCounts = { UPI: 0, 'Debit Card': 0, 'Credit Card': 0, 'Net Banking': 0 };
    payments.forEach((p) => {
      if (methodCounts[p.paymentMethod] !== undefined) {
        methodCounts[p.paymentMethod] += p.amountPaid;
      }
    });
    const paymentByMethod = Object.entries(methodCounts).map(([method, amount]) => ({
      method,
      amount,
    }));

    const pendingBillsCount = bills.filter((b) => b.paymentStatus === 'Pending').length;
    const overdueBillsCount = bills.filter((b) => b.paymentStatus === 'Overdue').length;
    const openComplaintsCount = complaints.filter((c) => ['Pending', 'In Progress'].includes(c.status)).length;

    res.json({
      success: true,
      stats: {
        totalCustomers,
        activeSubscriptions,
        totalPlans,
        monthlyRevenue,
        totalRevenue,
        pendingBillsCount,
        overdueBillsCount,
        openComplaintsCount,
      },
      charts: {
        monthlyRevenueSeries,
        subscriptionByPlan,
        subStatusCounts,
        paymentByMethod,
      },
      recentCustomers,
      recentComplaints,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get system activity logs (Admin only)
// @route   GET /api/reports/logs
// @access  Private/Admin
exports.getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, logs });
  } catch (error) {
    next(error);
  }
};
