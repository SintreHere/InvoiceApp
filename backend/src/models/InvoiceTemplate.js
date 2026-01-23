const mongoose = require('mongoose');

const invoiceTemplateSchema = new mongoose.Schema({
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
    enum: ['standard', 'modern', 'minimal', 'professional'],
    required: [true, 'Template type is required']
  },
  htmlContent: String,
  cssContent: String,
  headerContent: String,
  footerContent: String,
  fileUrl: String,
  filePath: String,
  logoUrl: {
    type: String,
    match: [/^https?:\/\/.+/, 'Must be valid URL']
  },
  logoAlignment: {
    type: String,
    enum: ['left', 'center', 'right'],
    default: 'left'
  },
  colorScheme: {
    primary: {
      type: String,
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Invalid hex color']
    },
    secondary: String,
    accentColor: String,
    textColor: String,
    backgroundColor: String
  },
  fontFamily: {
    type: String,
    default: 'Arial, sans-serif'
  },
  fontSize: {
    heading: {
      type: Number,
      default: 24,
      min: [8, 'Heading size minimum 8pt'],
      max: [48, 'Heading size maximum 48pt']
    },
    body: {
      type: Number,
      default: 12,
      min: [8, 'Body size minimum 8pt'],
      max: [48, 'Body size maximum 48pt']
    }
  },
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
  encryptionVersion: {
    type: Number,
    default: 1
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
invoiceTemplateSchema.index({ userId: 1 });
invoiceTemplateSchema.index({ userId: 1, templateType: 1 });
invoiceTemplateSchema.index({ userId: 1, isDefault: 1 });
invoiceTemplateSchema.index({ userId: 1, isActive: 1 });
invoiceTemplateSchema.index({ userId: 1, isDeleted: 1 });

invoiceTemplateSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
invoiceTemplateSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('InvoiceTemplate', invoiceTemplateSchema);
