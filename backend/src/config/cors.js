/**
 * ตัวตรวจ CORS origin (ใช้ร่วมกันทั้ง Express และ Socket.IO)
 *
 * อนุญาตเมื่อ:
 *   1. ไม่มี origin (เช่น curl, health check, มือถือ) — ปล่อยผ่าน
 *   2. origin ตรงกับ CLIENT_URL (ใส่หลายอันคั่นด้วย , ได้)
 *   3. เป็น subdomain ใด ๆ ของ vercel.app (ครอบคลุมทุก preview/production URL)
 *   4. เป็น localhost (สำหรับ dev)
 *
 * อ่าน env ตอนเรียกใช้ (ไม่ใช่ตอน import) เพื่อให้ค่าจาก .env / Render โหลดครบก่อน
 */
export const corsOrigin = (origin, callback) => {
  if (!origin) return callback(null, true);

  const clean = origin.replace(/\/$/, '');
  const allowed = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);

  const ok =
    allowed.includes(clean) ||
    clean.endsWith('.vercel.app') ||
    /^http:\/\/localhost(:\d+)?$/.test(clean);

  if (ok) return callback(null, true);
  return callback(new Error(`CORS ไม่อนุญาต origin: ${origin}`));
};
