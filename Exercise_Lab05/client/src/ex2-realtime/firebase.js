import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, signInWithPopup, signOut } from 'firebase/auth';

// Ex 2.1: Firebase SDK modular (v9+), chỉ import hàm cần dùng để tree-shake.
// Các giá trị VITE_FIREBASE_* là cấu hình công khai của web app, không phải secret;
// quyền ghi tin được server kiểm bằng ID token (verifyFirebaseToken).
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Thiếu .env thì getAuth ném auth/invalid-api-key ngay lúc import và làm sập cả app
// (kể cả /ex0, /ex1). Khi đó để auth = null, trang /ex2 tự báo thiếu cấu hình.
export const auth = config.apiKey ? getAuth(initializeApp(config)) : null;

export function signInWithGoogle() {
  if (!auth) return Promise.reject(new Error('Thiếu VITE_FIREBASE_* trong .env'));
  return signInWithPopup(auth, new GoogleAuthProvider());
}

export const signOutUser = () => signOut(auth);
