import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, UtensilsCrossed, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios.js';
import { formatPrice } from '../../utils/format.js';
import FoodImage from '../../components/customer/FoodImage.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  tags: '',
  isAvailable: true,
};

export default function MenuManagePage() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [menuRes, catRes] = await Promise.all([api.get('/menu'), api.get('/categories')]);
      setItems(menuRes.data.data);
      setCategories(catRes.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // เปิด modal สำหรับเพิ่มใหม่
  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  // เปิด modal สำหรับแก้ไข (แปลง tags array → string)
  const openEdit = (item) => {
    setEditingId(item._id);
    setForm({
      name: item.name,
      description: item.description || '',
      price: item.price,
      category: item.category?._id || item.category || '',
      image: item.image || '',
      tags: (item.tags || []).join(', '),
      isAvailable: item.isAvailable,
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // แปลง tags string → array และตัดช่องว่าง
      const payload = {
        ...form,
        price: Number(form.price),
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
        toast.success('แก้ไขเมนูแล้ว');
      } else {
        await api.post('/menu', payload);
        toast.success('เพิ่มเมนูใหม่แล้ว');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/menu/${deleteTarget._id}`);
      toast.success('ลบเมนูแล้ว');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">จัดการเมนู</h1>
          <p className="mt-1 text-ink-500">เพิ่ม แก้ไข หรือปิดเมนูที่หมดชั่วคราว</p>
        </div>
        <button onClick={openCreate} className="btn-primary" disabled={categories.length === 0}>
          <Plus className="h-5 w-5" />
          เพิ่มเมนู
        </button>
      </div>

      {categories.length === 0 && !loading && (
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          ⚠️ ยังไม่มีหมวดหมู่ กรุณาสร้างหมวดหมู่ก่อนที่หน้า “หมวดหมู่”
        </div>
      )}

      {loading ? (
        <Spinner label="กำลังโหลดเมนู..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="ยังไม่มีเมนู"
          description="เริ่มเพิ่มเมนูแรกของร้านคุณได้เลย"
          action={
            <button onClick={openCreate} className="btn-primary" disabled={categories.length === 0}>
              <Plus className="h-5 w-5" />
              เพิ่มเมนู
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="card flex gap-4 p-4">
              <div className="relative">
                <FoodImage
                  filename={item.image}
                  name={item.name}
                  className="h-20 w-20 flex-shrink-0 rounded-xl"
                />
                {!item.isAvailable && (
                  <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/50">
                    <EyeOff className="h-5 w-5 text-white" />
                  </span>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-semibold text-ink-900">{item.name}</h3>
                  <span className="whitespace-nowrap font-bold text-brand-600">
                    {formatPrice(item.price)}
                  </span>
                </div>
                <p className="text-xs text-ink-400">{item.category?.name || '—'}</p>
                <p className="mt-1 line-clamp-2 text-sm text-ink-500">{item.description}</p>

                <div className="mt-auto flex gap-2 pt-2">
                  <button onClick={() => openEdit(item)} className="btn-ghost text-sm text-ink-600">
                    <Pencil className="h-4 w-4" />
                    แก้ไข
                  </button>
                  <button
                    onClick={() => setDeleteTarget(item)}
                    className="btn-ghost text-sm text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    ลบ
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal ฟอร์มเพิ่ม/แก้ไข ── */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'แก้ไขเมนู' : 'เพิ่มเมนูใหม่'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="name">ชื่อเมนู *</label>
            <input id="name" name="name" required value={form.name} onChange={handleChange} className="input" placeholder="เช่น ผัดไทยกุ้งสด" />
          </div>

          <div>
            <label className="label" htmlFor="description">รายละเอียด</label>
            <textarea id="description" name="description" rows={2} value={form.description} onChange={handleChange} className="input resize-none" placeholder="คำอธิบายสั้น ๆ ให้ลูกค้าอยากสั่ง" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="price">ราคา (บาท) *</label>
              <input id="price" name="price" type="number" min="0" required value={form.price} onChange={handleChange} className="input" placeholder="149" />
            </div>
            <div>
              <label className="label" htmlFor="category">หมวดหมู่ *</label>
              <select id="category" name="category" required value={form.category} onChange={handleChange} className="input">
                <option value="" disabled>เลือกหมวดหมู่</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="image">ชื่อไฟล์รูป</label>
            <input id="image" name="image" value={form.image} onChange={handleChange} className="input" placeholder="เช่น pad-thai.jpg" />
            <p className="mt-1 text-xs text-ink-400">
              วางไฟล์รูปไว้ที่ <code className="rounded bg-stone-100 px-1">frontend/src/assets/images/menu/</code> แล้วใส่ชื่อไฟล์ตรงนี้ (เว้นว่างได้ ระบบจะแสดงรูป Placeholder ให้)
            </p>
          </div>

          <div>
            <label className="label" htmlFor="tags">ป้ายกำกับ (คั่นด้วยจุลภาค)</label>
            <input id="tags" name="tags" value={form.tags} onChange={handleChange} className="input" placeholder="แนะนำ, เผ็ด, มังสวิรัติ" />
          </div>

          <label className="flex items-center gap-3 rounded-xl bg-stone-50 px-4 py-3">
            <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} className="h-5 w-5 rounded accent-brand-600" />
            <span className="text-sm text-ink-700">พร้อมขาย (ปิดไว้ถ้าเมนูหมดชั่วคราว)</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 py-2.5">
              ยกเลิก
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 py-2.5">
              {saving ? 'กำลังบันทึก...' : editingId ? 'บันทึกการแก้ไข' : 'เพิ่มเมนู'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ── ยืนยันการลบ ── */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`ต้องการลบเมนู "${deleteTarget?.name}" ใช่หรือไม่?`}
      />
    </div>
  );
}
