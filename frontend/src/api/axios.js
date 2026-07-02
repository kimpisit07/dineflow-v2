import axios from 'axios';

/**
 * instance ของ axios ที่ตั้งค่าไว้ให้พร้อมใช้
 * - baseURL: ตอน dev = "/api" (ผ่าน proxy ของ Vite), ตอน prod ใช้ค่าจาก .env
 * - interceptor: แนบ JWT token อัตโนมัติทุก request ถ้ามีเก็บไว้
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// แนบ token อัตโนมัติก่อนส่งทุก request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dineflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// แปลง error ให้อยู่ในรูปที่ใช้งานง่าย (ดึงข้อความจาก backend มาโชว์)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่';

    // ถ้า token หมดอายุ/ไม่ถูกต้อง ให้เคลียร์ session
    if (error.response?.status === 401) {
      localStorage.removeItem('dineflow_token');
      localStorage.removeItem('dineflow_user');
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
