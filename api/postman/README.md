# Lab Platform API Postman Collections v5

This directory contains comprehensive Postman collections for testing the Lab Platform API endpoints, separated into user and admin collections.

## 📁 Files Overview

### Collections
- **`User-API-Collection-v5.json`** - Complete collection of all user-facing APIs
- **`Admin-API-Collection-v5.json`** - Complete collection of all admin-facing APIs
- **`Lab-Platform-Environment-v5.postman_environment.json`** - Environment variables for both collections

## 🚀 Quick Start

### 1. Import Collections
1. Open Postman
2. Click **Import** in the top left
3. Select the JSON files:
   - Import `User-API-Collection-v5.json`
   - Import `Admin-API-Collection-v5.json`
   - Import `Lab-Platform-Environment-v5.postman_environment.json`

### 2. Set Environment
1. In Postman, select the **"Lab Platform Environment v5"** environment from the dropdown
2. Make sure the environment is active (highlighted in orange)

### 3. Configure Base URL
Update the `base_url` variable in the environment if your API is running on a different port:
- Local development: `http://localhost:5000`
- Production: `https://your-api-domain.com`

## 📚 API Endpoints Coverage

### User APIs (`User-API-Collection-v5.json`)

#### 🔐 Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - User logout

#### 🧪 Tests
- `GET /api/tests` - Get all tests (with pagination, filtering)
- `GET /api/tests/:id` - Get test by ID
- `GET /api/tests/categories` - Get test categories

#### 📦 Packages
- `GET /api/packages` - Get all packages (with pagination, filtering)
- `GET /api/packages/:id` - Get package by ID
- `GET /api/packages/categories` - Get package categories

#### 🏥 Labs
- `GET /api/labs` - Get all labs (with pagination, filtering)
- `GET /api/labs/:id` - Get lab by ID
- `GET /api/labs/search` - Search labs

#### 📅 Bookings
- `GET /api/bookings/tests/available` - Get available tests for booking
- `GET /api/bookings/packages/available` - Get available packages for booking
- `POST /api/bookings` - Create new booking
- `GET /api/bookings/my-bookings` - Get user's bookings
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id` - Update booking
- `PATCH /api/bookings/:id/cancel` - Cancel booking

#### 📊 Reports
- `GET /api/reports/my-reports` - Get user's reports
- `GET /api/reports/:id` - Get report by ID
- `GET /api/reports/:id/download` - Download report

#### 💳 Payments
- `POST /api/payments` - Create payment
- `GET /api/payments/:id` - Get payment by ID
- `GET /api/payments/my-payments` - Get user's payments

#### 🔔 Notifications
- `GET /api/notifications` - Get user notifications
- `PATCH /api/notifications/:id/read` - Mark notification as read
- `PATCH /api/notifications/mark-all-read` - Mark all as read

### Admin APIs (`Admin-API-Collection-v5.json`)

#### 🔐 Admin Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/logout` - Admin logout

#### 📊 Dashboard
- `GET /api/admin/dashboard/stats` - Get dashboard statistics
- `GET /api/admin/dashboard/activities` - Get recent activities
- `GET /api/admin/dashboard/revenue` - Get revenue analytics

#### 🧪 Tests Management
- `POST /api/tests` - Create test
- `PUT /api/tests/:id` - Update test
- `DELETE /api/tests/:id` - Delete test

#### 📦 Packages Management
- `POST /api/packages` - Create package
- `PUT /api/packages/:id` - Update package
- `DELETE /api/packages/:id` - Delete package

#### 🏥 Labs Management
- `POST /api/labs` - Create lab
- `PUT /api/labs/:id` - Update lab
- `DELETE /api/labs/:id` - Delete lab
- `PATCH /api/labs/:id/verify` - Verify lab

#### 📅 Bookings Management
- `GET /api/bookings/admin/all` - Get all bookings
- `PATCH /api/bookings/admin/:id/status` - Update booking status
- `GET /api/bookings/stats/summary` - Get booking statistics

#### 👥 Users Management
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get user by ID
- `PATCH /api/admin/users/:id/status` - Update user status
- `DELETE /api/admin/users/:id` - Delete user

#### 📊 Reports Management
- `GET /api/reports/admin/all` - Get all reports
- `POST /api/reports/admin/create` - Create report
- `PUT /api/reports/admin/:id` - Update report
- `DELETE /api/reports/admin/:id` - Delete report

#### 💳 Payments Management
- `GET /api/payments/admin/all` - Get all payments
- `PATCH /api/payments/admin/:id/status` - Update payment status
- `POST /api/payments/admin/:id/refund` - Refund payment

#### 🔔 Notifications Management
- `POST /api/notifications/admin/send` - Send notification
- `GET /api/notifications/admin/all` - Get all notifications
- `DELETE /api/notifications/admin/:id` - Delete notification

#### 🏷️ Categories Management
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

## 🔧 Environment Variables

### Default Variables
- `base_url` - API base URL (default: `http://localhost:5000`)
- `user_*` - User authentication and data variables
- `admin_*` - Admin authentication and data variables
- `*_id` - Dynamic IDs set during test execution

### Dynamic Variables
The following variables are automatically set during test execution:
- `user_token` - JWT token for authenticated requests
- `admin_token` - JWT token for admin requests
- `test_id` - ID of created test
- `package_id` - ID of created package
- `lab_id` - ID of created lab
- `booking_id` - ID of created booking
- `report_id` - ID of created report
- `payment_id` - ID of created payment
- `notification_id` - ID of created notification

## 🧪 Test Scripts

Each request includes test scripts that:
1. **Validate responses** - Check status codes and response structure
2. **Store variables** - Automatically save IDs and tokens for subsequent requests
3. **Handle authentication** - Store JWT tokens for authenticated endpoints

## 📝 Usage Instructions

### For User APIs
1. Start with **"Register New User"** or **"User Login"** to get authentication token
2. The token will be automatically stored in `user_token` environment variable
3. Subsequent authenticated requests will use this token automatically

### For Admin APIs
1. Start with **"Admin Login"** to get admin authentication token
2. The token will be automatically stored in `admin_token` environment variable
3. Subsequent admin requests will use this token automatically

### Creating Test Data
1. Use the **"Create"** endpoints in each section to generate test data
2. IDs will be automatically stored for use in other requests
3. Example: Create a test → `test_id` is stored → Use `test_id` in booking creation

## 🔍 Testing Scenarios

### Complete User Journey
1. Register/Login → Get user token
2. Browse tests/packages → View available options
3. Create booking → Book tests/packages
4. View bookings → Check booking status
5. Make payment → Complete the booking
6. View reports → Access test results

### Complete Admin Workflow
1. Admin login → Get admin token
2. Create test/package/lab → Add services
3. View dashboard → Check statistics
4. Manage bookings → Update booking status
5. Create reports → Generate test reports
6. Manage users → Handle user accounts

## 🚨 Important Notes

1. **Authentication Required**: Most endpoints require valid JWT tokens
2. **Sequential Execution**: Some requests depend on others (e.g., create before update)
3. **Environment Variables**: Ensure the correct environment is selected
4. **API Server**: Make sure the API server is running on the configured base URL
5. **Data Persistence**: Created data persists in the database unless deleted

## 🐛 Troubleshooting

### Common Issues
1. **401 Unauthorized**: Check if authentication token is set and valid
2. **403 Forbidden**: Ensure you have the correct role (user vs admin)
3. **404 Not Found**: Verify the endpoint URL and resource IDs
4. **500 Server Error**: Check API server logs for detailed error information

### Reset Environment
To clear all stored variables and start fresh:
1. Go to environment settings
2. Click "Reset All" or manually clear the variables
3. Re-import the environment if needed

## 📞 Support

For any issues with the Postman collections or API endpoints:
1. Check the API server logs
2. Verify the environment variables
3. Ensure the API server is running
4. Check the request/response payloads for errors

---

**Version**: v5.0  
**Last Updated**: February 2, 2026  
**Compatible with**: Lab Platform API v2.0+
