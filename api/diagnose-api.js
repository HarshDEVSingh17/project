const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Import models
const Test = require('./models/Test');
const Booking = require('./models/Booking');
const User = require('./models/User');
const Package = require('./models/Package');

// Create diagnostic app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Diagnostic endpoints
app.get('/diagnose/models', async (req, res) => {
  const diagnosis = {
    timestamp: new Date().toISOString(),
    database: {
      connected: mongoose.connection.readyState === 1,
      state: mongoose.connection.readyState
    },
    models: {
      Test: 'loaded',
      Booking: 'loaded', 
      User: 'loaded',
      Package: 'loaded'
    },
    collections: {},
    issues: []
  };

  try {
    // Check if collections exist and have data
    const testCount = await Test.countDocuments().catch(() => 0);
    const bookingCount = await Booking.countDocuments().catch(() => 0);
    const userCount = await User.countDocuments().catch(() => 0);
    const packageCount = await Package.countDocuments().catch(() => 0);

    diagnosis.collections = {
      tests: testCount,
      bookings: bookingCount,
      users: userCount,
      packages: packageCount
    };

    // Check for common issues
    if (testCount === 0) {
      diagnosis.issues.push('No tests found in database - UI cannot display tests');
    }
    if (userCount === 0) {
      diagnosis.issues.push('No users found - authentication may not work');
    }

  } catch (error) {
    diagnosis.issues.push(`Database error: ${error.message}`);
  }

  res.json(diagnosis);
});

app.get('/diagnose/routes', (req, res) => {
  const routes = [];
  
  app._router.stack.forEach(middleware => {
    if (middleware.route) {
      routes.push({
        path: middleware.route.path,
        method: Object.keys(middleware.route.methods)[0].toUpperCase()
      });
    }
  });

  res.json({
    routes: routes,
    serverInfo: {
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
      port: process.env.PORT || 5000
    }
  });
});

app.get('/diagnose/test-endpoint', async (req, res) => {
  try {
    // Test the tests endpoint
    const tests = await Test.find({ isActive: true }).limit(5);
    
    res.json({
      success: true,
      message: 'Tests endpoint working',
      sampleData: tests.map(t => ({
        id: t._id,
        name: t.name,
        category: t.category,
        price: t.price
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/diagnose/booking-endpoint', async (req, res) => {
  try {
    // Test the booking endpoint
    const bookings = await Booking.find({ isActive: true }).limit(5);
    
    res.json({
      success: true,
      message: 'Bookings endpoint working',
      sampleData: bookings.map(b => ({
        id: b._id,
        bookingId: b.bookingId,
        userName: b.userName,
        status: b.bookingStatus,
        totalAmount: b.totalAmount
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Add the actual API routes for testing
app.use('/api/tests', require('./routes/testRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));

// Connect to database and start server
const startDiagnosis = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/lab-platform');
    console.log('🔍 Connected to database for diagnosis');
    
    const PORT = process.env.DIAG_PORT || 5002;
    app.listen(PORT, () => {
      console.log(`🔍 Diagnostic server running on port ${PORT}`);
      console.log(`🔍 Visit http://localhost:${PORT}/diagnose/models for model diagnosis`);
      console.log(`🔍 Visit http://localhost:${PORT}/diagnose/routes for route diagnosis`);
      console.log(`🔍 Visit http://localhost:${PORT}/diagnose/test-endpoint for test endpoint check`);
      console.log(`🔍 Visit http://localhost:${PORT}/diagnose/booking-endpoint for booking endpoint check`);
    });
  } catch (error) {
    console.error('❌ Diagnostic server failed to start:', error.message);
    process.exit(1);
  }
};

startDiagnosis();
