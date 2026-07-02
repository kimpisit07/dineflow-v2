import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import asyncHandler from '../utils/asyncHandler.js';
import { emitNewOrder, emitOrderUpdate } from '../config/socket.js';

/**
 * @desc    ลูกค้าสร้างออเดอร์ (สแกน QR แล้วสั่ง)
 * @route   POST /api/orders
 * @access  Public
 *
 * หมายเหตุด้านความปลอดภัย: เราไม่เชื่อราคาที่ส่งมาจาก client
 * แต่จะดึงราคาจริงจาก DB มาคำนวณใหม่เอง กันการปลอมราคา
 */
export const createOrder = asyncHandler(async (req, res) => {
  const { tableNumber, items, note } = req.body;

  if (!tableNumber) {
    res.status(400);
    throw new Error('ไม่พบเลขโต๊ะ');
  }
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error('กรุณาเลือกอย่างน้อย 1 เมนู');
  }

  // ดึงเมนูจริงจาก DB ทีเดียว แล้ว map เป็น dictionary เพื่อความเร็ว
  const ids = items.map((i) => i.menuItem);
  const dbItems = await MenuItem.find({ _id: { $in: ids } });
  const dbMap = new Map(dbItems.map((d) => [d._id.toString(), d]));

  let totalPrice = 0;
  const orderItems = items.map((i) => {
    const dbItem = dbMap.get(String(i.menuItem));
    if (!dbItem) {
      res.status(400);
      throw new Error('มีเมนูที่ไม่มีอยู่ในระบบแล้ว กรุณาโหลดเมนูใหม่');
    }
    if (!dbItem.isAvailable) {
      res.status(400);
      throw new Error(`ขออภัย เมนู "${dbItem.name}" หมดชั่วคราว`);
    }

    const quantity = Math.max(1, parseInt(i.quantity, 10) || 1);
    totalPrice += dbItem.price * quantity;

    return {
      menuItem: dbItem._id,
      name: dbItem.name,
      price: dbItem.price,
      quantity,
    };
  });

  const order = await Order.create({
    tableNumber: String(tableNumber),
    items: orderItems,
    totalPrice,
    note: note || '',
  });

  // แจ้งหลังบ้านแบบเรียลไทม์ว่ามีออเดอร์ใหม่
  emitNewOrder(order);

  res.status(201).json({ success: true, data: order });
});

/**
 * @desc    ดึงออเดอร์ทั้งหมด (สำหรับหลังบ้าน) — กรองด้วยสถานะได้
 * @route   GET /api/orders?status=pending
 * @access  Private/Admin
 */
export const getOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, data: orders });
});

/**
 * @desc    ลูกค้าเช็คสถานะออเดอร์ของตัวเอง
 * @route   GET /api/orders/:id
 * @access  Public
 */
export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('ไม่พบออเดอร์นี้');
  }
  res.json({ success: true, data: order });
});

/**
 * @desc    อัปเดตสถานะออเดอร์ (pending → preparing → served → paid / cancelled)
 * @route   PATCH /api/orders/:id/status
 * @access  Private/Admin
 */
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'preparing', 'served', 'paid', 'cancelled'];

  if (!allowed.includes(status)) {
    res.status(400);
    throw new Error('สถานะไม่ถูกต้อง');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('ไม่พบออเดอร์นี้');
  }

  order.status = status;
  await order.save();

  // แจ้งอัปเดตแบบเรียลไทม์ (หลังบ้าน + ลูกค้าเจ้าของออเดอร์)
  emitOrderUpdate(order);

  res.json({ success: true, data: order });
});

/**
 * @desc    สรุปสถิติสำหรับ Dashboard (ยอดขายวันนี้, จำนวนออเดอร์, เมนูขายดี)
 * @route   GET /api/orders/stats/summary
 * @access  Private/Admin
 */
export const getOrderStats = asyncHandler(async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  // ยอดขายที่นับ = ออเดอร์ที่ไม่ถูกยกเลิก
  const paidFilter = { status: { $ne: 'cancelled' } };

  const [todayOrders, pendingCount, totalOrders, revenueAgg, topItemsAgg] =
    await Promise.all([
      Order.countDocuments({ createdAt: { $gte: startOfDay }, ...paidFilter }),
      Order.countDocuments({ status: { $in: ['pending', 'preparing'] } }),
      Order.countDocuments(paidFilter),
      Order.aggregate([
        { $match: { createdAt: { $gte: startOfDay }, status: { $ne: 'cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.name',
            quantity: { $sum: '$items.quantity' },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),
    ]);

  res.json({
    success: true,
    data: {
      todayRevenue: revenueAgg[0]?.total || 0,
      todayOrders,
      pendingCount,
      totalOrders,
      topItems: topItemsAgg.map((i) => ({ name: i._id, quantity: i.quantity })),
    },
  });
});

// สถานะที่ถือว่า "ยังไม่ปิดบิล" (นับรวมเป็นบิลของโต๊ะ)
const ACTIVE_STATUSES = ['pending', 'preparing', 'served'];

/**
 * @desc    รวมออเดอร์ที่ยังไม่ปิดบิล แยกตามโต๊ะ (พร้อมรวมรายการอาหารซ้ำ)
 * @route   GET /api/orders/bills
 * @access  Private/Admin
 */
export const getActiveBills = asyncHandler(async (req, res) => {
  const orders = await Order.find({ status: { $in: ACTIVE_STATUSES } }).sort({ createdAt: 1 });

  // จัดกลุ่มตามเลขโต๊ะ + รวมจำนวนเมนูที่ซ้ำกันเข้าด้วยกัน
  const tables = new Map();
  for (const order of orders) {
    if (!tables.has(order.tableNumber)) {
      tables.set(order.tableNumber, {
        tableNumber: order.tableNumber,
        orderCount: 0,
        total: 0,
        firstOrderAt: order.createdAt,
        itemsMap: new Map(),
      });
    }
    const t = tables.get(order.tableNumber);
    t.orderCount += 1;
    t.total += order.totalPrice;

    for (const item of order.items) {
      const key = `${item.name}__${item.price}`;
      const existing = t.itemsMap.get(key) || { name: item.name, price: item.price, quantity: 0 };
      existing.quantity += item.quantity;
      t.itemsMap.set(key, existing);
    }
  }

  const bills = [...tables.values()]
    .map((t) => ({
      tableNumber: t.tableNumber,
      orderCount: t.orderCount,
      total: t.total,
      firstOrderAt: t.firstOrderAt,
      items: [...t.itemsMap.values()],
    }))
    .sort((a, b) => a.tableNumber.localeCompare(b.tableNumber, undefined, { numeric: true }));

  res.json({ success: true, count: bills.length, data: bills });
});

/**
 * @desc    ปิดบิล/รับเงินทั้งโต๊ะ (เปลี่ยนทุกออเดอร์ที่ค้างของโต๊ะเป็น paid)
 * @route   PATCH /api/orders/bills/:tableNumber/pay
 * @access  Private/Admin
 */
export const payTableBill = asyncHandler(async (req, res) => {
  const { tableNumber } = req.params;

  const orders = await Order.find({ tableNumber, status: { $in: ACTIVE_STATUSES } });
  if (orders.length === 0) {
    res.status(404);
    throw new Error('ไม่พบออเดอร์ที่ค้างชำระของโต๊ะนี้');
  }

  await Order.updateMany(
    { tableNumber, status: { $in: ACTIVE_STATUSES } },
    { $set: { status: 'paid' } }
  );

  // แจ้งอัปเดตแบบเรียลไทม์ทุกออเดอร์ที่เพิ่งปิด
  const updated = await Order.find({ _id: { $in: orders.map((o) => o._id) } });
  updated.forEach((o) => emitOrderUpdate(o));

  res.json({
    success: true,
    message: `ปิดโต๊ะ ${tableNumber} เรียบร้อย (${orders.length} ออเดอร์)`,
    paidOrders: orders.length,
  });
});
