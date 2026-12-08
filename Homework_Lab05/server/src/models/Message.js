import mongoose from 'mongoose';

// HW3 (slide 21, 32): hai phòng của case study.
// community-appeal = Community Appeal Hub (xác minh bằng chứng #JusticeForHimassTanVuu)
// hen-ho = Hen Ho Nhung Khong Yeu (tranh luận tactical Khiem và Huong Giang)
export const ROOM_IDS = ['community-appeal', 'hen-ho'];

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, maxlength: 80 },
    text: { type: String, required: true, minlength: 1, maxlength: 500 },
  },
  {
    timestamps: true,
    // uid Firebase chỉ dùng nội bộ, không trả ra API.
    toJSON: {
      transform: (doc, ret) => {
        delete ret.senderUid;
        delete ret.__v;
        return ret;
      },
    },
  },
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);
