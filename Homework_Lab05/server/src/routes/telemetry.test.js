import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { BAN_TIMELINE, CASE_REELS } from '../data/caseTimeline.js';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

let himass; // CASE_REELS[0]: Himass, 60fps, quay 12 giây trước ban
let tanvuu; // CASE_REELS[3]: TanVuu, 54.8fps
beforeAll(async () => {
  await connectMemoryDb();
  himass = await EvidenceReel.create(CASE_REELS[0]);
  tanvuu = await EvidenceReel.create(CASE_REELS[3]);
});
afterAll(closeMemoryDb);

describe('GET /api/v2/reels/:id/telemetry (H2-02)', () => {
  it('returns telemetry with the HUD badge', async () => {
    const res = await request(createApp()).get(`/api/v2/reels/${himass._id}/telemetry`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      reelId: String(himass._id),
      player: 'Himass',
      stage: 'Grand Final',
      telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 },
      badge: 'NOMINAL',
    });
  });

  it('flags DESYNC below 55 fps', async () => {
    const res = await request(createApp()).get(`/api/v2/reels/${tanvuu._id}/telemetry`);
    expect(res.body.badge).toBe('DESYNC');
  });

  it('404 for an unknown reel, 400 for a malformed id', async () => {
    const app = createApp();
    expect((await request(app).get(`/api/v2/reels/${new mongoose.Types.ObjectId()}/telemetry`)).status).toBe(404);
    expect((await request(app).get('/api/v2/reels/nope/telemetry')).status).toBe(400);
  });
});

describe('GET /api/v2/reels/:id/ban-timeline (H2-02)', () => {
  it('compares the handcam timestamp with the official ban', async () => {
    const res = await request(createApp()).get(`/api/v2/reels/${himass._id}/ban-timeline`);
    const ban = BAN_TIMELINE.find((b) => b.player === 'Himass');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      reelId: String(himass._id),
      player: 'Himass',
      recordedAt: new Date(CASE_REELS[0].recordedAt).toISOString(),
      bannedAt: new Date(ban.bannedAt).toISOString(),
      deltaMs: 12_000,
      recordedBeforeBan: true,
      source: ban.source,
      reason: ban.reason,
    });
  });
});

describe('read rate limit (H2-02, slide 31)', () => {
  it('allows 100 requests per minute, then 429', async () => {
    const app = createApp();
    const url = `/api/v2/reels/${himass._id}/telemetry`;
    for (let i = 0; i < 100; i += 1) expect((await request(app).get(url)).status).toBe(200);
    const res = await request(app).get(url);
    expect(res.status).toBe(429);
    expect(res.body).toEqual({ error: 'Too many requests' });
  });
});
