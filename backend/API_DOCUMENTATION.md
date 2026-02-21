# 🚀 CA Website Backend - Complete API Documentation

**Base URL**: `http://localhost:5001/api`  
**Production URL**: `http://your-ec2-instance.com/api`

---

## 📡 API Endpoints

### 🔐 Authentication (`/api/auth`)

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890"
}

Response: {
  "message": "User registered successfully",
  "user": { ... },
  "token": "jwt_token_here"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: {
  "message": "Login successful",
  "user": { ... },
  "token": "jwt_token_here"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}

Response: {
  "user": { ... }
}
```

#### Admin Login
```http
POST /api/auth/admin/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "admin123"
}

Response: {
  "message": "Admin login successful",
  "admin": { ... },
  "token": "admin_jwt_token_here"
}
```

---

### 📋 Services (`/api/services`)

#### Get All Services
```http
GET /api/services

Response: {
  "services": [...],
  "count": 10
}
```

#### Get Service by ID
```http
GET /api/services/:id

Response: {
  "service": { ... }
}
```

#### Get Service by Slug
```http
GET /api/services/slug/:slug

Response: {
  "service": { ... }
}
```

#### Create Service (Admin Only)
```http
POST /api/services
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Company Registration",
  "slug": "company-registration",
  "description": "Complete company registration service",
  "price": 10000,
  "features": ["GST Registration", "PAN Card", "TAN"]
}

Response: {
  "message": "Service created successfully",
  "service": { ... }
}
```

#### Update Service (Admin Only)
```http
PUT /api/services/:id
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 12000
}

Response: {
  "message": "Service updated successfully",
  "service": { ... }
}
```

#### Delete Service (Admin Only)
```http
DELETE /api/services/:id
Authorization: Bearer {admin_token}

Response: {
  "message": "Service deleted successfully"
}
```

---

### 💳 Payments (`/api/payments`)

#### Create Payment Order
```http
POST /api/payments/create-order
Authorization: Bearer {token}
Content-Type: application/json

{
  "serviceId": 1,
  "amount": 10000
}

Response: {
  "message": "Order created successfully",
  "payment": { ... },
  "orderId": "order_xyz",
  "razorpayKeyId": "rzp_test_..."
}
```

#### Verify Payment
```http
POST /api/payments/verify
Authorization: Bearer {token}
Content-Type: application/json

{
  "paymentId": "pay_xyz",
  "orderId": "order_xyz",
  "signature": "signature_here"
}

Response: {
  "message": "Payment verified successfully",
  "payment": { ... }
}
```

#### Get User Payments
```http
GET /api/payments/my-payments
Authorization: Bearer {token}

Response: {
  "payments": [...],
  "count": 5
}
```

#### Get Payment by ID
```http
GET /api/payments/:id
Authorization: Bearer {token}

Response: {
  "payment": { ... }
}
```

#### Get All Payments (Admin Only)
```http
GET /api/payments
Authorization: Bearer {admin_token}

Response: {
  "payments": [...],
  "count": 50
}
```

---

### 📄 Documents (`/api/documents`)

#### Upload Document
```http
POST /api/documents/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

FormData: {
  document: File
}

Response: {
  "message": "Document uploaded successfully",
  "document": { ... }
}
```

#### Get User Documents
```http
GET /api/documents/my-documents
Authorization: Bearer {token}

Response: {
  "documents": [...],
  "count": 10
}
```

#### Get Document by ID
```http
GET /api/documents/:id
Authorization: Bearer {token}

Response: {
  "document": { ... }
}
```

#### Download Document
```http
GET /api/documents/:id/download
Authorization: Bearer {token}

Response: File download
```

#### Delete Document
```http
DELETE /api/documents/:id
Authorization: Bearer {token}

Response: {
  "message": "Document deleted successfully"
}
```

#### Get All Documents (Admin Only)
```http
GET /api/documents
Authorization: Bearer {admin_token}

Response: {
  "documents": [...],
  "count": 100
}
```

---

### 🎫 Support Tickets (`/api/tickets`)

#### Create Ticket
```http
POST /api/tickets
Authorization: Bearer {token}
Content-Type: application/json

{
  "subject": "Need help with registration",
  "message": "I am facing issues with company registration..."
}

Response: {
  "message": "Support ticket created successfully",
  "ticket": { ... }
}
```

#### Get User Tickets
```http
GET /api/tickets/my-tickets
Authorization: Bearer {token}

Response: {
  "tickets": [...],
  "count": 5
}
```

#### Get Ticket by ID
```http
GET /api/tickets/:id
Authorization: Bearer {token}

Response: {
  "ticket": { ... }
}
```

#### Get All Tickets (Admin Only)
```http
GET /api/tickets?status=OPEN
Authorization: Bearer {admin_token}

Response: {
  "tickets": [...],
  "count": 20
}
```

#### Update Ticket Status (Admin Only)
```http
PUT /api/tickets/:id
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "adminReply": "We are working on your request..."
}

Response: {
  "message": "Ticket updated successfully",
  "ticket": { ... }
}
```

#### Delete Ticket (Admin Only)
```http
DELETE /api/tickets/:id
Authorization: Bearer {admin_token}

Response: {
  "message": "Ticket deleted successfully"
}
```

---

### 📊 Dashboard (`/api/dashboard`)

#### Get User Dashboard
```http
GET /api/dashboard/user
Authorization: Bearer {token}

Response: {
  "user": { ... },
  "stats": {
    "totalPayments": 10,
    "successfulPayments": 8,
    "totalSpent": 50000,
    "documents": 15,
    "tickets": {
      "total": 5,
      "open": 1,
      "inProgress": 2,
      "resolved": 2,
      "closed": 0
    }
  },
  "recentActivity": {
    "payments": [...],
    "tickets": [...]
  }
}
```

#### Get Admin Dashboard
```http
GET /api/dashboard/admin
Authorization: Bearer {admin_token}

Response: {
  "stats": {
    "users": {
      "total": 100,
      "verified": 75
    },
    "payments": {
      "total": 500,
      "success": 450,
      "pending": 30,
      "failed": 20,
      "totalRevenue": 5000000
    },
    "services": 15,
    "tickets": {
      "total": 200,
      "open": 50,
      "inProgress": 30,
      "resolved": 100,
      "closed": 20
    },
    "documents": 1000
  },
  "recentActivity": {
    "users": [...],
    "payments": [...],
    "tickets": [...]
  }
}
```

---

## 🔒 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer {token}
```

### User Token
- Obtained from `/api/auth/login` or `/api/auth/register`
- Valid for 7 days (configurable)
- Used for user-specific endpoints

### Admin Token
- Obtained from `/api/auth/admin/login`
- Valid for 24 hours (configurable)
- Used for admin-only endpoints

---

## 📝 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

---

## 🧪 Testing with cURL

### Register and Login
```bash
# Register
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Get Services
```bash
curl http://localhost:5001/api/services
```

### Create Payment Order
```bash
curl -X POST http://localhost:5001/api/payments/create-order \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"serviceId":1,"amount":10000}'
```

### Upload Document
```bash
curl -X POST http://localhost:5001/api/documents/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "document=@/path/to/file.pdf"
```

### Create Support Ticket
```bash
curl -X POST http://localhost:5001/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"subject":"Help needed","message":"I need assistance..."}'
```

---

## 🚀 Frontend Integration

Update your frontend `AuthContext.tsx` to use the correct API URL:

```typescript
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

// Login example
const response = await fetch(`${API_URL}/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ email, password }),
});
```

---

## 📦 Complete API Flow

### User Registration → Service Purchase → Document Upload

1. **Register**: `POST /api/auth/register`
2. **Login**: `POST /api/auth/login` (get token)
3. **Browse Services**: `GET /api/services`
4. **Create Order**: `POST /api/payments/create-order`
5. **Verify Payment**: `POST /api/payments/verify`
6. **Upload Documents**: `POST /api/documents/upload`
7. **Create Ticket**: `POST /api/tickets` (if needed)
8. **Check Dashboard**: `GET /api/dashboard/user`

---

**Version**: 2.0.0  
**Last Updated**: 2026-02-06  
**Status**: ✅ Production Ready
