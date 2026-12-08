import { NavLink } from 'react-router';
import { AuthButton } from './AuthButton.jsx';
import { SEGMENTS } from './segments.js';
import { ThemeToggle } from './ThemeToggle.jsx';
import styles from './AppShell.module.css';

// Khung chung cho 3 homework, dựng theo kiểu scorebug của buổi phát sóng esports.
export function AppShell({ children }) {
  return (
    <>
      <a className={styles.skip} href="#main">Bỏ qua tới nội dung</a>
      <header className={styles.scorebug}>
        <h1 className={styles.tag}>#JusticeForHimassTanVuu</h1>
        <nav aria-label="Homework" className={styles.segments}>
          {SEGMENTS.map((s) => (
            <NavLink key={s.path} to={s.path} className={styles.segment}>
              <span className={styles.hw}>{s.hw}</span>
              {s.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.controls}>
          <ThemeToggle />
          <AuthButton />
        </div>
      </header>
      <main id="main" className={styles.main}>{children}</main>
    </>
  );
}
