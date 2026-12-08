import { rateLimit } from 'express-rate-limit';

// Con số công bố trong client/public/llms.txt. Tạo limiter mới cho mỗi app để mỗi test có bộ đếm riêng.
export const READ_LIMIT_PER_MINUTE = 100; // tool read-only của agent (slide 31)
export const WRITE_LIMIT_PER_MINUTE = 10; // route ghi appeal

const create = (limit) =>
  rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many requests' },
  });

export const createReadLimiter = () => create(READ_LIMIT_PER_MINUTE);
export const createWriteLimiter = () => create(WRITE_LIMIT_PER_MINUTE);
