import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getOrderStats,
  getActiveBills,
  payTableBill,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// สถิติ + บิล (ต้องอยู่ก่อน '/:id' เพื่อไม่ให้ path ชนกัน)
router.get('/stats/summary', protect, authorize('admin'), getOrderStats);
router.get('/bills', protect, authorize('admin'), getActiveBills);
router.patch('/bills/:tableNumber/pay', protect, authorize('admin'), payTableBill);

router
  .route('/')
  .post(createOrder) // ลูกค้าสั่งอาหารได้ (ไม่ต้องล็อกอิน)
  .get(protect, authorize('admin'), getOrders);

router.get('/:id', getOrderById); // ลูกค้าเช็คสถานะออเดอร์ตัวเองได้
router.patch('/:id/status', protect, authorize('admin'), updateOrderStatus);

export default router;
