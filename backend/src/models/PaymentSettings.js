const mongoose = require('mongoose');

const paymentSettingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    unique: true
  },
  bankDetails: {
    accountHolder: {
      type: String,
      maxlength: 200,
      trim: true
    },
    accountNumber: {
      type: String,
      maxlength: 50,
      trim: true
    },
    routingNumber: {
      type: String,
      maxlength: 20,
      trim: true
    },
    bankName: {
      type: String,
      maxlength: 200,
      trim: true
    },
    swiftCode: String,
    ibanCode: String,
    bankAddress: String
  },
  stripeApiKey: String,
  stripeSecretKey: String,
  paypalApiKey: String,
  paypalSecretKey: String,
  encryptionVersion: {
    type: Number,
    default: 1
  },
  encryptionAlgorithm: {
    type: String,
    default: 'aes-256-gcm',
    enum: ['aes-256-gcm', 'aes-256-cbc']
  },
  automaticReminderSettings: {
    enableReminders: {
      type: Boolean,
      default: true
    },
    firstReminder: {
      enabled: {
        type: Boolean,
        default: true
      },
      daysBeforeDue: {
        type: Number,
        default: 1,
        min: [0, 'Days cannot be negative'],
        max: [30, 'Maximum 30 days before due']
      },
      time: {
        type: String,
        default: '09:00',
        match: [/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, 'Time format HH:MM required']
      }
    },
    secondReminder: {
      enabled: {
        type: Boolean,
        default: true
      },
      daysAfterDue: {
        type: Number,
        default: 7,
        min: [1, 'Minimum 1 day after due'],
        max: [90, 'Maximum 90 days after due']
      },
      time: {
        type: String,
        default: '09:00'
      }
    },
    finalReminder: {
      enabled: {
        type: Boolean,
        default: true
      },
      daysAfterDue: {
        type: Number,
        default: 14,
        min: [2, 'Minimum 2 days after due'],
        max: [180, 'Maximum 180 days after due']
      },
      time: {
        type: String,
        default: '09:00'
      }
    }
  },
  notificationPreferences: {
    channels: {
      type: [String],
      enum: ['email', 'sms', 'in-app'],
      default: ['email']
    },
    frequency: {
      type: String,
      enum: ['immediate', 'daily', 'weekly'],
      default: 'immediate'
    },
    enablePaymentNotifications: {
      type: Boolean,
      default: true
    },
    enableInvoiceNotifications: {
      type: Boolean,
      default: true
    },
    enableSystemNotifications: {
      type: Boolean,
      default: true
    }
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
  lastValidatedAt: Date
});

// Indexes
paymentSettingsSchema.index({ userId: 1 }, { unique: true, sparse: true });
paymentSettingsSchema.index({ lastValidatedAt: 1 });

paymentSettingsSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Update timestamp on save
paymentSettingsSchema.pre('save', function(next) {
  if (!this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('PaymentSettings', paymentSettingsSchema);
