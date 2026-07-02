import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { getMenuImage } from '../../utils/menuImages.js';

/**
 * แสดงรูปเมนู ถ้าไม่มีรูป (หรือโหลดรูปไม่สำเร็จ) จะแสดง Placeholder สวย ๆ แทน
 * → ทำให้หน้าเว็บดูสมบูรณ์เสมอ แม้ยังไม่ได้ใส่รูปจริง
 *
 * @param {string} filename ชื่อไฟล์รูปจาก DB เช่น "pad-thai.jpg"
 * @param {string} name ชื่อเมนู (ใช้เป็น alt และแสดงบน placeholder)
 */
export default function FoodImage({ filename, name, className = '' }) {
  const src = getMenuImage(filename);
  const [failed, setFailed] = useState(false);

  const showPlaceholder = !src || failed;

  if (showPlaceholder) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand-50 via-brand-100 to-brand-200 text-brand-300 ${className}`}
        role="img"
        aria-label={name}
      >
        <UtensilsCrossed className="h-10 w-10" strokeWidth={1.5} />
        <span className="mt-2 px-3 text-center text-xs font-medium text-brand-400/80 line-clamp-2">
          {name}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
