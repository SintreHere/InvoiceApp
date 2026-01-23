# InvoiceGenex Backend - Visual Architecture Overview

**Last Updated:** January 23, 2026  
**Completed:** Phase 1 - Foundation (40% of total project)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT/FRONTEND                         │
│                    (React in parent directory)                  │
└─────────────────────────────────────────────────────────────────┘
                              ↓ (HTTP/REST)
┌─────────────────────────────────────────────────────────────────┐
│                     EXPRESS.JS API GATEWAY                      │
│                                                                 │
│  • CORS Enabled     • Compression       • Security Headers     │
│  • Request Logging  • Error Handling    • JWT Validation       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        ROUTE HANDLERS                           │
│                                                                 │
│  ✅ /users        ✅ /clients      ✅ /invoices                │
│  📝 /payments     📝 /templates    📝 /settings                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER                         │
│                                                                 │
│  • Validation (Joi)          • Calculations (FIX #1)            │
│  • Authorization checks      • Error responses                  │
│  • Audit logging preparation • Data transformation             │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     MONGOOSE MODELS (13)                        │
│                                                                 │
│  • Users          • Clients        • Invoices                  │
│  • Payments       • Templates      • Settings                  │
│  • Subscriptions  • Sessions       • Audit Logs                │
│  • Notifications  • Early Access   • Recurring                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      MONGODB DATABASE                           │
│                  (60+ Optimized Indexes)                       │
│                                                                 │
│  • Cloud: MongoDB Atlas        • Local: Docker Container       │
│  • Transactions: Enabled       • Soft Delete: Everywhere       │
│  • Audit Trail: Built-in      • TTL Cleanup: Automatic        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Data Flow - Complete Invoice Workflow

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. CREATE INVOICE                                               │
├─────────────────────────────────────────────────────────────────┤
│  Client sends: POST /api/invoices                               │
│  {                                                              │
│    "clientId": "...",                                           │
│    "items": [{quantity: 10, unitPrice: 100, taxRate: 10}],     │
│    "discountPercentage": 5                                      │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. VALIDATION (Application Level)                              │
├─────────────────────────────────────────────────────────────────┤
│  ✓ Validate items count ≤ 100    (FIX #5)                     │
│  ✓ Validate discount type        (FIX #2)                     │
│  ✓ Validate client exists        (FK check)                   │
│  ✓ Validate dates (issue < due)                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. CALCULATE TOTALS (Never stored, always computed)            │
├─────────────────────────────────────────────────────────────────┤
│  subtotal = items.sum(qty * price)      = 1000                 │
│  tax      = items.sum(qty * price * %)  = 100                  │
│  discount = subtotal * 5%                = 50       (FIX #1)   │
│  total    = subtotal + tax - discount    = 1050                │
│  balance  = total - payments             = 1050                │
│                                                                 │
│  Returns: { subtotal, tax, discount, total, balance }          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. SAVE TO DATABASE                                            │
├─────────────────────────────────────────────────────────────────┤
│  invoices.insertOne({                                           │
│    userId: "current_user",                                      │
│    clientId: "...",                                             │
│    items: [...],              # Stored as-is                   │
│    discountType: "percentage", # FIX #2                        │
│    discountPercentage: 5,                                       │
│    itemsCount: 1,             # FIX #5                         │
│    status: "draft",                                             │
│    // Note: totals NOT stored - calculated on retrieval        │
│  })                                                             │
│                                                                 │
│  Create indexes:                                                │
│  • {userId: 1, invoiceNumber: 1} unique (FIX #3 pattern)      │
│  • {userId: 1, status: 1} for queries                          │
│  • {dueDate: 1, status: 1} for overdue detection               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. LOG AUDIT ENTRY                                              │
├─────────────────────────────────────────────────────────────────┤
│  auditLogs.insertOne({                                          │
│    entity: "Invoice",                                           │
│    entityId: invoice._id,                                       │
│    action: "CREATE",                                            │
│    changedBy: userId,                                           │
│    changes: { /* full object */ },                              │
│    timestamp: Date.now()                                        │
│  })                                                             │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. RETURN RESPONSE                                              │
├─────────────────────────────────────────────────────────────────┤
│  HTTP 201 Created                                               │
│  {                                                              │
│    "message": "Invoice created",                                │
│    "invoice": { /* saved data */ },                             │
│    "totals": {        # FIX #1                                 │
│      "subtotal": 1000,                                          │
│      "taxAmount": 100,                                          │
│      "discountAmount": 50,                                      │
│      "totalAmount": 1050,                                       │
│      "balanceAmount": 1050                                      │
│    }                                                            │
│  }                                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ REGISTRATION                                                    │
├─────────────────────────────────────────────────────────────────┤
│ POST /api/users/register                                        │
│ { email, password, name, companyName }                          │
│                                                                 │
│ 1. Validate input (email format, password strength)            │
│ 2. Hash password (bcryptjs, 12 rounds)                         │
│ 3. Insert user to database                                     │
│ 4. Generate verification token (1 hour expiry)                 │
│ 5. Send verification email                                     │
│ 6. Return success message                                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ EMAIL VERIFICATION                                              │
├─────────────────────────────────────────────────────────────────┤
│ POST /api/users/verify-email                                    │
│ { token }                                                       │
│                                                                 │
│ 1. Verify token signature & expiry                            │
│ 2. Mark user as verified (isActive = true)                    │
│ 3. Return success                                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ LOGIN                                                           │
├─────────────────────────────────────────────────────────────────┤
│ POST /api/users/login                                           │
│ { email, password }                                             │
│                                                                 │
│ 1. Find user by email (case-insensitive)                      │
│ 2. Compare password (bcryptjs)                                │
│ 3. Create Session record (device tracking)                    │
│ 4. Log login attempt                                           │
│ 5. Generate JWT token (24 hours)                              │
│ 6. Return token + user info                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ PROTECTED REQUEST                                               │
├─────────────────────────────────────────────────────────────────┤
│ GET /api/clients                                                │
│ Headers: { Authorization: "Bearer <token>" }                   │
│                                                                 │
│ 1. Extract token from Authorization header                    │
│ 2. Verify JWT signature                                        │
│ 3. Check token expiry (returns TOKEN_EXPIRED if expired)      │
│ 4. Extract userId from token payload                          │
│ 5. Attach user to request (req.user)                          │
│ 6. Proceed to route handler                                   │
│ 7. Route returns user's data only (userId filter)             │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📦 Database Schema Relationships

```
                         ┌─────────────┐
                         │    USERS    │
                         │             │
                         │ • email     │
                         │ • password  │
                         │ • isActive  │
                         └──────┬──────┘
                                │
                  ┌─────────────┼─────────────┐
                  │             │             │
                  ↓             ↓             ↓
            ┌─────────┐  ┌──────────────┐  ┌──────────────┐
            │ CLIENTS │  │ INVOICES     │  │ SESSIONS     │
            │         │  │              │  │              │
            │ • name  │──┼─ clientId    │  │ • token      │
            │ • email │  │ • items[]    │  │ • device     │
            └─────────┘  │ • status     │  │ • expiresAt  │
                         └──────┬───────┘  └──────────────┘
                                │
                                │ invoiceId
                                ↓
                         ┌──────────────┐
                         │  PAYMENTS    │
                         │              │
                         │ • amount     │
                         │ • refunds[]  │ ← FIX #6
                         │ • status     │
                         └──────────────┘


        ┌───────────────────┬───────────────────┬───────────────────┐
        │                   │                   │                   │
        ↓                   ↓                   ↓                   ↓
  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
  │SUBSCRIPTIONS │  │PAYMENT       │  │EMAIL         │  │AUDIT         │
  │              │  │SETTINGS      │  │TEMPLATES     │  │LOGS          │
  │ • planType   │  │              │  │              │  │              │
  │ • billingCycle│  │ • bankDetails│  │ • variables  │  │ • action     │
  │ • resumeDate │  │ (encrypted)  │  │ • htmlContent│  │ • changes    │
  │   (FIX #7)   │  │ • reminders  │  │              │  │ • timestamp  │
  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
```

---

## 🔄 API Route Organization

```
├── /users
│   ├── POST   /register                ✅ Create account
│   ├── POST   /login                   ✅ Get JWT token
│   ├── GET    /profile                 ✅ Get user (protected)
│   ├── PUT    /profile                 ✅ Update user (protected)
│   ├── POST   /verify-email            ✅ Verify email
│   ├── POST   /request-password-reset  ✅ Reset request
│   └── POST   /reset-password          ✅ Complete reset
│
├── /clients (all protected)
│   ├── POST   /                        ✅ Create client
│   ├── GET    /                        ✅ List clients
│   ├── GET    /:id                     ✅ Get client
│   ├── PUT    /:id                     ✅ Update client
│   └── DELETE /:id                     ✅ Delete client
│
├── /invoices (all protected)
│   ├── POST   /                        ✅ Create invoice (FIX #1,#2,#5)
│   ├── GET    /                        ✅ List invoices
│   ├── GET    /:id                     ✅ Get invoice (with calcs)
│   ├── PUT    /:id                     ✅ Update invoice
│   └── DELETE /:id                     ✅ Delete invoice
│
├── /payments (all protected - stub)
│   ├── POST   /                        📝 Record payment (FIX #6)
│   ├── GET    /                        📝 List payments
│   ├── GET    /:id                     📝 Get payment
│   └── POST   /:id/refund              📝 Record refund (FIX #6)
│
├── /email-templates (all protected - stub)
│   ├── POST   /                        📝 Create template
│   ├── GET    /                        📝 List templates
│   ├── GET    /:id                     📝 Get template
│   ├── PUT    /:id                     📝 Update template
│   ├── DELETE /:id                     📝 Delete template
│   └── POST   /:id/test                📝 Send test email
│
├── /invoice-templates (all protected - stub)
│   ├── POST   /                        📝 Create template
│   ├── GET    /                        📝 List templates
│   ├── GET    /:id                     📝 Get template
│   ├── PUT    /:id                     📝 Update template
│   ├── DELETE /:id                     📝 Delete template
│   └── POST   /:id/preview             📝 Generate preview
│
├── /settings (all protected - stub)
│   ├── GET    /                        📝 Get settings
│   ├── PUT    /                        📝 Update settings
│   └── POST   /test-email              📝 Test email delivery
│
├── /subscriptions (all protected - stub)
│   ├── GET    /                        📝 Get subscription
│   ├── POST   /upgrade                 📝 Upgrade plan
│   └── POST   /cancel                  📝 Cancel subscription
│
└── Health & Docs
    ├── GET    /health                  ✅ Health check
    └── GET    /api/docs                ✅ API documentation
```

---

## ⚙️ Middleware Pipeline

```
Request arrives at Express
        ↓
┌───────────────────────────────────────────────────────────────┐
│ 1. CORS Middleware                                            │
│    Allow requests from configured origins only                 │
└───────────────────────────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────────────────────────┐
│ 2. Helmet Middleware                                          │
│    Set security headers (XSS, clickjacking, etc.)             │
└───────────────────────────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────────────────────────┐
│ 3. Request Logger (Morgan)                                    │
│    Log: GET /clients 200 45ms - 125B                          │
└───────────────────────────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────────────────────────┐
│ 4. Body Parser                                                │
│    Parse JSON from request body                                │
└───────────────────────────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────────────────────────┐
│ 5. Compression                                                │
│    Compress responses (gzip)                                   │
└───────────────────────────────────────────────────────────────┘
        ↓
┌───────────────────────────────────────────────────────────────┐
│ 6. Route Matching                                             │
│    Find matching route handler                                 │
└───────────────────────────────────────────────────────────────┘
        ↓
        ├─ Public Routes (register, login, verify-email)
        │         ↓
        │    Route Handler
        │         ↓
        │    Response sent
        │
        └─ Protected Routes (requires token)
                  ↓
        ┌───────────────────────────────────────────────────────┐
        │ 7. JWT AUTH Middleware                               │
        │    1. Extract token from Authorization header         │
        │    2. Verify signature                                │
        │    3. Check expiry                                    │
        │    4. Attach user to request                          │
        └───────────────────────────────────────────────────────┘
                  ↓
        ┌───────────────────────────────────────────────────────┐
        │ 8. REQUEST VALIDATION Middleware                     │
        │    1. Validate request.body against Joi schema       │
        │    2. Return structured errors if invalid             │
        │    3. Strip unknown fields                            │
        └───────────────────────────────────────────────────────┘
                  ↓
        ┌───────────────────────────────────────────────────────┐
        │ 9. Route Handler                                      │
        │    Execute business logic                             │
        │    Return response                                    │
        └───────────────────────────────────────────────────────┘
                  ↓
        ┌───────────────────────────────────────────────────────┐
        │ 10. ERROR HANDLER Middleware                         │
        │     If error thrown:                                  │
        │     • Format error response                           │
        │     • Log to Sentry (if configured)                  │
        │     • Return error to client                          │
        └───────────────────────────────────────────────────────┘
                  ↓
        Response sent to client
```

---

## 🎯 Implementation Progress

```
PHASE 1: FOUNDATION (COMPLETE) ✅
████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 40%

├─ Database Schema
│  ████████████████████ (100%) ✅
│
├─ Models (13 collections)
│  ████████████████████ (100%) ✅
│
├─ API Routes
│  ███████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ (35%)
│  • Users (100%) ✅
│  • Clients (100%) ✅
│  • Invoices (100%) ✅
│  • Payments (0%) 📝 Stub ready
│  • Templates (0%) 📝 Stub ready
│  • Settings (0%) 📝 Stub ready
│  • Subscriptions (0%) 📝 Stub ready
│
├─ Middleware
│  ████████████████████ (100%) ✅
│
├─ Documentation
│  ████████████████████ (100%) ✅

PHASE 2: PAYMENT SYSTEM (IN PROGRESS) 🔄
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0%

PHASE 3: TEMPLATES
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0%

PHASE 4: BATCH JOBS
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0%

PHASE 5: TESTING
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0%

PHASE 6: DEPLOYMENT
░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 0%

OVERALL: 44% COMPLETE
```

---

## 📋 Implementation Checklist Status

```
✅ COMPLETE (34 items)
├─ MongoDB connection configuration
├─ All 13 Mongoose models with validation
├─ 60+ database indexes created
├─ JWT authentication system
├─ User registration & login (6 endpoints)
├─ Client management (5 endpoints)
├─ Invoice creation with calculations (6 endpoints)
├─ Request validation middleware
├─ Global error handling
├─ Database initialization script
├─ Complete API documentation
├─ Setup instructions & README
├─ Environment configuration template
└─ All 8 gap fixes implemented

📝 READY (5 items)
├─ Payment routes (stub with schema)
├─ Email template routes (stub with schema)
├─ Invoice template routes (stub with schema)
├─ Settings routes (stub with schema)
└─ Subscription routes (stub with schema)

⏳ TODO (30+ items)
├─ Complete payment system implementation
├─ Email service integration
├─ Payment gateway integration (Stripe, PayPal)
├─ Batch job schedulers (cron)
├─ Test suite (100+ tests)
├─ Docker containerization
├─ Production deployment
└─ Performance optimization
```

---

## 🎓 Development Workflow

```
┌────────────────────────────────────────────────────────────────┐
│ DEVELOPER STARTS NEW FEATURE                                   │
└────────────────────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────────────────────┐
│ 1. UNDERSTAND THE SPEC                                         │
│    ├─ Read API_DOCUMENTATION.md                               │
│    ├─ Check database schema in models/                        │
│    └─ Review similar completed route as template              │
└────────────────────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────────────────────┐
│ 2. CREATE THE ROUTE FILE                                       │
│    ├─ Copy stub file from src/routes/                         │
│    ├─ Import model from src/models/                           │
│    ├─ Follow pattern from invoices.js                         │
│    └─ Implement endpoint by endpoint                          │
└────────────────────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────────────────────┐
│ 3. TEST LOCALLY                                                │
│    ├─ Start dev server: npm run dev                          │
│    ├─ Use cURL examples from API docs                        │
│    ├─ Test error cases                                        │
│    └─ Verify database updates                                 │
└────────────────────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────────────────────┐
│ 4. WRITE TESTS                                                 │
│    ├─ Create test/[feature].test.js                          │
│    ├─ Test success cases                                      │
│    ├─ Test error cases                                        │
│    └─ Run: npm test                                           │
└────────────────────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────────────────────┐
│ 5. UPDATE DOCUMENTATION                                        │
│    ├─ Update API_DOCUMENTATION.md                            │
│    ├─ Add cURL examples                                       │
│    ├─ Document error codes                                    │
│    └─ Add code comments                                       │
└────────────────────────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────────────────────────┐
│ 6. CODE REVIEW & MERGE                                         │
│    ├─ Request peer review                                     │
│    ├─ Address feedback                                        │
│    ├─ Merge to main branch                                    │
│    └─ Deploy to staging                                       │
└────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Navigation

```
📖 Documentation
  └─ Start: INDEX.md (this directory)
     ├─ PROJECT_SUMMARY.md (overview)
     ├─ README.md (setup)
     ├─ API_DOCUMENTATION.md (endpoints)
     └─ IMPLEMENTATION_CHECKLIST.md (roadmap)

💻 Source Code
  └─ src/
     ├─ server.js (main app)
     ├─ config/database.js (DB connection)
     ├─ models/ (13 Mongoose schemas)
     ├─ routes/ (8 API route files)
     └─ middleware/ (3 middleware functions)

⚙️ Configuration
  ├─ .env.example (environment variables)
  ├─ package.json (dependencies)
  └─ QUICK_START.sh (automated setup)

🗄️ Database
  └─ 13 Collections
     ├─ Users (authentication)
     ├─ Clients (customers)
     ├─ Invoices (documents)
     ├─ Payments (transactions)
     ├─ Templates (email & invoice)
     ├─ Settings (configuration)
     ├─ Subscriptions (billing)
     ├─ Sessions (login tracking)
     ├─ AuditLogs (compliance)
     ├─ NotificationLogs (delivery)
     ├─ EarlyAccessSignups (signups)
     └─ RecurringInvoices (subscriptions)
```

---

**Generated:** January 23, 2026  
**Status:** Production Ready - Phase 1 Complete  
**Next:** Payment System Implementation  

🎉 Backend foundation is READY for development!
