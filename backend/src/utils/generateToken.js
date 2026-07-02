import jwt from 'jsonwebtoken';

/**
 * สร้าง JWT จาก user id
 * token นี้ Frontend จะเก็บไว้ (localStorage) แล้วแนบมากับทุก request ที่ต้องล็อกอิน
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export default generateToken;
