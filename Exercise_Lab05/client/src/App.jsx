import { NavLink, Route, Routes } from 'react-router';

// Mỗi sprint một folder trong src/: sprint1-split-context, sprint2-reels, sprint3-realtime-agentic.
// Route thật của từng sprint thêm vào đây khi làm task tương ứng.
const SPRINTS = [
  { path: '/sprint-1', label: 'Sprint 1: Split Context và Derived Pagination' },
  { path: '/sprint-2', label: 'Sprint 2: 60fps Reels và $inc' },
  { path: '/sprint-3', label: 'Sprint 3: Real-time và WebMCP' },
];

export default function App() {
  return (
    <>
      <header>
        <h1>Lab 05 Exercise</h1>
        <nav aria-label="Sprint">
          <ul>
            {SPRINTS.map((s) => (
              <li key={s.path}><NavLink to={s.path}>{s.label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <Routes>
          <Route index element={<p>Chọn một sprint.</p>} />
          {SPRINTS.map((s) => (
            <Route key={s.path} path={s.path} element={<p>{s.label}: chưa làm.</p>} />
          ))}
        </Routes>
      </main>
    </>
  );
}
