import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeMemoryDb, connectMemoryDb } from './test/memoryDb.js';
import { BAN_TIMELINE, CASE_REELS } from './data/caseTimeline.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { seedReels } from './seed.js';

beforeAll(connectMemoryDb);
afterAll(closeMemoryDb);

describe('case data and seed (H0-04)', () => {
  it('ban timeline has one ban per player on 23/09/2026', () => {
    expect(BAN_TIMELINE.map((b) => b.player).sort()).toEqual(['Himass', 'TanVuu']);
    for (const ban of BAN_TIMELINE) expect(ban.bannedAt.startsWith('2026-09-23')).toBe(true);
  });

  it('case reels cover every badge range (NOMINAL, MARGINAL, DESYNC)', () => {
    const fps = CASE_REELS.map((r) => r.telemetry.fps);
    expect(fps.some((f) => f >= 59.4)).toBe(true);
    expect(fps.some((f) => f >= 55 && f < 59.4)).toBe(true);
    expect(fps.some((f) => f < 55)).toBe(true);
  });

  it('seeds once, then skips when the collection is not empty', async () => {
    expect(await seedReels()).toBe(CASE_REELS.length);
    expect(await seedReels()).toBe(0);
    expect(await EvidenceReel.countDocuments()).toBe(CASE_REELS.length);
  });
});
