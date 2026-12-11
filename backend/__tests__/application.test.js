
import request from 'supertest';
import app from '../app.js';

describe('Applications API', () => {
  test('GET /api/applications should reject unauthenticated requests', async () => {
    const response = await request(app).get('/api/applications');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('POST /api/applications should reject unauthenticated requests', async () => {
    const response = await request(app)
      .post('/api/applications')
      .send({
        company: 'Google',
        role: 'Software Engineer',
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/applications/:id should reject unauthenticated requests', async () => {
    const response = await request(app)
      .get('/api/applications/507f1f77bcf86cd799439011');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
