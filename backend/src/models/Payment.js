const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: [true, 'Invoice ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be > 0']
  },
  currency: {
    type: String,
    default: 'USD',
    match: [/^[A-Z]{3}$/, 'Currency must be 3-letter ISO code']
  },
  exchangeRate: {
    type: Number,
    default: 1,
    min: [0, 'Exchange rate cannot be negative']
  },
  paymentDate: {
    type: Date,
    required: [true, 'Payment date is required']
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'bank_transfer', 'check', 'cash', 'paypal', 'stripe', 'other'],
    required: [true, 'Payment method is required']
  },
  // FIX #6: Multiple refunds support
  refunds: [{
    _id: mongoose.Schema.Types.ObjectId,
    amount: {
      type: Number,
      required: true,
      min: [0, 'Refund amount cannot be negative']
    },
    date: {
      type: Date,
      required: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    transactionId: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed'
    }
  }],
  providerData: {
    provider: {
      type: String,
      enum: ['stripe', 'paypal', 'manual'],
      required: true
    },
    providerTransactionId: String,
    processingFee: Number,
    netAmount: Number
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'completed'
  },
  notes: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  receipt: String,
  receiptFileType: {
    type: String,
    enum: ['pdf', 'png', 'jpg'],
    sparse: true
  },
  isDeleted: {
    type: Boolean,
    default: false,
    select: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

// Indexes
paymentSchema.index({ invoiceId: 1 });
paymentSchema.index({ userId: 1 });
paymentSchema.index({ userId: 1, paymentDate: 1 });
paymentSchema.index({ invoiceId: 1, paymentDate: 1 });
paymentSchema.index({ paymentMethod: 1 });
paymentSchema.index({ userId: 1, isDeleted: 1 });

paymentSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Method to calculate total refunded
paymentSchema.methods.getTotalRefunded = function() {
  return this.refunds.reduce((sum, refund) => {
    if (refund.status === 'completed') {
      return sum + refund.amount;
    }
    return sum;
  }, 0);
};

// Method to get remaining balance after refunds
paymentSchema.methods.getRemainingAmount = function() {
  return this.amount - this.getTotalRefunded();
};

// Update timestamp on save
paymentSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
