import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * User = พนักงาน/เจ้าของร้าน ที่เข้าหลังบ้านได้
 * ลูกค้าที่สแกน QR ไม่ต้องมี account (สั่งได้เลย)
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'กรุณากรอกชื่อ'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'กรุณากรอกอีเมล'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'รูปแบบอีเมลไม่ถูกต้อง'],
    },
    password: {
      type: String,
      required: [true, 'กรุณากรอกรหัสผ่าน'],
      minlength: [6, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'],
      select: false, // ไม่ดึง password กลับมาโดย default เพื่อความปลอดภัย
    },
    role: {
      type: String,
      enum: ['admin', 'staff'],
      default: 'admin',
    },
  },
  { timestamps: true }
);

// เข้ารหัส password ก่อนบันทึก (เฉพาะตอนที่ field password ถูกแก้ไข)
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// เมธอดเทียบรหัสผ่านที่ผู้ใช้กรอก กับ hash ใน DB
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
