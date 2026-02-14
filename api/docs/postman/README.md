# 🏥 Lab Platform API - Postman Collection

## 📋 Overview

This Postman collection contains all the API endpoints for the Healthcare Lab Platform microservices architecture. It covers all 9 services with complete request/response examples.

## 🚀 Quick Start

### **1. Import Collection**
1. Open Postman
2. Click **Import** → **Select File**
3. Choose `Lab-Platform-API.postman_collection.json`
4. Click **Import**

### **2. Configure Environment Variables**
The collection uses these variables:
- `baseUrl`: API Gateway URL (default: `http://localhost:3000`)
- `authToken`: JWT token (auto-populated after login)
- `userId`: Current user ID (auto-populated)
- `bookingId`: Booking ID (auto-populated)
- `testId`: Test ID (auto-populated)
- `packageId`: Package ID (auto-populated)

### **3. Test the APIs**
1. Start with **Authentication Service** → **User Login**
2. The token will be automatically stored in `authToken`
3. Use other endpoints - they will automatically use the stored token

## 📚 API Endpoints by Service

### **🔐 Authentication Service (Port 5001)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | User registration |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/profile` | Update user profile |
| POST | `/api/auth/logout` | User logout |

### **🧪 Test Catalog Service (Port 5002)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tests` | Get all tests with filters |
| GET | `/api/tests/:id` | Get test by ID |
| GET | `/api/packages` | Get all packages |
| GET | `/api/packages/:id` | Get package by ID |
| GET | `/api/labs` | Get lab partners |
| GET | `/api/categories` | Get test categories |

### **📅 Booking Service (Port 5003)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create new booking |
| GET | `/api/bookings/my` | Get user's bookings |
| GET | `/api/bookings/:id` | Get booking by ID |
| PUT | `/api/bookings/:id/reschedule` | Reschedule booking |
| PUT | `/api/bookings/:id/cancel` | Cancel booking |
| POST | `/api/bookings/:id/prescription` | Upload prescription |
| GET | `/api/availability/time-slots` | Get available time slots |
| GET | `/api/bookings/stats/my` | Get booking statistics |

### **🧾 Sample Collection Service (Port 5004)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/collection/track/:bookingId` | Track sample collection |
| PUT | `/api/collection/status/:bookingId` | Update collection status |
| GET | `/api/collection/phlebotomist/:id/location` | Get phlebotomist location |

### **📄 Report Service (Port 5005)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/booking/:bookingId` | Get reports by booking |
| GET | `/api/reports/:id/download` | Download report PDF |
| POST | `/api/reports/generate` | Generate new report |

### **💳 Payment Service (Port 5006)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create` | Create payment |
| POST | `/api/payments/verify` | Verify payment |
| GET | `/api/payments/:id/status` | Get payment status |

### **📢 Notification Service (Port 5007)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/notifications/send` | Send notification |
| GET | `/api/notifications/user/:userId` | Get user notifications |

### **🔗 Lab Integration Service (Port 5008)**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/lab-integration/sync/thyrocare` | Sync with Thyrocare |
| GET | `/api/lab-integration/status/:bookingId` | Get integration status |

## 🧪 Testing Workflows

### **1. Complete Patient Journey**
```
1. POST /api/auth/register (Register user)
2. POST /api/auth/login (Login)
3. GET /api/tests (Browse tests)
4. GET /api/packages (Browse packages)
5. POST /api/bookings (Book test/package)
6. GET /api/bookings/my (View bookings)
7. POST /api/payments/create (Make payment)
8. GET /api/collection/track/:id (Track collection)
9. GET /api/reports/booking/:id (View reports)
```

### **2. Admin Workflow**
```
1. POST /api/auth/login (Admin login)
2. GET /api/bookings/stats/my (View stats)
3. GET /api/labs (Manage lab partners)
4. POST /api/lab-integration/sync/thyrocare (Sync labs)
```

## 🔧 Request Examples

### **User Registration**
```json
{
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "9876543210",
    "password": "password123",
    "role": "patient"
}
```

### **Create Booking**
```json
{
    "tests": [
        {
            "testId": "{{testId}}",
            "testType": "individual"
        }
    ],
    "patientInfo": {
        "name": "John Doe",
        "age": 30,
        "gender": "male",
        "phone": "9876543210",
        "email": "john.doe@example.com"
    },
    "collectionInfo": {
        "type": "home",
        "preferredDate": "2024-02-01",
        "preferredTimeSlot": "09:00-10:00",
        "address": {
            "street": "123 Main St",
            "city": "Mumbai",
            "state": "Maharashtra",
            "pincode": "400001"
        }
    }
}
```

### **Create Payment**
```json
{
    "bookingId": "{{bookingId}}",
    "amount": 1500,
    "paymentMethod": "razorpay",
    "currency": "INR"
}
```

## 📊 Response Formats

### **Success Response**
```json
{
    "success": true,
    "data": {
        // Response data
    },
    "message": "Operation successful"
}
```

### **Error Response**
```json
{
    "success": false,
    "error": "Error message",
    "code": 400
}
```

## 🔐 Authentication

1. **Login**: Use `/api/auth/login` to get JWT token
2. **Token Storage**: Token is automatically stored in `{{authToken}}`
3. **Authorization**: All protected endpoints automatically use the token
4. **Token Refresh**: Re-login if token expires

## 📱 Testing Tips

### **1. Use Collection Runner**
- Run entire test sequence
- Test data flow between endpoints
- Automate testing workflows

### **2. Monitor Variables**
- Check `authToken` after login
- Verify `bookingId` after booking creation
- Track `testId` and `packageId` from catalog

### **3. Error Handling**
- Check response codes (200, 201, 400, 401, 404, 500)
- Review error messages for debugging
- Use Postman console for detailed logs

### **4. File Uploads**
- For prescription upload: Use form-data
- Select actual file from your system
- Ensure file size < 10MB

## 🚨 Common Issues

### **1. Authentication Errors**
- Ensure you're logged in first
- Check if `authToken` is set
- Verify token hasn't expired

### **2. Missing Variables**
- Run test catalog endpoints first
- Check if `testId`/`packageId` are populated
- Run booking creation to get `bookingId`

### **3. Service Unavailable**
- Check if all services are running
- Verify service health endpoints
- Check Docker containers status

## 🌐 Service URLs

| Service | Local URL | Production URL |
|---------|------------|----------------|
| API Gateway | `http://localhost:3000` | `https://api.yourlabplatform.com` |
| Auth Service | `http://localhost:5001` | Internal |
| Test Catalog | `http://localhost:5002` | Internal |
| Booking Service | `http://localhost:5003` | Internal |
| Sample Collection | `http://localhost:5004` | Internal |
| Report Service | `http://localhost:5005` | Internal |
| Payment Service | `http://localhost:5006` | Internal |
| Notification Service | `http://localhost:5007` | Internal |
| Lab Integration | `http://localhost:5008` | Internal |

## 📞 Support

For API issues:
- 📧 Email: api-support@labplatform.com
- 📖 Documentation: [API Docs](../openapi/)
- 🐛 Issues: [GitHub Issues](https://github.com/labplatform/issues)

---

**🏥 Happy Testing with Lab Platform API!**
