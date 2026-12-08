import express from 'express';
import cors from 'cors';
import { createReadLimiter, createWriteLimiter } from './middleware/rateLimits.js';
import { appealsRouter } from './routes/appeals.js';
import { messagesRouter } from './routes/messages.js';
import { reelsRouter } from './routes/reels.js';
import { telemetryRouter } from './routes/telemetry.js';

/**
 * Tạo app không kết nối DB để test bằng supertest.
 * @param {{ clientOrigin?: string, trustProxy?: string }} options
 *   clientOrigin: danh sách origin cách nhau dấu phẩy (Firebase Hosting có 2 domain .web.app và .firebaseapp.com).
 *   trustProxy: số proxy đứng trước app (Render: 1), để req.ip và rate limit tính theo IP thật của người dùng.
 */
export function createApp({ clientOrigin = process.env.CLIENT_ORIGIN, trustProxy = process.env.TRUST_PROXY } = {}) {
  const app = express();
  if (trustProxy) app.set('trust proxy', Number(trustProxy));
  const origins = (clientOrigin ?? '').split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors({ origin: origins }));
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  // HW2: host API không có gì cho crawler; agent đọc llms.txt ở host client.
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain').send('User-agent: *\nDisallow: /\n');
  });

  // HW2: route đọc của agent, giới hạn 100 request/phút (slide 31, llms.txt).
  const readLimiter = createReadLimiter();
  app.get(['/api/v2/reels/:id/telemetry', '/api/v2/reels/:id/ban-timeline'], readLimiter);
  // Route ghi: 10 request/phút mỗi loại, đứng trước token guard.
  app.post('/api/v2/appeals', createWriteLimiter());
  app.post('/api/v2/rooms/:roomId/messages', createWriteLimiter()); // HW3

  app.use(reelsRouter); // HW1
  app.use(telemetryRouter); // HW2
  app.use(appealsRouter); // HW2
  app.use(messagesRouter); // HW3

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
