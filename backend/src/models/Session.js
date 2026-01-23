const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  sessionToken: {
    type: String,
    required: [true, 'Session token is required'],
    unique: true,
    index: true
  },
  deviceInfo: {
    deviceType: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet']
    },
    deviceName: String,
    browser: String,
    os: String
  },
  ipAddress: String,
  userAgent: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastActivityAt: Date,
  expiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 } // TTL index for auto-cleanup
  },
  createdAt: {
    type: Date,
    default: Date.now,
    immutable: true
  }
});

// Indexes
sessionSchema.index({ userId: 1 });
sessionSchema.index({ sessionToken: 1 }, { unique: true });
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Session', sessionSchema);
