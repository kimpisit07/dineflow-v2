import { Link } from 'react-router-dom';
import { QrCode, Clock, ShieldCheck, ArrowRight, ImageIcon } from 'lucide-react';
import { getSiteImage } from '../../utils/siteImages.js';
import { brand } from '../../config/brand.js';
import Logo from '../../components/common/Logo.jsx';

const FEATURES = [
  {
    icon: QrCode,
    title: 'สแกนแล้วสั่งได้เลย',
    desc: 'ลูกค้าสแกน QR ที่โต๊ะ ดูเมนู สั่งเองได้ทันที ไม่ต้องรอเรียกพนักงาน',
  },
  {
    icon: Clock,
    title: 'ครัวรับออเดอร์เรียลไทม์',
    desc: 'ออเดอร์เด้งเข้าหลังบ้านทันที ครัวเห็นทุกโต๊ะ อัปเดตสถานะได้ง่าย',
  },
  {
    icon: ShieldCheck,
    title: 'จัดการเมนูเองได้',
    desc: 'เพิ่ม/แก้ไข/ปิดเมนูที่หมด พร้อมดูยอดขายและเมนูขายดีแบบสรุป',
  },
];

export default function LandingPage() {
  const heroImg = getSiteImage('hero.jpg');

  return (
    <div className="min-h-screen bg-stone-50">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link to="/">
            <Logo />
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/menu?table=1" className="btn-ghost text-sm">
              ดูเมนูตัวอย่าง
            </Link>
            <Link to="/admin/login" className="btn-secondary text-sm">
              เข้าสู่ระบบร้าน
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div className="animate-fade-in-up">
            <span className="badge bg-brand-100 text-brand-700">🍜 ระบบสั่งอาหารผ่าน QR</span>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-ink-900 md:text-5xl">
              เปลี่ยนทุกโต๊ะให้
              <span className="text-brand-600"> สั่งอาหารเองได้</span> ใน 3 วินาที
            </h1>
            <p className="mt-5 text-lg text-ink-500">
              {brand.name} ช่วยร้านอาหารรับออเดอร์ได้เร็วขึ้น ลดภาระพนักงาน
              และไม่พลาดทุกออเดอร์ — เริ่มใช้ฟรี ไม่ต้องติดตั้งแอป
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu?table=1" className="btn-primary px-6 py-3 text-base">
                ทดลองสั่งอาหาร
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link to="/admin/login" className="btn-secondary px-6 py-3 text-base">
                จัดการร้าน
              </Link>
            </div>
          </div>

          {/* พื้นที่รูป Hero — ถ้ายังไม่ใส่รูปจะเป็น Placeholder สวย ๆ */}
          <div className="relative">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl shadow-card-hover ring-1 ring-black/5">
              {heroImg ? (
                <img src={heroImg} alt="อาหารบนโต๊ะ" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-100 via-brand-200 to-brand-300 text-brand-500">
                  <ImageIcon className="h-14 w-14" strokeWidth={1.4} />
                  <p className="mt-3 text-sm font-medium">พื้นที่รูปหน้าปก (hero.jpg)</p>
                  <p className="mt-1 text-xs text-brand-400">แนะนำขนาด ~1200×900px</p>
                </div>
              )}
            </div>
            {/* การ์ดลอยตกแต่ง */}
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-white p-4 shadow-card sm:block">
              <p className="text-xs text-ink-500">ออเดอร์วันนี้</p>
              <p className="text-2xl font-bold text-brand-600">128 จาน</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-ink-900">ทำไมร้านถึงเลือก {brand.name}</h2>
          <p className="mt-3 text-ink-500">ครบทุกอย่างที่ร้านอาหารยุคใหม่ต้องการ</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 transition-shadow hover:shadow-card-hover">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-ink-900">{f.title}</h3>
              <p className="mt-2 text-sm text-ink-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="rounded-3xl bg-gradient-to-r from-brand-600 to-brand-400 px-8 py-14 text-center text-white shadow-card-hover">
          <h2 className="text-3xl font-bold">พร้อมให้ร้านของคุณดูโปรขึ้นแล้วหรือยัง?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">
            ลองสัมผัสประสบการณ์การสั่งอาหารผ่าน QR ได้เลยตอนนี้
          </p>
          <Link
            to="/menu?table=1"
            className="btn mt-7 bg-white px-7 py-3 text-base font-semibold text-brand-700 hover:bg-brand-50"
          >
            ทดลองใช้งานฟรี
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-stone-200 bg-white py-8">
        <div className="mx-auto max-w-6xl px-5 text-center text-sm text-ink-500">
          © {new Date().getFullYear()} {brand.name} · สร้างเพื่อเป็นผลงาน Portfolio
        </div>
      </footer>
    </div>
  );
}
