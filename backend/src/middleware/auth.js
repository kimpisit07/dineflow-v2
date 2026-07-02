import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * protect — ตรวจสอบ JWT ที่แนบมากับ header "Authorization: Bearer <token>"
 * ถ้าถูกต้อง จะแนบ user ที่ล็อกอินไว้ใน req.user ให้ controller ใช้ต่อ
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('ไม่ได้รับอนุญาต — กรุณาเข้าสู่ระบบ');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      res.status(401);
      throw new Error('ไม่พบผู้ใช้ของ token นี้');
    }

    next();
  } catch (error) {
    res.status(401);
    throw new Error('Token ไม่ถูกต้องหรือหมดอายุ — กรุณาเข้าสู่ระบบใหม่');
  }
});

/**
 * authorize — จำกัดสิทธิ์ตาม role (เช่น เฉพาะ admin)
 * ใช้ต่อจาก protect เสมอ เช่น router.post('/', protect, authorize('admin'), ...)
 */
const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      res.status(403);
      throw new Error('คุณไม่มีสิทธิ์เข้าถึงส่วนนี้');
    }
    next();
  };

export { protect, authorize };
