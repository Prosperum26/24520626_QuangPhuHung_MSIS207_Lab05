import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { auth } from './firebase.js';

/**
 * Ex 2.1: người dùng Firebase hiện tại.
 * undefined = đang kiểm phiên đăng nhập, null = chưa đăng nhập (hoặc thiếu cấu hình Firebase).
 * onAuthStateChanged trả về hàm huỷ, dùng luôn làm cleanup.
 */
export function useAuthUser() {
  const [user, setUser] = useState(auth ? undefined : null);
  useEffect(() => (auth ? onAuthStateChanged(auth, setUser) : undefined), []);
  return user;
}
