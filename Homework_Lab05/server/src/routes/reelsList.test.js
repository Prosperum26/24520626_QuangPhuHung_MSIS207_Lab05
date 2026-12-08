import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { seedReels } from '../seed.js';
import { closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

beforeAll(async () => {
  await connectMemoryDb();
  await seedReels();
});
afterAll(closeMemoryDb);

describe('GET /api/v2/reels (H1-03)', () => {
  it('returns every reel, newest recording first, with nested telemetry', async () => {
    const res = await request(createApp()).get('/api/v2/reels');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(6);
    const times = res.body.map((r) => Date.parse(r.recordedAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(res.body[0]).toMatchObject({
      player: expect.any(String),
      stage: expect.any(String),
      endorsements: 0,
      telemetry: { fps: expect.any(Number), verticalRecoilDeg: expect.any(Number), syncOffsetMs: expect.any(Number) },
    });
  });
});
