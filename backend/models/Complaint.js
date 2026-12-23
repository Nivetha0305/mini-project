const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Customer ID is required'],
      index: true,
    },
    complaintCategory: {
      type: String,
      enum: ['Network Problem', 'Billing Issue', 'Internet Speed', 'SIM Card Issue', 'Other'],
      required: [true, 'Complaint category is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [5, 'Description must be at least 5 characters'],
    },
    complaintDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending',
    },
    adminResponse: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'complaints',
  }
);

complaintSchema.index({ customerId: 1, status: 1, complaintDate: -1 });

module.exports = mongoose.model('Complaint', complaintSchema);
