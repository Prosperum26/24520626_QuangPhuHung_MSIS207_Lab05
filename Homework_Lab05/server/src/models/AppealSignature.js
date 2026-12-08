import { createHash } from 'node:crypto';
import mongoose from 'mongoose';

/**
 * HW1 (slide 30). Slide ghi sha256(req.ip + uid); bản này dùng sha256(uid) (quyết định D1):
 * sau proxy của Render, IP đổi theo request nên cùng một người vẫn ký lại được.
 * Lưu hash thay vì uid thô để collection chữ ký không lộ danh tính người ký.
 */
export const voterHashFor = (uid) => createHash('sha256').update(uid).digest('hex');

const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    voterHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
  },
  { timestamps: true },
);

// Compound unique index: mỗi người chỉ ký một lần cho mỗi reel. Lần thứ hai MongoDB ném E11000,
// kể cả khi hai request tới cùng lúc, nên tính idempotent do database bảo đảm.
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);
