const mongoose = require('mongoose');

const recurringInvoiceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Client ID is required']
  },
  recurringTemplateName: {
    type: String,
    required: [true, 'Template name is required'],
    maxlength: 200,
    trim: true
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'completed'],
    default: 'active'
  },
  items: [{
    _id: mongoose.Schema.Types.ObjectId,
    description: {
      type: String,
      required: true,
      maxlength: 1000,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [0.001, 'Quantity must be > 0']
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative']
    },
    taxRate: {
      type: Number,
      default: 0,
      min: [0, 'Tax rate cannot be negative'],
      max: [100, 'Tax rate cannot exceed 100%']
    }
  }],
  frequency: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annual'],
    required: [true, 'Frequency is required']
  },
  dayOfWeek: {
    type: Number,
    min: [0, 'Day 0-6'],
    max: [6, 'Day 0-6'],
    sparse: true
  },
  dayOfMonth: {
    type: Number,
    min: [1, 'Day 1-31'],
    max: [31, 'Day 1-31'],
    sparse: true
  },
  paymentTerms: {
    type: String,
    enum: ['due_on_receipt', 'net_15', 'net_30', 'net_45', 'net_60'],
    default: 'net_30'
  },
  totalOccurrences: Number,
  occurrencesGenerated: {
    type: Number,
    default: 0
  },
  endDate: Date,
  nextInvoiceDate: {
    type: Date,
    required: [true, 'Next invoice date is required']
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
recurringInvoiceSchema.index({ userId: 1 });
recurringInvoiceSchema.index({ clientId: 1 });
recurringInvoiceSchema.index({ status: 1 });
recurringInvoiceSchema.index({ nextInvoiceDate: 1 });
recurringInvoiceSchema.index({ userId: 1, isDeleted: 1 });

recurringInvoiceSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
recurringInvoiceSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('RecurringInvoice', recurringInvoiceSchema);
