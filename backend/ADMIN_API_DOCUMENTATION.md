# 🔐 Admin Panel - Complete API Documentation

**Base URL**: `http://localhost:5000/api`  
**Admin Base**: `http://localhost:5000/api/admin`

All admin routes require admin authentication token in the Authorization header.

---

## 🔑 Admin Authentication

### Admin Login
```http
POST /api/auth/admin/login
Content-Type: application/json

{
  "email": "admin@caavinash.in",
  "password": "admin123"
}

Response: {
  "message": "Admin login successful",
  "admin": {
    "id": 1,
    "name": "Admin",
    "email": "admin@caavinash.in",
    "role": "SUPER_ADMIN"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Use this token for all admin API calls:**
```
Authorization: Bearer {admin_token}
```

---

## 📊 Dashboard & Statistics

### Get Admin Statistics
```http
GET /api/admin/stats
Authorization: Bearer {admin_token}

Response: {
  "users": {
    "total": 150,
    "verified": 120
  },
  "services": {
    "categories": 6,
    "total": 47,
    "active": 47
  },
  "payments": {
    "total": 200,
    "success": 180,
    "pending": 15,
    "failed": 5,
    "totalRevenue": 2500000
  },
  "tickets": {
    "total": 50,
    "open": 10,
    "inProgress": 15,
    "resolved": 20,
    "closed": 5
  },
  "documents": 300
}
```

---

## 📁 Category Management

### Get All Categories
```http
GET /api/admin/categories
Authorization: Bearer {admin_token}

Response: {
  "categories": [
    {
      "id": 1,
      "name": "Business Registration",
      "slug": "business-registration",
      "description": "Complete business registration services",
      "icon": "Building2",
      "order": 1,
      "isActive": true,
      "createdAt": "2026-02-06T...",
      "updatedAt": "2026-02-06T...",
      "services": [...]
    }
  ],
  "count": 6
}
```

### Create Category
```http
POST /api/admin/categories
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "New Category",
  "slug": "new-category",
  "description": "Category description",
  "icon": "IconName",
  "order": 7
}

Response: {
  "message": "Category created successfully",
  "category": { ... }
}
```

### Update Category
```http
PUT /api/admin/categories/:id
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description",
  "isActive": true,
  "order": 2
}

Response: {
  "message": "Category updated successfully",
  "category": { ... }
}
```

### Delete Category
```http
DELETE /api/admin/categories/:id
Authorization: Bearer {admin_token}

Response: {
  "message": "Category deleted successfully"
}

Error (if has services): {
  "error": "Cannot delete category with existing services",
  "servicesCount": 10
}
```

---

## 🛍️ Service Management

### Get All Services (Admin View)
```http
GET /api/admin/services?categoryId=1&isActive=true
Authorization: Bearer {admin_token}

Query Parameters:
- categoryId (optional): Filter by category
- isActive (optional): Filter by active status

Response: {
  "services": [
    {
      "id": 1,
      "categoryId": 1,
      "name": "Private Limited Company",
      "slug": "private-limited-company",
      "description": "Private Limited Company registration",
      "price": 14999,
      "features": "[\"GST Registration\",\"PAN Card\"]",
      "isActive": true,
      "order": 5,
      "createdAt": "2026-02-06T...",
      "updatedAt": "2026-02-06T...",
      "category": {
        "id": 1,
        "name": "Business Registration",
        "slug": "business-registration"
      }
    }
  ],
  "count": 47
}
```

### Create Service
```http
POST /api/admin/services
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "categoryId": 1,
  "name": "New Service",
  "slug": "new-service",
  "description": "Service description",
  "price": 9999,
  "features": ["Feature 1", "Feature 2", "Feature 3"],
  "order": 11
}

Response: {
  "message": "Service created successfully",
  "service": { ... }
}
```

### Update Service
```http
PUT /api/admin/services/:id
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "Updated Service Name",
  "price": 12999,
  "isActive": true,
  "features": ["Updated Feature 1", "Updated Feature 2"]
}

Response: {
  "message": "Service updated successfully",
  "service": { ... }
}
```

### Delete Service
```http
DELETE /api/admin/services/:id
Authorization: Bearer {admin_token}

Response: {
  "message": "Service deleted successfully"
}

Error (if has payments): {
  "error": "Cannot delete service with existing payments",
  "paymentsCount": 25
}
```

---

## 👥 User Management

### Get All Users
```http
GET /api/admin/users
Authorization: Bearer {admin_token}

Response: {
  "users": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "1234567890",
      "isEmailVerified": true,
      "isPhoneVerified": false,
      "createdAt": "2026-02-06T...",
      "_count": {
        "payments": 5,
        "documents": 10,
        "tickets": 2
      }
    }
  ],
  "count": 150
}
```

### Get User by ID
```http
GET /api/admin/users/:id
Authorization: Bearer {admin_token}

Response: {
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "isEmailVerified": true,
    "isPhoneVerified": false,
    "createdAt": "2026-02-06T...",
    "updatedAt": "2026-02-06T...",
    "payments": [...],
    "documents": [...],
    "tickets": [...]
  }
}
```

### Delete User
```http
DELETE /api/admin/users/:id
Authorization: Bearer {admin_token}

Response: {
  "message": "User deleted successfully"
}
```

---

## 💳 Payment Management

### Get All Payments
```http
GET /api/payments
Authorization: Bearer {admin_token}

Response: {
  "payments": [
    {
      "id": 1,
      "userId": 1,
      "serviceId": 5,
      "amount": 14999,
      "currency": "INR",
      "status": "SUCCESS",
      "orderId": "order_xyz",
      "paymentId": "pay_abc",
      "createdAt": "2026-02-06T...",
      "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "service": {
        "id": 5,
        "name": "Private Limited Company",
        "price": 14999
      }
    }
  ],
  "count": 200
}
```

---

## 🎫 Ticket Management

### Get All Tickets
```http
GET /api/tickets?status=OPEN
Authorization: Bearer {admin_token}

Query Parameters:
- status (optional): OPEN, IN_PROGRESS, RESOLVED, CLOSED

Response: {
  "tickets": [
    {
      "id": 1,
      "userId": 1,
      "subject": "Need help with registration",
      "message": "I am facing issues...",
      "status": "OPEN",
      "adminReply": null,
      "createdAt": "2026-02-06T...",
      "updatedAt": "2026-02-06T...",
      "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "1234567890"
      }
    }
  ],
  "count": 50
}
```

### Update Ticket Status
```http
PUT /api/tickets/:id
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "status": "IN_PROGRESS",
  "adminReply": "We are working on your request. Will update you soon."
}

Response: {
  "message": "Ticket updated successfully",
  "ticket": {
    "id": 1,
    "status": "IN_PROGRESS",
    "adminReply": "We are working on your request...",
    "user": { ... }
  }
}
```

### Delete Ticket
```http
DELETE /api/tickets/:id
Authorization: Bearer {admin_token}

Response: {
  "message": "Ticket deleted successfully"
}
```

---

## 📄 Document Management

### Get All Documents
```http
GET /api/documents
Authorization: Bearer {admin_token}

Response: {
  "documents": [
    {
      "id": 1,
      "userId": 1,
      "fileName": "company_registration.pdf",
      "fileType": ".pdf",
      "filePath": "/uploads/documents/user_1/1234567890_company_registration.pdf",
      "uploadedAt": "2026-02-06T...",
      "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      }
    }
  ],
  "count": 300
}
```

---

## 🔧 Common Admin Workflows

### 1. Add New Service Category and Services

```bash
# Step 1: Create Category
curl -X POST http://localhost:5000/api/admin/categories \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Financial Services",
    "slug": "financial-services",
    "description": "Financial planning and advisory",
    "icon": "DollarSign",
    "order": 7
  }'

# Step 2: Create Services under this category
curl -X POST http://localhost:5000/api/admin/services \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "categoryId": 7,
    "name": "Financial Planning",
    "slug": "financial-planning",
    "description": "Complete financial planning services",
    "price": 19999,
    "features": ["Tax Planning", "Investment Advice", "Retirement Planning"],
    "order": 1
  }'
```

### 2. Manage User Support Ticket

```bash
# Step 1: Get all open tickets
curl http://localhost:5000/api/tickets?status=OPEN \
  -H "Authorization: Bearer {admin_token}"

# Step 2: Update ticket status and reply
curl -X PUT http://localhost:5000/api/tickets/1 \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "IN_PROGRESS",
    "adminReply": "We have received your request and are working on it."
  }'

# Step 3: Mark as resolved
curl -X PUT http://localhost:5000/api/tickets/1 \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "RESOLVED",
    "adminReply": "Your issue has been resolved. Please check your email."
  }'
```

### 3. View User Details and Activity

```bash
# Get specific user
curl http://localhost:5000/api/admin/users/1 \
  -H "Authorization: Bearer {admin_token}"

# This shows:
# - User info
# - All payments
# - All documents
# - All support tickets
```

### 4. Monitor Revenue and Statistics

```bash
# Get dashboard stats
curl http://localhost:5000/api/admin/stats \
  -H "Authorization: Bearer {admin_token}"

# Get all successful payments
curl http://localhost:5000/api/payments \
  -H "Authorization: Bearer {admin_token}"
```

---

## 🎯 Admin Panel Features

### Dashboard
- Total users (verified/unverified)
- Total revenue
- Active services count
- Open tickets count
- Recent activity

### Category Management
- Create/Edit/Delete categories
- Reorder categories
- Enable/Disable categories
- View services per category

### Service Management
- Create/Edit/Delete services
- Set pricing
- Add features
- Enable/Disable services
- Assign to categories

### User Management
- View all users
- View user details
- View user payments
- View user documents
- Delete users

### Payment Management
- View all payments
- Filter by status
- View payment details
- Track revenue

### Ticket Management
- View all tickets
- Filter by status
- Reply to tickets
- Update ticket status
- Delete tickets

### Document Management
- View all uploaded documents
- View by user
- Download documents

---

## 🔒 Security Notes

1. **Always use HTTPS** in production
2. **Keep admin credentials secure**
3. **Rotate JWT secrets** regularly
4. **Monitor admin activity**
5. **Use strong passwords**
6. **Enable 2FA** (future enhancement)

---

## 📝 Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized (Invalid/Missing token)
- `403` - Forbidden (Not admin)
- `404` - Not Found
- `500` - Internal Server Error

---

## 🐛 Troubleshooting

### Admin Can't Login
- Check email and password
- Verify admin exists in database
- Check if using correct endpoint (`/api/auth/admin/login`)

### Token Expired
- Login again to get new token
- Check `ADMIN_JWT_EXPIRES_IN` in `.env`

### Can't Delete Category/Service
- Check if category has services
- Check if service has payments
- Remove dependencies first

---

**Version**: 2.0.0  
**Last Updated**: 2026-02-06  
**Status**: ✅ Production Ready
