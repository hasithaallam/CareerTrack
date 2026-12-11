
import request from 'supertest';
import app from '../app.js';

describe('CareerTrack Health API', () => {
  test('GET /api/health should return 200 OK', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe('OK');
    expect(response.body.message).toBe('CareerTrack API is running');
  });

  test('GET invalid route should return 404', async () => {
    const response = await request(app).get('/api/invalid-route');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
