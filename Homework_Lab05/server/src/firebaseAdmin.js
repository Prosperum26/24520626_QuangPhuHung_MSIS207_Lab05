import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// firebase-admin v14 không còn `admin.auth()` ở default export như code slide 32,
// nên dùng entry point modular. Khởi tạo lười để test và seed không cần service account.
// applicationDefault() đọc file theo GOOGLE_APPLICATION_CREDENTIALS (trên Render: Secret File).
export function adminAuth() {
  if (getApps().length === 0) {
    initializeApp({ credential: applicationDefault(), projectId: process.env.FIREBASE_PROJECT_ID });
  }
  return getAuth();
}
