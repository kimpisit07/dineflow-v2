import Category from '../models/Category.js';
import MenuItem from '../models/MenuItem.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    ดึงหมวดหมู่ทั้งหมด (เรียงตาม order)
 * @route   GET /api/categories
 * @access  Public
 */
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  res.json({ success: true, count: categories.length, data: categories });
});

/**
 * @desc    สร้างหมวดหมู่ใหม่
 * @route   POST /api/categories
 * @access  Private/Admin
 */
export const createCategory = asyncHandler(async (req, res) => {
  const { name, order } = req.body;
  const category = await Category.create({ name, order });
  res.status(201).json({ success: true, data: category });
});

/**
 * @desc    แก้ไขหมวดหมู่
 * @route   PUT /api/categories/:id
 * @access  Private/Admin
 */
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    res.status(404);
    throw new Error('ไม่พบหมวดหมู่นี้');
  }

  res.json({ success: true, data: category });
});

/**
 * @desc    ลบหมวดหมู่ (กันลบถ้ายังมีเมนูอยู่ในหมวดนั้น)
 * @route   DELETE /api/categories/:id
 * @access  Private/Admin
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('ไม่พบหมวดหมู่นี้');
  }

  const itemCount = await MenuItem.countDocuments({ category: category._id });
  if (itemCount > 0) {
    res.status(400);
    throw new Error(
      `ลบไม่ได้ เพราะยังมีเมนู ${itemCount} รายการในหมวดนี้ กรุณาย้ายหรือลบเมนูก่อน`
    );
  }

  await category.deleteOne();
  res.json({ success: true, message: 'ลบหมวดหมู่เรียบร้อย' });
});
