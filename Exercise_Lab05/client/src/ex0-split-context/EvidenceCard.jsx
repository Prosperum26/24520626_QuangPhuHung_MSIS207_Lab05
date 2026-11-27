import styles from './EvidenceGrid.module.css';

// Ngưỡng theo slide 30: ≥ 59.4 ổn định, 55–59.3 dao động, < 55 lệch đồng bộ.
function fpsStatus(fps) {
  if (fps >= 59.4) return { key: 'ok', label: 'Ổn định' };
  if (fps >= 55) return { key: 'warn', label: 'Dao động' };
  return { key: 'bad', label: 'Lệch đồng bộ' };
}

/** @param {{ clip: import('./appReducer.js').Clip }} props */
export default function EvidenceCard({ clip }) {
  const status = fpsStatus(clip.fps);
  const droppedPct = Math.max(0, (1 - clip.fps / 60) * 100);

  return (
    <article className={styles.card} data-status={status.key}>
      <p className={styles.meta}>
        <span>{clip.tag}</span>
        <span className={styles.status}>{status.label}</span>
      </p>
      <h3 className={styles.title}>{clip.title}</h3>

      {/* Dải 60 vạch = 1 giây khung hình; phần rỗng ở cuối là khung bị rớt. Chỉ để nhìn, số liệu nằm ở <dl>. */}
      <div className={styles.strip} aria-hidden="true">
        <div className={styles.stripFill} style={{ '--dropped': `${droppedPct}%` }} />
      </div>

      <dl className={styles.stats}>
        <div>
          <dt>Khung hình</dt>
          <dd>{clip.fps.toFixed(1)} fps</dd>
        </div>
        <div>
          <dt>Độ giật dọc</dt>
          <dd className={styles.recoil}>
            <span className={styles.needle} style={{ '--recoil': `${clip.verticalRecoilDeg}deg` }} aria-hidden="true" />
            {clip.verticalRecoilDeg.toFixed(1)}°
          </dd>
        </div>
      </dl>
    </article>
  );
}
