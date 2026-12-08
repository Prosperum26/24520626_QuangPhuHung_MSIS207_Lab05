import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import { AppProvider } from './context/AppProvider.jsx';
import { installModelContextShim } from './features/agent/modelContextShim.js';
import './index.css';

// HW2: trình duyệt chưa có WebMCP thì dùng shim, để tool đăng ký được và trang /copilot gọi thử được.
installModelContextShim();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AppProvider>
  </StrictMode>,
);
