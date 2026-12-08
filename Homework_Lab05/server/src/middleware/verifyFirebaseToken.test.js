import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Stub thường thay vì vi.fn: Vitest 5 tự đánh lỗi test khi promise do vi.fn
// trả về bị reject, dù middleware đã bắt lỗi đó.
const stub = { calls: [], impl: async () => ({}) };
const verifyIdToken = (token) => {
  stub.calls.push(token);
  return stub.impl(token);
};
vi.mock('../firebaseAdmin.js', () => ({ adminAuth: () => ({ verifyIdToken }) }));
const { verifyFirebaseToken } = await import('./verifyFirebaseToken.js');

const app = express();
app.get('/private', verifyFirebaseToken, (req, res) => res.json({ uid: req.user.uid }));

beforeEach(() => {
  stub.calls = [];
});

describe('verifyFirebaseToken (H0-05)', () => {
  it('returns 401 "Missing token" without a Bearer header', async () => {
    const res = await request(app).get('/private');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Missing token' });
    expect(stub.calls).toEqual([]);
  });

  it('returns 401 "Missing token" for a non-Bearer scheme', async () => {
    const res = await request(app).get('/private').set('Authorization', 'Basic abc');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Missing token' });
  });

  it('returns 401 "Unauthorized" when Firebase rejects the token', async () => {
    stub.impl = async () => {
      throw new Error('auth/argument-error');
    };
    const res = await request(app).get('/private').set('Authorization', 'Bearer bad');
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Unauthorized' });
  });

  it('puts the decoded token on req.user and continues', async () => {
    stub.impl = async () => ({ uid: 'u1', name: 'Hung' });
    const res = await request(app).get('/private').set('Authorization', 'Bearer good');
    expect(stub.calls).toEqual(['good']);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ uid: 'u1' });
  });
});
