const { app, request } = require('./setup');

describe('🏥 Health Check Tests', () => {
  it('✅ should return health check status', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toContain('Test server is running');
    expect(response.body.timestamp).toBeDefined();
  });

  it('✅ should return 404 for non-existent route', async () => {
    const response = await request(app)
      .get('/api/non-existent')
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.error).toContain('Route not found');
  });
});
