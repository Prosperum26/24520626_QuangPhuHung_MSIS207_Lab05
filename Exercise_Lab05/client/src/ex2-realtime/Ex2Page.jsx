import { LogIn, LogOut, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppState } from '../ex0-split-context/AppProvider.jsx';
import { fetchMessages, postMessage } from './chatApi.js';
import { signInWithGoogle, signOutUser } from './firebase.js';
import styles from './Ex2Page.module.css';
import { useAuthUser } from './useAuthUser.js';
import { useRealtimeRoom } from './useRealtimeRoom.js';

// Ex 2: chat realtime hai phòng của case study.
// Phòng và tin nhắn nằm trong reducer chung (Ex 0); socket nằm trong useRealtimeRoom.
const ROOMS = [
  { id: 'community-appeal', name: 'Community Appeal Hub', note: 'Kháng cáo, tranh luận bằng chứng' },
  { id: 'hen-ho', name: 'Hẹn Hò Nhưng Không Yêu', note: 'Phòng tán gẫu sau trận' },
];

const STATUS_LABEL = {
  connecting: 'Đang kết nối',
  connected: 'Đã kết nối',
  unavailable: 'Mất kết nối, đang thử lại',
  failed: 'Không kết nối được',
  disconnected: 'Đã ngắt',
  disabled: 'Thiếu VITE_PUSHER_KEY trong .env',
};

const timeOf = (iso) => new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

export default function Ex2Page() {
  const { activeRoom, messages } = useAppState();
  const dispatch = useAppDispatch();
  const user = useAuthUser();
  const status = useRealtimeRoom(activeRoom);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const logRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(activeRoom, controller.signal)
      .then((list) => dispatch({ type: 'SET_MESSAGES', payload: list }))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(`Không tải được lịch sử: ${err.message}`);
      });
    return () => controller.abort();
  }, [activeRoom, dispatch]);

  // Giữ tin mới nhất trong tầm nhìn.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages.length]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !user) return;
    setSending(true);
    setError(null);
    try {
      const saved = await postMessage(activeRoom, text, await user.getIdToken());
      // Pusher cũng sẽ đẩy về tin này; reducer bỏ qua bản trùng _id.
      dispatch({ type: 'APPEND_MESSAGE', payload: saved });
      setDraft('');
    } catch (err) {
      setError(`Không gửi được: ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  function handleSignIn() {
    setError(null);
    signInWithGoogle().catch((err) => {
      if (err.code !== 'auth/popup-closed-by-user') setError(`Đăng nhập thất bại: ${err.message}`);
    });
  }

  const room = ROOMS.find((r) => r.id === activeRoom);

  return (
    <div className={styles.page}>
      <aside className={styles.side}>
        <p className={styles.kicker}>Exercise 2 · Sprint 3</p>
        <h2 className={styles.title}>Phòng chat realtime</h2>

        <nav aria-label="Phòng chat">
          <ul className={styles.rooms}>
            {ROOMS.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className={styles.room}
                  aria-pressed={r.id === activeRoom}
                  onClick={() => dispatch({ type: 'SET_ROOM', payload: r.id })}
                >
                  <span className={styles.roomName}>{r.name}</span>
                  <span className={styles.roomNote}>{r.note}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.account}>
          {user === undefined && <p className={styles.muted}>Đang kiểm tra đăng nhập…</p>}
          {user === null && (
            <button type="button" className={styles.primary} onClick={handleSignIn}>
              <LogIn size={18} aria-hidden="true" /> Đăng nhập Google
            </button>
          )}
          {user && (
            <>
              <p className={styles.who}>
                Đang chat với tên <strong>{user.displayName ?? user.email ?? 'Ẩn danh'}</strong>
              </p>
              <button type="button" className={styles.ghost} onClick={() => signOutUser()}>
                <LogOut size={16} aria-hidden="true" /> Đăng xuất
              </button>
            </>
          )}
        </div>
      </aside>

      <section className={styles.chat} aria-labelledby="ex2-room-title">
        <header className={styles.chatHead}>
          <h3 id="ex2-room-title" className={styles.chatTitle}>{room.name}</h3>
          <p className={styles.status} data-status={status}>
            <span className={styles.dot} aria-hidden="true" />
            {STATUS_LABEL[status] ?? status}
          </p>
        </header>

        <ol ref={logRef} className={styles.log} role="log" aria-live="polite" aria-label={`Tin nhắn ${room.name}`}>
          {messages.length === 0 && <li className={styles.empty}>Chưa có tin nào trong phòng này.</li>}
          {messages.map((m) => (
            <li key={m._id} className={styles.msg} data-own={user?.uid === m.senderUid || undefined}>
              <p className={styles.meta}>
                <span className={styles.sender}>{m.senderName}</span>
                <time dateTime={m.createdAt}>{timeOf(m.createdAt)}</time>
              </p>
              <p className={styles.text}>{m.text}</p>
            </li>
          ))}
        </ol>

        {error && <p role="alert" className={styles.error}>{error}</p>}

        <form className={styles.composer} onSubmit={handleSubmit}>
          <label htmlFor="ex2-draft" className={styles.srOnly}>Tin nhắn</label>
          <input
            id="ex2-draft"
            className={styles.input}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={500}
            autoComplete="off"
            placeholder={user ? `Nhắn vào ${room.name}` : 'Đăng nhập để gửi tin'}
            disabled={!user}
          />
          <button type="submit" className={styles.primary} disabled={!user || sending || !draft.trim()}>
            <Send size={18} aria-hidden="true" /> Gửi
          </button>
        </form>
      </section>
    </div>
  );
}
