const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  invoiceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    sparse: true
  },
  notificationType: {
    type: String,
    enum: ['invoice_sent', 'payment_reminder', 'payment_received', 'overdue_notice'],
    required: [true, 'Notification type is required']
  },
  recipientEmail: {
    type: String,
    required: [true, 'Recipient email is required'],
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    lowercase: true
  },
  subject: String,
  status: {
    type: String,
    enum: ['pending', 'sent', 'delivered', 'bounced', 'failed', 'spam'],
    default: 'pending'
  },
  sentAt: Date,
  deliveredAt: Date,
  failureReason: String,
  openedAt: Date,
  clickedAt: Date,
  clickedLink: String,
  provider: {
    type: String,
    enum: ['sendgrid', 'mailgun', 'smtp'],
    sparse: true
  },
  providerMessageId: String,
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
notificationLogSchema.index({ userId: 1 });
notificationLogSchema.index({ invoiceId: 1 });
notificationLogSchema.index({ status: 1 });
notificationLogSchema.index({ sentAt: 1 });
notificationLogSchema.index({ createdAt: 1 });
notificationLogSchema.index({ userId: 1, isDeleted: 1 });

notificationLogSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
