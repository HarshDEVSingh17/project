const { app, request, createTestUser, createTestAdmin, createTestTest, createTestPackage, createTestLab, getAuthToken } = require('./setup');

describe('📅 Bookings API Tests', () => {
  let testUser, testAdmin, userToken, adminToken, testTest, testPackage, testLab;

  beforeAll(async () => {
    testUser = await createTestUser();
    testAdmin = await createTestAdmin();
    userToken = await getAuthToken(testUser);
    adminToken = await getAuthToken(testAdmin);
    testTest = await createTestTest();
    testPackage = await createTestPackage();
    testLab = await createTestLab();
  });

  describe('POST /api/bookings', () => {
    it('✅ should create individual test booking', async () => {
      const bookingData = {
        userName: 'John Doe',
        fullName: 'John Doe',
        mobileNumber: '9876543210',
        gender: 'male',
        age: 30,
        address: '123 Main St, Mumbai',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: testTest.price,
        preferredDate: '2024-02-01',
        preferredTimeSlot: '09:00-10:00',
        specialInstructions: 'Patient fasting required'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.userName).toBe(bookingData.userName);
      expect(response.body.data.testType).toBe(bookingData.testType);
      expect(response.body.data.selectedTests).toContain(testTest._id.toString());
    });

    it('✅ should create package booking', async () => {
      const bookingData = {
        userName: 'Jane Doe',
        fullName: 'Jane Doe',
        mobileNumber: '9876543211',
        gender: 'female',
        age: 25,
        address: '456 Park Ave, Mumbai',
        testType: 'package',
        selectedPackage: testPackage._id,
        totalAmount: testPackage.price,
        preferredDate: '2024-02-02',
        preferredTimeSlot: '10:00-11:00'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.testType).toBe(bookingData.testType);
      expect(response.body.data.selectedPackage).toBe(testPackage._id.toString());
    });

    it('❌ should not create booking without token', async () => {
      const bookingData = {
        userName: 'Unauthorized User',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: 500
      };

      const response = await request(app)
        .post('/api/bookings')
        .send(bookingData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('❌ should not create booking with missing required fields', async () => {
      const incompleteBooking = {
        userName: 'Incomplete Booking'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(incompleteBooking)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('❌ should not create booking without test selection', async () => {
      const bookingData = {
        userName: 'No Test Selection',
        fullName: 'No Test Selection',
        mobileNumber: '9876543210',
        gender: 'male',
        age: 30,
        testType: 'individual',
        totalAmount: 0
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Please select at least one test');
    });
  });

  describe('GET /api/bookings/my-bookings', () => {
    let createdBooking;

    beforeAll(async () => {
      // Create a booking for testing
      const bookingData = {
        userName: 'Test User',
        fullName: 'Test User',
        mobileNumber: '9876543210',
        gender: 'male',
        age: 30,
        address: '123 Test St',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: testTest.price,
        preferredDate: '2024-02-01',
        preferredTimeSlot: '09:00-10:00'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);

      createdBooking = response.body.data;
    });

    it('✅ should get user bookings', async () => {
      const response = await request(app)
        .get('/api/bookings/my-bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('✅ should filter bookings by status', async () => {
      const response = await request(app)
        .get('/api/bookings/my-bookings?status=pending')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach(booking => {
        expect(booking.bookingStatus).toBe('pending');
      });
    });

    it('✅ should get bookings with pagination', async () => {
      const response = await request(app)
        .get('/api/bookings/my-bookings?page=1&limit=5')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(5);
      expect(response.body.currentPage).toBe(1);
      expect(response.body.pages).toBeDefined();
    });

    it('❌ should not get bookings without token', async () => {
      const response = await request(app)
        .get('/api/bookings/my-bookings')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/bookings/:id', () => {
    let createdBooking;

    beforeAll(async () => {
      const bookingData = {
        userName: 'Single Test User',
        fullName: 'Single Test User',
        mobileNumber: '9876543210',
        gender: 'male',
        age: 30,
        address: '123 Single St',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: testTest.price,
        preferredDate: '2024-02-01',
        preferredTimeSlot: '09:00-10:00'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);

      createdBooking = response.body.data;
    });

    it('✅ should get booking by ID', async () => {
      const response = await request(app)
        .get(`/api/bookings/${createdBooking._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(createdBooking._id);
      expect(response.body.data.userName).toBe(createdBooking.userName);
    });

    it('❌ should not get booking without token', async () => {
      const response = await request(app)
        .get(`/api/bookings/${createdBooking._id}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('❌ should return 404 for non-existent booking', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/bookings/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });
  });

  describe('PUT /api/bookings/:id', () => {
    let createdBooking;

    beforeAll(async () => {
      const bookingData = {
        userName: 'Update Test User',
        fullName: 'Update Test User',
        mobileNumber: '9876543210',
        gender: 'male',
        age: 30,
        address: '123 Update St',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: testTest.price,
        preferredDate: '2024-02-01',
        preferredTimeSlot: '09:00-10:00'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);

      createdBooking = response.body.data;
    });

    it('✅ should update booking with valid token', async () => {
      const updateData = {
        preferredDate: '2024-02-03',
        preferredTimeSlot: '11:00-12:00',
        specialInstructions: 'Updated instructions'
      };

      const response = await request(app)
        .put(`/api/bookings/${createdBooking._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.preferredDate).toBe(updateData.preferredDate);
      expect(response.body.data.preferredTimeSlot).toBe(updateData.preferredTimeSlot);
    });

    it('❌ should not update booking without token', async () => {
      const response = await request(app)
        .put(`/api/bookings/${createdBooking._id}`)
        .send({ preferredDate: '2024-02-04' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PATCH /api/bookings/:id/cancel', () => {
    let createdBooking;

    beforeAll(async () => {
      const bookingData = {
        userName: 'Cancel Test User',
        fullName: 'Cancel Test User',
        mobileNumber: '9876543210',
        gender: 'male',
        age: 30,
        address: '123 Cancel St',
        testType: 'individual',
        selectedTests: [testTest._id],
        totalAmount: testTest.price,
        preferredDate: '2024-02-01',
        preferredTimeSlot: '09:00-10:00'
      };

      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send(bookingData);

      createdBooking = response.body.data;
    });

    it('✅ should cancel booking with valid reason', async () => {
      const cancelData = {
        reason: 'Patient not available'
      };

      const response = await request(app)
        .patch(`/api/bookings/${createdBooking._id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(cancelData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.bookingStatus).toBe('cancelled');
    });

    it('❌ should not cancel booking without reason', async () => {
      const response = await request(app)
        .patch(`/api/bookings/${createdBooking._id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Please provide cancellation reason');
    });

    it('❌ should not cancel booking without token', async () => {
      const response = await request(app)
        .patch(`/api/bookings/${createdBooking._id}/cancel`)
        .send({ reason: 'Test reason' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/bookings/tests/available', () => {
    it('✅ should get available tests for booking', async () => {
      const response = await request(app)
        .get('/api/bookings/tests/available')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('✅ should filter available tests by category', async () => {
      const response = await request(app)
        .get('/api/bookings/tests/available?category=blood')
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach(test => {
        expect(test.category).toBe('blood');
      });
    });
  });

  describe('GET /api/bookings/packages/available', () => {
    it('✅ should get available packages for booking', async () => {
      const response = await request(app)
        .get('/api/bookings/packages/available')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('✅ should filter available packages by category', async () => {
      const response = await request(app)
        .get('/api/bookings/packages/available?category=health_checkup')
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach(pkg => {
        expect(pkg.category).toBe('health_checkup');
      });
    });
  });

  describe('GET /api/bookings/stats/summary', () => {
    it('✅ should get booking statistics', async () => {
      const response = await request(app)
        .get('/api/bookings/stats/summary')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.totalBookings).toBeDefined();
      expect(response.body.data.totalSpent).toBeDefined();
      expect(response.body.data.statusBreakdown).toBeDefined();
    });

    it('❌ should not get stats without token', async () => {
      const response = await request(app)
        .get('/api/bookings/stats/summary')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});
