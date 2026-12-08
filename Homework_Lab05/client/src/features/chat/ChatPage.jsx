import { PanelLeft, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAppDispatch, useAppState } from '../../context/AppProvider.jsx';
import { auth, getIdToken, signInWithGoogle } from '../../lib/firebase.js';
import { useAuthUser } from '../../lib/useAuthUser.js';
import { fetchMessages, postMessage } from './chatApi.js';
import { ROOMS } from './rooms.js';
import { useRealtimeRoom } from './useRealtimeRoom.js';
import styles from './ChatWorkspace.module.css';

const STATUS_TEXT = {
  connected: 'Realtime: đã kết nối',
  connecting: 'Realtime: đang kết nối',
  disabled: 'Chưa cấu hình Pusher: tin mới chỉ hiện khi tải lại trang',
};

const ERROR_TEXT = {
  400: 'Tin nhắn trống hoặc dài quá 500 ký tự.',
  401: 'Phiên đăng nhập đã hết hạn. Đăng nhập lại rồi gửi.',
  429: 'Gửi quá nhanh: tối đa 10 tin mỗi phút. Đợi một chút rồi gửi lại.',
};

const timeFormat = new Intl.DateTimeFormat('vi-VN', { timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });

// Homework 3: chat realtime 2 phòng. Lịch sử tải bằng REST, tin mới về qua Pusher (Change Stream ở server).
export default function ChatPage() {
  const { activeRoom, messages } = useAppState();
  const dispatch = useAppDispatch();
  const user = useAuthUser();
  const status = useRealtimeRoom(activeRoom);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const logRef = useRef(null);

  const room = ROOMS.find((r) => r.id === activeRoom) ?? ROOMS[0];

  // Đồng bộ lịch sử phòng với server; đổi phòng thì huỷ request cũ.
  useEffect(() => {
    const controller = new AbortController();
    fetchMessages(activeRoom, controller.signal)
      .then((list) => {
        setLoadError(null);
        dispatch({ type: 'SET_MESSAGES', payload: list });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoadError('Không tải được lịch sử phòng. Kiểm tra API rồi tải lại trang.');
      });
    return () => controller.abort();
  }, [activeRoom, dispatch]);

  // Cuộn xuống tin mới nhất (đồng bộ DOM, không đổi state).
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  function selectRoom(id) {
    dispatch({ type: 'SET_ROOM', payload: id });
    setDrawerOpen(false);
    setError(null);
  }

  async function send(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !user) return;
    setSending(true);
    setError(null);
    try {
      const saved = await postMessage(activeRoom, text, await getIdToken());
      // Pusher cũng sẽ đẩy tin này về; reducer bỏ bản trùng theo _id.
      dispatch({ type: 'APPEND_MESSAGE', payload: saved });
      setDraft('');
    } catch (err) {
      setError(ERROR_TEXT[err.status] ?? 'Chưa gửi được tin. Thử lại sau.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={styles.workspace}>
      <div className={styles.layout}>
        <nav
          id="chat-drawer"
          aria-label="Phòng chat"
          className={styles.drawer}
          data-open={drawerOpen}
        >
          <ul className={styles.rooms}>
            {ROOMS.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  className={styles.room}
                  aria-current={r.id === activeRoom}
                  onClick={() => selectRoom(r.id)}
                >
                  <span className={styles.roomName}>{r.name}</span>
                  <span className={styles.roomTopic}>{r.topic}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <section className={styles.conversation} aria-labelledby="room-title">
          <header className={styles.roomBar}>
            <button
              type="button"
              className={styles.drawerToggle}
              aria-expanded={drawerOpen}
              aria-controls="chat-drawer"
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <PanelLeft aria-hidden="true" size={20} />
              Danh sách phòng
            </button>
            <h2 id="room-title" className={styles.roomTitle}>{room.name}</h2>
            <p className={styles.status} data-status={status}>
              {STATUS_TEXT[status] ?? `Realtime: ${status}`}
            </p>
          </header>

          {loadError && <p role="alert" className={styles.error}>{loadError}</p>}

          {/* role="log" đặt trên div bọc ngoài: ARIA không cho role này trên <ol> (Lighthouse aria-allowed-role). */}
          <div ref={logRef} role="log" aria-live="polite" aria-label={`Tin nhắn trong phòng ${room.name}`} className={styles.log}>
            <ol className={styles.logList}>
              {messages.length === 0 && !loadError && (
                <li className={styles.empty}>Phòng chưa có tin nào. Mở đầu cuộc trao đổi bằng một bằng chứng cụ thể.</li>
              )}
              {messages.map((msg) => (
                <li key={msg._id} className={styles.bubble}>
                  <span className={styles.meta}>
                    <span className={styles.sender}>{msg.senderName}</span>
                    <time dateTime={msg.createdAt}>{timeFormat.format(new Date(msg.createdAt))}</time>
                  </span>
                  {/* Text hiển thị dạng chuỗi, React tự escape: tin chat không thể chèn HTML. */}
                  <p className={styles.text}>{msg.text}</p>
                </li>
              ))}
            </ol>
          </div>

          <form className={styles.composer} onSubmit={send}>
            <label htmlFor="chat-input" className={styles.srOnly}>Tin nhắn</label>
            <textarea
              id="chat-input"
              rows={2}
              maxLength={500}
              value={draft}
              disabled={!user}
              placeholder={user ? `Gửi vào ${room.name}` : 'Đăng nhập để gửi tin'}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) send(e);
              }}
            />
            {user ? (
              <button type="submit" className={styles.send} disabled={sending || !draft.trim()}>
                <Send aria-hidden="true" size={18} />
                Gửi
              </button>
            ) : (
              <button type="button" className={styles.send} disabled={!auth} onClick={() => signInWithGoogle().catch(() => {})}>
                Đăng nhập Google để gửi tin
              </button>
            )}
          </form>
          {error && <p role="alert" className={styles.error}>{error}</p>}
        </section>
      </div>
    </div>
  );
}
