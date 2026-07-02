import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ChefHat, Clock, Utensils, XCircle, ArrowLeft } from 'lucide-react';

import api from '../../api/axios.js';
import socket from '../../api/socket.js';
import { formatPrice, formatDateTime } from '../../utils/format.js';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

// ลำดับสถานะปกติ (ไม่รวม cancelled) สำหรับแสดง timeline
const STEPS = [
  { key: 'pending', label: 'ได้รับออเดอร์', icon: Clock },
  { key: 'preparing', label: 'กำลังปรุง', icon: ChefHat },
  { key: 'served', label: 'เสิร์ฟแล้ว', icon: Utensils },
  { key: 'paid', label: 'ชำระเงินแล้ว', icon: CheckCircle2 },
];

export default function OrderStatusPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // โหลดออเดอร์ครั้งแรก + รับอัปเดตสถานะแบบเรียลไทม์ผ่าน Socket.IO (แทน polling)
  useEffect(() => {
    let active = true;

    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        if (active) {
          setOrder(data.data);
          setError('');
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrder();

    // เข้าห้องของออเดอร์นี้ เพื่อรับ event เฉพาะเมื่อสถานะเปลี่ยน
    const joinRoom = () => socket.emit('join:order', id);
    const onUpdate = (updated) => {
      if (updated._id === id) setOrder(updated);
    };

    joinRoom();
    socket.on('connect', joinRoom); // เข้าห้องใหม่ทุกครั้งที่ reconnect
    socket.on('order:updated', onUpdate);

    return () => {
      active = false;
      socket.emit('leave:order', id);
      socket.off('connect', joinRoom);
      socket.off('order:updated', onUpdate);
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner label="กำลังโหลดออเดอร์..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg items-center px-5">
        <EmptyState
          icon={XCircle}
          title="ไม่พบออเดอร์นี้"
          description={error || 'อาจถูกลบไปแล้ว หรือลิงก์ไม่ถูกต้อง'}
          action={
            <Link to="/menu" className="btn-primary">
              กลับไปหน้าเมนู
            </Link>
          }
        />
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const currentStep = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-lg px-5 py-8">
        <Link to={`/menu?table=${order.tableNumber}`} className="btn-ghost mb-4 -ml-3 text-sm">
          <ArrowLeft className="h-4 w-4" />
          กลับไปสั่งเพิ่ม
        </Link>

        {/* หัวสถานะ */}
        <div className="card overflow-hidden">
          <div
            className={`px-6 py-8 text-center text-white ${
              isCancelled
                ? 'bg-gradient-to-r from-red-500 to-rose-500'
                : 'bg-gradient-to-r from-brand-600 to-brand-400'
            }`}
          >
            {isCancelled ? (
              <XCircle className="mx-auto h-14 w-14" />
            ) : (
              <CheckCircle2 className="mx-auto h-14 w-14" />
            )}
            <h1 className="mt-3 text-2xl font-bold">
              {isCancelled ? 'ออเดอร์ถูกยกเลิก' : 'รับออเดอร์เรียบร้อย!'}
            </h1>
            <p className="mt-1 text-white/90">
              โต๊ะ {order.tableNumber} · {formatDateTime(order.createdAt)}
            </p>
          </div>

          {/* Timeline สถานะ */}
          {!isCancelled && (
            <div className="border-b border-stone-100 px-6 py-8">
              <div className="flex items-center justify-between">
                {STEPS.map((step, idx) => {
                  const done = idx <= currentStep;
                  const StepIcon = step.icon;
                  return (
                    <div key={step.key} className="flex flex-1 flex-col items-center">
                      <div className="flex w-full items-center">
                        {/* เส้นเชื่อมซ้าย */}
                        <div
                          className={`h-1 flex-1 ${idx === 0 ? 'opacity-0' : done ? 'bg-brand-500' : 'bg-stone-200'}`}
                        />
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                            done ? 'bg-brand-600 text-white' : 'bg-stone-100 text-ink-400'
                          }`}
                        >
                          <StepIcon className="h-5 w-5" />
                        </div>
                        {/* เส้นเชื่อมขวา */}
                        <div
                          className={`h-1 flex-1 ${
                            idx === STEPS.length - 1 ? 'opacity-0' : idx < currentStep ? 'bg-brand-500' : 'bg-stone-200'
                          }`}
                        />
                      </div>
                      <span
                        className={`mt-2 text-center text-xs ${
                          done ? 'font-medium text-ink-800' : 'text-ink-400'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-6 text-center text-sm text-ink-500">
                🟢 อัปเดตสถานะแบบเรียลไทม์ · ไม่ต้องรีเฟรชหน้า
              </p>
            </div>
          )}

          {/* รายการอาหาร */}
          <div className="p-6">
            <h2 className="mb-3 font-semibold text-ink-900">รายการที่สั่ง</h2>
            <ul className="divide-y divide-stone-100">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between py-2.5">
                  <span className="text-ink-700">
                    <span className="font-medium text-ink-900">{item.quantity}×</span> {item.name}
                  </span>
                  <span className="text-ink-600">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            {order.note && (
              <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                <span className="font-medium">หมายเหตุ:</span> {order.note}
              </div>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-4">
              <span className="font-semibold text-ink-900">ยอดรวม</span>
              <span className="text-2xl font-bold text-brand-600">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
