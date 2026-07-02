import { UtensilsCrossed } from 'lucide-react';
import { brand } from '../../config/brand.js';
import { getSiteImage } from '../../utils/siteImages.js';

/**
 * โลโก้แบรนด์ (ใช้ซ้ำทั้งเว็บ)
 * - ถ้ามีไฟล์ logo.png ใน src/assets/images/ → แสดงรูปโลโก้จริง
 * - ถ้าไม่มี → แสดงไอคอนในกล่องสีแบรนด์ + ชื่อร้าน (จาก brand.js)
 *
 * @param {'sm'|'lg'} size ขนาด (sm สำหรับ navbar, lg สำหรับหน้าล็อกอิน)
 * @param {string} subtitle ข้อความรองใต้ชื่อ (เช่น "แผงควบคุมร้าน")
 */
export default function Logo({ size = 'sm', subtitle }) {
  const logoImg = getSiteImage('logo.png');

  const box = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const icon = size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';
  const text = size === 'lg' ? 'text-2xl' : 'text-xl';
  const imgH = size === 'lg' ? 'h-11' : 'h-9';

  // มีโลโก้จริง → แสดงรูป (โลโก้มักมีชื่อร้านอยู่ในภาพแล้ว)
  if (logoImg) {
    return (
      <div className="flex items-center gap-2">
        <img src={logoImg} alt={brand.name} className={`${imgH} w-auto object-contain`} />
        {subtitle && <span className="text-xs text-ink-400">{subtitle}</span>}
      </div>
    );
  }

  // ไม่มีโลโก้ → ไอคอน + ชื่อร้าน
  return (
    <div className="flex items-center gap-2">
      <span className={`flex ${box} items-center justify-center rounded-xl bg-brand-600 text-white`}>
        <UtensilsCrossed className={icon} />
      </span>
      <div className="leading-tight">
        <span className={`block font-bold tracking-tight text-ink-900 ${text}`}>{brand.name}</span>
        {subtitle && <span className="text-xs text-ink-400">{subtitle}</span>}
      </div>
    </div>
  );
}
