const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  clientName: {
    type: String,
    required: [true, 'Client name is required'],
    maxlength: 200,
    trim: true
  },
  primaryEmail: {
    type: String,
    required: [true, 'Primary email is required'],
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    lowercase: true,
    trim: true
  },
  primaryPhone: {
    type: String,
    match: [/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone format']
  },
  alternateEmail: {
    type: String,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    lowercase: true,
    sparse: true
  },
  alternatePhone: {
    type: String,
    match: [/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone format']
  },
  address: {
    type: String,
    maxlength: 500,
    trim: true
  },
  city: {
    type: String,
    maxlength: 100,
    trim: true
  },
  state: {
    type: String,
    maxlength: 100,
    trim: true
  },
  zipCode: {
    type: String,
    maxlength: 20,
    trim: true
  },
  country: {
    type: String,
    match: [/^[A-Z]{2}$/, 'Country must be ISO 3166-1 alpha-2 code']
  },
  companyName: {
    type: String,
    maxlength: 200,
    trim: true
  },
  taxId: {
    type: String,
    maxlength: 50,
    trim: true
  },
  notes: {
    type: String,
    maxlength: 2000,
    trim: true
  },
  tags: [String],
  relationship: {
    status: {
      type: String,
      enum: ['active', 'inactive', 'archived'],
      default: 'active'
    },
    startDate: Date,
    endDate: Date,
    type: {
      type: String,
      enum: ['one-time', 'recurring', 'subscription']
    }
  },
  contactPeople: [{
    _id: mongoose.Schema.Types.ObjectId,
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email'],
      lowercase: true
    },
    phone: String,
    title: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  isActive: {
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
  },
  lastInvoiceDate: Date,
  totalInvoiceAmount: {
    type: Number,
    default: 0
  },
  invoiceCount: {
    type: Number,
    default: 0
  }
});

// FIX #3: Compound unique index - email uniqueness per user
clientSchema.index({ userId: 1, primaryEmail: 1 }, { unique: true, sparse: true });
clientSchema.index({ userId: 1, alternateEmail: 1 }, { unique: true, sparse: true });
clientSchema.index({ userId: 1 });
clientSchema.index({ userId: 1, isDeleted: 1 });
clientSchema.index({ userId: 1, 'relationship.status': 1 });
clientSchema.index({ primaryEmail: 1 });

clientSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
clientSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Client', clientSchema);
