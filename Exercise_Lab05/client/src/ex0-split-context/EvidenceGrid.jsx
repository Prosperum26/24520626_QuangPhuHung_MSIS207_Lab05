import { useMemo } from 'react';
import { useAppDispatch, useAppState } from './AppProvider.jsx';
import EvidenceCard from './EvidenceCard.jsx';
import styles from './EvidenceGrid.module.css';

// Zero-effect: filter và slice là state dẫn xuất, tính ngay trong render (useMemo),
// không lưu mảng đã cắt vào useState qua một effect thứ cấp.
export default function EvidenceGrid() {
  const { evidenceList, filterTag, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  const filtered = useMemo(
    () => evidenceList.filter((clip) => !filterTag || clip.tag === filterTag),
    [evidenceList, filterTag],
  );
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filtered, currentPage, pageSize],
  );
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;

  const goTo = (page) => dispatch({ type: 'SET_PAGE', payload: page });

  return (
    <section className={styles.container} aria-label="Danh sách clip">
      {paginated.length === 0 ? (
        <p className={styles.empty}>Chưa có clip nào cho bộ lọc này. Chọn &quot;Tất cả&quot; để xem lại toàn bộ.</p>
      ) : (
        <div className={styles.grid}>
          {paginated.map((clip) => (
            <EvidenceCard key={clip._id} clip={clip} />
          ))}
        </div>
      )}

      <nav className={styles.pager} aria-label="Phân trang">
        <button type="button" onClick={() => goTo(currentPage - 1)} disabled={currentPage <= 1}>
          Trang trước
        </button>
        <p aria-live="polite">Trang {currentPage} / {totalPages}</p>
        <button type="button" onClick={() => goTo(currentPage + 1)} disabled={currentPage >= totalPages}>
          Trang sau
        </button>
      </nav>
    </section>
  );
}
