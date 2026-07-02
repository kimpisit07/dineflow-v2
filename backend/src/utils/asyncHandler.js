/**
 * ตัวห่อ (wrapper) สำหรับ async controller
 * ช่วยดักจับ error จาก Promise ที่ reject แล้วส่งต่อไปยัง errorHandler
 * ทำให้ไม่ต้องเขียน try/catch ซ้ำ ๆ ในทุก controller
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
