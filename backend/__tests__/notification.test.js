
import request from 'supertest';
import app from '../app.js';

describe('Notifications API', () => {
  test('GET /api/notifications should reject unauthenticated requests', async () => {
    const response = await request(app).get('/api/notifications');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('PATCH /api/notifications/read-all should reject unauthenticated requests', async () => {
    const response = await request(app).patch('/api/notifications/read-all');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('DELETE /api/notifications/:id should reject unauthenticated requests', async () => {
    const response = await request(app)
      .delete('/api/notifications/507f1f77bcf86cd799439011');

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
