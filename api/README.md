# 🏥 Lab Platform Microservices Architecture

## 📋 Overview

This is a comprehensive healthcare laboratory platform built with microservices architecture, following the pattern shown in the architecture diagram.

## 🤖 How the backend works (simple)

- The backend is made of small services, each doing one job: authentication, test catalog, bookings, sample collection, reports, payments, and notifications.
- Clients (web or mobile) call the API Gateway. The gateway checks authentication and forwards requests to the correct service.
- Each service exposes HTTP endpoints, uses controllers to handle requests, and uses Mongoose models to read/write its MongoDB database.
- Time-consuming work (PDF report creation, syncing with external labs, sending emails/SMS) runs as background jobs or separate worker services.
- Third-party systems (payment gateways, lab partner APIs, Twilio/SMTP) are called only by the services that need them.
- Configuration and secrets live in `.env` files (or a secret manager in production). Services can be run individually (npm) or together via `docker-compose`/Kubernetes.


## 🏗️ Architecture

### **Services**

| Service | Port | Description |
|---------|------|-------------|
| **API Gateway** | 3000 | Central entry point, authentication & routing |
| **Auth Service** | 5001 | User authentication & management |
| **Test Catalog Service** | 5002 | Tests, packages & lab partners |
| **Booking Service** | 5003 | Appointment booking & scheduling |
| **Sample Collection Service** | 5004 | Home collection & phlebotomist tracking |
| **Report Service** | 5005 | PDF report generation & management |
| **Payment Service** | 5006 | Payment processing (Razorpay, PayU) |
| **Notification Service** | 5007 | SMS, Email, WhatsApp notifications |
| **Lab Integration Service** | 5008 | External lab partners integration |

### **Infrastructure**

- **MongoDB**: Primary database (multiple databases per service)
- **Redis**: Caching & session management
- **Docker**: Container orchestration
- **API Gateway**: Load balancing & security

## 🚀 Quick Start

### **Using Docker (Recommended)**

```bash
# Clone the repository
git clone <repository-url>
cd lab-platform

# Start all services
docker-compose up -d

# Check service health
curl http://localhost:3000/health
```

### **Manual Setup**

```bash
# Install dependencies for each service
cd services/auth-service && npm install
cd ../test-catalog-service && npm install
# ... repeat for all services

# Start each service in separate terminals
cd services/auth-service && npm run dev
cd services/test-catalog-service && npm run dev
cd api-gateway && npm run dev
```

## 🌐 API Endpoints

### **Authentication**
```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
PUT  /api/auth/profile
```

### **Test Catalog**
```
GET  /api/tests
GET  /api/tests/:id
GET  /api/packages
GET  /api/packages/:id
GET  /api/labs
GET  /api/categories
```

### **Bookings**
```
POST /api/bookings
GET  /api/bookings/my
GET  /api/bookings/:id
PUT  /api/bookings/:id/reschedule
PUT  /api/bookings/:id/cancel
```

### **Sample Collection**
```
POST /api/collection/track
GET  /api/collection/phlebotomist/:id/location
PUT  /api/collection/status/:bookingId
```

### **Reports**
```
GET  /api/reports/booking/:bookingId
GET  /api/reports/:id/download
POST /api/reports/generate
```

### **Payments**
```
POST /api/payments/create
POST /api/payments/verify
GET  /api/payments/:id/status
```

### **Notifications**
```
POST /api/notifications/send
GET  /api/notifications/user/:userId
```

## 🔧 Environment Variables

### **API Gateway (.env)**
```env
NODE_ENV=production
CLIENT_URL=http://localhost:3002
JWT_SECRET=your_jwt_secret_here

# Service URLs
AUTH_SERVICE_URL=http://localhost:5001
TEST_CATALOG_SERVICE_URL=http://localhost:5002
BOOKING_SERVICE_URL=http://localhost:5003
SAMPLE_COLLECTION_SERVICE_URL=http://localhost:5004
REPORT_SERVICE_URL=http://localhost:5005
PAYMENT_SERVICE_URL=http://localhost:5006
NOTIFICATION_SERVICE_URL=http://localhost:5007
LAB_INTEGRATION_SERVICE_URL=http://localhost:5008
```

### **Auth Service (.env)**
```env
NODE_ENV=production
PORT=5001
MONGODB_URI=mongodb://localhost:27017/lab_auth
JWT_SECRET=your_jwt_secret_here
```

### **Test Catalog Service (.env)**
```env
NODE_ENV=production
PORT=5002
MONGODB_URI=mongodb://localhost:27017/lab_test_catalog
```

### **Booking Service (.env)**
```env
NODE_ENV=production
PORT=5003
MONGODB_URI=mongodb://localhost:27017/lab_bookings
```

### **Report Service (.env)**
```env
NODE_ENV=production
PORT=5005
MONGODB_URI=mongodb://localhost:27017/lab_reports
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=lab-reports
```

### **Payment Service (.env)**
```env
NODE_ENV=production
PORT=5006
MONGODB_URI=mongodb://localhost:27017/lab_payments
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret
PAYU_MERCHANT_KEY=your_payu_key
PAYU_MERCHANT_SALT=your_payu_salt
```

### **Notification Service (.env)**
```env
NODE_ENV=production
PORT=5007
MONGODB_URI=mongodb://localhost:27017/lab_notifications
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
```

### **Lab Integration Service (.env)**
```env
NODE_ENV=production
PORT=5008
MONGODB_URI=mongodb://localhost:27017/lab_integration
THYROCARE_API_KEY=your_thyrocare_key
DR_LAL_PATH_API_KEY=your_drlal_key
METROPOLIS_API_KEY=your_metropolis_key
```

## 📊 Database Schema

### **Auth Service Database (lab_auth)**
- `users` - User profiles and authentication
- `roles` - User roles and permissions

### **Test Catalog Database (lab_test_catalog)**
- `tests` - Individual test information
- `packages` - Test packages
- `labpartners` - Partner lab information
- `categories` - Test categories

### **Booking Database (lab_bookings)**
- `bookings` - Booking information
- `timeslots` - Available time slots
- `availability` - Lab availability

### **Sample Collection Database (lab_sample_collection)**
- `collections` - Sample collection records
- `phlebotomists` - Phlebotomist information
- `tracking` - Real-time tracking data

### **Report Database (lab_reports)**
- `reports` - Generated reports
- `templates` - Report templates

### **Payment Database (lab_payments)**
- `payments` - Payment records
- `transactions` - Transaction history

### **Notification Database (lab_notifications)**
- `notifications` - Notification records
- `templates` - Notification templates

### **Lab Integration Database (lab_integration)**
- `integrations` - External lab integrations
- `synclogs` - Synchronization logs

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **API Gateway**: Centralized security and rate limiting
- **CORS**: Cross-origin resource sharing configuration
- **Helmet**: Security headers
- **Rate Limiting**: Prevent abuse and DDoS attacks
- **Input Validation**: Request validation and sanitization

## 📈 Monitoring & Logging

- **Health Checks**: `/health` endpoint for all services
- **Structured Logging**: Morgan for HTTP request logging
- **Error Handling**: Centralized error handling
- **Service Discovery**: Automatic service health monitoring

## 🚀 Deployment

### **Production Deployment**

```bash
# Build and deploy with Docker
docker-compose -f docker-compose.prod.yml up -d

# Or use Kubernetes
kubectl apply -f k8s/
```

### **Environment Setup**

1. **Development**: Local development with individual services
2. **Staging**: Docker Compose with staging configurations
3. **Production**: Kubernetes cluster with auto-scaling

## 🧪 Testing

```bash
# Run tests for all services
npm run test

# Run integration tests
npm run test:integration

# Run API tests
npm run test:api
```

## 📝 API Documentation

- **Swagger**: Available at `/api-docs` for each service
- **Postman**: Collection available in `/docs/postman`
- **OpenAPI**: Specification files in `/docs/openapi`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📞 Support

For support and questions:
- 📧 Email: support@labplatform.com
- 📱 Phone: +1-800-LAB-HELP
- 💬 Discord: [Join our community](https://discord.gg/labplatform)

---

**🏥 Built with ❤️ for Healthcare**