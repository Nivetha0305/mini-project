const mongoose = require('mongoose');

const usageSchema = new mongoose.Schema(
  {
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
      required: [true, 'Subscription ID is required'],
      index: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    usageDate: {
      type: Date,
      required: [true, 'Usage date is required'],
      default: Date.now,
    },
    dataUsed: {
      type: Number,
      required: [true, 'Data used (GB) is required'],
      min: [0, 'Data used cannot be negative'],
      default: 0,
    },
    callMinutes: {
      type: Number,
      required: [true, 'Call minutes are required'],
      min: [0, 'Call minutes cannot be negative'],
      default: 0,
    },
    smsUsed: {
      type: Number,
      required: [true, 'SMS used is required'],
      min: [0, 'SMS used cannot be negative'],
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'usage',
  }
);

usageSchema.index({ subscriptionId: 1, usageDate: -1 });

module.exports = mongoose.model('Usage', usageSchema);
