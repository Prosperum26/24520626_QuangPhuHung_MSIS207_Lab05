import { Moon, Sun } from 'lucide-react';
import { useAppDispatch } from './AppProvider.jsx';
import styles from './ThemeToggle.module.css';

// Chỉ đọc dispatch (không đổi giữa các lần render), nên không render lại khi state đổi.
// Nhãn đúng theme do CSS chọn dựa vào <html data-theme>: span bị display:none
// không tính vào tên mà screen reader đọc.
export default function ThemeToggle() {
  const dispatch = useAppDispatch();
  return (
    <button type="button" className={styles.toggle} onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      <span className={styles.toLight}>
        <Sun aria-hidden="true" size={18} />
        Chuyển sang nền sáng
      </span>
      <span className={styles.toDark}>
        <Moon aria-hidden="true" size={18} />
        Chuyển sang nền tối
      </span>
    </button>
  );
}
