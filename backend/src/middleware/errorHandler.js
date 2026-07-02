/**
 * Middleware จัดการ error แบบรวมศูนย์
 * แปลง error ประเภทต่าง ๆ ของ Mongoose ให้เป็นข้อความที่อ่านง่าย + HTTP status ที่เหมาะสม
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message || 'เกิดข้อผิดพลาดบนเซิร์ฟเวอร์';

  // Mongoose: id ไม่ถูกต้อง (เช่น หา _id ที่ผิด format)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'ไม่พบข้อมูลที่ต้องการ (ID ไม่ถูกต้อง)';
  }

  // Mongoose: validation error → รวมข้อความจากทุก field
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Mongoose: ข้อมูลซ้ำ (unique index) เช่น อีเมล/ชื่อหมวดหมู่ซ้ำ
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'ข้อมูล';
    message = `${field} นี้มีอยู่แล้วในระบบ`;
  }

  res.status(statusCode).json({
    success: false,
    message,
    // แสดง stack trace เฉพาะตอน development เพื่อช่วย debug
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

// สำหรับ route ที่ไม่มีอยู่จริง (404)
const notFound = (req, res, next) => {
  const error = new Error(`ไม่พบเส้นทาง (Route): ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export { errorHandler, notFound };
