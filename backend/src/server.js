require('express-async-errors');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const dotenv = require('dotenv');
require('dotenv').config();

const { connectDB } = require('./config/database');
const { errorHandler } = require('./middleware/errorHandler');

// Initialize app
const app = express();

// ======================
// MIDDLEWARE
// ======================

// Security & Parsing
app.use(helmet()); // Security headers
app.use(compression()); // Response compression
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Logging
app.use(morgan(':method :url :status :response-time ms'));

// ======================
// DATABASE CONNECTION
// ======================

connectDB().catch(err => {
  console.error('Failed to connect to database:', err);
  process.exit(1);
});

// ======================
// ROUTES
// ======================

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// API Routes
const userRoutes = require('./routes/users');
const clientRoutes = require('./routes/clients');
const invoiceRoutes = require('./routes/invoices');
const paymentRoutes = require('./routes/payments');
const emailTemplateRoutes = require('./routes/emailTemplates');
const invoiceTemplateRoutes = require('./routes/invoiceTemplates');
const settingsRoutes = require('./routes/settings');
const subscriptionRoutes = require('./routes/subscriptions');

app.use('/api/users', userRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/templates/email', emailTemplateRoutes);
app.use('/api/templates/invoice', invoiceTemplateRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// API Documentation
app.get('/api/docs', (req, res) => {
  res.json({
    title: 'InvoiceGenex API',
    version: '1.0.0',
    baseUrl: 'http://localhost:5000/api',
    endpoints: {
      auth: [
        'POST /users/register - Create new account',
        'POST /users/login - Login to account',
        'POST /users/verify-email - Verify email',
        'POST /users/request-password-reset - Request password reset',
        'POST /users/reset-password - Reset password'
      ],
      users: [
        'GET /users/profile - Get user profile',
        'PUT /users/profile - Update user profile'
      ],
      clients: [
        'GET /clients - List all clients',
        'POST /clients - Create client',
        'GET /clients/:id - Get client details',
        'PUT /clients/:id - Update client',
        'DELETE /clients/:id - Delete client'
      ],
      invoices: [
        'GET /invoices - List invoices',
        'POST /invoices - Create invoice',
        'GET /invoices/:id - Get invoice details',
        'PUT /invoices/:id - Update invoice',
        'POST /invoices/:id/send - Send invoice',
        'DELETE /invoices/:id - Delete invoice'
      ],
      payments: [
        'GET /payments - List payments',
        'POST /payments - Record payment',
        'GET /payments/:id - Get payment details',
        'POST /payments/:id/refund - Refund payment'
      ]
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// ======================
// ERROR HANDLING
// ======================

app.use(errorHandler);

// ======================
// SERVER START
// ======================

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log('\n');
  console.log('╔════════════════════════════════════════╗');
  console.log('║     InvoiceGenex Backend API v1.0      ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n✅ Server running on http://localhost:${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`📚 Database: ${process.env.MONGODB_URI?.split('/').pop()?.split('?')[0]}`);
  console.log(`📖 API Docs: http://localhost:${PORT}/api/docs\n`);
});

// Graceful shutdown
const shutdown = () => {
  console.log('\n\n🔌 Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = app;
