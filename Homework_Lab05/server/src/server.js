import { createApp } from './app.js';
import { connectDb } from './db.js';
import { watchMessages } from './realtime/changeStream.js';
import { getPusher } from './realtime/pusher.js';

const { MONGODB_URI, PORT = 3001 } = process.env;

try {
  await connectDb(MONGODB_URI);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

// HW3: Change Stream → Pusher. Cần MongoDB replica set (local rs0 hoặc Atlas) và key Pusher.
if (process.env.PUSHER_APP_ID) {
  watchMessages({ trigger: (channel, event, data) => getPusher().trigger(channel, event, data) });
  console.log('Change stream → Pusher: on');
} else {
  console.warn('Thiếu PUSHER_APP_ID: chat /chat sẽ không có realtime.');
}

createApp().listen(PORT, () => {
  console.log(`API on http://localhost:${PORT}`);
});
