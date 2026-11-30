import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { clearMemoryDb, closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

vi.mock('../firebaseAdmin.js', () => ({
  adminAuth: () => ({
    verifyIdToken: async (token) => {
      if (token !== 'good') throw new Error('auth/invalid-id-token');
      return { uid: 'u1', name: 'Hung' };
    },
  }),
}));
const { createApp } = await import('../app.js');
const { EvidenceReel } = await import('../models/EvidenceReel.js');
const { SAMPLE_REELS } = await import('../seed.js');

beforeAll(connectMemoryDb);
afterEach(clearMemoryDb);
afterAll(closeMemoryDb);

// App mới cho mỗi test để không chạm rate limit 10 request/phút.
const patch = (id, body, token = 'good') => {
  const req = request(createApp()).patch(`/api/v2/reels/${id}/telemetry`);
  if (token) req.set('Authorization', `Bearer ${token}`);
  return req.send(body);
};

describe('PATCH /api/v2/reels/:id/telemetry (Challenge D)', () => {
  it('returns 401 without a token and leaves the reel unchanged', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    const res = await patch(reel.id, { fps: 30 }, null);
    expect(res.status).toBe(401);
    expect((await EvidenceReel.findById(reel.id)).fps).toBe(60);
  });

  it('updates fps and verticalRecoilDeg and returns the new reel', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    const res = await patch(reel.id, { fps: 59.9, verticalRecoilDeg: 13 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ _id: reel.id, fps: 59.9, verticalRecoilDeg: 13 });
  });

  it('ignores fields other than fps and verticalRecoilDeg', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    const res = await patch(reel.id, { fps: 50, endorsements: 9999, title: 'hacked' });
    expect(res.status).toBe(200);
    const saved = await EvidenceReel.findById(reel.id);
    expect(saved.endorsements).toBe(0);
    expect(saved.title).toBe(SAMPLE_REELS[0].title);
  });

  it('returns 400 when no telemetry field is given', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    const res = await patch(reel.id, { endorsements: 5 });
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Nothing to update' });
  });

  it('returns 400 for out-of-range values (fps 1–240, recoil 0–90)', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    expect((await patch(reel.id, { fps: 999 })).status).toBe(400);
    expect((await patch(reel.id, { verticalRecoilDeg: -1 })).status).toBe(400);
    expect((await patch(reel.id, { fps: 'nhanh' })).status).toBe(400);
    expect((await EvidenceReel.findById(reel.id)).fps).toBe(60);
  });

  it('returns 400 for an invalid id and 404 for a missing reel', async () => {
    expect((await patch('not-an-id', { fps: 30 })).status).toBe(400);
    const res = await patch('650000000000000000000000', { fps: 30 });
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Reel not found' });
  });
});
