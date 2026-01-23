const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  planType: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    required: [true, 'Plan type is required']
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'paused', 'expired'],
    default: 'active'
  },
  invoiceLimit: {
    type: Number,
    required: true
  },
  clientLimit: {
    type: Number,
    required: true
  },
  invoiceTemplateLimit: {
    type: Number,
    required: true
  },
  apiAccessEnabled: {
    type: Boolean,
    default: false
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'annual', 'custom'],
    default: 'monthly'
  },
  // FIX #7: Required when billingCycle = 'custom'
  customBillingDays: {
    type: Number,
    min: [1, 'Custom billing days must be at least 1'],
    sparse: true
  },
  amount: {
    type: Number,
    required: true,
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD',
    match: [/^[A-Z]{3}$/, 'Currency must be 3-letter ISO code']
  },
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  stripePaymentMethodId: String,
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    sparse: true
  },
  renewalDate: Date,
  trialEndDate: Date,
  // FIX #7: Required when status = 'paused'
  resumeDate: {
    type: Date,
    sparse: true
  },
  paymentHistory: [{
    date: Date,
    amount: Number,
    currency: String,
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'completed'
    },
    transactionId: String,
    invoiceUrl: String
  }],
  autoRenewal: {
    type: Boolean,
    default: true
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
  }
});

// Indexes
subscriptionSchema.index({ userId: 1 }, { unique: true, sparse: true });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ planType: 1 });
subscriptionSchema.index({ renewalDate: 1 });
subscriptionSchema.index({ createdAt: 1 });

subscriptionSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
subscriptionSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

// Set default limits based on plan type
subscriptionSchema.pre('save', function(next) {
  if (this.isNew) {
    if (this.planType === 'free') {
      this.invoiceLimit = 10;
      this.clientLimit = 5;
      this.invoiceTemplateLimit = 3;
      this.apiAccessEnabled = false;
      this.amount = 0;
    } else if (this.planType === 'pro') {
      this.invoiceLimit = 500;
      this.clientLimit = 100;
      this.invoiceTemplateLimit = -1; // unlimited
      this.apiAccessEnabled = true;
    } else if (this.planType === 'enterprise') {
      this.invoiceLimit = -1; // unlimited
      this.clientLimit = -1;
      this.invoiceTemplateLimit = -1;
      this.apiAccessEnabled = true;
    }
  }
  next();
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
