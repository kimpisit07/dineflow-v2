import { useState, useEffect, useCallback } from 'react';
import { Plus, Pencil, Trash2, Tags, GripVertical } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios.js';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function CategoryManagePage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', order: 0 });
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', order: categories.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat._id);
    setForm({ name: cat.name, order: cat.order });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name: form.name, order: Number(form.order) };
      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
        toast.success('แก้ไขหมวดหมู่แล้ว');
      } else {
        await api.post('/categories', payload);
        toast.success('เพิ่มหมวดหมู่แล้ว');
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
      await api.delete(`/categories/${deleteTarget._id}`);
      toast.success('ลบหมวดหมู่แล้ว');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.message); // เช่น "ลบไม่ได้ เพราะยังมีเมนูในหมวดนี้"
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">หมวดหมู่เมนู</h1>
          <p className="mt-1 text-ink-500">จัดกลุ่มเมนูให้ลูกค้าเลือกง่าย (เลขลำดับน้อยแสดงก่อน)</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-5 w-5" />
          เพิ่มหมวดหมู่
        </button>
      </div>

      {loading ? (
        <Spinner label="กำลังโหลด..." />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="ยังไม่มีหมวดหมู่"
          description="สร้างหมวดหมู่แรก เช่น อาหารจานหลัก หรือ เครื่องดื่ม"
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="h-5 w-5" />
              เพิ่มหมวดหมู่
            </button>
          }
        />
      ) : (
        <div className="card divide-y divide-stone-100 overflow-hidden">
          {categories.map((cat) => (
            <div key={cat._id} className="flex items-center gap-3 px-5 py-4">
              <GripVertical className="h-5 w-5 text-stone-300" />
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-sm font-semibold text-brand-600">
                {cat.order}
              </span>
              <span className="flex-1 font-medium text-ink-900">{cat.name}</span>
              <button onClick={() => openEdit(cat)} className="btn-ghost text-sm text-ink-600">
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => setDeleteTarget(cat)}
                className="btn-ghost text-sm text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Modal ฟอร์ม */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="name">ชื่อหมวดหมู่ *</label>
            <input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              placeholder="เช่น อาหารจานหลัก"
            />
          </div>
          <div>
            <label className="label" htmlFor="order">ลำดับการแสดง</label>
            <input
              id="order"
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="input"
            />
            <p className="mt-1 text-xs text-ink-400">เลขน้อยจะแสดงก่อน (เช่น 1 มาก่อน 2)</p>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1 py-2.5">
              ยกเลิก
            </button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 py-2.5">
              {saving ? 'กำลังบันทึก...' : editingId ? 'บันทึก' : 'เพิ่ม'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`ต้องการลบหมวดหมู่ "${deleteTarget?.name}" ใช่หรือไม่?`}
      />
    </div>
  );
}
