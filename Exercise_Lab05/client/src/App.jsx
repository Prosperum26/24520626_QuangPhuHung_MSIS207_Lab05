import { NavLink, Route, Routes } from 'react-router';

// Mỗi exercise một folder trong src/: ex0-split-context, ex1-reels, ex2-realtime, ex3-webmcp.
// Bảng exercise → folder → sprint ở Exercise_Lab05/README.md. Route thật thêm vào khi làm task.
const EXERCISES = [
  { path: '/ex0', label: 'Exercise 0: Split Context và Derived Pagination' },
  { path: '/ex1', label: 'Exercise 1: 60fps Reels và $inc' },
  { path: '/ex2', label: 'Exercise 2: WebSocket không leak và Change Streams' },
  { path: '/ex3', label: 'Exercise 3: WebMCP và consent' },
];

export default function App() {
  return (
    <>
      <header>
        <h1>Lab 05 Exercise</h1>
        <nav aria-label="Exercise">
          <ul>
            {EXERCISES.map((e) => (
              <li key={e.path}><NavLink to={e.path}>{e.label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <Routes>
          <Route index element={<p>Chọn một exercise.</p>} />
          {EXERCISES.map((e) => (
            <Route key={e.path} path={e.path} element={<p>{e.label}: chưa làm.</p>} />
          ))}
        </Routes>
      </main>
    </>
  );
}
