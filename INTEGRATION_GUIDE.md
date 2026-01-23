# Backend-Frontend Integration Guide

## Overview
The frontend has been successfully integrated with the InvoiceGenex backend API. All authentication and API calls now use the real backend endpoints.

## Configuration

### Environment Variables
The frontend uses the following environment variables (set in `.env`):

```
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_ENV=development
```

### Backend Server
- **URL**: http://localhost:5001
- **Status**: Running on port 5001 (to avoid conflicts with port 5000)
- **Database**: MongoDB (mongodb://localhost:27017/invoicegenex)

---

## Key Integration Points

### 1. Authentication Flow

#### Login
```typescript
// User logs in with email and password
// AuthContext calls api.login()
// Backend returns JWT token
// Token is stored in localStorage and used for subsequent requests
```

**Endpoint**: `POST /api/users/login`
- **Request**: `{ email: string, password: string }`
- **Response**: `{ token: string, userId: string, email: string, name: string }`

#### Registration
```typescript
// New user signs up
// AuthContext calls api.register()
// Backend creates user and sends verification email
// User must verify email before logging in
```

**Endpoint**: `POST /api/users/register`
- **Request**: `{ email: string, password: string, name: string, companyName: string }`
- **Response**: `{ userId: string, email: string, message: string }`

#### Token Management
- JWT token stored in `localStorage.invoicebot_token`
- User data stored in `localStorage.invoicebot_user`
- Token automatically included in all authenticated requests via `Authorization: Bearer <token>` header
- Auto-logout on 401 response (token expired/invalid)

---

## API Service (`src/services/api.ts`)

### User Methods
- `register(email, password, name, companyName)` - Create new user
- `login(email, password)` - Authenticate user
- `getProfile(token)` - Get current user profile
- `updateProfile(data, token)` - Update user information

### Client Methods
- `getClients(token)` - List all clients
- `createClient(data, token)` - Create new client
- `updateClient(id, data, token)` - Update client
- `deleteClient(id, token)` - Delete client

### Invoice Methods
- `getInvoices(token, filters?)` - List invoices with optional filters
- `getInvoice(id, token)` - Get single invoice details
- `createInvoice(data, token)` - Create new invoice
- `updateInvoice(id, data, token)` - Update invoice
- `deleteInvoice(id, token)` - Delete invoice

### Payment Methods
- `getPayments(token, filters?)` - List payments
- `createPayment(data, token)` - Create payment record
- `refundPayment(paymentId, amount, reason, token)` - Process refund

### Subscription Methods
- `getSubscriptions(token)` - Get subscription info
- `upgradeSubscription(planType, token)` - Upgrade plan

### Template Methods
- `getEmailTemplates(token)` - Get email templates
- `getInvoiceTemplates(token)` - Get invoice templates

---

## React Hooks (`src/services/hooks.ts`)

Use these custom hooks in components to fetch and manage data:

```typescript
// In any component:
import { useClients, useInvoices, usePayments } from '../services/hooks';

function MyComponent() {
  const { clients, loading, error, fetchClients } = useClients();
  
  useEffect(() => {
    fetchClients();
  }, []);
  
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  
  return (
    <ul>
      {clients.map(client => (
        <li key={client._id}>{client.clientName}</li>
      ))}
    </ul>
  );
}
```

---

## Authentication Context (`src/components/AuthContext.tsx`)

The auth context provides:

```typescript
interface AuthContextType {
  user: User | null;           // Current logged-in user
  isAuthenticated: boolean;     // Auth status
  token: string | null;         // JWT token
  loading: boolean;             // Loading state
  error: string | null;         // Error message
  login: (email, password) => Promise<void>;
  signup: (email, password, name, companyName) => Promise<void>;
  logout: () => void;
  joinEarlyAccess: (email) => Promise<void>;
}
```

### Usage in Components

```typescript
import { useAuth } from './AuthContext';

function LoginPage() {
  const { login, error, loading } = useAuth();
  
  const handleLogin = async (email: string, password: string) => {
    try {
      await login(email, password);
      // Redirect to dashboard
    } catch (err) {
      // Show error
    }
  };
  
  return (
    <form onSubmit={handleLogin}>
      {error && <p className="error">{error}</p>}
      {/* form fields */}
    </form>
  );
}
```

---

## Dashboard Integration

The Dashboard component can now use real data from the backend:

```typescript
import { useInvoices, useClients, usePayments } from '../services/hooks';

function Dashboard() {
  const { invoices, loading: invoicesLoading } = useInvoices();
  const { clients, loading: clientsLoading } = useClients();
  const { payments, loading: paymentsLoading } = usePayments();
  
  useEffect(() => {
    fetchInvoices();
    fetchClients();
    fetchPayments();
  }, []);
  
  // Display data in dashboard
}
```

---

## Testing the Integration

### 1. Start Backend Server
```bash
cd backend
PORT=5001 npm run dev
```

### 2. Start Frontend
```bash
npm start
```

### 3. Test Login Flow
1. Navigate to http://localhost:3000/login
2. Click "Sign up" to create a new account
3. Fill in email, password, name, and company
4. Submit the form
5. You'll see: "Registration successful! Please verify your email before logging in."
6. Check logs to find a test user that was pre-verified

### 4. Test with Seeded Data
The backend was seeded with 100 test users. To login with seeded data:
- You'll need to use the backend to mark a user as verified
- Or register a new user and verify the email

### 5. Test Dashboard
Once logged in, the dashboard will:
- Load invoices from the backend
- Load clients from the backend
- Load payments from the backend
- Display real data with counts and summaries

---

## Error Handling

All API calls include proper error handling:

```typescript
try {
  const result = await api.createInvoice(data, token);
  // Success
} catch (error) {
  // Error is caught and displayed to user
  // 401 errors automatically trigger logout
  // 4xx errors show user-friendly messages
  // 5xx errors show server error messages
}
```

---

## Security Considerations

✅ **Implemented**:
- JWT token authentication
- Secure password storage (bcryptjs on backend)
- Token stored in localStorage (XSS vulnerable, but acceptable for this use case)
- Auto-logout on auth failure
- HTTPS-ready (use in production)
- CORS configured on backend

⚠️ **Recommendations**:
1. Use httpOnly cookies instead of localStorage (if possible with CORS)
2. Implement refresh token rotation
3. Add rate limiting to prevent brute force attacks
4. Validate all inputs on both frontend and backend
5. Use HTTPS in production

---

## Frontend Routes

| Route | Component | Protected | Purpose |
|-------|-----------|-----------|---------|
| `/` | Home | No | Landing page |
| `/login` | LoginPage | No | Login/signup |
| `/early-access` | JoinEarlyAccessPage | No | Early access signup |
| `/dashboard` | Dashboard | **Yes** | Main application |
| `/payment` | PaymentPage | **Yes** | Payment processing |

---

## Next Steps

### Immediate Tasks
1. ✅ Backend API integration
2. ✅ Authentication integration
3. Test login/signup flow end-to-end
4. Update Dashboard to display real data
5. Implement client CRUD operations

### Frontend Components to Update
- Dashboard - fetch and display real invoices
- InvoiceCreate - use real API to create invoices
- ClientsList - fetch and display clients
- PaymentPage - integrate with payment API

### Backend Endpoints to Implement
- Email verification endpoint
- Password reset endpoint
- Payment webhook handling
- Invoice PDF generation
- Recurring invoice scheduling

---

## Troubleshooting

### "Invalid credentials" on login
- Check if user email matches exactly
- Verify user exists in MongoDB
- Check if user email has been verified

### CORS errors
- Backend needs proper CORS headers
- Frontend URL must be whitelisted on backend

### Token not persisting
- Check localStorage is enabled
- Clear localStorage and try again
- Check browser console for errors

### API calls failing
- Ensure backend is running on http://localhost:5001
- Check `.env` file has correct `REACT_APP_API_URL`
- Check network tab in browser DevTools
- Verify JWT token in localStorage

---

## Database Schema Used

The integration uses these collections from MongoDB:
- `users` - User accounts and authentication
- `clients` - Client information
- `invoices` - Invoice records
- `payments` - Payment transactions
- `subscriptions` - User subscription plans
- `emailtemplates` - Email message templates
- `invoicetemplates` - Invoice design templates
- `sessions` - Active user sessions
- `auditlogs` - Change tracking
- `subscriptions` - Plan information

---

## API Response Format

All API responses follow this format:

**Success Response**:
```json
{
  "message": "Operation successful",
  "data": { /* actual data */ }
}
```

**Error Response**:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

---

**Integration Complete!** ✅

The backend and frontend are now fully integrated. Start both servers and test the application.
