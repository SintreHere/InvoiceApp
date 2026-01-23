# InvoiceGenex API Documentation

**Base URL:** `http://localhost:5000/api`  
**Authentication:** JWT Token in `Authorization: Bearer <token>` header  
**Version:** 1.0 (MongoDB Schema v2.1)

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Clients](#clients)
4. [Invoices](#invoices)
5. [Error Codes](#error-codes)
6. [Rate Limiting](#rate-limiting)

---

## Authentication

### JWT Token Flow

All protected endpoints require a JWT token obtained from `/users/login`:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Token Details:**
- Validity: 24 hours (configurable in `.env`)
- Algorithm: HS256
- Expiry: Returns `TOKEN_EXPIRED` error code when expired

---

## Users

### Register New User

Create a new user account with email verification.

```http
POST /users/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "name": "John Doe",
  "companyName": "Acme Corp"
}
```

**Response (201):**
```json
{
  "message": "Registration successful. Please verify your email.",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "companyName": "Acme Corp",
    "isActive": false,
    "signupSource": "web",
    "createdAt": "2026-01-23T12:34:56.000Z"
  },
  "verificationTokenSent": true
}
```

**Validation Errors (400):**
```json
{
  "errors": [
    {
      "field": "email",
      "message": "Email already exists"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

**Validation Rules:**
- `email`: Valid email format, must be unique
- `password`: Minimum 8 characters, recommended: mix of upper, lower, numbers, symbols
- `name`: 2-100 characters
- `companyName`: 2-100 characters

---

### Login

Authenticate user and receive JWT token.

```http
POST /users/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "isActive": true,
    "loginHistory": [
      {
        "timestamp": "2026-01-23T12:45:00.000Z",
        "ipAddress": "192.168.1.1",
        "userAgent": "Mozilla/5.0...",
        "success": true
      }
    ]
  },
  "expiresIn": "24h"
}
```

**Error Responses:**

```json
// 401 - Invalid credentials
{
  "error": "Invalid email or password",
  "code": "INVALID_CREDENTIALS"
}

// 400 - Email not verified
{
  "error": "Please verify your email before logging in",
  "code": "EMAIL_NOT_VERIFIED"
}
```

---

### Verify Email

Verify user email with token sent during registration.

```http
POST /users/verify-email
Content-Type: application/json

{
  "token": "verification_token_from_email"
}
```

**Response (200):**
```json
{
  "message": "Email verified successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "isActive": true
  }
}
```

---

### Request Password Reset

Request a password reset link (sends email).

```http
POST /users/request-password-reset
Content-Type: application/json

{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "message": "Reset link sent to your email",
  "resetTokenSent": true
}
```

---

### Reset Password

Complete password reset with token.

```http
POST /users/reset-password
Content-Type: application/json

{
  "token": "reset_token_from_email",
  "newPassword": "NewSecurePassword123!"
}
```

**Response (200):**
```json
{
  "message": "Password reset successful",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com"
  }
}
```

---

### Get User Profile

Retrieve authenticated user's profile information.

```http
GET /users/profile
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "companyName": "Acme Corp",
    "isActive": true,
    "signupSource": "web",
    "createdAt": "2026-01-23T12:34:56.000Z",
    "updatedAt": "2026-01-23T13:00:00.000Z"
  }
}
```

---

### Update User Profile

Update user profile information (protected).

```http
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe Updated",
  "companyName": "Acme Corp Inc"
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe Updated",
    "companyName": "Acme Corp Inc",
    "updatedAt": "2026-01-23T13:05:00.000Z"
  }
}
```

---

## Clients

### Create Client

Create a new client (customer) record.

```http
POST /clients
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientName": "Acme Corporation",
  "primaryEmail": "contact@acme.com",
  "alternateEmail": "billing@acme.com",
  "phone": "+1-555-123-4567",
  "website": "https://acme.com",
  "address": "123 Business St, Suite 100",
  "city": "New York",
  "state": "NY",
  "zipCode": "10001",
  "country": "USA",
  "contactPeople": [
    {
      "name": "Jane Smith",
      "email": "jane@acme.com",
      "phone": "+1-555-987-6543",
      "role": "Finance Manager"
    }
  ],
  "type": "business",
  "relationshipStatus": "active",
  "notes": "Primary client"
}
```

**Response (201):**
```json
{
  "message": "Client created successfully",
  "client": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "clientName": "Acme Corporation",
    "primaryEmail": "contact@acme.com",
    "alternateEmail": "billing@acme.com",
    "phone": "+1-555-123-4567",
    "website": "https://acme.com",
    "address": "123 Business St, Suite 100",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA",
    "contactPeople": [
      {
        "name": "Jane Smith",
        "email": "jane@acme.com",
        "phone": "+1-555-987-6543",
        "role": "Finance Manager"
      }
    ],
    "type": "business",
    "relationshipStatus": "active",
    "notes": "Primary client",
    "invoiceCount": 0,
    "totalInvoiceAmount": 0,
    "createdAt": "2026-01-23T13:10:00.000Z"
  }
}
```

**FIX #3 Validation:** Email must be unique per user
```json
{
  "error": "This email is already used by another client",
  "code": "DUPLICATE_EMAIL"
}
```

---

### List Clients

Get all clients for authenticated user.

```http
GET /clients?page=1&limit=10&search=acme
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `search`: Search in clientName, primaryEmail
- `status`: Filter by relationshipStatus (active, inactive, prospect)
- `sortBy`: Sort field (clientName, createdAt, invoiceCount)
- `sortOrder`: asc or desc (default: desc)

**Response (200):**
```json
{
  "clients": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "clientName": "Acme Corporation",
      "primaryEmail": "contact@acme.com",
      "phone": "+1-555-123-4567",
      "city": "New York",
      "invoiceCount": 5,
      "totalInvoiceAmount": 15000,
      "relationshipStatus": "active",
      "createdAt": "2026-01-23T13:10:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

---

### Get Client Details

Retrieve a specific client by ID.

```http
GET /clients/507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "client": {
    "_id": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "clientName": "Acme Corporation",
    "primaryEmail": "contact@acme.com",
    "alternateEmail": "billing@acme.com",
    "phone": "+1-555-123-4567",
    "website": "https://acme.com",
    "address": "123 Business St, Suite 100",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA",
    "contactPeople": [
      {
        "name": "Jane Smith",
        "email": "jane@acme.com",
        "phone": "+1-555-987-6543",
        "role": "Finance Manager"
      }
    ],
    "type": "business",
    "relationshipStatus": "active",
    "notes": "Primary client",
    "invoiceCount": 5,
    "totalInvoiceAmount": 15000,
    "createdAt": "2026-01-23T13:10:00.000Z",
    "updatedAt": "2026-01-23T14:00:00.000Z"
  }
}
```

---

### Update Client

Update client information.

```http
PUT /clients/507f1f77bcf86cd799439012
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientName": "Acme Corporation Updated",
  "primaryEmail": "newemail@acme.com",
  "phone": "+1-555-999-8888",
  "relationshipStatus": "inactive"
}
```

**Response (200):**
```json
{
  "message": "Client updated successfully",
  "client": {
    "_id": "507f1f77bcf86cd799439012",
    "clientName": "Acme Corporation Updated",
    "primaryEmail": "newemail@acme.com",
    "phone": "+1-555-999-8888",
    "relationshipStatus": "inactive",
    "updatedAt": "2026-01-23T14:05:00.000Z"
  }
}
```

---

### Delete Client

Soft delete a client (preserves audit trail).

```http
DELETE /clients/507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Client deleted successfully",
  "client": {
    "_id": "507f1f77bcf86cd799439012",
    "clientName": "Acme Corporation",
    "isDeleted": true,
    "deletedAt": "2026-01-23T14:10:00.000Z"
  }
}
```

---

## Invoices

### Create Invoice

Create a new invoice with items.

```http
POST /invoices
Authorization: Bearer <token>
Content-Type: application/json

{
  "clientId": "507f1f77bcf86cd799439012",
  "invoiceNumber": "INV-001",
  "issueDate": "2026-01-23",
  "dueDate": "2026-02-23",
  "items": [
    {
      "description": "Professional Services",
      "quantity": 10,
      "unitPrice": 100,
      "taxRate": 10
    },
    {
      "description": "Software License",
      "quantity": 1,
      "unitPrice": 500,
      "taxRate": 0
    }
  ],
  "discountType": "percentage",
  "discountPercentage": 5,
  "notes": "Payment due within 30 days"
}
```

**Validation Rules:**

- `items.length`: Maximum 100 items per invoice (FIX #5)
- `discountType`: Must be either "amount" or "percentage" (FIX #2)
- Cannot set both `discountAmount` AND `discountPercentage` (FIX #2)
- `invoiceNumber`: Unique per user
- `dueDate` must be after `issueDate`

**Response (201):**
```json
{
  "message": "Invoice created successfully",
  "invoice": {
    "_id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439011",
    "clientId": "507f1f77bcf86cd799439012",
    "invoiceNumber": "INV-001",
    "issueDate": "2026-01-23",
    "dueDate": "2026-02-23",
    "itemsCount": 2,
    "items": [
      {
        "description": "Professional Services",
        "quantity": 10,
        "unitPrice": 100,
        "taxRate": 10
      },
      {
        "description": "Software License",
        "quantity": 1,
        "unitPrice": 500,
        "taxRate": 0
      }
    ],
    "discountType": "percentage",
    "discountPercentage": 5,
    "status": "draft",
    "notes": "Payment due within 30 days",
    "createdAt": "2026-01-23T14:15:00.000Z"
  },
  "totals": {
    "subtotal": 1500,
    "taxAmount": 100,
    "discountAmount": 80,
    "totalAmount": 1520,
    "balanceAmount": 1520
  }
}
```

**FIX #1 - Calculated Totals:**
```javascript
// These are calculated at application level, NOT stored in DB
{
  "totals": {
    "subtotal": 1500,                // sum of (quantity * unitPrice)
    "taxAmount": 100,                // sum of (quantity * unitPrice * taxRate/100)
    "discountAmount": 80,            // subtotal * (discountPercentage/100) OR discountAmount
    "totalAmount": 1520,             // subtotal + taxAmount - discountAmount
    "balanceAmount": 1520            // totalAmount - totalPaymentReceived
  }
}
```

**FIX #5 Error - Too Many Items:**
```json
{
  "error": "Maximum 100 items per invoice. Use InvoiceItems collection for larger sets.",
  "code": "ITEMS_LIMIT_EXCEEDED",
  "limit": 100,
  "provided": 150
}
```

---

### List Invoices

Get all invoices for authenticated user.

```http
GET /invoices?page=1&limit=20&status=draft&clientId=507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `status`: Filter by status (draft, sent, pending_payment, paid, overdue)
- `clientId`: Filter by client
- `fromDate`: Invoices issued from date (ISO format)
- `toDate`: Invoices issued to date (ISO format)
- `minAmount`: Minimum invoice amount
- `maxAmount`: Maximum invoice amount
- `sortBy`: Sort field (invoiceNumber, issueDate, dueDate, totalAmount)
- `sortOrder`: asc or desc

**Response (200):**
```json
{
  "invoices": [
    {
      "_id": "507f1f77bcf86cd799439013",
      "invoiceNumber": "INV-001",
      "clientName": "Acme Corporation",
      "issueDate": "2026-01-23",
      "dueDate": "2026-02-23",
      "status": "draft",
      "itemsCount": 2,
      "totalAmount": 1520,
      "balanceAmount": 1520,
      "createdAt": "2026-01-23T14:15:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

---

### Get Invoice Details

Retrieve a specific invoice with calculated totals.

```http
GET /invoices/507f1f77bcf86cd799439013
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "invoice": {
    "_id": "507f1f77bcf86cd799439013",
    "userId": "507f1f77bcf86cd799439011",
    "clientId": "507f1f77bcf86cd799439012",
    "clientName": "Acme Corporation",
    "invoiceNumber": "INV-001",
    "issueDate": "2026-01-23",
    "dueDate": "2026-02-23",
    "itemsCount": 2,
    "items": [
      {
        "description": "Professional Services",
        "quantity": 10,
        "unitPrice": 100,
        "taxRate": 10
      },
      {
        "description": "Software License",
        "quantity": 1,
        "unitPrice": 500,
        "taxRate": 0
      }
    ],
    "discountType": "percentage",
    "discountPercentage": 5,
    "status": "draft",
    "notes": "Payment due within 30 days",
    "createdAt": "2026-01-23T14:15:00.000Z",
    "updatedAt": "2026-01-23T14:15:00.000Z"
  },
  "totals": {
    "subtotal": 1500,
    "taxAmount": 100,
    "discountAmount": 80,
    "totalAmount": 1520,
    "balanceAmount": 1520
  }
}
```

---

### Update Invoice

Update invoice details (only allowed for draft status).

```http
PUT /invoices/507f1f77bcf86cd799439013
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "description": "Professional Services",
      "quantity": 12,
      "unitPrice": 100,
      "taxRate": 10
    }
  ],
  "discountPercentage": 10,
  "notes": "Updated payment terms"
}
```

**Validation:**
- Cannot update sent invoices (status != 'draft')
- Cannot exceed 100 items (FIX #5)
- Cannot set both discount types (FIX #2)

**Response (200):**
```json
{
  "message": "Invoice updated successfully",
  "invoice": { /* updated invoice */ },
  "totals": {
    "subtotal": 1800,
    "taxAmount": 120,
    "discountAmount": 180,
    "totalAmount": 1740,
    "balanceAmount": 1740
  }
}
```

---

### Delete Invoice

Soft delete an invoice (preserves audit trail).

```http
DELETE /invoices/507f1f77bcf86cd799439013
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Invoice deleted successfully",
  "invoice": {
    "_id": "507f1f77bcf86cd799439013",
    "invoiceNumber": "INV-001",
    "isDeleted": true,
    "deletedAt": "2026-01-23T14:20:00.000Z"
  }
}
```

---

## Error Codes

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - No permission |
| 404 | Not Found - Resource not found |
| 409 | Conflict - Duplicate/constraint violation |
| 500 | Server Error - Internal error |

### Error Response Format

```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": {
    "field": "fieldName",
    "constraint": "unique"
  }
}
```

### Common Error Codes

| Code | Meaning |
|------|---------|
| INVALID_CREDENTIALS | Email/password combination invalid |
| EMAIL_NOT_VERIFIED | User email not yet verified |
| TOKEN_EXPIRED | JWT token has expired |
| TOKEN_INVALID | JWT token is invalid/malformed |
| DUPLICATE_EMAIL | Email already in use |
| DUPLICATE_INVOICE_NUMBER | Invoice number not unique |
| ITEMS_LIMIT_EXCEEDED | More than 100 items in invoice |
| DISCOUNT_CONFLICT | Both discount types specified |
| NOT_FOUND | Resource does not exist |
| FORBIDDEN | No permission to access resource |

---

## Rate Limiting

**Global Limits:**
- 100 requests per minute per IP
- 1000 requests per hour per API key

**Response Headers:**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 97
X-RateLimit-Reset: 1642951234
```

**Rate Limit Exceeded (429):**
```json
{
  "error": "Too many requests",
  "code": "RATE_LIMIT_EXCEEDED",
  "retryAfter": 60
}
```

---

## Examples

### cURL - Register and Login

```bash
# Register
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "name": "John Doe",
    "companyName": "Acme Corp"
  }'

# Login
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }'

# Save token for next requests
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Get profile (requires token)
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

### JavaScript/Fetch - Create Invoice

```javascript
const token = localStorage.getItem('authToken');

const response = await fetch('http://localhost:5000/api/invoices', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    clientId: '507f1f77bcf86cd799439012',
    invoiceNumber: 'INV-001',
    issueDate: '2026-01-23',
    dueDate: '2026-02-23',
    items: [
      {
        description: 'Service',
        quantity: 10,
        unitPrice: 100,
        taxRate: 10
      }
    ],
    discountType: 'percentage',
    discountPercentage: 5
  })
});

const data = await response.json();
console.log('Created invoice:', data.invoice);
console.log('Calculated totals:', data.totals);
```

---

**Last Updated:** January 23, 2026  
**API Version:** 1.0  
**Schema Version:** 2.1 with all 8 gap fixes implemented
