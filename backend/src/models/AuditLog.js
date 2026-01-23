const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  action: {
    type: String,
    enum: [
      'login', 'logout', 'invoice_created', 'invoice_edited', 'invoice_deleted',
      'invoice_sent', 'payment_recorded', 'payment_refunded', 'client_added',
      'client_edited', 'client_deleted', 'template_modified', 'settings_changed',
      'user_signup', 'password_reset', 'export_generated'
    ],
    required: [true, 'Action is required']
  },
  actionCategory: {
    type: String,
    enum: ['authentication', 'invoice', 'payment', 'client', 'template', 'settings', 'system'],
    required: [true, 'Action category is required']
  },
  entityType: {
    type: String,
    enum: ['invoice', 'client', 'user', 'payment', 'template'],
    sparse: true
  },
  entityId: mongoose.Schema.Types.ObjectId,
  entityName: String,
  changesSummary: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  changedFields: [String],
  changes: mongoose.Schema.Types.Mixed,
  ipAddress: String,
  userAgent: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  deviceType: {
    type: String,
    enum: ['desktop', 'mobile', 'tablet'],
    sparse: true
  },
  sessionId: String,
  status: {
    type: String,
    enum: ['success', 'failure', 'warning'],
    default: 'success'
  },
  errorMessage: String,
  isDeleted: {
    type: Boolean,
    default: false,
    select: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
});

// Indexes
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ createdAt: 1 });
auditLogSchema.index({ status: 1 });

auditLogSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

module.exports = mongoose.model('AuditLog', auditLogSchema);
