import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { Message } from '../models/Message.js';
import { clearMemoryDb, closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

// Token giả "token-<uid>" (hàm thường thay vi.fn, xem reelsEndorse.test.js).
vi.mock('../firebaseAdmin.js', () => ({
  adminAuth: () => ({
    verifyIdToken: async (token) => {
      if (!token.startsWith('token-')) throw new Error('auth/argument-error');
      const uid = token.slice(6);
      return { uid, name: `User ${uid}` };
    },
  }),
}));
const { createApp } = await import('../app.js');

beforeAll(connectMemoryDb);
afterAll(closeMemoryDb);
beforeEach(clearMemoryDb);

const url = (room = 'community-appeal') => `/api/v2/rooms/${room}/messages`;
const post = (app, body, { room, uid = 'alice' } = {}) => {
  const req = request(app).post(url(room));
  return (uid ? req.set('Authorization', `Bearer token-${uid}`) : req).send(body);
};

describe('POST /api/v2/rooms/:roomId/messages (H3-01)', () => {
  it('401 "Missing token" without a token, nothing written to MongoDB', async () => {
    const res = await post(createApp(), { text: 'Xin chào' }, { uid: null });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Missing token' });
    expect(await Message.countDocuments()).toBe(0);
  });

  it('401 "Unauthorized" with a bad token, nothing written', async () => {
    const res = await request(createApp()).post(url()).set('Authorization', 'Bearer forged').send({ text: 'hi' });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Unauthorized' });
    expect(await Message.countDocuments()).toBe(0);
  });

  it('201 stores the message with the sender taken from the token, not the body', async () => {
    const res = await post(createApp(), { text: 'Clip 3 rõ ràng', senderUid: 'admin', senderName: 'Admin' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ roomId: 'community-appeal', senderName: 'User alice', text: 'Clip 3 rõ ràng' });
    expect(res.body).not.toHaveProperty('senderUid');
    expect((await Message.findById(res.body._id)).senderUid).toBe('alice');
  });

  it('sanitizes the text (tags and invisible characters)', async () => {
    const res = await post(createApp(), { text: '<script>x</script>Bằng chứng\u200B ổn' });
    expect(res.body.text).toBe('xBằng chứng ổn');
  });

  it('400 for an unknown room or empty / too long text', async () => {
    const app = createApp();
    expect((await post(app, { text: 'hi' }, { room: 'lobby' })).status).toBe(400);
    expect((await post(app, { text: '   ' })).status).toBe(400);
    expect((await post(app, { text: 'a'.repeat(501) })).status).toBe(400);
  });

  it('rate limits writes to 10 per minute', async () => {
    const app = createApp();
    for (let i = 0; i < 10; i += 1) expect((await post(app, { text: `tin ${i}` })).status).toBe(201);
    expect((await post(app, { text: 'tin 11' })).status).toBe(429);
  });
});

describe('GET /api/v2/rooms/:roomId/messages (H3-01)', () => {
  it('returns the latest 50 messages of that room only, oldest first, without senderUid', async () => {
    const base = Date.parse('2026-12-08T10:00:00Z');
    await Message.insertMany([
      ...Array.from({ length: 55 }, (_, i) => ({
        roomId: 'hen-ho',
        senderUid: 'u',
        senderName: 'Khiem',
        text: `tin ${i}`,
        createdAt: new Date(base + i * 1000),
      })),
      { roomId: 'community-appeal', senderUid: 'u', senderName: 'Hung', text: 'phòng khác', createdAt: new Date(base) },
    ]);
    const res = await request(createApp()).get(url('hen-ho'));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(50);
    expect(res.body[0].text).toBe('tin 5');
    expect(res.body.at(-1).text).toBe('tin 54');
    expect(res.body.every((m) => m.roomId === 'hen-ho' && !('senderUid' in m))).toBe(true);
  });

  it('400 for an unknown room', async () => {
    expect((await request(createApp()).get(url('lobby'))).status).toBe(400);
  });
});
