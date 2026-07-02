import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ShoppingBag, SearchX } from 'lucide-react';

import api from '../../api/axios.js';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/format.js';
import Logo from '../../components/common/Logo.jsx';
import MenuItemCard from '../../components/customer/MenuItemCard.jsx';
import CartDrawer from '../../components/customer/CartDrawer.jsx';
import Spinner from '../../components/common/Spinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function MenuPage() {
  const [searchParams] = useSearchParams();
  const tableNumber = searchParams.get('table') || '1';

  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  const { totalItems, totalPrice } = useCart();

  // โหลดหมวดหมู่ + เมนู พร้อมกันตอนเปิดหน้า
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [catRes, menuRes] = await Promise.all([
          api.get('/categories'),
          api.get('/menu'),
        ]);
        setCategories(catRes.data.data);
        setMenuItems(menuRes.data.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // กรองเมนูตามหมวดหมู่ + คำค้นหา (useMemo กันคำนวณซ้ำ)
  const filtered = useMemo(() => {
    return menuItems.filter((item) => {
      const matchCat = activeCat === 'all' || item.category?._id === activeCat;
      const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menuItems, activeCat, search]);

  return (
    <div className="min-h-screen bg-stone-50 pb-28">
      {/* ── Header ── */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-5xl px-5 py-4">
          <div className="flex items-center justify-between">
            <Link to="/">
              <Logo />
            </Link>
            <span className="badge bg-brand-50 text-brand-700">โต๊ะ {tableNumber}</span>
          </div>

          {/* ช่องค้นหา */}
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาเมนู..."
              className="input pl-11"
            />
          </div>

          {/* แท็บหมวดหมู่ (เลื่อนแนวนอนได้บนมือถือ) */}
          {!loading && categories.length > 0 && (
            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
              <CategoryPill active={activeCat === 'all'} onClick={() => setActiveCat('all')}>
                ทั้งหมด
              </CategoryPill>
              {categories.map((cat) => (
                <CategoryPill
                  key={cat._id}
                  active={activeCat === cat._id}
                  onClick={() => setActiveCat(cat._id)}
                >
                  {cat.name}
                </CategoryPill>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* ── เนื้อหา ── */}
      <main className="mx-auto max-w-5xl px-5 py-6">
        {loading ? (
          <Spinner label="กำลังโหลดเมนู..." />
        ) : error ? (
          <EmptyState
            icon={SearchX}
            title="โหลดเมนูไม่สำเร็จ"
            description={error}
            action={
              <button onClick={() => window.location.reload()} className="btn-primary">
                ลองใหม่
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="ไม่พบเมนูที่ค้นหา"
            description="ลองเปลี่ยนคำค้นหา หรือเลือกหมวดหมู่อื่นดูนะ"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <MenuItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </main>

      {/* ── ปุ่มตะกร้าลอยด้านล่าง ── */}
      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 p-4">
          <button
            onClick={() => setCartOpen(true)}
            className="mx-auto flex w-full max-w-5xl items-center justify-between rounded-2xl bg-brand-600 px-5 py-4 text-white shadow-card-hover transition hover:bg-brand-700"
          >
            <span className="flex items-center gap-3">
              <span className="relative">
                <ShoppingBag className="h-6 w-6" />
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-brand-600">
                  {totalItems}
                </span>
              </span>
              <span className="font-semibold">ดูตะกร้า</span>
            </span>
            <span className="text-lg font-bold">{formatPrice(totalPrice)}</span>
          </button>
        </div>
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} tableNumber={tableNumber} />
    </div>
  );
}

/** ปุ่มแท็บหมวดหมู่ */
function CategoryPill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? 'bg-brand-600 text-white shadow-sm'
          : 'bg-white text-ink-600 ring-1 ring-stone-200 hover:bg-stone-100'
      }`}
    >
      {children}
    </button>
  );
}
