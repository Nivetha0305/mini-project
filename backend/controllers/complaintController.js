const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { logActivity } = require('../utils/logger');

// @desc    Submit a new complaint
// @route   POST /api/complaints
// @access  Private
exports.submitComplaint = async (req, res, next) => {
  try {
    const { complaintCategory, description } = req.body;

    if (!complaintCategory || !description) {
      return res.status(400).json({ success: false, message: 'Category and description are required' });
    }

    const complaint = await Complaint.create({
      customerId: req.user._id,
      complaintCategory,
      description: description.trim(),
      complaintDate: new Date(),
      status: 'Pending',
    });

    await logActivity({
      actor: req.user,
      action: 'COMPLAINT_SUBMITTED',
      module: 'Complaints',
      details: `Submitted ${complaintCategory} complaint`,
    });

    res.status(201).json({ success: true, complaint, message: 'Complaint submitted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in customer's complaints
// @route   GET /api/complaints/my
// @access  Private
exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ customerId: req.user._id }).sort({ complaintDate: -1 });
    res.json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all complaints (Admin only)
// @route   GET /api/complaints
// @access  Private/Admin
exports.getAllComplaints = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const complaints = await Complaint.find(filter)
      .populate('customerId', 'customerName email phoneNumber')
      .sort({ complaintDate: -1 });

    res.json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Update complaint status and admin response (Admin only)
// @route   PUT /api/complaints/:id
// @access  Private/Admin
exports.updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid complaint status' });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (status) complaint.status = status;
    if (adminResponse !== undefined) complaint.adminResponse = adminResponse.trim();

    await complaint.save();

    await Notification.create({
      customerId: complaint.customerId,
      title: 'Complaint Status Updated',
      message: `Your ${complaint.complaintCategory} complaint is now ${complaint.status}.${complaint.adminResponse ? ` Note: ${complaint.adminResponse}` : ''}`,
      type: 'complaint',
    });

    await logActivity({
      actor: req.user,
      action: 'COMPLAINT_UPDATED',
      module: 'Complaints',
      details: `Updated complaint ${complaint._id} to ${complaint.status}`,
    });

    const populated = await Complaint.findById(complaint._id).populate('customerId', 'customerName email phoneNumber');
    res.json({ success: true, complaint: populated });
  } catch (error) {
    next(error);
  }
};
