import { Server } from 'socket.io';
import { corsOrigin } from './cors.js';

/**
 * จัดการ Socket.IO แบบรวมศูนย์
 * - initSocket(): ผูก socket เข้ากับ HTTP server (เรียกครั้งเดียวใน server.js)
 * - emitNewOrder / emitOrderUpdate: ให้ controller เรียกเพื่อยิง event แบบเรียลไทม์
 *
 * ระบบ "ห้อง" (rooms):
 *   • 'admin'        → หลังบ้านทุกเครื่อง (Dashboard, ออเดอร์, บิล)
 *   • 'order:<id>'   → หน้าติดตามสถานะของลูกค้าแต่ละออเดอร์
 */
let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: corsOrigin, credentials: true },
  });

  io.on('connection', (socket) => {
    // หลังบ้านเข้าห้อง admin เพื่อรับออเดอร์ใหม่/อัปเดตทุกโต๊ะ
    socket.on('join:admin', () => socket.join('admin'));

    // ลูกค้าเข้าห้องของออเดอร์ตัวเอง เพื่อรับอัปเดตสถานะเฉพาะออเดอร์นั้น
    socket.on('join:order', (orderId) => socket.join(`order:${orderId}`));
    socket.on('leave:order', (orderId) => socket.leave(`order:${orderId}`));
  });

  console.log('🔌 Socket.IO พร้อมทำงาน');
  return io;
}

/** ยิง event เมื่อมีออเดอร์ใหม่ → หลังบ้านทุกเครื่องเห็นทันที */
export function emitNewOrder(order) {
  if (io) io.to('admin').emit('order:new', order);
}

/** ยิง event เมื่อสถานะออเดอร์เปลี่ยน → ทั้งหลังบ้าน + ลูกค้าเจ้าของออเดอร์ */
export function emitOrderUpdate(order) {
  if (!io) return;
  io.to('admin').emit('order:updated', order);
  io.to(`order:${order._id}`).emit('order:updated', order);
}
