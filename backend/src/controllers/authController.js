import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    สมัครสมาชิก (พนักงาน/เจ้าของร้าน)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบ');
  }

  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('อีเมลนี้ถูกใช้ไปแล้ว');
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    },
  });
});

/**
 * @desc    เข้าสู่ระบบ
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('กรุณากรอกอีเมลและรหัสผ่าน');
  }

  // ต้อง .select('+password') เพราะ schema ตั้ง select:false ไว้
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    },
  });
});

/**
 * @desc    ดูข้อมูลผู้ใช้ที่ล็อกอินอยู่
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});
