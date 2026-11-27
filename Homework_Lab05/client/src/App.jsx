import { NavLink, Route, Routes } from 'react-router';
import ReelsPage from './features/reels/ReelsPage.jsx';
import CopilotPage from './features/agent/CopilotPage.jsx';
import ChatPage from './features/chat/ChatPage.jsx';

// Một app chung cho 3 homework. Mỗi homework là một folder trong src/features/:
//   reels/ = Homework 1, agent/ = Homework 2, chat/ = Homework 3. Xem README.md.
const PAGES = [
  { path: '/reels', label: 'Telemetry Reels (HW1)', element: <ReelsPage /> },
  { path: '/copilot', label: 'Agent Copilot (HW2)', element: <CopilotPage /> },
  { path: '/chat', label: 'Multi-Room Chat (HW3)', element: <ChatPage /> },
];

export default function App() {
  return (
    <>
      <header>
        <h1>#JusticeForHimassTanVuu</h1>
        <nav aria-label="Chính">
          <ul>
            {PAGES.map((p) => (
              <li key={p.path}><NavLink to={p.path}>{p.label}</NavLink></li>
            ))}
          </ul>
        </nav>
      </header>
      <main>
        <Routes>
          <Route index element={<p>Kho bằng chứng kỹ thuật cho Himass và TanVuu.</p>} />
          {PAGES.map((p) => (
            <Route key={p.path} path={p.path} element={p.element} />
          ))}
        </Routes>
      </main>
    </>
  );
}
