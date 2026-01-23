const mongoose = require('mongoose');

const earlyAccessSignupSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    trim: true
  },
  signupDate: {
    type: Date,
    default: Date.now,
    immutable: true
  },
  isConverted: {
    type: Boolean,
    default: false
  },
  convertedAt: Date,
  convertedUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    sparse: true
  },
  source: {
    type: String,
    enum: ['landing_page', 'referral', 'social', 'email', 'other'],
    sparse: true
  },
  referralCode: {
    type: String,
    trim: true,
    sparse: true
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    sparse: true
  },
  notes: {
    type: String,
    maxlength: 500,
    trim: true
  },
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentDate: Date,
  emailBounced: {
    type: Boolean,
    default: false
  },
  engagementScore: {
    type: Number,
    default: 0
  },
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
  }
});

// Indexes
earlyAccessSignupSchema.index({ email: 1 }, { unique: true, sparse: true });
earlyAccessSignupSchema.index({ signupDate: 1 });
earlyAccessSignupSchema.index({ isConverted: 1 });
earlyAccessSignupSchema.index({ convertedUserId: 1 });
earlyAccessSignupSchema.index({ source: 1 });
earlyAccessSignupSchema.index({ isDeleted: 1 });

earlyAccessSignupSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
earlyAccessSignupSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('EarlyAccessSignup', earlyAccessSignupSchema);
