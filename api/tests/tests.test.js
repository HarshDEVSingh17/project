const { app, request, createTestUser, createTestAdmin, createTestTest, getAuthToken } = require('./setup');

describe('🧪 Tests API Tests', () => {
  let testUser, testAdmin, userToken, adminToken, testTest;

  beforeAll(async () => {
    testUser = await createTestUser();
    testAdmin = await createTestAdmin();
    userToken = await getAuthToken(testUser);
    adminToken = await getAuthToken(testAdmin);
    testTest = await createTestTest();
  });

  describe('GET /api/tests', () => {
    it('✅ should get all tests (public)', async () => {
      const response = await request(app)
        .get('/api/tests')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('✅ should get tests with pagination', async () => {
      const response = await request(app)
        .get('/api/tests?page=1&limit=5')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(5);
      expect(response.body.currentPage).toBe(1);
      expect(response.body.pages).toBeDefined();
    });

    it('✅ should filter tests by category', async () => {
      const response = await request(app)
        .get('/api/tests?category=blood')
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach(test => {
        expect(test.category).toBe('blood');
      });
    });

    it('✅ should search tests by name', async () => {
      const response = await request(app)
        .get(`/api/tests?search=${testTest.name}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('✅ should filter by price range', async () => {
      const response = await request(app)
        .get(`/api/tests?minPrice=400&maxPrice=600`)
        .expect(200);

      expect(response.body.success).toBe(true);
      response.body.data.forEach(test => {
        expect(test.price).toBeGreaterThanOrEqual(400);
        expect(test.price).toBeLessThanOrEqual(600);
      });
    });
  });

  describe('GET /api/tests/:id', () => {
    it('✅ should get test by ID', async () => {
      const response = await request(app)
        .get(`/api/tests/${testTest._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(testTest._id.toString());
      expect(response.body.data.name).toBe(testTest.name);
    });

    it('❌ should return 404 for non-existent test', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/tests/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('❌ should return 400 for invalid test ID', async () => {
      const response = await request(app)
        .get('/api/tests/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/tests/categories', () => {
    it('✅ should get test categories', async () => {
      const response = await request(app)
        .get('/api/tests/categories')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/tests', () => {
    it('✅ should create test with admin token', async () => {
      const newTest = {
        name: 'Liver Function Test',
        description: 'Comprehensive liver health test',
        category: 'liver',
        price: 800,
        duration: '48 hours',
        preparation: 'Fasting required for 12 hours',
        parameters: [
          {
            name: 'SGOT',
            unit: 'U/L',
            normalRange: '10-40'
          }
        ]
      };

      const response = await request(app)
        .post('/api/tests')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newTest)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(newTest.name);
      expect(response.body.data.category).toBe(newTest.category);
      expect(response.body.data.price).toBe(newTest.price);
    });

    it('❌ should not create test without admin token', async () => {
      const newTest = {
        name: 'Unauthorized Test',
        description: 'Should not be created',
        category: 'blood',
        price: 500
      };

      const response = await request(app)
        .post('/api/tests')
        .set('Authorization', `Bearer ${userToken}`)
        .send(newTest)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('❌ should not create test without token', async () => {
      const newTest = {
        name: 'No Token Test',
        description: 'Should not be created',
        category: 'blood',
        price: 500
      };

      const response = await request(app)
        .post('/api/tests')
        .send(newTest)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('❌ should not create test with missing required fields', async () => {
      const incompleteTest = {
        description: 'Incomplete test data'
      };

      const response = await request(app)
        .post('/api/tests')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(incompleteTest)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('❌ should not create test with invalid category', async () => {
      const invalidTest = {
        name: 'Invalid Category Test',
        description: 'Test with invalid category',
        category: 'invalid_category',
        price: 500
      };

      const response = await request(app)
        .post('/api/tests')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(invalidTest)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/tests/:id', () => {
    it('✅ should update test with admin token', async () => {
      const updateData = {
        name: 'Updated Complete Blood Count',
        price: 550,
        description: 'Updated description'
      };

      const response = await request(app)
        .put(`/api/tests/${testTest._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.price).toBe(updateData.price);
    });

    it('❌ should not update test without admin token', async () => {
      const updateData = {
        name: 'Unauthorized Update'
      };

      const response = await request(app)
        .put(`/api/tests/${testTest._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send(updateData)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('❌ should return 404 when updating non-existent test', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const updateData = {
        name: 'Update Non-existent'
      };

      const response = await request(app)
        .put(`/api/tests/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/tests/:id', () => {
    it('✅ should delete test with admin token', async () => {
      const testToDelete = await createTestTest();

      const response = await request(app)
        .delete(`/api/tests/${testToDelete._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('❌ should not delete test without admin token', async () => {
      const response = await request(app)
        .delete(`/api/tests/${testTest._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });

    it('❌ should return 404 when deleting non-existent test', async () => {
      const fakeId = '507f1f77bcf86cd799439011';

      const response = await request(app)
        .delete(`/api/tests/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });
});
