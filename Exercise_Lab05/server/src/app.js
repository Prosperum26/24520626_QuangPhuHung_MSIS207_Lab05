import express from 'express';
import cors from 'cors';
import { createWriteLimiter } from './middleware/writeLimiter.js';
import { messagesRouter } from './routes/messages.js';
import { reelsRouter } from './routes/reels.js';

// Tạo app không kết nối DB để test bằng supertest. Route thật mount ở đây khi làm task.
export function createApp({ clientOrigin = process.env.CLIENT_ORIGIN } = {}) {
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  // Ex 3.2: chặn spam ở route ghi, đứng trước token guard. Không áp cho GET và PATCH endorse (Ex 1 stress test).
  const writeLimiter = createWriteLimiter();
  app.post('/api/v2/rooms/:roomId/messages', writeLimiter);
  app.patch('/api/v2/reels/:id/telemetry', writeLimiter);

  app.use(reelsRouter); // Ex 1.2
  app.use(messagesRouter); // Ex 2.1

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Express 5 tự chuyển rejection của handler async vào đây.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
    if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
