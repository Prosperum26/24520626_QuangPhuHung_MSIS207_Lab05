import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { EvidenceReel } from './EvidenceReel.js';
import { SAMPLE_REELS, seedReels } from '../seed.js';
import { clearMemoryDb, closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';

const valid = { title: 'Clip', tag: 'Himass', videoUrl: '/reels/clip-1.mp4', fps: 60, verticalRecoilDeg: 14.2 };

describe('EvidenceReel schema', () => {
  it('accepts a valid reel and defaults endorsements to 0', () => {
    const reel = new EvidenceReel(valid);
    expect(reel.validateSync()).toBeUndefined();
    expect(reel.endorsements).toBe(0);
  });

  it('requires title, tag, videoUrl and verticalRecoilDeg', () => {
    const err = new EvidenceReel({}).validateSync();
    expect(Object.keys(err.errors).sort()).toEqual(['tag', 'title', 'verticalRecoilDeg', 'videoUrl']);
  });

  it('rejects negative endorsements and unknown tags', () => {
    const err = new EvidenceReel({ ...valid, endorsements: -1, tag: 'Other' }).validateSync();
    expect(err.errors.endorsements).toBeDefined();
    expect(err.errors.tag).toBeDefined();
  });

  it('stores numbers as numbers (not strings like legacy likes)', () => {
    const reel = new EvidenceReel({ ...valid, fps: '59.8' });
    expect(reel.fps).toBe(59.8);
    expect(EvidenceReel.schema.path('endorsements').instance).toBe('Number');
  });

  it('declares the { createdAt: -1, endorsements: -1 } index', () => {
    expect(EvidenceReel.schema.indexes()).toContainEqual([{ createdAt: -1, endorsements: -1 }, expect.anything()]);
  });
});

describe('seedReels', () => {
  beforeAll(connectMemoryDb);
  afterEach(clearMemoryDb);
  afterAll(closeMemoryDb);

  it('inserts the sample reels into an empty collection', async () => {
    expect(await seedReels()).toBe(SAMPLE_REELS.length);
    expect(await EvidenceReel.countDocuments()).toBe(SAMPLE_REELS.length);
  });

  it('does nothing when reels already exist', async () => {
    await seedReels();
    expect(await seedReels()).toBe(0);
    expect(await EvidenceReel.countDocuments()).toBe(SAMPLE_REELS.length);
  });
});
