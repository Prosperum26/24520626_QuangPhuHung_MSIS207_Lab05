import { useState } from 'react';
import { auth, signInWithGoogle, signOutUser } from '../lib/firebase.js';
import { useAuthUser } from '../lib/useAuthUser.js';
import styles from './AppShell.module.css';

export function AuthButton() {
  const user = useAuthUser();
  const [error, setError] = useState(null);

  if (user === undefined) return null; // đang kiểm phiên đăng nhập

  if (user) {
    return (
      <div className={styles.user}>
        <span className={styles.userName}>{user.displayName ?? user.email}</span>
        <button type="button" className={styles.textButton} onClick={() => signOutUser()}>
          Đăng xuất
        </button>
      </div>
    );
  }

  const signIn = () => {
    setError(null);
    signInWithGoogle().catch((err) => setError(err.message));
  };

  return (
    <>
      <button
        type="button"
        className={styles.textButton}
        onClick={signIn}
        disabled={!auth}
        aria-describedby={auth ? undefined : 'auth-hint'}
      >
        Đăng nhập Google
      </button>
      {!auth && <span id="auth-hint" hidden>Chưa cấu hình Firebase trong .env</span>}
      {error && <span role="alert" className={styles.error}>{error}</span>}
    </>
  );
}
