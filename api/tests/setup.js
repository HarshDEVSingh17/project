const mongoose = require('mongoose');
const request = require('supertest');
const express = require('express');
const cors = require('cors');

// Test configuration
const testConfig = {
  baseURL: 'http://localhost:5000',
  timeout: 30000,
  testUser: {
    name: 'Test User',
    email: 'testuser@example.com',
    password: 'testpassword123',
    phone: '9876543210'
  },
  testAdmin: {
    name: 'Test Admin',
    email: 'testadmin@example.com',
    password: 'adminpassword123',
    phone: '9876543211',
    role: 'admin'
  }
};

// Create a minimal test app
const createTestApp = () => {
  const app = express();
  
  // Basic middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // Health check route
  app.get('/api/health', (req, res) => {
    res.status(200).json({ 
      success: true, 
      message: 'Test server is running',
      timestamp: new Date().toISOString()
    });
  });
  
  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: 'Route not found'
    });
  });
  
  return app;
};

// Global test setup
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  
  // Load test environment variables
  require('dotenv').config({ path: '../.env.test' });
  
  console.log('🧪 Test environment initialized');
});

afterAll(async () => {
  // Clean up any open connections
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  console.log('🧪 Test environment cleaned up');
});

// Helper functions
const createTestUser = async (userData = testConfig.testUser) => {
  const User = require('../models/User');
  const user = await User.create(userData);
  return user;
};

const createTestAdmin = async () => {
  const User = require('../models/User');
  const admin = await User.create(testConfig.testAdmin);
  return admin;
};

const createTestLab = async () => {
  const LabPartner = require('../models/LabPartner');
  const lab = await LabPartner.create({
    name: 'Test Diagnostic Center',
    email: 'lab@test.com',
    phone: '02212345678',
    licenseNumber: 'LAB2024001',
    address: {
      street: '123 Test Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001'
    },
    specialties: ['pathology', 'biochemistry'],
    homeCollection: {
      available: true,
      radius: 10,
      charges: 100
    },
    isActive: true,
    isVerified: true,
    createdBy: (await createTestAdmin())._id
  });
  return lab;
};

const createTestTest = async () => {
  const Test = require('../models/Test');
  const test = await Test.create({
    name: 'Complete Blood Count',
    description: 'Comprehensive blood test',
    category: 'blood',
    price: 500,
    duration: '24 hours',
    preparation: 'Fasting required',
    isActive: true,
    createdBy: (await createTestAdmin())._id
  });
  return test;
};

const createTestPackage = async () => {
  const Test = require('../models/Test');
  const Package = require('../models/Package');
  const test = await createTestTest();
  const testPackage = await Package.create({
    name: 'Basic Health Checkup',
    description: 'Comprehensive basic health screening',
    category: 'health_checkup',
    price: 1500,
    testsIncluded: [{ testId: test._id, included: true }],
    suitableFor: 'adults',
    popular: true,
    popularityScore: 5,
    isActive: true,
    createdBy: (await createTestAdmin())._id
  });
  return testPackage;
};

const getAuthToken = async (user) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
};

module.exports = {
  app: createTestApp(),
  request,
  testConfig,
  createTestUser,
  createTestAdmin,
  createTestLab,
  createTestTest,
  createTestPackage,
  getAuthToken
};
