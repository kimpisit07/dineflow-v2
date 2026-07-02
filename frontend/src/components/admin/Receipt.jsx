import { brand } from '../../config/brand.js';
import { formatPrice, formatDateTime } from '../../utils/format.js';

/**
 * ใบเสร็จสำหรับพิมพ์ (สไตล์กระดาษใบเสร็จร้านอาหาร)
 * มี id="receipt" เพื่อให้ CSS @media print เลือกพิมพ์เฉพาะส่วนนี้
 */
export default function Receipt({ bill }) {
  if (!bill) return null;

  return (
    <div id="receipt" className="mx-auto max-w-[280px] bg-white p-4 font-mono text-sm text-ink-900">
      {/* หัวใบเสร็จ */}
      <div className="text-center">
        <p className="text-lg font-bold">{brand.name}</p>
        <p className="text-xs text-ink-500">{brand.tagline}</p>
      </div>

      <Divider />

      <div className="flex justify-between text-xs">
        <span>โต๊ะ: {bill.tableNumber}</span>
        <span>{formatDateTime(new Date())}</span>
      </div>
      <p className="mt-0.5 text-xs text-ink-500">รวม {bill.orderCount} ออเดอร์</p>

      <Divider />

      {/* รายการอาหาร */}
      <table className="w-full">
        <tbody>
          {bill.items.map((item, i) => (
            <tr key={i} className="align-top">
              <td className="pr-2 tabular-nums">{item.quantity}×</td>
              <td className="w-full pr-2">{item.name}</td>
              <td className="whitespace-nowrap text-right tabular-nums">
                {formatPrice(item.price * item.quantity)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Divider />

      <div className="flex items-center justify-between text-base font-bold">
        <span>รวมทั้งสิ้น</span>
        <span className="tabular-nums">{formatPrice(bill.total)}</span>
      </div>

      <Divider />

      <p className="text-center text-xs text-ink-500">ขอบคุณที่ใช้บริการ 🙏</p>
      <p className="text-center text-[10px] text-ink-400">
        พิมพ์โดยระบบ {brand.name}
      </p>
    </div>
  );
}

function Divider() {
  return <div className="my-2 border-t border-dashed border-ink-400" />;
}
