import { NavLink, Route, Routes } from 'react-router';
import { AppProvider } from './ex0-split-context/AppProvider.jsx';
import Ex0Page from './ex0-split-context/Ex0Page.jsx';
import Ex1Page from './ex1-reels/Ex1Page.jsx';
import Ex2Page from './ex2-realtime/Ex2Page.jsx';
import Ex3Page from './ex3-webmcp/Ex3Page.jsx';

// Mỗi exercise một folder trong src/: ex0-split-context, ex1-reels, ex2-realtime, ex3-webmcp.
// Bảng exercise → folder → sprint ở Exercise_Lab05/README.md.
// AppProvider (Ex 0) bọc toàn app để Ex 2 dùng lại useAppDispatch.
const EXERCISES = [
  { path: '/ex0', label: 'Exercise 0', element: <Ex0Page /> },
  { path: '/ex1', label: 'Exercise 1', element: <Ex1Page /> },
  { path: '/ex2', label: 'Exercise 2', element: <Ex2Page /> },
  { path: '/ex3', label: 'Exercise 3', element: <Ex3Page /> },
];

export default function App() {
  return (
    <AppProvider>
      <header className="app-header">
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
          <Route index element={<Ex0Page />} />
          {EXERCISES.map((e) => (
            <Route key={e.path} path={e.path} element={e.element} />
          ))}
        </Routes>
      </main>
    </AppProvider>
  );
}
