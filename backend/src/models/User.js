const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    maxlength: 255,
    trim: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    maxlength: 100,
    trim: true
  },
  plan: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    default: 'free'
  },
  companyName: {
    type: String,
    maxlength: 200,
    trim: true
  },
  companyLogo: {
    type: String,
    match: [/^https?:\/\/.+/, 'Must be valid URL']
  },
  companyAddress: {
    type: String,
    maxlength: 500,
    trim: true
  },
  companyPhone: {
    type: String,
    match: [/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone format']
  },
  companyWebsite: {
    type: String,
    match: [/^https?:\/\/.+/, 'Must be valid URL']
  },
  taxId: {
    type: String,
    maxlength: 50,
    trim: true
  },
  paymentSettingsId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentSettings'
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
  lastLogin: Date,
  isActive: {
    type: Boolean,
    default: true
  },
  isDeleted: {
    type: Boolean,
    default: false,
    select: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  verificationTokenExpires: Date,
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  signupSource: {
    type: String,
    enum: ['early_access', 'direct', 'referral', 'other'],
    default: 'direct'
  },
  signupRefId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EarlyAccessSignup'
  },
  loginHistory: [{
    loginAt: Date,
    ipAddress: String,
    userAgent: String,
    deviceType: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet']
    },
    success: Boolean
  }]
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Always update updatedAt on save
userSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Query helper to exclude deleted records
userSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Indexes
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ createdAt: 1 });
userSchema.index({ isDeleted: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ signupSource: 1 });

module.exports = mongoose.model('User', userSchema);
