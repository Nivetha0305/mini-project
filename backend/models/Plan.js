const mongoose = require('mongoose');

const planSchema = new mongoose.Schema(
  {
    planName: {
      type: String,
      required: [true, 'Plan name is required'],
      trim: true,
      unique: true,
    },
    planType: {
      type: String,
      enum: ['Prepaid', 'Postpaid'],
      required: [true, 'Plan type is required'],
    },
    monthlyRent: {
      type: Number,
      required: [true, 'Monthly rent is required'],
      min: [0, 'Monthly rent cannot be negative'],
    },
    yearlyRent: {
      type: Number,
      required: [true, 'Yearly rent is required'],
      min: [0, 'Yearly rent cannot be negative'],
    },
    dataLimit: {
      type: String,
      required: [true, 'Data limit is required'],
      trim: true,
    },
    dataLimitGB: {
      type: Number,
      default: 30,
      min: 0,
    },
    callLimit: {
      type: String,
      required: [true, 'Call limit is required'],
      trim: true,
    },
    callMinutesLimit: {
      type: Number,
      default: -1, // -1 indicates Unlimited
    },
    smsLimit: {
      type: Number,
      required: [true, 'SMS limit is required'],
      min: [0, 'SMS limit cannot be negative'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
  },
  {
    timestamps: true,
    collection: 'plans',
  }
);

planSchema.index({ planType: 1, status: 1 });

module.exports = mongoose.model('Plan', planSchema);
