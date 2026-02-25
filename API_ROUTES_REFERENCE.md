# API Routes & Database Reference

**Base URL:** `https://us-central1-yash-path-services.cloudfunctions.net/api`  
**Health Check:** `GET /health` → https://us-central1-yash-path-services.cloudfunctions.net/api/health (no auth, no DB)

---

## Quick Test Commands (curl)

**BASE_URL** = `https://us-central1-yash-path-services.cloudfunctions.net/api`

```bash
# Health check (no auth)
curl https://us-central1-yash-path-services.cloudfunctions.net/api/health

# Register user
curl -X POST https://us-central1-yash-path-services.cloudfunctions.net/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","mobileNumber":"9876543210"}'

# Login (get token for protected routes)
curl -X POST https://us-central1-yash-path-services.cloudfunctions.net/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Use token for protected routes
curl https://us-central1-yash-path-services.cloudfunctions.net/api/auth/me -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 1. Auth (`/auth`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login, returns JWT |
| POST | `/auth/logout` | Yes | Logout (invalidate token) |
| GET | `/auth/me` | Yes | Get current user profile |
| PUT | `/auth/profile` | Yes | Update profile |
| PUT | `/auth/change-password` | Yes | Change password |

**Register body:** `{ name, email, password, mobileNumber? }`  
**Login body:** `{ email, password }`

---

## 2. Tests (`/tests`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/tests` | No | List all tests |
| GET | `/tests/search?q=...` | No | Search tests |
| GET | `/tests/types` | No | Get test types |
| GET | `/tests/categories` | No | Get test categories |
| GET | `/tests/:id` | No | Get test by ID |
| POST | `/tests/bulk` | Admin | Bulk insert tests |
| POST | `/tests` | Admin | Create test |
| PUT | `/tests/:id` | Admin | Update test |
| DELETE | `/tests/:id` | Admin | Delete test |

---

## 3. Products (`/products`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/products` | No | List products |
| GET | `/products/:id` | No | Get product by ID |
| POST | `/products` | Admin | Create product |
| POST | `/products/bulk` | Admin | Bulk insert products |
| PUT | `/products/:id` | Admin | Update product |
| DELETE | `/products/:id` | Admin | Delete product |
| GET | `/products/admin/all` | Admin | List all products (admin) |
| GET | `/products/admin/stats` | Admin | Product statistics |

---

## 4. Packages (`/packages`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/packages` | No | List packages |
| GET | `/packages/categories` | No | Get package categories |
| GET | `/packages/popular` | No | Get popular packages |
| GET | `/packages/:id` | No | Get package by ID |
| POST | `/packages` | Admin | Create package |
| PUT | `/packages/:id` | Admin | Update package |
| DELETE | `/packages/:id` | Admin | Delete package |

---

## 5. Labs (`/labs`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/labs` | No | List labs |
| GET | `/labs/specialties` | No | Get lab specialties |
| GET | `/labs/cities` | No | Get lab cities |
| GET | `/labs/:id` | No | Get lab by ID |
| POST | `/labs/:id/reviews` | Yes | Add lab review |
| POST | `/labs` | Admin | Create lab |
| PUT | `/labs/:id` | Admin | Update lab |
| DELETE | `/labs/:id` | Admin | Delete lab |

---

## 6. Bookings (`/bookings`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/bookings/tests/available` | No | Get available tests |
| GET | `/bookings/packages/available` | No | Get available packages |
| POST | `/bookings` | Yes | Create booking |
| GET | `/bookings/my-bookings` | Yes | Get my bookings |
| GET | `/bookings/stats/summary` | Yes | Booking stats |
| GET | `/bookings/:id` | Yes | Get booking by ID |
| PUT | `/bookings/:id` | Yes | Update booking |
| PATCH | `/bookings/:id/cancel` | Yes | Cancel booking |
| PATCH | `/bookings/:id/prescription` | Yes | Upload prescription |
| GET | `/bookings/admin/all` | Admin | List all bookings |
| PATCH | `/bookings/admin/:id/status` | Admin | Update booking status |

---

## 7. Reports (`/reports`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/reports` | Yes | Get my reports |
| GET | `/reports/:id` | Yes | Get report by ID |
| GET | `/reports/:id/download` | Yes | Download report |
| POST | `/reports` | Admin | Create report |
| PUT | `/reports/:id` | Admin | Update report |
| PATCH | `/reports/:id/status` | Admin | Update report status |
| GET | `/reports/admin/all` | Admin | List all reports |
| GET | `/reports/critical-values` | Admin | Critical value reports |

---

## 8. Payments (`/payments`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/payments` | Yes | Get my payments |
| GET | `/payments/stats` | Yes | Payment stats |
| GET | `/payments/:id` | Yes | Get payment by ID |
| POST | `/payments` | Yes | Create payment |
| PATCH | `/payments/:id/status` | Admin | Update payment status |
| POST | `/payments/:id/refund` | Admin | Process refund |
| GET | `/payments/admin/all` | Admin | List all payments |
| GET | `/payments/admin/revenue` | Admin | Revenue stats |

---

## 9. Notifications (`/notifications`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/notifications` | Yes | Get my notifications |
| GET | `/notifications/preferences` | Yes | Get preferences |
| PUT | `/notifications/preferences` | Yes | Update preferences |
| PATCH | `/notifications/read-all` | Yes | Mark all as read |
| GET | `/notifications/:id` | Yes | Get notification by ID |
| PATCH | `/notifications/:id/read` | Yes | Mark as read |
| DELETE | `/notifications/:id` | Yes | Delete notification |
| POST | `/notifications` | Admin | Create notification |
| POST | `/notifications/bulk` | Admin | Send bulk notifications |

---

## 10. Sample Collection (`/collection`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/collection` | Yes | Get my sample collections |
| GET | `/collection/:id` | Yes | Get collection by ID |
| POST | `/collection` | Yes | Create sample collection |
| POST | `/collection/:id/feedback` | Yes | Add feedback |
| PATCH | `/collection/:id/reschedule` | Yes | Reschedule collection |
| PUT | `/collection/:id` | Admin | Update collection |
| PATCH | `/collection/:id/status` | Admin | Update status |
| PATCH | `/collection/:id/tracking` | Admin | Update tracking |
| GET | `/collection/admin/all` | Admin | List all collections |
| GET | `/collection/admin/stats` | Admin | Collection stats |

---

## 11. Categories (`/categories`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/categories` | No | Get all categories (tests + packages) |

---

## 12. Admin (`/admin`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/admin/dashboard` | Admin | Dashboard overview |
| GET | `/admin/users` | Admin | List all users |
| GET | `/admin/users/stats` | Admin | User stats |
| GET | `/admin/users/:id` | Admin | Get user by ID |
| PUT | `/admin/users/:id` | Admin | Update user |
| DELETE | `/admin/users/:id` | Admin | Delete user |
| GET | `/admin/users/:userId/bookings` | Admin | User's bookings |
| GET | `/admin/bookings` | Admin | All bookings with users |
| GET | `/admin/bookings/stats` | Admin | Booking stats |
| PATCH | `/admin/bookings/:id/status` | Admin | Update booking status |

---

## 13. Seed (`/seed`)

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/seed/database` | Yes (Admin) | Seed database with initial data |

---

# Database Collections (MongoDB)

| Collection | Description |
|------------|-------------|
| **users** | name, email, password, role (user/admin), mobileNumber, isActive |
| **tests** | testCode, testName, testType (GRP/INV), method, price, category, fastingRequired, NABL |
| **products** | fullName, description, price, category, brand, stock, images, isActive, featured |
| **packages** | name, description, testsIncluded, price, originalPrice, category, suitableFor |
| **labpartners** | name, email, phone, address, specialties, facilities, operatingHours, rating, reviews |
| **bookings** | userId, bookingId, personalInfo, address, testType, selectedTests/selectedPackage, status, totalAmount |
| **reports** | bookingId, userId, labId, tests (parameters, status), status, pathologist, sampleInfo |
| **payments** | bookingId, userId, amount, paymentMethod, status, paymentGateway, billingAddress |
| **notifications** | recipientId, type, title, message, channels (inApp, email, sms), status |
| **samplecollections** | bookingId, patientInfo, scheduledSlot, phlebotomist, status, tracking, feedback |

---

# Auth Headers

For protected routes, include:
```
Authorization: Bearer <JWT_TOKEN>
```

Get JWT from `POST /auth/login`:
```json
{ "email": "user@example.com", "password": "password123" }
```

---

# Route Summary by Method

| Method | Public | Protected | Admin-only |
|--------|--------|-----------|------------|
| GET | health, tests, products, packages, labs, categories, bookings/tests|available, bookings/packages|available, auth/me, bookings, reports, payments, notifications, collection | admin/*, products/admin, reports/admin, etc. |
| POST | auth/register, auth/login | bookings, payments, collection, labs/:id/reviews | tests, products, packages, labs, reports, notifications, seed |
| PUT | - | auth/profile, auth/change-password, bookings/:id | products, packages, labs, reports, admin/users, collection |
| PATCH | - | bookings/:id/cancel, bookings/:id/prescription, notifications | reports/:id/status, payments/:id/status, payments/:id/refund, collection |
| DELETE | - | notifications/:id | tests, products, packages, labs, admin/users |
