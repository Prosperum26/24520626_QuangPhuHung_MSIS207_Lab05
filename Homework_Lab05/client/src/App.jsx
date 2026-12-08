import { Route, Routes } from 'react-router';
import ReelsPage from './features/reels/ReelsPage.jsx';
import CopilotPage from './features/agent/CopilotPage.jsx';
import ChatPage from './features/chat/ChatPage.jsx';
import ConsentDialog from './features/agent/ConsentDialog.jsx';
import { AppShell } from './shell/AppShell.jsx';
import { HomePage } from './shell/HomePage.jsx';

// Một app chung cho 3 homework. Mỗi homework là một folder trong src/features/:
//   reels/ = Homework 1, agent/ = Homework 2, chat/ = Homework 3. Xem README.md.
export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route index element={<HomePage />} />
        <Route path="/reels" element={<ReelsPage />} />
        <Route path="/copilot" element={<CopilotPage />} />
        <Route path="/chat" element={<ChatPage />} />
      </Routes>
      {/* HW2: cổng xác nhận dùng chung cho mọi tool WebMCP có ghi dữ liệu. */}
      <ConsentDialog />
    </AppShell>
  );
}
