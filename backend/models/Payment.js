const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    billId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bill',
      required: [true, 'Bill ID is required'],
      index: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    amountPaid: {
      type: Number,
      required: [true, 'Amount paid is required'],
      min: [0, 'Amount paid cannot be negative'],
    },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Debit Card', 'Credit Card', 'Net Banking'],
      required: [true, 'Payment method is required'],
    },
    transactionId: {
      type: String,
      required: [true, 'Transaction ID is required'],
      unique: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Success', 'Failed', 'Pending'],
      default: 'Success',
    },
  },
  {
    timestamps: true,
    collection: 'payments',
  }
);

paymentSchema.index({ paymentDate: -1, paymentStatus: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
