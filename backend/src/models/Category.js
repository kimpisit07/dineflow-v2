import mongoose from 'mongoose';

/**
 * หมวดหมู่เมนู เช่น "ของทานเล่น", "อาหารจานหลัก", "เครื่องดื่ม"
 */
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'กรุณากรอกชื่อหมวดหมู่'],
      trim: true,
      unique: true,
    },
    // ใช้จัดลำดับการแสดงผลบนหน้าเมนู (เลขน้อยมาก่อน)
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Category = mongoose.model('Category', categorySchema);
export default Category;
