import EvidenceGrid from './EvidenceGrid.jsx';
import FilterBar from './FilterBar.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import styles from './Ex0Page.module.css';

// Trang này KHÔNG đọc context: nó chỉ ghép component. Nhờ vậy khi state đổi (sang trang, lọc),
// chỉ FilterBar và EvidenceGrid render lại; ThemeToggle đứng yên (kiểm bằng React DevTools Profiler).
export default function Ex0Page() {
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <h2 className={styles.title}>Kho bằng chứng handcam</h2>
        <ThemeToggle />
      </header>

      <p className={styles.intro}>
        20 đoạn quay tay của Himass và TanVuu, ghi ở 60 khung hình mỗi giây kèm độ giật dọc của súng,
        để đối chiếu với lệnh cấm ngày 23/09/2026.
      </p>

      <div className={styles.controls}>
        <FilterBar />
        <p className={styles.key}>Mỗi vạch là một khung hình trong một giây. Vạch rỗng ở cuối dải là khung bị rớt.</p>
      </div>

      <EvidenceGrid />
    </div>
  );
}
