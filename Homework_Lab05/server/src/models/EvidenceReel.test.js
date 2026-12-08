import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';
import { EvidenceReel, PLAYERS, STAGES } from './EvidenceReel.js';

beforeAll(connectMemoryDb);
afterAll(closeMemoryDb);

const valid = () => ({
  title: 'Himass handcam',
  player: 'Himass',
  stage: 'Grand Final',
  videoUrl: '/reels/clip-1.mp4',
  recordedAt: new Date('2026-09-20T12:00:00Z'),
  telemetry: { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 },
});

describe('EvidenceReel model (H0-04)', () => {
  it('exposes player and stage enums', () => {
    expect(PLAYERS).toEqual(['Himass', 'TanVuu']);
    expect(STAGES).toEqual(['Qualifier', 'Group Stage', 'Grand Final']);
  });

  it('accepts a valid reel and defaults endorsements to 0', async () => {
    const reel = await EvidenceReel.create(valid());
    expect(reel.endorsements).toBe(0);
  });

  it.each([
    ['unknown player', { player: 'Someone' }],
    ['unknown stage', { stage: 'Scrim' }],
    ['fps above 240', { telemetry: { ...valid().telemetry, fps: 500 } }],
    ['recoil above 90', { telemetry: { ...valid().telemetry, verticalRecoilDeg: 120 } }],
    ['negative sync offset', { telemetry: { ...valid().telemetry, syncOffsetMs: -1 } }],
  ])('rejects %s', async (_, patch) => {
    await expect(EvidenceReel.validate({ ...valid(), ...patch })).rejects.toThrow();
  });
});
