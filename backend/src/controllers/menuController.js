import MenuItem from '../models/MenuItem.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    ดึงเมนูทั้งหมด (รองรับกรองด้วย category และค้นหาด้วยชื่อ)
 * @route   GET /api/menu?category=<id>&search=<keyword>
 * @access  Public
 */
export const getMenuItems = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const items = await MenuItem.find(filter)
    .populate('category', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: items.length, data: items });
});

/**
 * @desc    ดึงเมนูรายการเดียว
 * @route   GET /api/menu/:id
 * @access  Public
 */
export const getMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id).populate('category', 'name');

  if (!item) {
    res.status(404);
    throw new Error('ไม่พบเมนูนี้');
  }

  res.json({ success: true, data: item });
});

/**
 * @desc    สร้างเมนูใหม่
 * @route   POST /api/menu
 * @access  Private/Admin
 */
export const createMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.create(req.body);
  res.status(201).json({ success: true, data: item });
});

/**
 * @desc    แก้ไขเมนู
 * @route   PUT /api/menu/:id
 * @access  Private/Admin
 */
export const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!item) {
    res.status(404);
    throw new Error('ไม่พบเมนูนี้');
  }

  res.json({ success: true, data: item });
});

/**
 * @desc    ลบเมนู
 * @route   DELETE /api/menu/:id
 * @access  Private/Admin
 */
export const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);

  if (!item) {
    res.status(404);
    throw new Error('ไม่พบเมนูนี้');
  }

  await item.deleteOne();
  res.json({ success: true, message: 'ลบเมนูเรียบร้อย' });
});
