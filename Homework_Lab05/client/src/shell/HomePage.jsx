import { Link } from 'react-router';
import { SEGMENTS } from './segments.js';
import styles from './AppShell.module.css';

export function HomePage() {
  return (
    <section className={styles.home} aria-labelledby="home-title">
      <h2 id="home-title" className={styles.homeTitle}>
        Hồ sơ bằng chứng cho án ban ngày 23/09/2026
      </h2>
      <p className={styles.lede}>
        Clip handcam 60fps của Himass và TanVuu, kèm telemetry độ giật và độ lệch đồng bộ,
        để cộng đồng tự kiểm chứng trước khi gửi kháng nghị.
      </p>
      <ul className={styles.lowerThirds}>
        {SEGMENTS.map((s) => (
          <li key={s.path}>
            <Link to={s.path} className={styles.lowerThird}>
              <span className={styles.hw}>{s.hw}</span>
              <span className={styles.lowerThirdLabel}>{s.label}</span>
              <span className={styles.lowerThirdBlurb}>{s.blurb}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
