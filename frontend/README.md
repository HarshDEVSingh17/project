# Diagnostic Center Frontend

A comprehensive React-based frontend for a diagnostic center management system with user authentication, product management, booking system, and admin dashboard.

## 🚀 Features

### User Features
- **Authentication**: Login, Register, Profile Management
- **Product Browsing**: View diagnostic tests, packages, and special offers
- **Booking System**: Book diagnostic tests and appointments
- **Order Management**: View order history and details
- **Report Access**: Download and view diagnostic reports
- **Shopping Cart**: Add products and checkout

### Admin Features
- **Dashboard**: Comprehensive analytics and statistics
- **Product Management**: CRUD operations for tests and packages
- **Order Management**: Manage and track orders
- **Booking Management**: Handle test bookings and appointments
- **User Management**: Manage user accounts and permissions
- **Lab Management**: Manage diagnostic labs and facilities
- **Report Management**: Generate and manage reports
- **Notifications**: Send notifications to users

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite
- **State Management**: Redux Toolkit, RTK Query
- **Routing**: React Router v6
- **UI**: Tailwind CSS, Lucide Icons
- **API**: RESTful API with Axios
- **Authentication**: JWT Tokens

## 📁 Project Structure

```
src/
├── components/
│   ├── Auth/                 # Authentication components
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── UserProfile.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── AdminRoute.jsx
│   ├── Layout/              # Layout components
│   │   ├── Layout.jsx
│   │   ├── AdminLayout.jsx
│   │   ├── Header.jsx
│   │   └── Footer.jsx
│   ├── UI/                  # Reusable UI components
│   │   └── LoadingSpinner.jsx
│   ├── Booking/             # Booking related components
│   └── Reports/             # Report related components
├── pages/
│   ├── Auth/                # Authentication pages
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── UserProfile.jsx
│   ├── User/                # User-facing pages
│   │   ├── Home.jsx
│   │   ├── Products.jsx
│   │   ├── ProductDetail.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── Orders.jsx
│   │   ├── OrderDetail.jsx
│   │   ├── Bookings.jsx
│   │   ├── BookingDetail.jsx
│   │   └── Reports.jsx
│   └── Admin/               # Admin pages
│       ├── Dashboard.jsx
│       ├── Products.jsx
│       ├── ProductForm.jsx
│       ├── Orders.jsx
│       ├── OrderDetail.jsx
│       ├── Users.jsx
│       ├── UserDetail.jsx
│       ├── Bookings.jsx
│       ├── BookingDetail.jsx
│       ├── Reports.jsx
│       ├── Labs.jsx
│       ├── Tests.jsx
│       └── Notifications.jsx
├── store/
│   ├── authSlice.js          # Authentication state
│   ├── apiSlice.js           # API slice with RTK Query
│   └── store.js              # Redux store configuration
├── assets/                   # Static assets
├── App.jsx                   # Main App component with routing
└── main.jsx                  # App entry point
```

## 🔧 Installation & Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment variables**:
   Create a `.env` file in the root:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build
   ```

## 🌐 API Integration

The frontend integrates with a comprehensive backend API:

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - Logout

### Product Endpoints
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Order Endpoints
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PUT /api/orders/:id` - Update order

### Booking Endpoints
- `GET /api/bookings` - Get user bookings
- `GET /api/bookings/:id` - Get booking details
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id` - Update booking

### Admin Endpoints
- `GET /api/admin/users` - Get all users
- `GET /api/admin/reports` - Get reports
- `GET /api/labs` - Get labs
- `GET /api/notifications` - Get notifications

## 🎨 UI Components

### Layout System
- **Header**: Navigation, user menu, cart
- **Footer**: Links, contact info, social media
- **AdminLayout**: Sidebar navigation for admin panel

### Authentication
- **Protected Routes**: Route guards for authenticated users
- **Admin Routes**: Route guards for admin users
- **Forms**: Login, register, profile forms with validation

### Product Display
- **Product Cards**: Responsive product display
- **Filters**: Search, category, price filtering
- **Product Details**: Comprehensive product information

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablet (768px-1199px)
- Mobile (320px-767px)

## 🔐 Security Features

- JWT token-based authentication
- Protected routes with role-based access
- Input validation and sanitization
- CORS configuration
- Secure API communication

## 🚀 Performance Features

- Code splitting with React.lazy()
- Image optimization
- Caching with RTK Query
- Lazy loading for better performance
- Optimized bundle size

## 🧪 Testing

The application is structured to support testing:
- Unit tests with Jest and React Testing Library
- Integration tests for API calls
- E2E testing with Cypress (setup ready)

## 📦 Build & Deployment

### Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Build
```bash
npm run preview
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.
