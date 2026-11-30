import { Router } from 'express';
import mongoose from 'mongoose';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

// Express 5: handler async ném lỗi thì tự vào error handler, không cần try/catch + next(err).
export const reelsRouter = Router();

reelsRouter.get('/api/v2/reels', async (req, res) => {
  const reels = await EvidenceReel.find().sort({ createdAt: -1 });
  res.json(reels);
});

reelsRouter.patch('/api/v2/reels/:id/endorse', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid reel id' });
  }
  // Atomic $inc trong một lệnh MongoDB: không đọc-sửa-ghi, nên request đồng thời không làm mất lượt.
  const updated = await EvidenceReel.findByIdAndUpdate(
    req.params.id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  );
  if (!updated) return res.status(404).json({ error: 'Reel not found' });
  res.status(200).json(updated);
});

// Challenge D (slide 28): tool WebMCP mutateReelTelemetry gọi route này sau khi người dùng xác nhận.
// Phải có Firebase ID token; chỉ nhận đúng 2 field telemetry (whitelist), giới hạn nằm ở schema.
const TELEMETRY_FIELDS = ['fps', 'verticalRecoilDeg'];

reelsRouter.patch('/api/v2/reels/:id/telemetry', verifyFirebaseToken, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid reel id' });
  }
  const changes = Object.fromEntries(
    TELEMETRY_FIELDS.filter((f) => req.body?.[f] !== undefined).map((f) => [f, req.body[f]]),
  );
  if (Object.keys(changes).length === 0) return res.status(400).json({ error: 'Nothing to update' });

  const updated = await EvidenceReel.findByIdAndUpdate(
    req.params.id,
    { $set: changes },
    { new: true, runValidators: true },
  );
  if (!updated) return res.status(404).json({ error: 'Reel not found' });
  res.status(200).json(updated);
});
