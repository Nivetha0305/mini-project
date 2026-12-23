const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    title: {
      type: String,
      trim: true,
      default: 'System Notification',
    },
    message: {
      type: String,
      required: [true, 'Notification message is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['bill', 'payment', 'subscription', 'complaint', 'reminder', 'info'],
      default: 'info',
    },
    notificationDate: {
      type: Date,
      default: Date.now,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'notifications',
  }
);

notificationSchema.index({ customerId: 1, isRead: 1, notificationDate: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
