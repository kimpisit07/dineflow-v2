import { io } from 'socket.io-client';

/**
 * Socket.IO client (instance เดียวใช้ร่วมทั้งแอป)
 * เชื่อมต่อ backend "โดยตรง" (ไม่ผ่าน proxy ของ Vite เพื่อเลี่ยง ws proxy error)
 *
 * - ตอน dev (VITE_API_URL = "/api"): ต่อตรงไปที่ http://localhost:5000
 *   (CORS ฝั่ง backend อนุญาต localhost:5173 ไว้แล้ว)
 * - ตอน prod (VITE_API_URL = "https://xxx.onrender.com/api"): ตัด "/api" ออก
 *   เหลือ origin ของ backend
 * - ต้องการกำหนดเอง? ใส่ VITE_SOCKET_URL ใน .env ได้
 */
const apiUrl = import.meta.env.VITE_API_URL || '/api';
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  (apiUrl.startsWith('http') ? apiUrl.replace(/\/api\/?$/, '') : 'http://localhost:5000');

const socket = io(SOCKET_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling'],
});

export default socket;
