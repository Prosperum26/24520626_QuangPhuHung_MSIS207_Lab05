import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Ex 2.1: firebase-admin v14 bỏ `admin.auth()` / `admin.credential` ở default export
// (code slide 32), nên dùng entry point modular. Khởi tạo lười để test và seed
// không cần service account.
export function adminAuth() {
  if (getApps().length === 0) {
    initializeApp({ credential: applicationDefault(), projectId: process.env.FIREBASE_PROJECT_ID });
  }
  return getAuth();
}
