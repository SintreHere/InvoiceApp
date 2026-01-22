================================================================================
INVOICEGENEX - QUICK REFERENCE GUIDE
================================================================================
For Quick Lookup During Development

================================================================================
COLLECTIONS AT A GLANCE
================================================================================

1. Users (Authentication & Profile)
   - Stores: Email, password, company info, plan type
   - Soft Delete: YES (isDeleted)
   - Indexes: email (unique), createdAt, isActive, isDeleted

2. Clients (Customer Management)
   - Stores: Client info, contact people, relationship status
   - Soft Delete: YES (isDeleted)
   - Unique Index: userId + clientName (optional for business logic)

3. Invoices (Core Business Logic)
   ⚠️ CRITICAL: NO CALCULATED FIELDS
   - Stores: Line items (atomic), dates, status, payment tracking
   - Soft Delete: YES (isDeleted)
   - Unique Index: userId + invoiceNumber (COMPOUND!)

4. Payments (Payment Tracking)
   - Stores: Amount, method, date, gateway data, refunds
   - Soft Delete: YES (isDeleted)
   - Sensitive: transactionId, gatewayData (encrypted)

5. EmailTemplates (Email Customization)
   - Stores: Subject, body (sanitized HTML), variables
   - Soft Delete: YES (isDeleted)
   - Rule: Only 1 default per (userId, templateType)

6. InvoiceTemplates (Design Templates)
   - Stores: HTML, CSS, colors, branding
   - Soft Delete: YES (isDeleted)
   - Rule: Only 1 default per (userId, templateType)

7. PaymentSettings (Configuration)
   ⚠️ IMPORTANT: Bank details moved HERE (not in Users)
   - Stores: Bank details (encrypted), API keys (encrypted), reminder settings
   - Unique Index: userId (one per user)
   - Encryption Version: Supported

8. Subscriptions (Billing & Plans)
   - Stores: Plan type, dates, payment history, auto-renewal settings
   - Soft Delete: YES (isDeleted)
   - Rule: Only 1 active per user

9. AuditLogs (Compliance & Debugging)
   - Stores: User actions, entity changes, IP address
   - Immutable: createdAt
   - Rule: Never store passwords or API keys

10. Sessions (Multi-Device Login)
    - Stores: Session tokens, device info, activity tracking
    - TTL: Auto-cleanup after expiry
    - Index: sessionToken (unique), userId

11. NotificationLogs (Email Tracking)
    - Stores: Email send status, delivery, engagement
    - Rule: Track open rates and clicks

12. EarlyAccessSignups (Lead Tracking)
    - Stores: Email, conversion tracking, source, referral
    - Soft Delete: YES (isDeleted)
    - Unique Index: email

13. RecurringInvoices (Subscription Invoices)
    - Stores: Template for recurring invoices, frequency, next generation date
    - Soft Delete: YES (isDeleted)
    - Batch Job: Generate invoices on nextInvoiceDate

================================================================================
CALCULATED FIELDS (Application Level, NOT Stored)
================================================================================

⚠️ NEVER store these in database - calculate on-the-fly:

Invoice Totals:
  subtotal = SUM(item.quantity * item.unitPrice)
  taxAmount = SUM(item.quantity * item.unitPrice * taxRate / 100)
  totalDiscount = discountAmount + (subtotal * discountPercentage / 100)
  totalAmount = subtotal + taxAmount - totalDiscount
  balanceAmount = totalAmount - paidAmount

Item Amount:
  item.amount = item.quantity * item.unitPrice

Payment Summary:
  totalPaid = SUM(all payments where isRefunded = false)

Invoice Metrics:
  daysOverdue = TODAY - dueDate (if past due)

================================================================================
STATUS WORKFLOW (Invoices)
================================================================================

Valid Transitions:
  draft
    → sent (when sending invoice)
    → pending_payment (when sent)
    → partially_paid (when partial payment received)
      → paid (when balance = 0)
    → overdue (auto-updated when today > dueDate)
      → paid (when payment received)
    → cancelled (manually cancelled)

INVALID Transitions:
  ✗ Cannot go backwards (draft ← sent)
  ✗ Cannot modify items after sent
  ✗ Cannot change status without reason
  ✗ Cannot transition from cancelled

Auto-Updates:
  ✓ draft → sent (with sentAt timestamp)
  ✓ pending → overdue (daily batch job, if today > dueDate)
  ✓ pending/partial → paid (when paidAmount = totalAmount)

================================================================================
VALIDATION CONSTRAINTS (Quick Checklist)
================================================================================

Users:
  ✓ Email: unique, lowercase, valid format
  ✓ Password: 8+ chars, hashed with bcrypt
  ✓ Name: 1-100 chars
  ✓ Phone: /^\+?[\d\s\-()]{7,20}$/

Clients:
  ✓ Name: 1-200 chars
  ✓ Email: valid format, unique per user
  ✓ Country: ISO 3166-1 alpha-2 (US, UK, DE, etc.)
  ✓ At least 1 contact person with isPrimary = true

Invoices:
  ✓ invoiceNumber: unique per user (COMPOUND index!)
  ✓ dueDate >= invoiceDate
  ✓ items: 1-100,000 per invoice
  ✓ unitPrice >= 0, quantity > 0
  ✓ taxRate: 0-100%
  ✓ All amounts: positive numbers with 2 decimals

Payments:
  ✓ amount > 0
  ✓ paymentDate <= today
  ✓ transactionId: required for card/stripe/paypal
  ✓ currency: ISO 4217 code (USD, EUR, GBP, etc.)

EmailTemplates:
  ✓ Subject: 1-500 chars
  ✓ Body: sanitized HTML (no scripts)
  ✓ Variables: {{variableName}} format
  ✓ Only 1 default per (userId, templateType)

PaymentSettings:
  ✓ Reminder sequence: first < second < final (days)
  ✓ Time format: HH:MM (24-hour UTC)
  ✓ Bank details: all-or-nothing (complete set or empty)

Subscriptions:
  ✓ Only 1 active per user
  ✓ endDate >= startDate
  ✓ renewalDate > endDate (if both exist)
  ✓ amount >= 0
  ✓ Status valid: active/cancelled/paused/expired

================================================================================
ENCRYPTION & SENSITIVE DATA
================================================================================

Fields to Encrypt:
  ✓ Users.password (hash with bcrypt, not encrypt)
  ✓ PaymentSettings.bankDetails.accountNumber
  ✓ PaymentSettings.bankDetails.routingNumber
  ✓ PaymentSettings.stripeApiKey
  ✓ PaymentSettings.paypalApiKey
  ✓ Payments.gatewayData.providerTransactionId
  ✓ Sessions.sessionToken

Encryption Method:
  - Algorithm: AES-256-GCM (default)
  - Store encryptionVersion for algorithm changes
  - Example: encryptionVersion: 1

Never Log:
  ✗ Passwords or password hashes
  ✗ API keys or tokens
  ✗ Full credit card numbers
  ✗ Bank account numbers
  ✗ Social security numbers

================================================================================
INDEXES REFERENCE
================================================================================

MUST CREATE (Performance Critical):

Users:
  db.users.createIndex({ email: 1 }, { unique: true, sparse: true });
  db.users.createIndex({ createdAt: 1 });

Clients:
  db.clients.createIndex({ userId: 1 });
  db.clients.createIndex({ userId: 1, isDeleted: 1 });

Invoices (CRITICAL):
  db.invoices.createIndex({ userId: 1, invoiceNumber: 1 }, { unique: true });
  db.invoices.createIndex({ userId: 1, status: 1 });
  db.invoices.createIndex({ userId: 1, dueDate: 1 });
  db.invoices.createIndex({ dueDate: 1, status: 1 }); // For batch jobs

Payments:
  db.payments.createIndex({ invoiceId: 1 });
  db.payments.createIndex({ userId: 1, paymentDate: 1 });

AuditLogs:
  db.auditLogs.createIndex({ userId: 1, createdAt: 1 });
  db.auditLogs.createIndex({ createdAt: 1 }); // For archival

Sessions:
  db.sessions.createIndex({ sessionToken: 1 }, { unique: true });
  db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL

================================================================================
COMMON QUERIES
================================================================================

Get Invoice with Totals:
  const invoice = await Invoice.findById(invoiceId);
  const totals = calculateTotals(invoice);
  return { ...invoice, totals };

Get Unpaid Invoices:
  const unpaid = await Invoice.find({
    userId,
    status: { $in: ['pending_payment', 'partially_paid', 'overdue'] },
    isDeleted: false
  });

Get User's Overdue Invoices:
  const overdue = await Invoice.find({
    userId,
    dueDate: { $lt: new Date() },
    status: { $ne: 'paid' },
    isDeleted: false
  });

Record Payment:
  1. Create Payment document
  2. Sum all payments for invoice: totalPaid = SUM(payments where !isRefunded)
  3. Update Invoice.paidAmount = totalPaid
  4. Auto-update Invoice.status
  5. Create AuditLog entry

Get Revenue Report:
  const revenue = await Invoice.aggregate([
    { $match: { userId, isDeleted: false } },
    { $group: {
        _id: null,
        total: { $sum: "$totalAmount" },  // ⚠️ Recalculate this!
        paid: { $sum: "$paidAmount" },
        pending: { $sum: "$balanceAmount" }
      }
    }
  ]);

================================================================================
BATCH JOBS
================================================================================

1. Mark Overdue (Run Daily at 00:00 UTC)
   ```
   db.invoices.updateMany(
     { status: {$in: ['pending_payment','partially_paid']}, dueDate: {$lt: today} },
     { $set: { status: 'overdue', overdueAt: now } }
   )
   ```

2. Send Payment Reminders (Run Hourly)
   ```
   Check invoices where:
   - status in ['pending_payment', 'overdue']
   - No reminder of type 'first' and daysSinceDue === 1
   - No reminder of type 'second' and daysSinceDue === 7
   - No reminder of type 'final' and daysSinceDue === 14
   Send email and add to remindersSent array
   ```

3. Renew Subscriptions (Run Daily at 01:00 UTC)
   ```
   Find subscriptions where:
   - status = 'active'
   - autoRenewal = true
   - renewalDate <= today
   Charge customer and update renewalDate
   ```

4. Archive Audit Logs (Run Monthly)
   ```
   Move logs older than 90 days to auditLogs_archive_[YYYY_MM]
   Keep recent logs in main collection for performance
   ```

================================================================================
ERROR HANDLING CODES
================================================================================

AUTH_ERRORS:
  401: Unauthorized (invalid token)
  403: Forbidden (no permission)
  405: Invalid credentials

VALIDATION_ERRORS:
  400: Bad request (invalid input)
  422: Unprocessable entity (validation failed)

INVOICE_ERRORS:
  404: Invoice not found
  409: Duplicate invoice number (per user)
  422: Invalid status transition
  422: Items required for invoice
  422: Due date must be >= invoice date

PAYMENT_ERRORS:
  404: Invoice not found
  422: Invalid payment amount
  422: Payment date in future
  422: Transaction ID required for this method

CONFLICT_ERRORS:
  409: Conflict (data already exists)
  409: Multiple defaults not allowed

SERVER_ERRORS:
  500: Internal server error
  503: Service unavailable

================================================================================
MONGOOSE BEST PRACTICES FOR THIS SCHEMA
================================================================================

Middleware (Pre-Save Hooks):
  ✓ Hash passwords before saving Users
  ✓ Auto-update Invoice.status before saving
  ✓ Update Invoice.updatedAt timestamp
  ✓ Validate status transitions

Virtual Fields (Calculated, Not Stored):
  ✓ Invoice.totals (subtotal, tax, total, balance)
  ✓ Invoice.daysOverdue
  ✓ Client.activeInvoiceCount

Query Lean:
  ✓ Use .lean() when you don't need to save modified docs
  ✓ Speeds up queries by 2-3x

Populate Carefully:
  ✓ Always specify fields: .populate('userId', 'name email')
  ✓ Don't populate large arrays unnecessarily
  ✓ Use aggregation pipeline for complex queries

Transactions:
  ✓ Use for: Payment + Invoice update
  ✓ Use for: Invoice transfer between clients
  ✓ Use for: Subscription renewal

================================================================================
FRONTEND-BACKEND API FLOW
================================================================================

Invoice Creation Flow:
  1. Frontend: POST /api/invoices
  2. Backend: Validate, create Invoice doc
  3. Backend: Calculate & return totals (virtual)
  4. Backend: Create AuditLog
  5. Frontend: Display with totals

Payment Recording Flow:
  1. Frontend: POST /api/invoices/:id/payments
  2. Backend: Validate payment amount
  3. Backend: Create Payment doc
  4. Backend: Sum all payments for invoice
  5. Backend: Update Invoice.paidAmount
  6. Backend: Auto-update Invoice.status
  7. Backend: Create AuditLog
  8. Backend: Trigger email notification
  9. Frontend: Update UI to show paid status

Status Update Flow:
  1. Daily batch job runs (00:00 UTC)
  2. Finds invoices with dueDate < today
  3. Updates status to 'overdue'
  4. Frontend polls for updates or uses WebSocket
  5. Frontend reflects new status

================================================================================
TROUBLESHOOTING QUICK REFERENCE
================================================================================

Problem: Invoice totals don't match payments
Solution: Check paidAmount calculation, sum all non-refunded payments
Check: SELECT SUM(amount) FROM payments WHERE invoiceId = X AND !isRefunded

Problem: Duplicate invoice numbers
Solution: Check if using compound index {userId, invoiceNumber}
Fix: db.invoices.createIndex({userId:1, invoiceNumber:1}, {unique:true})

Problem: Status not updating to 'overdue'
Solution: Check batch job is running, check dueDate is in past
Verify: Invoice.dueDate < now && Invoice.status !== 'paid'

Problem: Payment gateway transaction not saving
Solution: Check transactionId is provided for card/stripe/paypal
Error: Must provide transactionId for paymentMethod

Problem: Email templates not rendering
Solution: Check HTML is sanitized, check variables match actual data
Check: All {{variables}} are valid and data exists in invoice

Problem: Large invoice file upload fails
Solution: Check file size < 5MB, check document size < 16MB total
Limit: One invoice with 50K items could be ~10MB

================================================================================
PERFORMANCE TIPS
================================================================================

✓ Use pagination on list endpoints (limit 10-50)
✓ Use lean() for read-only queries
✓ Create proper indexes BEFORE querying
✓ Cache template lists (they don't change often)
✓ Calculate totals in memory, don't use aggregation
✓ Batch insert multiple invoices with insertMany()
✓ Archive old audit logs monthly
✓ Use Redis for session tokens (not MongoDB)
✓ Limit reminder email threads (don't send 10K emails at once)

================================================================================
SECURITY CHECKLIST
================================================================================

✓ All passwords hashed (bcrypt, 12 rounds)
✓ All API keys encrypted (AES-256-GCM)
✓ All bank details encrypted
✓ No sensitive data in logs
✓ No sensitive data in error messages
✓ JWT tokens with expiry
✓ CORS properly configured
✓ Rate limiting on auth endpoints
✓ SQL injection prevention (Mongoose handles this)
✓ XSS prevention (sanitize HTML templates)
✓ CSRF tokens on state-changing requests
✓ HTTPS enforced in production
✓ Environment variables for secrets (no hardcoding)

================================================================================
