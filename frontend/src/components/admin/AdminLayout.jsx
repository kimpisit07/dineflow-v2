import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  ReceiptText,
  UtensilsCrossed,
  Tags,
  LogOut,
  Menu as MenuIcon,
  X,
  ExternalLink,
  Bell,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { useAuth } from '../../context/AuthContext.jsx';
import { brand, applyDocumentTitle } from '../../config/brand.js';
import { formatPrice } from '../../utils/format.js';
import { playOrderChime, unlockAudio } from '../../utils/notifySound.js';
import socket from '../../api/socket.js';
import Logo from '../common/Logo.jsx';
import SoundToggle from './SoundToggle.jsx';

const NAV = [
  { to: '/admin/dashboard', label: 'ภาพรวม', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'ออเดอร์', icon: ClipboardList },
  { to: '/admin/bills', label: 'บิล/ใบเสร็จ', icon: ReceiptText },
  { to: '/admin/menu', label: 'จัดการเมนู', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'หมวดหมู่', icon: Tags },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // จำนวนออเดอร์ใหม่ที่ยังไม่ได้เปิดดู (โชว์เป็น badge สีแดงบนเมนู "ออเดอร์")
  const [newOrderCount, setNewOrderCount] = useState(0);
  const onOrdersPage = location.pathname === '/admin/orders';
  const onOrdersPageRef = useRef(onOrdersPage);
  onOrdersPageRef.current = onOrdersPage;

  // เข้าหน้าออเดอร์เมื่อไหร่ = อ่านแล้ว → เคลียร์ badge
  useEffect(() => {
    if (onOrdersPage) setNewOrderCount(0);
  }, [onOrdersPage]);

  /**
   * 🔔 ศูนย์แจ้งเตือนออเดอร์ใหม่ประจำหลังบ้าน (ทำงานทุกหน้าใน /admin)
   * เมื่อมีออเดอร์ใหม่: เล่นเสียง + โชว์การ์ดแจ้งเตือน + นับ badge
   */
  useEffect(() => {
    const joinAdmin = () => socket.emit('join:admin');

    const showOrderToast = (order) =>
      toast.custom(
        (t) => (
          <div
            className={`${
              t.visible ? 'animate-fade-in-up' : 'opacity-0'
            } pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-2xl border border-brand-200 bg-white p-4 shadow-card-hover`}
          >
            <span className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Bell className="h-5 w-5" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-500" />
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink-900">ออเดอร์ใหม่ • โต๊ะ {order.tableNumber}</p>
              <p className="truncate text-xs text-ink-500">
                {order.items?.length ?? 0} รายการ • {formatPrice(order.totalPrice)}
              </p>
            </div>
            <button
              onClick={() => {
                toast.dismiss(t.id);
                navigate('/admin/orders');
              }}
              className="btn-primary flex-shrink-0 px-3 py-1.5 text-xs"
            >
              ดูออเดอร์
            </button>
          </div>
        ),
        { duration: 6000 }
      );

    const onNewOrder = (order) => {
      playOrderChime();
      showOrderToast(order);
      if (!onOrdersPageRef.current) setNewOrderCount((c) => c + 1);
    };

    joinAdmin(); // เข้าห้อง admin
    socket.on('connect', joinAdmin); // เข้าห้องใหม่ทุกครั้งที่ reconnect
    socket.on('order:new', onNewOrder);

    // ปลดล็อกเสียงทันทีที่ผู้ใช้มี interaction แรก (นโยบาย autoplay ของเบราว์เซอร์)
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      socket.off('connect', joinAdmin);
      socket.off('order:new', onNewOrder);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // สลับไปแท็บอื่นอยู่? → กะพริบชื่อแท็บบอกจำนวนออเดอร์ใหม่ กลับมาแล้วคืนค่าเดิม
  useEffect(() => {
    if (newOrderCount > 0 && document.hidden) {
      document.title = `(${newOrderCount}) 🔔 ออเดอร์ใหม่ — ${brand.name}`;
    }
    const onVisible = () => {
      if (!document.hidden) applyDocumentTitle();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [newOrderCount]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* โลโก้ */}
      <div className="px-6 py-5">
        <Logo subtitle="แผงควบคุมร้าน" />
      </div>

      {/* เมนูนำทาง */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-ink-600 hover:bg-stone-100 hover:text-ink-900'
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            {item.label}
            {/* badge ออเดอร์ใหม่ที่ยังไม่ได้เปิดดู */}
            {item.to === '/admin/orders' && newOrderCount > 0 && (
              <span className="ml-auto flex h-5 min-w-[20px] animate-pulse items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
                {newOrderCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* เสียงแจ้งเตือน + ลิงก์เปิดหน้าลูกค้า + ผู้ใช้ + ออกจากระบบ */}
      <div className="border-t border-stone-100 p-3">
        <SoundToggle />
        <a
          href="/menu?table=1"
          target="_blank"
          rel="noreferrer"
          className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-600 transition hover:bg-stone-100"
        >
          <ExternalLink className="h-5 w-5" />
          เปิดหน้าลูกค้า
        </a>
        <div className="flex items-center justify-between rounded-xl bg-stone-100 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-900">{user?.name}</p>
            <p className="truncate text-xs text-ink-400">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="ml-2 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-ink-500 transition hover:bg-white hover:text-red-500"
            aria-label="ออกจากระบบ"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Sidebar เดสก์ท็อป */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-stone-200 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Sidebar มือถือ (drawer) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 text-ink-400"
              aria-label="ปิดเมนู"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* เนื้อหาหลัก */}
      <div className="lg:pl-64">
        {/* แถบบนมือถือ */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-stone-200 bg-white px-4 py-3 lg:hidden">
          <button onClick={() => setMobileOpen(true)} aria-label="เปิดเมนู">
            <MenuIcon className="h-6 w-6 text-ink-700" />
          </button>
          <span className="font-bold text-ink-900">{brand.name}</span>
          <div className="ml-auto flex items-center gap-1">
            {/* กระดิ่ง + จำนวนออเดอร์ใหม่ (กดแล้วไปหน้าออเดอร์) */}
            {newOrderCount > 0 && (
              <NavLink
                to="/admin/orders"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg text-brand-600 hover:bg-brand-50"
                aria-label={`ออเดอร์ใหม่ ${newOrderCount} รายการ`}
              >
                <Bell className="h-5 w-5" />
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {newOrderCount}
                </span>
              </NavLink>
            )}
            <SoundToggle compact />
          </div>
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
