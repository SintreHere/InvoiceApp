const mongoose = require('mongoose');

const emailTemplateSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  templateName: {
    type: String,
    required: [true, 'Template name is required'],
    maxlength: 200,
    trim: true
  },
  templateType: {
    type: String,
    enum: ['invoice', 'payment_reminder', 'payment_thank_you', 'custom'],
    required: [true, 'Template type is required']
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    maxlength: 500,
    trim: true
  },
  body: {
    type: String,
    required: [true, 'Body is required']
  },
  previewText: {
    type: String,
    maxlength: 200,
    trim: true
  },
  variables: [String],
  variableDescriptions: mongoose.Schema.Types.Mixed,
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  lastUsedAt: Date,
  notificationChannels: {
    type: [String],
    enum: ['email', 'sms', 'in-app'],
    default: ['email']
  },
  sendImmediate: {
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
emailTemplateSchema.index({ userId: 1 });
emailTemplateSchema.index({ userId: 1, templateType: 1 });
emailTemplateSchema.index({ userId: 1, isDefault: 1 });
emailTemplateSchema.index({ userId: 1, isActive: 1 });
emailTemplateSchema.index({ userId: 1, isDeleted: 1 });

emailTemplateSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
emailTemplateSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('EmailTemplate', emailTemplateSchema);
