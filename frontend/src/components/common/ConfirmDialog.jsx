import { AlertTriangle } from 'lucide-react';
import Modal from './Modal.jsx';

/** กล่องยืนยันการทำรายการที่ลบไม่ได้ เช่น การลบข้อมูล */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'ยืนยันการลบ',
  message = 'คุณแน่ใจหรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้',
  confirmLabel = 'ลบ',
  loading = false,
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <p className="mt-4 text-ink-600">{message}</p>
        <div className="mt-6 flex w-full gap-3">
          <button onClick={onClose} className="btn-secondary flex-1 py-2.5">
            ยกเลิก
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="btn flex-1 bg-red-600 py-2.5 text-white hover:bg-red-700"
          >
            {loading ? 'กำลังลบ...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
