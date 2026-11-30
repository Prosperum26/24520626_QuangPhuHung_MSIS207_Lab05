import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App.jsx';
import { installModelContextShim } from './ex3-webmcp/modelContextShim.js';
import './index.css';

// Ex 3: chưa trình duyệt nào có navigator.modelContext; cài shim (chỉ khi thiếu) trước khi render.
installModelContextShim();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
