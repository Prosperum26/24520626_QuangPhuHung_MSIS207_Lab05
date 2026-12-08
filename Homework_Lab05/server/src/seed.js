import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { CASE_REELS } from './data/caseTimeline.js';
import { connectDb } from './db.js';
import { EvidenceReel } from './models/EvidenceReel.js';

/** Chỉ seed khi collection rỗng. Trả về số reel đã thêm. */
export async function seedReels() {
  if ((await EvidenceReel.countDocuments()) > 0) return 0;
  const docs = await EvidenceReel.insertMany(CASE_REELS);
  return docs.length;
}

// Chạy trực tiếp: npm run seed
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await connectDb(process.env.MONGODB_URI);
  console.log(`Seeded ${await seedReels()} reel(s)`);
  await mongoose.disconnect();
}
