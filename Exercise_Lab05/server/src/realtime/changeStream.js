import { Message } from '../models/Message.js';

// Ex 2.2 (slide 22): MongoDB Change Stream là nguồn sự thật cho realtime.
// Mọi insert vào `messages`, kể cả ghi thẳng vào DB, đều được đẩy sang Pusher.
// Stream lỗi (mạng, failover) thì đóng stream cũ và mở lại sau `retryMs`.
export function toPayload(doc) {
  return {
    _id: String(doc._id),
    roomId: doc.roomId,
    senderUid: doc.senderUid,
    senderName: doc.senderName,
    role: doc.role,
    text: doc.text,
    createdAt: new Date(doc.createdAt).toISOString(),
  };
}

export function watchMessages({ trigger, retryMs = 1000, log = console }) {
  let stream;
  let timer;
  let stopped = false;

  const open = () => {
    stream = Message.watch([{ $match: { operationType: 'insert' } }]);

    stream.on('change', ({ fullDocument: doc }) => {
      Promise.resolve()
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
