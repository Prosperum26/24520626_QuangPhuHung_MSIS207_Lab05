import { Message, ROOM_IDS } from '../models/Message.js';

/**
 * HW3 (slide 21): Change Stream theo phạm vi.
 * - $match: chỉ insert, chỉ 2 phòng của app (ghi lạc vào phòng khác không bị phát ra ngoài).
 * - $project: chỉ lấy field cần gửi; senderUid không rời khỏi server.
 */
export const SCOPED_PIPELINE = [
  { $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOM_IDS } } },
  {
    $project: {
      'fullDocument._id': 1,
      'fullDocument.roomId': 1,
      'fullDocument.senderName': 1,
      'fullDocument.text': 1,
      'fullDocument.createdAt': 1,
    },
  },
];

export function toPayload(doc) {
  return {
    _id: String(doc._id),
    roomId: doc.roomId,
    senderName: doc.senderName,
    text: doc.text,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

/**
 * Change Stream là nguồn sự thật cho realtime: mọi insert hợp lệ đều được đẩy sang Pusher,
 * channel `room-<roomId>`, event `new-message`. Stream lỗi (mạng, failover) thì đóng stream cũ
 * và mở lại sau `retryMs`. Pusher lỗi thì ghi log, stream vẫn chạy.
 */
export function watchMessages({ trigger, retryMs = 1000, log = console }) {
  let stream;
  let timer;
  let stopped = false;
  // Đẩy lần lượt từng tin: nếu gọi Pusher song song, request về đích không theo thứ tự
  // và client nhận tin lộn xộn (lỗi thấy khi chạy thật với 20 tin).
  let queue = Promise.resolve();

  const open = () => {
    stream = Message.watch(SCOPED_PIPELINE);

    stream.on('change', ({ fullDocument: doc }) => {
      queue = queue
        .then(() => trigger(`room-${doc.roomId}`, 'new-message', toPayload(doc)))
        .catch((err) => log.error('Pusher trigger failed:', err.message));
    });

    stream.on('error', (err) => {
      log.error('Change stream error, reopening:', err.message);
      stream.close().catch(() => {});
      if (!stopped) timer = setTimeout(open, retryMs);
    });
  };

  open();

  return {
    async close() {
      stopped = true;
      clearTimeout(timer);
      await stream.close();
    },
  };
}
