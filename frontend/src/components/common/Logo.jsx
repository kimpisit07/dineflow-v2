import { brand } from '../../config/brand.js';
import { getSiteImage } from '../../utils/siteImages.js';
import LogoMark from './LogoMark.jsx';

/**
 * โลโก้แบรนด์ (ใช้ซ้ำทั้งเว็บ)
 * - ถ้ามีไฟล์ logo.png ใน src/assets/images/ → แสดงรูปโลโก้จริงของร้าน
 * - ถ้าไม่มี → แสดงโลโก้ DineFlow (LogoMark + ชื่อแบรนด์แบบสองโทน)
 *
 * ชื่อแบบ CamelCase เช่น "DineFlow" จะถูกแยกเป็น "Dine" (สีเข้ม) + "Flow"
 * (ไล่เฉดสีแบรนด์) อัตโนมัติ — ถ้า rebrand เป็นชื่ออื่นจะแสดงสีเดียวตามปกติ
 *
 * @param {'sm'|'lg'} size ขนาด (sm สำหรับ navbar, lg สำหรับหน้าล็อกอิน)
 * @param {string} subtitle ข้อความรองใต้ชื่อ (เช่น "แผงควบคุมร้าน")
 */
export default function Logo({ size = 'sm', subtitle }) {
  const logoImg = getSiteImage('logo.png');

  const box = size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const text = size === 'lg' ? 'text-2xl' : 'text-xl';
  const imgH = size === 'lg' ? 'h-12' : 'h-9';

  // มีโลโก้จริง → แสดงรูป (โลโก้มักมีชื่อร้านอยู่ในภาพแล้ว)
  if (logoImg) {
    return (
      <div className="flex items-center gap-2">
        <img src={logoImg} alt={brand.name} className={`${imgH} w-auto object-contain`} />
        {subtitle && <span className="text-xs text-ink-400">{subtitle}</span>}
      </div>
    );
  }

  // แยกชื่อ CamelCase เป็นสองท่อน เช่น DineFlow → ["Dine", "Flow"]
  const twoTone = brand.name.match(/^([A-Z][a-z]+)([A-Z].*)$/);

  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className={`${box} drop-shadow-sm`} />
      <div className="leading-tight">
        <span className={`block font-display font-bold tracking-tight ${text}`}>
          {twoTone ? (
            <>
              <span className="text-ink-900">{twoTone[1]}</span>
              <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
                {twoTone[2]}
              </span>
            </>
          ) : (
            <span className="text-ink-900">{brand.name}</span>
          )}
        </span>
        {subtitle && <span className="text-xs text-ink-400">{subtitle}</span>}
      </div>
    </div>
  );
}
