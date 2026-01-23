const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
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
  invoiceNumber: {
    type: String,
    required: [true, 'Invoice number is required'],
    maxlength: 50,
    trim: true
  },
  invoiceDate: {
    type: Date,
    required: [true, 'Invoice date is required']
  },
  dueDate: {
    type: Date,
    required: [true, 'Due date is required']
  },
  items: [{
    _id: mongoose.Schema.Types.ObjectId,
    description: {
      type: String,
      required: [true, 'Item description required'],
      maxlength: 1000,
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity required'],
      min: [0.001, 'Quantity must be > 0']
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price required'],
      min: [0, 'Price cannot be negative']
    },
    taxRate: {
      type: Number,
      default: 0,
      min: [0, 'Tax rate cannot be negative'],
      max: [100, 'Tax rate cannot exceed 100%']
    },
    taxName: String
  }],
  // FIX #5: Track item count (max 100 embedded)
  itemsCount: {
    type: Number,
    default: 0,
    max: [100, 'Maximum 100 items per invoice']
  },
  // FIX #2: Discount mutual exclusivity with discountType field
  discountType: {
    type: String,
    enum: ['amount', 'percentage'],
    sparse: true
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative']
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%']
  },
  discountDescription: {
    type: String,
    maxlength: 200,
    trim: true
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
  paymentTerms: {
    type: String,
    enum: ['due_on_receipt', 'net_15', 'net_30', 'net_45', 'net_60'],
    default: 'net_30'
  },
  paidAmount: {
    type: Number,
    default: 0,
    min: [0, 'Paid amount cannot be negative']
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'pending_payment', 'partially_paid', 'paid', 'overdue', 'cancelled'],
    default: 'draft'
  },
  sentAt: Date,
  paidAt: Date,
  overdueAt: Date,
  cancelledAt: Date,
  remindersSent: [{
    sentDate: Date,
    type: {
      type: String,
      enum: ['first', 'second', 'final']
    },
    method: {
      type: String,
      enum: ['email', 'sms', 'in-app'],
      default: 'email'
    },
    recipientEmail: String,
    status: {
      type: String,
      enum: ['sent', 'bounced', 'failed'],
      default: 'sent'
    }
  }],
  nextReminderDate: Date,
  notes: {
    type: String,
    maxlength: 10000,
    trim: true
  },
  internalNotes: {
    type: String,
    maxlength: 5000,
    trim: true
  },
  template: {
    type: String,
    enum: ['standard', 'modern', 'minimal', 'professional'],
    default: 'standard'
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InvoiceTemplate'
  },
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileSize: Number,
    fileType: String,
    uploadedAt: Date
  }],
  isDeleted: {
    type: Boolean,
    default: false,
    select: false
  },
  deletedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  version: {
    type: Number,
    default: 1
  },
  changeHistory: [{
    timestamp: Date,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    changedFields: [String],
    previousValues: mongoose.Schema.Types.Mixed
  }]
});

// Indexes
invoiceSchema.index({ userId: 1, invoiceNumber: 1 }, { unique: true });
invoiceSchema.index({ userId: 1, status: 1 });
invoiceSchema.index({ userId: 1, dueDate: 1 });
invoiceSchema.index({ clientId: 1 });
invoiceSchema.index({ dueDate: 1, status: 1 });
invoiceSchema.index({ userId: 1, itemsCount: 1 });
invoiceSchema.index({ userId: 1, isDeleted: 1 });

invoiceSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
invoiceSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
