import { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Modal กลางจอ ใช้ซ้ำได้ทั่วแอป
 * ปิดได้ด้วยปุ่ม X, คลิกฉากหลัง หรือกด Esc
 */
export default function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    if (open) {
      document.addEventListener('keydown', handleEsc);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${maxWidth} animate-fade-in-up rounded-2xl bg-white shadow-card-hover`}>
        <header className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
          <h2 className="text-lg font-bold text-ink-900">{title}</h2>
          <button onClick={onClose} className="btn-ghost -mr-2" aria-label="ปิด">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
