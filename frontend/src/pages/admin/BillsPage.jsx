import { useState, useEffect, useCallback } from 'react';
import { ReceiptText, Printer, BadgeDollarSign, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../../api/axios.js';
import socket from '../../api/socket.js';
import { formatPrice, formatDateTime } from '../../utils/format.js';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Receipt from '../../components/admin/Receipt.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null); // บิลที่กำลังเปิดดู
  const [confirmPay, setConfirmPay] = useState(null); // บิลที่กำลังจะปิดโต๊ะ
  const [paying, setPaying] = useState(false);

  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const { data } = await api.get('/orders/bills');
      setBills(data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // โหลดครั้งแรก + อัปเดตสดผ่าน Socket.IO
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

  const handlePay = async () => {
    if (!confirmPay) return;
    setPaying(true);
    try {
      await api.patch(`/orders/bills/${encodeURIComponent(confirmPay.tableNumber)}/pay`);
      toast.success(`ปิดโต๊ะ ${confirmPay.tableNumber} เรียบร้อย 💰`);
      setConfirmPay(null);
      setSelected(null);
      load(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPaying(false);
    }
  };

  const grandTotal = bills.reduce((sum, b) => sum + b.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">บิล / ใบเสร็จ</h1>
          <p className="mt-1 text-ink-500">รวมออเดอร์ที่ยังไม่ปิดบิลของแต่ละโต๊ะ</p>
        </div>
        {bills.length > 0 && (
          <div className="card px-5 py-3 text-right">
            <p className="text-xs text-ink-500">ยอดค้างชำระรวม ({bills.length} โต๊ะ)</p>
            <p className="text-xl font-bold text-brand-600">{formatPrice(grandTotal)}</p>
          </div>
        )}
      </div>

      {loading ? (
        <Spinner label="กำลังโหลดบิล..." />
      ) : bills.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="ยังไม่มีโต๊ะที่ค้างชำระ"
          description="เมื่อมีออเดอร์ที่ยังไม่ปิดบิล จะแสดงเป็นบิลของแต่ละโต๊ะที่นี่"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bills.map((bill) => (
            <div key={bill.tableNumber} className="card flex flex-col p-5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 font-bold text-brand-600">
                    {bill.tableNumber}
                  </span>
                  <div>
                    <p className="font-semibold text-ink-900">โต๊ะ {bill.tableNumber}</p>
                    <p className="flex items-center gap-1 text-xs text-ink-400">
                      <Clock className="h-3 w-3" />
                      เปิดโต๊ะ {formatDateTime(bill.firstOrderAt)}
                    </p>
                  </div>
                </div>
                <span className="badge bg-amber-100 text-amber-700">{bill.orderCount} ออเดอร์</span>
              </div>

              {/* สรุปรายการย่อ */}
              <ul className="my-4 flex-1 space-y-1 border-y border-stone-100 py-3 text-sm">
                {bill.items.slice(0, 4).map((item, i) => (
                  <li key={i} className="flex justify-between text-ink-600">
                    <span className="truncate pr-2">
                      <span className="font-medium text-brand-600">{item.quantity}×</span> {item.name}
                    </span>
                    <span className="whitespace-nowrap text-ink-500">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
                {bill.items.length > 4 && (
                  <li className="text-xs text-ink-400">+ อีก {bill.items.length - 4} รายการ</li>
                )}
              </ul>

              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm text-ink-500">ยอดรวม</span>
                <span className="text-xl font-bold text-ink-900">{formatPrice(bill.total)}</span>
              </div>

              <button onClick={() => setSelected(bill)} className="btn-primary w-full py-2.5 text-sm">
                <ReceiptText className="h-4 w-4" />
                ดูบิล / พิมพ์
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Modal ใบเสร็จ ── */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`บิลโต๊ะ ${selected?.tableNumber || ''}`}
        maxWidth="max-w-sm"
      >
        <Receipt bill={selected} />

        {/* ปุ่มเหล่านี้อยู่นอก #receipt จึงไม่ถูกพิมพ์ */}
        <div className="mt-6 flex gap-3">
          <button onClick={() => window.print()} className="btn-secondary flex-1 py-2.5">
            <Printer className="h-4 w-4" />
            พิมพ์
          </button>
          <button onClick={() => setConfirmPay(selected)} className="btn-primary flex-1 py-2.5">
            <BadgeDollarSign className="h-4 w-4" />
            รับเงิน & ปิดโต๊ะ
          </button>
        </div>
      </Modal>

      {/* ── ยืนยันปิดโต๊ะ ── */}
      <ConfirmDialog
        open={!!confirmPay}
        onClose={() => setConfirmPay(null)}
        onConfirm={handlePay}
        loading={paying}
        title="ยืนยันการรับเงิน"
        message={`ปิดบิลโต๊ะ ${confirmPay?.tableNumber} ยอด ${formatPrice(
          confirmPay?.total || 0
        )} ใช่หรือไม่? ออเดอร์ทั้งหมดของโต๊ะนี้จะถูกทำเครื่องหมายว่าชำระแล้ว`}
        confirmLabel="รับเงิน"
      />
    </div>
  );
}
