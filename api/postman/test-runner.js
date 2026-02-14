#!/usr/bin/env node

/**
 * Lab Platform API Test Runner
 * Simple script to test API endpoints without Postman
 */

const axios = require('axios');

// Configuration
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
let userToken = null;
let adminToken = null;
let testIds = {
  user: null,
  test: null,
  package: null,
  lab: null,
  booking: null,
  report: null,
  payment: null,
  notification: null,
  category: null
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) { log(`✅ ${message}`, 'green'); }
function error(message) { log(`❌ ${message}`, 'red'); }
function info(message) { log(`ℹ️  ${message}`, 'blue'); }
function warning(message) { log(`⚠️  ${message}`, 'yellow'); }

// API client
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000
});

// Test functions
async function testUserAuth() {
  info('\n🔐 Testing User Authentication...');
  
  try {
    // Register user
    const registerData = {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123',
      phone: '9876543210',
      dateOfBirth: '1990-01-01',
      gender: 'male',
      address: {
        street: '123 Test Street',
        city: 'Test City',
        state: 'Test State',
        pinCode: '123456',
        country: 'India'
      }
    };
    
    const registerResponse = await api.post('/api/auth/register', registerData);
    success('User registered successfully');
    userToken = registerResponse.data.data.token;
    testIds.user = registerResponse.data.data.user._id;
    
  } catch (err) {
    // User might already exist, try login
    try {
      const loginResponse = await api.post('/api/auth/login', {
        email: 'testuser@example.com',
        password: 'password123'
      });
      success('User login successful');
      userToken = loginResponse.data.data.token;
      testIds.user = loginResponse.data.data.user._id;
    } catch (loginErr) {
      error('User authentication failed');
      console.error(loginErr.response?.data || loginErr.message);
      return false;
    }
  }
  
  return true;
}

async function testAdminAuth() {
  info('\n🔐 Testing Admin Authentication...');
  
  try {
    const loginResponse = await api.post('/api/auth/login', {
      email: 'admin@labplatform.com',
      password: 'admin123'
    });
    success('Admin login successful');
    adminToken = loginResponse.data.data.token;
    testIds.admin = loginResponse.data.data.user._id;
    return true;
  } catch (err) {
    error('Admin authentication failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testTestsAPI() {
  info('\n🧪 Testing Tests API...');
  
  try {
    // Get all tests
    const testsResponse = await api.get('/api/tests');
    success('GET /api/tests - Success');
    
    // Get test categories
    const categoriesResponse = await api.get('/api/tests/categories');
    success('GET /api/tests/categories - Success');
    
    // Create test (admin only)
    if (adminToken) {
      const testResponse = await api.post('/api/tests', {
        name: 'Complete Blood Count',
        description: 'Comprehensive blood test for overall health check',
        category: 'blood',
        price: 500,
        duration: 30,
        preparation: 'Fasting required for 10-12 hours',
        parameters: ['Hemoglobin', 'WBC Count', 'RBC Count', 'Platelets'],
        isActive: true
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      success('POST /api/tests (Admin) - Success');
      testIds.test = testResponse.data.data.test._id;
      
      // Get test by ID
      await api.get(`/api/tests/${testIds.test}`);
      success(`GET /api/tests/${testIds.test} - Success`);
    }
    
    return true;
  } catch (err) {
    error('Tests API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testPackagesAPI() {
  info('\n📦 Testing Packages API...');
  
  try {
    // Get all packages
    const packagesResponse = await api.get('/api/packages');
    success('GET /api/packages - Success');
    
    // Get package categories
    const categoriesResponse = await api.get('/api/packages/categories');
    success('GET /api/packages/categories - Success');
    
    // Create package (admin only)
    if (adminToken && testIds.test) {
      const packageResponse = await api.post('/api/packages', {
        name: 'Basic Health Checkup',
        description: 'Essential health screening package',
        price: 1500,
        originalPrice: 2000,
        category: 'comprehensive',
        suitableFor: 'all',
        testsIncluded: [testIds.test],
        popular: true,
        isActive: true
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      success('POST /api/packages (Admin) - Success');
      testIds.package = packageResponse.data.data.package._id;
      
      // Get package by ID
      await api.get(`/api/packages/${testIds.package}`);
      success(`GET /api/packages/${testIds.package} - Success`);
    }
    
    return true;
  } catch (err) {
    error('Packages API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testLabsAPI() {
  info('\n🏥 Testing Labs API...');
  
  try {
    // Get all labs
    const labsResponse = await api.get('/api/labs');
    success('GET /api/labs - Success');
    
    // Create lab (admin only)
    if (adminToken) {
      const labResponse = await api.post('/api/labs', {
        name: 'City Diagnostic Center',
        email: 'info@citydiagnostic.com',
        phone: '9876543210',
        address: {
          street: '456 Lab Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pinCode: '400001',
          country: 'India'
        },
        licenseNumber: 'LAB123456',
        specialties: ['pathology', 'biochemistry'],
        homeCollection: true,
        operatingHours: 'Mon-Sat: 8AM-8PM',
        verified: true
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      success('POST /api/labs (Admin) - Success');
      testIds.lab = labResponse.data.data.lab._id;
      
      // Get lab by ID
      await api.get(`/api/labs/${testIds.lab}`);
      success(`GET /api/labs/${testIds.lab} - Success`);
    }
    
    return true;
  } catch (err) {
    error('Labs API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testBookingsAPI() {
  info('\n📅 Testing Bookings API...');
  
  try {
    // Get available tests and packages
    await api.get('/api/bookings/tests/available');
    success('GET /api/bookings/tests/available - Success');
    
    await api.get('/api/bookings/packages/available');
    success('GET /api/bookings/packages/available - Success');
    
    // Create booking (user only)
    if (userToken && testIds.test) {
      const bookingResponse = await api.post('/api/bookings', {
        tests: [testIds.test],
        packages: testIds.package ? [testIds.package] : [],
        preferredDate: '2024-02-15',
        preferredTime: '10:00 AM',
        address: {
          street: '123 Test Street',
          city: 'Mumbai',
          state: 'Maharashtra',
          pinCode: '400001',
          country: 'India'
        },
        homeCollection: true,
        notes: 'Please call before arriving'
      }, {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success('POST /api/bookings (User) - Success');
      testIds.booking = bookingResponse.data.data.booking._id;
      
      // Get user bookings
      await api.get('/api/bookings/my-bookings', {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success('GET /api/bookings/my-bookings - Success');
      
      // Get booking by ID
      await api.get(`/api/bookings/${testIds.booking}`, {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success(`GET /api/bookings/${testIds.booking} - Success`);
    }
    
    return true;
  } catch (err) {
    error('Bookings API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testReportsAPI() {
  info('\n📊 Testing Reports API...');
  
  try {
    // Get user reports
    if (userToken) {
      await api.get('/api/reports/my-reports', {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success('GET /api/reports/my-reports - Success');
    }
    
    // Create report (admin only)
    if (adminToken && testIds.booking) {
      const reportResponse = await api.post('/api/reports/admin/create', {
        bookingId: testIds.booking,
        testResults: [{
          testName: 'Complete Blood Count',
          result: 'Normal',
          referenceRange: '4.5-5.5 million cells/mcL',
          unit: 'million cells/mcL',
          status: 'normal'
        }],
        summary: 'All test results are within normal range.',
        recommendations: 'Continue regular health checkups.',
        status: 'completed'
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      success('POST /api/reports/admin/create (Admin) - Success');
      testIds.report = reportResponse.data.data.report._id;
    }
    
    return true;
  } catch (err) {
    error('Reports API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testPaymentsAPI() {
  info('\n💳 Testing Payments API...');
  
  try {
    // Create payment (user only)
    if (userToken && testIds.booking) {
      const paymentResponse = await api.post('/api/payments', {
        bookingId: testIds.booking,
        amount: 1500,
        paymentMethod: 'online'
      }, {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success('POST /api/payments (User) - Success');
      testIds.payment = paymentResponse.data.data.payment._id;
      
      // Get user payments
      await api.get('/api/payments/my-payments', {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success('GET /api/payments/my-payments - Success');
    }
    
    return true;
  } catch (err) {
    error('Payments API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testNotificationsAPI() {
  info('\n🔔 Testing Notifications API...');
  
  try {
    // Get user notifications
    if (userToken) {
      await api.get('/api/notifications', {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      success('GET /api/notifications - Success');
    }
    
    // Send notification (admin only)
    if (adminToken) {
      const notificationResponse = await api.post('/api/notifications/admin/send', {
        title: 'Test Notification',
        message: 'This is a test notification from API testing',
        type: 'system',
        recipients: 'all'
      }, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      success('POST /api/notifications/admin/send (Admin) - Success');
      testIds.notification = notificationResponse.data.data.notification._id;
    }
    
    return true;
  } catch (err) {
    error('Notifications API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

async function testAdminDashboard() {
  info('\n📊 Testing Admin Dashboard...');
  
  if (!adminToken) {
    warning('Skipping admin tests - no admin token');
    return true;
  }
  
  try {
    // Get dashboard stats
    await api.get('/api/admin/dashboard/stats', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    success('GET /api/admin/dashboard/stats - Success');
    
    // Get recent activities
    await api.get('/api/admin/dashboard/activities', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    success('GET /api/admin/dashboard/activities - Success');
    
    return true;
  } catch (err) {
    error('Admin Dashboard API test failed');
    console.error(err.response?.data || err.message);
    return false;
  }
}

// Main test runner
async function runTests() {
  log('\n🚀 Starting Lab Platform API Tests', 'blue');
  log(`📍 Base URL: ${BASE_URL}`, 'blue');
  log('=' * 50, 'blue');
  
  const results = [];
  
  // Run all tests
  results.push(await testUserAuth());
  results.push(await testAdminAuth());
  results.push(await testTestsAPI());
  results.push(await testPackagesAPI());
  results.push(await testLabsAPI());
  results.push(await testBookingsAPI());
  results.push(await testReportsAPI());
  results.push(await testPaymentsAPI());
  results.push(await testNotificationsAPI());
  results.push(await testAdminDashboard());
  
  // Summary
  log('\n' + '=' * 50, 'blue');
  log('📊 Test Results Summary', 'blue');
  
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  if (passed === total) {
    success(`All ${total} test suites passed! 🎉`);
  } else {
    warning(`${passed}/${total} test suites passed`);
    error(`${total - passed} test suites failed`);
  }
  
  log('\n🔗 Generated IDs:', 'blue');
  Object.entries(testIds).forEach(([key, value]) => {
    if (value) {
      info(`  ${key}: ${value}`);
    }
  });
}

// Check if API server is running
async function checkServer() {
  try {
    await api.get('/api/health');
    return true;
  } catch (err) {
    error('API server is not running or not accessible');
    error(`Please start the server at ${BASE_URL}`);
    return false;
  }
}

// Run tests if server is available
async function main() {
  const serverRunning = await checkServer();
  if (serverRunning) {
    await runTests();
  }
  process.exit(0);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  error('Unhandled Promise Rejection:', err.message);
  process.exit(1);
});

// Run the tests
if (require.main === module) {
  main();
}

module.exports = {
  runTests,
  checkServer,
  testUserAuth,
  testAdminAuth,
  testTestsAPI,
  testPackagesAPI,
  testLabsAPI,
  testBookingsAPI,
  testReportsAPI,
  testPaymentsAPI,
  testNotificationsAPI,
  testAdminDashboard
};
