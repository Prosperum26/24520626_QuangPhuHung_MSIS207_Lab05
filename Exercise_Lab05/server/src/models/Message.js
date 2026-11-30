import mongoose from 'mongoose';

// Slide 14: schema chuẩn hoá cho chat. Hai phòng của case study:
// community-appeal = Community Appeal Hub, hen-ho = Hen Ho Nhung Khong Yeu.
export const ROOM_IDS = ['community-appeal', 'hen-ho'];

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true },
    role: { type: String, enum: ['human', 'agent'], default: 'human' },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true },
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);
