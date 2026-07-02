import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/format.js';
import FoodImage from './FoodImage.jsx';
import EmptyState from '../common/EmptyState.jsx';
import api from '../../api/axios.js';

/**
 * ตะกร้าแบบ Drawer เลื่อนออกจากด้านขวา
 * @param {boolean} open เปิด/ปิด
 * @param {function} onClose ปิด drawer
 * @param {string} tableNumber เลขโต๊ะ (มาจาก QR)
 */
export default function CartDrawer({ open, onClose, tableNumber }) {
  const { items, addItem, decreaseItem, removeItem, clearCart, totalItems, totalPrice } = useCart();
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const payload = {
        tableNumber,
        note,
        items: items.map((i) => ({ menuItem: i._id, quantity: i.quantity })),
      };
      const { data } = await api.post('/orders', payload);
      clearCart();
      setNote('');
      onClose();
      toast.success('ส่งออเดอร์เรียบร้อย! 🎉');
      navigate(`/order/${data.data._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ฉากหลังมืด */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* ตัว Drawer */}
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-stone-50 shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* หัว */}
        <header className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-ink-900">ตะกร้าของคุณ</h2>
            <p className="text-sm text-ink-500">โต๊ะ {tableNumber}</p>
          </div>
          <button onClick={onClose} className="btn-ghost -mr-2" aria-label="ปิด">
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* รายการในตะกร้า */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="ตะกร้ายังว่างอยู่"
              description="เลือกเมนูอร่อย ๆ แล้วกลับมากดสั่งได้เลย"
            />
          ) : (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item._id} className="card flex gap-3 p-3">
                  <FoodImage
                    filename={item.image}
                    name={item.name}
                    className="h-16 w-16 flex-shrink-0 rounded-xl"
                  />
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between">
                      <h4 className="text-sm font-semibold text-ink-900">{item.name}</h4>
                      <button
                        onClick={() => removeItem(item._id)}
                        className="text-ink-400 transition hover:text-red-500"
                        aria-label="ลบรายการ"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <span className="text-sm text-brand-600">{formatPrice(item.price)}</span>

                    <div className="mt-auto flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => decreaseItem(item._id)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-100 text-ink-700 transition hover:bg-stone-200"
                          aria-label="ลดจำนวน"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => addItem(item)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-100 text-ink-700 transition hover:bg-stone-200"
                          aria-label="เพิ่มจำนวน"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-ink-900">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* โน้ตถึงครัว */}
          {items.length > 0 && (
            <div className="mt-5">
              <label className="label" htmlFor="note">
                หมายเหตุถึงครัว (ถ้ามี)
              </label>
              <textarea
                id="note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="เช่น ไม่ใส่ผักชี, เผ็ดน้อย"
                className="input resize-none"
              />
            </div>
          )}
        </div>

        {/* ปุ่มสรุปยอด + สั่ง */}
        {items.length > 0 && (
          <footer className="border-t border-stone-200 bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-ink-600">รวม {totalItems} รายการ</span>
              <span className="text-2xl font-bold text-ink-900">{formatPrice(totalPrice)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={submitting}
              className="btn-primary w-full py-3 text-base"
            >
              {submitting ? 'กำลังส่งออเดอร์...' : 'ยืนยันสั่งอาหาร'}
            </button>
          </footer>
        )}
      </aside>
    </>
  );
}
