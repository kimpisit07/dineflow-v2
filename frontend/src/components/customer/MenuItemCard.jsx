import { Plus, Minus } from 'lucide-react';
import FoodImage from './FoodImage.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { formatPrice } from '../../utils/format.js';

const TAG_STYLES = {
  แนะนำ: 'bg-brand-100 text-brand-700',
  ยอดนิยม: 'bg-rose-100 text-rose-700',
  เผ็ด: 'bg-red-100 text-red-700',
  มังสวิรัติ: 'bg-emerald-100 text-emerald-700',
};

/** การ์ดเมนู 1 รายการ พร้อมปุ่มเพิ่ม/ลดจำนวนลงตะกร้า */
export default function MenuItemCard({ item }) {
  const { items, addItem, decreaseItem } = useCart();
  const inCart = items.find((i) => i._id === item._id);
  const soldOut = !item.isAvailable;

  return (
    <div className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-card-hover">
      {/* รูปเมนู (สัดส่วน 4:3) */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <FoodImage
          filename={item.image}
          name={item.name}
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />

        {/* แท็ก มุมซ้ายบน */}
        {item.tags?.length > 0 && (
          <div className="absolute left-2 top-2 flex flex-wrap gap-1">
            {item.tags.map((tag) => (
              <span key={tag} className={`badge ${TAG_STYLES[tag] || 'bg-white/90 text-ink-700'}`}>
                {tag}
              </span>
            ))}
          </div>
        )}

        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <span className="rounded-lg bg-white/90 px-3 py-1 text-sm font-semibold text-ink-800">
              หมดชั่วคราว
            </span>
          </div>
        )}
      </div>

      {/* รายละเอียด */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-semibold text-ink-900">{item.name}</h3>
        {item.description && (
          <p className="mt-1 line-clamp-2 text-sm text-ink-500">{item.description}</p>
        )}

        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-bold text-brand-600">{formatPrice(item.price)}</span>

          {/* ปุ่มเพิ่มลงตะกร้า / ตัวปรับจำนวน */}
          {inCart ? (
            <div className="flex items-center gap-3 rounded-full bg-brand-50 p-1">
              <button
                onClick={() => decreaseItem(item._id)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm transition hover:bg-brand-100"
                aria-label="ลดจำนวน"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-5 text-center font-semibold text-ink-900">{inCart.quantity}</span>
              <button
                onClick={() => addItem(item)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition hover:bg-brand-700"
                aria-label="เพิ่มจำนวน"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => addItem(item)}
              disabled={soldOut}
              className="btn-primary px-4 py-2 text-sm"
            >
              <Plus className="h-4 w-4" />
              เพิ่ม
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
