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
const signupSources = ['early_access', 'direct', 'referral', 'other'];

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
        isVerified: true,
        signupSource: getRandomElement(signupSources),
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
          country: 'US',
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

        // Create invoice object with optional discount type
        const invoiceData = {
          userId: user._id,
          clientId: client._id,
          invoiceNumber: generateInvoiceNumber(user._id, i),
          invoiceDate: new Date(new Date().getTime() - Math.floor(Math.random() * 60 * 24 * 60 * 60 * 1000)),
          dueDate: new Date(new Date().getTime() + 30 * 24 * 60 * 60 * 1000),
          items,
          itemsCount: items.length,
          status: ['draft', 'sent', 'pending_payment', 'paid', 'overdue'][Math.floor(Math.random() * 5)],
          notes: `Invoice for ${client.clientName}`,
          changeHistory: [
            {
              timestamp: new Date(),
              changedBy: user._id,
              action: 'CREATE',
              changes: { status: 'draft' }
            }
          ]
        };

        // Add discount only if random condition is met
        if (Math.random() > 0.6) {
          if (Math.random() > 0.5) {
            invoiceData.discountType = 'percentage';
            invoiceData.discountPercentage = Math.floor(Math.random() * 15) + 5;
          } else {
            invoiceData.discountType = 'amount';
            invoiceData.discountAmount = Math.floor(subtotal * 0.1);
          }
        }

        const invoice = await Invoice.create(invoiceData);

        invoices.push(invoice);
        invoiceCount++;

        // Create payment if invoice status is paid or partially paid
        if (['paid', 'pending_payment', 'overdue'].includes(invoice.status)) {
          const paymentAmount = Math.floor(subtotal * (0.5 + Math.random() * 0.5));
          
          const paymentMethodChoices = ['credit_card', 'bank_transfer', 'check', 'paypal', 'stripe'];
          const paymentMethod = paymentMethodChoices[Math.floor(Math.random() * paymentMethodChoices.length)];
          const payment = await Payment.create({
            userId: user._id,
            invoiceId: invoice._id,
            amount: paymentAmount,
            paymentDate: new Date(),
            paymentMethod,
            status: invoice.status === 'paid' ? 'completed' : 'pending',
            providerData: {
              provider: ['stripe', 'paypal', 'stripe'][Math.floor(Math.random() * 3)],
              providerTransactionId: `txn_${Math.random().toString(36).substring(7)}`,
              processingFee: Math.floor(paymentAmount * 0.029),
              netAmount: paymentAmount - Math.floor(paymentAmount * 0.029)
            },
            refunds: []
          });

          paymentCount++;

          // Skip notification logs for now - focus on core data
        }
      }
    }
    console.log(`✅ Created ${invoiceCount} invoices`);
    console.log(`✅ Created ${paymentCount} payments`);

    // Create subscriptions for users
    console.log('\n💳 Creating subscriptions...');
    let subscriptionCount = 0;
    const planLimits = {
      'free': { invoiceLimit: 5, clientLimit: 3, invoiceTemplateLimit: 1 },
      'pro': { invoiceLimit: 100, clientLimit: 50, invoiceTemplateLimit: 5 },
      'enterprise': { invoiceLimit: 1000, clientLimit: 500, invoiceTemplateLimit: 20 }
    };
    const planPrices = {
      'free': 0,
      'pro': 29.99,
      'enterprise': 99.99
    };

    for (const user of users) {
      if (Math.random() > 0.3) { // 70% of users have subscriptions
        const planType = ['free', 'pro', 'enterprise'][Math.floor(Math.random() * 3)];
        const subscription = await Subscription.create({
          userId: user._id,
          planType: planType,
          billingCycle: 'monthly',
          status: ['active', 'paused', 'cancelled'][Math.floor(Math.random() * 3)],
          startDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
          amount: planPrices[planType],
          invoiceLimit: planLimits[planType].invoiceLimit,
          clientLimit: planLimits[planType].clientLimit,
          invoiceTemplateLimit: planLimits[planType].invoiceTemplateLimit,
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

    // Summary report
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║        Database Seeding Complete!      ║');
    console.log('╚════════════════════════════════════════╝\n');

    console.log('📊 Test Data Summary:');
    console.log(`  • Users created: ${users.length}`);
    console.log(`  • Clients created: ${clients.length}`);
    console.log(`  • Invoices created: ${invoiceCount}`);
    console.log(`  • Payments created: ${paymentCount}`);
    console.log(`  • Subscriptions created: ${subscriptionCount}`);
    console.log(`\n✅ Ready for testing!\n`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error.message);
    if (error.errors) {
      console.error('Validation errors:', error.errors);
    }
    await mongoose.connection.close();
    process.exit(1);
  }
}

// Run seed
seedDatabase();
