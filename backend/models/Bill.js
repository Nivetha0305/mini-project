const mongoose = require('mongoose');

const billSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
      required: [true, 'Subscription ID is required'],
      index: true,
    },
    billNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    billDate: {
      type: Date,
      required: [true, 'Bill date is required'],
      default: Date.now,
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
    },
    planAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    additionalCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    amount: {
      type: Number,
      required: [true, 'Total bill amount is required'],
      min: [0, 'Bill amount cannot be negative'],
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Pending', 'Overdue'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
    collection: 'bills',
  }
);

billSchema.index({ customerId: 1, paymentStatus: 1, billDate: -1 });

module.exports = mongoose.model('Bill', billSchema);
