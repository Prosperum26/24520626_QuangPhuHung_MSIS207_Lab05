import styles from './Reels.module.css';

/**
 * Ngưỡng badge theo slide 30: NOMINAL = 60fps ±1% (>= 59.4), MARGINAL >= 55, dưới 55 là DESYNC.
 * @param {number} fps
 * @returns {'NOMINAL' | 'MARGINAL' | 'DESYNC'}
 */
export function badgeFor(fps) {
  if (fps >= 59.4) return 'NOMINAL';
  if (fps >= 55) return 'MARGINAL';
  return 'DESYNC';
}

/**
 * Overlay telemetry trên khung handcam, kiểu bảng số liệu của buổi phát sóng.
 * Badge có chữ, không chỉ dựa vào màu (WCAG 1.4.1).
 * @param {{ telemetry: { fps: number, verticalRecoilDeg: number, syncOffsetMs: number } }} props
 */
export function RecoilTelemetryHud({ telemetry }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  const badge = badgeFor(fps);
  return (
    <div role="group" aria-label="Telemetry" className={styles.hud}>
      <span className={styles.badge} data-state={badge}>{badge}</span>
      <dl className={styles.readout}>
        <div>
          <dt>fps</dt>
          <dd>{fps.toFixed(1)}</dd>
        </div>
        <div>
          <dt>Giật dọc</dt>
          <dd>{verticalRecoilDeg.toFixed(1)}°</dd>
        </div>
        <div>
          <dt>Lệch tiếng</dt>
          <dd>{syncOffsetMs} ms</dd>
        </div>
      </dl>
    </div>
  );
}
