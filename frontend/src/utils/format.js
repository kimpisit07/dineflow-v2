/** จัดรูปแบบราคาเป็นเงินบาท เช่น 149 → "฿149" */
export const formatPrice = (amount) =>
  `฿${Number(amount || 0).toLocaleString('th-TH')}`;

/** จัดรูปแบบวันเวลาแบบไทย เช่น "2 ก.ค. 14:30" */
export const formatDateTime = (dateString) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** ข้อมูลแสดงผลของแต่ละสถานะออเดอร์ (ป้ายสี + ข้อความไทย) */
export const ORDER_STATUS = {
  pending: { label: 'รอยืนยัน', color: 'bg-amber-100 text-amber-700' },
  preparing: { label: 'กำลังทำ', color: 'bg-blue-100 text-blue-700' },
  served: { label: 'เสิร์ฟแล้ว', color: 'bg-emerald-100 text-emerald-700' },
  paid: { label: 'ชำระเงินแล้ว', color: 'bg-stone-200 text-stone-700' },
  cancelled: { label: 'ยกเลิก', color: 'bg-red-100 text-red-700' },
};
