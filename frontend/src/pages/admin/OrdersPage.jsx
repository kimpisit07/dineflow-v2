import { useState, useEffect, useCallback } from 'react';
import { ClipboardList, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios.js';
import socket from '../../api/socket.js';
import { formatPrice, formatDateTime, ORDER_STATUS } from '../../utils/format.js';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const FILTERS = [
  { key: 'active', label: 'กำลังทำ' },
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'pending', label: 'รอยืนยัน' },
  { key: 'preparing', label: 'กำลังปรุง' },
  { key: 'served', label: 'เสิร์ฟแล้ว' },
  { key: 'paid', label: 'ชำระแล้ว' },
];

// ปุ่มเปลี่ยนสถานะที่แนะนำในแต่ละสถานะ (flow ปกติ)
const NEXT_ACTIONS = {
  pending: [
    { status: 'preparing', label: 'เริ่มทำ', style: 'btn-primary' },
    { status: 'cancelled', label: 'ยกเลิก', style: 'btn-secondary text-red-600' },
  ],
  preparing: [{ status: 'served', label: 'เสิร์ฟแล้ว', style: 'btn-primary' }],
  served: [{ status: 'paid', label: 'รับเงินแล้ว', style: 'btn-primary' }],
  paid: [],
  cancelled: [],
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('active');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      // "active" = pending + preparing (ดึงทั้งหมดแล้วกรองฝั่ง client)
      const query = ['all', 'active'].includes(filter) ? '' : `?status=${filter}`;
      const { data } = await api.get(`/orders${query}`);
      let result = data.data;
      if (filter === 'active') {
        result = result.filter((o) => ['pending', 'preparing'].includes(o.status));
      }
      setOrders(result);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  // โหลดครั้งแรก + รับอัปเดตแบบเรียลไทม์ผ่าน Socket.IO (แทน polling เดิม)
  useEffect(() => {
    fetchOrders(true);

    const joinAdmin = () => socket.emit('join:admin');
    // เสียง + การ์ดแจ้งเตือนออเดอร์ใหม่อยู่ที่ AdminLayout (ดังทุกหน้าหลังบ้าน)
    // หน้านี้แค่รีเฟรชรายการให้ออเดอร์ใหม่โผล่ทันที
    const onNewOrder = () => fetchOrders(false);
    const onUpdate = () => fetchOrders(false);

    joinAdmin(); // เข้าห้อง admin
    socket.on('connect', joinAdmin); // เข้าห้องใหม่ทุกครั้งที่ reconnect
    socket.on('order:new', onNewOrder);
    socket.on('order:updated', onUpdate);

    return () => {
      socket.off('connect', joinAdmin);
      socket.off('order:new', onNewOrder);
      socket.off('order:updated', onUpdate);
    };
  }, [fetchOrders]);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.patch(`/orders/${id}/status`, { status });
      toast.success('อัปเดตสถานะแล้ว');
      fetchOrders(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">ออเดอร์</h1>
          <p className="mt-1 text-ink-500">รับและอัปเดตสถานะออเดอร์ที่เข้ามา</p>
        </div>
        <button onClick={() => fetchOrders(true)} className="btn-secondary text-sm">
          <RefreshCw className="h-4 w-4" />
          รีเฟรช
        </button>
      </div>

      {/* แท็บกรองสถานะ */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === f.key
                ? 'bg-brand-600 text-white'
                : 'bg-white text-ink-600 ring-1 ring-stone-200 hover:bg-stone-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* รายการออเดอร์ */}
      {loading ? (
        <Spinner label="กำลังโหลดออเดอร์..." />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="ยังไม่มีออเดอร์"
          description="เมื่อลูกค้าสั่งอาหาร ออเดอร์จะแสดงที่นี่โดยอัตโนมัติ"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {orders.map((order) => {
            const status = ORDER_STATUS[order.status];
            const actions = NEXT_ACTIONS[order.status] || [];
            return (
              <div key={order._id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-lg font-bold text-ink-900">โต๊ะ {order.tableNumber}</p>
                    <p className="text-xs text-ink-400">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <span className={`badge ${status.color}`}>{status.label}</span>
                </div>

                <ul className="my-4 flex-1 space-y-1.5 border-y border-stone-100 py-3 text-sm">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-ink-700">
                      <span>
                        <span className="font-semibold text-brand-600">{item.quantity}×</span> {item.name}
                      </span>
                      <span className="text-ink-500">{formatPrice(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>

                {order.note && (
                  <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    📝 {order.note}
                  </p>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-500">ยอดรวม</span>
                  <span className="text-xl font-bold text-ink-900">{formatPrice(order.totalPrice)}</span>
                </div>

                {actions.length > 0 && (
                  <div className="mt-4 flex gap-2">
                    {actions.map((a) => (
                      <button
                        key={a.status}
                        onClick={() => updateStatus(order._id, a.status)}
                        disabled={updatingId === order._id}
                        className={`${a.style} flex-1 py-2 text-sm`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
