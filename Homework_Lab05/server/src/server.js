import mongoose from 'mongoose';
import { createApp } from './app.js';

const { MONGODB_URI, PORT = 3001 } = process.env;
if (!MONGODB_URI) {
  console.error('Thiếu MONGODB_URI. Copy .env.example thành .env ở folder cha.');
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);
createApp().listen(PORT, () => {
  console.log(`API on http://localhost:${PORT}`);
});
