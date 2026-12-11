
import request from 'supertest';
import app from '../app.js';

describe('Interviews API', () => {
  test('GET /api/interviews should reject unauthenticated requests', async () => {
    const response = await request(app).get('/api/interviews');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('POST /api/interviews should reject unauthenticated requests', async () => {
    const response = await request(app)
      .post('/api/interviews')
      .send({
        company: 'Google',
        role: 'Software Engineer',
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('GET /api/interviews/:id should reject unauthenticated requests', async () => {
    const response = await request(app)
      .get('/api/interviews/507f1f77bcf86cd799439011');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
