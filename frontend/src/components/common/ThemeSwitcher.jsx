import { useState } from 'react';
import { Palette, Check, X } from 'lucide-react';
import { brand, themes, applyTheme, getActiveThemeKey } from '../../config/brand.js';

/**
 * ปุ่มลอยมุมขวาล่าง สำหรับสลับธีมสีแบบสด ๆ
 * ใช้ตอนพรีเซนต์ลูกค้าเพื่อโชว์ว่าแบรนด์จะออกมาโทนไหน
 * (เปิด/ปิดได้ที่ brand.showThemeSwitcher ใน src/config/brand.js)
 */
export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(getActiveThemeKey());

  if (!brand.showThemeSwitcher) return null;

  const choose = (key) => {
    applyTheme(key);
    setActive(key);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] print:hidden">
      {/* แผงเลือกธีม */}
      {open && (
        <div className="mb-3 w-60 animate-fade-in-up rounded-2xl border border-stone-200 bg-white p-4 shadow-card-hover">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink-900">เลือกธีมสีแบรนด์</p>
            <button onClick={() => setOpen(false)} className="text-ink-400 hover:text-ink-600" aria-label="ปิด">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-1.5">
            {Object.entries(themes).map(([key, theme]) => (
              <button
                key={key}
                onClick={() => choose(key)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                  active === key ? 'bg-stone-100 font-medium' : 'hover:bg-stone-50'
                }`}
              >
                {/* จุดตัวอย่างสี */}
                <span
                  className="h-6 w-6 flex-shrink-0 rounded-full ring-2 ring-white shadow"
                  style={{ backgroundColor: `rgb(${theme.palette[500]})` }}
                />
                <span className="flex-1 text-left text-ink-700">
                  {theme.emoji} {theme.label}
                </span>
                {active === key && <Check className="h-4 w-4 text-ink-500" />}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-snug text-ink-400">
            ปิดปุ่มนี้ตอนใช้จริงได้ที่ <code className="rounded bg-stone-100 px-1">src/config/brand.js</code>
          </p>
        </div>
      )}

      {/* ปุ่มลอย */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-card-hover transition hover:bg-brand-700 active:scale-95"
        aria-label="สลับธีมสี"
        title="สลับธีมสี"
      >
        <Palette className="h-6 w-6" />
      </button>
    </div>
  );
}
