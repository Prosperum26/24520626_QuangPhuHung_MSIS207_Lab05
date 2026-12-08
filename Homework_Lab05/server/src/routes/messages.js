import { Router } from 'express';
import { sanitizeUntrusted } from '../lib/sanitize.js';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { Message, ROOM_IDS } from '../models/Message.js';

// HW3: đọc tin công khai, ghi tin phải qua verifyFirebaseToken (401 chặn trước khi ghi MongoDB).
// Route không gọi Pusher: Change Stream (realtime/changeStream.js) đẩy tin sau khi ghi.
export const messagesRouter = Router();

const HISTORY_LIMIT = 50;

function checkRoom(req, res, next) {
  if (!ROOM_IDS.includes(req.params.roomId)) return res.status(400).json({ error: 'Unknown room' });
  next();
}

messagesRouter.get('/api/v2/rooms/:roomId/messages', checkRoom, async (req, res) => {
  const latest = await Message.find({ roomId: req.params.roomId }).sort({ createdAt: -1 }).limit(HISTORY_LIMIT);
  res.json(latest.reverse());
});

messagesRouter.post('/api/v2/rooms/:roomId/messages', verifyFirebaseToken, checkRoom, async (req, res) => {
  // Người gửi lấy từ token đã xác thực; bỏ qua senderUid/senderName trong body.
  // Text chat là dữ liệu không tin cậy (HW2 cũng đọc lại): làm sạch trước khi lưu.
  const message = await Message.create({
    roomId: req.params.roomId,
    senderUid: req.user.uid,
    senderName: (req.user.name ?? req.user.email ?? 'Ẩn danh').slice(0, 80),
    text: sanitizeUntrusted(req.body?.text),
  });
  res.status(201).json(message);
});
