# MongoDB Schema Implementation & Backend Integration Guide

**Document Version:** 1.0  
**Date:** January 22, 2026  
**Schema Version:** 2.1 (Production Ready with 8 Gap Fixes)  
**Status:** Ready for Implementation

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [MongoDB Setup](#mongodb-setup)
3. [Schema Initialization](#schema-initialization)
4. [Backend Connection](#backend-connection)
5. [Service Layer Implementation](#service-layer-implementation)
6. [API Routes](#api-routes)
7. [Validation & Middleware](#validation--middleware)
8. [Testing](#testing)
9. [Deployment](#deployment)

---

## Prerequisites

### Required Software
- **Node.js:** v18+ (LTS recommended)
- **MongoDB:** v5.0+ (with ACID transaction support)
- **npm/yarn:** Latest version
- **Postman or similar:** For API testing

### Required npm Packages
```bash
npm install \
  mongoose@7.x \
  express@4.x \
  dotenv@16.x \
  bcryptjs@2.x \
  jsonwebtoken@9.x \
  joi@17.x \
  cors@2.x \
  helmet@7.x \
  morgan@1.x \
  node-cron@3.x \
  crypto-js@4.x
```

### Optional (Recommended for Production)
```bash
npm install \
  winston@3.x \           # Logging
  redis@4.x \             # Caching
  bull@4.x \              # Job queue
  compression@1.x         # Response compression
```

---

## MongoDB Setup

### Step 1: Local MongoDB Installation

**Option A: macOS (Homebrew)**
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community

# Verify installation
mongosh --version
```

**Option B: Docker (Recommended)**
```bash
# Pull MongoDB image
docker pull mongo:latest

# Run MongoDB container
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  -v mongo-data:/data/db \
  mongo:latest

# Verify
docker logs mongodb
```

**Option C: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string: `mongodb+srv://user:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority`

### Step 2: Create Database

```bash
# Connect to MongoDB
mongosh

# Create database
use invoicegenex

# Verify
show databases
```

### Step 3: Create Admin User (for security)

```javascript
// In mongosh
db.createUser({
  user: "invoicegenex_user",
  pwd: "your_secure_password_here",
  roles: [
    {
      role: "readWrite",
      db: "invoicegenex"
    }
  ]
})

// Verify
db.getUser("invoicegenex_user")
```

---

## Schema Initialization

### Step 1: Create `.env` File

```env
# MongoDB Connection
MONGODB_URI=mongodb://invoicegenex_user:your_secure_password@localhost:27017/invoicegenex
# OR for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://invoicegenex_user:password@cluster.mongodb.net/invoicegenex?retryWrites=true&w=majority

# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your_jwt_secret_key_here_min_32_chars_long
JWT_EXPIRE=24h

# Encryption
ENCRYPTION_KEY=your_encryption_key_32_chars_here
ENCRYPTION_IV=your_iv_16_chars_here

# Email (for reminders)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Stripe (optional)
STRIPE_API_KEY=pk_test_your_stripe_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret

# Logging
LOG_LEVEL=info
```

### Step 2: Create Database Connection File

**File: `src/config/database.js`**

```javascript
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Enable transaction support (requires MongoDB 4.0+)
    if (process.env.NODE_ENV === 'production') {
      mongoose.set('transactionAsyncLocalStorage', true);
    }

    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

### Step 3: Create Mongoose Schema Models

Create individual schema files in `src/models/` directory.

**File: `src/models/User.js`**

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    maxlength: 255
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 6,
    select: false // Don't return by default
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    maxlength: 100
  },
  plan: {
    type: String,
    enum: ['free', 'pro', 'enterprise'],
    default: 'free'
  },
  companyName: {
    type: String,
    maxlength: 200
  },
  companyLogo: String,
  companyAddress: {
    type: String,
    maxlength: 500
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
    maxlength: 50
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

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Always exclude deleted records
userSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

// Index creation
userSchema.index({ email: 1 }, { unique: true, sparse: true });
userSchema.index({ createdAt: 1 });
userSchema.index({ isDeleted: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ signupSource: 1 });

module.exports = mongoose.model('User', userSchema);
```

**File: `src/models/Client.js`**

```javascript
const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  clientName: {
    type: String,
    required: [true, 'Client name is required'],
    maxlength: 200
  },
  primaryEmail: {
    type: String,
    required: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    lowercase: true
  },
  primaryPhone: {
    type: String,
    match: [/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone format']
  },
  alternateEmail: {
    type: String,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    lowercase: true
  },
  alternatePhone: {
    type: String,
    match: [/^\+?[\d\s\-()]{7,20}$/, 'Invalid phone format']
  },
  address: {
    type: String,
    maxlength: 500
  },
  city: {
    type: String,
    maxlength: 100
  },
  state: {
    type: String,
    maxlength: 100
  },
  zipCode: {
    type: String,
    maxlength: 20
  },
  country: {
    type: String,
    match: [/^[A-Z]{2}$/, 'Country must be ISO 3166-1 alpha-2 code']
  },
  companyName: {
    type: String,
    maxlength: 200
  },
  taxId: {
    type: String,
    maxlength: 50
  },
  notes: {
    type: String,
    maxlength: 2000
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
      required: true
    },
    email: {
      type: String,
      required: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email']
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

// Compound unique index - FIX #3
clientSchema.index({ userId: 1, primaryEmail: 1 }, { unique: true, sparse: true });
clientSchema.index({ userId: 1, alternateEmail: 1 }, { unique: true, sparse: true });
clientSchema.index({ userId: 1 });
clientSchema.index({ userId: 1, isDeleted: 1 });
clientSchema.index({ userId: 1, 'relationship.status': 1 });

clientSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

module.exports = mongoose.model('Client', clientSchema);
```

**File: `src/models/Invoice.js`**

```javascript
const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  invoiceNumber: {
    type: String,
    required: true,
    maxlength: 50
  },
  invoiceDate: {
    type: Date,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  items: [{
    _id: mongoose.Schema.Types.ObjectId,
    description: {
      type: String,
      required: true,
      maxlength: 1000
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.001
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0
    },
    taxRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    taxName: String
  }],
  itemsCount: {
    type: Number,
    default: 0
  },
  discountType: {
    type: String,
    enum: ['amount', 'percentage']
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  discountPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  discountDescription: {
    type: String,
    maxlength: 200
  },
  currency: {
    type: String,
    default: 'USD'
  },
  exchangeRate: {
    type: Number,
    default: 1,
    min: 0
  },
  paymentTerms: {
    type: String,
    enum: ['due_on_receipt', 'net_15', 'net_30', 'net_45', 'net_60'],
    default: 'net_30'
  },
  paidAmount: {
    type: Number,
    default: 0,
    min: 0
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
    maxlength: 10000
  },
  internalNotes: {
    type: String,
    maxlength: 5000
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

invoiceSchema.query.notDeleted = function() {
  return this.where({ isDeleted: false });
};

module.exports = mongoose.model('Invoice', invoiceSchema);
```

**Create similar models for:** Payment, EmailTemplate, InvoiceTemplate, PaymentSettings, Subscription, AuditLog, Session, NotificationLog, EarlyAccessSignup, RecurringInvoice

---

## Backend Connection

### Step 1: Create Main Server File

**File: `src/server.js`**

```javascript
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
require('dotenv').config();

const connectDB = require('./config/database');

// Initialize app
const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // CORS
app.use(morgan('combined')); // Logging
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Connect to MongoDB
connectDB();

// Routes (we'll add these next)
app.use('/api/users', require('./routes/users'));
app.use('/api/clients', require('./routes/clients'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/templates/email', require('./routes/emailTemplates'));
app.use('/api/templates/invoice', require('./routes/invoiceTemplates'));
app.use('/api/settings', require('./routes/settings'));
app.use('/api/subscriptions', require('./routes/subscriptions'));

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message,
      status: err.status || 500
    }
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n✅ Server running on http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log('');
});

module.exports = app;
```

### Step 2: Create Package.json Scripts

**Update `package.json`:**

```json
{
  "name": "invoicegenex-backend",
  "version": "1.0.0",
  "description": "InvoiceGenex backend API",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest --coverage",
    "lint": "eslint src/",
    "db:setup": "node src/scripts/initializeDatabase.js",
    "db:seed": "node src/scripts/seedDatabase.js"
  },
  "keywords": ["invoice", "payment", "mongodb"],
  "author": "Your Name",
  "license": "MIT",
  "dependencies": {
    "mongoose": "^7.0.0",
    "express": "^4.18.0",
    "dotenv": "^16.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "joi": "^17.9.0",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "morgan": "^1.10.0",
    "node-cron": "^3.0.2",
    "crypto-js": "^4.1.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22",
    "jest": "^29.5.0",
    "supertest": "^6.3.3"
  }
}
```

---

## Service Layer Implementation

### Step 1: Create Base Service

**File: `src/services/BaseService.js`**

```javascript
class BaseService {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    try {
      const document = new this.model(data);
      return await document.save();
    } catch (error) {
      throw new Error(`Error creating document: ${error.message}`);
    }
  }

  async findById(id) {
    try {
      return await this.model.findById(id).notDeleted();
    } catch (error) {
      throw new Error(`Error finding document: ${error.message}`);
    }
  }

  async findAll(userId, filters = {}) {
    try {
      const query = { userId, isDeleted: false, ...filters };
      return await this.model.find(query);
    } catch (error) {
      throw new Error(`Error finding documents: ${error.message}`);
    }
  }

  async update(id, data) {
    try {
      return await this.model.findByIdAndUpdate(
        id,
        { ...data, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`Error updating document: ${error.message}`);
    }
  }

  async softDelete(id) {
    try {
      return await this.model.findByIdAndUpdate(
        id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
    } catch (error) {
      throw new Error(`Error deleting document: ${error.message}`);
    }
  }

  async hardDelete(id) {
    try {
      return await this.model.findByIdAndDelete(id);
    } catch (error) {
      throw new Error(`Error permanently deleting document: ${error.message}`);
    }
  }
}

module.exports = BaseService;
```

### Step 2: Create User Service

**File: `src/services/UserService.js`**

```javascript
const BaseService = require('./BaseService');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

class UserService extends BaseService {
  constructor() {
    super(User);
  }

  async register(userData) {
    // Validate email doesn't exist
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Create user
    const user = new User({
      ...userData,
      verificationToken,
      verificationTokenExpires
    });

    await user.save();

    // TODO: Send verification email

    return {
      id: user._id,
      email: user.email,
      name: user.name,
      message: 'Registration successful. Please verify your email.'
    };
  }

  async login(email, password) {
    // Find user and include password
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Update login history
    user.loginHistory.push({
      loginAt: new Date(),
      ipAddress: '127.0.0.1', // Would come from req.ip in route
      success: true
    });
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE }
    );

    return {
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        plan: user.plan
      }
    };
  }

  async verifyEmail(token) {
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: new Date() }
    });

    if (!user) {
      throw new Error('Invalid or expired verification token');
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();

    return { message: 'Email verified successfully' };
  }

  async requestPasswordReset(email) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('User not found');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    // TODO: Send reset email with token

    return { message: 'Reset email sent' };
  }

  async resetPassword(token, newPassword) {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });

    if (!user) {
      throw new Error('Invalid or expired reset token');
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return { message: 'Password reset successful' };
  }
}

module.exports = new UserService();
```

### Step 3: Create Invoice Service

**File: `src/services/InvoiceService.js`**

```javascript
const BaseService = require('./BaseService');
const Invoice = require('../models/Invoice');
const Client = require('../models/Client');

class InvoiceService extends BaseService {
  constructor() {
    super(Invoice);
  }

  // ❗ FIX #1: All calculations at application level, never in database
  calculateInvoiceTotals(invoice) {
    if (!invoice.items || invoice.items.length === 0) {
      return {
        subtotal: 0,
        taxAmount: 0,
        discountAmount: 0,
        totalAmount: 0,
        balanceAmount: 0
      };
    }

    // Calculate subtotal
    const subtotal = invoice.items.reduce((sum, item) => 
      sum + (item.quantity * item.unitPrice), 0
    );

    // Calculate tax
    const taxAmount = invoice.items.reduce((sum, item) => 
      sum + (item.quantity * item.unitPrice * (item.taxRate || 0) / 100), 0
    );

    // Calculate discount (FIX #2: Only one type)
    let discountAmount = 0;
    if (invoice.discountType === 'amount') {
      discountAmount = invoice.discountAmount || 0;
    } else if (invoice.discountType === 'percentage') {
      discountAmount = subtotal * ((invoice.discountPercentage || 0) / 100);
    }

    const totalAmount = Math.max(0, subtotal + taxAmount - discountAmount);
    const balanceAmount = Math.max(0, totalAmount - (invoice.paidAmount || 0));

    return {
      subtotal: parseFloat(subtotal.toFixed(2)),
      taxAmount: parseFloat(taxAmount.toFixed(2)),
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      balanceAmount: parseFloat(balanceAmount.toFixed(2))
    };
  }

  async createInvoice(userId, invoiceData) {
    // Validate discount mutual exclusivity (FIX #2)
    if (invoiceData.discountAmount > 0 && invoiceData.discountPercentage > 0) {
      throw new Error('Cannot set both discount amount and percentage');
    }

    // Validate items count (FIX #5)
    if (invoiceData.items && invoiceData.items.length > 100) {
      throw new Error('Maximum 100 items per invoice. Use InvoiceItems collection for larger sets.');
    }

    // Validate client exists
    const client = await Client.findById(invoiceData.clientId);
    if (!client) {
      throw new Error('Client not found');
    }

    // Set item count (FIX #5)
    const invoiceWithCount = {
      ...invoiceData,
      userId,
      itemsCount: invoiceData.items?.length || 0
    };

    const invoice = new Invoice(invoiceWithCount);
    await invoice.save();

    // Update client stats
    await Client.findByIdAndUpdate(
      invoiceData.clientId,
      {
        $inc: { invoiceCount: 1 },
        lastInvoiceDate: new Date()
      }
    );

    return invoice;
  }

  async updateInvoiceStatus(invoiceId) {
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    const { totalAmount } = this.calculateInvoiceTotals(invoice);
    const balanceAmount = totalAmount - (invoice.paidAmount || 0);
    const now = new Date();

    // Determine new status
    let newStatus = invoice.status;

    if (balanceAmount <= 0 && invoice.paidAmount > 0) {
      newStatus = 'paid';
      if (!invoice.paidAt) invoice.paidAt = now;
    } else if (invoice.paidAmount > 0) {
      newStatus = 'partially_paid';
    } else if (now > invoice.dueDate && invoice.status !== 'paid') {
      newStatus = 'overdue';
      if (!invoice.overdueAt) invoice.overdueAt = now;
    } else if (invoice.sentAt) {
      newStatus = 'pending_payment';
    }

    invoice.status = newStatus;
    invoice.updatedAt = now;
    await invoice.save();

    return invoice;
  }

  async sendInvoice(invoiceId, recipientEmail) {
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    if (invoice.status === 'draft') {
      invoice.status = 'sent';
      invoice.sentAt = new Date();
    }

    // TODO: Send email to recipient

    await invoice.save();
    return invoice;
  }
}

module.exports = new InvoiceService();
```

---

## API Routes

### Step 1: User Routes

**File: `src/routes/users.js`**

```javascript
const express = require('express');
const router = express.Router();
const userService = require('../services/UserService');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validation');
const Joi = require('joi');

// Register
router.post('/register', async (req, res) => {
  try {
    // Validation
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().min(6).required(),
      name: Joi.string().max(100).required(),
      companyName: Joi.string().max(200)
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const result = await userService.register(value);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      password: Joi.string().required()
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const result = await userService.login(value.email, value.password);
    res.status(200).json(result);
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

// Get profile (protected)
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await userService.findById(req.user.userId);
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify email
router.post('/verify-email', async (req, res) => {
  try {
    const result = await userService.verifyEmail(req.body.token);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
```

### Step 2: Invoice Routes

**File: `src/routes/invoices.js`**

```javascript
const express = require('express');
const router = express.Router();
const invoiceService = require('../services/InvoiceService');
const { authenticate } = require('../middleware/auth');

// Create invoice
router.post('/', authenticate, async (req, res) => {
  try {
    // Validate discount mutual exclusivity (FIX #2)
    if (req.body.discountAmount && req.body.discountPercentage) {
      return res.status(400).json({
        error: 'Cannot set both discount amount and percentage. Use discountType field.'
      });
    }

    // Validate items count (FIX #5)
    if (req.body.items && req.body.items.length > 100) {
      return res.status(400).json({
        error: 'Maximum 100 items per invoice. Use separate InvoiceItems collection for larger sets.'
      });
    }

    const invoice = await invoiceService.createInvoice(req.user.userId, req.body);
    
    // Calculate totals (FIX #1)
    const totals = invoiceService.calculateInvoiceTotals(invoice);
    
    res.status(201).json({
      invoice,
      calculations: totals
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get invoices
router.get('/', authenticate, async (req, res) => {
  try {
    const invoices = await invoiceService.findAll(req.user.userId, {
      status: req.query.status
    });

    // Attach calculated totals to each invoice
    const invoicesWithTotals = invoices.map(inv => ({
      invoice: inv,
      totals: invoiceService.calculateInvoiceTotals(inv)
    }));

    res.status(200).json(invoicesWithTotals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get invoice by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const invoice = await invoiceService.findById(req.params.id);
    if (!invoice || invoice.userId.toString() !== req.user.userId) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const totals = invoiceService.calculateInvoiceTotals(invoice);

    res.status(200).json({ invoice, totals });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update invoice
router.put('/:id', authenticate, async (req, res) => {
  try {
    const invoice = await invoiceService.findById(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Prevent editing after sent
    if (invoice.status !== 'draft') {
      return res.status(400).json({
        error: 'Cannot edit invoice after it has been sent. Create a new invoice instead.'
      });
    }

    const updated = await invoiceService.update(req.params.id, req.body);
    const totals = invoiceService.calculateInvoiceTotals(updated);

    res.status(200).json({ invoice: updated, totals });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Send invoice
router.post('/:id/send', authenticate, async (req, res) => {
  try {
    const invoice = await invoiceService.sendInvoice(
      req.params.id,
      req.body.recipientEmail
    );
    res.status(200).json(invoice);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Soft delete invoice
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const deleted = await invoiceService.softDelete(req.params.id);
    res.status(200).json({ message: 'Invoice deleted', invoice: deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
```

---

## Validation & Middleware

### Step 1: Authentication Middleware

**File: `src/middleware/auth.js`**

```javascript
const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = { authenticate };
```

### Step 2: Validation Middleware

**File: `src/middleware/validation.js`**

```javascript
const Joi = require('joi');

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: error.details[0].message
      });
    }
    req.validatedData = value;
    next();
  };
};

module.exports = { validateRequest };
```

---

## Testing

### Step 1: Database Initialization Script

**File: `src/scripts/initializeDatabase.js`**

```javascript
const mongoose = require('mongoose');
const User = require('../models/User');
const Client = require('../models/Client');
const Invoice = require('../models/Invoice');
require('dotenv').config();

const initializeDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ Connected to MongoDB');

    // Create indexes
    console.log('🔄 Creating indexes...');
    
    // Users indexes
    await User.collection.createIndex({ email: 1 }, { unique: true, sparse: true });
    await User.collection.createIndex({ createdAt: 1 });
    await User.collection.createIndex({ isDeleted: 1 });
    await User.collection.createIndex({ isActive: 1 });
    await User.collection.createIndex({ signupSource: 1 });

    // Clients indexes
    await Client.collection.createIndex({ userId: 1, primaryEmail: 1 }, { unique: true, sparse: true });
    await Client.collection.createIndex({ userId: 1 });
    await Client.collection.createIndex({ userId: 1, isDeleted: 1 });

    // Invoices indexes
    await Invoice.collection.createIndex({ userId: 1, invoiceNumber: 1 }, { unique: true });
    await Invoice.collection.createIndex({ userId: 1, status: 1 });
    await Invoice.collection.createIndex({ dueDate: 1, status: 1 });

    console.log('✅ Indexes created successfully');

    // Verify schema
    console.log('✅ Database initialized successfully!');
    console.log('\n📋 Schema ready for implementation');

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

initializeDatabase();
```

### Step 2: Run Initialization

```bash
# Install dependencies
npm install

# Initialize database
npm run db:setup

# Start development server
npm run dev
```

---

## Deployment

### Step 1: Prepare for Production

**File: `.env.production`**

```env
MONGODB_URI=mongodb+srv://user:pass@prod-cluster.mongodb.net/invoicegenex?retryWrites=true&w=majority
NODE_ENV=production
PORT=5000
JWT_SECRET=your_production_secret_key_here
ENCRYPTION_KEY=your_production_encryption_key
LOG_LEVEL=warn
```

### Step 2: Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create app
heroku create invoicegenex-api

# Set environment variables
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Step 3: MongoDB Atlas Backup

```bash
# Enable automated backups in MongoDB Atlas console
# Settings → Backup & Restore → Enable Continuous Backup

# Manual backup
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/invoicegenex" --out=./backup
```

---

## Quick Start Checklist

- [ ] Install Node.js v18+
- [ ] Install MongoDB v5.0+
- [ ] Clone repository
- [ ] Run `npm install`
- [ ] Create `.env` file with MongoDB URI
- [ ] Run `npm run db:setup` to initialize database
- [ ] Run `npm run dev` to start server
- [ ] Test with Postman: `GET http://localhost:5000/health`
- [ ] Create first user: `POST http://localhost:5000/api/users/register`
- [ ] Test invoice creation with JWT token

---

## Troubleshooting

### MongoDB Connection Issues

```bash
# Check MongoDB is running
mongosh

# Verify connection string format
# mongodb://user:password@localhost:27017/dbname
# mongodb+srv://user:password@cluster.mongodb.net/dbname
```

### JWT Token Issues

```javascript
// If token expired, request new one
POST /api/users/login

// Include token in headers
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

### Schema Validation Errors

- All validation is application-level (FIX #1)
- Never validate in MongoDB $jsonSchema
- Always compute totals before database operations

---

## Next Steps

1. **Implement all 13 collections** with models and services
2. **Create REST API endpoints** for each collection
3. **Add authentication & authorization** checks
4. **Implement batch jobs** (overdue detection, reminder scheduling)
5. **Connect frontend React app** to backend APIs
6. **Set up CI/CD pipeline** for automated testing
7. **Deploy to production** on Heroku/AWS/DigitalOcean

---

**Document Status:** Complete  
**Last Updated:** January 22, 2026  
**Schema Version:** 2.1 (Production Ready)
