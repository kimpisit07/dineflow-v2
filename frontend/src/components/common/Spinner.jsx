import { Loader2 } from 'lucide-react';

/** ตัวหมุนโหลดข้อมูล จัดกึ่งกลาง */
export default function Spinner({ label = 'กำลังโหลด...', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 text-ink-500 ${className}`}>
      <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
