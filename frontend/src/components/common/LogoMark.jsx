import { useId } from 'react';

/**
 * สัญลักษณ์โลโก้ DineFlow — ชามอาหาร + เส้นไอหอมพลิ้วเป็นคลื่น (= "Flow")
 *
 * วาดเป็น SVG ในตัว จึงคมชัดทุกขนาด และดึงสีจาก CSS variables ของธีม
 * → ลูกค้าสลับธีมสีที่ brand.js แล้วโลโก้เปลี่ยนตามทันที ไม่ต้องทำรูปใหม่
 *
 * (ใช้ useId กันกรณีมีโลโก้หลายจุดในหน้าเดียวแล้ว id ของ gradient ชนกัน)
 */
export default function LogoMark({ className = 'h-9 w-9' }) {
  const id = useId();

  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1="6" y1="4" x2="42" y2="46" gradientUnits="userSpaceOnUse">
          <stop stopColor="rgb(var(--brand-400))" />
          <stop offset="1" stopColor="rgb(var(--brand-700))" />
        </linearGradient>
      </defs>

      {/* พื้นหลังไล่เฉดสีแบรนด์ + เส้นขอบในโปร่งแสงให้ดูมีมิติ */}
      <rect x="2" y="2" width="44" height="44" rx="13" fill={`url(#${id}-bg)`} />
      <rect
        x="3.25"
        y="3.25"
        width="41.5"
        height="41.5"
        rx="11.75"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />

      {/* เส้นไอหอมพลิ้วเหนือชาม = ตัว "Flow" ของแบรนด์ */}
      <path
        d="M13.5 17c3.5-4.2 7-4.2 10.5 0s7 4.2 10.5 0"
        fill="none"
        stroke="#fff"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeOpacity="0.95"
      />

      {/* ชามอาหาร + ฐานชาม */}
      <path d="M12 24.5a12 12 0 0 0 24 0z" fill="#fff" />
      <path d="M20.5 39h7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
