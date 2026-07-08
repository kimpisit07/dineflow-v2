import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  isSoundEnabled,
  setSoundEnabled,
  playOrderChime,
  unlockAudio,
} from '../../utils/notifySound.js';

/**
 * ปุ่มเปิด/ปิดเสียงแจ้งเตือนออเดอร์ใหม่ (จำค่าไว้ใน localStorage)
 * ตอนกด "เปิด" จะเล่นเสียงตัวอย่างให้ฟังทันที — พนักงานได้ยินก่อนใช้งานจริง
 *
 * @param {boolean} compact โหมดไอคอนเดี่ยว สำหรับแถบบนมือถือ
 */
export default function SoundToggle({ compact = false }) {
  const [on, setOn] = useState(isSoundEnabled());

  const toggle = () => {
    const next = !on;
    setSoundEnabled(next);
    setOn(next);
    if (next) {
      unlockAudio();
      playOrderChime(); // เล่นตัวอย่างให้รู้ว่าเสียงดังแบบไหน
    }
  };

  const Icon = on ? Volume2 : VolumeX;

  if (compact) {
    return (
      <button
        onClick={toggle}
        className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
          on ? 'text-brand-600 hover:bg-brand-50' : 'text-ink-400 hover:bg-stone-100'
        }`}
        aria-label={on ? 'ปิดเสียงแจ้งเตือน' : 'เปิดเสียงแจ้งเตือน'}
        title={on ? 'เสียงแจ้งเตือน: เปิด' : 'เสียงแจ้งเตือน: ปิด'}
      >
        <Icon className="h-5 w-5" />
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-stone-100"
    >
      <Icon className={`h-5 w-5 ${on ? 'text-brand-600' : 'text-ink-400'}`} />
      เสียงแจ้งเตือน
      <span
        className={`badge ml-auto ${
          on ? 'bg-brand-50 text-brand-700' : 'bg-stone-100 text-ink-400'
        }`}
      >
        {on ? 'เปิด' : 'ปิด'}
      </span>
    </button>
  );
}
