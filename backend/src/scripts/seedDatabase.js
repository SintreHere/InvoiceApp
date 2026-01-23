const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcryptjs = require('bcryptjs');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import models
const User = require('../models/User');
const Client = require('../models/Client');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');
const EmailTemplate = require('../models/EmailTemplate');
const InvoiceTemplate = require('../models/InvoiceTemplate');
const PaymentSettings = require('../models/PaymentSettings');
const Session = require('../models/Session');
const AuditLog = require('../models/AuditLog');
const NotificationLog = require('../models/NotificationLog');
const EarlyAccessSignup = require('../models/EarlyAccessSignup');
const RecurringInvoice = require('../models/RecurringInvoice');

// Fake data generators
const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emma', 'Robert', 'Lisa', 'James', 'Mary'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
const companyNames = ['Acme Corp', 'Tech Solutions', 'Digital Innovations', 'Global Enterprises', 'Smart Systems', 'Future Tech', 'Cloud Services', 'Data Analytics Inc', 'Design Studio', 'Marketing Pro'];
const services = ['Consulting', 'Software Development', 'Web Design', 'Graphic Design', 'Content Writing', 'SEO Services', 'Marketing', 'Photography', 'Video Production', 'Training'];
const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose'];
const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA', 'TX', 'CA', 'TX', 'CA'];

function getRandomElement(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEmail() {
  return `user${Math.floor(Math.random() * 100000)}@example.com`;
}

function generateInvoiceNumber(userId, index) {
  return `INV-${userId.toString().slice(-4)}-${String(index).padStart(5, '0')}`;
}

async function seedDatabase() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/invoicegenex';
    
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('\n🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Client.deleteMany({});
    await Invoice.deleteMany({});
    await Payment.deleteMany({});
    await Subscription.deleteMany({});
    await EmailTemplate.deleteMany({});
    await InvoiceTemplate.deleteMany({});
    await PaymentSettings.deleteMany({});
    await Session.deleteMany({});
    await AuditLog.deleteMany({});
    await NotificationLog.deleteMany({});
    await EarlyAccessSignup.deleteMany({});
    await RecurringInvoice.deleteMany({});
    console.log('✅ Cleared existing data');

    // Create 100 users
    console.log('\n👥 Creating 100 users...');
    const users = [];
    for (let i = 0; i < 100; i++) {
      const firstName = getRandomElement(firstNames);
      const lastName = getRandomElement(lastNames);
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
      
      const user = await User.create({
        email: email,
        password: 'SecurePassword123!',
        name: `${firstName} ${lastName}`,
        companyName: getRandomElement(companyNames),
        isActive: true,
        signupSource: ['web', 'mobile', 'email', 'referral'][Math.floor(Math.random() * 4)],
        loginHistory: [
          {
            timestamp: new Date(),
            ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
            userAgent: 'Mozilla/5.0...',
            success: true
          }
        ]
      });
      users.push(user);
    }
    console.log(`✅ Created ${users.length} users`);

    // Create 10-15 clients per user (1000-1500 total clients)
    console.log('\n🏢 Creating clients...');
    let clientCount = 0;
    const clients = [];
    
    for (const user of users) {
      const clientsPerUser = 10 + Math.floor(Math.random() * 6);
      for (let i = 0; i < clientsPerUser; i++) {
        const companyName = getRandomElement(companyNames) + ` ${i}`;
        const client = await Client.create({
          userId: user._id,
          clientName: companyName,
          primaryEmail: `contact-${companyName.toLowerCase().replace(/\s+/g, '-')}@company.com`,
          alternateEmail: `billing-${companyName.toLowerCase().replace(/\s+/g, '-')}@company.com`,
          phone: `+1-555-${Math.floor(Math.random() * 9000) + 1000}`,
          website: `https://${companyName.toLowerCase().replace(/\s+/g, '')}.com`,
          address: `${Math.floor(Math.random() * 9000) + 1000} Business St`,
          city: getRandomElement(cities),
          state: getRandomElement(states),
          zipCode: String(Math.floor(Math.random() * 90000) + 10000),
          country: 'USA',
          contactPeople: [
            {
              name: `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`,
              email: `contact@${companyName.toLowerCase().replace(/\s+/g, '')}.com`,
              phone: `+1-555-${Math.floor(Math.random() * 9000) + 1000}`,
              role: 'Decision Maker'
            }
          ],
          type: ['business', 'individual'][Math.floor(Math.random() * 2)],
          relationshipStatus: ['active', 'inactive', 'prospect'][Math.floor(Math.random() * 3)],
          invoiceCount: 0,
          totalInvoiceAmount: 0
        });
        clients.push(client);
        clientCount++;
      }
    }
    console.log(`✅ Created ${clientCount} clients`);

    // Create invoices and payments (total ~1000 transactions)
    console.log('\n📄 Creating invoices and payments (transactions)...');
    let invoiceCount = 0;
    let paymentCount = 0;
    const invoices = [];

    for (const user of users) {
      const userClients = clients.filter(c => c.userId.equals(user._id));
      const invoicesPerUser = Math.floor(10 + Math.random() * 15);

      for (let i = 0; i < invoicesPerUser; i++) {
        const client = getRandomElement(userClients);
        const itemCount = 1 + Math.floor(Math.random() * 8);
        const items = [];
        let subtotal = 0;

        for (let j = 0; j < itemCount; j++) {
          const quantity = 1 + Math.floor(Math.random() * 20);
          const unitPrice = Math.floor(Math.random() * 500) + 50;
          const taxRate = [0, 5, 10, 15][Math.floor(Math.random() * 4)];
          const lineTotal = quantity * unitPrice;

          items.push({
            description: `${getRandomElement(services)} - Item ${j + 1}`,
            quantity,
            unitPrice,
            taxRate
          });

          subtotal += lineTotal;
        }

        const discountType = Math.random() > 0.5 ? 'percentage' : null;
        let discountAmount = 0;
        let discountPercentage = 0;

        if (discountType === 'percentage' && Math.random() > 0.5) {
          discountPercentage = Math.floor(Math.random() * 15) + 5;
        }

        const issueDate = new Date();
        issueDate.setDate(issueDate.getDate() - Math.floor(Math.random() * 60));
        const dueDate = new Date(issueDate);
        dueDate.setDate(dueDate.getDate() + 30);

        const invoice = await Invoice.create({
          userId: user._id,
          clientId: client._id,
          invoiceNumber: generateInvoiceNumber(user._id, i),
          issueDate,
          dueDate,
          items,
          itemsCount: items.length,
          discountType,
          discountPercentage,
          status: ['draft', 'sent', 'pending_payment', 'paid', 'overdue'][Math.floor(Math.random() * 5)],
          notes: `Invoice for ${client.clientName}`,
          changeHistory: [
            {
              timestamp: issueDate,
              changedBy: user._id,
              action: 'CREATE',
              changes: { status: 'draft' }
            }
          ]
        });

        invoices.push(invoice);
        invoiceCount++;

        // Create payment if invoice status is paid or partially paid
        if (['paid', 'pending_payment', 'overdue'].includes(invoice.status)) {
          const paymentAmount = Math.floor(subtotal * (0.5 + Math.random() * 0.5));
          
          const payment = await Payment.create({
            userId: user._id,
            invoiceId: invoice._id,
            amount: paymentAmount,
            paymentDate: new Date(),
            paymentMethod: ['stripe', 'paypal', 'bank_transfer'][Math.floor(Math.random() * 3)],
            status: invoice.status === 'paid' ? 'completed' : 'pending',
            provider: 'stripe',
            providerTransactionId: `txn_${Math.random().toString(36).substring(7)}`,
            refunds: []
          });

          paymentCount++;

          // Create notification log for payment
          await NotificationLog.create({
            userId: user._id,
            invoiceId: invoice._id,
            paymentId: payment._id,
            type: 'payment_received',
            channel: 'email',
            recipient: user.email,
            subject: `Payment Received - ${invoice.invoiceNumber}`,
            content: `Payment of $${paymentAmount} received for invoice ${invoice.invoiceNumber}`,
            status: 'delivered',
            sentAt: new Date(),
            deliveredAt: new Date()
          });
        }
      }
    }
    console.log(`✅ Created ${invoiceCount} invoices`);
    console.log(`✅ Created ${paymentCount} payments`);

    // Create subscriptions for users
    console.log('\n💳 Creating subscriptions...');
    let subscriptionCount = 0;
    for (const user of users) {
      if (Math.random() > 0.3) { // 70% of users have subscriptions
        const subscription = await Subscription.create({
          userId: user._id,
          planType: ['free', 'pro', 'enterprise'][Math.floor(Math.random() * 3)],
          billingCycle: 'monthly',
          status: ['active', 'paused', 'cancelled'][Math.floor(Math.random() * 3)],
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          paymentHistory: [
            {
              date: new Date(),
              amount: [29.99, 99.99, 299.99][Math.floor(Math.random() * 3)],
              status: 'completed'
            }
          ]
        });
        subscriptionCount++;
      }
    }
    console.log(`✅ Created ${subscriptionCount} subscriptions`);

    // Create email templates
    console.log('\n✉️  Creating email templates...');
    const emailTemplates = [
      {
        userId: users[0]._id,
        templateType: 'invoice',
        name: 'Standard Invoice',
        subject: 'Invoice {{invoiceNumber}}',
        htmlContent: '<p>Dear {{clientName}},</p><p>Please find attached your invoice {{invoiceNumber}} for ${{totalAmount}}.</p>',
        variables: ['invoiceNumber', 'clientName', 'totalAmount'],
        isDefault: true
      },
      {
        userId: users[0]._id,
        templateType: 'payment_reminder',
        name: 'Payment Reminder',
        subject: 'Payment Reminder - {{invoiceNumber}}',
        htmlContent: '<p>This is a reminder about invoice {{invoiceNumber}} due on {{dueDate}}.</p>',
        variables: ['invoiceNumber', 'dueDate'],
        isDefault: true
      },
      {
        userId: users[0]._id,
        templateType: 'payment_received',
        name: 'Payment Confirmation',
        subject: 'Payment Received',
        htmlContent: '<p>Thank you for your payment of ${{amount}}.</p>',
        variables: ['amount'],
        isDefault: true
      }
    ];

    for (const template of emailTemplates) {
      await EmailTemplate.create(template);
    }
    console.log(`✅ Created ${emailTemplates.length} email templates`);

    // Create invoice templates
    console.log('\n🎨 Creating invoice templates...');
    const invoiceTemplates = [
      {
        userId: users[0]._id,
        templateType: 'standard',
        name: 'Modern Design',
        description: 'Clean and modern invoice design',
        colorScheme: '#2563eb',
        fontFamily: 'Arial',
        logoUrl: 'https://example.com/logo.png',
        isDefault: true
      },
      {
        userId: users[0]._id,
        templateType: 'minimal',
        name: 'Minimal Design',
        description: 'Simple and minimal invoice design',
        colorScheme: '#000000',
        fontFamily: 'Helvetica',
        logoUrl: null,
        isDefault: false
      }
    ];

    for (const template of invoiceTemplates) {
      await InvoiceTemplate.create(template);
    }
    console.log(`✅ Created ${invoiceTemplates.length} invoice templates`);

    // Create payment settings
    console.log('\n⚙️  Creating payment settings...');
    for (const user of users.slice(0, 10)) {
      await PaymentSettings.create({
        userId: user._id,
        bankAccountDetails: {
          accountHolder: user.name,
          accountNumber: '****1234',
          routingNumber: '021000021',
          bankName: 'Sample Bank',
          accountType: 'checking'
        },
        automaticReminders: {
          firstReminder: 7,
          secondReminder: 14,
          finalReminder: 21
        },
        notificationPreferences: {
          emailNotifications: true,
          smsNotifications: false,
          pushNotifications: true,
          notificationFrequency: 'immediate'
        }
      });
    }
    console.log(`✅ Created payment settings for sample users`);

    // Create audit logs
    console.log('\n📋 Creating audit logs...');
    for (const invoice of invoices.slice(0, 50)) {
      await AuditLog.create({
        entityType: 'Invoice',
        entityId: invoice._id,
        userId: invoice.userId,
        action: 'CREATE',
        actionCategory: 'create',
        changes: {
          status: { old: null, new: invoice.status }
        },
        timestamp: invoice.createdAt,
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0'
      });
    }
    console.log(`✅ Created audit logs`);

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 DATABASE SEEDING COMPLETE');
    console.log('='.repeat(60));
    console.log(`Users: ${users.length}`);
    console.log(`Clients: ${clientCount}`);
    console.log(`Invoices: ${invoiceCount}`);
    console.log(`Payments (Transactions): ${paymentCount}`);
    console.log(`Subscriptions: ${subscriptionCount}`);
    console.log(`Email Templates: ${emailTemplates.length}`);
    console.log(`Invoice Templates: ${invoiceTemplates.length}`);
    console.log(`Audit Logs: 50 (sample)`);
    console.log('='.repeat(60));
    console.log('\n✅ Sample data seeded successfully!');
    console.log('\nTest credentials:');
    console.log(`Email: ${users[0].email}`);
    console.log(`Password: SecurePassword123!`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed
seedDatabase();
