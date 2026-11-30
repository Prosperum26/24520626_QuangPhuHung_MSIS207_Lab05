import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { clearMemoryDb, closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

// Token "good" là hợp lệ, mọi token khác bị Firebase từ chối.
vi.mock('../firebaseAdmin.js', () => ({
  adminAuth: () => ({
    verifyIdToken: async (token) => {
      if (token !== 'good') throw new Error('auth/invalid-id-token');
      return { uid: 'u1', name: 'Hung' };
    },
  }),
}));
const { createApp } = await import('../app.js');
const { Message } = await import('../models/Message.js');

const app = createApp();
const url = '/api/v2/rooms/community-appeal/messages';

beforeAll(connectMemoryDb);
afterEach(clearMemoryDb);
afterAll(closeMemoryDb);

describe('POST /api/v2/rooms/:roomId/messages', () => {
  it('returns 401 without a token and writes nothing', async () => {
    const res = await request(app).post(url).send({ text: 'hi' });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Missing token' });
    expect(await Message.countDocuments()).toBe(0);
  });

  it('returns 401 for a rejected token and writes nothing', async () => {
    const res = await request(app).post(url).set('Authorization', 'Bearer bad').send({ text: 'hi' });
    expect(res.status).toBe(401);
    expect(await Message.countDocuments()).toBe(0);
  });

  it('creates the message with sender taken from the token, not the body', async () => {
    const res = await request(app)
      .post(url)
      .set('Authorization', 'Bearer good')
      .send({ text: ' Xin chào ', senderUid: 'hacker', senderName: 'Hacker' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      roomId: 'community-appeal',
      senderUid: 'u1',
      senderName: 'Hung',
      role: 'human',
      text: 'Xin chào',
    });
    expect(await Message.countDocuments()).toBe(1);
  });

  it('stores role "agent" when the client marks the message as agent-initiated (Ex 3.2)', async () => {
    const res = await request(app)
      .post(url)
      .set('Authorization', 'Bearer good')
      .send({ text: 'tin của agent', role: 'agent' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ role: 'agent', senderUid: 'u1' });
  });

  it('returns 400 for an unknown role', async () => {
    const res = await request(app).post(url).set('Authorization', 'Bearer good').send({ text: 'hi', role: 'admin' });
    expect(res.status).toBe(400);
    expect(await Message.countDocuments()).toBe(0);
  });

  it('returns 400 for an unknown room', async () => {
    const res = await request(app)
      .post('/api/v2/rooms/other/messages')
      .set('Authorization', 'Bearer good')
      .send({ text: 'hi' });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Unknown room' });
  });

  it('returns 400 for empty text', async () => {
    const res = await request(app).post(url).set('Authorization', 'Bearer good').send({ text: '   ' });
    expect(res.status).toBe(400);
    expect(await Message.countDocuments()).toBe(0);
  });
});

describe('GET /api/v2/rooms/:roomId/messages', () => {
  it('returns the latest 50 messages of that room, oldest first', async () => {
    const base = { roomId: 'community-appeal', senderUid: 'u1', senderName: 'Hung' };
    const docs = Array.from({ length: 55 }, (_, i) => ({
      ...base,
      text: `m${i}`,
      createdAt: new Date(Date.UTC(2026, 10, 1, 0, i)),
    }));
    await Message.insertMany([...docs, { ...base, roomId: 'hen-ho', text: 'other room' }]);

    const res = await request(app).get(url);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(50);
    expect(res.body[0].text).toBe('m5');
    expect(res.body.at(-1).text).toBe('m54');
  });

  it('returns 400 for an unknown room', async () => {
    const res = await request(app).get('/api/v2/rooms/other/messages');
    expect(res.status).toBe(400);
  });
});
