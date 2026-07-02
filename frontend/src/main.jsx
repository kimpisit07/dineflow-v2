import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';
import ThemeSwitcher from './components/common/ThemeSwitcher.jsx';
import { applyTheme, applyDocumentTitle, getActiveThemeKey } from './config/brand.js';
import './index.css';

// ใช้ธีมสีแบรนด์ + ตั้งชื่อแท็บ ก่อน render (กันจอกระพริบ)
applyTheme(getActiveThemeKey());
applyDocumentTitle();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
          {/* ปุ่มสลับธีมสด (เปิด/ปิดที่ brand.js) */}
          <ThemeSwitcher />
          {/* Toast แจ้งเตือนมุมขวาบน */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: '"Noto Sans Thai", sans-serif', fontSize: '14px' },
              success: { iconTheme: { primary: '#ea580c', secondary: '#fff' } },
            }}
          />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
