import mongoose from 'mongoose';

// Slide 25. Sửa schema legacy: likes: String -> endorsements: Number (default 0, min 0).
// Thêm tag (Himass / TanVuu) để lọc theo người chơi ở Ex 3.
const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    tag: { type: String, required: true, enum: ['Himass', 'TanVuu'] },
    videoUrl: { type: String, required: true },
    // Giới hạn hợp lý cho telemetry; PATCH /telemetry (Challenge D) chạy validator này.
    fps: { type: Number, required: true, default: 60, min: 1, max: 240 },
    verticalRecoilDeg: { type: Number, required: true, min: 0, max: 90 },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
