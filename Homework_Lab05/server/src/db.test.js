import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { connectDb } from './db.js';

let replSet;
beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
});
afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

describe('connectDb (H0-03)', () => {
  it('throws a clear error without a URI', async () => {
    await expect(connectDb('')).rejects.toThrow('Thiếu MONGODB_URI');
  });

  it('connects mongoose to the given URI', async () => {
    await connectDb(replSet.getUri());
    expect(mongoose.connection.readyState).toBe(1);
  });
});
