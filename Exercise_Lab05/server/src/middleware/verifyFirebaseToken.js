import { adminAuth } from '../firebaseAdmin.js';

// Ex 2.1 (slide 32): mọi route ghi tin nhắn phải có Firebase ID token hợp lệ.
export async function verifyFirebaseToken(req, res, next) {
  const header = req.headers.authorization ?? '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }
  try {
    req.user = await adminAuth().verifyIdToken(header.slice(7));
  } catch {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}
