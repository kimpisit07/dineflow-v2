import mongoose from 'mongoose';

/**
 * เชื่อมต่อกับ MongoDB Atlas
 * ถ้าเชื่อมต่อไม่ได้ให้หยุดโปรเซส (fail fast) เพื่อไม่ให้เซิร์ฟเวอร์รันแบบไม่มี DB
 */
const connectDB = async () => {
  // เช็คก่อนว่าตั้งค่า MONGO_URI ไว้หรือยัง — จะได้บอกวิธีแก้ชัด ๆ
  if (!process.env.MONGO_URI) {
    console.error('\n❌ ยังไม่ได้ตั้งค่า MONGO_URI');
    console.error('   วิธีแก้: คัดลอกไฟล์ .env.example เป็น .env แล้วใส่ค่า MONGO_URI');
    console.error('   PowerShell:  Copy-Item .env.example .env');
    console.error('   ดูวิธีขอ connection string ฟรีได้ที่ README.md (ขั้นที่ 1)\n');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
