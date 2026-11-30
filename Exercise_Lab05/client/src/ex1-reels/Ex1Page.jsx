import { useEffect, useState } from 'react';
import ReelCard from './ReelCard.jsx';
import { endorseReel, fetchReels } from './reelsApi.js';
import styles from './Reels.module.css';

export default function Ex1Page() {
  const [reels, setReels] = useState([]); // mảng thì khởi tạo [] (sửa useState("") của legacy)
  const [error, setError] = useState(null);

  // Effect hợp lệ duy nhất: đồng bộ với server. AbortController huỷ request khi rời trang.
  useEffect(() => {
    const controller = new AbortController();
    fetchReels(controller.signal)
      .then(setReels)
      .catch(() => {
        if (!controller.signal.aborted) setError('Không tải được danh sách reel. Kiểm tra server ở cổng 3001 rồi tải lại trang.');
      });
    return () => controller.abort();
  }, []);

  async function handleEndorse(id) {
    try {
      const updated = await endorseReel(id);
      // Lấy số từ server (đã $inc atomic), không tự cộng ở client.
      setReels((prev) => prev.map((r) => (r._id === id ? updated : r)));
      setError(null);
    } catch {
      setError('Chưa ghi nhận lượt ủng hộ. Thử lại sau.');
    }
  }

  return (
    <section aria-labelledby="ex1-heading">
      <h2 id="ex1-heading" className={styles.srOnly}>Reels handcam 60fps</h2>
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <div className={styles.feed}>
        {reels.map((reel) => (
          <ReelCard key={reel._id} reel={reel} onEndorse={handleEndorse} />
        ))}
      </div>
    </section>
  );
}
