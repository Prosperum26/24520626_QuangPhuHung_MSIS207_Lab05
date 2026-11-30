import mongoose from 'mongoose';
import { MongoMemoryReplSet, MongoMemoryServer } from 'mongodb-memory-server';

// MongoDB trong bộ nhớ cho test: không đụng container thật, mỗi file test một instance.
let server;

export async function connectMemoryDb() {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri());
}

// Change Streams chỉ chạy trên replica set (Ex 2.2).
export async function connectMemoryReplSet() {
  server = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  await mongoose.connect(server.getUri());
}

export async function clearMemoryDb() {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
}

export async function closeMemoryDb() {
  await mongoose.disconnect();
  await server?.stop();
}
