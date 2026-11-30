import { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play } from 'lucide-react';
import styles from './Reels.module.css';

/**
 * @param {{ reel: { _id: string, title: string, tag: string, videoUrl: string, fps: number, verticalRecoilDeg: number, endorsements: number },
 *           onEndorse: (id: string) => void }} props
 */
export default function ReelCard({ reel, onEndorse }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Slide 10 + 24: tự phát khi thấy ≥ 75% card, tạm dừng khi ra khỏi khung để giải phóng bộ giải mã.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Trình duyệt chặn autoplay có tiếng: bắt lỗi, chuyển sang muted (không để unhandled rejection).
          videoRef.current?.play().catch(() => setMuted(true));
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect(); // teardown tường minh
  }, []);

  // Sau khi chuyển sang muted thì thử phát lại (lúc này autoplay được phép).
  useEffect(() => {
    if (muted) videoRef.current?.play().catch(() => {});
  }, [muted]);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setMuted(true));
    else video.pause();
  }

  const telemetry = `${reel.fps.toFixed(1)} fps   |   giật dọc ${reel.verticalRecoilDeg.toFixed(1)}°   |   ${reel.title}   |   `;

  return (
    <article ref={containerRef} className={styles.reel} aria-label={reel.title}>
      {/* Video mẫu không có track âm thanh (ffmpeg -an), không có lời nên không cần phụ đề. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <video
        ref={videoRef}
        className={styles.video}
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <div className={styles.actions}>
        <button type="button" className={styles.action} aria-label="Phát video" aria-pressed={isPlaying} onClick={togglePlayback}>
          {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <button type="button" className={styles.action} onClick={() => onEndorse(reel._id)}>
          <Heart aria-hidden="true" />
          <span className={styles.srOnly}>Ủng hộ</span>
          <span className={styles.count}>{reel.endorsements}</span>
        </button>
      </div>

      <div className={styles.info}>
        <p className={styles.tag}>{reel.tag}</p>
        <h3 className={styles.title}>{reel.title}</h3>
        {/* Ticker CSS thuần thay react-ticker: 2 bản nội dung nối nhau, trượt -50% bằng translate3d. */}
        <div className={styles.ticker}>
          <div className={styles.tickerTrack}>
            <span>{telemetry}</span>
            <span aria-hidden="true">{telemetry}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
