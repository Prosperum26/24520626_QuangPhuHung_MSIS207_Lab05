import mongoose from 'mongoose';

// HW2: nháp kháng nghị do tool draftCommunityAppeal tạo sau khi người dùng đồng ý (quyết định D2).
// status chỉ có 'staged': nháp chờ người duyệt, không tự đăng ra ngoài.
const appealSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'EvidenceReel', required: true },
    summary: { type: String, required: true, minlength: 20, maxlength: 1000 },
    verifiedData: {
      type: new mongoose.Schema(
        {
          fps: { type: Number, required: true },
          verticalRecoilDeg: { type: Number, required: true },
          syncOffsetMs: { type: Number, required: true },
        },
        { _id: false },
      ),
      required: true,
    },
    // sha256(uid), như voterHash ở HW1: biết hai nháp cùng người viết mà không lưu uid.
    authorHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ },
    status: { type: String, enum: ['staged'], default: 'staged' },
  },
  { timestamps: true },
);

appealSchema.index({ createdAt: -1 });

export const Appeal = mongoose.model('Appeal', appealSchema);
