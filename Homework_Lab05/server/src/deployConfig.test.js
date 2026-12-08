import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';

describe('CORS origins (H3-06)', () => {
  const app = createApp({ clientOrigin: 'https://demo.web.app, https://demo.firebaseapp.com,http://localhost:5173' });

  it.each(['https://demo.web.app', 'https://demo.firebaseapp.com', 'http://localhost:5173'])('allows %s', async (origin) => {
    const res = await request(app).get('/api/health').set('Origin', origin);
    expect(res.headers['access-control-allow-origin']).toBe(origin);
  });

  it('does not allow other origins', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('trust proxy (H3-06, Render)', () => {
  it('is off by default', () => {
    expect(createApp().get('trust proxy')).toBe(false);
  });

  it('with 1 trusted hop, the rate limit counts each real client separately', async () => {
    const app = createApp({ trustProxy: '1' });
    // Limiter đứng trước token guard: request không token (401) vẫn bị đếm, không cần DB.
    const hit = (ip) => request(app).post('/api/v2/rooms/hen-ho/messages').set('X-Forwarded-For', ip).send({ text: 'x' });
    for (let i = 0; i < 10; i += 1) expect((await hit('203.0.113.7')).status).toBe(401);
    expect((await hit('203.0.113.7')).status).toBe(429);
    expect((await hit('198.51.100.9')).status).toBe(401);
  });
});
