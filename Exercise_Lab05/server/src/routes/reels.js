import { Router } from 'express';
import mongoose from 'mongoose';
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
