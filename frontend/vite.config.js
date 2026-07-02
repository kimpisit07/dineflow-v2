import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // ระหว่าง dev ให้ proxy เรียก /api ไปที่ backend อัตโนมัติ
    // จะได้ไม่ต้องเจอปัญหา CORS และไม่ต้องใส่ URL เต็ม ๆ ในโค้ด
    proxy: {
      // proxy เฉพาะ REST API (Socket.IO เชื่อมตรงไป backend เอง ดู src/api/socket.js)
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
