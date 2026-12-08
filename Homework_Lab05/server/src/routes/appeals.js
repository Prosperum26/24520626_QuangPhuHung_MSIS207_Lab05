import { Router } from 'express';
import { z } from 'zod';
import { findInjection, sanitizeUntrusted } from '../lib/sanitize.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { Appeal } from '../models/Appeal.js';
import { voterHashFor } from '../models/AppealSignature.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

// HW2: đích ghi của tool draftCommunityAppeal. Server không tin client hay agent:
// kiểm lại schema, injection và số liệu, dù client đã kiểm trước khi hỏi người dùng.
export const appealsRouter = Router();

// strictObject: field lạ (vd. status, admin) bị từ chối thay vì lặng lẽ bỏ qua.
const appealInput = z.strictObject({
  reelId: z.string().regex(/^[a-f0-9]{24}$/i, 'reelId must be a 24-char ObjectId'),
  summary: z.string().max(4000),
  verifiedData: z.strictObject({
    fps: z.number(),
    verticalRecoilDeg: z.number(),
    syncOffsetMs: z.number(),
  }),
});

const close = (a, b) => Math.abs(a - b) < 0.05;

appealsRouter.post('/api/v2/appeals', verifyFirebaseToken, async (req, res) => {
  const parsed = appealInput.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid appeal', issues: parsed.error.issues.map((i) => i.message) });
  }
  const { reelId, verifiedData } = parsed.data;

  // Kiểm injection trên văn bản gốc (bắt cả thẻ <system> trước khi bị xoá), rồi mới làm sạch.
  const injected = findInjection(parsed.data.summary);
  if (injected) return res.status(422).json({ error: `Possible prompt injection: "${injected}"` });
  const summary = sanitizeUntrusted(parsed.data.summary);
  if (summary.length < 20 || summary.length > 1000) {
    return res.status(400).json({ error: 'summary must be 20–1000 characters after sanitizing' });
  }

  const reel = await EvidenceReel.findById(reelId).lean();
  if (!reel) return res.status(404).json({ error: 'Reel not found' });

  // Chống bịa số liệu: con số agent dẫn phải khớp telemetry trong DB.
  const t = reel.telemetry;
  if (!close(verifiedData.fps, t.fps) || !close(verifiedData.verticalRecoilDeg, t.verticalRecoilDeg) || verifiedData.syncOffsetMs !== t.syncOffsetMs) {
    return res.status(422).json({ error: 'verifiedData does not match stored telemetry' });
  }

  const appeal = await Appeal.create({ reelId, summary, verifiedData, authorHash: voterHashFor(req.user.uid) });
  res.status(201).json({ _id: String(appeal._id), reelId, status: appeal.status });
});

appealsRouter.get('/api/v2/appeals', async (req, res) => {
  const appeals = await Appeal.find().sort({ createdAt: -1 }).limit(20).select('-authorHash').lean();
  res.json(appeals.map((a) => ({ ...a, _id: String(a._id), reelId: String(a.reelId) })));
});
