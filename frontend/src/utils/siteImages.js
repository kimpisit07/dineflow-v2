/**
 * ตัวช่วยดึงรูป "ทั่วไปของเว็บ" (เช่น hero.jpg, about.jpg) จากโฟลเดอร์
 * frontend/src/assets/images/  (โฟลเดอร์ราก ไม่ใช่ subfolder menu)
 *
 * ถ้าไม่พบไฟล์ → คืน null → คอมโพเนนต์จะแสดง Placeholder แทน
 */
const modules = import.meta.glob('../assets/images/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', {
  eager: true,
  import: 'default',
});

const imageMap = {};
for (const path in modules) {
  const filename = path.split('/').pop();
  imageMap[filename] = modules[path];
}

export function getSiteImage(filename) {
  if (!filename) return null;
  return imageMap[filename] || null;
}
