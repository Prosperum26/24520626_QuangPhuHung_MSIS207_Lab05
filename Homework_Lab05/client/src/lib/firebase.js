import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from 'firebase/auth';

// Firebase SDK modular (v9+ API, gói firebase 13), chỉ import hàm cần dùng.
// VITE_FIREBASE_* là cấu hình công khai của web app, không phải secret;
// quyền ghi được server kiểm bằng ID token (verifyFirebaseToken).
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Thiếu key thì getAuth ném auth/invalid-api-key lúc import và làm sập cả app
// (lỗi đã gặp ở Exercise 2). Khi đó auth = null, UI tự báo thiếu cấu hình.
export const auth = config.apiKey ? getAuth(initializeApp(config)) : null;

export function signInWithGoogle() {
  if (!auth) return Promise.reject(new Error('Thiếu VITE_FIREBASE_* trong .env'));
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export const signOutUser = () => (auth ? signOut(auth) : Promise.resolve());

/** ID token của người đang đăng nhập, hoặc null. */
export const getIdToken = () => auth?.currentUser?.getIdToken() ?? Promise.resolve(null);
