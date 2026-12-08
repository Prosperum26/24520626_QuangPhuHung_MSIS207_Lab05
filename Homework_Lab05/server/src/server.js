import { createApp } from './app.js';
import { connectDb } from './db.js';

const { MONGODB_URI, PORT = 3001 } = process.env;

try {
  await connectDb(MONGODB_URI);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

createApp().listen(PORT, () => {
  console.log(`API on http://localhost:${PORT}`);
});
