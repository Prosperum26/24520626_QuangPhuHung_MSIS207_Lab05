import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CASE_REELS } from '../data/caseTimeline.js';
import { AppealSignature } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { clearMemoryDb, closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

// Token giả: "token-<uid>" hợp lệ, còn lại bị từ chối. Dùng hàm thường thay vi.fn
// (Vitest 5 đánh lỗi test khi promise của vi.fn reject, dù code đã bắt).
vi.mock('../firebaseAdmin.js', () => ({
  adminAuth: () => ({
    verifyIdToken: async (token) => {
      if (!token.startsWith('token-')) throw new Error('auth/argument-error');
      return { uid: token.slice(6) };
    },
  }),
}));
const { createApp } = await import('../app.js');
const app = createApp();

beforeAll(async () => {
  await connectMemoryDb();
  await AppealSignature.init();
});
afterAll(closeMemoryDb);

let reel;
beforeEach(async () => {
  await clearMemoryDb();
  reel = await EvidenceReel.create(CASE_REELS[0]);
});

const sign = (id, uid) => {
  const req = request(app).post(`/api/v2/reels/${id}/signatures`);
  return uid ? req.set('Authorization', `Bearer token-${uid}`) : req;
};

describe('POST /api/v2/reels/:id/signatures (H1-02)', () => {
  it('401 without a token, nothing written', async () => {
    const res = await sign(reel._id);
    expect(res.status).toBe(401);
    expect(await AppealSignature.countDocuments()).toBe(0);
  });

  it('401 with an invalid token', async () => {
    const res = await request(app).post(`/api/v2/reels/${reel._id}/signatures`).set('Authorization', 'Bearer bad');
    expect(res.status).toBe(401);
  });

  it('201 on the first signature and $inc endorsements by 1', async () => {
    const res = await sign(reel._id, 'alice');
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ reelId: String(reel._id), endorsements: 1 });
    expect((await EvidenceReel.findById(reel._id)).endorsements).toBe(1);
  });

  it('409 when the same user signs again; counter unchanged', async () => {
    await sign(reel._id, 'alice');
    const res = await sign(reel._id, 'alice');
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: 'Already endorsed' });
    expect((await EvidenceReel.findById(reel._id)).endorsements).toBe(1);
  });

  it('is idempotent under concurrent requests from one user', async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => sign(reel._id, 'alice')));
    const statuses = results.map((r) => r.status).sort();
    expect(statuses).toEqual([201, 409, 409, 409, 409, 409, 409, 409]);
    expect((await EvidenceReel.findById(reel._id)).endorsements).toBe(1);
    expect(await AppealSignature.countDocuments()).toBe(1);
  });

  it('counts different users separately', async () => {
    await Promise.all(['a', 'b', 'c'].map((uid) => sign(reel._id, uid)));
    expect((await EvidenceReel.findById(reel._id)).endorsements).toBe(3);
  });

  it('404 for an unknown reel, no orphan signature', async () => {
    const res = await sign(new mongoose.Types.ObjectId(), 'alice');
    expect(res.status).toBe(404);
    expect(await AppealSignature.countDocuments()).toBe(0);
  });

  it('400 for a malformed id', async () => {
    const res = await sign('not-an-id', 'alice');
    expect(res.status).toBe(400);
  });
});

describe('PATCH /api/v2/reels/:id/endorse alias (H1-02, slide 19)', () => {
  it('shares the same idempotent logic', async () => {
    const endorse = () =>
      request(app).patch(`/api/v2/reels/${reel._id}/endorse`).set('Authorization', 'Bearer token-alice');
    expect((await endorse()).status).toBe(201);
    expect((await endorse()).status).toBe(409);
    expect((await sign(reel._id, 'alice')).status).toBe(409);
  });
});
