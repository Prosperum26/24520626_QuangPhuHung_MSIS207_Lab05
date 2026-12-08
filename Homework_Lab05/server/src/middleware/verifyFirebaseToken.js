import { adminAuth } from '../firebaseAdmin.js';

// Slide 32: route ghi (endorse, appeal, chat) phải có Firebase ID token hợp lệ,
// chặn trước khi ghi MongoDB.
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
