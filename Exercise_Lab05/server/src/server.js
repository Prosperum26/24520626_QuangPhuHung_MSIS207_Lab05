import mongoose from 'mongoose';
import { createApp } from './app.js';
import { watchMessages } from './realtime/changeStream.js';
import { getPusher } from './realtime/pusher.js';

const { MONGODB_URI, PORT = 3001 } = process.env;
if (!MONGODB_URI) {
  console.error('Thiếu MONGODB_URI. Copy .env.example thành .env ở folder cha.');
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);

// Ex 2.2: Change Stream → Pusher. Cần MongoDB replica set (rs0) và key Pusher trong .env.
if (process.env.PUSHER_APP_ID) {
  watchMessages({ trigger: (channel, event, data) => getPusher().trigger(channel, event, data) });
  console.log('Change stream → Pusher: on');
} else {
  console.warn('Thiếu PUSHER_APP_ID: chat /ex2 sẽ không có realtime.');
}

createApp().listen(PORT, () => {
  console.log(`API on http://localhost:${PORT}`);
});
