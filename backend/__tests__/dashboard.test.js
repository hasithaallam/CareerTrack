
import request from 'supertest';
import app from '../app.js';

describe('Dashboard API', () => {
  test('GET /api/dashboard/stats should reject unauthenticated requests', async () => {
    const response = await request(app).get('/api/dashboard/stats');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
