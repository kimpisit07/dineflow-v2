import mongoose from 'mongoose';

/**
 * เมนูอาหาร 1 รายการ
 * image เก็บเป็น "ชื่อไฟล์" (เช่น "pad-thai.jpg") ฝั่ง Frontend จะไปหยิบรูป
 * จากโฟลเดอร์ assets เอง ถ้าไม่มีรูปจะแสดง Placeholder สวย ๆ แทน
 */
const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'กรุณากรอกชื่อเมนู'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'กรุณากรอกราคา'],
      min: [0, 'ราคาต้องไม่ติดลบ'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'กรุณาเลือกหมวดหมู่'],
    },
    // ชื่อไฟล์รูป เช่น "green-curry.jpg" (ดูวิธีเพิ่มรูปใน frontend/src/assets/images/README.md)
    image: {
      type: String,
      default: '',
      trim: true,
    },
    // ป้ายกำกับ เช่น "แนะนำ", "เผ็ด", "มังสวิรัติ"
    tags: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const MenuItem = mongoose.model('MenuItem', menuItemSchema);
export default MenuItem;
