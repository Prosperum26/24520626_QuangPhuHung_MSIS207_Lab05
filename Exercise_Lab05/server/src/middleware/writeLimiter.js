import { rateLimit } from 'express-rate-limit';

// Ex 3.2: rate limit cho route ghi (con số này được công bố trong client/public/llms.txt).
// Tạo mới cho mỗi app để mỗi instance (và mỗi test) có bộ đếm riêng.
export const WRITE_LIMIT_PER_MINUTE = 10;

export function createWriteLimiter() {
  return rateLimit({
    windowMs: 60_000,
    limit: WRITE_LIMIT_PER_MINUTE,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many requests' },
  });
}
