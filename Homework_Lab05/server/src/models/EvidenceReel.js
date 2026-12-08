import mongoose from 'mongoose';

export const PLAYERS = ['Himass', 'TanVuu'];
export const STAGES = ['Qualifier', 'Group Stage', 'Grand Final'];

// Telemetry gom thành object để HUD destructure đúng như slide 30:
// const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
const telemetrySchema = new mongoose.Schema(
  {
    fps: { type: Number, required: true, min: 1, max: 240 },
    verticalRecoilDeg: { type: Number, required: true, min: 0, max: 90 },
    syncOffsetMs: { type: Number, required: true, default: 0, min: 0 },
  },
  { _id: false },
);

const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    player: { type: String, required: true, enum: PLAYERS },
    stage: { type: String, required: true, enum: STAGES },
    videoUrl: { type: String, required: true },
    // Thời điểm quay handcam, dùng để so với mốc ban (HW2 compareBanTimeline).
    recordedAt: { type: Date, required: true },
    telemetry: { type: telemetrySchema, required: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

evidenceReelSchema.index({ recordedAt: -1 });

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
