import { Router } from 'express';
import mongoose from 'mongoose';
import { BAN_TIMELINE } from '../data/caseTimeline.js';
import { badgeFor } from '../lib/badge.js';
import { EvidenceReel } from '../models/EvidenceReel.js';

// HW2: dữ liệu cho 2 tool read-only queryEvidenceTelemetry và compareBanTimeline.
// Rate limit 100/phút được gắn ở app.js.
export const telemetryRouter = Router();

async function findReel(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ error: 'Invalid reel id' });
    return null;
  }
  const reel = await EvidenceReel.findById(req.params.id).lean();
  if (!reel) res.status(404).json({ error: 'Reel not found' });
  return reel;
}

telemetryRouter.get('/api/v2/reels/:id/telemetry', async (req, res) => {
  const reel = await findReel(req, res);
  if (!reel) return;
  const { fps, verticalRecoilDeg, syncOffsetMs } = reel.telemetry;
  res.json({
    reelId: String(reel._id),
    player: reel.player,
    stage: reel.stage,
    telemetry: { fps, verticalRecoilDeg, syncOffsetMs },
    badge: badgeFor(fps),
  });
});

telemetryRouter.get('/api/v2/reels/:id/ban-timeline', async (req, res) => {
  const reel = await findReel(req, res);
  if (!reel) return;
  const ban = BAN_TIMELINE.find((b) => b.player === reel.player);
  const bannedAt = new Date(ban.bannedAt);
  // deltaMs > 0: clip được quay trước thời điểm ban.
  const deltaMs = bannedAt.getTime() - reel.recordedAt.getTime();
  res.json({
    reelId: String(reel._id),
    player: reel.player,
    recordedAt: reel.recordedAt.toISOString(),
    bannedAt: bannedAt.toISOString(),
    deltaMs,
    recordedBeforeBan: deltaMs > 0,
    source: ban.source,
    reason: ban.reason,
  });
});
