import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { EvidenceReel } from './models/EvidenceReel.js';

// videoUrl trỏ tới file tĩnh của client: client/public/reels/clip-N.mp4
export const SAMPLE_REELS = [
  { title: 'Himass handcam: spray M416 Erangel', tag: 'Himass', videoUrl: '/reels/clip-1.mp4', fps: 60.0, verticalRecoilDeg: 14.2 },
  { title: 'TanVuu handcam: Beryl full-auto Miramar', tag: 'TanVuu', videoUrl: '/reels/clip-2.mp4', fps: 59.8, verticalRecoilDeg: 16.1 },
  { title: 'Himass handcam: AKM tap fire', tag: 'Himass', videoUrl: '/reels/clip-3.mp4', fps: 58.2, verticalRecoilDeg: 12.7 },
  { title: 'TanVuu handcam: ACE32 burst Taego', tag: 'TanVuu', videoUrl: '/reels/clip-4.mp4', fps: 54.8, verticalRecoilDeg: 13.9 },
];

/** Chỉ seed khi collection rỗng. Trả về số reel đã thêm. */
export async function seedReels() {
  if ((await EvidenceReel.countDocuments()) > 0) return 0;
  const docs = await EvidenceReel.insertMany(SAMPLE_REELS);
  return docs.length;
}

// Chạy trực tiếp: npm run seed
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log(`Seeded ${await seedReels()} reel(s)`);
  await mongoose.disconnect();
}
