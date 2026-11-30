import request from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { SAMPLE_REELS } from '../seed.js';
import { clearMemoryDb, closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

const app = createApp();

beforeAll(connectMemoryDb);
afterEach(clearMemoryDb);
afterAll(closeMemoryDb);

describe('GET /api/v2/reels', () => {
  it('returns all reels, newest first', async () => {
    const older = await EvidenceReel.create({ ...SAMPLE_REELS[0], createdAt: new Date('2026-09-01') });
    const newer = await EvidenceReel.create({ ...SAMPLE_REELS[1], createdAt: new Date('2026-09-23') });
    const res = await request(app).get('/api/v2/reels');
    expect(res.status).toBe(200);
    expect(res.body.map((r) => r._id)).toEqual([newer.id, older.id]);
  });
});

describe('PATCH /api/v2/reels/:id/endorse', () => {
  it('increments endorsements by 1 and returns the updated reel', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    const res = await request(app).patch(`/api/v2/reels/${reel.id}/endorse`);
    expect(res.status).toBe(200);
    expect(res.body.endorsements).toBe(1);
  });

  it('returns 404 for a reel that does not exist', async () => {
    const res = await request(app).patch('/api/v2/reels/650000000000000000000000/endorse');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Reel not found' });
  });

  it('returns 400 for an invalid id', async () => {
    const res = await request(app).patch('/api/v2/reels/not-an-id/endorse');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid reel id' });
  });

  it('is atomic: 50 concurrent requests add exactly 50', async () => {
    const reel = await EvidenceReel.create(SAMPLE_REELS[0]);
    const results = await Promise.all(
      Array.from({ length: 50 }, () => request(app).patch(`/api/v2/reels/${reel.id}/endorse`)),
    );
    expect(results.every((r) => r.status === 200)).toBe(true);
    expect((await EvidenceReel.findById(reel.id)).endorsements).toBe(50);
  });
});
