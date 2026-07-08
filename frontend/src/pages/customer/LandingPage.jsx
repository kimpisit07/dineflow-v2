import { Link } from 'react-router-dom';
import { QrCode, Bell, Clock, ShieldCheck, ArrowRight, ImageIcon, Check } from 'lucide-react';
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
    icon: Bell,
    title: 'เสียงเตือนดังถึงครัว',
    desc: 'ออเดอร์ใหม่มีเสียง "ติ๊ง-ต่อง" เตือนหลังบ้านทันที ยุ่งแค่ไหนก็ไม่พลาด',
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

const STEPS = [
  { title: 'ลูกค้าสแกน QR ที่โต๊ะ', desc: 'เปิดเมนูบนมือถือได้ทันที ไม่ต้องติดตั้งแอป' },
  { title: 'เลือกเมนูแล้วกดสั่ง', desc: 'ใส่จำนวน เพิ่มหมายเหตุถึงครัวได้ตามใจ' },
  { title: 'ครัวได้ยินเสียงเตือนทันที', desc: 'รับออเดอร์ อัปเดตสถานะ ลูกค้าเห็นแบบเรียลไทม์' },
];

const TRUST_POINTS = ['ไม่ต้องติดตั้งแอป', 'ตั้งค่าเสร็จใน 1 วัน', 'รองรับมือถือทุกรุ่น'];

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
        {/* แสงไล่เฉดตกแต่งพื้นหลัง */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-200/50 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 top-48 h-80 w-80 rounded-full bg-brand-100/60 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div className="animate-fade-in-up">
            <span className="badge bg-brand-100 text-brand-700">🍜 ระบบสั่งอาหารผ่าน QR</span>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-ink-900 md:text-5xl">
              เปลี่ยนทุกโต๊ะให้
              <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
                {' '}
                สั่งอาหารเองได้
              </span>{' '}
              ใน 3 วินาที
            </h1>
            <p className="mt-5 text-lg text-ink-500">
              {brand.name} ช่วยร้านอาหารรับออเดอร์ได้เร็วขึ้น ลดภาระพนักงาน
              และไม่พลาดทุกออเดอร์ด้วยเสียงแจ้งเตือนถึงครัวทันที — เริ่มใช้ฟรี ไม่ต้องติดตั้งแอป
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
            {/* จุดเด่นสั้น ๆ สร้างความมั่นใจ */}
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-500">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-brand-600" />
                  {point}
                </li>
              ))}
            </ul>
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

            {/* การ์ดลอย: จำลองแจ้งเตือนออเดอร์ใหม่พร้อมเสียง */}
            <div className="absolute -right-3 -top-5 hidden items-center gap-2.5 rounded-2xl bg-white/95 p-3 pr-4 shadow-card-hover ring-1 ring-black/5 backdrop-blur sm:flex">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Bell className="h-5 w-5" />
                <span className="absolute -right-1 -top-1 flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-500" />
                </span>
              </span>
              <div className="leading-tight">
                <p className="text-sm font-semibold text-ink-900">ออเดอร์ใหม่ • โต๊ะ 7</p>
                <p className="text-xs text-ink-500">🔔 เสียงเตือนดังถึงครัวแล้ว</p>
              </div>
            </div>

            {/* การ์ดลอย: ยอดขาย */}
            <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-white p-4 shadow-card sm:block">
              <p className="text-xs text-ink-500">ออเดอร์วันนี้</p>
              <p className="text-2xl font-bold text-brand-600">128 จาน</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── ขั้นตอนการใช้งาน ── */}
      <section className="border-y border-stone-200/70 bg-white/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="flex items-start gap-4">
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 font-display text-lg font-bold text-white shadow-sm">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold text-ink-900">{step.title}</h3>
                <p className="mt-1 text-sm text-ink-500">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-ink-900">ทำไมร้านถึงเลือก {brand.name}</h2>
          <p className="mt-3 text-ink-500">ครบทุกอย่างที่ร้านอาหารยุคใหม่ต้องการ</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 px-8 py-14 text-center text-white shadow-card-hover">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"
          />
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
          © {new Date().getFullYear()} {brand.name}
        </div>
      </footer>
    </div>
  );
}
