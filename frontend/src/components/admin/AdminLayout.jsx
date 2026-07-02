import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { brand } from '../../config/brand.js';
import Logo from '../common/Logo.jsx';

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
  const [mobileOpen, setMobileOpen] = useState(false);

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
          </NavLink>
        ))}
      </nav>

      {/* ลิงก์เปิดหน้าลูกค้า + ผู้ใช้ + ออกจากระบบ */}
      <div className="border-t border-stone-100 p-3">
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
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
