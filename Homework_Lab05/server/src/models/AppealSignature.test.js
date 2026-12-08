import mongoose from 'mongoose';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeMemoryDb, connectMemoryDb } from '../test/memoryDb.js';
import { AppealSignature, voterHashFor } from './AppealSignature.js';

beforeAll(async () => {
  await connectMemoryDb();
  await AppealSignature.init(); // đợi unique index được tạo xong
});
afterAll(closeMemoryDb);

describe('voterHashFor (H1-01)', () => {
  it('is a stable sha256 hex of the uid (D1: không dùng IP)', () => {
    const hash = voterHashFor('user-1');
    expect(hash).toMatch(/^[a-f0-9]{64}$/);
    expect(voterHashFor('user-1')).toBe(hash);
    expect(voterHashFor('user-2')).not.toBe(hash);
  });

  it('does not contain the raw uid', () => {
    expect(voterHashFor('user-1')).not.toContain('user-1');
  });
});

describe('AppealSignature model (H1-01)', () => {
  const reelId = new mongoose.Types.ObjectId();

  it('rejects a voterHash that is not sha256 hex', async () => {
    await expect(AppealSignature.validate({ reelId, voterHash: 'abc' })).rejects.toThrow();
  });

  it('allows one signature per (reelId, voterHash)', async () => {
    const voterHash = voterHashFor('user-1');
    await AppealSignature.create({ reelId, voterHash });
    await expect(AppealSignature.create({ reelId, voterHash })).rejects.toMatchObject({ code: 11000 });
  });

  it('lets the same voter sign a different reel, and another voter sign the same reel', async () => {
    await AppealSignature.create({ reelId: new mongoose.Types.ObjectId(), voterHash: voterHashFor('user-1') });
    await AppealSignature.create({ reelId, voterHash: voterHashFor('user-2') });
    expect(await AppealSignature.countDocuments({ reelId })).toBe(2);
  });
});
