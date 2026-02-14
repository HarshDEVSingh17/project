const { app, request, createTestUser, createTestAdmin, createTestTest, createTestPackage, createTestLab, getAuthToken } = require('./setup');

describe('🔄 Integration Tests - Complete User Flow', () => {
  let testUser, testAdmin, userToken, adminToken, testTest, testPackage, testLab, createdBooking;

  beforeAll(async () => {
    testUser = await createTestUser();
    testAdmin = await createTestAdmin();
    userToken = await getAuthToken(testUser);
    adminToken = await getAuthToken(testAdmin);
    testTest = await createTestTest();
    testPackage = await createTestPackage();
    testLab = await createTestLab();
  });

  describe('🎯 Complete User Journey', () => {
    it('✅ should complete full user flow: register → browse → book → manage', async () => {
      // Step 1: User Registration
      const newUser = {
        name: 'Integration User',
        email: 'integration@example.com',
        password: 'integration123',
        phone: '9876543299'
      };

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(newUser)
        .expect(201);

      expect(registerResponse.body.success).toBe(true);
      expect(registerResponse.body.token).toBeDefined();
      const integrationToken = registerResponse.body.token;

      // Step 2: Browse Tests
      const testsResponse = await request(app)
        .get('/api/tests')
        .expect(200);

      expect(testsResponse.body.success).toBe(true);
      expect(testsResponse.body.data.length).toBeGreaterThan(0);

      // Step 3: Browse Packages
      const packagesResponse = await request(app)
        .get('/api/packages')
        .expect(200);

      expect(packagesResponse.body.success).toBe(true);
      expect(packagesResponse.body.data.length).toBeGreaterThan(0);

      // Step 4: Browse Labs
      const labsResponse = await request(app)
        .get('/api/labs')
        .expect(200);

      expect(labsResponse.body.success).toBe(true);
      expect(labsResponse.body.data.length).toBeGreaterThan(0);

      // Step 5: Create Booking
      const bookingData = {
        userName: newUser.name,
        fullName: newUser.name,
        mobileNumber: newUser.phone,
        gender: 'male',
        age: 30,
        address: '123 Integration St, Mumbai',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: testTest.price,
        preferredDate: '2024-02-01',
        preferredTimeSlot: '09:00-10:00',
        specialInstructions: 'Integration test booking'
      };

      const bookingResponse = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${integrationToken}`)
        .send(bookingData)
        .expect(201);

      expect(bookingResponse.body.success).toBe(true);
      createdBooking = bookingResponse.body.data;
      expect(createdBooking.userName).toBe(newUser.name);

      // Step 6: View User Bookings
      const myBookingsResponse = await request(app)
        .get('/api/bookings/my-bookings')
        .set('Authorization', `Bearer ${integrationToken}`)
        .expect(200);

      expect(myBookingsResponse.body.success).toBe(true);
      expect(myBookingsResponse.body.data.length).toBeGreaterThan(0);

      // Step 7: Update Booking
      const updateData = {
        preferredDate: '2024-02-02',
        preferredTimeSlot: '10:00-11:00'
      };

      const updateResponse = await request(app)
        .put(`/api/bookings/${createdBooking._id}`)
        .set('Authorization', `Bearer ${integrationToken}`)
        .send(updateData)
        .expect(200);

      expect(updateResponse.body.success).toBe(true);
      expect(updateResponse.body.data.preferredDate).toBe(updateData.preferredDate);

      // Step 8: Cancel Booking
      const cancelData = {
        reason: 'Integration test cancellation'
      };

      const cancelResponse = await request(app)
        .patch(`/api/bookings/${createdBooking._id}/cancel`)
        .set('Authorization', `Bearer ${integrationToken}`)
        .send(cancelData)
        .expect(200);

      expect(cancelResponse.body.success).toBe(true);
      expect(cancelResponse.body.data.bookingStatus).toBe('cancelled');

      // Step 9: Logout
      const logoutResponse = await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${integrationToken}`)
        .expect(200);

      expect(logoutResponse.body.success).toBe(true);
    });
  });

  describe('🔧 Admin Complete Flow', () => {
    it('✅ should complete admin flow: login → manage → monitor', async () => {
      // Step 1: Admin Login
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testAdmin.email,
          password: testAdmin.password
        })
        .expect(200);

      expect(loginResponse.body.success).toBe(true);
      const adminToken = loginResponse.body.token;

      // Step 2: Create Test
      const newTest = {
        name: 'Integration Test',
        description: 'Test created during integration',
        category: 'blood',
        price: 750,
        duration: '24 hours',
        preparation: 'No special preparation'
      };

      const testResponse = await request(app)
        .post('/api/tests')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newTest)
        .expect(201);

      expect(testResponse.body.success).toBe(true);
      const createdTest = testResponse.body.data;

      // Step 3: Create Package
      const newPackage = {
        name: 'Integration Package',
        description: 'Package created during integration',
        category: 'health_checkup',
        price: 2000,
        testsIncluded: [{ testId: createdTest._id, included: true }],
        suitableFor: 'adults'
      };

      const packageResponse = await request(app)
        .post('/api/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newPackage)
        .expect(201);

      expect(packageResponse.body.success).toBe(true);
      const createdPackage = packageResponse.body.data;

      // Step 4: Create Lab
      const newLab = {
        name: 'Integration Lab',
        email: 'integration@lab.com',
        phone: '02212345679',
        licenseNumber: 'LAB2024002',
        address: {
          street: '456 Integration St',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400002'
        },
        specialties: ['pathology'],
        homeCollection: {
          available: true,
          radius: 15,
          charges: 150
        }
      };

      const labResponse = await request(app)
        .post('/api/labs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newLab)
        .expect(201);

      expect(labResponse.body.success).toBe(true);
      const createdLab = labResponse.body.data;

      // Step 5: View All Bookings
      const allBookingsResponse = await request(app)
        .get('/api/bookings/admin/all')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(allBookingsResponse.body.success).toBe(true);
      expect(allBookingsResponse.body.data).toBeDefined();

      // Step 6: Update Test
      const updateTestData = {
        name: 'Updated Integration Test',
        price: 800
      };

      const updateTestResponse = await request(app)
        .put(`/api/tests/${createdTest._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateTestData)
        .expect(200);

      expect(updateTestResponse.body.success).toBe(true);
      expect(updateTestResponse.body.data.name).toBe(updateTestData.name);

      // Step 7: Delete Test
      const deleteTestResponse = await request(app)
        .delete(`/api/tests/${createdTest._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(deleteTestResponse.body.success).toBe(true);
    });
  });

  describe('🔒 Security Tests', () => {
    it('❌ should prevent unauthorized access to protected routes', async () => {
      // Try to access protected routes without token
      const protectedRoutes = [
        { method: 'get', path: '/api/auth/me' },
        { method: 'get', path: '/api/bookings/my-bookings' },
        { method: 'post', path: '/api/tests', data: { name: 'Test', category: 'blood', price: 500 } },
        { method: 'post', path: '/api/packages', data: { name: 'Package', category: 'health', price: 1000 } },
        { method: 'post', path: '/api/labs', data: { name: 'Lab', email: 'test@lab.com' } }
      ];

      for (const route of protectedRoutes) {
        const response = await request(app)[route.method](route.path)
          .send(route.data || {})
          .expect(401);

        expect(response.body.success).toBe(false);
      }
    });

    it('❌ should prevent non-admin access to admin routes', async () => {
      const adminRoutes = [
        { method: 'post', path: '/api/tests', data: { name: 'Test', category: 'blood', price: 500 } },
        { method: 'put', path: `/api/tests/${testTest._id}`, data: { name: 'Updated' } },
        { method: 'delete', path: `/api/tests/${testTest._id}` },
        { method: 'get', path: '/api/bookings/admin/all' }
      ];

      for (const route of adminRoutes) {
        const response = await request(app)[route.method](route.path)
          .set('Authorization', `Bearer ${userToken}`)
          .send(route.data || {})
          .expect(403);

        expect(response.body.success).toBe(false);
      }
    });

    it('❌ should reject invalid JWT tokens', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token')
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('📊 Performance Tests', () => {
    it('✅ should handle concurrent requests', async () => {
      const concurrentRequests = 10;
      const promises = [];

      for (let i = 0; i < concurrentRequests; i++) {
        promises.push(
          request(app)
            .get('/api/tests')
            .expect(200)
        );
      }

      const results = await Promise.all(promises);
      results.forEach(response => {
        expect(response.body.success).toBe(true);
      });
    });

    it('✅ should respond within reasonable time', async () => {
      const startTime = Date.now();

      await request(app)
        .get('/api/tests')
        .expect(200);

      const endTime = Date.now();
      const responseTime = endTime - startTime;

      // Should respond within 2 seconds
      expect(responseTime).toBeLessThan(2000);
    });
  });

  describe('🔍 Data Validation Tests', () => {
    it('❌ should reject invalid data formats', async () => {
      const invalidData = [
        { route: '/api/auth/register', data: { email: 'invalid-email', password: '123' } },
        { route: '/api/tests', data: { name: '', category: 'invalid', price: -100 } },
        { route: '/api/bookings', data: { userName: '', testType: 'invalid' } }
      ];

      for (const { route, data } of invalidData) {
        const response = await request(app)
          .post(route)
          .set('Authorization', `Bearer ${adminToken}`)
          .send(data)
          .expect(400);

        expect(response.body.success).toBe(false);
      }
    });

    it('❌ should handle malformed JSON', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"email": "test@test.com", "password": "test"')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});
