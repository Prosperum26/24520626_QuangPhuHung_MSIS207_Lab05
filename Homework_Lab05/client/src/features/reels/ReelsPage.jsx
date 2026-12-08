import { useEffect, useState } from 'react';
import { useAppDispatch, useAppState } from '../../context/AppProvider.jsx';
import { getIdToken } from '../../lib/firebase.js';
import { useAuthUser } from '../../lib/useAuthUser.js';
import ReelCard from './ReelCard.jsx';
import { endorseReel, fetchReels } from './reelsApi.js';
import styles from './Reels.module.css';

const PLAYERS = ['Himass', 'TanVuu'];
const STAGES = ['Qualifier', 'Group Stage', 'Grand Final'];

function FilterGroup({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className={styles.filterGroup}>
      <span className={styles.filterLabel} aria-hidden="true">{label}</span>
      {[null, ...options].map((option) => (
        <button
          key={option ?? 'all'}
          type="button"
          className={styles.chip}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option ?? 'Tất cả'}
        </button>
      ))}
    </div>
  );
}

// Homework 1: feed handcam dọc, lọc theo người chơi và giai đoạn, ký kháng nghị idempotent.
export default function ReelsPage() {
  const { reelFilter } = useAppState();
  const dispatch = useAppDispatch();
  const user = useAuthUser();
  const [reels, setReels] = useState([]);
  const [error, setError] = useState(null);
  const [endorsedIds, setEndorsedIds] = useState(() => new Set());
  const [notice, setNotice] = useState('');

  // Effect duy nhất: đồng bộ với server. AbortController huỷ request khi rời trang.
  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal)
      .then(setReels)
      .catch(() => {
        if (!controller.signal.aborted) setError('Không tải được danh sách clip. Kiểm tra API rồi tải lại trang.');
      });
    return () => controller.abort();
  }, []);

  // Derived: tính lại từ reels + reelFilter mỗi lần render, không useEffect, không state thứ hai.
  const visible = reels.filter(
    (r) => (!reelFilter.player || r.player === reelFilter.player) && (!reelFilter.stage || r.stage === reelFilter.stage),
  );

  const markEndorsed = (id) => setEndorsedIds((prev) => new Set(prev).add(id));

  async function handleEndorse(id) {
    if (!user) {
      setNotice('Đăng nhập Google để ký kháng nghị.');
      return;
    }
    try {
      const { endorsements } = await endorseReel(id, await getIdToken());
      // Lấy số từ server ($inc atomic), không tự cộng ở client.
      setReels((prev) => prev.map((r) => (r._id === id ? { ...r, endorsements } : r)));
      markEndorsed(id);
      setNotice('Đã ghi nhận chữ ký của bạn.');
    } catch (err) {
      if (err.status === 409) {
        markEndorsed(id);
        setNotice('Bạn đã ký clip này rồi, mỗi tài khoản chỉ ký một lần.');
      } else {
        setNotice('Chưa ghi nhận được chữ ký. Thử lại sau.');
      }
    }
  }

  return (
    <section className={styles.page} aria-labelledby="reels-title">
      <aside className={styles.rail}>
        <h2 id="reels-title" className={styles.railTitle}>Telemetry Reels</h2>
        <p className={styles.railNote}>
          Mỗi clip kèm số liệu khung hình, độ giật dọc và độ lệch tiếng. Xem kỹ rồi ký kháng nghị nếu bạn thấy án ban không đúng.
        </p>
        <FilterGroup
          label="Người chơi"
          options={PLAYERS}
          value={reelFilter.player}
          onChange={(player) => dispatch({ type: 'SET_REEL_FILTER', payload: { player } })}
        />
        <FilterGroup
          label="Giai đoạn"
          options={STAGES}
          value={reelFilter.stage}
          onChange={(stage) => dispatch({ type: 'SET_REEL_FILTER', payload: { stage } })}
        />
        <p className={styles.total}>{visible.length} / {reels.length} clip</p>
        <p role="status" className={styles.notice}>{notice}</p>
      </aside>

      <div className={styles.feed}>
        {error && <p role="alert" className={styles.empty}>{error}</p>}
        {!error && reels.length > 0 && visible.length === 0 && (
          <p className={styles.empty}>Không có clip nào khớp bộ lọc. Chọn “Tất cả” ở một nhóm để xem thêm.</p>
        )}
        {visible.map((reel) => (
          <ReelCard key={reel._id} reel={reel} endorsed={endorsedIds.has(reel._id)} onEndorse={handleEndorse} />
        ))}
      </div>
    </section>
  );
}
