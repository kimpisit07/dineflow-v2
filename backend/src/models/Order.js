import mongoose from 'mongoose';

/**
 * รายการอาหารที่ถูกสั่งภายใน 1 ออเดอร์
 * เราเก็บ name/price ณ ตอนสั่ง (snapshot) เผื่อในอนาคตราคาเมนูเปลี่ยน
 * ประวัติออเดอร์เก่าจะยังแสดงราคาที่ลูกค้าจ่ายจริง
 */
const orderItemSchema = new mongoose.Schema(
  {
    menuItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MenuItem',
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // เลขโต๊ะที่ลูกค้านั่ง (มาจาก QR code เช่น /menu?table=5)
    tableNumber: {
      type: String,
      required: [true, 'ไม่พบเลขโต๊ะ'],
      trim: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'ออเดอร์ต้องมีอย่างน้อย 1 รายการ',
      },
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    // โน้ตจากลูกค้า เช่น "ไม่ใส่ผัก", "เผ็ดน้อย"
    note: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'preparing', 'served', 'paid', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
