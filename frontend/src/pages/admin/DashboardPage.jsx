import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Clock, TrendingUp, Trophy, ArrowRight } from 'lucide-react';

import api from '../../api/axios.js';
import socket from '../../api/socket.js';
import { formatPrice } from '../../utils/format.js';
import StatCard from '../../components/admin/StatCard.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const { data } = await api.get('/orders/stats/summary');
      setStats(data.data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // โหลดครั้งแรก + อัปเดตสถิติสดเมื่อมีออเดอร์ใหม่/เปลี่ยนสถานะ (Socket.IO)
  useEffect(() => {
    load(true);

    const joinAdmin = () => socket.emit('join:admin');
    const refresh = () => load(false);

    joinAdmin();
    socket.on('connect', joinAdmin);
    socket.on('order:new', refresh);
    socket.on('order:updated', refresh);

    return () => {
      socket.off('connect', joinAdmin);
      socket.off('order:new', refresh);
      socket.off('order:updated', refresh);
    };
  }, [load]);

  if (loading) return <Spinner label="กำลังโหลดข้อมูลสรุป..." />;
  if (error) return <EmptyState icon={TrendingUp} title="โหลดข้อมูลไม่สำเร็จ" description={error} />;

  // หาจำนวนสูงสุดของเมนูขายดี เพื่อคำนวณความยาวแท่งกราฟ
  const maxQty = Math.max(...(stats.topItems.map((i) => i.quantity) || [1]), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">ภาพรวมร้าน</h1>
        <p className="mt-1 text-ink-500">สรุปยอดขายและออเดอร์ของวันนี้</p>
      </div>

      {/* การ์ดสถิติ */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={DollarSign} label="ยอดขายวันนี้" value={formatPrice(stats.todayRevenue)} accent="emerald" />
        <StatCard icon={ShoppingBag} label="ออเดอร์วันนี้" value={stats.todayOrders} accent="brand" />
        <StatCard icon={Clock} label="กำลังดำเนินการ" value={stats.pendingCount} accent="amber" />
        <StatCard icon={TrendingUp} label="ออเดอร์ทั้งหมด" value={stats.totalOrders} accent="blue" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* เมนูขายดี */}
        <div className="card p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-semibold text-ink-900">เมนูขายดี Top 5</h2>
          </div>

          {stats.topItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400">ยังไม่มีข้อมูลการขาย</p>
          ) : (
            <ul className="space-y-4">
              {stats.topItems.map((item, idx) => (
                <li key={item.name}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-ink-800">
                      <span className="mr-2 text-ink-400">#{idx + 1}</span>
                      {item.name}
                    </span>
                    <span className="text-ink-500">{item.quantity} จาน</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all"
                      style={{ width: `${(item.quantity / maxQty) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ทางลัด */}
        <div className="card flex flex-col p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-900">ทางลัด</h2>
          <div className="space-y-2">
            <QuickLink to="/admin/orders" label="ดูออเดอร์เข้าใหม่" />
            <QuickLink to="/admin/menu" label="เพิ่ม/แก้ไขเมนู" />
            <QuickLink to="/admin/categories" label="จัดการหมวดหมู่" />
          </div>
          <div className="mt-auto rounded-xl bg-brand-50 p-4 text-sm text-ink-600">
            💡 <span className="font-medium">เคล็ดลับ:</span> พิมพ์ QR code ที่ลิงก์ไปยัง{' '}
            <code className="rounded bg-white px-1 text-brand-700">/menu?table=เลขโต๊ะ</code>{' '}
            แล้ววางไว้ที่แต่ละโต๊ะได้เลย
          </div>
        </div>
      </div>
    </div>
  );
}

function QuickLink({ to, label }) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between rounded-xl border border-stone-200 px-4 py-3 text-sm font-medium text-ink-700 transition hover:border-brand-300 hover:bg-brand-50"
    >
      {label}
      <ArrowRight className="h-4 w-4 text-ink-400" />
    </Link>
  );
}
