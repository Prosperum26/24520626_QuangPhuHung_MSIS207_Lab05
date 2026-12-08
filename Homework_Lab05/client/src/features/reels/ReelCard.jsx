import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Signature } from 'lucide-react';
import { RecoilTelemetryHud } from './RecoilTelemetryHud.jsx';
import styles from './Reels.module.css';

const recordedFormat = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short',
  timeStyle: 'medium',
  timeZone: 'Asia/Ho_Chi_Minh',
});

/**
 * Một khung handcam trong feed dọc.
 * @param {{ reel: object, endorsed: boolean, onEndorse: (id: string) => void }} props
 */
export default function ReelCard({ reel, endorsed, onEndorse }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Tự phát khi thấy >= 75% khung, dừng khi ra khỏi màn hình để giải phóng bộ giải mã.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Trình duyệt chặn autoplay có tiếng: bắt lỗi rồi chuyển sang muted.
          videoRef.current?.play().catch(() => setMuted(true));
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.75 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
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

  const { telemetry } = reel;
  const ticker = `${reel.player}  /  ${reel.stage}  /  quay lúc ${recordedFormat.format(new Date(reel.recordedAt))}  /  ${telemetry.fps.toFixed(1)} fps  /  giật dọc ${telemetry.verticalRecoilDeg.toFixed(1)}°  /  lệch tiếng ${telemetry.syncOffsetMs} ms  /  `;

  return (
    <article ref={containerRef} className={styles.reel} aria-label={reel.title}>
      {/* Clip mẫu không có track âm thanh, không có lời nên không cần phụ đề. */}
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

      <RecoilTelemetryHud telemetry={telemetry} />

      <div className={styles.actions}>
        <button type="button" className={styles.action} aria-label="Phát video" aria-pressed={isPlaying} onClick={togglePlayback}>
          {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <button type="button" className={styles.action} aria-pressed={endorsed} onClick={() => onEndorse(reel._id)}>
          <Signature aria-hidden="true" />
          <span className={styles.srOnly}>Ký kháng nghị</span>
          <span className={styles.count}>{reel.endorsements}</span>
        </button>
      </div>

      <footer className={styles.lowerThird}>
        <p className={styles.player}>{reel.player}</p>
        <h3 className={styles.title}>{reel.title}</h3>
        {/* Marquee CSS thuần (không react-ticker): 2 bản nối nhau, trượt -50% bằng translate3d. */}
        <div className={styles.ticker} data-ticker>
          <div className={styles.tickerTrack}>
            <span>{ticker}</span>
            <span aria-hidden="true">{ticker}</span>
          </div>
        </div>
      </footer>
    </article>
  );
}
