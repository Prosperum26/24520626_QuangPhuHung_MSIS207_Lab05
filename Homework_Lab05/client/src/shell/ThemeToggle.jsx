import { Sun } from 'lucide-react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';
import styles from './AppShell.module.css';

export function ThemeToggle() {
  const { theme } = useAppState();
  const dispatch = useAppDispatch();
  return (
    <button
      type="button"
      className={styles.iconButton}
      aria-pressed={theme === 'light'}
      aria-label="Giao diện sáng"
      onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
    >
      <Sun aria-hidden="true" size={20} />
    </button>
  );
}
