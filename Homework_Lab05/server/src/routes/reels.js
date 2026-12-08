import { Router } from 'express';
import mongoose from 'mongoose';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { AppealSignature, voterHashFor } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

// HW1. Express 5: handler async ném lỗi thì tự vào error handler của app.
export const reelsRouter = Router();

// Trả toàn bộ reel (dữ liệu case nhỏ); lọc theo người chơi/giai đoạn làm ở client (derived state).
reelsRouter.get('/api/v2/reels', async (req, res) => {
  res.json(await EvidenceReel.find().sort({ recordedAt: -1 }));
});

/**
 * Endorse idempotent (slide 30):
 * 1. Insert AppealSignature { reelId, voterHash }.
 * 2. Không E11000 thì $inc endorsements (atomic, một lệnh MongoDB).
 * 3. E11000 (đã ký, kể cả hai request đồng thời) thì 409 và không tăng counter.
 */
async function endorse(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid reel id' });
  // Kiểm reel trước để không để lại chữ ký mồ côi cho reel không tồn tại.
  if (!(await EvidenceReel.exists({ _id: id }))) return res.status(404).json({ error: 'Reel not found' });

  try {
    await AppealSignature.create({ reelId: id, voterHash: voterHashFor(req.user.uid) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'Already endorsed' });
    throw err;
  }

  const updated = await EvidenceReel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true });
  res.status(201).json({ reelId: id, endorsements: updated.endorsements });
}

reelsRouter.post('/api/v2/reels/:id/signatures', verifyFirebaseToken, endorse);
// Slide 19 gọi là PATCH /endorse; dùng chung logic với POST /signatures (slide 30).
reelsRouter.patch('/api/v2/reels/:id/endorse', verifyFirebaseToken, endorse);
