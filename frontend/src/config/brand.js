/**
 * ════════════════════════════════════════════════════════════════
 *  ⚙️  ศูนย์กลางการปรับแบรนด์ (Brand Config)
 * ════════════════════════════════════════════════════════════════
 *  แก้ที่ไฟล์นี้ไฟล์เดียว → เปลี่ยนได้ทั้งเว็บ (ชื่อร้าน + สี + โลโก้)
 *  เหมาะสำหรับ rebrand ให้ลูกค้าแต่ละรายอย่างรวดเร็ว
 *
 *  📝 อยากเปลี่ยนสีแบรนด์: แก้ค่า `defaultTheme` ให้เป็นคีย์ใดคีย์หนึ่ง
 *     ใน `themes` ด้านล่าง (เช่น 'ruby', 'forest', 'berry', 'royal')
 *  🖼️ อยากใส่โลโก้จริง: วางไฟล์ logo.png ไว้ที่ src/assets/images/
 *     (ดูรายละเอียดใน src/assets/images/README.md)
 * ════════════════════════════════════════════════════════════════
 */

export const brand = {
  name: 'DineFlow',
  titleSuffix: 'สั่งอาหารผ่าน QR', // ต่อท้ายชื่อบนแท็บเบราว์เซอร์
  tagline: 'ระบบสั่งอาหารผ่าน QR',

  // ธีมสีเริ่มต้น (เลือกจากคีย์ใน themes ด้านล่าง)
  defaultTheme: 'sunset',

  // แสดงปุ่มสลับธีมสดลอยที่มุมจอ (เปิดไว้ตอนพรีเซนต์ลูกค้า, ปิดตอนใช้จริง)
  showThemeSwitcher: true,
};

/**
 * ชุดสีแบรนด์สำเร็จรูป — แต่ละชุดคือเฉด 50–900
 * ค่าเป็น "R G B" (channel) เพื่อให้ Tailwind ใช้กับ opacity ได้ เช่น bg-brand-600/50
 */
export const themes = {
  sunset: {
    label: 'ส้มอบอุ่น',
    emoji: '🧡',
    palette: {
      50: '255 247 237', 100: '255 237 213', 200: '254 215 170', 300: '253 186 116',
      400: '251 146 60', 500: '249 115 22', 600: '234 88 12', 700: '194 65 12',
      800: '154 52 18', 900: '124 45 18',
    },
  },
  ruby: {
    label: 'แดงเข้ม',
    emoji: '❤️',
    palette: {
      50: '254 242 242', 100: '254 226 226', 200: '254 202 202', 300: '252 165 165',
      400: '248 113 113', 500: '239 68 68', 600: '220 38 38', 700: '185 28 28',
      800: '153 27 27', 900: '127 29 29',
    },
  },
  forest: {
    label: 'เขียวธรรมชาติ',
    emoji: '🌿',
    palette: {
      50: '236 253 245', 100: '209 250 229', 200: '167 243 208', 300: '110 231 183',
      400: '52 211 153', 500: '16 185 129', 600: '5 150 105', 700: '4 120 87',
      800: '6 95 70', 900: '6 78 59',
    },
  },
  berry: {
    label: 'ชมพูหวาน',
    emoji: '🍓',
    palette: {
      50: '255 241 242', 100: '255 228 230', 200: '254 205 211', 300: '253 164 175',
      400: '251 113 133', 500: '244 63 94', 600: '225 29 72', 700: '190 18 60',
      800: '159 18 57', 900: '136 19 55',
    },
  },
  royal: {
    label: 'ม่วงหรู',
    emoji: '💜',
    palette: {
      50: '245 243 255', 100: '237 233 254', 200: '221 214 254', 300: '196 181 253',
      400: '167 139 250', 500: '139 92 246', 600: '124 58 237', 700: '109 40 217',
      800: '91 33 182', 900: '76 29 149',
    },
  },
};

const STORAGE_KEY = 'dineflow_theme';

/** อ่านคีย์ธีมที่ผู้ใช้เลือกไว้ (จาก localStorage) หรือใช้ค่าเริ่มต้น */
export function getActiveThemeKey() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved && themes[saved] ? saved : brand.defaultTheme;
}

/**
 * ใช้ธีม: ฉีดค่าสีลง CSS variables ที่ :root
 * → ทุก class ที่อ้าง brand-* จะเปลี่ยนสีตามทันที
 */
export function applyTheme(key) {
  const theme = themes[key] || themes[brand.defaultTheme];
  const root = document.documentElement;

  Object.entries(theme.palette).forEach(([shade, rgb]) => {
    root.style.setProperty(`--brand-${shade}`, rgb);
  });

  // อัปเดตสีแถบเบราว์เซอร์บนมือถือให้เข้าธีม
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', `rgb(${theme.palette[600]})`);

  localStorage.setItem(STORAGE_KEY, key);
  return theme;
}

/** ตั้งชื่อแท็บเบราว์เซอร์ตามชื่อแบรนด์ */
export function applyDocumentTitle() {
  document.title = `${brand.name} — ${brand.titleSuffix}`;
}
