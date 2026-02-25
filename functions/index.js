const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

// Initialize Firebase Admin
admin.initializeApp();

// Create Express app
const app = express();

/* =========================
   CORS CONFIG (FIXED)
========================= */

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://yash-path-services.web.app'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow non-browser requests (Postman, curl)
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('CORS not allowed'), false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// IMPORTANT: Handle preflight requests
app.options('*', cors());

/* =========================
   BODY PARSERS
========================= */

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* =========================
   MONGODB CONNECTION
========================= */

let mongoConnected = false;

async function connectMongoDB() {
  if (mongoConnected) return;

  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI not set');
    }

    console.log('[Firebase] Connecting to MongoDB...');
    await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    });

    mongoConnected = true;
    console.log('[Firebase] MongoDB connected');
  } catch (error) {
    mongoConnected = false;
    console.error('[Firebase] MongoDB connection failed:', error.message);
    throw error;
  }
}

const ensureMongoConnection = async (req, res, next) => {
  try {
    await connectMongoDB();
    next();
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Database connection failed',
      error: error.message
    });
  }
};

/* =========================
   HEALTH CHECK (NO DB)
========================= */

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Cloud Function is running',
    timestamp: new Date().toISOString()
  });
});

/* =========================
   APPLY DB MIDDLEWARE
========================= */

app.use(ensureMongoConnection);

/* =========================
   ROUTES
========================= */

try {
  app.use('/auth', require('./routes/authRoutes'));
  app.use('/products', require('./routes/productRoutes'));
  app.use('/bookings', require('./routes/bookingRoutes'));
  app.use('/admin', require('./routes/adminRoutes'));
  app.use('/tests', require('./routes/testRoutes'));
  app.use('/packages', require('./routes/packageRoutes'));
  app.use('/labs', require('./routes/labRoutes'));
  app.use('/reports', require('./routes/reportRoutes'));
  app.use('/payments', require('./routes/paymentRoutes'));
  app.use('/notifications', require('./routes/notificationRoutes'));
  app.use('/collection', require('./routes/collectionRoutes'));
  app.use('/categories', require('./routes/categoryRoutes'));
  app.use('/seed', require('./routes/seedRoutes'));
} catch (error) {
  console.error('[Firebase] Route loading error:', error);
}

/* =========================
   404 HANDLER
========================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.path,
    method: req.method
  });
});

/* =========================
   GLOBAL ERROR HANDLER
========================= */

app.use((error, req, res, next) => {
  console.error('[Firebase] Error:', error);

  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal Server Error'
  });
});

/* =========================
   EXPORT CLOUD FUNCTION
========================= */

exports.api = functions
  .runWith({
    timeoutSeconds: 540,
    memory: '512MB',
    vpcConnector: 'cf-connector',
    vpcConnectorEgressSettings: 'ALL_TRAFFIC'
  })
  .https.onRequest(app);

console.log('[Firebase] Cloud Function ready');