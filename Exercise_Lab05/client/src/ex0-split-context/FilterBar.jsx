import { useAppDispatch, useAppState } from './AppProvider.jsx';
import styles from './FilterBar.module.css';

const OPTIONS = [
  { label: 'Tất cả', value: null },
  { label: 'Himass', value: 'Himass' },
  { label: 'TanVuu', value: 'TanVuu' },
];

export default function FilterBar() {
  const { filterTag } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <div className={styles.bar} role="group" aria-label="Lọc theo người chơi">
      {OPTIONS.map((opt) => (
        <button
          key={opt.label}
          type="button"
          className={styles.option}
          aria-pressed={filterTag === opt.value}
          onClick={() => dispatch({ type: 'SET_FILTER', payload: opt.value })}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
