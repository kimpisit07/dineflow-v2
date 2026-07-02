/**
 * ตัวช่วยดึงรูปเมนูจากโฟลเดอร์ assets/images/menu โดยอ้างอิงจาก "ชื่อไฟล์"
 * ที่เก็บไว้ในฐานข้อมูล (field `image` เช่น "pad-thai.jpg")
 *
 * ใช้ import.meta.glob ของ Vite เพื่อรวมรูปทั้งหมดในโฟลเดอร์แบบอัตโนมัติ
 * → แค่วางไฟล์รูปเพิ่มในโฟลเดอร์ menu แล้วตั้งชื่อให้ตรงกับใน DB ก็ใช้ได้เลย
 *
 * 📁 วางรูปไว้ที่:  frontend/src/assets/images/menu/<ชื่อไฟล์>
 * ถ้าไม่พบไฟล์ → คืน null → หน้าเว็บจะแสดง Placeholder สวย ๆ แทน
 */
const modules = import.meta.glob('../assets/images/menu/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
});

// สร้าง map จาก "ชื่อไฟล์" → URL ที่ Vite แปลงให้
const imageMap = {};
for (const path in modules) {
  const filename = path.split('/').pop();
  imageMap[filename] = modules[path];
}

/**
 * @param {string} filename ชื่อไฟล์รูป เช่น "pad-thai.jpg"
 * @returns {string|null} URL ของรูป หรือ null ถ้าไม่พบ
 */
export function getMenuImage(filename) {
  if (!filename) return null;
  return imageMap[filename] || null;
}
