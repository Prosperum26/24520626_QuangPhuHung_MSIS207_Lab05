import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

// Không cần DB: request không token dừng ở verifyFirebaseToken (401), sau limiter.
describe('write rate limit (Ex 3.2, llms.txt)', () => {
  it('allows 10 writes per minute per IP, then answers 429', async () => {
    const app = createApp();
    const statuses = [];
    for (let i = 0; i < 11; i++) {
      statuses.push((await request(app).post('/api/v2/rooms/hen-ho/messages').send({ text: 'x' })).status);
    }
    expect(statuses.slice(0, 10).every((s) => s === 401)).toBe(true);
    expect(statuses[10]).toBe(429);
    const res = await request(app).post('/api/v2/rooms/hen-ho/messages').send({ text: 'x' });
    expect(res.body).toEqual({ error: 'Too many requests' });
  });

  it('shares the budget with the telemetry PATCH', async () => {
    const app = createApp();
    for (let i = 0; i < 10; i++) await request(app).post('/api/v2/rooms/hen-ho/messages').send({ text: 'x' });
    const res = await request(app).patch('/api/v2/reels/0123456789abcdef01234567/telemetry').send({ fps: 60 });
    expect(res.status).toBe(429);
  });

  it('does not limit reads or the Ex 1 endorse stress route', async () => {
    const app = createApp();
    for (let i = 0; i < 12; i++) await request(app).post('/api/v2/rooms/hen-ho/messages').send({ text: 'x' });
    expect((await request(app).get('/api/health')).status).toBe(200);
    expect((await request(app).patch('/api/v2/reels/not-an-id/endorse')).status).toBe(400);
  });

  it('each app instance has its own counter', async () => {
    const res = await request(createApp()).post('/api/v2/rooms/hen-ho/messages').send({ text: 'x' });
    expect(res.status).toBe(401);
  });
});
