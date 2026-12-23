const Notification = require('../models/Notification');
const Customer = require('../models/Customer');
const { logActivity } = require('../utils/logger');

// @desc    Get logged-in customer's notifications
// @route   GET /api/notifications/my
// @access  Private
exports.getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ customerId: req.user._id })
      .sort({ notificationDate: -1 })
      .limit(50);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    if (req.user.role !== 'admin' && notification.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Forbidden: Access denied' });
    }

    notification.isRead = true;
    await notification.save();

    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read for current user
// @route   PUT /api/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ customerId: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Create notification(s) (Admin only)
// @route   POST /api/notifications
// @access  Private/Admin
exports.createNotification = async (req, res, next) => {
  try {
    const { customerId, title, message, type = 'info' } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Notification message is required' });
    }

    if (customerId === 'all') {
      const customers = await Customer.find({ role: 'customer' }).select('_id');
      const docs = customers.map((c) => ({
        customerId: c._id,
        title: title || 'TelecomPro Announcement',
        message: message.trim(),
        type,
      }));
      await Notification.insertMany(docs);

      await logActivity({
        actor: req.user,
        action: 'NOTIFICATION_BROADCAST',
        module: 'Notifications',
        details: `Broadcasted notification to ${customers.length} customers`,
      });

      return res.status(201).json({
        success: true,
        message: `Notification sent to all ${customers.length} customers`,
      });
    }

    const notification = await Notification.create({
      customerId,
      title: title || 'Admin Notification',
      message: message.trim(),
      type,
    });

    await logActivity({
      actor: req.user,
      action: 'NOTIFICATION_SENT',
      module: 'Notifications',
      details: `Sent notification to customer ${customerId}`,
    });

    res.status(201).json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all notifications (Admin only)
// @route   GET /api/notifications
// @access  Private/Admin
exports.getAllNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find()
      .populate('customerId', 'customerName email')
      .sort({ notificationDate: -1 })
      .limit(100);

    res.json({ success: true, notifications });
  } catch (error) {
    next(error);
  }
};
